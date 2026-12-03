#!/usr/bin/env bash
# One owned preview per job; refuse stale listeners instead of testing the wrong app.
set -euo pipefail
port=8080
node - "$port" <<'NODE'
const net = require('node:net');
const server = net.createServer();
server.once('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(Number(process.argv[2]), '127.0.0.1', () => server.close());
NODE
log="${RUNNER_TEMP:-/tmp}/oti-preview.log"
npm run preview -- --port "$port" >"$log" 2>&1 &
pid=$!
if ! npx wait-on "http-get://127.0.0.1:$port/" --timeout 90000 ||
   ! kill -0 "$pid" 2>/dev/null; then
  tail -100 "$log" >&2
  kill "$pid" 2>/dev/null || true
  exit 1
fi
echo "::notice::Preview SSR disponível em 127.0.0.1:$port (PID $pid)."
