#!/usr/bin/env bash
# One-time setup for Movement Revival on a fresh Oracle Cloud VM (Ubuntu or Oracle Linux).
# Run on the VM:  curl -fsSL <raw url of this file> | sudo bash
#   or, from a checkout:  sudo bash deploy/setup.sh
# Safe to re-run. Options (env vars): BRANCH, DOMAIN, ADMIN_PASSWORD, REPO.
set -euo pipefail
# Oracle Linux's sudo leaves /usr/local/bin out of PATH, where Caddy and the update command live.
export PATH="/usr/local/sbin:/usr/local/bin:$PATH"

REPO="${REPO:-https://github.com/Derrinngo22/movement-revival.git}"
BRANCH="${BRANCH:-claude/v2-plan}"
APP_DIR=/opt/movement-revival
DATA_DIR=/var/lib/movement-revival
ENV_FILE=/etc/movement-revival.env
APP_USER=movement
PORT=3000

log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
die() { printf '\033[1;31mError: %s\033[0m\n' "$*" >&2; exit 1; }

[[ $EUID -eq 0 ]] || die "run with sudo"
if command -v apt-get >/dev/null; then PM=apt; elif command -v dnf >/dev/null; then PM=dnf; else die "needs Ubuntu/Debian (apt) or Oracle Linux (dnf)"; fi
case "$(uname -m)" in aarch64|arm64) ARCH=arm64 ;; x86_64) ARCH=amd64 ;; *) die "unsupported CPU $(uname -m)" ;; esac

log "Installing base packages"
if [[ $PM == apt ]]; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -y && apt-get install -y git curl ca-certificates openssh-client sudo
else
  dnf install -y git curl ca-certificates openssh-clients sudo
fi

# Small VMs (the 1 GB AMD micro shape) run out of memory while building: add 2 GB of swap.
if (( $(awk '/MemTotal/ {print $2}' /proc/meminfo) < 2000000 )) && ! swapon --show | grep -q /swapfile; then
  log "Adding 2 GB swap (low-memory VM)"
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

log "Installing Node.js 22"
node_ok() { command -v node >/dev/null && node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=13)?0:1)'; }
if ! node_ok; then
  if [[ $PM == apt ]]; then curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs
  else curl -fsSL https://rpm.nodesource.com/setup_22.x | bash - && dnf install -y nodejs; fi
fi
node_ok || die "Node.js 22.13+ is required, found $(node -v 2>/dev/null || echo none)"
NODE_BIN="$(command -v node)"

log "Installing Caddy (HTTPS)"
if ! command -v caddy >/dev/null; then
  curl -fsSL "https://caddyserver.com/api/download?os=linux&arch=${ARCH}" -o /usr/local/bin/caddy
  chmod 755 /usr/local/bin/caddy
fi
CADDY_BIN="$(command -v caddy)"
id caddy >/dev/null 2>&1 || useradd --system --home /var/lib/caddy --create-home --shell /usr/sbin/nologin caddy

log "Fetching the app ($BRANCH)"
id "$APP_USER" >/dev/null 2>&1 || useradd --system --home "$APP_DIR" --shell /usr/sbin/nologin "$APP_USER"
install -d -o "$APP_USER" -g "$APP_USER" -m 750 "$DATA_DIR"
if [[ -d $APP_DIR/.git ]]; then
  sudo -u "$APP_USER" git -C "$APP_DIR" fetch --depth 1 origin "$BRANCH"
  sudo -u "$APP_USER" git -C "$APP_DIR" checkout -f -B "$BRANCH" FETCH_HEAD
else
  rm -rf "$APP_DIR" && install -d -o "$APP_USER" -g "$APP_USER" "$APP_DIR"
  sudo -u "$APP_USER" git clone --depth 1 --branch "$BRANCH" "$REPO" "$APP_DIR"
fi

log "Building (a few minutes the first time)"
sudo -u "$APP_USER" -H bash -c "cd '$APP_DIR' && npm ci --no-audit --no-fund && npm run build"

log "Settings ($ENV_FILE)"
# No domain? <ip-with-dashes>.sslip.io points at this VM for free and gets a real HTTPS certificate.
if [[ -z ${DOMAIN:-} ]]; then
  PUBLIC_IP="$(curl -fsS https://api.ipify.org 2>/dev/null || curl -fsS https://ifconfig.me 2>/dev/null || true)"
  [[ $PUBLIC_IP =~ ^[0-9]+(\.[0-9]+){3}$ ]] || die "couldn't detect the public IP; re-run with DOMAIN=<your domain or 1-2-3-4.sslip.io>"
  DOMAIN="${PUBLIC_IP//./-}.sslip.io"
