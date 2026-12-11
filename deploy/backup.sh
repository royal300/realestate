#!/usr/bin/env bash
# Nightly backup of the real_estate database only. Keeps 14 days.
# Installed as /etc/cron.d/realestate-backup:  30 2 * * * root /var/www/realestate/deploy/backup.sh
set -euo pipefail
DIR=/var/www/realestate/backups
mkdir -p "$DIR"
# Credentials come from the app's DATABASE_URL so they live in one place (.env).
URL=$(grep '^DATABASE_URL=' /var/www/realestate/.env | cut -d'"' -f2)
USER=$(echo "$URL" | sed -E 's#mysql://([^:]+):.*#\1#')
export MYSQL_PWD=$(echo "$URL" | sed -E 's#mysql://[^:]+:([^@]+)@.*#\1#')
mysqldump -u "$USER" --single-transaction --routines real_estate | gzip > "$DIR/real_estate-$(date +%F).sql.gz"
find "$DIR" -name 'real_estate-*.sql.gz' -mtime +14 -delete
