#!/bin/bash
# The README's main journey (step 3), walked by hand in the shared signed-in Safari window as one locked run:
#   ../tools/with-browser scripts/walk-golden.sh <out-prefix> [desk-key=AVR] [ISSUE-KEY to resume on, instead of raising]
# Raises "A vehicle blocked a fire station" from Yield setup, opens the request, waits for the panel's
# reading, presses Confirm vehicle, Create filings and Send reply in the panel, then opens the Filings page.
# Prints what each step showed. Screenshots go to <out-prefix>-N.png: keep them out of git.
T="$(cd "$(dirname "$0")/../../tools" && pwd)"; HERE="$(cd "$(dirname "$0")/.." && pwd)"
p="$1"; KEY="${2:-AVR}"; R="${3:-}"
[ -z "$p" ] && { sed -n '2p' "$0"; exit 1; }
SETUP="/jira/settings/apps/5fea41b1-4b21-4461-aa39-59edcbe3d0b1/1852869d-9f2c-4143-a349-6c43c7fbd15f"
js() { "$T/js" "$1"; }
snap() { "$T/shot" "$1" >/dev/null 2>&1 || echo "  (no screenshot: $(basename "$1"))"; }
wait_for() {  # wait_for <seconds> <command...>: poll every 3 s until the command prints "true"
  local limit="$1"; shift; local t=0
  while [ "$t" -lt "$limit" ]; do [ "$("$@")" = "true" ] && return 0; sleep 3; t=$((t + 3)); done; return 1
}
has_text() { js "document.body.innerText.includes('$1') + ''"; }
has_button() { js "!![...document.querySelectorAll('button')].find(b => b.innerText.trim().startsWith('$1') && !b.disabled) + ''"; }
click() { js "(() => { const b = [...document.querySelectorAll('button')].find(b => b.innerText.trim().startsWith('$1'));
  if (!b) return 'no button: $1'; if (b.disabled) return 'disabled: $1'; b.click(); return 'clicked: ' + b.innerText.trim(); })()"; }
newest() { "$HERE/scripts/jira.sh" GET "/rest/api/3/search/jql?jql=project%3D$KEY%20AND%20issuetype%20not%20in%20subTaskIssueTypes()%20ORDER%20BY%20created%20DESC&maxResults=1&fields=summary" | python3 -c "import sys,json; i=json.load(sys.stdin).get('issues',[]); print(i[0]['key'] if i else '')"; }
moved_on() { [ "$(newest)" != "$1" ] && echo true || echo false; }

if [ -z "$R" ]; then
  before=$(newest)
  "$T/look" "$SETUP" "$p-0.png" 20 >/dev/null 2>&1; rc=$?; [ $rc -eq 3 ] && { echo "human check: stop and tell the coordinator"; exit 3; }
  wait_for 60 has_button 'A vehicle blocked a fire station' || { echo "0 setup page did not load"; snap "$p-0b.png"; exit 1; }
  echo "1 $(click 'A vehicle blocked a fire station') at $(date -u +%FT%TZ)"
  wait_for 90 moved_on "$before" || { echo "1 no new request"; snap "$p-1.png"; exit 1; }
  R=$(newest); echo "1 raised $R"
fi

"$T/look" "/browse/$R" "$p-2.png" 10 >/dev/null 2>&1
wait_for 120 has_button 'Confirm vehicle' || { echo "2 the panel did not offer Confirm vehicle"; snap "$p-2b.png"; exit 1; }
echo "2 panel read at $(date -u +%FT%TZ): $(js "(() => { const t = document.body.innerText; const i = t.indexOf('Next:'); return i < 0 ? 'no Next line' : t.slice(i, i + 90).replace(/\s+/g, ' '); })()")"
snap "$p-3-read.png"
echo "3 $(click 'Confirm vehicle')"
# The panel asks first, in its own dialog, naming the vehicle and the stop.
dialog_open() { js "!!document.querySelector('[role=dialog]') + ''"; }
wait_for 20 dialog_open || { echo "3 no confirmation dialog"; snap "$p-3b.png"; exit 1; }
echo "3 dialog: $(js "document.querySelector('[role=dialog]').innerText.replace(/\s+/g, ' ').slice(0, 220)")"
snap "$p-3-dialog.png"
echo "3 $(js "(() => { const b = [...document.querySelector('[role=dialog]').querySelectorAll('button')].find(b => b.innerText.trim() === 'Confirm vehicle'); if (!b) return 'no dialog button'; b.click(); return 'confirmed in the dialog'; })()")"
wait_for 60 has_button 'Create filings' || { echo "3 no Create filings button"; snap "$p-3b.png"; exit 1; }
echo "3 after confirm: $(js "[...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(t => /^Create filings/.test(t)).join(' | ')")"
echo "4 $(click 'Create filings')"
wait_for 90 has_text 'Filing created' || { echo "4 no filings"; snap "$p-4b.png"; exit 1; }
echo "4 filings: $("$HERE/scripts/jira.sh" GET "/rest/api/3/issue/$R?fields=subtasks" | python3 -c "import sys,json; print(', '.join(s['key'] + ' ' + s['fields']['summary'][:48] for s in json.load(sys.stdin)['fields']['subtasks']))")"
snap "$p-4-filings.png"
echo "5 $(click 'Send reply')"
wait_for 60 has_text 'Reply sent' || { echo "5 reply not sent"; snap "$p-5b.png"; exit 1; }
echo "5 reply sent at $(date -u +%FT%TZ)"
snap "$p-5-replied.png"

"$T/look" "/jira/servicedesk/projects/$KEY/queues" "$p-6.png" 10 >/dev/null 2>&1
echo "6 filings page: $(js "(() => { const a = [...document.querySelectorAll('a')].find(a => a.innerText.trim() === 'Filings'); if (!a) return 'no Filings link'; a.click(); return 'opened'; })()")"
sleep 12
snap "$p-6-filings.png"
echo "6 shows: $(js "(() => { const t = document.body.innerText; const i = t.indexOf('Filings'); return t.includes('Review row') ? 'Review row present; ' + (t.match(/\d+ cells? still need/g) || []).join(', ') : 'no Review row'; })()")"
echo "done $R"
