#!/bin/bash
# The README's judge setup (step 2), walked in the shared signed-in Safari window as one locked run:
#   ../tools/with-browser scripts/walk-setup.sh <out-prefix> [desk-key=AVR] [samples...=golden crash notice 311 311]
# Opens Settings > Apps > Which Car setup on the production install, creates the desk (a key Yield already
# owns is adopted, never someone else's), loads the demo fleet, adds a synthetic demo reporter (an
# example.com address, so no mail is delivered), raises the three samples and two real City 311 records,
# and prints the keys it raised. Screenshots go to <out-prefix>-N.png: keep them out of git.
T="$(cd "$(dirname "$0")/../../tools" && pwd)"; HERE="$(cd "$(dirname "$0")/.." && pwd)"
p="$1"; KEY="${2:-AVR}"; SAMPLES=("${@:3}"); [ ${#SAMPLES[@]} -eq 0 ] && SAMPLES=(golden crash notice 311 311)
[ -z "$p" ] && { sed -n '2,2p' "$0"; exit 1; }
PAGE="/jira/settings/apps/5fea41b1-4b21-4461-aa39-59edcbe3d0b1/1852869d-9f2c-4143-a349-6c43c7fbd15f"
REPORTER_EMAIL="captain.station7@example.com"
js() { "$T/js" "$1"; }
snap() { "$T/shot" "$1" >/dev/null 2>&1 || echo "  (no screenshot: $(basename "$1"))"; }
wait_for() {  # wait_for <seconds> <command...>: poll every 3 s until the command prints "true"
  local limit="$1"; shift; local t=0
  while [ "$t" -lt "$limit" ]; do [ "$("$@")" = "true" ] && return 0; sleep 3; t=$((t + 3)); done; return 1
}
has_button() { js "!![...document.querySelectorAll('button')].find(b => b.innerText.trim() === '$1' && !b.disabled) + ''"; }
has_text() { js "document.body.innerText.includes('$1') + ''"; }
reports() { "$HERE/scripts/jira.sh" GET "/rest/api/3/search/jql?jql=project%3D$KEY%20AND%20issuetype%20not%20in%20subTaskIssueTypes()%20ORDER%20BY%20key%20ASC&maxResults=100&fields=summary"; }
raised_count() { reports | python3 -c "import sys,json; print(len(json.load(sys.stdin).get('issues',[])))"; }
raised_more_than() { [ "$(raised_count)" -gt "$1" ] && echo true || echo false; }
click() { js "(() => { const b = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === '$1');
  if (!b) return 'no button: $1'; if (b.disabled) return 'disabled: $1'; b.click(); return 'clicked: $1'; })()"; }
type_into() { js "(() => { const i = document.querySelector('input[id\$=\"-$1\"]') || document.getElementById('$1'); if (!i) return 'no field $1';
  i.focus(); i.select(); document.execCommand('insertText', false, '$2'); return '$1 = ' + i.value; })()"; }
flag_text() { js "[...document.querySelectorAll('[role=alert], [data-testid*=flag]')].map(e => e.innerText.trim().replace(/\\s+/g, ' ')).filter(Boolean).slice(-2).join(' | ')"; }

tab() { js "(() => { const t = [...document.querySelectorAll('[role=tab]')].find(t => t.innerText.trim() === '$1'); if (!t) return 'no tab: $1'; t.click(); return 'tab: $1'; })()"; sleep 2; }
raise_nth() { js "(() => { const b = [...document.querySelectorAll('button')].filter(b => b.innerText.trim() === 'Raise' && !b.disabled)[$1]; if (!b) return 'no Raise button $1'; b.click(); return 'clicked Raise $1'; })()"; }

"$T/look" "$PAGE" "$p-0.png" 20 >/dev/null 2>&1; rc=$?; [ $rc -eq 3 ] && { echo "human check: stop and tell the coordinator"; exit 3; }
wait_for 60 has_text "Create the desk" || wait_for 5 has_text "Check the desk again" || { echo "0 setup page did not load: $(js 'document.title')"; snap "$p-0b.png"; exit 1; }
echo "0 page: $(js 'document.title')"

if [ "$(has_button 'Create the desk')" = "true" ]; then
  echo "1 $(type_into key "$KEY")"
  echo "1 $(click 'Create the desk')"
  wait_for 120 has_button 'Check the desk again' || { echo "1 desk not ready: $(flag_text)"; snap "$p-1.png"; exit 1; }
fi
echo "1 desk: $(flag_text)"
snap "$p-1.png"

tab Fleet
FLEET=$(js "[...document.querySelectorAll('button')].map(b => b.innerText.trim()).find(t => /^Load (the fleet|again)$/.test(t)) || ''")
if [ "$FLEET" = "Load the fleet" ]; then
  echo "2 $(click 'Load the fleet')"
  wait_for 120 has_button 'Load again' || { echo "2 fleet not loaded: $(flag_text)"; snap "$p-2.png"; exit 1; }
fi
echo "2 fleet: $(flag_text)"

tab "Raise a report"
if [ "$(has_text "$REPORTER_EMAIL")" != "true" ] && [ "$(has_text 'Captain, Station 7')" != "true" ]; then
  echo "3 $(type_into email "$REPORTER_EMAIL")"
  sleep 1
  echo "3 $(click 'Add reporter')"
  wait_for 60 has_text 'Reporter added' || echo "3 (no confirmation flag seen)"
fi
echo "3 reporter: $(flag_text)"
snap "$p-3.png"

n=$(raised_count)
for s in "${SAMPLES[@]}"; do
  case "$s" in
    golden) tab 'Raise a report'; echo "4 $(raise_nth 0)" ;;
    crash) tab 'Raise a report'; echo "4 $(raise_nth 1)" ;;
    notice) tab 'Raise a report'; echo "4 $(raise_nth 2)" ;;
    311) tab 'City 311'; echo "5 $(raise_nth 0)" ;;
    *) echo "unknown sample: $s"; continue ;;
  esac
  wait_for 90 raised_more_than "$n" || { echo "4 not raised: $s: $(flag_text)"; snap "$p-4.png"; exit 1; }
  n=$(raised_count)
done
snap "$p-6.png"
echo "6 reports on $KEY: $(reports | python3 -c "import sys,json; print(', '.join(i['key'] for i in json.load(sys.stdin).get('issues',[])))")"
