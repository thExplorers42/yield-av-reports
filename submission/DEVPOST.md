# Devpost submission text: Which Car

Paste each section into the matching field of the Codegeist 2026 form. Placeholders in angle brackets are filled once they exist: `<install link>`, `<video link>`. The finished pack, with the images to upload, is [SUBMIT-PACK.md](SUBMIT-PACK.md).

The two diagrams are Mermaid, so they render here and on GitHub. Devpost does not render Mermaid: where a diagram block is, put the image named under it instead (drag it into the editor), and add both images to the gallery. The images are in [diagrams/](diagrams/), made from the `.mmd` files beside them with `npx -y @mermaid-js/mermaid-cli`.

---

## Project name

Which Car

## Tagline (under 200 characters)

A fire crew writes one sentence about a driverless car. Which Car finds the car in the fleet's own data, a person confirms, and the regulator filings and a real reply are ready.

## Category

**Apps for Specialized Industries** (automotive: driverless fleets and public safety).

## Bonus prizes

**Best app with Atlassian MCP** is the one to pick: the form takes one choice. The Rovo agent is a working extra. Write-ups below.

## Links

- Video: `<video link>`
- Install link for judges: [Install Which Car (production)](https://developer.atlassian.com/console/install/5fea41b1-4b21-4461-aa39-59edcbe3d0b1?signature=AYABeOBN9KelvCGZNVjJqJ%2FR4iQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFnccKj5JR9uzLHnoynW99H%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7xKaVxm%2FBJECmMwTMcxaF4Vp1LQ9rvBWFE1e7e7%2FdYemz5Q8SiZWOqMhJ%2FO2i5rURDILmLo83f39ayuFsGDHByb4%3D&product=jira)
- Code: https://github.com/thexplorers42/yield-av-reports

---

## About the project

### Inspiration

When a driverless car stops across a fire station's driveway, the crew inside has a call to answer and no time to write down a plate. Afterwards, the company asks them for one. A San Francisco Fire captain put it plainly in a report quoted by the SF Standard (July 2026): "I have stopped completing these forms because I have been told to include information that I do not have."

The city's channel does not answer either. San Francisco's 311 service logged 1,187 complaints about autonomous vehicles between April 2025 and December 2026. Every one of the 1,163 it closed carries the same note, "Comment Noted - This report has been logged and will help the City collect data on incidents involving autonomous vehicles.", a median of 7.8 days after it was filed (DataSF, our own query).

On the other side sits a real job: the fleet operator's regulatory response lead (one operator advertised "Program Manager, Regulatory Response" in November 2026). One outside report can start several legal clocks for them. NHTSA counts any "consumer or customer report" as notice. A police Notice of AV Noncompliance must reach the California DMV within 72 hours, or 24 if marked for priority review. The CPUC and the DMV want a quarterly row for every qualifying stop and complaint.

Here is the odd part: **the reporter doesn't know which car it was, but the car does.** Operators already log every stop like this one (California makes them report stops of two minutes or more in passenger service, with where, how long and how each ended). So we moved the work to the data that already holds the answer, and to the moment the report arrives, when the legal clock starts anyway.

### What it does

Which Car is a Forge app for Jira Service Management.

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'Atlassian Sans, Segoe UI, Helvetica Neue, Arial','fontSize':'16px','background':'#FFFFFF','primaryColor':'#E9F2FE','primaryBorderColor':'#1868DB','primaryTextColor':'#292A2E','lineColor':'#7D818A','textColor':'#292A2E','titleColor':'#292A2E','clusterBkg':'#F8F8F8','clusterBorder':'#DDDEE1','edgeLabelBackground':'#FFFFFF'},'flowchart':{'wrappingWidth':320}}}%%
flowchart TB
  subgraph row1[" "]
    direction LR
    A["Fire captain writes one sentence<br/>on the help center or by email"] --> B["Which Car reads the facts,<br/>each with the captain's words"] --> C["Which Car finds the vehicle<br/>in the fleet's own records"] --> D["Analyst: Confirm vehicle"]
  end
  subgraph row2[" "]
    direction LR
    E["Which Car works out what the report<br/>requires, and by when"] --> F["Analyst: Create filings,<br/>each with the regulator's CSV"] --> G["Analyst: Send reply,<br/>the captain gets it by email"] --> H["Analyst: Record submission<br/>once the regulator has it"]
  end
  row1 --> row2
  style row1 fill:none,stroke:none
  style row2 fill:none,stroke:none
  classDef reported fill:#F8EEFE,stroke:#AF59E1,color:#292A2E
  classDef app fill:#E9F2FE,stroke:#1868DB,color:#292A2E
  classDef person fill:#EFFFD6,stroke:#5B7F24,color:#292A2E
  class A reported
  class B,C,E app
  class D,F,G,H person
