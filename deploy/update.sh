#!/usr/bin/env bash
# Pull the latest code, rebuild and restart. Run on the VM:  sudo bash /opt/movement-revival/deploy/update.sh
# The database in /var/lib/movement-revival is not touched.
set -euo pipefail
APP_DIR=/opt/movement-revival
APP_USER=movement
[[ $EUID -eq 0 ]] || { echo "run with sudo" >&2; exit 1; }

BRANCH="${BRANCH:-$(sudo -u "$APP_USER" git -C "$APP_DIR" rev-parse --abbrev-ref HEAD)}"
echo "==> Updating to latest $BRANCH"
sudo -u "$APP_USER" git -C "$APP_DIR" fetch --depth 1 origin "$BRANCH"
sudo -u "$APP_USER" git -C "$APP_DIR" checkout -B "$BRANCH" FETCH_HEAD
sudo -u "$APP_USER" -H bash -c "cd '$APP_DIR' && npm ci --no-audit --no-fund && npm run build"
systemctl restart movement-revival
sleep 2
if systemctl is-active --quiet movement-revival; then
  echo "==> Updated and running"
else
  echo "Failed to start: sudo journalctl -u movement-revival -n 50" >&2
  exit 1
fi
