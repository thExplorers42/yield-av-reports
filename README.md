# Which Car: outside reports about driverless vehicles, answered

**No plate, and the robotaxi still gets caught.**

**A Forge app for Jira Service Management.** A fire captain writes one sentence: "One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this afternoon around 2:10, and Engine 7 couldn't get out on a call." Which Car reads it, finds the vehicle in the operator's own data, works out which regulators must hear about it and by when, prepares those filings with the regulators' own column headers, and drafts a reply the captain will actually get. A person confirms each consequential step.

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'Atlassian Sans, Segoe UI, Helvetica Neue, Arial','fontSize':'16px','background':'#FFFFFF','primaryColor':'#E9F2FE','primaryBorderColor':'#1868DB','primaryTextColor':'#292A2E','lineColor':'#7D818A','textColor':'#292A2E','titleColor':'#292A2E','clusterBkg':'#F8F8F8','clusterBorder':'#DDDEE1','edgeLabelBackground':'#FFFFFF'},'flowchart':{'wrappingWidth':320}}}%%
flowchart TB
  subgraph row1[" "]
    direction LR
    A["Fire captain writes one sentence<br/>on the help center or by email"] --> B["Which Car reads the facts,<br/>each with the captain's words"] --> C["Which Car finds the vehicle<br/>in the fleet's own records"] --> D["Analyst: Confirm vehicle"]
  end
  subgraph row2[" "]
    direction LR
    E["Which Car works out what the report<br/>requires, and by when"] --> F["Analyst: Create filings,<br/>each with the regulator's CSV"] --> G["Analyst: Send reply,<br/>a real answer for the captain"] --> H["Analyst: Record submission<br/>once the regulator has it"]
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

Purple is what the reporter sent, blue is what Which Car does on its own, and green is a step a person approves. Which Car sends nothing to the reporter or a regulator until a person says so.

- **Category:** Apps for Specialized Industries.
- **Bonus prize:** Best app with Atlassian MCP. The fleet's own systems send vehicle events in through `rovo:mcp`, and Which Car matches them to open reports ([details](#bonus-best-app-with-atlassian-mcp)). It also has a Rovo agent with seven actions and three skills.
- **Demo video:** (YouTube link added when it is published). Shoot script: [submission/SHOOT-SCRIPT.md](submission/SHOOT-SCRIPT.md).
- **Usage, end to end:** [USAGE-E2E.md](USAGE-E2E.md) covers install, setup, every screen and button, the Rovo agent, the MCP tools, what runs on its own, resetting the demo data, limits and troubleshooting. Each step was checked on the production install.

![The Which Car panel: an aerial photo and a timeline show that TW-0412 stopped on 19th Street beside Fire Station 7 inside the reported time](submission/devpost/gallery-2-match-evidence.png)

## Why

Outside reports about driverless vehicles go nowhere today.

- San Francisco 311 received 1,187 complaints about autonomous vehicles between 10 April 2025 and 19 December 2026. Every one of the 1,163 closed complaints carries the same note, "Comment Noted - This report has been logged and will help the City collect data on incidents involving autonomous vehicles.", closed a median 7.8 days after filing (DataSF, PDDL 1.0; see [DATA.md](DATA.md)).
- A San Francisco fire captain: "I have stopped completing these forms because I have been told to include information that I do not have." Operators ask for the plate or the fleet number. Firefighters at a blocked station rarely have either.
- Meanwhile one outside report can start several legal clocks for the operator. NHTSA's Standing General Order counts any "consumer or customer report" as notice; a police Notice of AV Noncompliance (DMV form OL 325) must reach the DMV within 72 hours, or 24 if marked for priority review; CPUC and DMV want quarterly rows for stops and complaints. Sources are quoted in [research/REGULATIONS.md](research/REGULATIONS.md).

**The idea is to move the work.** The reporter should not have to identify the car; the operator already logs where each of its vehicles stopped, for how long and who moved it. And the duties should be worked out when the report arrives, because that is when the clock starts, not at the end of the quarter. Who it is for, with evidence: [USER.md](USER.md).

## What it does

