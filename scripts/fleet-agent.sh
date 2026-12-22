#!/bin/bash
# Claude Code as the fleet's MCP client, connected directly to Which Car on the Atlassian MCP server.
#   scripts/fleet-agent.sh                       # interactive
#   scripts/fleet-agent.sh "question" out.jsonl  # one headless question, every step saved as stream-json
# It runs in a folder where the server is already added, signed in and trusted. To set up your own:
#   claude mcp add --transport http whichcar https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1
#   then run claude there, type /mcp and sign in; start this script with FLEET_DIR=<that folder>
#   (and FLEET_CLAUDE_CONFIG=<config folder> if you keep more than one).
set -e
OUT=""; [ -n "$2" ] && OUT="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
CONFIG="${FLEET_CLAUDE_CONFIG:-$HOME/claude-accounts/him}"
[ -d "$CONFIG" ] && export CLAUDE_CONFIG_DIR="$CONFIG"
cd "${FLEET_DIR:-$HOME/codegeist-mcp-demo}"
if [ -n "$1" ]; then claude -p "$1" --allowedTools mcp__whichcar --output-format stream-json --verbose > "${OUT:-/dev/stdout}" < /dev/null
else claude --allowedTools mcp__whichcar; fi
