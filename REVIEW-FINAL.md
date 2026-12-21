# Yield (robotaxi-reports): final judge-style review (Codegeist 2026)

Reviewer: an independent pass, read cold, as a Devpost judge would read it. Date: 21 Dec 2026.
Read: `codegeist-context/JUDGING.md`, `codegeist-context/hackathon/hackathon.md`, `apps/SHARED-BRIEF.md`, `apps/FINISH-PLAN.md`, the app's README, DONE, STATUS, BLOCKERS, JUDGING-PLAN, USER, SPEC, DATA, DECISIONS, BRIEF, `submission/DEVPOST.md`, every file in `submission/proof/`, `docs/demo/script.md`, `app/manifest.yml`. Skimmed `app/src` (index, actions, setup, demo, caller) and ran the unit tests (`npm test`: 82/82 pass, 0.2 s). Looked at the real-browser screenshots in `.dev/ui-pass/after/`, `.dev/ui-pass/panel-scope/` and `.dev/rovo/`.

## Verdict in one paragraph

Yield is a serious, well-reasoned entry with a sharp idea: "the reporter doesn't know which car it was, but the car does". It moves vehicle identification from the fire crew to the operator's own event log, and works out the legal duties when the report arrives, because that is when NHTSA's "notice" clock starts. The build is deep and honest. Forge LLM only extracts facts, and code checks every quote. Duties come from a deterministic engine that quotes NHTSA, DMV and CPUC rule text. The CSVs use the regulators' exact templates, quirks included. A local San Francisco geocoder has measured accuracy, real 311 data supports the problem, and undo is everywhere. It is clearly a Specialized Industries (automotive) entry, and `rovo:mcp` is genuinely on the main path. What holds it back today is proof and polish, not substance:
- **The MCP write-up's centrepiece has never been called by a real MCP client.** `record-vehicle-event` appears in no proof file. The outside client only called the three read tools.
- **All the proof comes from the development install.** Production 3.2.0 has never been installed anywhere, and the proof shows `_development` tool names and DEV badges.
- **The demo desk the proof shows is full of test runs.** It has 8 identical DMV rows for TW-0412 at the same station, and 27 filings due.
- **The panel buries the answer.** The vehicle and its duties are below the fold, under eight two-line facts.
- **The judges' path is a seeded path.** Each sample plants the fleet event that explains it, and there is no UI to add an event yourself.
- **Small but visible bug:** the MCP proof itself prints the vehicle's stop one day in the future.

Fix those and this is a podium contender in its category.

## Scores (1–5, 20% each; tie-break order Tech > Design > Impact > Innovation > Presentation)

| Criterion | Score now | Ceiling with the fixes |
|---|---|---|
| Technological Implementation | **4** | 5 |
| Design | **3** | 4–5 |
| Potential Impact | **4** | 4–5 |
| Innovation / Idea | **4** | 5 |
| Presentation | **3** (no film, gallery or install link yet; the script on paper is a 4–5) | 5 |

### 1. Technological Implementation: 4

**What a judge sees.**
- **Manifest** (`app/manifest.yml`):
  - a product trigger plus a queue consumer;
  - an issue panel with an `entityPropertyExists` display condition (scoped to the desk, D26);
  - a JSM queue page and an admin page;
  - two `jira:entityProperty` indexes, so JQL works (`yieldVehicle`, `yieldFilingDue`);
  - `llm`, a `rovo:agent` with 2 `rovo:skill`s and 6 `action`s, `rovo:mcp` with 5 tools, and a storage entity with a range index.
- **Engine** in `app/src/lib`: geocoder, time windows, matcher, duties and rows, about 2,400 lines of pure logic with 82 unit tests.
- **Live verification:** a live suite of 69/69 and a fresh-install run of 59/59.
- **Honest labelling:** D27's caller label (`app/src/lib/caller.js`) shows care.

**What holds it below 5.**
- **`record-vehicle-event` has never been called from a real MCP client.**
  - `submission/proof/mcp-call-times.txt` lists `list-due-filings`, `get-report-analysis` and `find-reports-near` only.
  - Yet `DEVPOST.md:162` says "In the demo, a stop recorded through MCP is what identifies the car", and the film opens on it (script 0:42–0:58).
  - That path has only run through the dev hook (`src/devhook.js`) as the app user. A real MCP call runs as the user, with the 10-input limit, `response` intervals and ISO offsets, and it is untested.
  - `draft-reporter-reply` over MCP and `confirm-vehicle-match` from Rovo (the write behind a confirmation) are also unproven live. STATUS.md:96 says so for `rovo-in-jira`.
