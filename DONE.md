# DONE.md: Yield (AVR)

**State on 2026-12-21, 11:50 UTC:** production 3.4.0 is the demo site's install (the development install is removed), and the judge steps were walked on it in a real browser. Both bonus proofs were redone on production: an outside MCP client recorded a fleet event that found a waiting report, and the Rovo agent confirmed that vehicle from inside the report. Each call is in production's `forge logs` (`submission/proof/`). The demo desk (AVR) is cleared of test runs. Still needing a person: the steps at the end (the install link, the film, publishing the code, the Devpost form, and the optional ones).

## On production (2026-12-21, 11:05 to 11:40 UTC)

The final review's P0 list, done on the production build on the demo site. Commands were run from `apps/robotaxi-reports` with the context pack's credentials, and output redacted.

| Check | How | Result |
|---|---|---|
| Production installed in place of dev | `forge deploy -e production`; `forge uninstall -e development`; `forge install -e production`; `../tools/mcp-enable "Yield AV reports"` | 3.3.0, then **3.4.0** (no scope change, upgraded in place). MCP tools: Enabled. `forge install list`: one installation, production, up to date |
| Demo desk cleaned | `scripts/jira.sh` DELETE, after saving each key and summary to `.dev/cleanup/` | AVR2's 59 and AVR's 39 test-run work items deleted. The desk is AVR, "Tollwind vehicle reports" (D28); AVR2 is renamed "(spare, empty)" and unmarked |
| Judge setup, by hand in the browser | `../tools/with-browser scripts/walk-setup.sh <prefix> AVR ...` | Create the desk, Load the demo fleet (24 vehicles, 63 events), Add demo reporter ("Demo captain (synthetic)", an example.com address), then the samples and two real 311 records |
| **Bug found and fixed** | Walking setup on production | Samples raised from setup were never read: the trigger's `ignoreSelf` drops the app's own calls, and the tests ran the consumer through the dev hook. Fixed in 3.4.0 (D29): setup queues the read itself, and a panel that finds no reading asks once. After the fix: the police notice, two 311 records and the golden report were all queued by setup and read (`yield report queued {"via":"setup"}`). The crash sample raised before the fix (AVR-41) was read as soon as its Vehicle report panel was opened |
| Main journey, by hand in the browser | `../tools/with-browser scripts/walk-golden.sh <prefix> AVR` | The golden sample (AVR-46, raised by "Demo captain (synthetic)") was read 17 s after the click: "Next: confirm the vehicle. TW-0412 is the strong match." Each write asks first in its own dialog. "Confirm TW-0412?" names the stop. "Create 3 filings?" lists them with their due dates, and they became AVR-47 to AVR-49. "Send this reply?" says the reporter gets it by email, and the reply was sent. The Filings page opened with its Review row controls |
| Trigger path | A request raised by a person through REST (AVR-42) | Queued by the trigger and read by the model in 10 s |
| MCP, outside client | `node ../tools/mcp-client/client.mjs <url> list`, then five `call`s | Production tool names. A report with no vehicle (AVR-42) gets its match from `record-vehicle-event` (TW-0277, `reportsItMayExplain: AVR-42`), then `get-report-analysis` says "best match TW-0277 (strong)". `draft-reporter-reply` returns a draft; TW-9999 is refused, nothing stored. All five calls are in `forge logs` as `surface=mcp` ([proof](submission/proof/README.md)) |
| Rovo, inside a report | `../tools/with-browser scripts/rovo-in-report.sh AVR-42 TW-0277 <prefix>` | Asked which vehicle: TW-0277 with its evidence in 12 s. Asked to confirm: Rovo showed its own review card, which was pressed; the agent confirmed and listed the filings now required; the panel showed Confirmed. `get-report-analysis` and `confirm-vehicle-match` in `forge logs` as `rovo-in-jira` ([proof](submission/proof/rovo-in-report.txt)) |
| Panel, answer first | The golden report AVR-46 in Jira | "Needs confirmation", then "Next: confirm the vehicle. TW-0412 is the strong match.", then the vehicle card and what the report requires; the facts are one line each, with the reporter's words behind one expander. The confirmation dialog shows the stop's local date (21 December, 02:33–02:42 Pacific) |
| Forge LLM quota (shared, about $1 an hour) | Counted from production's `yield llm read` lines | One read per new report, about 1,750 input and 180 to 230 output tokens; 311 records and every later step use no model call. Under $0.01 a read even at $5 per million tokens, so over 100 reads an hour: more than 20 full judge runs in the same hour (D31) |
| Unit tests | `cd app && npm test` | **86/86** (adds evening and cross-midnight stops, the submission date in the desk's zone, the fleet-event refusals, a January report) |

## Proof from the development install (before 2026-12-21, 08:00 UTC)

All commands were run from `apps/robotaxi-reports` with the context pack's credentials loaded, and their output was redacted (no host, no email).

| Check | Command | Result |
|---|---|---|
| Unit tests | `cd app && npm test` | **82/82** pass (07:37 UTC): geocoder, time windows, reader, matcher, duty rules, regulator rows and files, fleet events, activity wording, reply text, page links, who called an action |
| Lint | `forge lint` (run by every deploy) | **No issues found** (last with the production deploy, 06:33 UTC) |
| UI Kit props | TypeScript check over the three screens (`.dev/tsc`) | No errors |
| Every screen state renders | `node scripts/render-ui.mjs` | **12/12** states (06:43 UTC), from live resolver output |
| Full live run, final code | `YIELD_DESK_KEY=AVR2 node scripts/live-test.mjs setup golden trigger film crash notice replay undo filings actions` | **69/69** (06:38 to 06:40 UTC), after every change below |
| Fresh install | `scripts/fresh-install.sh`, then the live run on a new desk | **59/59** (04:15 UTC, before the browser pass). Setup created the AVR2 desk from nothing (service project, 4 request types, 3 organizations, demo fleet) |
| Real browser | `../tools/look` and `../tools/with-browser` on the demo site (Safari, signed in) | Every screen looked at; 7 fixes (below). The panel shows on AVR2 requests only (below) |
| Rovo agent in Rovo chat | `../tools/with-browser scripts/rovo-ask.sh "What filings are due in the next 14 days?" .dev/rovo/ask` | Answered in 13 s (07:42 UTC) on the development install, logged as `rovo-chat`. Replaced by the production run above |
| MCP from an outside client | `node ../tools/mcp-client/client.mjs https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1 list`, then `call` | Read tools only, on the development install (07:29 UTC). Replaced by the production run above |
| Production | `forge deploy -e production` | 3.2.0 at 07:44 UTC; now 3.4.0, installed on the demo site (above) |
| Privacy | grep of every committed file for the site host, the account email and the user's email | 0 hits |

What the 69/69 run showed, among others:
- **Setup marks the desk** so the panel shows only there: "AVR2 has the yield-desk property: true".
- **The product trigger alone** read a request raised by a person in 11 s (no test hook), and the film's take in 4 s.
- **The golden journey** (AVR2-46): TW-0412 the top candidate, confirmed, three filings as sub-tasks with their CSVs (`AVD000.VIR.Q4.2026.csv`, `PSG0000000_202612_AV_Stoppage-Incident_Part0.csv`, `PSG0000000_202612_AV_Incidents_Complaints_Part0.csv`) and due dates (31 Dec 2026, 1 Feb 2027), the reply sent (735 ms) and visible to the reporter as a public comment.
- **The film's take** (AVR2-51): the stop recorded through `record-vehicle-event`, found by the sentence alone ("Stopped 18 m from Fire Station 7, 2300 Folsom St"), three filings, two duties not required with reasons, the CPUC stoppage row complete from the fleet's record, a reply draft that names the car and apologises to the crew.
- **Undo**: rule out and restore a vehicle, undo a confirmation, correct a fact and undo it, read again.
- **Filings**: export, fill a cell, Yes/No columns refuse other words, edit and restore a prepared value, record a submission, a done filing stays done and locked.
- **Actions** (the functions behind the Rovo actions and MCP tools): get-report-analysis, list-due-filings, draft-reporter-reply, find-reports-near, record-vehicle-event, confirm-vehicle-match, and polite errors on bad input.

`node scripts/proof-logs.mjs 10m` (07:43 UTC): "2 action call(s); 0 from the live tests' hook; 2 from Rovo or an MCP client": `list-due-filings  surface=mcp  context keys: cloudId,moduleKey,userAccess` at 07:38:54 and `list-due-filings  surface=rovo-chat  context keys: accountId,agentId,cloudId,moduleKey,userAccess` at 07:42:15. The label comes from what each caller sends: Rovo adds the agent's `agentId`, an MCP client does not (D27). The five earlier MCP calls (07:23 to 07:29 UTC) were logged before the label could tell, so `submission/proof/README.md` matches them with the client's own record by time.

## Real-browser UI pass (2026-12-21, 05:40 to 06:45 UTC)

The screens were looked at in Jira and the help centre on the demo site, in the coordinator's signed-in background Safari window (`../tools`). Before and after screenshots are in `.dev/ui-pass/before/`, `.dev/ui-pass/after/` and `.dev/ui-pass/panel-scope/`. They stay out of git because they show the account's name and other apps' projects.

| # | Before (seen in Jira) | After |
|---|---|---|
| 1 | In the panel, each fact's quote sat as far from its fact as from the next fact: Jira gives every UI Kit paragraph a 12 px top margin, which the local renderer did not show. | Quotes sit under their fact, and facts are spaced apart. |
| 2 | Two "Activity" headings one above the other: the panel's own and Jira's. | The panel's section is called "History". |
| 3 | "Reply sent" broke mid-sentence around the sender's avatar. | One sentence, then "By" and the person on their own line. |
| 4 | Quotes inside reasons used straight quotes, so "the report says "for about 8 minutes"" read as broken text. | Curly quotes: the report says “for about 8 minutes”. |
| 5 | The Filings and Yield setup pages showed their title twice (Jira already shows the module title). | One title each. |
| 6 | The Filings page said "in 10 days" while the panel said "in 11 days" for the same filing: the page counted with the browser's clock (India), the panel in the desk's time zone. | Days are counted once, on the server, in the desk's time zone; the page, the panel and the Rovo action agree. |
| 7 | The reply's "Your reference is AVR2-1." showed a large link card in the help centre and the agent view (JSM's request comment API reads text as wiki markup). | The reply goes in as an Atlassian document, so the key stays plain text; it is still a public reply that the reporter gets by email (D25). |
| 8 | The panel's "Vehicle report" button showed on every work item in every service project on the site (other apps' projects included), and on filing sub-tasks. | Only on the desk's own requests (D26), checked in the browser: absent on SDL-45, SQE-18, PRR-33 (the newest item in each other project) and on the filing AVR2-43; still on AVR2-1. |
| 9 | The Filings page is listed in every service project's queues, and JSM queue pages take no display conditions, so in another project it listed the desk's filings. | In another project it says "Filings are in the AVR2 desk" and links to the desk's page, checked in the browser: under SDL's queues the page shows that message, and "Open AVR2 filings" opens the AVR2 Filings page. |