```

*Image for Devpost: `diagrams/user-journey.png`. Purple is what the reporter sent, blue is what Which Car does on its own, and green is a step a person approves.*

1. **The reporter writes one sentence.** A fire captain, a police officer, city staff or a resident uses the help center or email. The request type says it outright: "You do not need the plate or the vehicle number."
2. **Which Car reads it in seconds.** A product trigger queues the new request; Forge LLM pulls out the facts (place, time, how long, what was blocked, which unit), each with the reporter's exact words, and code checks every quote against the text. A rules reader fills gaps, or takes over if the model is unavailable. A local geocoder places "Station 7", "19th and Shotwell" or "682 Broadway".
3. **The fleet's own events find the car.** Stops, remote-assistance sessions, collisions and emergency yields near that place and time are ranked, with reasons a person can check: "Stopped 18 m from Fire Station 7, 2300 Folsom St", "It lasted 9 minutes; the report says “for about 8 minutes”", "Afterwards a field technician drove it away". **A person confirms the vehicle** or rules it out; both can be undone.
4. **The duties are worked out from fixed rules, not by the model.** For each regulator (NHTSA, the California DMV, the CPUC), the report panel shows what is required, by when, why, and the rule text it comes from, and says why the others do not apply ("No crash is alleged…").
5. **Filings, in the regulators' own formats.** "Create filings" makes one sub-task per duty, with its due date and a CSV row in the regulator's template: exact column headers, exact file name, every cell labelled with where its value came from ("Vehicle record", "The reporter's words", "Fleet registry"). Anything neither the report nor the vehicle record says is left open for a person, never guessed. A Filings page in the project builds the quarterly files and records the regulator's reference when a person submits them. Which Car never files anything itself.
6. **A real answer.** Which Car drafts a reply from the confirmed facts only ("Our vehicle TW-0412 was stopped at Fire Station 7, 2300 Folsom St today from 20:34 to 20:43. It could not continue on its own, and a field technician drove it away. We are sorry that it held up your crew."). A person edits it and sends it as a normal JSM reply, so the reporter gets it by email.

It also runs the other way: when the fleet records a new vehicle event, Which Car finds the open reports it may explain and adds the vehicle as a candidate.

Everything consequential (confirming a vehicle, creating filings, sending a reply, recording a submission) needs a person, shows what it will do first, and can be undone or corrected.

### How we built it

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'Atlassian Sans, Segoe UI, Helvetica Neue, Arial','fontSize':'16px','background':'#FFFFFF','primaryColor':'#E9F2FE','primaryBorderColor':'#1868DB','primaryTextColor':'#292A2E','lineColor':'#7D818A','textColor':'#292A2E','titleColor':'#292A2E','clusterBkg':'#F8F8F8','clusterBorder':'#DDDEE1','edgeLabelBackground':'#FFFFFF'},'flowchart':{'wrappingWidth':320}}}%%
flowchart LR
  reporter(["Reporter<br/>fire, police, city, public"])
  fleet(["Fleet's own systems<br/>any MCP client"])
  subgraph site["Atlassian site"]
    request["JSM request<br/>help center or email"]
    trigger["Forge trigger<br/>and queue"]
    llm["Forge LLM<br/>facts, each with a quote"]
    rules["Rules in code<br/>place, match, duties, rows"]
    mcp["Atlassian MCP server<br/>5 Which Car tools"]
    store[("Forge storage<br/>fleet events")]
    agent["Rovo agent<br/>Which Car"]
    panel["Which Car panel<br/>on the request"]
    filings["Filings page<br/>sub-tasks with CSVs"]
  end
  analyst(["Analyst<br/>JSM agent"])
  regulator(["NHTSA, DMV and CPUC<br/>their own forms"])
  inbox(["Reporter's email"])
  reporter --> request --> trigger --> llm --> rules --> panel
  fleet -->|record-vehicle-event| mcp --> store --> rules
  agent -->|same actions| rules
  analyst -->|"approves: Confirm vehicle,<br/>Create filings, Send reply"| panel
  analyst -->|Record submission| filings
  panel --> filings
  panel -->|reply by email| inbox
  filings -->|a person files them| regulator
  classDef reported fill:#F8EEFE,stroke:#AF59E1,color:#292A2E
  classDef app fill:#E9F2FE,stroke:#1868DB,color:#292A2E
  classDef person fill:#EFFFD6,stroke:#5B7F24,color:#292A2E
  classDef outside fill:#FFFFFF,stroke:#7D818A,color:#292A2E
  class reporter,request,inbox reported
  class trigger,llm,rules,mcp,store,agent,panel,filings app
  class analyst person
  class fleet,regulator outside
```