- **Production has never been installed** (D24 "Limits"). Judges get production and an install link that does not exist yet. All the proof is from the development install (tool names end in `_development` in `mcp-tools-list.json`).
- **Date bug in the MCP and Rovo output.** `app/src/backend/actions.js:117` builds `when` from `e.start.slice(0, 10)`, which is the UTC date, and joins it to a Pacific clock time.
  - The proof shows it: `mcp-call-get-report-analysis.json` reports a time window of "2026-12-20 21:30–22:00" but an event "2026-12-21 21:38–21:47 Pacific", a day after the report and in the future when the call was made.
  - A judge who reads the proof file sees the confirmed vehicle stopping the day after the incident.
  - Same pattern at `app/src/backend/filings.js:192` (the submitted date). `lib/time.js` already has `localDate()`: use it.
- **The permission checks fail open** (`actions.js:37–55`).
  - `callerCanSee` returns true on any non-403/404 failure if any principal exists.
  - `searchAsCaller` falls back to an **as-app** search on any non-400 error.
  - A security-minded judge reading the code sees a read path that can bypass the user's permissions.
- **`record-vehicle-event` has no authorisation at all** (`actions.js:183`).
  - Any site user who passes OAuth consent can write fleet events for any `fleetId`, including ids not in the registry. An unknown vehicle is stored with `synthetic: false`.
  - Those events then become match candidates on reports that start legal clocks, and trigger re-analysis.
  - "The fleet's systems" is in practice "anyone".
- **Test plumbing is in the repository.** `app/src/devhook.js` is committed in `src/`. It is not in the shipped manifest (D14), so it is safe, but a judge browsing `src/` finds a webtrigger that runs resolvers "as the app user". Move it out of `src/` (for example to `scripts/devhook/`, copied in by `deploy-dev.sh`).
- **The judge path is one seeded path.** `raiseSample` (`setup.js:200`) raises each sample together with the fleet events that explain it (D12). The background events (`demo.js:258`) cover only the ~24 h before "Load the demo fleet".
  - A judge who writes their own sentence a day later gets "no vehicle of ours found", unless they set up MCP and hand-craft a `record-vehicle-event` call.
  - SPEC §2 promised a setup control, "Add a vehicle event", that was never built.
  - This is exactly the "single hardcoded demo path" the Tech criterion warns about.

**Fixes to reach 5.**
1. Install **production** on a clean site (a new `forge site provision` site, or at least uninstall dev on a fresh project), turn on Sharing, and walk the README judge path by hand.
2. On that production install, call **`record-vehicle-event` from the real MCP client** (the film-prep JSON), then raise the sentence and show it matched. Also call `draft-reporter-reply`.
3. In Rovo, run the write: "Which vehicle was this?", then "yes, confirm it", from inside a report (`rovo-in-jira`).
4. Replace the `submission/proof/` files with these production calls, with clean `surface=` labels from the start.
5. Fix `actions.js:117` and `filings.js:192` to use `localDate`. Add a unit test for an event that starts after 16:00 Pacific.
6. Make the permission checks fail closed. If the user-context call errors, return an error rather than an as-app read.
7. Gate `record-vehicle-event`:
   - Refuse `fleetId`s that are not in the registry ("unknown vehicle; add it to the registry first").
   - Restrict it to Jira admins or a project role, checked as the user.
   - Say both in `mcp-skill/SKILL.md`.
8. Add a small **"Add a vehicle event"** form to the setup page. It is the same `parseFleetEvent` that MCP uses, prefilled with "a stop at <place> N minutes ago". Judges without MCP can then try their own sentence.

### 2. Design: 3

**What a judge sees** (`.dev/ui-pass/after/golden-p1..p3.png`, `filings-p1.png`, `portal-p1.png`):
- **Strengths:** native UI Kit and calm language. Every fact carries the reporter's quote. Duties come with "Show the rule" and "Not required, and why". "Synthetic data" lozenges, links to the filings, and undo everywhere. The Filings page is the best screen: regulator file names, "2 cells still need a person", and "Review row" or "Record submission".
- **The reply in the help centre reads well.** It is specific, apologises, gives the reference and is signed by the desk.

