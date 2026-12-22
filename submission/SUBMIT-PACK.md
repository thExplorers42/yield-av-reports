# Submit pack: Which Car (robotaxi-reports)

Prepared on 21 December 2026. Nothing is published. Every field below is ready to paste; steps marked **HUMAN** need the user. The long-form text, which this pack shortens, is [DEVPOST.md](DEVPOST.md).

## 1. Name and elevator pitch

**Name:** Which Car

Elevator pitch options:

1. **"No plate? The car turns itself in."** ← pick
2. "A robotaxi blocked Engine 7. Which one?"
3. "Report the robotaxi. Skip the plate."
4. "One sentence in. The right robotaxi out."
5. "Who blocked Station 7? The fleet already knows."
6. "Engine 7 was stuck. The car's own log knows."
7. "Firefighters can't name the car. Its log can."

**Why the pick:** 7 words. It names the thing every reporter is asked for and never has (the plate), then turns it around: the car's own records identify it. It holds back how (the matcher, the filings) for the story. A close second is option 2, which names the stakes (a fire engine) and leaves the question open; the user can choose between the two.

## 2. Category and bonus prizes

**Category:** Apps for Specialized Industries (driverless fleets and public safety).

**Bonus prizes to opt into, lead first:**

1. **Best app with Atlassian MCP** (`rovo:mcp`, 5 tools): the one to pick, since the form takes one choice
2. **Best Agents** (`rovo:agent`, 3 `rovo:skill`s, 7 `action`s): a working extra

Not opted into:
- **Teamwork Graph:** Which Car neither writes to nor reads from the Teamwork Graph.
- **Marketplace:** not submitted for listing. Listing this app would also disable its install link; DONE.md step 7 explains the copy that a listing would need.

### Bonus write-up: Best app with Atlassian MCP

**A driverless car turns itself in.** On production, a fire captain's report had no car behind it: no plate, no fleet number, "no vehicle of ours found nearby". Then the fleet's own system, an MCP client outside Jira, called `record-vehicle-event`: TW-0412 stopped from 15:45 to 15:54 at this spot. Five seconds later the answer named the report, AVR-58, and why: 18 m from Fire Station 7, nine minutes against the captain's "about 8 minutes". The report now reads "best match TW-0412 (strong), not yet confirmed", and a person takes it from there. The same call for a vehicle outside the fleet was refused, with nothing stored. Every call and answer is in [submission/proof/](proof/).

The MCP tools are on Which Car's main path. Matching a report to a car rests on the fleet's own data, and `rovo:mcp` is how that data arrives: the fleet's systems call **`record-vehicle-event`** when a stop, a remote-assistance session, a collision or an emergency yield ends. Which Car stores the event, runs its matcher the other way round, and answers with the open reports the event may explain, each with its evidence.

Five tools: `record-vehicle-event`, `find-reports-near`, `get-report-analysis`, `list-due-filings`, `draft-reporter-reply`. Each read is checked as the caller and returns an error if that check can't be made. The one write accepts only a caller who administers the desk project (or Jira), and only vehicles in the fleet registry. Confirming a vehicle is deliberately not a tool: it starts legal clocks, so a person does it (decision D18). For agents outside Atlassian, an open [`mcp-skill/SKILL.md`](../mcp-skill/SKILL.md) explains each tool, its inputs and how to read the answers.

The outside client was the official MCP SDK, signed in through Atlassian's OAuth. An earlier run worked the same way: report AVR-42 started with no vehicle found. One `record-vehicle-event` call for TW-0277 returned AVR-42 with four lines of evidence, and `get-report-analysis` then showed "best match TW-0277 (strong), not yet confirmed". An event for a vehicle outside the registry was refused, with nothing stored. The app's `forge logs` show each call as `surface=mcp` ([submission/proof/](proof/)).

**Judges: an organization admin must switch on the app's MCP tools first: admin.atlassian.com → Apps → Sites → your site → Connected apps → Which Car → View app details → Tools ("Expose tools to MCP-compatible apps") → Enable tools → Enable. Then add `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1` to any MCP client.**

### Bonus write-up: Best Agents

The **Which Car** agent works inside a report and across the desk. It uses six of the app's seven actions, grouped into three reusable skills:

- **Work a vehicle report** (`get-report-analysis`, `confirm-vehicle-match`, `create-required-filings`, `draft-reporter-reply`): the whole job in one chat. It finds the vehicle, records the confirmation, creates the filings and drafts the reply, and asks before each write.
- **Triage a vehicle report** (`get-report-analysis`, `confirm-vehicle-match`, `draft-reporter-reply`, `find-reports-near`): which vehicle it was and how sure the match is, with the evidence, and a draft reply that it says is not sent.
- **Prepare a regulator filing** (`get-report-analysis`, `create-required-filings`, `list-due-filings`): what a report requires and by when, each rule cited, and what is due across the desk.

The agent asks before each write: it names the vehicle before confirming it, and lists the filings before creating them. A yes to one step is not a yes to the next. Creating filings is safe to repeat (existing ones are skipped) and submits nothing. It never decides a legal duty (the rule engine does, with quoted sources) and never says a reply was sent. The actions are ordinary Forge actions that other agents can call as tools, and five of them are the MCP tools above.

We tried it on production, inside AVR-42. "Which vehicle was this report about, and how sure is the match?" got TW-0277 and its evidence in 12 seconds. "Please confirm TW-0277" brought up Rovo's own review card. Once Confirm was pressed, the agent recorded the match, said it can be undone in the report panel, and listed the two CPUC filings now required. The app's `forge logs` show both actions as `rovo-in-jira` ([submission/proof/rovo-in-report.txt](proof/rovo-in-report.txt)).

## 3. Devpost story (paste into "About the project")

Devpost does not show local images. Upload each image in the gallery first, then replace each `devpost/...` path below with the image's Devpost URL (section 3 of the hackathon-submit skill).

