#!/usr/bin/env bash
# Arguments are Compose global options. No database URL/role override is accepted.
set -euo pipefail

if ! timeout 15s docker compose "$@" exec -T college-faqs node -e \
  "fetch('http://127.0.0.1:3002/api/health', {signal: AbortSignal.timeout(5000)}).then(r => process.exit(r.status === 200 ? 0 : 1)).catch(() => process.exit(1))"; then
  echo "RELEASE_NOT_READY: application liveness failed; the new container may already be running." >&2
  exit 1
fi
if ! timeout 15s docker compose "$@" exec -T college-faqs \
  node .output/server/private/scripts/check-submission-readiness.mjs; then
  echo "RELEASE_NOT_READY: application database/catalog/grants check failed or timed out. The new container may already be running; inspect its private configuration and use the recovery runbook." >&2
  exit 1
fi
echo "RELEASE_READY: liveness and application-role submission catalog checks passed."