**What holds it below 5.**
- **The first screen does not answer the main question.**
  - At 1440 px, screen one (`golden-p1.png`) is the status line plus five of the eight facts, each a label line and a quote line.
  - The vehicle card appears on screen two, and the duties only from screen two to three.
  - SHARED-BRIEF §6 says "Make the first screen answer the user's main question instantly". JUDGING-PLAN.md:18 promised "each section to one line plus a Show evidence expander". It was never built (no "Show evidence" in `app/src`).
- **The reporter is the app.** In both the agent view and the help centre (`golden-p1.png` Details, `portal-p1.png`), the request is "raised by Yield AV reports", and the reply "Hello, …" goes to the app's own account.
  - On a judge's site the "a real answer reaches the captain" moment does not happen unless they find setup step 5 ("Add demo reporter"). The README's judge steps never mention it.
  - The "Reporter: Fire department" fact quotes "our apparatus", which is a weak, odd-looking source.
- **The demo desk looks like a test log** (`.dev/rovo/ask-7-answer.png`, `filings-p1.png`): 59 open work items, the same captain's sentence many times, 6 to 8 identical TW-0412 rows per regulator file. Filing sub-tasks sit in "All open" mixed with the reports.
- **The Rovo answer table renders badly.** The filing title wraps one character per line in the 1-column-wide "Filing Key" cell (`ask-7-answer.png`), because the action returns long titles such as "DMV vehicle immobilization (quarterly report row) · TW-0412".
- **Minor polish:**
  - "Record submiss…" is clipped under the Rovo button at the right of the Filings table (`filings-p1.png`).
  - JSM's default "Time to resolution within 80h" SLA sits beside legal due dates on the same screen. D5 explains why, but nothing on screen does.

**Fixes.**
1. **Reorder the panel.** Top card first: the vehicle (TW-0412, Strong match or Confirmed, one-line evidence, Confirm vehicle) and "Requires: 3 filings · first due 31 Dec" with "Create filings (3)". Then "What the reporter said" as a compact two-column list (fact | value), with the quotes behind one "Show the reporter's words" expander, or as a small subtle line inside the same row. Target: vehicle plus duties above the fold at 1440×900.
2. **Make the samples come from a reporter.** Have setup create the demo reporter automatically: a synthetic `captain+yield@example.com`-style customer in the fire organisation, labelled synthetic. Raise every sample on their behalf, so "Reporter" and "Shared with" read as a person. Keep the "use your own address to receive email" option for the film.
3. Shorten what `list-due-filings` returns for Rovo: `title: "DMV immobilization row"`, with the vehicle in its own field. Then Rovo's table fits.
4. **Film and capture the gallery on a clean desk** (a new AVR3 or a new site): one golden report, one crash, one OL 325 and two 311 replays. No repeated test reports.
5. In the setup success message (or the README "Limits"), say that filings are sub-tasks and suggest a "Reports" queue with `issuetype not in subTaskIssueTypes()`. JSM has no API to create queues.

### 3. Potential Impact: 4

**What a judge sees.**
- **Measured pain from real data** (DATA.md §1.1): 1,187 SF 311 AV complaints, all 1,163 closed ones with the same "Comment Noted" note, a median of 7.8 days.
- **A sourced reporter quote:** a fire captain, SF Standard, July 2026.
- **A real job title and real ad text:** "Program Manager, Regulatory Response" (USER.md:13).
- **Duties with real clocks:** 5 days, 72/24 h and quarterly, each quoted in `research/REGULATIONS.md`.
- **The before and after is clear:** the plate is no longer asked for, and the duties are known at intake.

**What holds it below 5.**
- **The buyer pool is a handful of operators.** USER.md:9 admits the largest (Waymo) builds in-house. A judge will ask "who buys this?". The JUDGING-PLAN mitigation (delivery robots, AV trucks, other fleets with Jira) is not in DEVPOST.md.
- **The core claim, that fleet data identifies the car, is shown only on synthetic data built to match.** There is no measure of matcher accuracy, because no real fleet log exists. A judge can't tell whether the matcher would hold up when there are 300 cars in the Mission.
- **No measured "before" number** for the analyst's side (time to find the car and work out the duties by hand).