```markdown
## Inspiration

San Francisco 311 closed 1,163 driverless-car complaints, each with "Comment Noted". A fire captain quit the forms: "I have been told to include information that I do not have."

## What it does

![Which Car's user journey. Top row: a fire captain writes one sentence on the help center or by email; Which Car reads the facts, each with the captain's words; Which Car finds the vehicle in the fleet's own records; an analyst confirms the vehicle. Bottom row: Which Car works out what the report requires and by when; the analyst creates the filings, each with the regulator's CSV; sends the reply, which the captain gets by email; and records the submission once the regulator has it.](devpost/diagram-user-flow.png)

Which Car is a Forge app for Jira Service Management. A fire captain writes one sentence, with no plate and no fleet number. Forge LLM reads the facts; code checks each against the captain's words. Which Car searches the fleet's own vehicle events near that place and time and explains its best match. The fleet's own systems send those events in through the Atlassian MCP server, before or after the report, so the car can turn itself in: one call, and five seconds later the captain's report named its vehicle. On the demo site: TW-0412, 17 seconds after the report was raised. A person confirms. Fixed rules, not the model, decide which NHTSA, DMV and CPUC filings are due, and when. Which Car prepares each, in the regulator's CSV template where one exists, and drafts the reply. Every write asks first.

![Gallery 1, "One sentence in. No plate, no fleet number.": two shots of one Jira Service Management request. 1: the fire captain's sentence, "One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this afternoon around 3:50, and Engine 7 couldn't get out on a call." 2: the Which Car panel says: Next, confirm the vehicle, TW-0412 is a strong match.](devpost/gallery-1-one-sentence.png)

![Gallery 2, "The match explains itself.": the Which Car panel. A street map shows TW-0412 at Fire Station 7, the reported place, with TW-0107 and TW-0388 nearby. A timeline shows its stop, 15:45 to 15:54, inside the reported time.](devpost/gallery-2-match-evidence.png)

![Gallery 3, "Nothing happens until a person says so.": three real dialogs from one report. Confirm TW-0412? (stopped 15:45 to 15:54, 9 minutes). Create 3 filings? (DMV vehicle immobilization by 31 December 2026; CPUC stoppage event and CPUC incident and complaint by 1 February 2027). Send this reply? (the reporter gets it by email and on the portal, from you).](devpost/gallery-3-asks-first.png)

![Gallery 4, "Every deadline, in one place.": the Which Car filings page. The top line names the next filing due. A timeline shows the DMV filing due on 31 December and the CPUC filings due on 1 February. The table lists each filing with its regulator, report and vehicle, whether its row is complete, and the buttons Review row and Record submission.](devpost/gallery-4-filings.png)

![Gallery 5, "Ask the desk's agent. It asks before it writes.": three Rovo chat panels inside AVR-42. 1: the Which Car agent explains the strong match for TW-0277 (stopped 15 m from Hayes St and Fillmore St, 03:08 to 03:13, about 5 minutes). 2: after "Please confirm TW-0277", Rovo shows its review card: Confirm vehicle match, AVR-42, TW-0277, with Confirm selected and Cancel. 3: the confirmation is recorded and can be undone, and the CPUC stoppage filing is now required by 1 February 2027.](devpost/gallery-5-rovo-agent.png)

## How we built it

All on Forge: a trigger and queue read each report, Forge LLM extracts quoted facts, and code geocodes, matches vehicles and applies the rules. The UI Kit panel, Rovo agent and `rovo:mcp` call the same actions.

![Which Car's architecture. Inside the Atlassian site: a JSM request (help center or email) goes to a Forge trigger and queue, then Forge LLM (facts, each with a quote), then rules in code (place, match, duties, rows), then the Which Car panel on the request, and the Filings page (sub-tasks with CSVs). The fleet's own systems, or any MCP client, call record-vehicle-event through the Atlassian MCP server (5 Which Car tools) into Forge storage (fleet events), which feeds the rules. The Rovo agent (Which Car) uses the same actions. The analyst approves Confirm vehicle, Create filings and Send reply on the panel, and Record submission on the Filings page. The reply goes to the reporter's email; a person files with NHTSA, the DMV and the CPUC on their own forms.](devpost/diagram-architecture.png)

## Challenges we ran into

- **Regulations are not written as code.** We encoded only rules we could quote. Where the text is unclear (which quarter a DMV date covers), Which Car says "confirm with the DMV".
- **A report is notice.** NHTSA counts unverified customer reports as notice, so intake had to be fast and leave an audit trail.
- **The model never decides.** It reads; code checks its quotes and applies the rules. A model outage weakens the reading, never the duties.
- **Honest rows.** An event sent through MCP once produced "no passenger aboard" although the fleet never said so. Now anything unknown is left open for a person.

## Accomplishments that we're proud of

- The reporter's whole job is one sentence. Nobody asks them for a plate.
- Every value shows its source: the reporter's words, the vehicle record or the rule text.
- The geocoder was measured on 930 real 311 records: a median error of 14 m for addresses and 0 m for intersections. 86 unit tests pass.
- Real public data throughout. The fleet is the only synthetic part, and the README says exactly what it covers.

## What's next

Other cities' streets and other states' rules, and fleet telemetry calling `record-vehicle-event` as each stop ends.

## Links

- Code: https://github.com/thexplorers42/yield-av-reports
- Install link for judges: [Install Which Car (production)](https://developer.atlassian.com/console/install/5fea41b1-4b21-4461-aa39-59edcbe3d0b1?signature=AYABeOBN9KelvCGZNVjJqJ%2FR4iQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFnccKj5JR9uzLHnoynW99H%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7xKaVxm%2FBJECmMwTMcxaF4Vp1LQ9rvBWFE1e7e7%2FdYemz5Q8SiZWOqMhJ%2FO2i5rURDILmLo83f39ayuFsGDHByb4%3D&product=jira)
- MCP server (after an admin switches on the tools): https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1
- Demo video: <video link>

## How Which Car meets the technology requirement

Which Car is a Forge app (Node.js 24 runtime, UI Kit). It integrates with **Jira Service Management** (service project, request types, customer organizations, portal and email intake, public replies, a queue page) and **Jira** (product trigger, issue panel, issue properties indexed for JQL, sub-tasks with due dates and attachments). It also uses **Rovo**: an agent, skills and actions, plus an MCP server through `rovo:mcp`. Reports are read with Forge LLM, and vehicle events live in Forge storage. Nothing leaves Atlassian: geocoding uses data shipped inside the app, and Forge reports the production version as eligible for Runs on Atlassian.

## Testing (for judges)

**Testing needs a site with Rovo:** a Jira Cloud site with Jira Service Management and Rovo. A Forge demo site from `forge site provision` has both; Cloud developer sites have no Rovo. If Forge LLM is not available, Which Car reads reports with its rules and says so.

1. **Install** from [Install Which Car (production)](https://developer.atlassian.com/console/install/5fea41b1-4b21-4461-aa39-59edcbe3d0b1?signature=AYABeOBN9KelvCGZNVjJqJ%2FR4iQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFnccKj5JR9uzLHnoynW99H%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7xKaVxm%2FBJECmMwTMcxaF4Vp1LQ9rvBWFE1e7e7%2FdYemz5Q8SiZWOqMhJ%2FO2i5rURDILmLo83f39ayuFsGDHByb4%3D&product=jira) (site admin).
2. **Set up (about a minute):** Jira settings → Apps → **Which Car setup** → Create the desk (for example key `AVR`) → Load the fleet → optionally add a reporter (an `example.com` address works) → Raise a report: **Blocked fire station**.
3. **The main journey (about three minutes):** open the new request. Within about 20 seconds the panel shows the facts with the captain's words and **TW-0412** as a strong match with its evidence. Then Confirm vehicle → Create filings (three for this sample) → Send reply. Open **Which Car filings** in the project sidebar to review each row and download a regulator file.
4. **Rovo:** Rovo chat → **Which Car** → "What filings are due in the next 14 days?", or from a report, "Which vehicle was this, and how sure is the match?".
5. **MCP:** an admin switches on the app's tools (admin.atlassian.com → Apps → Sites → your site → Connected apps → Which Car → View app details → Tools ("Expose tools to MCP-compatible apps") → Enable tools → Enable). Then connect any MCP client to the server link above and call `list-due-filings`, or record a stop with `record-vehicle-event` (example in the README).

## AI assistance

We built Which Car with an AI coding assistant (Claude, by Anthropic), working from a written brief, for research, code, tests and documentation. Product decisions are logged with their reasons in DECISIONS.md. Every duty rule is quoted from its source, and every number comes from a dataset and the script that measured it. Inside the product, Forge LLM only reads facts out of a report, and code checks each quote. It never decides a duty or sends anything. The demo film, once published, will list its AI voice, generated music and AI-generated images in its description. Development started after the hackathon opened; see the commit history.
```

