#!/usr/bin/env bash
# Fresh-install test, step 1: remove the development app from the demo site and install it again,
# so its storage starts empty, then deploy with the test hook and make a hook URL for the new
# installation. Step 2 is the journey on a new desk:
#
#   set -a; source <context pack>/.env; set +a
#   scripts/fresh-install.sh
#   YIELD_DESK_KEY=AVR2 node scripts/live-test.mjs setup golden trigger crash notice replay undo filings actions
#
# The desk key must be free (createProject refuses a project that is not Yield's own).
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
APP="$HERE/app"
DEV="$HERE/.dev"
: "${FORGE_TEST_SITE:?load the Forge credentials first}"
SITE="${FORGE_TEST_SITE#https://}"; SITE="${SITE%/}"
redact() { sed -e "s/$SITE/<site>/g" -e "s/${FORGE_EMAIL:-no-email}/<email>/g"; }
forge() { (cd "$APP" && mise exec -- forge "$@"); }

forge uninstall -s "$SITE" -p jira -e development --non-interactive 2>&1 | redact | tail -1 || true
"$HERE/scripts/deploy-dev.sh" > "$DEV/fresh-deploy.log" 2>&1 || { redact < "$DEV/fresh-deploy.log" | tail -5; exit 1; }
forge install -s "$SITE" -p jira -e development --non-interactive --confirm-scopes 2>&1 | redact | grep -E "installed|rror" | head -2
# The hook URL belongs to an installation, so the old one is gone with it.
sed -i '' '/^YIELD_TEST_URL=/d' "$DEV/test.env"
"$HERE/scripts/deploy-dev.sh" 2>&1 | redact | grep -E "hook URL|could not|deployed" | tail -3