**Fixes.**
1. Add one honest robustness number from what you have. Run the matcher over the 40 replayed 311 records against the background fleet, with decoys at 50, 150 and 300 m and ±20 min, and report "top candidate correct in X of Y; ambiguous flagged in Z". Label it as a synthetic stress test. Only publish what you measure.
2. One DEVPOST sentence on reach: the same desk serves any driverless fleet with California permits (AV trucks, delivery robots). Name the rule that applies to each, or leave the sentence out.
3. Keep "Unknown stays unknown" (D22) prominent. It is the strongest trust signal for a compliance buyer.

### 4. Innovation / Idea: 4

**What a judge sees.** The reframing is genuinely new: identification moves from the person at the scene to the operator's telemetry, and matching runs both ways (a new fleet event finds open reports, `actions.js:193–205`). The fleet's own systems push events over `rovo:mcp`, which is an agent-to-system use of MCP and not "chat with Jira". "The model reads; rules decide" (D7) is a mature stance.

**What holds it below 5.**
- **The reverse match is the most original moment, and nobody sees it.** It is buried in one README line (README:51) and is not in the film.
- **The film shows the order backwards.** The film records the stop *before* the report (script 0:42–0:58). That is the normal direction, and it can look staged ("they planted the answer first").

**Fixes.**
1. In the film, show the reverse direction once. The report comes in first with "No vehicle of ours found yet". Then the fleet's MCP call lands, and the panel's History shows "New vehicle event: TW-0412 is now a candidate". That reads as "detected, not declared", and as real asynchrony rather than staging.
2. Put the reframing line ("The reporter doesn't know which car it was. The car does.") directly under the README title. The current title line is descriptive.

### 5. Presentation: 3 now

**What a judge sees.** Today: no video, no install link, no repository link and no gallery (all `<placeholder>` in `DEVPOST.md:27–29`). The script (`docs/demo/script.md`) is story-first and well sourced: a cold open, the captain's quote, the real 311 wall, a twist at 0:42, one take end to end, Rovo at 2:18, the email arriving at 2:44, and full disclosures in the upload text. The README has both Mermaid diagrams in the right places, with PNG and SVG exports.

**Risks.**
- **Four AI-generated stills** of a driverless car with a roof dome outside a fire station (script "The opening dramatisation"). Judges penalise "obvious AI slop", and a robotaxi with a sensor dome evokes a real company even with no logo. The script's own fallback (open on the real 311 data) is safer.
- **Filming on the dev install** would show DEV lozenges (`golden-p1.png`, "Vehicle report DEV") and `_development` tool names in the MCP client.
- **Other apps' queue pages** (Arrivals, CRA overview, Records Desk) show in AVR2's sidebar on the shared site (`ask-7-answer.png`). A judge will wonder whether they are Yield's.
- **Wrong takes break the film.** The script relies on the take being raised "before midnight San Francisco time", and on the rehearsal being an hour earlier so that no second candidate appears.

