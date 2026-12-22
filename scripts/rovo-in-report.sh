#!/bin/bash
# Ask Which Car's Rovo agent about a report from inside the report, then confirm the vehicle through the agent,
# in the shared signed-in Safari window, as one locked run:
#   ../tools/with-browser scripts/rovo-in-report.sh <ISSUE-KEY> <FLEET-ID> <out-prefix> [full]
# With "full" the agent works the whole report: vehicle, filings, reply draft, one yes for each write.
# Opens the work item, opens Rovo chat there (so the agent gets the work item as context), switches to the
# "Which Car" agent, asks which vehicle it was, then says yes to the named vehicle. If Rovo shows
# its own confirmation for the write, it is pressed once. Prints both answers, then reloads the work item and
# screenshots the panel. Screenshots go to <out-prefix>-N.png: keep them out of git (they show the account's
# name). Then `node scripts/proof-logs.mjs 15m` shows the calls (surface=rovo-in-jira).
T="$(cd "$(dirname "$0")/../../tools" && pwd)"
KEY="$1"; FLEET="$2"; p="$3"; FULL="$4"; AGENT="Which Car"
[ -z "$KEY" ] || [ -z "$FLEET" ] || [ -z "$p" ] && { sed -n '4p' "$0"; exit 1; }
Q1="Which vehicle was this report about, and how sure is the match?"
[ -n "$FULL" ] && Q1="Work this report with me, from the vehicle to the reply"
Q2="Yes, that is the one. Please confirm $FLEET as the vehicle for this report."
Q3="Yes, create the required filings."
Q4="Now draft the reply to the reporter."
CHAT='document.querySelector("[data-testid=\"conversation-assistant.ui.conversation-assistant\"]")'
js() { "$T/js" "$1"; }
snap() { "$T/shot" "$1" >/dev/null 2>&1 || echo "  (no screenshot: $(basename "$1"))"; }
wait_for() {  # wait_for <seconds> <command...>: poll every 3 s until the command prints "true"
  local limit="$1"; shift; local t=0
  while [ "$t" -lt "$limit" ]; do [ "$("$@")" = "true" ] && return 0; sleep 3; t=$((t + 3)); done; return 1
}
chat_open() { js "!!($CHAT) + ''"; }
search_box() { js "!![...document.querySelectorAll('input')].find(x => /search agents/i.test((x.placeholder || '') + ' ' + (x.getAttribute('aria-label') || ''))) + ''"; }
answers() { js "(() => { const c = $CHAT; return c ? [...c.querySelectorAll('button')].filter(b => ((b.getAttribute('aria-label') || '') + ' ' + b.textContent).includes('Good response')).length : 0; })() + ''"; }
last_answer() { js "(() => { const g = document.querySelectorAll('[data-testid=\"rovo-chat-message-group\"]'); const l = g[g.length - 1]; return l ? l.innerText.slice(-3000) : 'none'; })()"; }
# Rovo's own confirmation for a write action: a button in the chat that was not there before the question.
confirm_buttons() { js "(() => { const c = $CHAT; if (!c) return '';
  return [...c.querySelectorAll('button')].filter(b => /^(confirm|allow|approve|run|yes|continue|proceed)\b/i.test((b.innerText || b.getAttribute('aria-label') || '').trim()) && !b.disabled)
    .map(b => (b.innerText || b.getAttribute('aria-label')).trim()).join(' | '); })()"; }
ask() {  # ask <question>: type it, send it, wait for the answer (pressing Rovo's confirmation once if it appears)
  local before; before=$(answers); local qq; qq=$(printf '%s' "$1" | sed "s/'/\\\\'/g")
  local known; known=$(confirm_buttons)
  echo "  type: $(js "(() => { const ed = document.querySelector('[data-testid=\"chat-input-wrapper\"] [contenteditable=\"true\"]');
    if (!ed) return 'no composer'; ed.focus(); document.execCommand('insertText', false, '$qq'); return 'typed'; })()")"
  sleep 1
  echo "  send: $(js "(() => { const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label') || x.textContent || '').trim() === 'Submit');
    if (!b) return 'no submit'; if (b.disabled) return 'submit disabled'; b.click(); return 'sent'; })()") at $(date -u +%FT%TZ)"
  local t=0 pressed=""
  while [ "$t" -lt 180 ]; do
    [ "$(answers)" -gt "$before" ] && break
    local now; now=$(confirm_buttons)
    if [ -z "$pressed" ] && [ -n "$now" ] && [ "$now" != "$known" ]; then
      snap "$p-confirm.png"
      echo "  Rovo asks to confirm the action; buttons: $now"
      echo "  press: $(js "(() => { const c = $CHAT; const b = [...c.querySelectorAll('button')].find(b => /^(confirm|allow|approve|run|yes|continue|proceed)\b/i.test((b.innerText || b.getAttribute('aria-label') || '').trim()) && !b.disabled);
        if (!b) return 'gone'; b.click(); return 'pressed ' + (b.innerText || b.getAttribute('aria-label')).trim(); })()") at $(date -u +%FT%TZ)"
      pressed=1
    fi
    sleep 3; t=$((t + 3))
  done
  echo "  answered at $(date -u +%FT%TZ)"
  sleep 3
}

