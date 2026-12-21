# BLOCKERS.md: steps only a human can do

Each item says why it needs a person and what to do. Nothing here blocks the build: the desk, the panel's backend, the filings and the Rovo actions all run without them (verified with `scripts/live-test.mjs`).

1. **Look at the three screens once in a browser (about 5 minutes).** No signed-in browser is available to the build agent, so the UI Kit screens are tested only through their resolver calls. On the demo site:
   - Open **AVR-17** (the golden sample). The "Vehicle report" panel should be open under the description: facts with quotes, TW-0412 confirmed, three filings, the sent reply, the activity list.
   - Open **AVR-21** (raised like a member of the public would): the panel shows a candidate to confirm.
   - Project AVR → **Filings** in the queue sidebar: open filings by due date, the regulator files, "Review row", "Mark submitted".
   - Jira settings → Apps → **Yield setup**: the seven steps, all ticked.
   Note anything that looks wrong in STATUS.md or tell the coordinator; the agent fixes it.
2. **Turn on the MCP tools for the app (site admin).** External MCP clients reach a Forge app's `rovo:mcp` tools only after an admin enables them: admin.atlassian.com → Apps → Sites → (demo site) → Connected apps → **Yield AV reports** → View app details → Tools → enable "Expose tools to MCP-compatible apps". Judges do the same on their site (the README says so).
3. **Try the Rovo agent once (proof for the Agents bonus).** In Rovo chat, choose "Vehicle report desk" and ask "What does AVR-17 require?". Then the agent runs `forge logs -e development | grep "yield action"` to record the proof.
4. **Put the four request types on the help centre (optional).** Request types created through the REST API have no portal group, and no API adds one. Project settings → Request types → add "A vehicle blocked an emergency response", "Report a problem with a vehicle", "Notice of AV Noncompliance (OL 325)" and "City 311 record" to a portal group. Without this, reports still arrive by email and from agents, and Yield reads any request type.
5. **The AVR desk's email address (optional).** Project settings → Email requests shows the address JSM created. There is no public API for it, and the admin UI blocks bots. Mail sent there becomes a request that Yield reads like any other.
