#!/usr/bin/env bash
# Runs the whole Postman collection (all API methods + 400/404/415/422 cases) against a running API.
set -euo pipefail
cd "$(dirname "$0")"
npx -y newman@6 run postman/restoranas.postman_collection.json --env-var "baseUrl=${BASE_URL:-http://localhost:8080/api}" "$@"