## Proof checklist (from JUDGING-PLAN.md)

- [x] Fresh install on a clean project: setup creates the desk; the golden journey runs with no errors (59/59).
- [x] `forge lint`: no issues.
- [x] `forge logs` lines showing:
  - [x] the product trigger processing a new report (`yield report queued`, `yield analysed`);
  - [x] the LLM extraction (`yield llm read`); City 311 records are read from their published fields without the model ("311 record read by the rules" in the live run);
  - [x] **an MCP tool invoked from an MCP client**, on production: `record-vehicle-event`, `get-report-analysis`, `draft-reporter-reply` and a refused event, from an outside client (official MCP SDK, OAuth consent), each in `forge logs` as `mcp` at the client's times (`submission/proof/`);
  - [x] **the Rovo agent's actions invoked from Rovo**, on production, inside a report: `get-report-analysis`, then `confirm-vehicle-match` after Rovo's own review card, both logged as `rovo-in-jira` (`submission/proof/rovo-in-report.txt`).
- [x] Unit tests pass (86).
- [x] UI pass: every screen's states drawn with the real Atlaskit components at wide and narrow widths (STATUS.md), and then looked at in Jira itself, with the fixes above.
- [x] Submission kit drafted: README with judge steps, the MCP line and both diagrams; `submission/DEVPOST.md` with the same diagrams; PNG and SVG exports in `submission/diagrams/`; the film's brief and timed script (`docs/demo/`); an open `SKILL.md` for outside agents (`mcp-skill/`).

