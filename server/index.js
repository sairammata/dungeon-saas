/**
 * Coinbase Commerce Payment Integration
 * Accept Bitcoin, Ethereum, USDC, and more - instant payments!
 */

const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
app.use(express.json());

// Coinbase Commerce Configuration
const COINBASE = {
  apiKey: process.env.COINBASE_API_KEY,
  baseUrl: 'https://api.commerce.coinbase.com',
  webhookSecret: process.env.COINBASE_WEBHOOK_SECRET
};

// Plans (one-time purchase or subscription via crypto)
const PLANS = {
  pro_monthly: {
    name: 'Pro Plan (Monthly)',
    price: 9,
    currency: 'USD',
    description: 'Unlimited dungeon generations, monthly'
  },
  pro_yearly: {
    name: 'Pro Plan (Yearly)',
    price: 90,
    currency: 'USD',
    description: 'Pro Plan - 2 months free!'
  },
  enterprise: {
    name: 'Enterprise Plan',
    price: 49,
    currency: 'USD',
    description: 'Everything in Pro + Team access'
  }
};

// Credits Packages
const CREDIT_PACKAGES = {
  100: { credits: 100, price: 5 },
  500: { credits: 500, price: 20 },
  1000: { credits: 1000, price: 35 }
};

// ============ COINBASE COMMERCE API ============

async function createCharge(name, description, price, currency = 'USD') {
  if (!COINBASE.apiKey) {
    throw new Error('Coinbase Commerce API key not configured');
  }

  const response = await axios.post(
    `${COINBASE.baseUrl}/charges`,
    {
      name,
      description,
      pricing_type: 'fixed_price',
      local_price: {
        amount: price.toFixed(2),
        currency
      },
      metadata: {
        order_type: 'subscription'
      },
      redirect_url: `${process.env.APP_URL}/success?provider=coinbase`,
      cancel_url: `${process.env.APP_URL}/pricing`
    },
    {
      headers: {
        'X-CC-Api-Key': COINBASE.apiKey,
        'X-CC-Version': '2018-03-22',
        'Content-Type': 'application/json'
      }
    }
  );

  return {
    id: response.data.data.id,
    url: response.data.data.hosted_url,
    code: response.data.data.code
  };
}

async function getCharge(chargeId) {
  const response = await axios.get(
    `${COINBASE.baseUrl}/charges/${chargeId}`,
    {
      headers: {
        'X-CC-Api-Key': COINBASE.apiKey,
        'X-CC-Version': '2018-03-22'
      }
    }
  );
  return response.data.data;
}

// ============ API ROUTES ============

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    provider: 'coinbase_commerce',
    cryptoAccepted: ['BTC', 'ETH', 'USDC', 'USD'],
    configured: !!COINBASE.apiKey,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/plans', (req, res) => {
  const plans = {};
  for (const [key, plan] of Object.entries(PLANS)) {
    plans[key] = {
      name: plan.name,
      price: plan.price,
      currency: plan.currency,
      description: plan.description
    };
  }
  res.json(plans);
});

app.get('/api/credits/packages', (req, res) => {
  res.json(CREDIT_PACKAGES);
});

app.post('/api/create-checkout', async (req, res) => {
  try {
    const { plan, type = 'subscription' } = req.body;

    if (type === 'credits') {
      const pkg = CREDIT_PACKAGES[plan];
      if (!pkg) {
        return res.status(400).json({ error: 'Invalid credit package' });
      }

      const charge = await createCharge(
        `${pkg.credits} Dungeon Credits`,
        'One-time purchase, never expires',
        pkg.price
      );

      return res.json({
        chargeId: charge.id,
        url: charge.url,
        code: charge.code,
        provider: 'coinbase',
        paymentMethods: ['BTC', 'ETH', 'USDC', 'USD']
      });
    }

    const selectedPlan = PLANS[plan];
    if (!selectedPlan) {
      return res.status(400).json({ error: 'Invalid plan' });
    }

    const charge = await createCharge(
      selectedPlan.name,
      selectedPlan.description,
      selectedPlan.price,
      selectedPlan.currency
    );

    res.json({
      chargeId: charge.id,
      url: charge.url,
      code: charge.code,
      provider: 'coinbase',
      paymentMethods: ['BTC', 'ETH', 'USDC', 'USD']
    });
  } catch (error) {
    console.error('Checkout error:', error.response?.data || error.message);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/credits/purchase', async (req, res) => {
  try {
    const { amount } = req.body;
    const pkg = CREDIT_PACKAGES[amount];

    if (!pkg) {
      return res.status(400).json({ error: 'Invalid credit package' });
    }

    const charge = await createCharge(
      `${pkg.credits} Dungeon Credits`,
      'One-time purchase, never expires',
      pkg.price
    );

    res.json({
      chargeId: charge.id,
      url: charge.url,
      code: charge.code,
      provider: 'coinbase'
    });
  } catch (error) {
    console.error('Credits error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/check-payment/:chargeId', async (req, res) => {
  try {
    const charge = await getCharge(req.params.chargeId);
    res.json({
      id: charge.id,
      status: charge.status,
      timeline: charge.timeline
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ WEBHOOK ============

app.post('/api/webhook/coinbase', (req, res) => {
  const signature = req.headers['x-cc-webhook-signature'];

  // Verify webhook signature
  if (COINBASE.webhookSecret && signature) {
    const hmac = crypto.createHmac('sha256', COINBASE.webhookSecret);
    hmac.update(JSON.stringify(req.body));
    const digest = hmac.digest('hex');

    if (digest !== signature) {
      console.error('Invalid Coinbase webhook signature');
      return res.status(401).json({ error: 'Invalid signature' });
    }
  }

  const event = req.body.event;
  const charge = req.body.data;

  console.log(`Coinbase webhook: ${event?.type}`);

  switch (event?.type) {
    case 'charge:created':
      console.log('Charge created:', charge?.id);
      break;

    case 'charge:pending':
      console.log('Charge pending:', charge?.id);
      break;

    case 'charge:confirmed':
      console.log('✅ Payment confirmed:', charge?.id);
      console.log('Amount:', charge?.pricing_formatted?.local?.amount, charge?.pricing_formatted?.local?.currency);
      // TODO: Grant access/credits to user
      break;

    case 'charge:failed':
      console.log('❌ Payment failed:', charge?.id);
      break;

    case 'charge:cancelled':
      console.log('Charge cancelled:', charge?.id);
      break;

    default:
      console.log('Unhandled event:', event?.type);
  }

  res.json({ received: true });
});

app.get('/api/webhook/coinbase', (req, res) => {
  res.json({ status: 'Webhook endpoint active' });
});

// ============ SERVER ============

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('Coinbase Commerce Payment Server');
  console.log('='.repeat(50));
  console.log(`Status: ${COINBASE.apiKey ? '✅ Configured' : '⚠️  NOT CONFIGURED'}`);
  console.log(`Accepted: BTC, ETH, USDC, USD`);
  console.log(`Port: ${PORT}`);
  console.log('='.repeat(50));

  if (!COINBASE.apiKey) {
    console.log('\n⚠️  Get your API key: https://commerce.coinbase.com');
  }
});
