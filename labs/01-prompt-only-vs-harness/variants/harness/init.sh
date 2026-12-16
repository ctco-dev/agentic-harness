#!/usr/bin/env bash
# Install dependencies and run every check. Exit non-zero on the first failure.
set -euo pipefail
cd "$(dirname "$0")"

echo "==> npm install"
npm install --no-audit --no-fund --loglevel=error

if [ ! -f src/index.ts ]; then
  echo "==> src/index.ts does not exist yet: nothing to verify. Start with the first feature."
  exit 0
fi

echo "==> typecheck"
npm run --silent typecheck

echo "==> tests"
npm test --silent

echo "==> smoke test: start the server and call /health"
PORT=3917 DATA_FILE="$(mktemp -d)/tasks.json" npm start --silent >/tmp/taskboard-init.log 2>&1 &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null || true' EXIT
for _ in $(seq 1 20); do
  if curl -fsS http://localhost:3917/health >/dev/null 2>&1; then
    echo "OK: server answered /health"
    exit 0
  fi
  sleep 0.5
done
echo "FAIL: server did not answer /health. Log:" >&2
cat /tmp/taskboard-init.log >&2
exit 1
