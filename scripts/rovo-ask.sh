#!/bin/bash
# Ask Yield's Rovo agent one question in Rovo chat, in the shared signed-in Safari window, as one locked run:
#   ../tools/with-browser scripts/rovo-ask.sh "<question>" <out-prefix> [page=/jira/servicedesk/projects/AVR2/queues]
# Needs the shared browser tools in ../tools (they are not part of this repository). It opens the page, opens
# Rovo chat, switches to the "Vehicle report desk" agent, sends the question, waits for the answer and prints it.
# Screenshots go to <out-prefix>-N.png: keep them out of git (they show the account's name).
# Then `node scripts/proof-logs.mjs 15m` shows the agent's action calls (surface=rovo-chat).
T="$(cd "$(dirname "$0")/../../tools" && pwd)"
q="$1"; p="$2"; page="${3:-/jira/servicedesk/projects/AVR2/queues}"; AGENT="Vehicle report desk"
[ -z "$q" ] || [ -z "$p" ] && { sed -n '2,3p' "$0"; exit 1; }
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
header_buttons() { js "(() => { const c = $CHAT; if (!c) return 'no chat';
  return [...c.querySelectorAll('button')].slice(0, 12).map(b => [(b.getAttribute('aria-label') || b.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40),
    b.getAttribute('data-testid') || '-', b.getAttribute('aria-haspopup') || '-'].join(' ~ ')).join(' | '); })()"; }

"$T/look" "$page" "$p-0.png" 15 >/dev/null 2>&1; rc=$?; [ $rc -eq 3 ] && { echo "human check: stop and tell the coordinator"; exit 3; }
echo "0 page: $(js 'document.title')"

echo "1 chat: $(js "(() => { if ($CHAT) return 'already open';
  const b = [...document.querySelectorAll('button')].find(x => /ask rovo/i.test((x.getAttribute('aria-label') || '') + ' ' + x.textContent));
  if (!b) return 'no Ask Rovo button'; b.click(); return 'opened'; })()")"
wait_for 20 chat_open || { echo "1 (the chat panel did not open)"; snap "$p-1.png"; exit 1; }
sleep 2
echo "1 header: $(header_buttons)"

# A new conversation, so the answer is not mixed with an earlier one.
echo "2 new chat: $(js "(() => { const c = $CHAT;
  const b = [...c.querySelectorAll('button')].find(x => /new chat|start a new|new conversation/i.test((x.getAttribute('aria-label') || '') + ' ' + x.textContent));
  if (!b) return 'no new-chat button'; if (b.disabled || b.getAttribute('aria-disabled') === 'true') return 'already new'; b.click(); return 'clicked'; })()")"
sleep 3

# The agent switcher: the header button that opens a menu (it shows the current agent's name).
echo "3 switcher: $(js "(() => { const c = $CHAT;
  const bs = [...c.querySelectorAll('button')];
  const b = bs.find(x => /switch|agent/i.test(x.getAttribute('aria-label') || '') && x.getAttribute('aria-haspopup'))
    || bs.find(x => x.getAttribute('aria-haspopup') && x.innerText.trim() && !/more|options|history|menu/i.test(x.getAttribute('aria-label') || ''));
  if (!b) return 'not found'; b.click(); return 'clicked: ' + b.innerText.trim().replace(/\s+/g, ' '); })()")"
wait_for 10 search_box || { echo "3 (no agent search box)"; snap "$p-3.png"; echo "3 header: $(header_buttons)"; exit 1; }

echo "4 search: $(js "(() => { const i = [...document.querySelectorAll('input')].find(x => /search agents/i.test((x.placeholder || '') + ' ' + (x.getAttribute('aria-label') || '')));
  i.focus(); document.execCommand('insertText', false, '$AGENT'); return 'typed: ' + i.value; })()")"
sleep 4
snap "$p-4-search.png"
echo "5 pick: $(js "(() => { const want = '$AGENT';
  const els = [...document.querySelectorAll('[role=\"menuitem\"], [role=\"option\"], button, [role=\"button\"], a')].filter(e => e.offsetParent !== null);
  const hit = els.find(e => (e.innerText || '').trim() === want) || els.find(e => (e.innerText || '').trim().startsWith(want));
  if (!hit) return 'not in the list: ' + els.map(e => (e.innerText || '').trim()).filter(t => t && t.length < 40).slice(0, 30).join(' | ');
  hit.click(); return 'clicked ' + (hit.getAttribute('role') || hit.tagName); })()")"
sleep 4
echo "5 header: $(header_buttons)"
echo "5 agent shown: $(js "(() => { const c = $CHAT; return c ? c.innerText.includes('$AGENT') + '' : 'no chat'; })()")"
snap "$p-5-agent.png"

before=$(answers)
qq=$(printf '%s' "$q" | sed "s/'/\\\\'/g")
echo "6 type: $(js "(() => { const ed = document.querySelector('[data-testid=\"chat-input-wrapper\"] [contenteditable=\"true\"]');
  if (!ed) return 'no composer'; ed.focus(); document.execCommand('insertText', false, '$qq'); return 'typed: ' + ed.innerText.trim(); })()")"
sleep 1
echo "6 send: $(js "(() => { const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label') || x.textContent || '').trim() === 'Submit');
  if (!b) return 'no submit'; if (b.disabled) return 'submit disabled'; b.click(); return 'sent'; })()")"
echo "6 sent at $(date -u +%FT%TZ)"
answered() { [ "$(answers)" -gt "$before" ] && echo true || echo false; }
wait_for 180 answered || echo "7 (no finished answer within 180 s)"
echo "7 answered at $(date -u +%FT%TZ)"
sleep 3
snap "$p-7-answer.png"
echo "7 answer:"
js "(() => { const g = document.querySelectorAll('[data-testid=\"rovo-chat-message-group\"]'); const l = g[g.length - 1]; return l ? l.innerText.slice(-4000) : 'none'; })()"