| Step | Who | What happens |
|---|---|---|
| Report | Fire, police, city staff, residents (JSM customers) | One sentence through the portal or by email. No plate, no fleet number. A City 311 record can be relayed as is. |
| Read | Which Car, automatically | Forge LLM extracts the facts, each with the reporter's exact words; code checks every quote against the text and a rules reader fills gaps or takes over if the model is unavailable. A local geocoder places the corner, address or fire station. |
| Match | Which Car, then a person | The vehicle events near that place and time are ranked, with reasons in words ("Stopped 73 m from Fire Station 7, 2300 Folsom St"; "It lasted 9 minutes; the report says “for about 8 minutes”"). A person confirms the vehicle or rules it out; both can be undone. |
| Duties | Which Car (deterministic rules), then a person | Each duty shows its rule text, its deadline and why it applies; duties that do not apply say why not. The model never decides a duty. |
| Filings | A person, prepared by Which Car | Each filing becomes a sub-task with its due date and a CSV in the regulator's template: exact headers, exact file name, every cell marked with where its value came from, and the cells only a person can answer left open. The Filings page builds the quarterly files and records the regulator's reference when a person submits. Which Car never files anything itself. |
| Reply | A person, drafted by Which Car | A reply in plain words that says what was found and what happens next, with the basis for each sentence. A person edits and sends it as a JSM reply. |

The same matching runs the other way: when the fleet's systems record a new vehicle event (MCP tool `record-vehicle-event`), Which Car re-checks the open reports it may explain.

## Try it (judges)

Needs a Jira Cloud site with Jira Service Management. The Rovo agent needs Rovo on the site. If Forge LLM is not available on the site, Which Car reads reports with its rules and says so on each report.

### 1. Install

