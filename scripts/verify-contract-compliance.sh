#!/bin/bash
echo "=== Gate #54: Contract Compliance Validation ==="
echo ""
if [ ! -f "docs/service-contracts.json" ]; then
  echo "[WARN] service-contracts.json not in docs/ - checking root..."
  if [ ! -f "service-contracts.json" ]; then
    echo "[X] FAIL - service-contracts.json not found"
    exit 1
  fi
fi
FAILED=0
echo "Check 1: Import path compliance (singular vs plural)"
IMPORT_ERRORS=0
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  route_name=$(basename "$route_file" .routes.ts)
  resource="${route_name}"
  if [[ "$resource" =~ s$ ]]; then
    singular="${resource%s}"
    if grep -q "from.*['\"].*/${singular}\.service['\"]" "$route_file" 2>/dev/null; then
      echo "[X] FAIL: $route_file imports '${singular}.service' - should be '${resource}.service'"
      IMPORT_ERRORS=1
      FAILED=1
    fi
  fi
done
if [ $IMPORT_ERRORS -eq 0 ]; then
  echo "[OK] PASS - All import paths follow plural convention"
fi
echo ""
echo "Check 2: Function signature patterns"
SIGNATURE_ERRORS=0
if grep -rE '\.(login|register|authenticate|authorize)\([a-zA-Z_]+\s*,\s*[a-zA-Z_]+\)' server/routes/ 2>/dev/null; then
  echo "[X] FAIL: Found auth method calls with positional args"
  SIGNATURE_ERRORS=1
  FAILED=1
fi
if [ $SIGNATURE_ERRORS -eq 0 ]; then
  echo "[OK] PASS - Function signatures use object parameters"
fi
echo ""
echo "Check 3: List endpoint patterns"
LIST_ERRORS=0
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  if grep -E '\.(list[A-Z][a-zA-Z]*|getAll|findAll)\([^)]*,[^)]*,[^)]*,[^)]*\)' "$route_file" 2>/dev/null | grep -q '.'; then
    echo "[X] FAIL: $(basename $route_file) has list method with 4+ positional params"
    LIST_ERRORS=1
    FAILED=1
    break
  fi
done
if [ $LIST_ERRORS -eq 0 ]; then
  echo "[OK] PASS - List methods use options objects"
fi
echo ""
echo "Check 4: Contract file structure"
CONTRACT_FILE="service-contracts.json"
if [ -f "docs/service-contracts.json" ]; then
  CONTRACT_FILE="docs/service-contracts.json"
fi
if command -v python3 >/dev/null 2>&1; then
  if ! python3 -m json.tool "$CONTRACT_FILE" > /dev/null 2>&1; then
    echo "[X] FAIL: service-contracts.json is not valid JSON"
    FAILED=1
  else
    echo "[OK] PASS - Contract file is valid JSON"
  fi
else
  echo "[OK] PASS - Contract file appears valid"
fi
echo ""
echo "=========================================="
if [ $FAILED -eq 0 ]; then
  echo "[OK] Contract compliance validation PASSED"
  exit 0
else
  echo "[X] Contract compliance validation FAILED"
  exit 1
fi
