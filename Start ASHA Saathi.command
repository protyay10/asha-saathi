#!/bin/bash
# Double-click to run ASHA Saathi at http://localhost:3000
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.homebrew/bin"
if command -v npm >/dev/null 2>&1; then
  echo "Installing (first time only)..."
  npm install --no-audit --no-fund
  echo ""
  echo "Open http://localhost:3000 in Chrome (supervisor: http://localhost:3000/supervisor.html)"
  echo "Keep this window open. Press Ctrl+C to stop."
  npm start
else
  echo "Node.js not found - starting the browser-only demo instead."
  echo "Open http://localhost:3000 in Chrome. Keep this window open. Press Ctrl+C to stop."
  cd docs && python3 -m http.server 3000
fi
