#!/bin/bash
echo "=== Endpoint Path Verification ==="
FAILED=0
echo "Checking parameter naming conventions..."
PARAM_ISSUES=0
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  if grep -E "router\..*'[^']*:[A-Z]" "$route_file" 2>/dev/null | grep -q '.'; then
    echo "[X] FAIL: $(basename $route_file) has uppercase parameter"
    PARAM_ISSUES=1
    FAILED=1
  fi
done
if [ $PARAM_ISSUES -eq 0 ]; then
  echo "[OK] PASS - Parameter naming follows conventions"
fi
if [ $FAILED -eq 0 ]; then
  echo "[OK] PASS - No critical path violations"
  exit 0
else
  echo "[X] FAIL - Path violations found"
  exit 1
fi
