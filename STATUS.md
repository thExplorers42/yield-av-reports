# STATUS.md

**Phase:** 7 of 8 (2026-12-21 04:20 UTC). Fresh install verified: 59/59 live checks on a new desk (AVR2). Visual UX pass under way; submission kit started. The backend runs end to end on the demo site. The three screens render without errors in a Node harness with real resolver output; nobody has seen them in a browser yet.

## Works (verified live on the demo site, development environment)
- **Setup** (the setup page's resolver calls): creates the AVR desk (JSM project, 4 request types, 3 customer organizations), loads the demo fleet (24 vehicles, 63 events), raises the golden, crash and police-notice samples, replays real 311 records.
- **Reading a new report**: a request raised by a person fires the product trigger, the queue consumer reads it with Forge LLM (rules as fallback) and stores the analysis in about 11 s. The panel opens by default on new reports.
- **Golden journey**: facts with exact quotes (Station 7, about 8 minutes, Engine 7 delayed), TW-0412 as a strong match, confirm, three filings created as sub-tasks with the regulator CSV attached and due dates set, reply drafted and sent as a public JSM comment the reporter sees.
- **Undo everywhere**: rule a vehicle out and restore it, undo a confirmation, correct a fact and undo it, read again.
- **Filings page**: lists open filings and the regulator files they add up to (shown under the regulator's own file names), exports a file as CSV, lets a person fill or change any cell (CSV re-attached; Yes/No columns take only the template's words; a changed prepared value can be restored with its source), records a submission reference and closes the filing.
- **Rovo actions / MCP tools** (called as functions): get-report-analysis, list-due-filings, draft-reporter-reply, find-reports-near, record-vehicle-event (re-checks open reports), confirm-vehicle-match. Bad input comes back as a readable error.
- **How it is tested:**
  - `scripts/deploy-dev.sh` deploys development with a test hook (src/devhook.js; never in the committed manifest; 404 without its key).
  - `node scripts/live-test.mjs all` runs the live checks through the same resolver handler, action functions and queue consumer the UI and Rovo use.
  - `node scripts/render-ui.mjs capture` then `node scripts/render-ui.mjs` renders every screen state in Node from real resolver output and writes an outline per state to `.dev/ui/`. `--click "<label>"` presses a button first, for modals.
  - Last full live run after the UX pass (golden, trigger, crash, notice, replay, undo, filings, actions): 51/51.
  - Unit tests: 66 (`cd app && npm test`). `forge lint`: no issues. A TypeScript check of the UI Kit props: no errors.

## UI/UX pass (done so far)
- Panel: times in the desk's time zone (Pacific); a "Next:" line that says what to do now; a fact's source shown only when it tells you something; the CPUC package named apart from its due date; readable activity history ("Read the report: by the language model, checked by rules", "Restored a vehicle: TW-0233, event at 16:49", "Changed a fact: Fire station blocked: No").
- Filings page: due dates in words; "Review row" is the main button while cells are open, "Record submission" once the row is complete; sources in plain words with their notes (for example "No minus sign: the DMV reads longitude as west"); prepared values are editable behind a toggle and can be restored; a done filing says how to change it.
- Setup page: 311 dates in words, categories capitalised, replayed cases link to their work item, the data source on its own line.

## Bugs the live test found (all fixed)
- `import Resolver from '@forge/resolver'` broke every function in index.js under `"type": "module"`: removed the type, use `makeResolver`.
- The panel's open-by-default property key has slashes; `route` refused it. Now URL-encoded (Jira stores it with slashes).
- The first reading and new-event re-checks were missing from the activity history.
- One vehicle could appear twice as a candidate; now one line per vehicle, its other events noted.
- Actions threw on bad input; now they return `{ error }` for the agent to relay.
- A submitted filing was reopened by the service project's default "comment reopens" rule; the reference now goes in the description, not a comment.
- The reason a cell needed changing ("The officer's own words; replace with the form text") was hidden, and prepared cells could not be edited at all. Both fixed.
- Tests run straight after a deploy can hit the previous version for a few seconds; the deploy script now waits 20 s.

## Fresh install (verified 2026-12-21 04:15 UTC)
- `scripts/fresh-install.sh` uninstalled the development app (its storage starts empty: no desk, no fleet), deployed and installed it again. Then `YIELD_DESK_KEY=AVR2 node scripts/live-test.mjs setup golden trigger crash notice replay undo filings actions`: **59/59**. Setup created the AVR2 service desk, 4 request types, 3 organizations and the demo fleet; the golden report AVR2-1 was read in 2.8 s, TW-0412 matched strongly, three filings AVR2-2 to AVR2-4 with their CSVs, the reply reached the reporter.
- It found one bug: project names are unique on a site, so a second desk with the default name failed with a raw "Jira said 400". Setup now says "A project named ... already exists on this site. Choose another name." (and the same for keys).
- AVR (the earlier test desk) is renamed "Tollwind vehicle reports (test runs)"; AVR2 is the clean demo desk.

## Not verified yet
- **The UI in a browser on the demo site.** The agent browser profile is signed in to an account without access to the demo site, and the only credential available is an API token, which cannot sign in to the web UI. Human step 1 in BLOCKERS.md. Until then the screens are drawn with real Atlaskit components locally (`.dev/atlaskit/`).
- Rovo chat with the agent (needs the browser) and MCP from an external client (needs the admin to enable tools).

## Next
1. Visual UX pass with real Atlaskit components (`.dev/atlaskit/`: the screens' component trees drawn with the Atlaskit components UI Kit uses, screenshotted at real widths), then fix what looks off.
2. Submission kit: README and architecture diagram drafted (README.md, docs/architecture.svg and .png). Still to write: Devpost text, the 3-minute story-first script. Then DONE.md.

## Blockers
None for the build. Human-only steps are in BLOCKERS.md.

## Buddy watch
SQE (supplier-quality, account shi): checked 23:46, 00:08, 00:45 and 03:23 UTC. Failed on shi's 5-hour limit since 00:35, resets 04:40 UTC; no other account free (yog at 3 threads, vik reserved until 05:05). Logged in COORDINATION.md. The first check after 04:40 resumes it on shi.
