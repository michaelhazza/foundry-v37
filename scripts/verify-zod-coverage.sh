#!/bin/bash
echo "=== Zod Validation Coverage ==="
FAILED=0
MISSING=0
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  MUTATION_ROUTES=$(grep -E 'router\.(post|put|patch)' "$route_file" 2>/dev/null | wc -l)
  VALIDATED=$(grep "validateBody" "$route_file" 2>/dev/null | wc -l)
  if [ $MUTATION_ROUTES -gt $VALIDATED ]; then
    echo "[WARN] $(basename $route_file): $MUTATION_ROUTES mutations but only $VALIDATED validated"
    MISSING=$((MISSING + MUTATION_ROUTES - VALIDATED))
  fi
done
if [ $MISSING -eq 0 ]; then
  echo "[OK] PASS - All mutation routes validated"
fi
exit 0