*Image for Devpost: `diagrams/architecture.png`. Data comes from the reporter's words, the fleet's own records and the regulators' rules; a person approves at the panel and on the Filings page.*

All on Forge, with state kept on the Jira site itself:

- **Intake:** a `trigger` on work item creation and a queue `consumer` read each new report in the background, within about 20 seconds. The analysis is stored as an issue property, indexed with `jira:entityProperty` so reports and filings can be searched in JQL (`yieldVehicle`, `yieldNextDue`, `yieldRegulator`).
- **Reading:** the Forge `llm` module (Claude Haiku) extracts facts as tool-call arguments; code accepts a fact only if its quote is really in the text. A rules extractor, tested on real public report wording, runs alongside and covers model outages and spend caps.
- **Geocoding without leaving Atlassian:** a San Francisco gazetteer built from DataSF (2,450 street names, 9,001 corners, address ranges, 43 fire stations) ships inside the app. Against the coordinates DataSF publishes for real 311 records it places house-number addresses with a median error of 14 m and corners with a median of 0 m (930 records).
- **Matching:** our own scorer weighs distance, time overlap with the reported window, and what happened (a stop, its duration, how it ended), explains each score in words, and keeps one line per vehicle.
- **Duties:** a deterministic rule engine for NHTSA's Standing General Order, the DMV's autonomous vehicle regulations and the CPUC's quarterly data rules, each rule carrying its quoted source text and link, with tests against that text. Business days, federal holidays and quarter boundaries are computed, not guessed.
- **Regulator rows:** CPUC Stoppage-Incident (29 columns) and Incidents-Complaints (50), DMV Vehicle Immobilizations (11) and the DMV's Notice of AV Noncompliance (38), with the templates' exact headers and file names, quirks included (the CPUC's duplicated `NHTSAReportID4` header and the DMV's "NARRITIVE"). NHTSA's crash reports are filed on its web form, so those filings carry the deadline, the rule and the facts, marked "On NHTSA's web form"; the DMV's copy of a crash report is marked "The NHTSA report, sent to the DMV".
- **UI Kit screens:** the report panel (`jira:issuePanel`, shown only on the desk's own requests), the Filings page (`jiraServiceManagement:queuePage`) and a one-minute setup page (`jira:adminPage`) that creates the service project, its four single-field request types (three for reports, one for City 311 records), three customer organizations and a test fleet.
- **Rovo and MCP:** a `rovo:agent`, two `rovo:skill`s and six `action`s; five of the actions are also exposed through `rovo:mcp`.

Tests: 86 unit tests (geocoder, time windows, reader, matcher, duty rules, regulator rows, fleet events), plus a live end-to-end suite that drives the same resolvers, actions and queue consumer on a real site, including a fresh install on a new project.

### Challenges we ran into

- **Regulations are not written as code.** We read the NHTSA order, the DMV articles and memos, and the CPUC decision and templates, then encoded only what we could quote. Where the text is unclear (which quarter each DMV quarterly date covers), Which Car says "confirm with the DMV" instead of pretending.
- **"Notice" starts the clock.** NHTSA's definition of notice includes unverified customer reports, so intake had to become a compliance step that is fast and leaves an audit trail.
- **Never letting the model decide.** The language model reads; code checks quotes and applies rules. A model outage downgrades the reading, not the duties.
- **Honest rows.** While rehearsing the demo we found an event sent through the MCP tool produced "no passenger aboard" in a regulator row although the fleet never said so. Unknown now stays unknown, and the tool lets the fleet say what it knows.

### Accomplishments that we're proud of

- The reporter's whole job is one sentence, and nobody asks them for a plate.
- Every number a person sees has its source next to it: the reporter's words, the vehicle record, or the rule text.
- Real public data throughout: 311 complaints, city streets and fire stations, regulator templates. The fleet is the only synthetic part, and the README says exactly what it covers.

### What we learned

The best automation here is not a chatbot. It is a change of who does the work, and when: the person at the scene stops doing identification, and the duties are known at intake instead of at quarter end.

### What's next

- Other cities' street data and other states' rules (the engine is per jurisdiction).
- The DMV's crash report as a CSV row, like the other DMV and CPUC files.
- A direct feed from fleet telemetry, so `record-vehicle-event` is called by the fleet's systems as stops end.
- Status updates back to the city: an outcome, not "Comment Noted".

---

## How Which Car meets the technology requirement

Which Car is a Forge app (Node.js 24 runtime, UI Kit) that integrates with **Jira Service Management** (service project, request types, customer organizations, portal and email intake, public replies, queues), **Jira** (product trigger, issue panel, issue properties and JQL entity properties, sub-tasks with due dates and attachments) and **Rovo** (an agent, skills and actions, and an MCP server through `rovo:mcp`). It uses Forge LLM for reading reports and Forge storage entities for vehicle events. Nothing leaves Atlassian: geocoding uses data shipped inside the app, and Forge reports the production version as eligible for the Runs on Atlassian program.

---

## Bonus write-up: Best app with Atlassian MCP

**A driverless car turns itself in.** On production, a fire captain's report had no car behind it: no plate, no fleet number, "no vehicle of ours found nearby". Then the fleet's own system, an MCP client outside Jira, called `record-vehicle-event`: TW-0412 stopped from 15:45 to 15:54 at this spot. Five seconds later the answer named the report, AVR-58, and why: 18 m from Fire Station 7, nine minutes against the captain's "about 8 minutes". The report now reads "best match TW-0412 (strong), not yet confirmed", and a person takes it from there. The same call for a vehicle outside the fleet was refused, with nothing stored. Every call and answer is in the repository under `submission/proof/`.

The MCP tools are on Which Car's main path, not beside it. The whole idea rests on the fleet's own data, and `rovo:mcp` is how that data arrives: the fleet's systems call **`record-vehicle-event`** when a stop, a remote-assistance session, a collision or an emergency yield ends. Which Car stores the event, runs the matcher the other way round, and answers with the open reports the event may explain, each with its evidence. On the demo site, a report that had no vehicle got its candidate from a stop recorded through MCP.

Five tools are exposed: `record-vehicle-event`, `find-reports-near`, `get-report-analysis`, `list-due-filings` and `draft-reporter-reply`. Each checks its input and says what to fix; `record-vehicle-event` names every problem at once ("Check: type, one of …; start, an ISO date-time …") and stores nothing until the input is right. Every read is checked as the caller, and when that check can't be made the tool returns an error rather than reading as the app. `record-vehicle-event` is the one write: it accepts only a caller who administers the desk project (or Jira), checked as that caller, and only vehicles in the fleet registry. Confirming a vehicle is deliberately **not** an MCP tool, because an MCP client may be a script with no person in the loop, and confirmation starts legal clocks (decision D18).

For agents outside Atlassian we ship an open skill, [`mcp-skill/SKILL.md`](../mcp-skill/SKILL.md): when to call each tool, every input with its format, an example call, how to read the answer, and the rules (send only what the vehicle's record says; never claim a match is confirmed).

Judges: an organization admin turns the tools on first (admin.atlassian.com → Apps → Sites → your site → Connected apps → Which Car → View app details → Tools ("Expose tools to MCP-compatible apps") → Enable tools → Enable). Then add `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1` to any MCP client.

We first did that against the production install on the demo site, with an outside client on the official MCP SDK (Atlassian's OAuth consent, then the five tools listed). A fire crew's report, AVR-42, came in first, and the desk answered "no vehicle of ours found nearby". Then the fleet's call to `record-vehicle-event` (TW-0277 stopped at Hayes and Fillmore) returned AVR-42 among the reports it may explain, with four lines of evidence. `get-report-analysis` now gave "best match TW-0277 (strong), not yet confirmed", and `draft-reporter-reply` returned a draft that says it is not sent. An event for a vehicle outside the registry was refused, with nothing stored. The app's own `forge logs` show every call at the same seconds, labelled `surface=mcp`. The outputs are in the repository under `submission/proof/`.

## Bonus write-up: Best Agents

The **Which Car** agent works inside the report and across the desk, using six of the app's seven actions, grouped into three reusable skills:

- **Work a vehicle report** (`get-report-analysis`, `confirm-vehicle-match`, `create-required-filings`, `draft-reporter-reply`): the vehicle, the filings and the reply draft in one chat, with a yes before each write.
- **Triage a vehicle report** (`get-report-analysis`, `confirm-vehicle-match`, `draft-reporter-reply`, `find-reports-near`): which vehicle it was and how sure the match is, with the evidence; what the reporter said, in their words; a draft reply, which it says is not sent.
- **Prepare a regulator filing** (`get-report-analysis`, `create-required-filings`, `list-due-filings`): what a report requires and by when, each rule cited with its link; what is due across reports ("What filings are due in the next 14 days?").

The agent asks before it confirms a vehicle, names the vehicle in the question, and tells the person how to undo it. It never decides a legal duty (the rule engine does, with quoted sources), never says a reply was sent. The actions are ordinary Forge actions, so other agents can invoke them as tools, and five of them are the MCP tools above.

We tried it on the production install, from inside a report whose vehicle had just been found through MCP. "Which vehicle was this report about, and how sure is the match?" got TW-0277 with its evidence (15 m from the place, the reporter's "about 15 minutes ago" and "around 5 minutes", remote assistance afterwards) in 12 seconds. "Yes, that is the one. Please confirm TW-0277" made Rovo show its own review card for the write. Once that was pressed, the agent recorded the confirmation, said it can be undone in the report panel, and listed the two CPUC filings now required. The panel showed the vehicle as confirmed. The app's `forge logs` show both calls, `get-report-analysis` and `confirm-vehicle-match`, labelled `rovo-in-jira` from what Rovo sends (`submission/proof/rovo-in-report.txt`).

---

## Testing instructions (for judges)

**Needs:** a Jira Cloud site with Jira Service Management and Rovo (a Forge demo site from `forge site provision` has both; Cloud developer sites have no Rovo). If Forge LLM is not available on the site, Which Car reads reports with its rules and says so on each report.

1. **Install** with [Install Which Car (production)](https://developer.atlassian.com/console/install/5fea41b1-4b21-4461-aa39-59edcbe3d0b1?signature=AYABeOBN9KelvCGZNVjJqJ%2FR4iQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFnccKj5JR9uzLHnoynW99H%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7xKaVxm%2FBJECmMwTMcxaF4Vp1LQ9rvBWFE1e7e7%2FdYemz5Q8SiZWOqMhJ%2FO2i5rURDILmLo83f39ayuFsGDHByb4%3D&product=jira) (site admin).
2. **Set up (about one minute):** Jira settings (gear) → Apps → **Which Car setup** → Create the desk (pick a free project key, for example `AVR`) → Load the fleet → optionally add a reporter (an `example.com` address works) → Raise a report: **Blocked fire station**.
3. **The main journey (about three minutes):** open the new request. The Which Car panel reads it within about 20 seconds: the facts with the captain's words, **TW-0412** as a strong match with its evidence, and what the report requires. Confirm vehicle → Create filings (one per required filing; three for this sample) → edit and Send reply. Then open **Filings** in the project sidebar: Review row shows every value with its source; download a regulator file.
4. **The Rovo agent:** Rovo chat → **Which Car** → "What filings are due in the next 14 days?" or, from a report, "Which vehicle was this, and how sure is the match?".
5. **The MCP tools:** an admin turns on the app's tools first (admin.atlassian.com → Apps → Sites → your site → Connected apps → Which Car → View app details → Tools ("Expose tools to MCP-compatible apps") → Enable tools → Enable). Then connect any MCP client to `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1` and call `list-due-filings`, or record a stop with `record-vehicle-event` (example arguments in the README).
6. **Optional:** to show the request types on the help center, add them to a portal group (Project settings → Request types). Email and agent-raised requests work without it.

---

## What is real and what is synthetic

- **Real:** San Francisco 311 "Autonomous Vehicle Complaints" (DataSF, PDDL), replayed on the desk exactly as published, with locations shown to the block; DataSF streets, intersections, fire stations, census tracts and ZIP areas; the regulators' rule text and templates; the NHTSA SGO public data that shaped the crash fields.
- **Synthetic:** the operator Tollwind, its fleet and vehicle events, the sample reporters' sentences and the operator's replies. Demo email goes only to addresses the installer owns.

## AI assistance

Built with an AI coding assistant (Claude, by Anthropic) working from a written brief: research, code, tests and documentation. Product decisions are logged with their reasons in DECISIONS.md; every duty rule is quoted from its source; every number comes from a dataset with the script that measured it. Inside the product, Forge LLM only reads facts out of a report, each quote checked by code; it never decides a duty or sends anything. The demo film uses an AI voice, generated music and AI-generated images for its dramatised opening; the upload description lists what is real and what is staged.

## Built with

atlassian-forge, jira-service-management, jira, rovo, rovo-mcp, forge-llm, ui-kit, javascript, node.js, datasf
