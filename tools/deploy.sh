#!/bin/sh
# Check the content, then copy site/ to the web root.  tools/deploy.sh [--force]
set -e
cd "$(dirname "$0")/.."
DEST=/var/www/orindahorseplay.org
if [ "$1" != "--force" ]; then
  node tools/check.js >/dev/null || { echo "content has errors (run node tools/check.js). Use --force to deploy anyway."; exit 1; }
fi
sudo mkdir -p "$DEST"
sudo chown cc:cc "$DEST"
rsync -a --delete --exclude '.*' site/ "$DEST"/
echo "deployed $(find "$DEST" -type f | wc -l) files to $DEST at $(date '+%Y-%m-%d %H:%M:%S %Z')"
