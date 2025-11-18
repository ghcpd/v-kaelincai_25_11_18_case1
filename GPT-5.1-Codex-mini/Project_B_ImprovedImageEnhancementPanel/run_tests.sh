#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
LOG_DIR=logs
RESULTS_DIR=results
npm install
mkdir -p "$LOG_DIR" "$RESULTS_DIR"
PYTHON_COMMAND=python
$PYTHON_COMMAND -m http.server 3000 >"$LOG_DIR/server.log" 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" >/dev/null 2>&1' EXIT
SERVER_OK=0
for _ in {1..15}; do
  if curl -sSf http://localhost:3000 >/dev/null; then
    SERVER_OK=1
    break
  fi
  sleep 1
done
if [ "$SERVER_OK" -ne 1 ]; then
  echo "Server failed to respond on http://localhost:3000" >&2
  exit 1
fi
PROJECT_KEY=B npm test | tee "$LOG_DIR/run_tests_shell.log"
