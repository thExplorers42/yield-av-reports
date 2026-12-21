# DONE.md: Yield (AVR)

**State on 2026-12-21, 07:35 UTC:** built, tested on the demo site, looked at in a real browser and fixed, deployed to production (3.1.0), submission kit drafted with its two diagrams. An outside MCP client has called the app, with the proof in `submission/proof/`. Still needing a person: one question to the Rovo agent for the Agents proof (step 1 below), and everything that publishes something (steps 3 to 8).

## Proof

All commands were run from `apps/robotaxi-reports` with the context pack's credentials loaded, and their output was redacted (no host, no email).

| Check | Command | Result |
|---|---|---|
| Unit tests | `cd app && npm test` | **80/80** pass (06:46 UTC): geocoder, time windows, reader, matcher, duty rules, regulator rows and files, fleet events, activity wording, reply text, page links |
| Lint | `forge lint` (run by every deploy) | **No issues found** (last with the production deploy, 06:33 UTC) |
| UI Kit props | TypeScript check over the three screens (`.dev/tsc`) | No errors |
| Every screen state renders | `node scripts/render-ui.mjs` | **12/12** states (06:43 UTC), from live resolver output |
| Full live run, final code | `YIELD_DESK_KEY=AVR2 node scripts/live-test.mjs setup golden trigger film crash notice replay undo filings actions` | **69/69** (06:38 to 06:40 UTC), after every change below |
| Fresh install | `scripts/fresh-install.sh`, then the live run on a new desk | **59/59** (04:15 UTC, before the browser pass). Setup created the AVR2 desk from nothing (service project, 4 request types, 3 organizations, demo fleet) |
| Real browser | `../tools/look` and `../tools/with-browser` on the demo site (Safari, signed in) | Every screen looked at; 7 fixes (below). The panel shows on AVR2 requests only (below) |
| MCP from an outside client | `node ../tools/mcp-client/client.mjs https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1 list`, then `call` | The five tools listed; `list-due-filings` and `get-report-analysis` answered (07:29 UTC); the same calls in `forge logs`. [submission/proof/](submission/proof/) |
| Production | `forge deploy -e production` | Deployed, **version 3.1.0** (07:31 UTC), "eligible for the Runs on Atlassian program" |
| Privacy | grep of every committed file for the site host, the account email and the user's email | 0 hits |

What the 69/69 run showed, among others:
- **Setup marks the desk** so the panel shows only there: "AVR2 has the yield-desk property: true".
- **The product trigger alone** read a request raised by a person in 11 s (no test hook), and the film's take in 4 s.
- **The golden journey** (AVR2-46): TW-0412 the top candidate, confirmed, three filings as sub-tasks with their CSVs (`AVD000.VIR.Q4.2026.csv`, `PSG0000000_202612_AV_Stoppage-Incident_Part0.csv`, `PSG0000000_202612_AV_Incidents_Complaints_Part0.csv`) and due dates (31 Dec 2026, 1 Feb 2027), the reply sent (735 ms) and visible to the reporter as a public comment.
- **The film's take** (AVR2-51): the stop recorded through `record-vehicle-event`, found by the sentence alone ("Stopped 18 m from Fire Station 7, 2300 Folsom St"), three filings, two duties not required with reasons, the CPUC stoppage row complete from the fleet's record, a reply draft that names the car and apologises to the crew.
- **Undo**: rule out and restore a vehicle, undo a confirmation, correct a fact and undo it, read again.
- **Filings**: export, fill a cell, Yes/No columns refuse other words, edit and restore a prepared value, record a submission, a done filing stays done and locked.
- **Actions** (the functions behind the Rovo actions and MCP tools): get-report-analysis, list-due-filings, draft-reporter-reply, find-reports-near, record-vehicle-event, confirm-vehicle-match, and polite errors on bad input.

`node scripts/proof-logs.mjs 10m` (07:30 UTC): "5 action call(s); 0 from the live tests' hook; 5 from Rovo or an MCP client." All five are the outside MCP client's calls, matched by time with the client's own record (`submission/proof/README.md`). The log cannot tell an MCP client from Rovo chat away from a work item (the same context reaches the action), so it says `rovo-chat-or-mcp`. A call from the Rovo agent still needs step 1.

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
- [ ] `forge logs` lines showing:
  - [x] the product trigger processing a new report (`yield report queued`, `yield analysed`);
  - [x] the LLM extraction (`yield llm read`); City 311 records are read from their published fields without the model ("311 record read by the rules" in the live run);
  - [x] **an MCP tool invoked from an MCP client**: five calls from an outside client (official MCP SDK, OAuth consent), in `forge logs` at the client's times (`submission/proof/`);
  - [ ] **the Rovo agent's actions invoked from Rovo**: waiting for step 1; then `node scripts/proof-logs.mjs` shows them.
