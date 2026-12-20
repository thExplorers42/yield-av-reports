# SPEC.md: Yield

**One line:** A Jira Service Management desk for a driverless-fleet operator, where anyone can report a problem with one of its vehicles in one sentence, the operator's own vehicle data identifies the car, and the regulatory duties are worked out at intake.

Users and evidence: USER.md. Data: DATA.md. Decisions: DECISIONS.md. Scoring plan: JUDGING-PLAN.md.

## 1. Golden journey (the demo, in order)

Demo operator: a fictional San Francisco robotaxi operator, **Tollwind**. Project key **AVR**, portal "Tollwind vehicle reports".

1. **A captain reports in one sentence.** By email to the desk, or on the portal's "A vehicle blocked an emergency response" form: *"One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this afternoon around 2:10, and Engine 7 couldn't get out on a call."* No plate, no fleet number. (Synthetic and labelled; modelled on documented SFFD reports.)
2. **Yield reads it within seconds of creation** (product trigger):
   - Facts, each with the reporter's words: place (Fire Station 7, 2300 Folsom St, from DataSF), time (today about 14:10 Pacific, give or take 15 minutes), what happened (a fire-station exit blocked; an engine delayed on a call), duration (about 8 minutes).
   - **Vehicle:** it searches the fleet's own events and finds one stop that fits: vehicle TW-0412 stopped 14 m from Station 7 from 14:03 to 14:12, remote assistance could not move it, and a field technician drove it away. It shows why (distance, time overlap, type) and any other candidates.
3. **The analyst confirms the vehicle** (one click; "Not this vehicle" is the other button).
4. **Yield lists what this report requires,** each with the rule text, the deadline and the facts it rests on:
   - CPUC Stoppage-Incident row (stopped 9 minutes, needed help; blocked a fire station exit), due with the Q4 2026 package on 1 February 2027.
   - DMV Vehicle Immobilization row (stopped in a travel lane and driven away by a person; code 1, blocking a responder station), due by the earliest quarterly date that can apply, with the DMV's ambiguity stated.
   - CPUC Incidents-Complaints row (a safety complaint), due 1 February 2027.
   - **Not required, and why:** NHTSA SGO 5-Day and Monthly reports (no crash alleged), DMV OL 325 (no police notice).
5. **The analyst creates the filings** (one click; each becomes a "Filing" sub-task with its due date, the filled-in row attached as CSV, and the rule quoted).
6. **The analyst replies to the captain.** Yield drafts a plain reply from the confirmed facts (which car, how long, what was done, what was filed, the reference). The analyst edits and sends it as a normal JSM reply, so the captain gets an email and the "Time to first response" SLA stops. His department sees the outcome in the portal through its JSM organization.
7. **At quarter end, the Filings queue page** lists every open filing by deadline and exports each regulator's file with the exact column headers. A person submits it on the regulator's portal and records the reference.

Variants the same desk handles (shown briefly, not in the main take):
- **A crash with an injury** ("your car hit my bike at Valencia and 17th, I went to the ER"): NHTSA 5-Day report due 5 calendar days after receipt, shown in red with the exact date; the same report to the DMV; a copy to the CPUC at the same time.
- **A police Notice of AV Noncompliance (OL 325)** by email: a 72-hour DMV deadline from receipt, or 24 hours if "priority review" is marked. The fleet registry fills the vehicle section of the DMV template (year, make, model, VIN).
- **A real 311 complaint from the city feed** with no operator named: matched to a demo-fleet stop if one fits, or "no vehicle of ours within 250 m and 30 minutes", which is itself an answer for the city.
- **Events arriving after the report:** when the fleet records a stop through the MCP tool, Yield checks open reports it might explain and attaches the candidate.

## 2. Screens (Forge UI Kit; Atlassian Design System components only)