Word counts, images not counted: Inspiration 29, What it does 101, How we built it 36, What's next 16. These match the skill's lengths. The requirement, testing and AI sections come after the story because the Codegeist rules ask for them and Devpost has no separate fields.

## 4. Built with

`atlassian-forge, forge-ui-kit, react, jira-service-management, jira, rovo, rovo-mcp, forge-llm, claude-haiku, javascript, node.js, python, datasf`

All of these are really used. Forge LLM runs Claude Haiku (the app's logs name the model). UI Kit screens are written in React through `@forge/react`. Python builds the gazetteer and the 311 replay (`scripts/*.py`). DataSF supplies the 311 data, streets and fire stations.

## 5. Judge install link (DONE)

**DONE:** the install link is [Install Which Car (production)](https://developer.atlassian.com/console/install/5fea41b1-4b21-4461-aa39-59edcbe3d0b1?signature=AYABeOBN9KelvCGZNVjJqJ%2FR4iQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFnccKj5JR9uzLHnoynW99H%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7xKaVxm%2FBJECmMwTMcxaF4Vp1LQ9rvBWFE1e7e7%2FdYemz5Q8SiZWOqMhJ%2FO2i5rURDILmLo83f39ayuFsGDHByb4%3D&product=jira), pasted into this pack, DEVPOST.md and the README. How it was made:

1. Open https://developer.atlassian.com/console/myapps/5fea41b1-4b21-4461-aa39-59edcbe3d0b1/manage/distribution (developer console → **Which Car** → Distribution).
2. **Distribution controls → Edit → Sharing** → Save.
3. Copy the installation link. Paste it into the Devpost "install link" field and in place of `<install link>` in this pack, [DEVPOST.md](DEVPOST.md) (Links and Testing step 1) and the README ("From the install link").

The link installs **production 3.13.0**, the version deployed on the demo site. **Warning:** apps submitted for Marketplace listing can't be shared through an installation link, so don't submit this app to Marketplace while judges are using the link (DONE.md step 7).

## 6. Video

**VIDEO: none yet.** No `submission/film/` exists. The user records it from [SHOOT-SCRIPT.md](SHOOT-SCRIPT.md), which has the current title and description; the text below is the older draft. The first script and story brief are in [docs/demo/](../docs/demo/). Videos stay out of the repo until they are published (`.gitignore` blocks video and audio files and `submission/film/`). The rules want the film public on YouTube and under 5 minutes.

Everything below is a **DRAFT** for when the film exists. Check each line against the final cut before uploading.

**TITLE (DRAFT):** `Which Car: which driverless car blocked Engine 7? (Forge app for Jira Service Management)`

**DESCRIPTION (DRAFT)**, from the upload text in `docs/demo/script.md`:

```text
A fire crew can't get out of its own station because a car with nobody in it is stopped across the door. Afterwards they are asked for a plate number they never had time to note. Which Car, a Forge app for Jira Service Management, lets them write one sentence instead. The operator's own vehicle records find the car, a person confirms it, Which Car works out which regulator filings the report requires (each with its rule and date), and the reporter gets a real answer.

Built with Atlassian Forge: a Jira Service Management issue panel, queue page and admin page in UI Kit; a product trigger; Forge LLM; a Rovo agent with skills and actions; and an Atlassian MCP server tool (rovo:mcp) that the fleet uses to report each stop.

Code: https://github.com/thexplorers42/yield-av-reports

What is real and what is not:
- The opening scenes are a dramatisation made with AI-generated images. No real car, station or person is shown, and the incident did not happen at Station 7, which is a real place used by the demo data.
- The quoted captain is a real San Francisco Fire captain, quoted from the SF Standard (10 July 2026). He is not the person in the story, which is a composite.
- The 311 numbers and the "Comment Noted" note are real: DataSF "311 Cases", Autonomous Vehicle Complaints, 10 April 2025 to 19 December 2026 (PDDL). The fire station locations are DataSF City Facilities, and the regulator rules are quoted from the CPUC, the California DMV and NHTSA.
- The operator, its fleet, vehicle TW-0412 and its stop, the captain's sentence and the reply are synthetic.
- The narration is an AI voice; the music is generated.
- Typing and waiting are sped up, and the film joins takes of one continuous run.

Credits
- Narration: AI voice (<tool>)
- Music: generated (<tool>)
- Opening images: AI-generated (<tool>)
- Data: San Francisco 311 and DataSF (PDDL 1.0); quote: SF Standard, 10 July 2026
- Built with Atlassian Forge, Jira Service Management and Rovo
```

**CREDITS (DRAFT):** the "Credits" block above. Fill in each `<tool>` with the tool really used, and drop any line the final film doesn't need.

**YouTube thumbnail:** [devpost/v2/thumb-youtube.png](devpost/v2/thumb-youtube.png) (56 KB, under the 2 MB limit).

## 7. Repo readiness (public `github.com/thexplorers42/yield-av-reports`)

**Proposed repo name:** `thexplorers42/yield-av-reports`. It matches the package name (`app/package.json`) and the app's name in Atlassian admin ("Which Car"), and it was not taken in the org on 21 December 2026.

**PUSH-READY: yes.** `main` was rewritten locally with `git-filter-repo --refs main --replace-text` and checked afterwards. It still has 25 commits, the same authors, dates and messages, and the same final tree. The shared secret scan, the OCR scan of all 12 image blobs and the email check now come back clean, apart from the 6 role mailboxes that were kept on purpose. What was found and done:

| Check | Result |
|---|---|
| Secrets (values of the env files, tokens, Forge account email), all history | None in any file or commit message. |
| Sensitive files (`.env`, keys, `.dev/` screenshots and logs) | Never committed. `.gitignore` covers `.env`, `*.env`, `.dev/`, `data/raw/` and logs. |
| Real people's emails in files | 17 third-party addresses, all in `research/` notes (regulator pages, operator guides for first responders, job ads). The 6 that are clear role mailboxes (careers, AV programme and the like) are kept. The other 11 were replaced with `[email removed]` in every commit. |
| Absolute paths with the Mac user name | In 5 files across history (`BRIEF.md`, three scripts, a UI-preview tool); every one replaced with a relative `../../` in every commit. |
| Commit identities | Left as they were, by instruction. Author and committer fields use the user's git email (8 of the 50 fields, counting this pack's commit), `build@localhost` (40) and `noreply@anthropic.com` (2). The email becomes public with the push. The repo pushed earlier to the org has the same identity. |
| Large files and film | Nothing over 5 MB. No video or audio file in any commit. `.gitignore` now blocks `*.mp4 *.mov *.webm *.mkv *.m4v *.wav *.mp3 *.m4a *.aac` and `submission/film/`. |
| Images in the repo, OCR-checked | Diagrams and the 9 images in `submission/devpost/`: no names, emails or site address. |
| Setup from scratch | README "Try it": clone URL, `npm install`, `forge register`, `forge deploy`, `forge install`, then the setup page. `.env.example` lists the three values the dev scripts read. Added an MIT `LICENSE`. |
| Tests | `cd app && npm test`: 86 of 86 pass (after the rewrite too). README and DEVPOST.md said 82; both are fixed. |

**Kept locally, never to be pushed:** the branch `backup/pre-public` (the history before the rewrite, with the emails and paths) and Git's `refs/t3/*` checkpoint refs (old snapshots). Push `main` only.

**Push commands (coordinator):**

```sh
cd apps/robotaxi-reports
gh repo create thexplorers42/yield-av-reports --public --source . --remote origin
git push -u origin main
```

Never `--all` or `--mirror`. After the push, `gh repo view thexplorers42/yield-av-reports --json owner -q .owner.login` should print the org.

## 8. Images (`submission/devpost/`)

All screenshots are real: production Which Car (3.13.0 for galleries 1 to 4; gallery 5 was taken on 3.4.0, before the rename) on the Codegeist demo site, 21 and 22 December 2026, from the walk and Rovo captures in the git-ignored `.dev/`. The crops leave out the top bar, the sidebar and the line naming the site admin, and no image shows an account name, email or the site address (OCR-checked). The captions and frames are the only added parts. Each image was checked full size and at 320 px wide.

| File | Size | Shows | Gallery caption |
|---|---|---|---|
| [v2/thumb-devpost.png](devpost/v2/thumb-devpost.png) | 1500×1000, 68 KB | "Which Car. No plate? Find the robotaxi." with a drawn car | Which Car: No plate? Find the robotaxi. |
| [v2/thumb-youtube.png](devpost/v2/thumb-youtube.png) | 1280×720, 56 KB | The same design for YouTube | (YouTube, later) |
| [gallery-1-one-sentence.png](devpost/gallery-1-one-sentence.png) | 1400×1175, 241 KB | A captain's sentence and the panel naming TW-0412 | One sentence in. No plate, no fleet number. |
| [gallery-2-match-evidence.png](devpost/gallery-2-match-evidence.png) | 1400×1638, 329 KB | The map and timeline that single out TW-0412 | The match explains itself. |
| [gallery-3-asks-first.png](devpost/gallery-3-asks-first.png) | 1400×1455, 244 KB | The three confirmation dialogs from one report | Nothing happens until a person says so. |
| [gallery-4-filings.png](devpost/gallery-4-filings.png) | 1400×907, 188 KB | The filings page: the next deadline, the timeline and the open filings | Every deadline, in one place. |
| [gallery-5-rovo-agent.png](devpost/gallery-5-rovo-agent.png) | 1400×790, 255 KB | Rovo in AVR-42: answer, review card, confirmation | Ask the desk's agent. It asks before it writes. |
| [diagram-user-flow.png](devpost/diagram-user-flow.png) | 1400×428, 44 KB | The user journey (from `submission/diagrams/user-journey.mmd`) | The journey: the report in purple, Which Car in blue, a person's approval in green. |
| [diagram-architecture.png](devpost/diagram-architecture.png) | 1400×1808, 150 KB | The README's architecture diagram, laid out top to bottom so it reads at Devpost's width | How it works: everything inside the Atlassian site. |

Suggested gallery order: thumbnail, gallery 1 to 5, then the two diagrams.

## 9. Final checklist

Done (local, nothing published):
- [x] Pitch options and pick, category, the two bonus write-ups (with the MCP switch-on line), the Devpost story, testing note, Forge requirement, AI disclosure, built-with tags.
- [x] 9 images in `submission/devpost/`, each under 5 MB (YouTube's under 2 MB), viewed at 320 px and OCR-checked.
- [x] Repo push-ready: LICENSE, `.env.example`, media ignores, README clone URL and test count, BRIEF.md path; emails and local paths rewritten out of all history on `main`; `backup/pre-public` kept.
- [x] `npm test`: 86 of 86 pass.

Needs the coordinator or the user:
- [ ] **Coordinator:** create the repo and push `main` only (section 7).
- [x] **DONE:** make the install link (section 5) and paste it in the three places.
- [ ] **HUMAN:** fill in the Devpost form from sections 1 to 4. Upload the thumbnail and gallery images, swap the story's image paths for their Devpost URLs, opt into the two bonuses, choose the category, then Submit and check it shows as Submitted once.
- [ ] **HUMAN, later:** record the film, upload it to YouTube as public, then add its link to Devpost, the README and DEVPOST.md, along with the description and credits from section 6.
- [ ] Optional, HUMAN: put the request types on the help centre (BLOCKERS.md 4). Only the film's help-centre shot needs it.
- [ ] Optional: a Marketplace listing (not recommended before judging; DONE.md step 7).

## Number sources

| Claim | Value | Source |
|---|---|---|
| SF 311 driverless-car complaints | 1,187, filed 10 Apr 2025 to 19 Dec 2026 | [DATA.md](../DATA.md) line 12 |
| Closed, all with "Comment Noted" | 1,163 | DATA.md lines 16–17 |
| Median time to close | 7.8 days (186.8 h) | DATA.md line 18 |
| Fire captain's quote | "I have stopped completing these forms because I have been told to include information that I do not have." | README "Why"; SF Standard, July 2026 (DEVPOST.md Inspiration) |
| Vehicle named after the report was raised | 17 s, AVR-46, TW-0412 | [DONE.md](../DONE.md) line 15 (the walk on production) |
| Events checked | 12 within 300 m and 30 minutes | DONE.md; the panel's text on AVR-41 before the UI upgrade |
| The stop in the Confirm dialog | 15:45–15:54, 9 min | Gallery 3 (AVR-61, a walk report since deleted) |
| Filings and due dates | 3 (AVR-47 to AVR-49): DMV by 31 Dec 2026; two CPUC by 1 Feb 2027 | DONE.md line 15; gallery 3 shows the same three for AVR-61 |
| Regulator file names | AVD000.VIR.Q4.2026.csv and the two PSG0000000_202612_… files | The filings page, *Regulator files* tab |
| Rovo answer time | 12 s (sent 11:33:24Z, answered 11:33:36Z) | [proof/rovo-in-report.txt](proof/rovo-in-report.txt) |
| Rovo after confirming | Two CPUC filings, by 1 Feb 2027 | proof/rovo-in-report.txt (turn 2); gallery 5 |
| MCP tools | 5, listed at 11:24:42Z | [proof/mcp-tools-list.json](proof/mcp-tools-list.json), [proof/mcp-call-times.txt](proof/mcp-call-times.txt) |
| MCP run | AVR-42 had no vehicle → TW-0277 recorded, AVR-42 returned with 4 evidence lines → "best match TW-0277 (strong), not yet confirmed"; unknown vehicle refused | proof/mcp-1 … mcp-5 JSON, [proof/forge-logs-mcp.txt](proof/forge-logs-mcp.txt) |
| Agent pieces | 1 agent, 3 skills, 7 actions, 5 MCP tools | [app/manifest.yml](../app/manifest.yml) |
| Unit tests | 86 pass | `cd app && npm test`, run 21 Dec 2026 |
| Geocoder accuracy | 531 addresses, median 14 m; 399 intersections, median 0 m (930 records) | DATA.md lines 56–57 |
| Gazetteer | 2,450 street names, 9,001 corner pairs | DATA.md line 53 |
| Fire stations in the gazetteer | 43 | `app/src/data/sf-gazetteer.js` (counted) |
| Regulator template columns | CPUC Stoppage-Incident 29, Incidents-Complaints 50; DMV Immobilizations 11, OL 325 38 | `app/src/lib/rows.js` (TEMPLATES) |
| Demo fleet | 24 vehicles, 63 events | DONE.md line 13 |
| Decisions logged | 31 | [DECISIONS.md](../DECISIONS.md) (D1–D31) |
| Production version | 3.13.0 | STATUS.md |
