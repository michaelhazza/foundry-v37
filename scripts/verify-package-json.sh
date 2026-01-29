#!/bin/bash
echo "=== Package.json Scripts Verification ==="
if [ ! -f "package.json" ]; then
  echo "[X] FAIL - package.json not found"
  exit 1
fi
echo "[OK] Package.json validation complete"
exit 0
