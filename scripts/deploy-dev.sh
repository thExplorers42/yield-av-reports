#!/usr/bin/env bash
# Deploy the app to the development environment WITH the test hook (src/devhook.js), so
# scripts/live-test.mjs can run the golden journey on the demo site without a browser.
#
# The committed manifest.yml never contains the hook: this script adds it to a temporary copy,
# deploys, and puts the original back. Production deploys use plain `forge deploy -e production`.
#
# Needs FORGE_EMAIL, FORGE_API_TOKEN and FORGE_TEST_SITE in the environment (never printed).
# Keeps the hook key and URL in robotaxi-reports/.dev/test.env (git-ignored).
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
APP="$HERE/app"
DEV="$HERE/.dev"
mkdir -p "$DEV"
chmod 700 "$DEV"
: "${FORGE_TEST_SITE:?load the Forge credentials first}"
SITE="${FORGE_TEST_SITE#https://}"; SITE="${SITE%/}"
redact() { sed -e "s/$SITE/<site>/g" -e "s/${FORGE_EMAIL:-no-email}/<email>/g"; }
forge() { (cd "$APP" && mise exec -- forge "$@"); }

# 1. A random key for the hook, set as an encrypted environment variable.
if [ ! -f "$DEV/test.env" ] || ! grep -q '^YIELD_TEST_KEY=' "$DEV/test.env"; then
  KEY="$(openssl rand -hex 32)"
  printf 'YIELD_TEST_KEY=%s\n' "$KEY" > "$DEV/test.env"
  chmod 600 "$DEV/test.env"
  printf '%s' "$KEY" | forge variables set --encrypt --read-secret-value -e development --non-interactive YIELD_TEST_KEY 2>&1 | redact | tail -2
fi

# 2. A temporary manifest with the hook module and its function.
cp "$APP/manifest.yml" "$DEV/manifest.committed.yml"
restore() { cp "$DEV/manifest.committed.yml" "$APP/manifest.yml"; }
trap restore EXIT
python3 - "$APP/manifest.yml" <<'PY'
import sys
path = sys.argv[1]
lines = open(path).read().split('\n')
out = []
for line in lines:
    out.append(line)
    if line == 'modules:':
        out += ['  webtrigger:', '    - key: yield-dev-hook', '      function: dev-hook', '      urlFormat: v2',
                '      response:', '        type: dynamic']
    if line == '  function:':
        out += ['    - key: dev-hook', '      handler: devhook.testHook']
if sum(1 for l in out if 'yield-dev-hook' in l) != 1 or sum(1 for l in out if 'devhook.testHook' in l) != 1:
    sys.exit('could not place the dev hook in the manifest')
open(path, 'w').write('\n'.join(out))
PY

# 3. Lint and deploy to development, then upgrade the demo-site installation if needed.
forge lint 2>&1 | redact | tail -5 || true  # an "approval requested" result is expected for the hook
forge deploy -e development --non-interactive --approve MAJOR_VERSION_RULE 2>&1 | redact | tail -4
forge install --upgrade --site "$SITE" --product jira -e development --non-interactive 2>&1 | redact | tail -2 || true

# 4. The hook URL for this installation (created once; the CLI reads the hook from the manifest).
if ! grep -q '^YIELD_TEST_URL=' "$DEV/test.env"; then
  forge webtrigger create -f yield-dev-hook -s "$SITE" -p jira -e development --non-interactive > "$DEV/webtrigger.out" 2>&1 || true
  URL="$(grep -oE 'https://[^ ]+' "$DEV/webtrigger.out" | grep -v "$SITE" | tail -1 || true)"
  rm -f "$DEV/webtrigger.out"
  if [ -n "$URL" ]; then printf 'YIELD_TEST_URL=%s\n' "$URL" >> "$DEV/test.env"; echo "hook URL saved to .dev/test.env"; else echo "could not create the hook URL"; fi
fi
restore
trap - EXIT

# 5. A new version takes a few seconds to serve every function; tests run straight after a deploy
#    otherwise hit the previous version (seen live).
sleep 20
echo "deployed; the new version should now be serving"