## Steps only a person can do, in order

1. **Put the request types on the help centre** (BLOCKERS.md 4). The film's help-centre shot needs it.
2. **Make the install link:** https://developer.atlassian.com/console/myapps/5fea41b1-4b21-4461-aa39-59edcbe3d0b1/manage/distribution → Distribution controls → Edit → Sharing → Save → copy the link into `submission/DEVPOST.md` and the README. Production 3.4.0 is deployed and installed on the demo site (D28, D29).
3. **Record the film** with `docs/demo/script.md` (checklist, recording order, `node scripts/film-prep.mjs` for the take), make it, upload it to YouTube as public, and put the link in the README and `submission/DEVPOST.md`. The upload text with the disclosures is at the end of the script.
4. **Publish the code** in a public repository (the repo has no remote; `.env` and `.dev/` are git-ignored), and put the link in `submission/DEVPOST.md`. One file to look at first: `BRIEF.md` (the coordinator's brief) names a folder on this Mac, with its user name.
5. **Fill in the Devpost form** from `submission/DEVPOST.md`: category Apps for Specialized Industries; bonus prizes Best app with Atlassian MCP and Best Agents; the testing steps; the note that testing needs a site with Rovo. Devpost does not render Mermaid: put `submission/diagrams/user-journey.png` and `architecture.png` where the diagram blocks are, and add both to the gallery.
6. Optional: the desk's own email address (BLOCKERS.md 5).
7. **Optional: a Marketplace listing** for the "Best Marketplace published app" bonus, which accepts "the listing link or Marketplace review ticket link" (JUDGING.md). Before deciding:
    - **Do not submit this app itself while judges use its install link.** Forge's docs: apps that "have been submitted for listing on Marketplace can't be shared via installation link; in order to share and test these apps, you'll need to copy the app's code, create a new, unlicensed version of the app, and share this version via installation link." So list a copy: copy `app/`, `forge register` it under a new name, deploy it to production, turn on Sharing, and submit that copy.
    - **Submitting needs a public Developer Space.** A space admin with a billing account and billing consent accepts the Marketplace Partner Agreement; this makes the space name and contact email public, and "Published Developer Spaces cannot be unpublished".
    - **What the review asks for:** the name pattern "App X for Jira" (for example "Yield for Jira Service Management"; "Jira App X" is rejected), documentation (the README), a privacy policy, the Privacy and Security questionnaire (honest answers exist: the app stores and processes nothing outside Atlassian, makes no outside calls, is eligible for Runs on Atlassian, and its logs carry work item keys, vehicle ids and counts, never a report's words; error lines carry the error text Jira returned), and a licence file if the code is published as open source (the repo has none yet).
    - **Timing:** approval takes 10 to 15 business days, but the review ticket link is enough for the bonus.

## Where things are

- What it does and how to try it: [README.md](README.md). Who it is for: [USER.md](USER.md). Data and licences: [DATA.md](DATA.md). Why it is built this way: [DECISIONS.md](DECISIONS.md) (31 decisions). Current state: [STATUS.md](STATUS.md). Human steps: [BLOCKERS.md](BLOCKERS.md).
- Submission text: [submission/DEVPOST.md](submission/DEVPOST.md), diagrams in [submission/diagrams/](submission/diagrams/). Rovo and MCP proof: [submission/proof/](submission/proof/). Film: [docs/demo/story-brief.md](docs/demo/story-brief.md), [docs/demo/script.md](docs/demo/script.md).
