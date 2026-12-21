# BLOCKERS.md: steps only a human can do

Each item says why it needs a person and what to do. Nothing here blocks the build: the desk, the panel's backend, the filings and the Rovo actions all run without them (verified with `scripts/live-test.mjs`, including on a fresh install).

The demo desk is now **AVR2** (fresh install, 2026-12-21). AVR is renamed "Tollwind vehicle reports (test runs)" and keeps the earlier test history.

1. Done: the shared browser's "confirm you are human" check (06:29 UTC) was cleared by 06:45 UTC, and the last browser check (the Filings page in another project) passed. Earlier, the coordinator signed in a background Safari window for the real-browser UI pass (DONE.md).
2. **Turn on the MCP tools for the app (site admin).** External MCP clients reach a Forge app's `rovo:mcp` tools only after an admin enables them: admin.atlassian.com → Apps → Sites → (demo site) → Connected apps → **Yield AV reports** → app details → Tools → turn the tools on. Then connect an MCP client (for example the MCP Inspector) to `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1` and call `list-due-filings`. Judges do the same on their site (the README says so).
3. **Try the Rovo agent once (proof for the Agents bonus).** In Rovo chat, choose "Vehicle report desk" and ask "What does AVR2-1 require?". Then the agent runs `forge logs -e development | grep "yield action"` to record the proof.
4. **Put the four request types on the help centre (optional).** Request types created through the REST API have no portal group, and no API adds one. AVR2 → Project settings → Request types → add "A vehicle blocked an emergency response", "Report a problem with a vehicle", "Notice of AV Noncompliance (OL 325)" and "City 311 record" to a portal group. Without this, reports still arrive by email and from agents, and Yield reads any request type.
5. **The desk's email address (optional).** AVR2 → Project settings → Email requests shows the address JSM created. There is no public API for it, and the admin UI blocks bots. Mail sent there becomes a request that Yield reads like any other.