| Screen | Module | Content |
|---|---|---|
| Report panel | `jira:issuePanel` on AVR work items | Three sections: **What the reporter said** (facts with quotes and source), **Vehicle** (best match with evidence; Confirm / Not this vehicle; other candidates; empty state "No vehicle of ours found within 250 m and 30 minutes" with "Search wider"), **What this report requires** (duties with rule quote, deadline and "why"; "Not required" list; "Create filings"). Below: **Reply to reporter** (draft, editable, "Send as reply"). Loading, error and "processing" states. |
| Filings | `jiraServiceManagement:queuePage` | Open filings by deadline with time left; filter by regulator; "Export CSV" per regulator and quarter; "Mark submitted" with reference. Empty state. |
| Setup | `jira:adminPage` | One-click "Create the report desk" (JSM project, request types, organizations) and "Load demo data" (fleet registry, synthetic events, real 311 replay). Operator profile (California deployment permits). Demo controls, clearly labelled: "Add a vehicle event" (stands in for the fleet's systems). Status of each step. |
| Rovo agent | `rovo:agent` | "Tollwind report desk" agent in the issue view and Rovo chat. Conversation starters: "Which vehicle was this?", "Draft a reply to the reporter", "What filings are due this week?" |

## 3. Atlassian pieces and what each is for

- **JSM portal and request types** (created by setup, one field each per D4): "Report a problem with a vehicle", "A vehicle blocked an emergency response", "Notice of AV Noncompliance (OL 325)", "City 311 record".
- **Email channel:** longer reports and OL 325 notices arrive by email. Enabling the channel's address is a human step if no API exists (BLOCKERS.md).
- **Organizations:** "San Francisco Fire Department", "San Francisco Police Department", "City 311 feed", so each department sees its own reports and outcomes.
- **SLAs:** the project's default "Time to first response" measures the operator's promise to the reporter (D5).
- **Sub-tasks:** each filing is a sub-task with its due date, attached CSV and the rule quoted (D5, D9).
- **Issue properties plus `jira:entityProperty`:** the analysis (facts, candidates, duties) is stored on the work item and indexed for JQL (for example `yieldVehicle = "TW-0412"`).
- **Forge storage (custom entities):** fleet registry and vehicle events, indexed by time.
- **Forge LLM:** fact extraction with quotes (D7). The rules extractor is the fallback.
- **Rovo:** an agent, reusable actions, and skills.
- **MCP (`rovo:mcp`):** tools for fleet systems and analysts in any MCP client, plus an open `SKILL.md`.

## 4. MCP tools and Rovo actions

| Key | Verb | Used by | Does |
|---|---|---|---|
| `record-vehicle-event` | CREATE | Fleet systems (MCP) | Stores a vehicle event (stop, remote assistance, collision, yield to an emergency vehicle) and returns any open reports it may explain. |
| `find-reports-near` | GET | Fleet ops, analysts | Reports near a place and time. |
| `get-report-analysis` | GET | Agent, MCP | Facts with quotes, vehicle candidates, duties, for one work item. |
| `list-due-filings` | GET | Agent, MCP | Open filings by deadline. |
| `draft-reporter-reply` | GET | Agent | A reply draft from confirmed facts. It returns text and never sends it. |
| `confirm-vehicle-match` | UPDATE | Agent (asks first), panel | Records the analyst's confirmation and recomputes duties. |

Skills (`rovo:skill`): "Triage an outside vehicle report" and "Prepare a regulator filing". Each is SKILL.md instructions plus the tools above, reusable by any agent.

## 5. Data model

- **Vehicle** (custom entity `vehicle`): fleetId, vin, plate, make, model, year, adsVersion, synthetic flag.
- **Vehicle event** (custom entity `vehicleEvent`, indexed by start time): eventId, fleetId, type (`stop`, `remote-assistance`, `collision`, `emergency-yield`), start, end, lon, lat, inService, passengerPresent, enRoute, travelLane, resolution (`resumed`, `remote-guidance`, `remote-driver`, `field-technician`, `first-responder`, `towed`), timeDispatch, timeArrive, speedLimitMs, adsEngaged, synthetic flag, source.
- **Analysis** (issue property `yield.analysis`): version, extractor (`llm` or `rules`), facts[{key, value, quote, source}], place, timeWindow, candidates[{eventId, fleetId, score, reasons[]}], confirmed {eventId, by, at}, duties[{id, applies, reason, ruleQuote, ruleSource, due, rowPreview}], noticeAt.
- **Filing** (sub-task plus issue property `yield.filing`): dutyId, regulator, due, row, submittedRef.

## 6. What is NOT built (on purpose)

- No vehicle control, live dispatch, 30-second hotline or geofence handling. Those are real-time duties for the operator's remote operations tools.
- No submission to regulators. There is no filing API; a person submits and records the reference (D9).
- No photo or video handling. Reporter media stays in JSM attachments; Yield never reads or forwards it.
- No city-side product. The city sees outcomes through the operator's portal; a city console is out of scope (USER.md).
- Cities other than San Francisco: the geocoder ships San Francisco data only. Another city means another gazetteer built by the same script.
- Teamwork Graph and Confluence: no natural step in this journey needs them. Stretch only: a Confluence "First Responder Interaction Plan review" page listing the year's responder incidents.
- Stretch only: mirroring the fleet registry into JSM Assets (the site has Assets) so a report links to the vehicle object natively.
