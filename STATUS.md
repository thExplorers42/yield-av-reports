# STATUS.md

**Phase:** done, waiting on people (2026-12-21 06:45 UTC). **DONE.md** has the proof, the real-browser before and after, and the steps left.
- Looked at in Jira itself (the shared signed-in Safari window, 05:40 to 06:30 UTC): seven things fixed (DONE.md, "Real-browser UI pass"), and the Vehicle report panel now shows only on the desk's own requests (D26).
- Full live run 69/69 on AVR2 with the final code (06:38 to 06:40 UTC); 80 unit tests; lint clean; production 3.0.0 (a major version because D26 added two narrow scopes).
- Diagrams: the user's journey at the top of the README, the architecture under "How it works", both in submission/DEVPOST.md, PNG and SVG in submission/diagrams/.
- Submission kit: README, submission/DEVPOST.md, the film's story brief and timed script (docs/demo/), scripts/film-prep.mjs, an open SKILL.md for outside MCP agents (mcp-skill/).
- Waiting on a person: the "confirm you are human" check in the shared browser (BLOCKERS.md 1), MCP tools switched on and the Rovo agent tried once (then `node scripts/proof-logs.mjs`), the install link, the film, the repo, the Devpost form.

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
  - `node tools/ui-preview/shoot.mjs <state>:<width>` draws those states with the Atlaskit components UI Kit is built on and screenshots them (tools/ui-preview/README.md).
  - Last full live run (setup, golden, trigger, film, crash, notice, replay, undo, filings, actions on AVR2): **69/69** (06:38 to 06:40 UTC), after the real-browser fixes and the panel change.
  - `node scripts/proof-logs.mjs [since]` reads `forge logs` and separates action calls made by the test hook from calls made by Rovo or an MCP client (each with its caller surface).
  - The real screens are looked at with the shared Safari tools in `../tools` (`look`, `js`, `shot`, `with-browser`); `node tools/ui-preview/look-live.mjs` was the earlier Playwright version.
  - `node scripts/live-test.mjs film` rehearses the film's take: the stop recorded through record-vehicle-event, the captain's sentence read by the product trigger (4 s in the last run), TW-0412 strong, confirmed, three filings, the CPUC stoppage row complete from the fleet's record, the reply draft.
  - Unit tests: 80 (`cd app && npm test`).
  - `forge lint`: no issues.
  - A TypeScript check of the UI Kit props: no errors. It caught `appearance="link"`, which UI Kit's Button does not take.

## UI/UX pass (done so far)
- Panel: times in the desk's time zone (Pacific); a "Next:" line that says what to do now; a fact's source shown only when it tells you something; the CPUC package named apart from its due date; readable activity history ("Read by the language model, checked by rules", "Restored a vehicle: TW-0233, event at 16:49", "Changed “Vehicle stopped” to No").
- Filings page: due dates in words; "Review row" is the main button while cells are open, "Record submission" once the row is complete; sources in plain words with their notes (for example "No minus sign: the DMV reads longitude as west"); prepared values are editable behind a toggle and can be restored; a done filing says how to change it.
- Setup page: 311 dates in words, categories capitalised, replayed cases link to their work item, the data source on its own line.

## Visual pass with the Atlaskit components (2026-12-21, 04:20 to 04:50 UTC)
**Checked:** each state drawn from real resolver output on the demo site, then screenshotted.
- **Report panel:**
  - confirmed vehicle with filings created and the reply sent (700 px);
  - needs confirmation, at 700 px and the narrow 460 px;
  - a City 311 record with no reporter detail (700 px);
  - police notice (700 px);
  - crash with an injury (700 px);
  - reading, error, and not this desk.
- **Filings page:** 1180 px, plus the Review row modal at 1280×900.
- **Yield setup:** done (1000 px) and fresh install (700 px).

**Fixed:**
- **Small actions looked like plain text.** This covered "Not right", "Show the rule", "Other candidates", "Not required, and why" and "Restore".
  - They are now link-coloured buttons: a Pressable with link-coloured text, since UI Kit's Button has no link appearance.
  - "Not right" sits at the right of its row.
