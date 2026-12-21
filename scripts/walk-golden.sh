#!/bin/bash
# The README's main journey (step 3), walked by hand in the shared signed-in Safari window as one locked run:
#   ../tools/with-browser scripts/walk-golden.sh <out-prefix> [desk-key=AVR] [ISSUE-KEY to resume on, instead of raising]
# Raises "Blocked fire station" from Which Car setup, opens the request, waits for the panel's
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
  wait_for 60 has_text 'Raise a report' || { echo "0 setup page did not load"; snap "$p-0b.png"; exit 1; }
  echo "1 $(js "[...document.querySelectorAll('[role=tab]')].find(t => t.innerText.trim() === 'Raise a report').click()"; sleep 2; js "(() => { const b = [...document.querySelectorAll('button')].filter(b => b.innerText.trim() === 'Raise')[0]; b.click(); return 'raised'; })()") at $(date -u +%FT%TZ)"
  wait_for 90 moved_on "$before" || { echo "1 no new request"; snap "$p-1.png"; exit 1; }
  R=$(newest); echo "1 raised $R"
fi

"$T/look" "/browse/$R" "$p-2.png" 10 >/dev/null 2>&1
# Each of the panel's writes asks first in its own dialog; press the dialog's button of the same name.
dialog_open() { js "!!document.querySelector('[role=dialog]') + ''"; }
dialog_press() {
  wait_for 12 dialog_open || { echo "  (no dialog)"; return 0; }
  echo "  dialog: $(js "document.querySelector('[role=dialog]').innerText.replace(/\s+/g, ' ').slice(0, 260)")"
  snap "$p-dialog-$(date +%s).png"
  echo "  $(js "(() => { const b = [...document.querySelector('[role=dialog]').querySelectorAll('button')].find(b => b.innerText.trim() === '$1'); if (!b) return 'no dialog button: $1'; b.click(); return 'pressed in the dialog: $1'; })()")"
}
any_step() { js "['Confirm vehicle', 'Create filings', 'Send reply'].some(l => [...document.querySelectorAll('button')].some(b => b.innerText.trim().startsWith(l) && !b.disabled)) + ''"; }
wait_for 120 any_step || { echo "2 the panel offered no step"; snap "$p-2b.png"; exit 1; }
echo "2 panel at $(date -u +%FT%TZ): $(js "(() => { const t = document.body.innerText; const i = t.indexOf('Confirm the vehicle'); return i < 0 ? 'no next step' : t.slice(i, i + 90).replace(/\s+/g, ' '); })()")"
snap "$p-3-read.png"
if [ "$(has_button 'Confirm vehicle')" = "true" ]; then
  echo "3 $(click 'Confirm vehicle')"; dialog_press 'Confirm vehicle'
  wait_for 60 has_button 'Create filings' || { echo "3 no Create filings button"; snap "$p-3b.png"; exit 1; }
fi
if [ "$(has_button 'Create filings')" = "true" ]; then
  echo "4 $(click 'Create filings')"; dialog_press 'Create filings'
  wait_for 90 has_button 'Send reply' || { echo "4 no filings"; snap "$p-4b.png"; exit 1; }
fi
echo "4 filings: $("$HERE/scripts/jira.sh" GET "/rest/api/3/issue/$R?fields=subtasks" | python3 -c "import sys,json; print(', '.join(s['key'] + ' ' + s['fields']['summary'][:48] for s in json.load(sys.stdin)['fields']['subtasks']))")"
snap "$p-4-filings.png"
if [ "$(has_button 'Send reply')" = "true" ]; then
  echo "5 $(click 'Send reply')"; dialog_press 'Send reply'
  wait_for 60 has_text 'Reply sent' || { echo "5 reply not sent"; snap "$p-5b.png"; exit 1; }
fi
echo "5 reply: $(has_text 'Reply sent') at $(date -u +%FT%TZ)"
snap "$p-5-replied.png"

"$T/look" "/jira/servicedesk/projects/$KEY/queues" "$p-6.png" 10 >/dev/null 2>&1
echo "6 filings page: $(js "(() => { const a = [...document.querySelectorAll('a')].find(a => a.innerText.trim() === 'Which Car filings'); if (!a) return 'no filings link'; a.click(); return 'opened'; })()")"
sleep 12
snap "$p-6-filings.png"
echo "6 shows: $(js "(() => { const t = document.body.innerText; const i = t.indexOf('Filings'); return t.includes('Review row') ? 'Review row present; ' + (t.match(/\d+ of \d+ to fill/g) || []).join(', ') : 'no Review row'; })()")"
echo "done $R"
