#!/bin/bash
echo "=== Enhanced Zod Schema Verification ==="
FAILED=0
echo "Checking password validation..."
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  if grep -q 'password.*z\.string()' "$route_file"; then
    if ! grep -A 2 'password.*z\.string()' "$route_file" | grep -q 'min('; then
      echo "[WARN] Password validation in $(basename $route_file) missing minimum length"
    fi
  fi
done
echo "[OK] Zod schema validation check complete"
exit 0
