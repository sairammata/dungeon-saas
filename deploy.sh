#!/bin/bash
# Deploy Dungeon SaaS to Vercel

echo "🏰 Dungeon SaaS Deployment"
echo "========================"

cd /root/dungeon-saas

echo ""
echo "Step 1: Push to GitHub"
echo "-----------------------"
echo "Run these commands:"
echo ""
echo "  cd /root/dungeon-saas"
echo "  git init"
echo "  git add ."
echo "  git commit -m 'Dungeon SaaS with Coinbase'"
echo "  git remote add origin https://github.com/YOUR_USERNAME/dungeon-saas.git"
echo "  git push -u origin main"
echo ""

echo "Step 2: Deploy on Vercel"
echo "------------------------"
echo "1. Go to: https://vercel.com"
echo "2. Sign up/Login"
echo "3. Click 'Add New Project'"
echo "4. Import your GitHub repo"
echo "5. Add Environment Variables:"
echo ""
echo "   Variable Name: COINBASE_API_KEY"
echo "   Value: 872e5789-94aa-4058-8173-30acc21048b9"
echo ""
echo "6. Click 'Deploy'"
echo ""

echo "Step 3: Your site will be live!"
echo "-------------------------------"
echo "Vercel will give you a URL like:"
echo "  https://dungeon-saas.vercel.app"
echo ""

read -p "Press Enter when you've pushed to GitHub..."
