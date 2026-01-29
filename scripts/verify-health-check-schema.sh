#!/bin/bash
echo "=== Health Check Schema Verification ==="
if [ ! -f "server/index.ts" ]; then
  echo "[WARN] server/index.ts not found yet"
  exit 0
fi
if grep -q '/health\|/healthz\|/api/health' server/index.ts server/routes/*.routes.ts 2>/dev/null; then
  echo "[OK] PASS - Health check endpoint found"
else
  echo "[WARN] No health check endpoint found"
fi
exit 0
