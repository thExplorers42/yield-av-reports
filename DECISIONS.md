# DECISIONS.md

Each entry: the decision, why, and what would change it. Newest at the bottom.

## D1. The buyer is the fleet operator; outside reporters are free JSM customers (2026-12-21)
- **Decision:** The product is a service desk run by the operator of a driverless fleet (robotaxis first; the same desk fits AV trucks, delivery robots and drones). Fire, police, city staff and residents report through its JSM portal or email without a licence.
- **Why:**
  - JSM's licensing model matches the situation exactly: the operator, who has to respond, pays for agents; the people reporting are customers.
  - Only the operator has the data that identifies a vehicle from a time and a place. A fire captain does not have it; that is the reason one SFFD captain gave for no longer filing forms.
  - The regulatory reporting duties and penalties sit with the operator.
  - Cities see the outcome through JSM organisations (request sharing) at no cost and without changing their 311 systems.
- **Would change if:** the evidence shows cities, not operators, buy incident software for this (being checked in `research/USER-EVIDENCE.md`).

## D2. Lead with the loop, not with clocks (2026-12-21)
- **Decision:** The headline is "report what you saw; the operator's own vehicle data fills in the rest, and the reporter gets an answer." Regulatory deadlines follow from that and are not the headline.
- **Why:** 15 of the 1,393 competing entries mention a clock and several more mention deadlines (DORA, GDPR, OSHA, medical devices). The AV domain has no competitor, and the reversal of who does the identification work is new.

## D3. Fictional operator; real public data stays truthful (2026-12-21)
- **Decision:** The demo operator is fictional. We never present a real company (Waymo, Zoox, Tesla) as running this desk, and we never write replies in their name.
- **Why:** Impersonation and misattribution risk. Real 311 complaints name real operators, so how they appear in the demo must be honest (see D6).

## D4. Portal reports are one sentence; no identifiers required (2026-12-21)
- **Decision:** Request types ask only for a one-line summary ("Tell us what you see and where"). Longer reports come by email. The agent extracts place, time, vehicle hints and injuries, each with the exact quoted words.
- **Why:**
  - It removes the step reporters refuse to do: looking up a plate or vehicle number.
  - It also matches what the platform allows. Request types created by the JSM REST API carry only the Summary field, and request types cannot be edited by REST (PUT returns 405, tested live on AVR2). A one-sentence form therefore installs on any site with no manual step.
- **Would change if:** the UI pass shows people need a separate location box. A Forge portal request-create panel is the fallback.
- **Update (live build):** request types created through the API also get no portal group, and no API adds one, so they are not on the help centre until an admin adds them (BLOCKERS.md item 4). Requests still arrive by email, from agents and from the default request types, and Yield reads any request type on the desk.

## D5. Legal deadlines are exact due dates on filing work items; JSM SLAs are for reporter response (2026-12-21)
- **Decision:** Each regulatory report becomes a sub-task ("filing"). Its due date and time are computed from the rule and the moment the operator was on notice, and the rule text is quoted. JSM SLAs are used for the operator's promise to the reporter (first response).
- **Why:**
  - Some legal deadlines are calendar rules ("by the 15th of the following month") that an SLA duration cannot express.
  - SLA goals cannot be created through any public API (checked), so judges' sites would need manual setup.
  - Filings as work items give each report its own owner, status, attachment (the exported CSV) and audit history.

## D6. How real 311 complaints appear in the demo (2026-12-21, final)
- **Decision:** The "City 311 feed" replays only real 311 complaints whose record names **no operator, "unknown" or "other"** (40 have a location). Each keeps its real case number, filing time, channel, category and location. Locations are shown to the block. Some of these complaints get a nearby synthetic demo-fleet event, labelled as synthetic wherever it appears; the rest show the "no vehicle of ours found" path.
- **Why:**
  - Real complaints are the credibility weapon, and the brief asks for real complaints with synthetic, labelled operator responses.
  - A complaint that names Waymo or Zoox does not belong in a fictional operator's desk; matching it to a fictional car would put words in a real company's mouth. Complaints that name no company are exactly the reporter's problem Yield solves ("which car was it?"), so they are the honest subset.
  - Some 311 addresses are homes, so the block is enough for people to read; the matcher keeps the coordinates.
