#!/bin/bash
echo "=== Transaction Boundaries Verification ==="
FAILED=0
echo "Checking soft delete cascade operations..."
for service_file in server/services/*.service.ts; do
  if [ -f "$service_file" ]; then
    if grep -q 'deleted_at.*new Date()\|deletedAt.*new Date()' "$service_file"; then
      DELETE_FUNC=$(grep -A 50 'delete.*function\|async.*delete' "$service_file" | head -n 50)
      UPDATE_COUNT=$(echo "$DELETE_FUNC" | grep -c '\.update(\|UPDATE ')
      if [ $UPDATE_COUNT -gt 1 ]; then
        if ! echo "$DELETE_FUNC" | grep -q 'transaction\|BEGIN'; then
          echo "[WARN] $(basename $service_file) has $UPDATE_COUNT soft delete updates"
        fi
      fi
    fi
  fi
done
echo "[OK] Transaction boundaries check complete"
exit 0
