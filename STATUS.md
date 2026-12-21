# STATUS.md

**Phase:** 6 of 8, test hard (2026-12-21 03:50 UTC). The backend runs end to end on the demo site; the UI has not been seen in a browser yet.

## Works (verified live on the demo site, development environment)
- **Setup** (the setup page's resolver calls): creates the AVR desk (JSM project, 4 request types, 3 customer organizations), loads the demo fleet (24 vehicles, 63 events), raises the golden, crash and police-notice samples, replays real 311 records.
- **Reading a new report**: a request raised by a person fires the product trigger, the queue consumer reads it with Forge LLM (rules as fallback) and stores the analysis in about 11 s. The panel opens by default on new reports.
- **Golden journey**: facts with exact quotes (Station 7, about 8 minutes, Engine 7 delayed), TW-0412 as a strong match, confirm, three filings created as sub-tasks with the regulator CSV attached and due dates set, reply drafted and sent as a public JSM comment the reporter sees.
- **Undo everywhere**: rule a vehicle out and restore it, undo a confirmation, correct a fact and undo it, read again.
- **Filings page**: lists open filings and the regulator files they add up to, exports a file as CSV, lets a person fill a cell (CSV re-attached), records a submission reference and closes the filing.
- **Rovo actions / MCP tools** (called as functions): get-report-analysis, list-due-filings, draft-reporter-reply, find-reports-near, record-vehicle-event (re-checks open reports), confirm-vehicle-match. Bad input comes back as a readable error.
- **How it is tested:** `scripts/deploy-dev.sh` deploys development with a test hook (src/devhook.js; never in the committed manifest; 404 without its key), then `node scripts/live-test.mjs all` runs 50 checks through the same resolver handler, action functions and queue consumer the UI and Rovo use. Last full run: 50/50 (filings re-run after a fix: 6/6). Unit tests: 65 (`cd app && npm test`). `forge lint`: no issues.

## Bugs the live test found (all fixed)
- `import Resolver from '@forge/resolver'` broke every function in index.js under `"type": "module"`: removed the type, use `makeResolver`.
- The panel's open-by-default property key has slashes; `route` refused it. Now URL-encoded (Jira stores it with slashes).
- The first reading and new-event re-checks were missing from the activity history.
- One vehicle could appear twice as a candidate; now one line per vehicle, its other events noted.
- Actions threw on bad input; now they return `{ error }` for the agent to relay.
- A submitted filing was reopened by the service project's default "comment reopens" rule; the reference now goes in the description, not a comment.

## Not verified yet
- **The UI in a browser.** No signed-in browser is available to this agent (the Playwright profile is not signed in, the Chrome bridge extension is not installed, and Forge's GraphQL invoke needs a session-signed context token). Human step in BLOCKERS.md.
- Rovo chat with the agent (needs the browser) and MCP from an external client (needs the admin to enable tools).

## Next
1. A Node render test of the three UI Kit screens with real resolver output, to catch runtime errors without a browser.
2. UI/UX pass (copy, Pacific times in the activity list, empty and error states).
3. Fresh-install test (uninstall, reinstall, new desk key), clean up AVR2.
4. Submission kit: README with judge install steps (MCP enablement), Devpost text, 3-minute script, architecture diagram. Then DONE.md.

## Blockers
None for the build. Human-only steps are in BLOCKERS.md.

## Buddy watch
SQE (supplier-quality, account shi): checked 23:46, 00:08, 00:45 and 03:23 UTC. Failed on shi's 5-hour limit since 00:35, resets 04:40 UTC; no other account free (yog at 3 threads, vik reserved until 05:05). Logged in COORDINATION.md. The first check after 04:40 resumes it on shi.