- **Rejected:** replaying all 1,187 with "Named in 311 record: Waymo" (misattribution risk); no replay at all (loses real data in the product).

## D7. The AI extracts facts; deterministic rules decide duties (2026-12-21)
- **Decision:** The model (Forge LLM) only reads the report and returns facts, each with the reporter's exact words. Code checks each quote is really in the text, and drops any fact whose quote is not. Place, time and vehicle matching, and every regulatory duty and deadline, are computed by plain code from those facts plus the vehicle's own event data. Each duty shows the rule text it comes from and why the other duties do not apply.
- **Why:** A model must not decide legal deadlines. Code can be tested against the rules quoted in `research/REGULATIONS.md`, and a reviewer can see exactly why a duty applies. A rules-based extractor runs when the model is unavailable, so the desk never stops.

## D8. The Austin incident log is a test set only (2026-12-21)
- **Decision:** Austin's public AV incident log (379 free-text reports from police, fire, EMS, city staff and residents) is used only to test the extractor on real wording. It is not shipped, shown or committed.
- **Why:** The item carries a disclaimer, not an open licence. Its real responder language ("E11 was dispatched ...", "5:13pm on 12/14 just west of red river") is the best available test of robustness.

## D9. Yield prepares filings; a person submits them (2026-12-21)
- **Decision:** For each duty, Yield prepares the filled-in row or file (CPUC Stoppage-Incident and Incidents-Complaints rows, DMV Vehicle Immobilization and OL 325 rows) and the deadline. A person reviews it, submits it on the regulator's portal, and records the reference on the filing work item.
- **Why:** No regulator offers a filing API (NHTSA's SGO portal is web-only; the DMV takes CSV uploads). Human submission also keeps a person accountable for every regulatory statement, which the brief requires for consequential changes.

## D10. The demo operator is called Tollwind (2026-12-21)
- **Decision:** The fictional operator is "Tollwind"; vehicle fleet numbers look like `TW-0412`. VINs and plates are visibly synthetic (`SYNTH...`), never valid real-world VINs.
- **Why:** A web search found no company using the name. The first choice, "Fogline", is a real venture firm (fogline.vc), so it was dropped.
- **Would change if:** a company named Tollwind turns up.

## D11. The language model is optional, capped and checked (2026-12-21)
- **Decision:** Fact extraction calls Forge LLMs (`claude-haiku-5-5`, the cheapest active model) once per new report, with a hard cap of 30 calls per hour per installation. If the call fails, is over the cap, or returns quotes that are not in the text, the rules extractor's facts are used and the panel says "Read by rules". Model and rules facts are merged conservatively: a safety fact either reader sees (crash, hospital, fire station blocked, police notice) is kept and marked "Check" when they disagree.
- **Why:** Forge LLM usage is billed to the app's developer with no free allowance (docs: "All token usage is billed"; unpaid apps are capped at $1.00 an hour). One extraction is a few thousand tokens on the cheapest model, so the cost is a fraction of a cent, but a judge's site must never be able to run up a bill, and the desk must work if the model is unavailable.
- **Would change if:** the rules extractor proves good enough on real reports that the model adds nothing; then the model is dropped.

## D12. Demo scenarios are generated relative to "now" (2026-12-21)
- **Decision:** The golden journey, the crash and the police-notice scenarios are created on demand from the setup page: the synthetic fleet event is placed about 50 minutes before the click, and the sample report's words ("this afternoon around 2:10") are written from that time.
- **Why:** A judge may run the demo at any hour. Fixed timestamps would make "this afternoon" wrong or in the future, and the matcher (correctly) would find nothing.

## D13. Census tract and ZIP code come from DataSF boundaries (2026-12-21)
- **Decision:** The CPUC complaint row's mandatory `IncidenceTract` and `IncidenceZip` are filled by point-in-polygon lookups against DataSF's 2020 census tracts (`tmph-tgz9`) and ZIP code areas (`uq3t-6t53`), both PDDL. A ZIP from the reporter's own address (311 records) wins over the polygon.
- **Why:** Leaving mandatory columns blank defeats the point of preparing the row. Measured against the ZIPs printed in 955 real 311 addresses, the polygon ZIP agrees 89% of the time (849/955), with the misses on boundaries, so the cell says where it came from and to check near a boundary.

## D14. A development-only test hook drives the live tests (2026-12-21)
- **Decision:** `scripts/deploy-dev.sh` adds a web trigger (`src/devhook.js`) to a temporary copy of the manifest and deploys it to the development environment only. It answers 404 unless the environment has an encrypted `YIELD_TEST_KEY` and the caller sends it. `scripts/live-test.mjs` uses it to call the real resolver handler, the Rovo action functions and the queue consumer, and checks the results through the REST API.
- **Why:** The build agent has no signed-in browser, and Forge's invoke API needs a context token only a browser session can get. Without the hook, nothing proves the panel's backend works. The live test found six real bugs in its first hour, including one that stopped every function from loading.
- **Limits:** A web trigger has no user, so resolver bodies run as the app user there; the real UI runs them as the person. The production manifest never contains the hook.

## D15. The report panel opens by default (2026-12-21)
- **Decision:** When Yield reads a new report it writes the issue property Jira uses to remember an open app panel (`ari:cloud:ecosystem::extension/{app}/{environment}/static/yield-panel`). If that fails, nothing else does: the panel is one click away as usual.
- **Why:** An agent who has to find the "Vehicle report" button on every request loses the point of the panel. Atlassian documents no API for this; the property is a community workaround, so it fails safely.

## D16. Submission references go in the filing's description (2026-12-21)
- **Decision:** "Mark submitted" puts a green panel at the top of the filing's description ("Submitted to the California DMV on 21 December 2026. Reference: …"), stores the reference in the filing record, and closes the sub-task. It does not comment.
- **Why:** Tested live: the service project's default automation reopens a done work item a second after any comment, even an internal one by an agent. A filing that reopens itself would show as open on the Filings page.

## D17. One candidate line per vehicle (2026-12-21)
- **Decision:** If one vehicle has several events near the report, the panel shows the vehicle once, with its best-fitting event, and notes the others ("TW-0156 also stopped nearby at 14:20"). Ruling that event out brings the next one forward.
- **Why:** The person is deciding which vehicle it was. The same fleet number twice reads like a bug.

## D18. Confirming a vehicle is not an MCP tool (2026-12-21)
- **Decision:** `confirm-vehicle-match` is a Rovo action (the agent asks the person first, the prompt says so) but is not exposed through `rovo:mcp`. MCP clients get read tools, reply drafts and `record-vehicle-event`.
- **Why:** Confirming a vehicle starts legal clocks and filings. An external MCP client may be a script with no person in the loop; the product rule is that a person confirms consequential changes.

## D19. Duties already overdue are flagged, not hidden (2026-12-21)
- **Decision:** If a report reaches the desk after a duty was already due (a 311 record replayed weeks later, a late email), the duty stays on the list, marked late, with the reason: "The report reached us on …, after this was due. File it with a correction and say when the report arrived."
- **Why:** Regulators expect late reports with an explanation rather than none. Hiding them would hide exactly the cases that need attention.

## D20. The reporter's organization sets the reporter's role (2026-12-21)
- **Decision:** Setup creates three customer organizations (San Francisco Fire Department, San Francisco Police Department, City 311 feed). A report from a member of the fire or police organization is read as coming from a first responder, and the panel says where that came from ("Reporter's organization: San Francisco Fire Department"). Otherwise the role comes from the words ("our apparatus").
- **Why:** The role changes the duties (a first responder's report of a blocked station is a CPUC complaint row and an immobilization check). Organization membership is something the desk controls, and it is visible to agents in JSM.

## D21. Every cell of a filing row can be changed, and Yield keeps what it prepared (2026-12-21)
- **Decision:** On the Filings page a person fills the cells only they can answer, and can also change any value Yield prepared (behind a toggle, so the row stays calm). The first change to a cell keeps Yield's prepared value and source; typing that value back, or pressing Restore, returns the cell to it. Columns with fixed answers (the OL 325 "(Yes/No)" columns, the CPUC Y/N columns a person must fill) accept only those words, in the template's spelling ("y" becomes "Yes" or "Y").
- **Why:** The UI pass found two gaps: a note told people to replace a prepared value ("The officer's own words; replace with the form text") that the screen did not let them edit, and a free-text "maybe" could reach a regulator's Yes/No column. People must be able to correct anything, and see what the machine had prepared.
- **Would change if:** regulators publish stricter value lists for more columns; those become choices too.

## D22. Unknown stays unknown in a regulator row; the fleet says what it knows (2026-12-21)
- **Decision:** When the vehicle's record does not say whether a passenger was aboard, whether the ride was completed, or whether the car was on its way to a pickup, the CPUC stoppage row leaves those cells open for a person ("not in the vehicle record") instead of writing N. `record-vehicle-event` lets the fleet say it: `trip` (empty, to-pickup, passenger, passenger-completed, passenger-not-completed, out-of-service) and `response` (when help at the scene was sent and arrived, as an ISO 8601 interval). It replaces `inService` and drops `note`, because Forge allows at most 10 inputs per action.
- **Why:** While scripting the film, an event sent through the MCP tool produced PassengerPresent = N "from the vehicle record", a claim the fleet never made. A regulator row is a legal statement; a wrong N is worse than an open cell. One word for the trip is also easier for a fleet system to send correctly than four booleans that can contradict each other.
- **Would change if:** Forge raised the input limit, or regulators accepted "unknown"; then the row could say so directly.

## D23. Two stops by one vehicle that fit equally: the one nearest the reported moment leads (2026-12-21)
- **Decision:** The matcher shows one line per vehicle. When two of its stops score the same, the stop whose middle is nearest the moment the reporter gave leads, and the other is listed as "also stopped nearby".
- **Why:** A rehearsal of the film recorded the same car twice near Station 7; the earlier stop led although the reporter's "around 8:41" fell inside the later one. The panel's times must match what the reporter said whenever the data allows.

## D24. Production is deployed; sharing it stays a person's decision (2026-12-21)
- **Decision:** The committed manifest (no test hook) is deployed to the production environment (version 2.0.0, its storage indexes active; 3.0.0 since D26; 3.2.0 since the logs name the caller, D27). Nothing is installed or shared: turning on Sharing in the developer console, which creates the judges' install link, is left to a person.
- **Why:** The install link installs the production environment, so it has to exist; deploying shares nothing and can be redeployed at any time. Creating the link publishes the app to anyone who has it, which is the user's call (the brief reserves publishing), and the console needs a signed-in browser.
- **Limits:** The production version has not been installed anywhere: the demo site runs the development installation that every test uses. It is the same code that passed a fresh install in development (59/59) and the full live run (66/66). After any code change, deploy production again.

## D25. Public replies go in as ADF through the platform comment API (2026-12-21)
- **Decision:** "Send reply" posts the person's text with `POST /rest/api/3/issue/{key}/comment` as an Atlassian document, with JSM's `sd.public.comment` property set to public, instead of JSM's request comment API.
- **Why:** The real-browser pass showed the reply's "Your reference is AVR2-1." as a large link card in the help centre and the agent view: JSM's request comment API reads text as wiki markup, which turns a work item key into a smart link. ADF keeps the key as plain text. The reporter still gets the email, and JSM still counts the comment as a public reply (checked live: "reporter can see the reply").

## D26. The Vehicle report panel shows only on the desk's own requests (2026-12-21)
- **Decision:** Setup marks the desk project with a project property (`yield-desk`), and the panel's display condition requires it (`entityPropertyExists`, entity project); filings, which carry a `yield.filing` record, are left out with a `not` condition. Setup sets the mark when it creates the desk, and again when an admin opens Setup if it is missing; moving the desk to a new project takes the mark off the old one. The Filings page cannot have a display condition (JSM queue pages take none), so in any other service project it says where the filings are and links to the desk's page.
- **Why:** In a real browser the panel's "Vehicle report" button showed on every work item of every service project on the site (other apps' projects included), where it could only say "This work item is in another project". A customer's site would have the same clutter.
- **Cost:** two granular scopes, `write:project.property:jira` and `delete:project.property:jira`, the narrowest that set and remove a project property (the classic alternative, `manage:jira-project`, also manages project settings). A scope change makes production a new major version (3.0.0); nothing was installed from production, so nobody had to re-consent.

## D27. The logs say whether Rovo or an MCP client called, from what each one sends (2026-12-21)
- **Decision:** Each action logs `surface` and the names, never the values, of the call's context keys. Rovo sends the agent's `agentId` and the user's `accountId` (and `jira` inside a work item), so its calls are `rovo-chat` or `rovo-in-jira`; an outside MCP client sends only `cloudId`, `moduleKey` and `userAccess`, so its calls are `mcp` (`app/src/lib/caller.js`).
- **Why:** The bonus prizes ask for `forge logs` proof that Rovo and an MCP client called the app. The first MCP calls were logged as `rovo`, a guess; the label then said `rovo-chat-or-mcp` until a Rovo chat call showed what Rovo adds (seen live on 2026-12-21: an MCP call at 07:38 and a Rovo chat call at 07:42 UTC, and the same split in another Forge app's logs on the demo site).
- **Limits:** Atlassian does not document these keys. If Rovo stopped sending `agentId`, its calls would be logged as `mcp`; the key names in each line show what the label was based on.

## D28. Production is the demo site's install, and the desk is AVR, cleared of test runs (2026-12-21)
- **Decision:** The development install on the demo site is replaced by production (3.3.0, then 3.4.0), and its MCP tools are switched on again. Every test-run work item is deleted from AVR (39) and AVR2 (59), after saving their keys and summaries (git-ignored, `.dev/cleanup/`). Production's setup adopted AVR, Yield's own earlier desk (the walk script missed the key field, so the default key went in). AVR is the demo desk again, named "Tollwind vehicle reports". AVR2 is renamed "Tollwind vehicle reports (spare, empty)" and its desk mark removed.
- **Why:** The final review found that all proof came from the development install, and that the desk read like a test log (eight copies of the golden report, 27 filings due). Moving production's desk to AVR2 would have needed a reinstall, which empties its storage and switches MCP off again. AVR is one of the two assigned keys and the README's example key.

## D29. A report the app raises is queued for reading where it is raised (2026-12-21)
- **Problem (found walking the judge steps on production):** samples raised from Yield setup were never read. The trigger's `ignoreSelf` filter drops events caused by the app's own API calls, calls made as the user included (Forge docs, "Detect and filter self-generated events"). The live tests never saw it: their golden step ran the queue consumer through the dev hook.
- **Decision:** One `queueRead` (`app/src/backend/queue.js`) is used by the trigger, by setup's raises (samples and City 311 records), and by the panel when it finds no reading (an event lost or dropped). A 15-minute marker in storage stops a second read, and so a second model call, of the same report.
- **Verified on production 3.4.0:** a request a person raised (REST, AVR-42) was queued by the trigger and read in 10 s. The police notice and two 311 records raised from setup (AVR-43 to AVR-45) were read without a hook.

## D30. Reads for agents fail closed; fleet events need a desk admin and a registry vehicle (2026-12-21)
- **Decision:** Every read an agent or MCP client makes is checked as the caller (`mypermissions`, the issue as the user, JQL as the user). When that check cannot be made, the answer is an error, never a read as the app. `record-vehicle-event` stores nothing unless the caller administers the desk project or Jira (checked as the caller) and the vehicle is in the fleet registry. The refusal names what to fix.
- **Why:** The final review read the earlier fallbacks as a way around the user's permissions. Any consenting user could also write events for any id, and an event can make a vehicle the candidate on reports that start legal clocks. The skill file (`mcp-skill/SKILL.md`) says who may send events.
- **Verified on production:** `record-vehicle-event` for TW-9999 was refused with nothing stored (log: `refused: unknown-vehicle`).

## D31. The shared Forge LLM quota, counted (2026-12-21)
- **Count:** one judge run calls the model at most once per new report. The three samples are three reads. City 311 replays never call it. Confirming, ruling out, undoing, editing a fact and a new fleet event all reuse the stored reading. "Read again" is one more call.
- **Measured on production:** one read used 1,755 input and 181 output tokens (`yield llm read` log line for AVR-42).
- **Cost:** Atlassian's pricing example gives Haiku 4.5 input at 10 credits ($1) per million tokens; the pack does not give the output rate. Even at $5 per million for every token, a read costs under $0.01. The $1-an-hour cap for unpaid apps therefore covers over 100 reads an hour, which is more than 20 full judge runs in the same hour.
- **Safeguards:** each installation stops itself at 30 model calls an hour. When the model is over quota or unavailable, the rules read the report and the panel says "Read by rules".
- **Decision:** No change, and no billing step for a person. Stored sample readings would hide the one moment that shows the model reading the reporter's own words.

## D32. The UI upgrade: one next step, one map, one timeline (2026-12-21)
- **Decision:** The panel shows the next step, a progress tracker and tabs (Vehicle, Filings, Reply, Report, Activity) instead of one long page. Two pictures carry the facts that were text: a street map with the vehicle's stop against the reported time, and a deadline timeline on the filings page. They are drawn in a UI Kit `Frame`; everything else is native UI Kit. Each screen has a short tour, kept per person in Forge storage.
- **Labels:** "Synthetic data" lozenges and notes are gone from the screens and the seeded records. README.md and DATA.md say what is synthetic.
- **Unchanged:** scopes, egress, permissions and data. Production upgraded in place.

## D33. Yield is now Which Car (2026-12-21)
- **Decision:** The new name is on every screen, the Rovo agent, the MCP server, the developer console and the documents. The repository, app ID, project keys and internal keys (`yield.analysis`, `yield-desk`, the `yield*` JQL aliases) stay, because changing them would lose data or need a reinstall. Proof files from before the rename keep the old name.

## D34. One theme for every visual (2026-12-21)
- **Decision:** Diagrams, gallery frames and video cards use the app's own Atlassian tokens and its map's meaning: purple for what was reported, blue for Which Car, green for what a person approved. Values and rules are in `submission/THEME.md`; `scripts/render-visuals.mjs` applies them.

## D35. Fewer things on each screen (2026-12-22)
- **Decision:** One status line and one primary button per screen. Removed: the progress tracker on the panel and setup page, and the four figures and progress bars on the filings page. They repeated what the status line, tabs and due dates already say. The setup page is five tabs. Regulator files are full-width rows, so their long file names fit.
- **Unchanged:** scopes, egress, permissions and data. Production upgraded in place.

## D36. Lead the bonus with MCP (2026-12-22)
- **Decision:** The entry leads with Best app with Atlassian MCP. The fleet's own system writing a vehicle event through Atlassian's MCP server, and a waiting report naming its car, is the app's clearest moment. It comes in the film's first minute. The proof is in `submission/proof/` (mcp-8 to mcp-11).
- **Also added:** the Rovo agent can create the required filings after a yes (`create-required-filings`), with the caller's own Jira permissions checked, and a `work-vehicle-report` skill for the whole report.

## D37. The fleet program leads; Claude Code shows any client works (2026-12-22)
- **Decision:** The film, gallery and write-up lead with the fleet program, because a fleet system pushing check-ins is the real-world story. One line and a transcript show Claude Code doing the same check-in, connected directly to the Atlassian MCP server with its own sign-in.
- **Fixed on the way (3.14.0, 3.15.0):** `record-vehicle-event` refuses an event that ends more than 2 minutes in the future, because Claude first used the wrong day when told "today". Queueing a new report is retried, because Forge's queue refused one during a deploy and that report was never read.
- **Email:** nobody has checked that a reply reaches the reporter's mailbox, so the write-ups say only that a public reply is posted.

## D38. Aerial view and CSV import (2026-12-22)
- **Aerial:** a Streets / Aerial switch on the match map, with public-domain USGS and USDA tiles shipped in the app. No egress, no key, no new scope. Google would have needed a key, billing and egress.
- **Pin:** the photo showed the demo car inside the station's yard. It is now on the street at the driveway (DATA.md), so "18 m" became 73 m. Proof files made before this keep their old numbers.
- **Import:** a real operator can now load their own vehicles and stop log as CSV on the setup page, with a preview. Rows that can't be used are named and left out. Imported rows are not marked synthetic. The film reset removes them.
- **Not built:** a warning before each deadline. It is under What's next.
- **Every seeded car is on a street (3.17.0):** the 311 and background demo stops were scattered up to 30 m in any direction, so AVR-45's car stood among houses. The seed now puts each one on the nearest street, and a test checks all of them. The stored AVR-45 and AVR-46 were corrected to match, including the location cells and CSV files of AVR-47 to AVR-49. Only synthetic positions and the distances that follow from them changed.
- **Film props (22 December):** the post and the tracker now look like real apps, with no real brand. The pictures in the post are AI-generated and the YouTube disclosures say so. The scene is in daylight, to match a report raised in the San Francisco morning.
