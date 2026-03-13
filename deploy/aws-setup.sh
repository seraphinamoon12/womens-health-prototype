#!/usr/bin/env bash
set -euo pipefail

APP_USER="${APP_USER:-womens-health}"
APP_GROUP="${APP_GROUP:-womens-health}"
APP_DIR="${APP_DIR:-/opt/womens-health-prototype}"
NODE_MAJOR="${NODE_MAJOR:-20}"

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run this script as root or with sudo."
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y ca-certificates curl gnupg lsb-release rsync git unzip python3 python3-venv python3-pip build-essential debian-keyring debian-archive-keyring apt-transport-https

install -m 0755 -d /etc/apt/keyrings

if [[ ! -f /etc/apt/keyrings/nodesource.gpg ]]; then
  curl -fsSL "https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key" | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg
fi
echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_${NODE_MAJOR}.x nodistro main" > /etc/apt/sources.list.d/nodesource.list

if [[ ! -f /usr/share/keyrings/caddy-stable-archive-keyring.gpg ]]; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
fi
if [[ ! -f /etc/apt/sources.list.d/caddy-stable.list ]]; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
fi

apt-get update
apt-get install -y nodejs caddy

if ! getent group "${APP_GROUP}" >/dev/null; then
  groupadd --system "${APP_GROUP}"
fi

if ! id -u "${APP_USER}" >/dev/null 2>&1; then
  useradd --system --gid "${APP_GROUP}" --home-dir "${APP_DIR}" --create-home --shell /usr/sbin/nologin "${APP_USER}"
fi

usermod -aG "${APP_GROUP}" ubuntu || true

install -d -m 2775 -o ubuntu -g "${APP_GROUP}" "${APP_DIR}"
install -d -m 2775 -o ubuntu -g "${APP_GROUP}" "${APP_DIR}/current"
install -d -m 2775 -o ubuntu -g "${APP_GROUP}" "${APP_DIR}/shared"
install -d -m 0755 -o root -g root /var/log/womens-health

systemctl enable caddy

echo "Server setup complete."
echo "Application directory: ${APP_DIR}"
