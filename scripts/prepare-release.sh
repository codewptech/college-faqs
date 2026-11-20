#!/usr/bin/env bash
# Extract only an immutable commit, never the persistent checkout's worktree.
set -euo pipefail
umask 077

fail() { echo "RELEASE_SOURCE_INVALID: $1" >&2; exit 1; }
[[ $# == 3 ]] || fail "expected repository, full commit SHA and new destination."
repository="$1"
revision="$2"
destination="$3"
[[ "$revision" =~ ^[0-9a-f]{40}$ ]] || fail "a full commit SHA is required."
resolved="$(git -C "$repository" rev-parse --verify "${revision}^{commit}" 2>/dev/null)" || fail "commit is unavailable."
[[ "$resolved" == "$revision" ]] || fail "revision does not identify the requested commit."
[[ ! -e "$destination" ]] || fail "destination must not already exist."

archive="$(mktemp)"
trap 'rm -f -- "$archive"' EXIT
git -C "$repository" archive --format=tar "$revision" > "$archive"
[[ "$(git get-tar-commit-id < "$archive")" == "$revision" ]] || fail "archive revision mismatch."
mkdir -m 700 -- "$destination"
tar -xf "$archive" -C "$destination"
printf '%s\n' "$revision" > "$destination/.release-revision"
echo "RELEASE_SOURCE_READY: $revision"