- **Required duties were red, which reads as an error.** They are now blue. Red is kept for Late and for due dates within 7 days.
- **"Read again" wrapped under the header at 460 px.** It now sits beside "What the reporter said", the part it re-reads.
- **Buttons placed directly in a Stack stretched to full width, with centred text.** This hit "Other candidates", "Not required", "Read it now", "Add demo reporter" and "Save profile". All are now left-aligned at their own width.
- **The vehicle card's Undo and Not this vehicle read as text.** They are now normal buttons; "Undo" is renamed "Undo confirmation".
- **The reply box cut off the draft's last lines.** It now grows to fit the draft.
- **Activity entries were long and hard to scan.**
  - Each entry now shows what happened on one line, and when and who on the next, with short dates.
  - Older stored entries read like new ones. For example, "stopped = false" becomes "Changed “Vehicle stopped” to No", and a list of every filing title becomes "Created filings: AVR-18, AVR-19, AVR-20".
- **Grammar:** "1 events checked" now says "1 event".
- **Errors had no way out.**
  - The panel and the Filings page now have a Try again button.
  - The message no longer says "Try again" twice.
  - A call that throws (for example a timeout) shows an error instead of a stuck spinner.
- **Filings table:** the key sat beside the title in some rows and under it in others. Every row now shows the title, then the key and its labels.
- **Setup:**
  - Fields were narrower than their values ("Demo captain (synthetic" was cut off); they are now sized to fit.
  - The main button now follows the next step: "Create the desk", then "Load the demo fleet", then the fire-station sample.
  - An empty City 311 list now says so.

**Left as is:**
- The Review row modal puts focus on its first control, which is Atlaskit's accessible default.
- Older test data on AVR has free text in Yes/No cells. The current version refuses such text.

## Found while scripting the film (all fixed, deployed, tested)
- **A regulator row stated a guess.** An event sent through the MCP tool was stored as "no passenger", so the CPUC stoppage row said PassengerPresent = N "from the vehicle record". Unknown now stays unknown and the row asks a person; `record-vehicle-event` takes `trip` and `response` (ISO 8601 interval) so the fleet can say what it knows. Parsing moved to `lib/fleet-event.js` with tests. Forge allows 10 inputs per action, so `trip` replaces `inService` and `note` is dropped (D22). The string "false" is now read as false.
- **The station was named twice in the reasons** ("Stopped 18 m from Fire Station 7, 2300 Folsom St" and "The stop is 18 m from Fire Station 7 (DataSF)"). The second line now appears only when the report's place is not that station.
- **On a tie, the wrong stop led.** Two stops by TW-0412 that both fit "around 8:41": the earlier one led. The stop nearest the reported moment now leads (D23). Verified live on AVR2-22 with Read again; the golden sample AVR2-1 was read again too.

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
- **The Filings page opened from another service project** (it should say "Filings are in the AVR2 desk" and link there). Deployed and unit-tested; the browser look was stopped by the site's "confirm you are human" check (BLOCKERS.md 1).
- Rovo chat with the agent and MCP from an external client (need a person: BLOCKERS.md 2 and 3).

## Next
1. When a person has cleared the browser check: `../tools/look` the Filings page under SDL's queues, then record it in DONE.md.
2. **`forge logs` proof** for the bonus prizes once the MCP tools are on and the agent has been asked once (BLOCKERS.md 2 and 3): `node scripts/proof-logs.mjs`, then add the lines to DONE.md.

## Blockers
None for the build. Human-only steps are in BLOCKERS.md.

## Buddy watch
SQE (supplier-quality, account shi):
- Checked at 23:46, 00:08, 00:45, 03:23, 03:59, 04:40, 05:13, 05:34 and 06:42 UTC.
- From 00:35 to 04:40 it was stopped by shi's 5-hour limit, logged in COORDINATION.md.
- At 04:40, 05:13 and 05:34 it was running on shi (run 8), so there was nothing to do.
- At 06:42 it was running (run 9, started 05:38 UTC), so there was nothing to do. Rotation is now shi → yog → mon → sau; vik is not used.