fi
if [[ ! -f $ENV_FILE ]]; then
  if [[ -z ${ADMIN_PASSWORD:-} ]]; then
    read -r -s -p "Choose an admin password (for adding/editing injuries): " ADMIN_PASSWORD < /dev/tty; echo
  fi
  [[ ${#ADMIN_PASSWORD} -ge 8 ]] || die "use an admin password of at least 8 characters"
  umask 077
  cat > "$ENV_FILE" <<CONF
ADMIN_PASSWORD=$ADMIN_PASSWORD
DB_PATH=$DATA_DIR/movement-revival.db
PORT=$PORT
HOST=127.0.0.1
NODE_ENV=production
CONF
  umask 022
else
  echo "Keeping existing $ENV_FILE (edit it to change the password, then: sudo systemctl restart movement-revival)"
fi

log "Creating services"
cat > /etc/systemd/system/movement-revival.service <<UNIT
[Unit]
Description=Movement Revival
After=network-online.target
Wants=network-online.target

[Service]
User=$APP_USER
WorkingDirectory=$APP_DIR
EnvironmentFile=$ENV_FILE
ExecStart=$NODE_BIN --disable-warning=ExperimentalWarning server.js
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=$DATA_DIR

[Install]
WantedBy=multi-user.target
UNIT

install -d /etc/caddy
# If something else holds 443 on another interface (e.g. Tailscale Serve), only listen on the main IP.
CADDY_GLOBAL=""
if ip link show tailscale0 >/dev/null 2>&1; then
  MAIN_IP="$(ip -4 route get 1.1.1.1 | awk '{for (i = 1; i < NF; i++) if ($i == "src") { print $(i + 1); exit }}')"
  [[ -n $MAIN_IP ]] && CADDY_GLOBAL="{
	default_bind $MAIN_IP
}
"
fi
cat > /etc/caddy/Caddyfile <<CADDY
$CADDY_GLOBAL$DOMAIN {
	encode zstd gzip
	reverse_proxy 127.0.0.1:$PORT
}
CADDY

if ! systemctl cat caddy >/dev/null 2>&1; then
  cat > /etc/systemd/system/caddy.service <<UNIT
[Unit]
Description=Caddy
After=network-online.target
Wants=network-online.target

[Service]
User=caddy
Group=caddy
ExecStart=$CADDY_BIN run --environ --config /etc/caddy/Caddyfile
ExecReload=$CADDY_BIN reload --config /etc/caddy/Caddyfile --force
Restart=on-failure
AmbientCapabilities=CAP_NET_BIND_SERVICE
LimitNOFILE=1048576

[Install]
WantedBy=multi-user.target
UNIT
fi

log "Opening ports 80 and 443 on the VM firewall"
if command -v firewall-cmd >/dev/null && systemctl is-active --quiet firewalld; then
  firewall-cmd --permanent --add-service=http --add-service=https && firewall-cmd --reload
elif command -v iptables >/dev/null; then
  # Oracle's Ubuntu images end the INPUT chain with a REJECT rule: insert ACCEPTs before it.
  for p in 80 443; do
    iptables -C INPUT -p tcp --dport "$p" -m state --state NEW -j ACCEPT 2>/dev/null && continue
    pos="$(iptables -L INPUT --line-numbers | awk '/REJECT/ {print $1; exit}')"
    iptables -I INPUT "${pos:-1}" -p tcp --dport "$p" -m state --state NEW -j ACCEPT
  done
  command -v netfilter-persistent >/dev/null && netfilter-persistent save || true
fi

log "Setting up auto-deploy from GitHub Actions"
# A root-owned copy of update.sh: the app user can't edit what runs as root.
install -o root -g root -m 755 "$APP_DIR/deploy/update.sh" /usr/local/sbin/movement-revival-update
# 'deployer' can only run that one command over SSH: no shell, no port forwarding.
id deployer >/dev/null 2>&1 || useradd --create-home --shell /bin/sh deployer
DEPLOY_KEY=/etc/movement-revival/deploy_key
install -d -m 700 /etc/movement-revival
[[ -f $DEPLOY_KEY ]] || ssh-keygen -q -t ed25519 -N '' -C "github-actions-deploy" -f "$DEPLOY_KEY"
install -d -o deployer -g deployer -m 700 /home/deployer/.ssh
echo "restrict,command=\"sudo -n /usr/local/sbin/movement-revival-update\" $(cat "$DEPLOY_KEY.pub")" \
  > /home/deployer/.ssh/authorized_keys
chown deployer:deployer /home/deployer/.ssh/authorized_keys && chmod 600 /home/deployer/.ssh/authorized_keys
command -v restorecon >/dev/null && restorecon -R /home/deployer/.ssh || true  # SELinux (Oracle Linux)
SUDOERS=/etc/sudoers.d/movement-revival-deploy
echo "deployer ALL=(root) NOPASSWD: /usr/local/sbin/movement-revival-update" > "$SUDOERS.tmp"
chmod 440 "$SUDOERS.tmp" && visudo -cqf "$SUDOERS.tmp" && mv "$SUDOERS.tmp" "$SUDOERS"

log "Starting"
systemctl daemon-reload
systemctl enable movement-revival caddy >/dev/null
systemctl restart movement-revival caddy

for _ in $(seq 1 20); do curl -fsS "http://127.0.0.1:$PORT/api/injuries" >/dev/null 2>&1 && break; sleep 1; done
curl -fsS "http://127.0.0.1:$PORT/api/injuries" >/dev/null || die "the app didn't start: sudo journalctl -u movement-revival -n 50"

log "Done"
cat <<MSG
App is running. Once ports 80/443 are open in Oracle Cloud (see deploy/DEPLOY.md, step 1),
it will be live at:

    https://$DOMAIN

The HTTPS certificate is issued on the first visit (can take ~30 seconds).
Logs:    sudo journalctl -u movement-revival -f
Update:  sudo /usr/local/sbin/movement-revival-update
MSG

HOST_IP="${PUBLIC_IP:-$(curl -fsS https://api.ipify.org 2>/dev/null || echo YOUR-SERVER-IP)}"
cat <<MSG

---------------------------------------------------------------------------------------
Auto-deploy: add these 3 secrets in GitHub → repo Settings → Secrets and variables →
Actions → New repository secret (see deploy/DEPLOY.md). To show them again later:
  sudo bash $APP_DIR/deploy/setup.sh   (safe to re-run)

DEPLOY_HOST
$HOST_IP

DEPLOY_KNOWN_HOSTS
$HOST_IP $(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub 2>/dev/null || echo "(no SSH host key found)")

DEPLOY_SSH_KEY  (copy everything including the BEGIN/END lines)
$(cat "$DEPLOY_KEY")
---------------------------------------------------------------------------------------
MSG
