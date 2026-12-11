#!/usr/bin/env bash
# Run on the VPS from /var/www/realestate to deploy the latest commit on main.
set -euo pipefail
cd /var/www/realestate

git pull --ff-only origin main
npm ci --no-audit --no-fund
npx prisma migrate deploy
# The VPS has 1 vCPU and is shared with other apps: build at low priority with a memory cap.
NODE_OPTIONS=--max-old-space-size=1536 nice -n 15 npm run build
pm2 reload ecosystem.config.cjs --update-env 2>/dev/null || pm2 start ecosystem.config.cjs
pm2 save
echo "Deployed $(git rev-parse --short HEAD)"
