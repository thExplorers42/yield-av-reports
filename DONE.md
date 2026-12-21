# DONE.md: Yield (AVR)

**State on 2026-12-21, 05:35 UTC:** built, tested on the demo site, deployed to production, submission kit drafted. Two parts of the definition of done need a person first: the `forge logs` proof that Rovo and an MCP client called the app (steps 2 and 3 below), and a look at the screens in a real browser (step 1). Everything else is done and proved below.

## Proof

All commands were run from `apps/robotaxi-reports` with the context pack's credentials loaded, and their output was redacted (no host, no email).

| Check | Command | Result |
|---|---|---|
| Unit tests | `cd app && npm test` | **76/76** pass (05:31 UTC): geocoder, time windows, reader, matcher, duty rules, regulator rows and files, fleet events, activity wording |
| Lint | `forge lint` (run by every deploy) | **No issues found** (last with the production deploy, 05:30 UTC) |
| UI Kit props | TypeScript check over the three screens (`.dev/tsc`) | No errors |
| Every screen state renders | `node scripts/render-ui.mjs` | **12/12** states, from live resolver output captured after the last deploy |
| Fresh install | `scripts/fresh-install.sh`, then `YIELD_DESK_KEY=AVR2 node scripts/live-test.mjs setup golden trigger crash notice replay undo filings actions` | **59/59** (04:15 UTC). Setup created the AVR2 desk from nothing (service project, 4 request types, 3 organizations, demo fleet) |
| Full live run | `YIELD_DESK_KEY=AVR2 node scripts/live-test.mjs golden trigger film crash notice replay undo filings actions` | **66/66** (05:20 to 05:22 UTC) |
| Production | `forge deploy -e production` | Deployed, version 2.0.0, storage indexes ACTIVE, "eligible for the Runs on Atlassian program" (05:30 UTC) |
| Privacy | grep of every committed file for the site host and the account email | 0 hits |

What the 66/66 run showed, among others:
- **The product trigger alone** read a request raised by a person in 5 s (no test hook), and the film's take in 4 s.
- **Forge LLM**: `yield llm read {"model":"claude-haiku-5-5","facts":3,...}` in `forge logs`; facts carry the reporter's exact words, checked by code.
- **The golden journey** (AVR2-27): TW-0412 strong match, confirmed, three filings as sub-tasks with their CSVs (`AVD000.VIR.Q4.2026.csv`, `PSG0000000_202612_AV_Stoppage-Incident_Part0.csv`, `PSG0000000_202612_AV_Incidents_Complaints_Part0.csv`) and due dates (31 Dec 2026, 1 Feb 2027), reply sent and visible to the reporter.
- **The film's take** (AVR2-32): the stop recorded through `record-vehicle-event`, found by the sentence alone, three filings, two duties not required with reasons, the CPUC stoppage row complete from the fleet's record, a reply draft that names the car and apologises to the crew.
- **Undo**: rule out and restore a vehicle, undo a confirmation, correct a fact and undo it, read again.
- **Filings**: export, fill a cell, Yes/No columns refuse other words, edit and restore a prepared value, record a submission, a done filing stays done and locked.
- **Actions** (the functions behind the Rovo actions and MCP tools): get-report-analysis, list-due-filings, draft-reporter-reply, find-reports-near, record-vehicle-event, confirm-vehicle-match, and polite errors on bad input.

`node scripts/proof-logs.mjs` (05:28 UTC): "72 action call(s); 72 from the live tests' hook; 0 from Rovo or an MCP client." The actions work; the calls through Rovo chat and an outside MCP client need steps 2 and 3.

## Proof checklist (from JUDGING-PLAN.md)

- [x] Fresh install on a clean project: setup creates the desk; the golden journey runs with no errors (59/59).
- [x] `forge lint`: no issues.
- [ ] `forge logs` lines showing:
  - [x] the product trigger processing a new report (`yield report queued`, `yield analysed`);
  - [x] the LLM extraction (`yield llm read`); City 311 records are read from their published fields without the model ("311 record read by the rules" in the live run);
  - [ ] **the Rovo agent's actions invoked from Rovo** and **an MCP tool invoked from an MCP client**: waiting for steps 2 and 3; then `node scripts/proof-logs.mjs` shows them.
- [x] Unit tests pass (76).
- [x] UI pass: every screen's states drawn with the real Atlaskit components at wide and narrow widths, fixes made (STATUS.md). [ ] The same look in Jira itself: step 1, then `node tools/ui-preview/look-live.mjs`.
- [x] Submission kit drafted: README with judge steps and the MCP line, `docs/DEVPOST.md`, the film's brief and timed script (`docs/demo/`), the architecture diagram, an open `SKILL.md` for outside agents (`mcp-skill/`).

## Steps only a person can do, in order

1. **Sign the agent browser in to the demo site** (BLOCKERS.md 1, 2 minutes). Then the agent runs `node tools/ui-preview/look-live.mjs` and fixes what looks off.
2. **Turn on the MCP tools** (BLOCKERS.md 2): admin.atlassian.com → Apps → Sites → (demo site) → Connected apps → Yield AV reports → Tools. Connect an MCP client to `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1` and call `list-due-filings`.
3. **Ask the Rovo agent once** (BLOCKERS.md 3): Rovo chat → Vehicle report desk → "What filings are due in the next 14 days?". Then `node scripts/proof-logs.mjs` records the proof for both bonus prizes.
4. **Put the request types on the help centre** (BLOCKERS.md 4). The film's help-centre shot needs it.
5. **Make the install link:** https://developer.atlassian.com/console/myapps/5fea41b1-4b21-4461-aa39-59edcbe3d0b1/manage/distribution → Distribution controls → Edit → Sharing → Save → copy the link into `docs/DEVPOST.md` and the README. Production is already deployed (D24).
6. **Record the film** with `docs/demo/script.md` (checklist, recording order, `node scripts/film-prep.mjs` for the take), make it, upload it to YouTube as public, and put the link in the README and `docs/DEVPOST.md`. The upload text with the disclosures is at the end of the script.
7. **Publish the code** in a public repository (the repo has no remote; `.env` and `.dev/` are git-ignored), and put the link in `docs/DEVPOST.md`.
8. **Fill in the Devpost form** from `docs/DEVPOST.md`: category Apps for Specialized Industries; bonus prizes Best app with Atlassian MCP and Best Agents; the testing steps; the note that testing needs a site with Rovo.
9. Optional: the desk's own email address (BLOCKERS.md 5).

## Where things are

- What it does and how to try it: [README.md](README.md). Who it is for: [USER.md](USER.md). Data and licences: [DATA.md](DATA.md). Why it is built this way: [DECISIONS.md](DECISIONS.md) (24 decisions). Current state: [STATUS.md](STATUS.md). Human steps: [BLOCKERS.md](BLOCKERS.md).
- Submission text: [docs/DEVPOST.md](docs/DEVPOST.md). Film: [docs/demo/story-brief.md](docs/demo/story-brief.md), [docs/demo/script.md](docs/demo/script.md).
