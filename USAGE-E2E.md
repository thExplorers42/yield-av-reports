# Yield: end-to-end usage

This guide covers Yield from install to the last filing, in the order a real desk meets each screen. The steps below were run on the **production install (Yield AV reports 3.4.0)** on the shared Codegeist demo site on 21 December 2026, at 11:24–11:46 and 16:06–16:55 UTC. The few steps that were not checked on production are marked **Not checked on production**. Times shown by Yield are Pacific (the operator's time zone). The screenshots are real crops from that install. Tollwind is a fictional operator and its fleet is synthetic; Yield labels it "Synthetic data" wherever it appears.

```mermaid
flowchart TB
  subgraph row1[" "]
    direction LR
    A["Fire captain writes one sentence<br/>on the help center or by email"] --> B["Yield reads the facts,<br/>each with the captain's words"] --> C["Yield finds the vehicle<br/>in the fleet's own records"] --> D["Analyst: Confirm vehicle"]
  end
  subgraph row2[" "]
    direction LR
    E["Yield works out what the report<br/>requires, and by when"] --> F["Analyst: Create filings,<br/>each with the regulator's CSV"] --> G["Analyst: Send reply,<br/>the captain gets it by email"] --> H["Analyst: Record submission<br/>once the regulator has it"]
  end
  row1 --> row2
  classDef person fill:#e9f2ff,stroke:#0c66e4,color:#172b4d
  classDef app fill:#f1f2f4,stroke:#8590a2,color:#172b4d
  class A,D,F,G,H person
  class B,C,E app
  style row1 fill:none,stroke:none
  style row2 fill:none,stroke:none
```

Blue boxes are people; grey boxes are what Yield does on its own.

## 1. Who uses it, and what for

The report desk of a driverless-vehicle operator: the analysts who answer outside reports from fire crews, police, city 311 staff and residents, and who owe regulators filings because of them.
Yield reads each report in Jira Service Management, finds the vehicle in the operator's own records, works out which filings the report requires and by when, prepares them, and drafts the reply. A person confirms each step that matters.

## 2. Install

### The judge path

1. **Install link.** A site admin opens [Install Yield (production)](https://developer.atlassian.com/console/install/5fea41b1-4b21-4461-aa39-59edcbe3d0b1?signature=AYABeOBN9KelvCGZNVjJqJ%2FR4iQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFnccKj5JR9uzLHnoynW99H%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7xKaVxm%2FBJECmMwTMcxaF4Vp1LQ9rvBWFE1e7e7%2FdYemz5Q8SiZWOqMhJ%2FO2i5rURDILmLo83f39ayuFsGDHByb4%3D&product=jira) and picks a Jira Cloud site. The link installs production 3.4.0, the version walked through here.
2. **Or from source:**
   ```sh
   git clone https://github.com/thexplorers42/yield-av-reports && cd yield-av-reports/app
   npm install
   forge register          # gives the app your own id
   forge deploy -e production
   forge install -e production --product jira --site <your-site>.atlassian.net
   ```

### What the site needs

| Need | Why |
|---|---|
| Jira Cloud with **Jira Service Management** | The desk is a service project; reports are requests, filings are sub-tasks. |
| **Rovo** on the site | The "Vehicle report desk" agent runs in Rovo chat. The MCP tools are a Rovo module too (`rovo:mcp`). |
| Forge LLM available to the app | The report is read by the model and checked by rules. Without the model, the rules read it alone and the panel says "Read by rules". |
| A site admin | To install, to run **Yield setup** (a Jira admin page) and to turn on the MCP tools (an organization admin in Atlassian Administration). |

### First-run setup

In Jira: **Settings (gear) → Apps → Yield setup**. The page has seven numbered steps; each says **Done** when it is.

| Step | What you click | What happens |
|---|---|---|
| 1. Create the report desk | Type a project key (for example `AVR`) and a name, then **Create the desk** | A new service project with four request types ("A vehicle blocked an emergency response", "Report a problem with a vehicle", "Notice of AV Noncompliance", and a City 311 type) and three customer organizations (fire department, police, City 311). A project property, `yield-desk`, marks it: the **Vehicle report** panel shows only on this project's requests. Later, **Check the desk again** re-reads the project and fixes anything missing. |
| 2. Load the demo fleet | **Load the demo fleet** (later **Load again**) | 24 synthetic Tollwind vehicles and a day of their synthetic events (stops, remote assistance, yields to emergency vehicles), stored in the app's own storage. Nothing is written to Jira. |
| 3. Raise a sample report | **A vehicle blocked a fire station** (the main journey), **A crash with a cyclist** or **A police notice (OL 325)** | A request on the desk, written for the current time, plus the synthetic fleet events that explain it. An internal note on it says it is synthetic. A link to it appears under the buttons. |
| 4. Replay a real City 311 complaint | **Raise** on a row | A City 311 request with the published fields of a real DataSF complaint. The row then says **Raised as AVR-…**. |
| 5. Optional: a demo reporter | An email address you own and a display name, then **Add demo reporter** | A JSM customer in the fire department organization. The fire-station sample is then raised on its behalf, so the reply reaches that inbox. Never use someone else's address. |
| 6. Operator profile | Operator name, CPUC TCP ID, DMV permit ID, then **Save profile** | Used to fill the regulator templates ("New filings use these values"). The defaults are demo identifiers, clearly not real permits. |
| 7. Rovo agent and MCP tools | Nothing | Where the agent is, and the MCP switch below. |

One manual step remains for the help center: request types created through the API are not on the portal until an admin moves them into a portal group (**Project settings → Request types**). Requests raised from setup, by email or through the API work without it. No API can do this step.

On the demo site, steps 1 to 5 were run on production earlier on 21 December: desk `AVR`, the fleet loaded, the three samples (AVR-41, AVR-43, AVR-46) and two City 311 replays (AVR-44, AVR-45) raised and read, and the demo reporter "Demo captain (synthetic)" added, on whose behalf AVR-46 was raised. **Not checked on production:** **Save profile** (the demo defaults were used) and **Check the desk again**.

### Turn on the MCP tools (once per site)

External MCP access is off until an organization admin turns it on:

**admin.atlassian.com → Apps → Sites → your site → Connected apps → Yield AV reports → View app details → Tools ("Expose tools to MCP-compatible apps") → Enable tools → Enable.**

On the demo site this was done for the production install before the MCP calls in section 5; the tools list then returned the five tool names.

## 3. Every screen, in the order you meet it

The examples use the demo desk `AVR`. AVR-50 was a throwaway report raised for this walk and deleted afterwards (section 7).

### 3.1 A report arrives

A reporter writes one sentence on the help center, by email, or through the JSM API. No plate or fleet number is needed. For example:

> Usage check (throwaway, will be deleted): one of your driverless cars stopped on Hayes Street at Fillmore around 3:10 this morning with its hazards on, for about five minutes. Cars had to go around it.

Nobody clicks anything for the reading (section 6). AVR-50 was raised through the JSM API on behalf of the demo reporter at 16:18:19; the trigger queued it at 16:18:20 and the reading was stored at 16:18:25, six seconds later. The fire-station sample from setup (AVR-46) was read 17 seconds after the click.

### 3.2 Open the request: the Vehicle report panel

The panel sits under the request's description. If it is collapsed, click **Vehicle report** in the row of buttons under the title.

![The Vehicle report panel on AVR-46, 17 seconds after the request was raised](submission/devpost/gallery-1-one-sentence.png)

The top of the panel answers three questions at a glance:
- **State:** "Needs confirmation" (a candidate vehicle was found), "Vehicle TW-0412" (confirmed) or "No vehicle found".
- **How it was read:** "Read by the language model, checked by rules", "Read by rules" (with the reason), or "From the City 311 record".
- **Next:** one sentence saying what to do, for example "Next: confirm the vehicle. TW-0277 is the strong match."

Below it, in order: **Vehicle**, **What this report requires**, **What the reporter said**, **Reply to reporter** and **History**.

### 3.3 Vehicle: confirm the match, or rule it out

The panel names how many fleet events it checked and where ("Found in the fleet's own records: 11 events checked within 300 m and 30 minutes of the place and time in the report. A person confirms the match."). The best candidate comes first, with its evidence in words. For AVR-50:

> **TW-0277** · Strong match · Synthetic data
> Stopped · 21 December 2026, 03:08–03:13 · 5 min · remote assistance guided it out
> Stopped 15 m from Hayes St & Fillmore St
> 03:08–03:13; the report says "around 3:10 this morning"
> It lasted 5 minutes; the report says "for about five minutes"
> Afterwards remote assistance guided it out

![A strong match with its evidence (AVR-41)](submission/devpost/gallery-2-match-evidence.png)

| Action | What you see | What happens in Jira |
|---|---|---|
| **Confirm vehicle** | A dialog: "Confirm TW-0277? This records that AVR-50 is about TW-0277. Yield then works out the duties from the vehicle's own record, and adds an internal note. … You can undo this later." Press **Confirm vehicle**. | The state becomes "Vehicle TW-0277"; the card says **Confirmed**, with the registry line ("Tollwind TW1 (2026) · plate SYN0277 · VIN SYNTHTW0000000277") and who confirmed it. An internal note: "Vehicle confirmed: TW-0277 (stop, 03:08–03:13 Pacific). Required: CPUC stoppage event (quarterly report row) (by 1 February 2027); CPUC incident and complaint (quarterly report row) (by 1 February 2027)." |
| **Undo confirmation** | Back to "Needs confirmation", with the same candidate. | Internal note: "Vehicle confirmation for TW-0277 was undone." |
| **Not this vehicle** | "No vehicle found", with "We checked 11 fleet events … and none fits. That is an answer too: the reply below says so and asks for the number on the vehicle or a photo." Under it: "Ruled out by a person: 1 · **Restore TW-0277**". | The duties and the draft reply are worked out again without that vehicle; the next step becomes "send the reply to the reporter". |
| **Restore TW-0277** | The candidate is back. | — |
| **Other candidates (N)** | Shown when there are more candidates (AVR-46 had two besides TW-0412), each with its own Confirm and Not this vehicle. | — |

### 3.4 What this report requires: create the filings

Each duty shows its status (**Required**, **Check**, **Note** or **Not required**), its deadline ("Due 1 February 2027 (in 42 days) · Q4 2026 package") and **Show why**: the reasons, the rule text and a link to the source. **Not required (N), and why** lists the duties that do not apply, each with its reason. Before a vehicle is confirmed, duties that depend on the vehicle's own record say **Check**; **Create filing anyway** files one without waiting (not clicked on production).

After confirmation, the header offers **Create filings (2)**. It opens a dialog: "Create 2 filings? Each becomes a sub-task of AVR-50 with its due date and the rule quoted. Where the regulator has a template, the prepared row is attached as CSV. A person still checks and submits each one." Press **Create filings**.

Each duty then says **Filing created · AVR-51** (or AVR-52). In Jira, each filing is a sub-task of the report, for example:
- Summary "CPUC stoppage event (quarterly report row) · TW-0277", due date 1 February 2027.
- `PSG0000000_202612_AV_Stoppage-Incident_Part0.csv` attached: one row in the regulator's own template.
- A description saying who prepared it, the deadline and its basis, why this report needs it, and the rules quoted ("CPUC Decision 24-11-002, Ordering Paragraph 5: Incident-level stoppage event data shall be reported for all stoppage events occurring in passenger service lasting two (2) minutes or more"), each with its source link.

![Each write asks first: confirm the vehicle, create the filings, send the reply (AVR-46)](submission/devpost/gallery-3-asks-first.png)

### 3.5 What the reporter said: check the facts

One line per fact: for AVR-50, Place "Hayes St & Fillmore St, within about 25 m", Time "21 December 2026, 02:55–03:25", How long "About 5 minutes", Vehicle stopped "Yes", Reporter "Fire department". The line above them gives the request type, the reporter's organization and when it arrived.

| Action | What happens |
|---|---|
| **Show the reporter's words (4)** | Each fact shows the exact words it came from. A fact without a quote says where it came from. |
| **Not right** / **Actually yes** | Flips a yes/no fact (here "Vehicle stopped"). **Undo change** appears and a flag says "Fact updated: The vehicle match and the duties were worked out again." |
| **Undo change** | Removes the correction. |
| **Read again** | Reads the report again against the latest fleet records. Flag: "The report was read again against the latest fleet records." This is the only panel action that calls the language model again. |

### 3.6 Reply to reporter: edit and send

"A draft from the confirmed facts only. Edit it, then send it as a normal reply." The draft for AVR-50 after confirmation:

> Hello,
> Thank you for reporting this.
> We have identified the vehicle. Our vehicle TW-0277 was stopped at Hayes St & Fillmore St today from 03:08 to 03:13.
> It could not continue on its own, and remote assistance guided it out.
> We report incidents like this to the California Public Utilities Commission (CPUC), as the rules require, and this one will be included.
> Your reference is AVR-50. If anything here is wrong, reply to this message and a person will look at it.
> Tollwind report desk

Under the draft, "Based on: …" lists the facts each sentence rests on. Once you edit the text, **Back to the draft** puts the draft back. **Send reply** opens a dialog: "Send this reply? The reporter gets it by email and sees it on their request in the portal. It is sent as you, as a normal reply." Press **Send reply** (or **Cancel**: on AVR-50 the dialog was cancelled and nothing was sent).

Once sent, the section says **Reply sent**: "Sent … as a public reply, so the reporter got it by email", and who sent it. On AVR-46 the reply was sent at 11:45:43.

**What the reporter sees.** The reply is a public comment on the request: on AVR-46 the JSM API shows it as public, created at 11:45:39 UTC, with the full text. JSM emails public replies to the reporter. On the demo site the request types are not in a portal group, so the request does not open on the help center (an agent opening its portal link got "We couldn't connect to that work item"); after the portal-group step, the reporter sees the reply there too. **Not checked on production:** the email itself, and the help-center view.

### 3.7 History

The last section lists every step with its time and who took it: "Read by the language model, checked by rules", "Ruled out a vehicle: TW-0277", "Confirmed the vehicle: TW-0277, stop at 03:08", "Created filings: AVR-51, AVR-52", "Read the report again".

### 3.8 The Filings page

Open **Filings** in the service project's sidebar (under the queues).

![The Filings page: the regulator files, then the open filings, soonest deadline first](submission/devpost/gallery-4-filings.png)

The page opens with one line on what it is for ("Regulatory filings prepared from reports, soonest deadline first. A person checks each row, submits it on the regulator's portal and records the reference here. Yield never files anything itself."), then two parts:

- **Regulator files**: one card per file to upload, built from the rows below: one per quarter for the quarterly reports and one per notice, each with the regulator's own file name and column headers (for example `PSG0000000_202612_AV_Stoppage-Incident_Part0.csv`, "1 filing", "Every cell filled", due 1 February 2027). Clicking a card downloads the CSV.
- **Open filings**: a table, soonest deadline first, with Due, Filing (title, work item key, "Synthetic data"), Regulator, Report (the parent request and its vehicle) and Row ("Complete" or "N to fill"). Each row has **Review row** and **Record submission**. **Show submitted** adds the filings already done.

| Action | What it does |
|---|---|
| **Review row** | A dialog with every column of the filing's row, its value and where it came from. Columns only a person can answer are open to fill; **Also edit the values Yield prepared** opens the rest. **Save row** replaces the CSV on the sub-task. After a change, **Restore** next to a column puts Yield's value back. |
| Download a regulator file | The browser saves the CSV; a flag says how many rows it has and whether cells still need a person. |
| **Record submission** | "Submit … on the regulator's own portal first. Then enter the reference it gave you." You type the regulator's reference and press **Record submission**: the sub-task is closed, and the reference goes at the top of its description ("Submitted to the CPUC on … Reference: …"). |

Checked on production: the page, its regulator files and its open filings with **Review row** (after the fire-station walk at 11:46; the screenshot above is from production). **Not checked on production:** saving a row, **Restore**, the download and **Record submission**. In this pass the page did not load in the shared test browser, so these four steps are described from the app's code.

### 3.9 Other kinds of report

- **A police notice (AVR-43, OL 325).** Checked at 16:44: "Needs confirmation", TW-0156 as the strong match ("Asked for remote assistance 8 m from Mission St & 24th St"; "The reporter named TW-0156"). It is required at once, before any confirmation: "Police Notice of AV Noncompliance (OL 325) to the DMV, Due 24 December 2026, 03:27 (in 3 days)", 72 hours from when the notice arrived, plus a CPUC incident and complaint row. **Create filings (2)** is offered straight away.
- **A City 311 record (AVR-44, AVR-45).** Read from the published 311 fields, without the model; the panel says "From the City 311 record". AVR-44 has no Tollwind event nearby, so it says "No vehicle found", which is the "not one of ours" answer. (From the stored reading on production; the panel view was checked earlier on 21 December.)
- **A filing (a sub-task such as AVR-47).** No panel, by design: its report is the parent request.

## 4. The Rovo agent: Vehicle report desk

**Where:** open Rovo chat (**Ask Rovo** in the top bar), open the agent switcher and choose **Vehicle report desk**. Opened from inside a request, the agent gets that work item as context, so you do not need to name it. Its four conversation starters are "Which vehicle was this, and how sure is the match?", "What does this report require, and by when?", "Draft a reply to the reporter" and "What filings are due in the next 14 days?".

**Prompts tried on production, with what happened:**

| Where | Prompt | What came back |
|---|---|---|
| Inside AVR-42 (11:33) | "Which vehicle was this report about, and how sure is the match?" | In 12 s: the strong match TW-0277, "not yet confirmed by a person", with its evidence (15 m from Hayes Street at Fillmore; 03:08 to 03:13; 5 minutes). |
| Inside AVR-42 | "Yes, that is the one. Please confirm TW-0277 as the vehicle for this report." | Rovo showed its own review card first ("Please review · Confirm vehicle match · Work item key AVR-42 · Fleet number TW-0277 · **Confirm selected** / Cancel"). After **Confirm selected**, the agent recorded the confirmation, said it can be undone in the report panel, and listed the filings now required: the CPUC stoppage and CPUC incident and complaint rows, both by 1 February 2027. The panel then showed the vehicle as confirmed "through the Rovo agent". |
| Rovo chat | "What does this report require, and by when?", "Draft a reply to the reporter", "What filings are due in the next 14 days?" | **Not checked on production** through Rovo. The same actions answered correctly over MCP on production (`draft-reporter-reply` at 11:25, `list-due-filings` at 16:06; section 5). |

![The agent inside AVR-42: the match, Rovo's review card, then the confirmation](submission/devpost/gallery-5-rovo-agent.png)

**What it can do:** five actions (get the report's analysis, confirm a vehicle match, draft a reply, list due filings, find reports near a place) and two skills (triage a vehicle report; prepare a regulator filing, in [app/skills/](app/skills/)). It answers only from what the actions return, gives deadlines as returned, and says when data is synthetic.

**What needs a person:**
- **Confirming a vehicle.** The agent names the vehicle and asks first; it calls the action only after a yes. The action is declared as an update, so Rovo also shows its review card, and nothing is written until **Confirm selected** is pressed.
- **Everything else that writes stays in the panel.** The agent cannot send a reply, create filings or record a submission. A draft from the agent says it has not been sent.
- The agent acts as the person chatting. Each action checks that this person can see the work item, and refuses otherwise.

## 5. MCP tools

**Endpoint:** `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1` (for an install from source, use your own app id from `app.id` in `app/manifest.yml`). Add it as a remote server in any MCP client; the client opens Atlassian's OAuth consent and you pick the site. The tools then act as the signed-in person.

| Tool | Inputs | What it does |
|---|---|---|
| `record-vehicle-event` | fleet number, start and end time, place (latitude and longitude), resolution, and a few yes/no details | For the fleet's own systems: stores a vehicle event and returns the open reports from the last 7 days it may explain. Each of those reports gets the vehicle as a candidate. |
| `find-reports-near` | a San Francisco place ("Valencia and 17th", "Fire Station 7") or latitude and longitude; optional time, radius (250 m by default) and days back (14 by default) | Reports near a place, with their state and vehicle. |
| `get-report-analysis` | a work item key | The facts, the vehicle match and the duties of one report. |
| `list-due-filings` | optional days ahead and regulator | Open filings by deadline, and the regulator files they build. |
| `draft-reporter-reply` | a work item key | A draft reply from the confirmed facts. It is not sent. |

These are the production names. A development install adds `_development` to each. Confirming a vehicle is deliberately not an MCP tool: a person does that, in the panel or through the Rovo agent.

`record-vehicle-event` needs an account that administers the desk project, or a Jira admin, and a vehicle in the fleet registry. Anything else is refused and nothing is stored: an event for TW-9999 got "TW-9999 is not in Yield's fleet registry, so the event was not stored."

**One question, with the real answer.** At 16:06:54 an outside client (the official MCP SDK, signed in through Atlassian's consent) asked `list-due-filings` with `{"withinDays": 14}`:

```json
{
  "projectKey": "AVR",
  "count": 1,
  "filings": [
    {
      "key": "AVR-47",
      "title": "DMV vehicle immobilization (quarterly report row)",
      "regulator": "California DMV",
      "due": "by 31 December 2026",
      "daysLeft": 10,
      "late": false,
      "report": "AVR-46",
      "vehicle": "TW-0412",
      "cellsAPersonMustFill": 0,
      "syntheticData": true
    }
  ],
  "regulatorFiles": [
    { "file": "DMV Vehicle Immobilizations", "period": "Q4 2026", "due": "by 31 December 2026", "filings": 1, "cellsAPersonMustFill": 0 },
    { "file": "CPUC Stoppage-Incident", "period": "Q4 2026", "due": "by 1 February 2027", "filings": 1, "cellsAPersonMustFill": 0 },
    { "file": "CPUC Incidents-Complaints", "period": "Q4 2026", "due": "by 1 February 2027", "filings": 1, "cellsAPersonMustFill": 0 }
  ]
}
```

A second call, `find-reports-near` with `{"place": "Hayes and Fillmore"}`, returned AVR-42 at Hayes St & Fillmore St, 0 m away, vehicle TW-0277, confirmed. Both answers are in [submission/proof/](submission/proof/) (`mcp-6-…` and `mcp-7-…`), next to the earlier run where `record-vehicle-event` found a report on its own. For agents outside Atlassian, [mcp-skill/SKILL.md](mcp-skill/SKILL.md) explains how to use only these tools.

## 6. What happens without anyone clicking

| When | What Yield does |
|---|---|
| A work item is created on the site | A product trigger on `avi:jira:created:issue` fires. If the work item is a request on the desk (not a sub-task), Yield puts it on its `yield-reports` queue. The queue's consumer reads it: the model (Forge LLM, `claude-haiku-5-5`) extracts the facts with the reporter's words, code checks every quote against the text and a rules reader fills gaps, a local geocoder places the corner, address or fire station, the fleet events near that place and time are ranked, the duties are worked out by fixed rules, and a reply is drafted. The result is stored on the work item (property `yield.analysis`) and the panel opens on it. |
| A fleet system calls `record-vehicle-event` | The event is stored, and every open report created in the last 7 days that it fits is worked out again with the vehicle as a candidate. A person still confirms it. |
| A report is opened that was never read | The panel queues a reading itself (at most once every 15 minutes per report) and shows "Reading the report and checking the fleet records…". |

**The ignoreSelf behaviour.** The trigger is declared with `filter: ignoreSelf: true`, so Jira does not send it events caused by Yield's own API calls. That keeps Yield from reacting to its own sub-tasks, notes and edits. It also means the requests Yield raises itself (the samples and City 311 replays from setup) never reach the trigger, even though they are raised as the admin who clicked. Yield therefore queues the reading itself right after raising each one, and the panel's own check (above) catches anything missed.

**Nothing else runs on its own.** There are no scheduled triggers, no workflow validators, conditions or post-functions, and Yield creates no automation rules. Jira Service Management does its own usual work: it emails the reporter about the request and about public replies, runs the project's SLAs, and its default automation reopens a done work item when a comment is added. That last rule is why **Record submission** writes the regulator's reference into the filing's description rather than a comment.

**The model's budget.** Each installation stops itself at 30 model calls an hour; past that, or when Forge LLM refuses, the rules read the report and the panel says "Read by rules" with the reason. Only a new report and **Read again** call the model. Confirming, ruling out, restoring, correcting a fact, creating filings and new fleet events all reuse the stored reading (on production, the logs show a model call only for the first read and for Read again).

## 7. Reset and demo data

**The demo desk's starting state** (as left after this walk): `AVR`, "Tollwind vehicle reports", with nine work items.

| Work item | What it is | State |
|---|---|---|
| AVR-41 | Sample: a crash with a cyclist | Needs confirmation |
| AVR-42 | A fire crew's report raised through the API (the MCP run) | TW-0277 confirmed through the Rovo agent |
| AVR-43 | Sample: a police notice (OL 325) | Needs confirmation (TW-0156) |
| AVR-44, AVR-45 | Real City 311 complaints, replayed from setup | Read from the 311 record |
| AVR-46 | Sample: a vehicle blocked a fire station, raised on behalf of "Demo captain (synthetic)" | TW-0412 confirmed, three filings created, reply sent |
| AVR-47, AVR-48, AVR-49 | AVR-46's filings (DMV immobilization, CPUC stoppage, CPUC incident and complaint) | Open |

The fleet (24 vehicles, its events and the scenario events) is loaded, and the MCP tools are on.

**There is no reset button.** To get back to a starting state:

| You want to undo | Do this | What it touches |
|---|---|---|
| A report you raised to try things | Delete the request and its sub-tasks in Jira. | Yield keeps a report's reading, history and filings on the work items themselves (properties `yield.analysis` and `yield.filing`, the CSV attachments, internal notes), so they go with it. The fleet events stay. |
| A confirmation, a ruled-out vehicle, a fact correction, an edited filing cell | The panel's own undo: **Undo confirmation**, **Restore**, **Undo change**, **Restore** on the cell. | The work item's properties, plus an internal note for a confirmation. |
| A recorded submission | Reopen the filing in Jira; its row can then be edited and submitted again. | The filing's status and description. |
| Everything | Uninstall the app and install it again, then run setup with a new project key. | A reinstall is a new installation with empty app storage (fleet, events, desk record and profile). Forge keeps the old installation's storage for 28 days for recovery only. The old desk project stays in Jira until you delete it; project keys and names must be unique on a site. |

Known gaps: setup remembers which City 311 records it replayed, so after you delete one of those requests its row still says "Raised as AVR-…" and the link leads to a deleted item. Loading the fleet again adds events and never removes any.

**This walk's own changes were undone:** AVR-50 and its filings AVR-51 and AVR-52 were deleted at 16:55:18 UTC, leaving AVR-41 to AVR-49 as listed above.

## 8. Limits and known gaps

- **The Forge LLM quota is shared by every installation of the app.** Unpaid Forge apps have a spending cap of about $1 an hour across all installations. On production one reading used about 1,750 input and 150 to 230 output tokens, so the cap covers over 100 readings an hour, but several judges raising many reports in the same hour could reach it. Each installation also stops itself at 30 model calls an hour. Past either limit, the rules read the report and the panel says "Read by rules" with the reason; nothing fails.
- **Dates.** Everything Yield shows is in Pacific time, the operator's time zone; Jira's own timestamps follow each person's profile. The samples are written for the moment you raise them, so their dates and deadlines differ from the screenshots here. Relative words in a report ("this morning", "about 15 minutes ago") are read against the time the report arrived, so a report raised long after the event with only relative times is placed at the wrong time. The fleet's background events cover one day from when the fleet was loaded; the samples bring their own events, so they work on any day.
- **One place, one set of rules.** Built and tested for California rules and San Francisco places. Other cities need their own geocoder data; other states need their own rules.
- **The help center** shows Yield's request types only after the manual portal-group step.
- **One desk per site.** Setup marks one project as the desk; the panel shows only there.
- **No filing is ever sent.** Yield never submits to a regulator and never controls a vehicle. Some duties have no template (they are filed on the regulator's own form or portal); their sub-task says so and has no CSV.
- **The fleet is synthetic.** Tollwind is fictional. The City 311 complaints are real public records (DataSF, PDDL 1.0), shown to the block.
- **The agent's words are Rovo's.** The agent answers from Yield's actions, but its wording comes from Rovo's model. The panel's facts are checked by code against the report's text.

## 9. Troubleshooting

| Problem | Fix |
|---|---|
| A request has no **Vehicle report** panel | The panel shows only on the desk created in setup step 1, and never on a filing (a sub-task; its report is the parent request). If the panel is just collapsed, click **Vehicle report** under the title. If it says "Yield is not set up yet", run **Settings → Apps → Yield setup**. |
| The panel keeps saying "Reading the report and checking the fleet records…", or "Not read yet" | Press **Read it now** (or **Read again**). Opening the panel already queues a reading for a report that has none; it normally lands within 20 seconds. |
| The panel says "Read by rules (The model is over its hourly quota.)" or "(The hourly cap of 30 model calls is reached.)" | The Forge LLM budget is spent for this hour. The rules' reading is usable as it is; press **Read again** after the hour for the model's reading. |
| An MCP client lists no tools, or the names end in `_development` | Turn the tools on in Atlassian Administration (section 2), and consent for the right site. Names with `_development` come from a development install; use the production install. `record-vehicle-event` refused? It needs a desk admin or Jira admin and a vehicle in the registry. |
| Reporters cannot find the request types on the help center | Move the four Yield request types into a portal group (**Project settings → Request types**). Until then, raise reports by email, through the API or from setup. |
