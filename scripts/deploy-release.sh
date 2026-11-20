#!/usr/bin/env bash
set -euo pipefail
[[ $# == 3 ]] || { echo "RELEASE_SOURCE_INVALID: expected context, SHA and runtime directory." >&2; exit 1; }
context="$(realpath "$1")"
revision="$2"
runtime="$(realpath "$3")"
[[ "$revision" =~ ^[0-9a-f]{40}$ ]] && [[ "$(cat "$context/.release-revision")" == "$revision" ]] || {
  echo "RELEASE_SOURCE_INVALID: packaged revision mismatch." >&2; exit 1;
}
[[ -f "$runtime/.env" ]] || { echo "RELEASE_CONFIG_MISSING: private runtime .env is required outside the build context." >&2; exit 1; }
[[ "$runtime" != "$context" && "$runtime" != "$context/"* ]] || {
  echo "RELEASE_CONFIG_INVALID: runtime directory must be outside the build context." >&2; exit 1;
}
export RELEASE_CONTEXT="$context"
export RELEASE_SHA="$revision"
# Keep the existing Compose project/service identity and host configuration path.
compose=(--project-name college-faqs --project-directory "$runtime" --env-file "$runtime/.env" --file "$context/compose.yaml")
previous_container="$(docker compose "${compose[@]}" ps -q college-faqs)"
rollback_tag="rollback-$revision"
if [[ -n "$previous_container" ]]; then
  previous_image="$(docker inspect --format '{{.Image}}' "$previous_container")"
  docker image tag "$previous_image" "college-faqs-college-faqs:$rollback_tag"
fi
docker compose "${compose[@]}" build --build-arg "SOURCE_REVISION=$revision" college-faqs
image="college-faqs-college-faqs:$revision"
[[ "$(docker image inspect --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}' "$image")" == "$revision" ]] || {
  echo "RELEASE_SOURCE_INVALID: built image revision mismatch." >&2; exit 1;
}
if ! timeout 30s docker compose "${compose[@]}" run --rm -T --no-deps college-faqs \
  node .output/server/private/scripts/check-submission-readiness.mjs; then
  echo "RELEASE_NOT_READY: candidate failed its database preflight before service replacement." >&2
  exit 1
fi

if docker compose "${compose[@]}" up -d --no-build --pull never --wait --wait-timeout 120 college-faqs &&
  bash "$context/scripts/verify-release.sh" "${compose[@]}"; then
  echo "Production release accepted: $revision"
  exit 0
fi

echo "RELEASE_NOT_READY: candidate startup or post-start verification failed." >&2
if [[ -n "$previous_container" ]]; then
  if RELEASE_SHA="$rollback_tag" docker compose "${compose[@]}" up -d --no-build --pull never --wait --wait-timeout 120 college-faqs; then
    echo "RELEASE_ROLLED_BACK: previous image restored and container health confirmed." >&2
  else
    echo "RELEASE_ROLLBACK_FAILED: inspect the service and retained $rollback_tag image." >&2
  fi
else
  if docker compose "${compose[@]}" stop -t 10 college-faqs; then
    echo "RELEASE_STOPPED: unverified candidate stopped; no previous running release." >&2
  else
    echo "RELEASE_STOP_FAILED: inspect the unverified candidate." >&2
  fi
fi
exit 1
