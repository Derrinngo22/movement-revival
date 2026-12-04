# Deploying Movement Revival

The app runs on your Oracle Cloud VM: web app + API behind Caddy, which gets a free HTTPS
certificate automatically. No domain? The setup uses `<your-ip-with-dashes>.sslip.io`
(e.g. `129-146-12-34.sslip.io`), which points at your VM for free.

Works on Ubuntu and Oracle Linux, ARM (Ampere) or AMD shapes.

## 1. Open ports 80 and 443 in Oracle Cloud (one time)

Oracle blocks web traffic by default at the network level:

1. Oracle Cloud console → **Networking → Virtual cloud networks** → your VCN.
2. Open the subnet your VM uses → its **Security List** (usually "Default Security List").
3. **Add Ingress Rules**, twice:
   - Source CIDR `0.0.0.0/0`, IP protocol TCP, destination port `80`
   - Source CIDR `0.0.0.0/0`, IP protocol TCP, destination port `443`

(The setup script opens the same ports in the VM's own firewall.)

## 2. Run the setup script on the VM (one time)

SSH into the VM, then:

```bash
curl -fsSL https://raw.githubusercontent.com/Derrinngo22/movement-revival/claude/v2-plan/deploy/setup.sh | sudo bash
```

It asks for an admin password, then installs everything and prints your URL. It takes a few
minutes. It's safe to run again.

Have your own domain? Point its DNS A record at the VM's public IP, then run with
`DOMAIN=yourdomain.com` before `bash`:
`curl -fsSL <same url> | sudo DOMAIN=yourdomain.com bash`

## 3. Open the site

Visit the URL it printed. The first visit can take ~30 seconds while the certificate is issued.

## 4. Turn on auto-deploy (one time)

The setup script prints 3 values at the end. In GitHub, open the repo → **Settings → Secrets and variables → Actions → New repository secret**, and add each one:

| Name | Value |
|---|---|
| `DEPLOY_HOST` | the server IP |
| `DEPLOY_KNOWN_HOSTS` | the host key line |
| `DEPLOY_SSH_KEY` | the private key, including the BEGIN/END lines |

To print them again, re-run setup (it's safe): `sudo bash /opt/movement-revival/deploy/setup.sh`.

From then on, every push to `claude/v2-plan` does this:
1. GitHub checks the code (typecheck and lint). If that fails, nothing is deployed.
2. GitHub connects over SSH as `deployer`. That key can only run the update command, nothing else.
3. The server pulls, builds and restarts. If the build or startup fails, it **rolls back** to the previous version, so the site stays up. The failed run shows red in the GitHub **Actions** tab.

Port 22 must be open to the internet (it is by default on Oracle). If you later deploy from a different branch, change `branches:` in `.github/workflows/deploy.yml` and re-run setup with `BRANCH=<name>`.

## Updating by hand

```bash
sudo /usr/local/sbin/movement-revival-update
```

Your injuries are kept: the database lives in `/var/lib/movement-revival`, outside the code.

## Changing the admin password

```bash
sudo nano /etc/movement-revival.env
```

Change the `ADMIN_PASSWORD=` line, save, then:

```bash
sudo systemctl restart movement-revival
```

## Backing up the injuries

```bash
sudo cp /var/lib/movement-revival/movement-revival.db ~/movement-revival-backup.db
```

## Troubleshooting

- App logs: `sudo journalctl -u movement-revival -n 100`
- HTTPS/proxy logs: `sudo journalctl -u caddy -n 100`
- Site doesn't load at all: re-check step 1 (the most common cause).

## Android app (APK)

The phone app talks to the server you just set up.

1. In `eas.json`, replace `https://REPLACE-WITH-YOUR-SERVER.sslip.io` with your URL from step 2.
2. Create a free account at expo.dev, then on your PC in the project folder:

   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest build -p android --profile preview
   ```

3. When the build finishes (10–20 min on the free tier), open the link it prints on your
   Android phone, download the APK and install it (allow "install unknown apps").

iPhone: installing outside the App Store needs a paid Apple developer account, so use the
web app (add it to your home screen from Safari) or Expo Go during development.