**From the install link** ([Install Which Car (production)](https://developer.atlassian.com/console/install/5fea41b1-4b21-4461-aa39-59edcbe3d0b1?signature=AYABeOBN9KelvCGZNVjJqJ%2FR4iQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFnccKj5JR9uzLHnoynW99H%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7xKaVxm%2FBJECmMwTMcxaF4Vp1LQ9rvBWFE1e7e7%2FdYemz5Q8SiZWOqMhJ%2FO2i5rURDILmLo83f39ayuFsGDHByb4%3D&product=jira)), or **from source**:

```sh
git clone https://github.com/thexplorers42/yield-av-reports && cd yield-av-reports/app
npm install
forge register          # gives the app your own id
uv run ../scripts/build_aerial.py   # aerial photo tiles, about 34 MB; without them the map shows streets only
forge deploy -e production
forge install -e production --product jira --site <your-site>.atlassian.net
```

### 2. Set up (about one minute)

In Jira, open **Settings (gear) > Apps > Which Car setup**:
1. **Create the desk.** Pick a project key (for example `AVR`). Which Car creates a JSM service project with four single-field request types (three for reports, one for City 311 records) and three customer organizations (fire department, police, City 311).
2. **Load the fleet** (Fleet tab). 24 synthetic vehicles of a fictional operator, Tollwind, and a day of their events. Or paste your own vehicles and stop log as CSV under **Import your own fleet**: preview, then import.
3. **Raise a report** (Raise a report tab). "Blocked fire station" is the main journey. "Crash with a cyclist" and "Police notice (OL 325)" show the other rules. The City 311 tab raises real City 311 complaints.

Optional: in Project settings > Request types, use each row's ••• menu > Portal group > Edit to add the four Which Car request types to a portal group to show them on the help center (no API can do this). Requests by email or from agents work without it.

### 3. The main journey (about three minutes)

1. Open the request the sample created. The **Which Car** panel reads it within about 20 seconds (17 s on the production walk): the facts with the captain's words, **TW-0412** as a strong match with the evidence, and what the report requires.
2. **Confirm vehicle.** The duties update from the vehicle's record: a DMV immobilization row, a CPUC stoppage row and a CPUC complaint row.
3. **Create filings.** One sub-task per required filing (three for this sample), each with its due date and its CSV attached.
4. Edit the drafted reply if you like, then **Send reply**. The reporter gets it as a normal JSM reply.
5. Open **Filings** in the project's sidebar. **Review row** shows every column with its source; fill the open cells, download the quarterly file, and **Record submission** with any reference.
6. Undo is everywhere: **Not this vehicle** and **Undo confirmation** on the vehicle, **Restore** on a vehicle ruled out, **Change to no** and **Undo change** on a fact, **Restore** on an edited cell of a filing row.

### 4. The Rovo agent

Open Rovo chat and choose **Which Car**, or open it from a report. Try: "Which vehicle was this, and how sure is the match?", "What does this report require, and by when?", "Draft a reply to the reporter", "What filings are due in the next 14 days?". The agent asks before confirming a vehicle.

Tried on the production install, from inside a report that had a strong but unconfirmed match: "Which vehicle was this report about, and how sure is the match?" got the vehicle and its evidence in 12 s. "Yes, that is the one. Please confirm TW-0277" made Rovo show its own review card for the write. Once that was pressed, the agent recorded the confirmation, said it can be undone in the panel, and listed the filings now required. Both calls are in the app's `forge logs` as `rovo-in-jira` ([submission/proof/rovo-in-report.txt](submission/proof/rovo-in-report.txt)).

### 5. The MCP tools

External MCP access is off until an admin turns it on:
1. In [Atlassian Administration](https://admin.atlassian.com/): **Apps > Sites > your site > Connected apps**, select **Which Car**, open its app details and turn on its tools ([Atlassian's guide](https://support.atlassian.com/organization-administration/docs/configure-tools-for-an-external-mcp-server/)).
2. In any MCP client (for example the MCP Inspector), add the remote server `https://mcp.atlassian.com/forge/<appId>`. With the install link, `<appId>` is `5fea41b1-4b21-4461-aa39-59edcbe3d0b1`; from source, it is the UUID in `app.id` of `app/manifest.yml` after `forge register`. The client opens Atlassian's OAuth consent; pick the site.
3. Tools: `record-vehicle-event`, `find-reports-near`, `get-report-analysis`, `list-due-filings`, `draft-reporter-reply`. Confirming a vehicle is deliberately not an MCP tool (a person does that). On a development installation the names end in `_development`.

Tried against the production install on the demo site, from an outside client (official MCP SDK, Atlassian's OAuth consent). A report came in first and found no vehicle. Then `record-vehicle-event` for TW-0277 returned that report among those it may explain, with its evidence. `get-report-analysis` showed the new strong match, `draft-reporter-reply` returned a draft, and an event for a vehicle outside the registry was refused. [submission/proof/](submission/proof/) has each call's output and the same calls in the app's `forge logs` (`surface=mcp`).

For agents outside Atlassian, [mcp-skill/SKILL.md](mcp-skill/SKILL.md) tells a fleet's own tooling how to send vehicle events and ask the desk questions with only these tools. [app/skills/](app/skills/) has the three skills the Rovo agent uses: triage a vehicle report, and prepare a regulator filing.

Recording a vehicle event needs an account that administers the desk project, or a Jira admin, and a vehicle in the fleet registry; anything else is refused with nothing stored. Try `record-vehicle-event` with a stop near Fire Station 7 (`node scripts/film-prep.mjs` prints ready-made arguments for one that started 20 minutes ago), then raise the sentence it prints on the help center: the report finds that stop on its own.

## Bonus: Best app with Atlassian MCP

The fleet's systems write to Which Car over MCP. That write is how the car's own records reach the desk:

1. A report arrives and no fleet vehicle fits it.
2. The fleet's system calls `record-vehicle-event`: this vehicle, this place, these times.
3. Which Car answers with the open reports the event may explain, with the evidence, and each report now lists the vehicle for a person to confirm.

Run on production from an outside MCP client: the fire captain's report AVR-58 went from "no vehicle of ours found nearby" to a strong match for TW-0412, five seconds after the event was sent.

Works from any MCP client: here is Claude Code doing the same check-in. [Transcript](submission/proof/mcp-13-claude-code.md)

![One report before and after the fleet's call: no car fits it, then TW-0412 is a strong match](submission/devpost/gallery-0-mcp.png)

A car outside the fleet was refused, with nothing stored. The calls and answers are in [submission/proof/](submission/proof/). Only a desk or Jira admin can send events. Four read tools let outside agents ask about reports, filings and replies; [mcp-skill/SKILL.md](mcp-skill/SKILL.md) teaches them how.

### Also: the Rovo agent

The **Which Car** agent works a whole report in one chat ([a full run on production](submission/proof/rovo-whole-report.txt)):

| Step | Action | Who decides |
|---|---|---|
| Find the vehicle, with evidence | `get-report-analysis` | Rules in code, not the model |
| Record the match | `confirm-vehicle-match` | A person, on Rovo's review card |
| Create the filings, with due dates and prepared rows | `create-required-filings` | A person, on Rovo's review card |
| Draft the reply | `draft-reporter-reply` | A person edits and sends it |

The seven actions and three skills are separate Forge modules, so other agents on the site can use them too. Each action checks what the caller can see in Jira.

## How it works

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
  inbox(["Reporter<br/>gets a real answer"])
  reporter --> request --> trigger --> llm --> rules --> panel
  fleet -->|record-vehicle-event| mcp --> store --> rules
  agent -->|same actions| rules
  analyst -->|"approves: Confirm vehicle,<br/>Create filings, Send reply"| panel
  analyst -->|Record submission| filings
  panel --> filings
  panel -->|public reply| inbox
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

Data comes in from three places: the reporter's words (a JSM request), the fleet's own records (Forge storage, written through the MCP tool `record-vehicle-event` or loaded by the setup page) and the regulators' rules (code with tests). A person approves at two places: the Which Car panel (Confirm vehicle, Create filings, Send reply) and the Filings page (Record submission). The Rovo agent and the MCP tools call the same actions as the panel.

| Piece | Forge module | Code |
|---|---|---|
| New report trigger | `trigger` (work item created) and a queue `consumer` | [src/index.js](app/src/index.js) (`onIssueCreated`, `onReportQueued`), [src/backend/reports.js](app/src/backend/reports.js) |
| Fact reading | `llm` (Forge LLM, Claude Haiku) plus a rules reader | [src/backend/llm.js](app/src/backend/llm.js), [src/lib/extract.js](app/src/lib/extract.js), [src/lib/analyze.js](app/src/lib/analyze.js) |
| Geocoder (San Francisco) | none: local data, no external calls | [src/lib/geo.js](app/src/lib/geo.js), [src/lib/areas.js](app/src/lib/areas.js) |
| Vehicle matcher | | [src/lib/match.js](app/src/lib/match.js) |
| Duty rules (NHTSA, DMV, CPUC) | | [src/lib/duties.js](app/src/lib/duties.js) |
| Regulator rows and files | | [src/lib/rows.js](app/src/lib/rows.js) |
| Report panel | `jira:issuePanel` (UI Kit), shown only on the desk's requests (a project property set by setup, D26) | [src/frontend/panel.jsx](app/src/frontend/panel.jsx) |
| Filings page | `jiraServiceManagement:queuePage` (UI Kit) | [src/frontend/filings.jsx](app/src/frontend/filings.jsx), [src/backend/filings.js](app/src/backend/filings.js) |
| Setup page | `jira:adminPage` (UI Kit) | [src/frontend/setup.jsx](app/src/frontend/setup.jsx), [src/backend/setup.js](app/src/backend/setup.js) |
| Agent | `rovo:agent`, `rovo:skill` (3), `action` (7) | [prompts/](app/prompts/), [skills/](app/skills/), [src/backend/actions.js](app/src/backend/actions.js) |
| MCP server | `rovo:mcp` (5 tools) | same actions |
| Search | `jira:entityProperty` (report and filing fields in JQL) | [manifest.yml](app/manifest.yml) |

State lives on Jira itself: the analysis is an issue property on the report, each filing is a sub-task with its row in a property and its CSV as an attachment, and replies are JSM comments. Nothing about a report is kept outside the site, and the app makes no calls outside Atlassian: Forge reports it as eligible for the Runs on Atlassian program.

### Decisions worth knowing

All of them are in [DECISIONS.md](DECISIONS.md). The ones that shape the product:
- **The model reads; rules decide** (D7). The language model only extracts facts with quotes. Which regulator must hear about what, and by when, is ordinary code with tests against the quoted rule text.
- **Which Car prepares; people submit** (D9). No regulator offers a filing API, and a person should sign off anyway.
- **Legal deadlines are due dates on filings, not SLAs** (D5). Some are calendar rules ("by the 15th of the next month") that an SLA cannot express. JSM SLAs stay for the promise to the reporter.
- **One sentence, no identifiers** (D4). The reporter never needs a plate or fleet number.
- **Unknown stays unknown** (D22). A regulator row never carries a guess: a value that neither the report nor the vehicle's record gives is left open for a person, and marked so.

## Data

| Data | Use | Licence |
|---|---|---|
| San Francisco 311 "Autonomous Vehicle Complaints" (DataSF `vw6y-z8j6`) | Real complaints replayed on the desk; the evidence above | PDDL 1.0, attribution "San Francisco 311" |
| DataSF addresses, street centrelines, fire stations, census tracts, ZIP areas | The local geocoder and the CPUC tract and ZIP columns | PDDL 1.0 |
| NHTSA Standing General Order ADS incident reports | Field names and narrative style for the crash filing | US Government work, public domain |
| Regulator templates (CPUC, DMV) | Exact column headers and file names | Public regulatory documents, quoted |
| Austin AV incident log | Local test set for the reader only; not shipped | No open licence, so not redistributed |
| Tollwind fleet and events | The vehicle data a real operator would supply | Synthetic, made for this demo. Plates start with `SYN`; the app's screens do not label them |

Details and measured accuracy (the geocoder places 531 house-number addresses with a median error of 14 m and 399 intersections with a median error of 0 m) are in [DATA.md](DATA.md).

## Care with people and places

- Real 311 locations are shown to the block, never the door.
- The operator is fictional. No real company is shown running this desk or replying.
- Demo email goes only to addresses the person installing it owns (use an `example.com` address or your own).
- Every AI output shows its source and can be corrected or undone; consequential steps (confirming a vehicle, creating filings, sending a reply, recording a submission) need a person.

## Tests

```sh
cd app && npm test     # 86 unit tests: geocoder, time windows, reader, matcher, duty rules, regulator rows and files, fleet events, activity wording, reply text, page links, who called an action
forge lint             # no issues
```

Live tests on a development site run through the same resolver handler, actions and queue consumer the UI and the agent use ([scripts/live-test.mjs](scripts/live-test.mjs), via a development-only web trigger that is never in the shipped manifest: D14). Its `film` step rehearses the demo film's take: the fleet records the stop, the captain's sentence is read by the product trigger, the vehicle is confirmed, three filings are made and the stoppage row is complete from the fleet's record. [scripts/render-ui.mjs](scripts/render-ui.mjs) renders every screen state in Node from real resolver output to catch errors without a browser. [tools/ui-preview](tools/ui-preview/README.md) then draws those states with the Atlaskit components UI Kit is built on and screenshots them at panel and page widths. That is how spacing, long text, empty and error states, and narrow widths were checked. Then every screen was looked at in Jira itself, in a real browser on the demo site, and fixed where it looked off; [DONE.md](DONE.md) lists what was found and what changed.

The development scripts that talk to a site (`scripts/`, `tools/ui-preview/look-live.mjs`) read `FORGE_EMAIL`, `FORGE_API_TOKEN` and `FORGE_TEST_SITE` from a file outside this repository, named by `CODEGEIST_ENV`; [.env.example](.env.example) shows the three lines. Installing and using the app needs none of them.

## AI assistance

This project was built with an AI coding assistant (Claude, by Anthropic) working from a written brief: research, code, tests and these documents. The product decisions are logged with their reasons in [DECISIONS.md](DECISIONS.md), every rule the duty engine applies is quoted from its source, and the numbers in this README come from the datasets in [DATA.md](DATA.md) with the scripts that measure them. Inside the product, Forge LLM only reads facts out of a report, with each fact's quote checked by code; it never decides a duty and never sends anything. Development started after the hackathon opened; see the commit history.

## Limits

- Built and tested for California rules and San Francisco places. Other cities need their own geocoder data; other states need their own rules.
- The Aerial view is a USGS and USDA photo from May 2022, not a live picture.
- Request types made through the API are not on the help center until an admin adds them to a portal group.
- Which Car never submits to a regulator and never controls a vehicle.

## Licence

Code: MIT ([LICENSE](LICENSE)). Data: as listed under [Data](#data).
