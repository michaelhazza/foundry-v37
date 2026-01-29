#!/bin/bash
echo "=== Response Envelope Format Verification ==="
FAILED=0
echo "Checking for incorrect envelope format..."
WRONG_FORMAT=$(grep -r "success:.*true.*data:" server/routes/ 2>/dev/null | wc -l)
if [ $WRONG_FORMAT -gt 0 ]; then
  echo "[X] FAIL: Found $WRONG_FORMAT responses using { success, data } format"
  FAILED=1
else
  echo "[OK] PASS - No incorrect success field found"
fi
if [ $FAILED -eq 0 ]; then
  echo "[OK] Response envelope format correct"
  exit 0
else
  echo "[X] Response envelope format violations found"
  exit 1
fi
