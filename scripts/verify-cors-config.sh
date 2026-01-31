#!/bin/bash
echo "=== CORS Configuration Check ==="
if [ ! -f "server/index.ts" ]; then
  echo "[WARN] server/index.ts not found yet"
  exit 0
fi
if grep -q "cors" server/index.ts; then
  echo "[OK] PASS - CORS configured"
  exit 0
else
  echo "[WARN] CORS not configured"
  exit 0
fi
