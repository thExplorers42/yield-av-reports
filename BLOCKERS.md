# BLOCKERS.md: steps only a human can do

Each item says why it needs a person and what to do. Nothing here blocks the build: the desk, the panel's backend, the filings and the Rovo actions all run without them (verified with `scripts/live-test.mjs`, including on a fresh install).

The demo desk is now **AVR2** (fresh install, 2026-12-21). AVR is renamed "Tollwind vehicle reports (test runs)" and keeps the earlier test history.

1. Done: the shared browser's "confirm you are human" check (06:29 UTC) was cleared by 06:45 UTC, and the last browser check (the Filings page in another project) passed. Earlier, the coordinator signed in a background Safari window for the real-browser UI pass (DONE.md).
2. Done: an admin turned on the app's MCP tools (2026-12-21), and an outside MCP client listed the tools and called two of them; proof in `submission/proof/`.
3. Done: the Rovo agent answered "What filings are due in the next 14 days?" in Rovo chat (2026-12-21 07:42 UTC), asked through the shared signed-in browser (`scripts/rovo-ask.sh`); its `list-due-filings` call is in `forge logs` as `rovo-chat`. Proof in `submission/proof/rovo-chat.txt`.
4. **Put the four request types on the help centre (optional).** Request types created through the REST API have no portal group, and no API adds one. AVR2 → Project settings → Request types → add "A vehicle blocked an emergency response", "Report a problem with a vehicle", "Notice of AV Noncompliance (OL 325)" and "City 311 record" to a portal group. Without this, reports still arrive by email and from agents, and Yield reads any request type.
5. **The desk's email address (optional).** AVR2 → Project settings → Email requests shows the address JSM created. There is no public API for it, and the admin UI blocks bots. Mail sent there becomes a request that Yield reads like any other.
