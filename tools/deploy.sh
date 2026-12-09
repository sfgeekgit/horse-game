#!/bin/sh
# Copy site/ to the web root.  tools/deploy.sh
set -e
cd "$(dirname "$0")/.."
DEST=/var/www/orindahorseplay.org
sudo mkdir -p "$DEST"
sudo chown cc:cc "$DEST"
rsync -a --delete --exclude '.*' site/ "$DEST"/
echo "deployed $(find "$DEST" -type f | wc -l) files to $DEST at $(date '+%Y-%m-%d %H:%M:%S %Z')"
