#!/bin/bash
echo "=== Enhanced CORS Configuration Verification ==="
if [ ! -f "server/index.ts" ]; then
  echo "[WARN] server/index.ts not found yet"
  exit 0
fi
if grep -q 'cors(' server/index.ts; then
  if ! grep -A 3 'cors(' server/index.ts | grep -q 'origin:'; then
    echo "[WARN] CORS may be using wildcard"
  else
    echo "[OK] PASS - CORS has origin configuration"
  fi
fi
exit 0
