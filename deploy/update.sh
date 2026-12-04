#!/usr/bin/env bash
# Pull the latest code, rebuild and restart. If the build or startup fails, the previous
# version is restored, so a bad push never takes the site down.
#
# Run on the VM:  sudo bash /opt/movement-revival/deploy/update.sh
# GitHub Actions runs the installed copy (/usr/local/sbin/movement-revival-update) over SSH.
# The database in /var/lib/movement-revival is never touched.
set -euo pipefail
# Oracle Linux's sudo leaves /usr/local/bin out of PATH, where Caddy and the update command live.
export PATH="/usr/local/sbin:/usr/local/bin:$PATH"
APP_DIR=/opt/movement-revival
APP_USER=movement
ENV_FILE=/etc/movement-revival.env
[[ $EUID -eq 0 ]] || { echo "run with sudo" >&2; exit 1; }

as_app() { sudo -u "$APP_USER" -H "$@"; }
PORT="$(sed -n 's/^PORT=//p' "$ENV_FILE" 2>/dev/null)"; PORT="${PORT:-3000}"
BRANCH="${BRANCH:-$(as_app git -C "$APP_DIR" rev-parse --abbrev-ref HEAD)}"
PREV="$(as_app git -C "$APP_DIR" rev-parse HEAD)"

checkout_latest() {
  as_app git -C "$APP_DIR" fetch --depth 1 origin "$BRANCH"
  as_app git -C "$APP_DIR" checkout -f -B "$BRANCH" FETCH_HEAD
}
build() { as_app bash -c "cd '$APP_DIR' && npm ci --no-audit --no-fund && npm run build"; }
restart_and_check() {
  systemctl restart movement-revival
  for _ in $(seq 1 20); do
    curl -fsS "http://127.0.0.1:$PORT/api/injuries" >/dev/null 2>&1 && return 0
    sleep 1
  done
  return 1
}

echo "==> Updating to latest $BRANCH (currently ${PREV:0:7})"
checkout_latest
NEW="$(as_app git -C "$APP_DIR" rev-parse HEAD)"
if [[ $NEW == "$PREV" && -z ${FORCE:-} ]]; then
  echo "==> Already up to date (${NEW:0:7})"
  exit 0
fi

if build && restart_and_check; then
  echo "==> Deployed ${NEW:0:7} and running"
  exit 0
fi

echo "!!  ${NEW:0:7} failed to build or start. Rolling back to ${PREV:0:7}" >&2
as_app git -C "$APP_DIR" checkout -f -B "$BRANCH" "$PREV"  # still in the local clone
if build && restart_and_check; then
  echo "!!  Rolled back: the site is running ${PREV:0:7}. Fix the code and push again." >&2
else
  echo "!!  Rollback also failed. Check: sudo journalctl -u movement-revival -n 100" >&2
fi
exit 1