**Fixes.**
1. Record on a **production install on a clean site**, with a fresh desk.
2. Open on the real 311 data (or one AI still at most). Keep the captain's quote as a caption.
3. Make 5 gallery images from real frames: the panel's top card, the duties with "Show the rule", the Filings page, the MCP client calling `record-vehicle-event`, and the reply in the reporter's inbox. Show no personal name (the screenshots show "Confirmed by" with the account holder's real name) and no other apps.

## Made-up data, slop, leakage and unbacked claims

- **Synthetic data:** it is labelled well. "Synthetic data" lozenges are on the vehicle card and the filings, Rovo says it unprompted, and the plate is `SYN0412` and the VIN `SYNTHTW…`. There is no invented statistic in README or DEVPOST that I could not trace to DATA.md. Good.
- **Unbacked or stale claims to fix:**
  - `DATA.md:37`: "Real narratives (public domain) are few-shot style examples for drafting the narrative". Nothing in `app/src` does this: `backend/llm.js` has no narratives, and `lib/rows.js:265` builds the narrative from a template. Delete the line or build it.
  - `DEVPOST.md:162`: "In the demo, a stop recorded through MCP is what identifies the car". It is true only through the dev hook; no real MCP client has done it yet (see Tech).
  - `DEVPOST.md:170`: "27 filings due" is a count inflated by repeated test runs on AVR2, and it reads as a polluted desk. Re-run on a clean production desk and quote that.
  - `submission/proof/forge-logs.txt` labels the first five outside-client calls `surface=rovo` and `rovo-chat-or-mcp`, and the proof README re-attributes them by timestamp. It is honest, but a skeptical judge sees relabelling after the fact. Replace it with a clean production run whose labels are right on first write, and drop the explanation.
  - `STATUS.md:27` says "Unit tests: 80"; everything else says 82. `JUDGING-PLAN.md:25–30` checklist is unticked. `JUDGING-PLAN.md:18` promises a "Show evidence" expander that was never built. `SPEC.md:37–38` promises an "Add a vehicle event" setup control and an agent named "Tollwind report desk"; both differ from the build.
  - README step 3 and DEVPOST testing step 3 hard-code "Create filings (3)", "TW-0412", "31 December 2026" and "1 February 2027". Judging runs from 5 Jan to 3 Feb 2027. A sample raised in January falls in Q1 2027, so the DMV date becomes 31 Mar 2027 and the CPUC package changes. Reword to "the due dates for the current quarter", or verify by setting the clock forward in a unit test.
- **UI leaking onto other projects:** fixed and checked in the browser. The panel is absent on SDL-45, SQE-18, PRR-33 and on the filing sub-task (`.dev/ui-pass/panel-scope/`). The Filings queue page, which JSM lists in every service project, shows only "Filings are in the AVR2 desk" elsewhere (`index.js:142`). The trigger runs for every issue on the site but returns after one storage read (`index.js:26–31`). Acceptable.
- **Test plumbing in production:** `src/devhook.js` is committed in `src/` but not in the shipped manifest. Move it out of `src/` (P2).
- **Privacy:** `BRIEF.md` names a local path with the user's account name (DONE.md:68 already flags it). Remove or redact it before the repository is public. Keep `.dev/` screenshots out of the gallery: they show the account's real name.

## Award eligibility and strategy

**Category: Apps for Specialized Industries. Keep it.** The hackathon text names automotive explicitly. The logic (CPUC, DMV and NHTSA rules, fleet telemetry, fire stations) is industry-specific. In Business Teams it would read as "a ticket triage desk" and lose its edge.

**Only one bonus can be won per submission.** Select both if the form allows it, but **lead with Best MCP** and make that write-up the stronger one.

| Bonus | Eligible? | Proof in `submission/proof/` today | What to add (genuine, cheap) |
|---|---|---|---|
| **Best app with Atlassian MCP** (lead) | Yes. `rovo:mcp` with 5 tools, one of them a write that is the product's data intake, plus an open `mcp-skill/SKILL.md` (the prize text invites skill.md files). The strongest MCP story of this kind: the fleet *pushes* into Jira over MCP. | **Partial.** A real outside client (official SDK, OAuth) listed the tools and called 3 read tools, with matching `forge logs` lines. The centrepiece, `record-vehicle-event`, was **never** called from a client. Everything ran on the development install. | (1) Call `record-vehicle-event` from the client on production, show the response's `reportsItMayExplain`, then the panel's History line. Save the JSON and logs. (2) Put the MCP Inspector on screen in the film. (3) Gate the write (registry ids only, role check) and say so in SKILL.md; judges reward a safe write. |
| **Best Agents** (second) | Yes. `rovo:agent` with 2 reusable `rovo:skill`s and 6 `action`s, one a write behind an explicit confirmation. | **Weak.** One read-only call from Rovo chat (`list-due-filings`, `rovo-chat.txt`). No in-issue use and no confirmation flow shown. | Run "Which vehicle was this?", then "Yes, confirm TW-0412", inside a report. Capture the agent asking first, the `confirm-vehicle-match` log line (`rovo-in-jira`) and the panel updating with "Confirmed by …, via Rovo". That loop is the agent proof. |
| **Best Teamwork Graph** | Not targeted. | – | **Skip.** No natural object; a forced connector would be noise. D-level agreement in SPEC §6. |
| **Best Marketplace** | Not eligible without a listing or review ticket. | – | **Skip for this deadline** unless the user wants it. DONE.md:71–75 already documents the trap (a listed app loses its install link, so a copy must be listed) and the public Developer Space requirement. The tiny buyer pool makes a listing low value. |

## "Best imaginable" pass (for the operator's regulatory response lead)

What the 10× version looks like, buildable on Forge in the remaining time, without forced features:
1. **The matcher is proven on real telemetry.** Today it is proven only on synthetic events. Accept a fleet's stop log as a CSV upload on the setup page, with the CPUC Stoppage-Incident template the operator *already* files quarterly. That file holds exactly time, place, duration and resolution, which is what the matcher needs. The operator then gets value from data they already produce, no integration is needed for a pilot, and judges can try it with any rows. This is the single biggest credibility gain, and it reuses `parseFleetEvent`.
2. **The clock you can't miss.** The NHTSA 5-day and DMV 24/72 h duties are hours-scale. Today they are due dates on sub-tasks. Add a scheduled trigger that @mentions the assignee (or, with JSM's alerting, pages on-call) at T−24 h and T−4 h for any required filing not yet submitted. That is the "ahead of time" shift the brief asks for, on a real legal risk.
3. **Outcome back to the city.** When a report closes, post the outcome ("vehicle identified; reported to DMV and CPUC") as a public comment on the 311-relayed request's organisation, so the city sees an answer instead of "Comment Noted". It already exists in "What's next"; it closes the story's loop.
4. **Two-way, visibly.** Show the reverse match in the product: the report says "No vehicle found yet; Yield will check new fleet events for 7 days", and a later event fills it in. This needs no new code: put the existing behaviour in the UI copy and the film.
5. **Don't build:** a city console, Teamwork Graph, Confluence plan pages, or other cities. All of them are off the golden journey.

