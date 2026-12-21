#!/usr/bin/env bash
# Tiny REST helper for the shared demo site. Loads credentials from the context pack's .env
# at call time; never prints them, and redacts the site host from responses.
# Usage: scripts/jira.sh METHOD /rest/api/3/... [json-body]
set -euo pipefail
ENV_FILE="${CODEGEIST_ENV:-$(cd "$(dirname "$0")/../../.." && pwd)/codegeist-context/.env}"
set -a; source "$ENV_FILE"; set +a
SITE="${FORGE_TEST_SITE#https://}"; SITE="${SITE%/}"
METHOD="$1"; PATH_="$2"; BODY="${3:-}"
ARGS=(-sS -u "$FORGE_EMAIL:$FORGE_API_TOKEN" -X "$METHOD" -H 'Accept: application/json' -H 'X-ExperimentalApi: opt-in')
if [[ -n "$BODY" ]]; then ARGS+=(-H 'Content-Type: application/json' --data "$BODY"); fi
curl "${ARGS[@]}" "https://$SITE$PATH_" | sed -e "s/$SITE/<site>/g" -e "s/${FORGE_EMAIL//./\\.}/<email>/g"
