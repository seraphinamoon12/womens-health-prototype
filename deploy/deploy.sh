#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REMOTE_USER="${REMOTE_USER:-ubuntu}"
REMOTE_HOST="${REMOTE_HOST:-}"
SSH_KEY_PATH="${SSH_KEY_PATH:-}"
APP_DIR="${APP_DIR:-/opt/womens-health-prototype}"
APP_USER="${APP_USER:-womens-health}"
APP_GROUP="${APP_GROUP:-womens-health}"
BACKEND_PORT="${BACKEND_PORT:-8000}"
APP_DOMAIN="${APP_DOMAIN:-:80}"
if [[ -n "${BACKEND_ALLOWED_ORIGINS:-}" ]]; then
  BACKEND_ALLOWED_ORIGINS="${BACKEND_ALLOWED_ORIGINS}"
elif [[ "${APP_DOMAIN}" == ":80" ]]; then
  BACKEND_ALLOWED_ORIGINS="http://${REMOTE_HOST}"
else
  BACKEND_ALLOWED_ORIGINS="https://${APP_DOMAIN},http://${APP_DOMAIN}"
fi

if [[ -z "${REMOTE_HOST}" ]]; then
  echo "Set REMOTE_HOST to the EC2 public IP or DNS name."
  exit 1
fi

SSH_OPTS=(-o StrictHostKeyChecking=accept-new)
if [[ -n "${SSH_KEY_PATH}" ]]; then
  SSH_OPTS+=(-i "${SSH_KEY_PATH}")
fi

REMOTE="${REMOTE_USER}@${REMOTE_HOST}"
STAGING_DIR="/tmp/womens-health-prototype-release"

tar \
  --exclude='.git' \
  --exclude='.venv' \
  --exclude='backend/.venv' \
  --exclude='frontend/node_modules' \
  --exclude='frontend/dist' \
  --exclude='**/__pycache__' \
  -czf - \
  -C "${ROOT_DIR}" \
  README.md backend frontend src docs scripts deploy infrastructure systemd Caddyfile | \
  ssh "${SSH_OPTS[@]}" "${REMOTE}" "rm -rf '${STAGING_DIR}' && mkdir -p '${STAGING_DIR}' && tar -xzf - -C '${STAGING_DIR}'"

ssh "${SSH_OPTS[@]}" "${REMOTE}" \
  "APP_DIR='${APP_DIR}' APP_USER='${APP_USER}' APP_GROUP='${APP_GROUP}' BACKEND_PORT='${BACKEND_PORT}' APP_DOMAIN='${APP_DOMAIN}' BACKEND_ALLOWED_ORIGINS='${BACKEND_ALLOWED_ORIGINS}' STAGING_DIR='${STAGING_DIR}' bash -se" <<'EOF'
set -euo pipefail

cd "${STAGING_DIR}"
sudo mkdir -p "${APP_DIR}/current" "${APP_DIR}/shared"
rsync -a --delete "${STAGING_DIR}/" "${APP_DIR}/current/"
sudo chgrp -R "${APP_GROUP}" "${APP_DIR}"
sudo chmod -R g+rX "${APP_DIR}"
sudo find "${APP_DIR}" -type d -exec chmod g+s {} +

if [[ ! -f "${APP_DIR}/shared/backend.env" ]]; then
  sudo cp "${APP_DIR}/current/backend/.env.production" "${APP_DIR}/shared/backend.env"
fi

if [[ ! -f "${APP_DIR}/shared/frontend.env" ]]; then
  sudo cp "${APP_DIR}/current/frontend/.env.production" "${APP_DIR}/shared/frontend.env"
fi

sudo sed -i "s|^ALLOWED_ORIGINS=.*|ALLOWED_ORIGINS=${BACKEND_ALLOWED_ORIGINS}|" "${APP_DIR}/shared/backend.env"
sudo sed -i "s|^VITE_API_BASE_URL=.*|VITE_API_BASE_URL=/api|" "${APP_DIR}/shared/frontend.env"

cd "${APP_DIR}/current/backend"
python3 -m venv .venv
.venv/bin/pip install --upgrade pip
.venv/bin/pip install -r requirements.txt

cd "${APP_DIR}/current/frontend"
npm ci
set -a
source "${APP_DIR}/shared/frontend.env"
set +a
npm run build

sudo sed \
  -e "s|__APP_USER__|${APP_USER}|g" \
  -e "s|__APP_GROUP__|${APP_GROUP}|g" \
  -e "s|__APP_DIR__|${APP_DIR}/current|g" \
  -e "s|__ENV_FILE__|${APP_DIR}/shared/backend.env|g" \
  -e "s|__BACKEND_PORT__|${BACKEND_PORT}|g" \
  "${APP_DIR}/current/systemd/womens-health-backend.service" > /etc/systemd/system/womens-health-backend.service

sudo sed \
  -e "s|__APP_DOMAIN__|${APP_DOMAIN}|g" \
  -e "s|__FRONTEND_ROOT__|${APP_DIR}/current/frontend/dist|g" \
  -e "s|__BACKEND_UPSTREAM__|127.0.0.1:${BACKEND_PORT}|g" \
  "${APP_DIR}/current/Caddyfile" > /etc/caddy/Caddyfile

sudo systemctl daemon-reload
sudo systemctl enable womens-health-backend.service
sudo systemctl restart womens-health-backend.service
sudo systemctl restart caddy
sudo systemctl --no-pager --full status womens-health-backend.service
sudo systemctl --no-pager --full status caddy
curl --fail --silent "http://127.0.0.1:${BACKEND_PORT}/health" >/dev/null
EOF

echo "Deployment completed to ${REMOTE_HOST}"
