#!/bin/bash
# The fleet's own AI: Claude Code with only Which Car's tools on the Atlassian MCP server and the open skill
# (mcp-skill/SKILL.md). It has no shell, no files and no web, and starts in a folder of its own.
#   scripts/fleet-agent.sh                       # interactive, for the film
#   scripts/fleet-agent.sh "question" out.jsonl  # one headless question, every step saved as stream-json
# The connection goes through ../tools/mcp-client/bridge.mjs, which passes tools/list and tools/call on unchanged and
# reuses the sign-in made by client.mjs. With your own sign-in: claude mcp add --transport http which-car <server URL>
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; TOOLS="$(cd "$ROOT/../tools/mcp-client" && pwd)"
URL=https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1
HOME_DIR="$ROOT/.dev/tollwind-fleet"; mkdir -p "$HOME_DIR/.claude/skills/which-car-fleet"
cp "$ROOT/mcp-skill/SKILL.md" "$HOME_DIR/.claude/skills/which-car-fleet/SKILL.md"
printf '{"mcpServers":{"which-car":{"command":"node","args":["%s/bridge.mjs","%s"]}}}' "$TOOLS" "$URL" > "$HOME_DIR/mcp.json"
cd "$HOME_DIR"
T=mcp__which-car__; ALLOW="Skill,${T}record-vehicle-event,${T}find-reports-near,${T}get-report-analysis,${T}list-due-filings,${T}draft-reporter-reply"
ARGS=(--strict-mcp-config --mcp-config mcp.json --setting-sources project --tools Skill --allowedTools "$ALLOW")
if [ -n "$1" ]; then claude -p "$1" "${ARGS[@]}" --no-session-persistence --output-format stream-json --verbose > "$2" < /dev/null
else claude "${ARGS[@]}"; fi
