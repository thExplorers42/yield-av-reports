# Demo film script: Yield (about 2:58)

The story, choices and disclosures are in `story-brief.md`. This file is the timed narration, the picture under each line, what to record and in what order, and the upload text. Every on-screen word below is what the product really shows (checked against `app/src/frontend/*.jsx` and live runs on AVR2, then on the production install's desk, AVR); every number is from `DATA.md` or `USER.md`.

- **Voice:** female, mid-low, calm, American, measured, like a fire dispatcher. Tension comes from the pauses. Lines in quotes are spoken; spellings in brackets are for the voice engine.
- **Music:** a low synth pulse for 0:00–0:42, silence from 0:42 to 0:47, a soft bed through the product, a warm pad from 2:44. Generated or self-made only.
- **Captions:** only where marked; white text, lower third, never over the product's own text.
- **Picture rule:** after the opening, the product or real data is on screen the whole time. No word cards.

## Narration and picture

| Time | Spoken (or caption) | Picture | Sound |
|---|---|---|---|
| 0:00 | (no voice) | **Dramatisation 1:** inside a fire station bay at night; the red door rising; headlights beyond it | Alert tones (three rising beeps), then an engine idling |
| 0:03 | "The tones drop. Engine 7 has a call." [Engine Seven] | Dramatisation 1, slow push-in | Pulse starts |
| 0:06 | "And there's a car across your bay doors." | **Dramatisation 2:** outside: a white driverless car with a roof sensor dome, stopped across the station's driveway, hazard lights on | |
| 0:09 | "Nobody in it." | Dramatisation 2, closer: the empty driver's seat | |
| 0:11 | "Eight minutes." | **Dramatisation 3:** the engine's red light bar flashing inside the bay, not moving | |
| 0:13 | "Afterwards, the company asks you for the plate. The vehicle number." | **Dramatisation 4:** the same driveway, empty now, door open | Pulse |
| 0:18 | "You were getting a crew out the door." | Dramatisation 4 holds | |
| 0:20 | Caption, no voice: *"I have stopped completing these forms because I have been told to include information that I do not have."* · a San Francisco Fire captain, SF Standard, July 2026 | Dramatisation 4 holds; caption fades in, held for 6 s | |
| 0:27 | "People report these to the city, through 311." [three-one-one] | **Real data:** DataSF "311 Cases", filtered to Autonomous Vehicle Complaints, scrolling slowly | Pulse thins |
| 0:30 | "One thousand, one hundred and eighty-seven so far, about driverless cars." | Same; small caption: *SF 311 Autonomous Vehicle Complaints, 10 Apr 2025 to 19 Dec 2026 · DataSF* | |
| 0:35 | "Every closed one says the same thing." | Scroll stops; zoom on the status note column: "Comment Noted - This report has been logged and will help the City collect data on incidents involving autonomous vehicles." row after row | |
| 0:39 | "About a week later." | Holds | Pulse ends on the line |
| 0:42 | "You don't know which car it was." | **MCP client:** connected to Yield's MCP server, its five tools listed (record-vehicle-event first) | Silence |
| 0:45 | "The car does." | Click record-vehicle-event; the form fills with TW-0412's stop | Silence |
| 0:48 | "The operator logs every stop like this one: where, how long, who moved it." | The arguments: start and end, latitude and longitude, `"resolution": "field-technician"`, `"trip": "to-pickup"` and when the technician was sent and arrived | Soft bed starts |
| 0:53 | "Yield takes those stops straight from the fleet, through an open MCP tool." [M-C-P] | Run the tool; the result: the event id and "created" | |
| 0:58 | "So you write one sentence." | **Help centre**, signed in as the demo reporter: the request type "A vehicle blocked an emergency response"; hold on its help text: "Tell us what happened and where, in one sentence. You do not need the plate or the vehicle number." | |
| 1:01 | (no voice) | The sentence is typed (sped up): "One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this evening around 8:41, and Engine 7 couldn't get out on a call." Send. The request page appears | Keys, the send click |
| 1:13 | "At the operator, Yield reads it in seconds." | **Jira**, as the agent: the new request; the Yield panel shows "Reading the report and checking the fleet records…", then fills in | |
| 1:17 | "Every fact it takes keeps your own words beside it, so a person can check." | "What the reporter said": Place, Fire Station 7, 2300 Folsom St, beside "Station 7"; Time, beside "this evening around 8:41"; How long, beside "for about 8 minutes"; Responder unit, beside "Engine 7" | |
| 1:30 | "Then it asks the fleet's own records." | Scroll to **Vehicle**: TW-0412, Strong match, Synthetic data | |
| 1:34 | "T-W oh-four-one-two. Eighteen meters from your station. Nine minutes. A technician had to drive it away." | The reasons, one by one: "Stopped 18 m from Fire Station 7, 2300 Folsom St"; "20:34–20:43; the report says "this evening around 8:41""; "It lasted 9 minutes; the report says "for about 8 minutes""; "Afterwards a field technician drove it away" | |
| 1:43 | "A person checks the evidence, and confirms." | Click **Confirm vehicle**; the dialog "Confirm TW-0412? You can undo this later."; Confirm vehicle; the flag "The duties now use the vehicle record." | |
| 1:50 | "Now it can work out what the law requires." | **What this report requires**: three rows marked Required: DMV vehicle immobilization (by 31 December 2026), CPUC stoppage event and CPUC incident and complaint (by 1 February 2027); a Note: First Responder Interaction Plan review | |
| 1:54 | "Three filings, each with its rule and its date." | On the DMV row: its reasons ("Code 1: blocking an emergency vehicle or responder station"); click **Show the rule**: the quoted definition of a vehicle immobilization, 13 CCR §227.02(zz) | |
| 1:59 | "And why the other two don't apply." | Click **Not required (2), and why**: "No crash is alleged…" (NHTSA 5-Day); "No police Notice of AV Noncompliance (form OL 325) is mentioned." | |
| 2:03 | (no voice) | Click **Create filings (3)**; the dialog; Create filings; the flag "Filings created" | |
| 2:08 | "Each one becomes a row in the regulator's own file." | **Filings** (project sidebar): the three new filings with their dates; the CPUC stoppage one marked Complete. **Review row** on it: Column, Value, Where it came from (LocDrivewayFD = Y from "The reporter's words"; DateTime, LocLat, PassengerPresent and TimeArrive from "Vehicle record") | |
| 2:13 | "Every value says where it came from." | Close; **Regulator files**: download the CPUC Stoppage-Incident file; the flag shows the regulator's file name | |
| 2:18 | "And anyone on the desk can ask its agent in Rovo what's due next." [ROH-voh] | **Rovo chat**, agent "Vehicle report desk"; click the starter "What filings are due in the next 14 days?"; the answer lists the DMV rows due 31 December (shortened wait) | |
| 2:32 | "The reply is drafted from the confirmed facts only." | Back in the request: **Reply to reporter**: "A draft from the confirmed facts only. Edit it, then send it as a normal reply." and the draft | |
| 2:37 | "A person reads it, and sends it." | Click **Send reply**; the dialog "Send this reply?"; Send reply; the flag "Reply sent. The reporter will get it by email." | |
| 2:44 | (no voice) | **The phone:** the notification arrives; open the email; hold on: "Our vehicle TW-0412 was stopped at Fire Station 7, 2300 Folsom St today from 20:34 to 20:43. It could not continue on its own, and a field technician drove it away. We are sorry that it held up your crew." | The phone's own notification sound; warm pad starts |
| 2:50 | "You didn't know which car it was." | The email holds | |
| 2:53 | "The car did." | Holds | |
| 2:55 | "Now you do too." | Holds; caption fades in: *Yield · vehicle reports for Jira Service Management* | Pad resolves |
| 2:58 | (end) | | |

The times in the panel (20:34–20:43, "around 8:41") are examples; the take uses what `scripts/film-prep.mjs` prints on the day, and the voice line stays the same ("Nine minutes" holds as long as the stop lasts 9 minutes, which film-prep always gives).

## The opening dramatisation (beats 1 and 2)

Four still images with slow push-ins, made with an image model (for example FLUX through the Azure credits, see the production skill). Rules: no logos, no badges, no readable plate, no station number, no real façade, no faces. Night, wet asphalt, red reflections, 35 mm look.

1. Inside a fire station apparatus bay at night, a red roll-up door rising, a fire engine's headlights on wet concrete, beyond the door the side of a white compact electric car stopped across the driveway.
2. Outside a city fire station at night, a white compact driverless car with a roof-mounted sensor dome stopped across the driveway apron, hazard lights on, the driver's seat empty, wet asphalt.
3. Close-up of a fire engine's flashing red light bar through the bay door at night, motion blur, crew silhouettes, waiting.
4. The same driveway at night, empty now, the red door open, quiet.

If the images look artificial, use the fallback: open directly on the real 311 data (0:27 picture) under the same lines, and keep the cold open's sound.

## Before recording

1. **MCP tools on** (BLOCKERS 2): an admin turns on the tools for Yield AV reports; an MCP client (the MCP Inspector is the clearest on screen) is connected to `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1` and lists five tools.
2. **Rovo on the site** and the agent "Vehicle report desk" visible in Rovo chat (BLOCKERS 3).
3. **Request types on the help centre** (BLOCKERS 4): "A vehicle blocked an emergency response" must be in a portal group, or the demo reporter cannot see it.
4. **A demo reporter you can read mail for:** Apps → Yield setup → Add demo reporter, with a plus-addressed variant of your own address (`you+captain@…`), in the San Francisco Fire Department organization. Sign in to the help centre as that customer in a second browser profile. Never use a real person's address.
5. **The reply email works:** add one public comment to a test request raised by that reporter and check that the phone gets the email.
6. **Rehearse** at least an hour before the take: call `record-vehicle-event` with `node scripts/film-prep.mjs`'s arguments, then raise its sentence on the desk (AVR, production). That way the rehearsal's stop is not a second candidate. (`scripts/live-test.mjs film` needs the development install and its test hook, which the demo site no longer has.) (A second stop by the same car close in time is shown as "TW-0412 also stopped nearby", which is correct but adds a line.)
7. **Screen:** 1920×1080, browser zoom 110 to 125 %, bookmarks bar hidden, other notifications off on the laptop and the phone.
8. **Keep private things off screen:** the site address (address bar, email links, the sender line), your email address (the To: line, profile menus) and your display name if it is personal ("Confirmed by" and Activity show it). Crop or blur in the edit; never show `.env` or a token.

## Recording order (one run, about 15 minutes)

| Take | What | For beats |
|---|---|---|
| A | `node scripts/film-prep.mjs`: copy the JSON and the sentence | |
| B | MCP client: list the tools, call record-vehicle-event with the JSON, show the result | 0:42–0:58 |
| C | Customer profile: help centre, the request type, hold on the help text, type the sentence, send | 0:58–1:13 |
| D | Agent profile: open the new request; let the panel read; facts; Vehicle; Confirm vehicle; Show the rule; Not required (2), and why; Create filings (3) | 1:13–2:08 |
| E | Filings: Review row on the CPUC stoppage filing; Regulator files, CPUC Stoppage-Incident | 2:08–2:18 |
| F | Rovo chat: Vehicle report desk, "What filings are due in the next 14 days?" | 2:18–2:32 |
| G | The request again: Reply to reporter; Send reply | 2:32–2:44 |
| H | The phone: the email arriving and opened (film the phone, or mirror it) | 2:44–2:58 |
| I | Any time: data.sf.gov "311 Cases" filtered to Autonomous Vehicle Complaints; hide the address, service details and media columns (they hold addresses and company names); scroll the status notes | 0:27–0:42 |
| J | The four dramatisation stills | 0:00–0:27 |

Raise the request (take C) before midnight San Francisco time on the day of take B, or "this evening" in the sentence stops being true.

## Sources for AUDIT.md

| Claim in the film | Source |
|---|---|
| The captain's quote | SF Standard, 10 July 2026, https://sfstandard.com/2026/07/10/waymo-robotaxi-emergency-response/ (research/USER-EVIDENCE.md) |
| Companies ask reporters for the plate or vehicle number | Operator first-responder guidance quoted in USER.md ("the numerical identifier of the vehicle in question, license plate…"; "The VIN or license plate") and the SF Standard article ("do not have the time or capacity to note the license plate numbers") |
| 1,187 complaints, 10 Apr 2025 to 19 Dec 2026 | DataSF 311 Cases `vw6y-z8j6`, service "Autonomous Vehicle Complaints", PDDL (DATA.md 1.1, `scripts/profile_311.py`) |
| Every closed one carries "Comment Noted" | Same: all 1,163 closed complaints |
| "About a week later" | Same: median 186.8 hours (7.8 days) from filing to closing |
| The operator logs every stop like this one | CPUC Decision 24-11-002 OP 5 and the Stoppage-Incident template: every stop of two minutes or more in passenger service, with time, place, resolution time and how it was resolved (research/REGULATIONS.md) |
| Fire Station 7, 2300 Folsom St | DataSF City Facilities `nc68-ngbr`, PDDL |
| The rules and dates in the panel | `app/src/lib/duties.js` (each rule carries its quote and source URL) |
| TW-0412, its stop, the operator and the reply | Synthetic, labelled "Synthetic data" in the product (DATA.md 2) |

## Upload text (YouTube description and Devpost video caption)

> A fire crew can't get out of its own station because a car with nobody in it is stopped across the door. Afterwards they are asked for a plate number they never had time to note. Yield, a Forge app for Jira Service Management, lets them write one sentence instead. The operator's own vehicle records find the car, a person confirms it, Yield works out which regulator filings the report requires (each with its rule and date), and the reporter gets a real answer.
>
> Built with Atlassian Forge: a Jira Service Management issue panel, queue page and admin page in UI Kit; a product trigger; Forge LLM; a Rovo agent with skills and actions; and an Atlassian MCP server tool (rovo:mcp) that the fleet uses to report each stop.
>
> What is real and what is not:
> - The opening scenes are a dramatisation made with AI-generated images. No real car, station or person is shown, and the incident did not happen at Station 7, which is a real place used by the demo data.
> - The quoted captain is a real San Francisco Fire captain, quoted from the SF Standard (10 July 2026). He is not the person in the story, which is a composite.
> - The 311 numbers and the "Comment Noted" note are real: DataSF "311 Cases", Autonomous Vehicle Complaints, 10 April 2025 to 19 December 2026 (PDDL). The fire station locations are DataSF City Facilities, and the regulator rules are quoted from the CPUC, the California DMV and NHTSA.
> - The operator, its fleet, vehicle TW-0412 and its stop, the captain's sentence and the reply are synthetic and labelled in the app.
> - The narration is an AI voice; the music is generated.
> - Typing and waiting are sped up, and the film joins takes of one continuous run.
