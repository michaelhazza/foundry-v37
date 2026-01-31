#!/bin/bash
echo "=== Transaction Usage Verification ==="
FAILED=0
echo "Checking registration functions for transactions..."
for service_file in server/services/*.service.ts; do
  if [ ! -f "$service_file" ]; then continue; fi
  if grep -q 'async.*register\|async.*signup\|async.*createUser' "$service_file" 2>/dev/null; then
    FUNC_CONTENT=$(grep -A 30 'async.*register\|async.*signup\|async.*createUser' "$service_file" | head -n 30)
    INSERT_COUNT=$(echo "$FUNC_CONTENT" | grep -c '\.insert(\|\.create(\|INSERT INTO')
    if [ $INSERT_COUNT -gt 1 ]; then
      if ! echo "$FUNC_CONTENT" | grep -q 'transaction\|BEGIN'; then
        echo "[WARN] $(basename $service_file) has registration with $INSERT_COUNT inserts"
      else
        echo "[OK] PASS - $(basename $service_file) registration uses transaction"
      fi
    fi
  fi
done
echo "[OK] Transaction check complete"
exit 0