- [x] Unit tests pass (80).
- [x] UI pass: every screen's states drawn with the real Atlaskit components at wide and narrow widths (STATUS.md), and then looked at in Jira itself, with the fixes above.
- [x] Submission kit drafted: README with judge steps, the MCP line and both diagrams; `submission/DEVPOST.md` with the same diagrams; PNG and SVG exports in `submission/diagrams/`; the film's brief and timed script (`docs/demo/`); an open `SKILL.md` for outside agents (`mcp-skill/`).

## Steps only a person can do, in order

1. **Ask the Rovo agent once** (BLOCKERS.md 3): Rovo chat → Vehicle report desk → "What filings are due in the next 14 days?". Then `node scripts/proof-logs.mjs` records the proof for the Agents prize (the MCP proof is done).
2. **Put the request types on the help centre** (BLOCKERS.md 4). The film's help-centre shot needs it.
3. **Make the install link:** https://developer.atlassian.com/console/myapps/5fea41b1-4b21-4461-aa39-59edcbe3d0b1/manage/distribution → Distribution controls → Edit → Sharing → Save → copy the link into `submission/DEVPOST.md` and the README. Production 3.1.0 is already deployed (D24, D26).
4. **Record the film** with `docs/demo/script.md` (checklist, recording order, `node scripts/film-prep.mjs` for the take), make it, upload it to YouTube as public, and put the link in the README and `submission/DEVPOST.md`. The upload text with the disclosures is at the end of the script.
5. **Publish the code** in a public repository (the repo has no remote; `.env` and `.dev/` are git-ignored), and put the link in `submission/DEVPOST.md`. One file to look at first: `BRIEF.md` (the coordinator's brief) names a folder on this Mac, with its user name.
6. **Fill in the Devpost form** from `submission/DEVPOST.md`: category Apps for Specialized Industries; bonus prizes Best app with Atlassian MCP and Best Agents; the testing steps; the note that testing needs a site with Rovo. Devpost does not render Mermaid: put `submission/diagrams/user-journey.png` and `architecture.png` where the diagram blocks are, and add both to the gallery.
7. Optional: the desk's own email address (BLOCKERS.md 5).
8. **Optional: a Marketplace listing** for the "Best Marketplace published app" bonus, which accepts "the listing link or Marketplace review ticket link" (JUDGING.md). Before deciding:
    - **Do not submit this app itself while judges use its install link.** Forge's docs: apps that "have been submitted for listing on Marketplace can't be shared via installation link; in order to share and test these apps, you'll need to copy the app's code, create a new, unlicensed version of the app, and share this version via installation link." So list a copy: copy `app/`, `forge register` it under a new name, deploy it to production, turn on Sharing, and submit that copy.
    - **Submitting needs a public Developer Space.** A space admin with a billing account and billing consent accepts the Marketplace Partner Agreement; this makes the space name and contact email public, and "Published Developer Spaces cannot be unpublished".
    - **What the review asks for:** the name pattern "App X for Jira" (for example "Yield for Jira Service Management"; "Jira App X" is rejected), documentation (the README), a privacy policy, the Privacy and Security questionnaire (honest answers exist: the app stores and processes nothing outside Atlassian, makes no outside calls, is eligible for Runs on Atlassian, and its logs carry work item keys, vehicle ids and counts, never a report's words; error lines carry the error text Jira returned), and a licence file if the code is published as open source (the repo has none yet).
    - **Timing:** approval takes 10 to 15 business days, but the review ticket link is enough for the bonus.

## Where things are

- What it does and how to try it: [README.md](README.md). Who it is for: [USER.md](USER.md). Data and licences: [DATA.md](DATA.md). Why it is built this way: [DECISIONS.md](DECISIONS.md) (26 decisions). Current state: [STATUS.md](STATUS.md). Human steps: [BLOCKERS.md](BLOCKERS.md).
- Submission text: [submission/DEVPOST.md](submission/DEVPOST.md), diagrams in [submission/diagrams/](submission/diagrams/). MCP proof: [submission/proof/](submission/proof/). Film: [docs/demo/story-brief.md](docs/demo/story-brief.md), [docs/demo/script.md](docs/demo/script.md).
