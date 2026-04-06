const { spawn } = require('child_process');
const http = require('http');

const API_URL = 'http://localhost:3001';
const TIMEOUT = 10000;

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function waitForServer(timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const res = await request({ hostname: 'localhost', port: 3001, path: '/api/health' });
      if (res.status === 200) return true;
    } catch {}
    await new Promise(r => setTimeout(r, 1000));
  }
  return false;
}

const tests = [
  {
    name: 'Health Check',
    test: async () => {
      const res = await request({ hostname: 'localhost', port: 3001, path: '/api/health' });
      if (res.status !== 200) throw new Error(`Health check failed: ${res.status}`);
      if (!res.data.status === 'ok') throw new Error('Health check returned wrong status');
      console.log('  ✓ Server is healthy');
    }
  },
  {
    name: 'Get Plans',
    test: async () => {
      const res = await request({ hostname: 'localhost', port: 3001, path: '/api/plans' });
      if (res.status !== 200) throw new Error(`Plans failed: ${res.status}`);
      if (!res.data.free) throw new Error('Free plan missing');
      if (!res.data.pro) throw new Error('Pro plan missing');
      console.log('  ✓ Plans loaded correctly');
    }
  },
  {
    name: 'Checkout Session (Pro)',
    test: async () => {
      const res = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/api/create-checkout-session',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, { plan: 'pro' });
      
      if (res.status === 500 && res.data.error?.includes('placeholder')) {
        console.log('  ⚠ Stripe checkout skipped (no API key)');
        return;
      }
      
      if (res.status !== 200) throw new Error(`Checkout failed: ${res.status}`);
      if (!res.data.url) throw new Error('No checkout URL returned');
      console.log('  ✓ Checkout session created');
    }
  },
  {
    name: 'Credits Purchase',
    test: async () => {
      const res = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/api/credits/purchase',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, { amount: 100 });
      
      if (res.status === 500 && res.data.error?.includes('placeholder')) {
        console.log('  ⚠ Credits purchase skipped (no API key)');
        return;
      }
      
      if (res.status !== 200) throw new Error(`Credits failed: ${res.status}`);
      console.log('  ✓ Credits purchase session created');
    }
  },
  {
    name: 'Invalid Plan Error',
    test: async () => {
      const res = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/api/create-checkout-session',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, { plan: 'invalid' });
      
      if (res.status !== 400) throw new Error(`Should return 400 for invalid plan: ${res.status}`);
      console.log('  ✓ Invalid plan rejected correctly');
    }
  },
  {
    name: 'Webhook Handler',
    test: async () => {
      const mockEvent = {
        type: 'checkout.session.completed',
        data: { object: { id: 'cs_test' } }
      };
      
      const res = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/api/webhook',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, mockEvent);
      
      if (res.status !== 200) throw new Error(`Webhook failed: ${res.status}`);
      console.log('  ✓ Webhook handler works');
    }
  }
];

async function runTests() {
  console.log('\n🧪 Dungeon SaaS Payment Tests\n');
  console.log('Waiting for server...');
  
  const serverReady = await waitForServer();
  if (!serverReady) {
    console.error('❌ Server failed to start');
    process.exit(1);
  }
  
  console.log('Server ready!\n');
  
  let passed = 0;
  let failed = 0;
  
  for (const { name, test } of tests) {
    process.stdout.write(`Testing: ${name}... `);
    try {
      await test();
      passed++;
    } catch (error) {
      console.log(`❌ FAILED`);
      console.error(`  Error: ${error.message}`);
      failed++;
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log(`Results: ${passed} passed, ${failed} failed`);
  console.log('='.repeat(50) + '\n');
  
  process.exit(failed > 0 ? 1 : 0);
}

console.log('Starting API server...');
const server = spawn('node', ['server/index.js'], {
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, NODE_ENV: 'test' }
});

server.stdout.on('data', d => process.stdout.write(d));
server.stderr.on('data', d => process.stderr.write(d));

runTests()
  .finally(() => {
    server.kill();
    process.exit(0);
  });
