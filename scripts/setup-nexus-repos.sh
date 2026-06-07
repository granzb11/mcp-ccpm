#!/usr/bin/env bash
# Configures Nexus with npm, PyPI, and Docker repositories via the REST API.
# Run this after Nexus is up and the admin password has been changed.
#
# Usage:
#   NEXUS_URL=http://nexus.example.com NEXUS_PASS=yourpassword ./setup-nexus-repos.sh

set -euo pipefail

NEXUS_URL="${NEXUS_URL:-http://localhost:8081}"
NEXUS_USER="${NEXUS_USER:-admin}"
NEXUS_PASS="${NEXUS_PASS:?NEXUS_PASS environment variable is required}"

API="${NEXUS_URL}/service/rest/v1/repositories"

curl_nexus() {
  curl -sf -u "${NEXUS_USER}:${NEXUS_PASS}" \
    -H "Content-Type: application/json" \
    "$@"
}

create_repo() {
  local format="$1" type="$2" body="$3"
  echo "Creating ${format} ${type} repository..."
  curl_nexus -X POST "${API}/${format}/${type}" -d "${body}" && echo "  OK" || echo "  Already exists or failed (check Nexus UI)"
}

# ──────────────────────────────────────────────
# npm
# ──────────────────────────────────────────────
create_repo npm proxy '{
  "name": "npm-proxy",
  "online": true,
  "storage": { "blobStoreName": "default", "strictContentTypeValidation": true },
  "proxy": { "remoteUrl": "https://registry.npmjs.org", "contentMaxAge": 1440, "metadataMaxAge": 1440 },
  "negativeCache": { "enabled": true, "timeToLive": 1440 },
  "httpClient": { "blocked": false, "autoBlock": true }
}'

create_repo npm hosted '{
  "name": "npm-hosted",
  "online": true,
  "storage": { "blobStoreName": "default", "strictContentTypeValidation": true, "writePolicy": "allow_once" }
}'

create_repo npm group '{
  "name": "npm-group",
  "online": true,
  "storage": { "blobStoreName": "default", "strictContentTypeValidation": true },
  "group": { "memberNames": ["npm-hosted", "npm-proxy"] }
}'

# ──────────────────────────────────────────────
# PyPI
# ──────────────────────────────────────────────
create_repo pypi proxy '{
  "name": "pypi-proxy",
  "online": true,
  "storage": { "blobStoreName": "default", "strictContentTypeValidation": true },
  "proxy": { "remoteUrl": "https://pypi.org", "contentMaxAge": 1440, "metadataMaxAge": 1440 },
  "negativeCache": { "enabled": true, "timeToLive": 1440 },
  "httpClient": { "blocked": false, "autoBlock": true }
}'

create_repo pypi hosted '{
  "name": "pypi-hosted",
  "online": true,
  "storage": { "blobStoreName": "default", "strictContentTypeValidation": true, "writePolicy": "allow_once" }
}'

create_repo pypi group '{
  "name": "pypi-group",
  "online": true,
  "storage": { "blobStoreName": "default", "strictContentTypeValidation": true },
  "group": { "memberNames": ["pypi-hosted", "pypi-proxy"] }
}'

# ──────────────────────────────────────────────
# Docker (hosted, HTTP connector on port 8082)
# ──────────────────────────────────────────────
create_repo docker hosted '{
  "name": "docker-hosted",
  "online": true,
  "storage": { "blobStoreName": "default", "strictContentTypeValidation": true, "writePolicy": "allow" },
  "docker": {
    "v1Enabled": false,
    "forceBasicAuth": true,
    "httpPort": 8082
  }
}'

echo ""
echo "Done. Repository URLs:"
echo "  npm:    ${NEXUS_URL}/repository/npm-group/"
echo "  PyPI:   ${NEXUS_URL}/repository/pypi-group/simple/"
echo "  Docker: <NEXUS_DOCKER_LB_IP>:5000  (use 'nexus-docker' LoadBalancer external IP)"
