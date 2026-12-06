#!/usr/bin/env bash
# Both gates stay blocking; the owned SSR preview is shared.
set -eu
: "${SSR_BASE_URL:?SSR owned preview is required}"
interlinking=0
index_health=0
npm run check:local-interlinking || interlinking=$?
node scripts/check-index-health.mjs --base="$SSR_BASE_URL" --strict || index_health=$?
printf 'interlinking=%s index-health=%s\n' "$interlinking" "$index_health"
[[ "$interlinking" -eq 0 && "$index_health" -eq 0 ]]
