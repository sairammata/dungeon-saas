# Dungeon Generator SaaS

Generate procedural dungeons in seconds. Built with Next.js and **Coinbase Commerce**.

## 🚀 Quick Start

```bash
npm install
cp .env.example .env
# Add your Coinbase Commerce API key
npm run dev
```

## 💰 Monetization Status: Active

### Coinbase Commerce (Crypto Payments)

| Feature | Status |
|---------|--------|
| Bitcoin (BTC) | ✅ |
| Ethereum (ETH) | ✅ |
| USDC | ✅ |
| USD (Card via Coinbase) | ✅ |
| Subscriptions | ✅ |
| Credits System | ✅ |
| Webhook Handler | ✅ |

### Pricing

| Plan | Price | Payment |
|------|-------|---------|
| Pro Monthly | $9/mo | Crypto |
| Pro Yearly | $90/yr | Crypto |
| Enterprise | $49/mo | Crypto |

## 🍋 Coinbase Commerce Setup

### 1. Create Account
```
https://commerce.coinbase.com
```

### 2. Get API Key
1. Go to: https://commerce.coinbase.com/dashboard
2. Settings → API Keys → Create an API key
3. Copy the key

### 3. Add to .env
```env
COINBASE_API_KEY=your_api_key_here
```

### 4. Setup Webhook (Optional)
1. Go to: https://commerce.coinbase.com/dashboard
2. Settings → Webhooks
3. Add webhook URL: `https://your-domain.com/api/webhook/coinbase`
4. Copy webhook secret to `COINBASE_WEBHOOK_SECRET`

## 📁 Project Structure

```
dungeon-saas/
├── pages/
│   ├── index.js           # Landing page
│   ├── generator.js     # Dungeon generator
│   ├── pricing.js       # Crypto payment pricing
│   └── api/             # API routes
├── server/
│   └── index.js        # Coinbase integration
└── .env               # Configuration
```

## 🛠️ API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check + provider status |
| `/api/plans` | GET | Get pricing plans |
| `/api/create-checkout` | POST | Create crypto checkout |
| `/api/credits/purchase` | POST | Purchase credits |
| `/api/webhook/coinbase` | POST | Webhook handler |

## 🚢 Deployment

### Vercel
```bash
npm i -g vercel
vercel
```

### Environment Variables
Add in Vercel dashboard:
- `COINBASE_API_KEY`

## 💡 Why Crypto?

- ⚡ **Instant** - No bank delays
- 🔒 **Private** - No personal info
- 🌍 **Global** - Anyone, anywhere
- 💰 **Direct** - No payment processor fees

## 📜 License

MIT

---

**Monetization Status: Active (Coinbase Commerce)** ✅
