#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
VENV_DIR="$BACKEND_DIR/.venv"
BACKEND_PORT="${BACKEND_PORT:-8000}"
FRONTEND_PORT="${FRONTEND_PORT:-4173}"
BACKEND_BASE_URL="http://127.0.0.1:${BACKEND_PORT}"
FRONTEND_BASE_URL="http://127.0.0.1:${FRONTEND_PORT}"
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  if [[ -n "$BACKEND_PID" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
    wait "$BACKEND_PID" 2>/dev/null || true
  fi

  if [[ -n "$FRONTEND_PID" ]] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill "$FRONTEND_PID" 2>/dev/null || true
    wait "$FRONTEND_PID" 2>/dev/null || true
  fi
}

wait_for_http() {
  local url="$1"
  local label="$2"

  for _ in {1..60}; do
    if curl --silent --fail "$url" >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done

  echo "$label did not become ready at $url" >&2
  return 1
}

trap cleanup EXIT

cd "$ROOT_DIR"

if [[ ! -d "$VENV_DIR" ]]; then
  python3 -m venv "$VENV_DIR"
fi

source "$VENV_DIR/bin/activate"
python -m pip install --quiet --upgrade pip
python -m pip install --quiet -r "$BACKEND_DIR/requirements.txt"

if [[ ! -d "$FRONTEND_DIR/node_modules" ]]; then
  npm --prefix "$FRONTEND_DIR" ci
fi

python "$ROOT_DIR/scripts/validate_synthetic_cases.py"
pytest -q "$BACKEND_DIR/tests"
npm --prefix "$FRONTEND_DIR" run build

python -m uvicorn app.main:app --app-dir "$BACKEND_DIR" --host 127.0.0.1 --port "$BACKEND_PORT" >/tmp/womens-health-backend.log 2>&1 &
BACKEND_PID=$!
wait_for_http "$BACKEND_BASE_URL/health" "Backend"

npm --prefix "$FRONTEND_DIR" run preview -- --host 127.0.0.1 --port "$FRONTEND_PORT" >/tmp/womens-health-frontend.log 2>&1 &
FRONTEND_PID=$!
wait_for_http "$FRONTEND_BASE_URL" "Frontend"

BACKEND_BASE_URL="$BACKEND_BASE_URL" FRONTEND_BASE_URL="$FRONTEND_BASE_URL" node --test "$ROOT_DIR/tests/integration/full-stack.test.js"
