# Dungeon SaaS - Vercel Deployment

## Quick Deploy

### 1. Push to GitHub
```bash
cd /root/dungeon-saas
git init
git add .
git commit -m "Dungeon SaaS with Coinbase Commerce"
git remote add origin https://github.com/YOUR_USER/dungeon-saas.git
git push -u origin main
```

### 2. Deploy on Vercel
1. Go to: https://vercel.com
2. Sign up (use GitHub)
3. Click **"Add New..."** → **"Project"**
4. Import your GitHub repo
5. Click **"Environment Variables"**
6. Add:
   - Name: `COINBASE_API_KEY`
   - Value: `872e5789-94aa-4058-8173-30acc21048b9`
7. Click **"Deploy"**

### 3. Done! 🎉
Your site will be live at:
```
https://dungeon-saas.vercel.app
```

## Custom Domain (Optional)
1. Vercel Dashboard → Your Project → Settings → Domains
2. Add your domain (e.g., dungeonmaker.com)
3. Update DNS records

## Update Code
```bash
git add .
git commit -m "your changes"
git push
# Vercel auto-deploys!
```
