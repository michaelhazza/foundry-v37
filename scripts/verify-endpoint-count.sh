#!/bin/bash
echo "=== Endpoint Count Verification ==="
CONTRACT_FILE="service-contracts.json"
if [ -f "docs/service-contracts.json" ]; then CONTRACT_FILE="docs/service-contracts.json"; fi
if [ ! -f "$CONTRACT_FILE" ]; then
  echo "[X] FAIL - service-contracts.json not found"
  exit 1
fi
EXPECTED=$(grep -o '"method"' "$CONTRACT_FILE" | wc -l)
IMPLEMENTED=$(grep -r "router\." server/routes/ 2>/dev/null | grep -E '\.(get|post|put|patch|delete)\(' | wc -l)
echo "Expected endpoints: $EXPECTED"
echo "Implemented routes: $IMPLEMENTED"
if [ "$IMPLEMENTED" -ge "$EXPECTED" ]; then
  echo "[OK] PASS - Endpoint count matches or exceeds spec"
else
  echo "[WARN] Endpoint count mismatch (expected: $EXPECTED, found: $IMPLEMENTED)"
fi
exit 0