## Ranked fixes

### P0: must do before submitting
1. **Install production (3.2.x) on a clean site, turn on Sharing, and walk the README judge path by hand.** Paste the install link into the README and DEVPOST. → Tech (stage-1 pass/fail), every bonus.
2. **Fix the event date bug:** `app/src/backend/actions.js:117` and `filings.js:192` should use `localDate(e.start)`, plus a unit test for an evening stop. Redeploy production. → Tech; the proof currently shows it.
3. **Real MCP proof of `record-vehicle-event`** (plus `draft-reporter-reply`) from the outside client against production, followed by the report it matches. **Real Rovo proof of the confirm flow inside a report** (`rovo-in-jira`, the agent asks first, the panel updates). Replace `submission/proof/` with these clean production runs, and drop the relabelled dev logs. → Best MCP, Best Agents, Tech.
4. **A clean demo desk for the film, the gallery and the proof.** Use one golden report, not eight copies. Update the "27 filings" and "8 filings" numbers in DEVPOST.md and the README from that desk. → Design, Presentation, honesty.
5. **Put the answer on the first screen of the panel:** vehicle plus required filings at the top, and the facts compacted, with quotes behind an expander (`app/src/frontend/panel.jsx`). → Design.
6. **Record the film** from `docs/demo/script.md` on the production install, opening on real 311 data rather than four AI stills. Add the reverse-match beat. → Presentation, Innovation.

### P1: should do
7. Make the samples come from a synthetic demo reporter by default (not the app account), and mention "Add demo reporter" in the judge steps so the reply reaches a person. → Design, Impact.
8. Add an **"Add a vehicle event"** form on the setup page (or a CSV upload of stop rows; see Best imaginable 1), so judges can try their own sentence without MCP. → Tech ("not a single hardcoded path").
9. **Harden the auth:** make `callerCanSee` and `searchAsCaller` fail closed (`actions.js:37–55`); `record-vehicle-event` should take registry `fleetId`s only, with a role check. Document both in SKILL.md. → Tech, Best MCP.
10. Reword the judge steps to survive January (no hard-coded "31 December 2026", "1 February 2027" or "(3)"). Check the quarter logic with a unit test dated 15 Jan 2027. → Tech.
11. Shorten the filing titles returned to Rovo, so the chat table renders (`listDueFilingsBody`). → Design, Best Agents.
12. Add one measured matcher robustness number (synthetic stress test, labelled), and one sentence on reach beyond robotaxis. → Impact.

### P2: nice to have
13. Fix the stale or unbacked docs: the `DATA.md:37` few-shot claim, `STATUS.md:27` "80 tests", the unticked JUDGING-PLAN checklist and its "Show evidence" promise, the SPEC agent name and its setup control. → Honesty.
14. Move `app/src/devhook.js` out of `src/` (copy it in at dev-deploy time). → Tech (perception).
15. Put the reframing line under the README title. Note in the README that filings are sub-tasks and suggest a "Reports" queue. → Presentation, Design.
16. Fix the "Record submission" button clipping at the Filings table's right edge. Redact the local path in `BRIEF.md` before the repository goes public. → Design, privacy.
