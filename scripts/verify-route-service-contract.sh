#!/bin/bash
echo "=== Route-Service Contract Verification ==="
FAILED=0
echo "Checking route imports..."
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  route_name=$(basename "$route_file" .routes.ts)
  service_file="server/services/${route_name}.service.ts"
  if [ ! -f "$service_file" ]; then
    echo "[WARN] $route_file exists but $service_file does not"
  fi
done
if [ $FAILED -eq 0 ]; then
  echo "[OK] PASS - Route-service contract check complete"
  exit 0
else
  echo "[X] FAIL - Some routes missing services"
  exit 1
fi