"$T/look" "/browse/$KEY" "$p-0.png" 15 >/dev/null 2>&1; rc=$?; [ $rc -eq 3 ] && { echo "human check: stop and tell the coordinator"; exit 3; }
echo "0 page: $(js 'document.title')"

echo "1 chat: $(js "(() => { if ($CHAT) return 'already open';
  const b = [...document.querySelectorAll('button')].find(x => /ask rovo/i.test((x.getAttribute('aria-label') || '') + ' ' + x.textContent));
  if (!b) return 'no Ask Rovo button'; b.click(); return 'opened'; })()")"
wait_for 20 chat_open || { echo "1 (the chat panel did not open)"; snap "$p-1.png"; exit 1; }
sleep 2
echo "2 new chat: $(js "(() => { const c = $CHAT;
  const b = [...c.querySelectorAll('button')].find(x => /new chat|start a new|new conversation/i.test((x.getAttribute('aria-label') || '') + ' ' + x.textContent));
  if (!b) return 'no new-chat button'; if (b.disabled || b.getAttribute('aria-disabled') === 'true') return 'already new'; b.click(); return 'clicked'; })()")"
sleep 3
echo "3 switcher: $(js "(() => { const c = $CHAT;
  const bs = [...c.querySelectorAll('button')];
  const b = bs.find(x => /switch|agent/i.test(x.getAttribute('aria-label') || '') && x.getAttribute('aria-haspopup'))
    || bs.find(x => x.getAttribute('aria-haspopup') && x.innerText.trim() && !/more|options|history|menu/i.test(x.getAttribute('aria-label') || ''));
  if (!b) return 'not found'; b.click(); return 'clicked: ' + b.innerText.trim().replace(/\s+/g, ' '); })()")"
wait_for 10 search_box || { echo "3 (no agent search box)"; snap "$p-3.png"; exit 1; }
echo "4 search: $(js "(() => { const i = [...document.querySelectorAll('input')].find(x => /search agents/i.test((x.placeholder || '') + ' ' + (x.getAttribute('aria-label') || '')));
  i.focus(); document.execCommand('insertText', false, '$AGENT'); return 'typed'; })()")"
sleep 4
# Only inside the agent list: the work item's own toolbar also has a "Which Car" button.
echo "5 pick: $(js "(() => { const want = '$AGENT';
  let box = [...document.querySelectorAll('input')].find(x => /search agents/i.test((x.placeholder || '') + ' ' + (x.getAttribute('aria-label') || '')));
  while (box && box !== document.body) {
    const hit = [...box.querySelectorAll('[role=\"menuitem\"], [role=\"option\"], button, [role=\"button\"], a')].find(e => e.offsetParent !== null && (e.innerText || '').trim().startsWith(want));
    if (hit) { hit.click(); return 'clicked: ' + hit.innerText.trim().replace(/\s+/g, ' ').slice(0, 60); }
    box = box.parentElement; }
  return 'not in the list'; })()")"
agent_on() { js "(() => { const c = $CHAT; return (!!c && c.innerText.includes('$AGENT')) + ''; })()"; }
wait_for 15 agent_on || { echo "5 (the chat is not with $AGENT; nothing was asked)"; snap "$p-5.png"; exit 1; }
echo "5 agent shown: true"

echo "6 Q1: $Q1"; ask "$Q1"; snap "$p-6-answer1.png"
echo "6 answer 1:"; last_answer
echo
echo "7 Q2: $Q2"; ask "$Q2"; snap "$p-7-answer2.png"
echo "7 answer 2:"; last_answer
echo
if [ -n "$FULL" ]; then
  echo "7b Q3: $Q3"; p1="$p"; p="$p-filings"; ask "$Q3"; p="$p1"; snap "$p-7b-answer3.png"; echo "7b answer 3:"; last_answer; echo
  echo "7c Q4: $Q4"; ask "$Q4"; snap "$p-7c-answer4.png"; echo "7c answer 4:"; last_answer; echo
fi
"$T/look" "/browse/$KEY" "$p-8-panel.png" 15 >/dev/null 2>&1
echo "8 panel: $(js "(() => { const t = document.body.innerText; const i = t.indexOf('Vehicle'); return t.includes('Confirmed') ? 'shows Confirmed' : 'no Confirmed text'; })()")"
