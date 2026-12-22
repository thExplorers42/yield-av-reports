# BLOCKERS.md: steps only a human can do

Each item says why it needs a person and what to do. Nothing here blocks the build: the desk, the panel's backend, the filings and the Rovo actions all run without them (verified with `scripts/live-test.mjs`, including on a fresh install).

The demo desk is **AVR** ("Tollwind vehicle reports") on the **production** install (2026-12-21, D28). Its test runs are deleted; AVR2 is an empty spare.

1. Done: the shared browser's "confirm you are human" check (06:29 UTC) was cleared by 06:45 UTC, and the last browser check (the Filings page in another project) passed. Earlier, the coordinator signed in a background Safari window for the real-browser UI pass (DONE.md).
2. Done: the app's MCP tools are on for the production install (`../tools/mcp-enable`, 2026-12-21). An outside MCP client recorded a fleet event that found a waiting report, and called the other tools; proof in `submission/proof/`. A reinstall turns the switch off again.
3. Done: on production, the Rovo agent was asked from inside a report which vehicle it was, then confirmed it after Rovo's own review card (2026-12-21 11:33 UTC, `scripts/rovo-in-report.sh`). Both calls are in `forge logs` as `rovo-in-jira`; proof in `submission/proof/rovo-in-report.txt`.
4. **Done on 22 December: the four request types are on the help center.** They were added to the General portal group (Project settings → Request types → the row's ••• → Portal group → Edit), and the portal shows them. A new install still needs this step, because no API can do it.
5. **The desk's email address (optional).** AVR → Project settings → Email requests shows the address JSM created. There is no public API for it, and the admin UI blocks bots. Mail sent there becomes a request that Which Car reads like any other.
