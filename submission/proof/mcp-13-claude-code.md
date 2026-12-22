# The same check-in from Claude Code

**22 December 2026, production 3.16.0.** Claude Code connected straight to Which Car's address on the Atlassian MCP server, with its own Atlassian sign-in:

```
claude mcp add --transport http whichcar https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1
claude -p "<message>" --allowedTools mcp__whichcar
```

What to know:

- Three sessions, one message each. No skill file was installed: Claude worked from the tools' own descriptions. Its other connected servers were not used.
- Calls and answers are unedited; long tool results are cut at "…". Claude's step of loading the tool definitions is left out. The fleet is synthetic.
- The report in session 1, [before](mcp-13-claude-code-before.png) and [after](mcp-13-claude-code-after.png). It was deleted afterwards.
- The message has to ask for the stop to be logged. An earlier wording only described it: Claude found the report and asked before recording. An even earlier one said "today", and Claude used the wrong day. So the message gives the date, and Which Car refuses events in the future.
- "73 m" is from the city's map point for the station, which is in the middle of its yard. The car is on 19th Street, across the driveway: [aerial view](mcp-13-claude-code-aerial.png).

The app's own log for the three sessions (`forge logs`, UTC):

```
2026-12-22T02:11:56.215Z  list-due-filings  surface=mcp  caller=user
2026-12-22T02:11:58.225Z  record-vehicle-event  surface=mcp  caller=user
2026-12-22T02:12:00.059Z  get-report-analysis  surface=mcp  caller=user
2026-12-22T02:12:40.387Z  record-vehicle-event  surface=mcp  caller=user
2026-12-22T02:12:43.340Z  get-report-analysis  surface=mcp  caller=user
```

## 1. A stop, and the report it explains

Claude Code 2.1.354, model `claude-opus-5-6`, 15 s from message to answer

**Message:**

> TW-0412 is moving again. It stopped at 37.76046, -122.41513 from 18:00 to 18:09 on 21 December San Francisco time, in a travel lane, on its way to a pickup. We sent a field technician at 18:02, who got there at 18:08 and drove it away. Please log the stop with Which Car. Does it explain anyone's report?

**Tool** `record-vehicle-event`

```json
{"fleetId": "TW-0412", "type": "stop", "latitude": 37.76046, "longitude": -122.41513, "start": "2026-12-21T18:00:00-08:00", "end": "2026-12-21T18:09:00-08:00", "travelLane": true, "trip": "to-pickup", "resolution": "field-technician", "response": "2026-12-21T18:02:00-08:00/2026-12-21T18:08:00-08:00"}
```

**Answer from Which Car** (`record-vehicle-event`)

```json
{"eventId":"TW-0412-20261221-1800","stored":"created","syntheticData":true,"reportsItMayExplain":[{"issueKey":"AVR-72","score":1,"evidence":["Stopped 73 m from Fire Station 7, 2300 Folsom St","18:00–18:09; the report says “this evening around 6:07”","It lasted 9 minutes; the report says “for about 8 minutes”","Afterwards a field technician drove it away"]}],"note":"Each report now lists this vehicle as a candidate. A person confirms it in the report panel."}
```

**Tool** `get-report-analysis`

```json
{"issueKey": "AVR-72"}
```

**Answer from Which Car** (`get-report-analysis`)

```json
{"issueKey":"AVR-72","headline":"AVR-72: best match TW-0412 (strong), not yet confirmed; no filings required.","reporterWrote":"One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this evening around 6:07, and Engine 7 couldn't get out on a call.","readBy":"model and rules","facts":[{"fact":"Place","value":"Fire Station 7, 2300 Folsom St","quote":"Station 7","source":"reporter","needsCheck":false},{"fact":"Time","value":"2026-12-21 17:52–18:16","quote":"this evening around 6:07","source":"reporter","needsCheck":false},{"fact":"How long","value":8,"quote":"for about 8 minutes","source":"reporter","needsCheck":false},{"fact":"Responder unit","value":"Engine 7","quote":"Engine 7","source":"reporter","needsCheck":false},{"fact":"Blocked a fire station","value":"yes","quote":"sat across our apparatus bay doors at Station 7","source":"report…
```

**Claude:**

> The stop is logged, and it probably explains **AVR-72**, the only open report Which Car linked to it. Someone still has to confirm the vehicle in the report panel.
>
> The reporter wrote: "One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this evening around 6:07, and Engine 7 couldn't get out on a call."
>
> | | AVR-72 | TW-0412 |
> |---|---|---|
> | **Time** | Around 6:07 pm, 21 December | 18:00 to 18:09 |
> | **Duration** | About 8 minutes | 9 minutes |
> | **Place** | Across the bay doors at Station 7, 2300 Folsom St | 73 m from the station |
>
> Which Car rates the match strong, and TW-0412 is the only candidate among the 12 fleet events it checked.
>
> **Check before confirming:** 73 m is a gap if the car was right across the bay doors. It could come from how the station or the car was located, but I can't tell from this data. Camera footage, the detailed position log or the technician's account should settle it.
>
> **If you confirm the vehicle,** Which Car lists three quarterly report rows to check:
> - **CPUC incident and complaint:** due by 1 February 2027.
> - **CPUC stoppage event:** covers stops of two minutes or more in passenger service that needed outside help. Check whether a trip to a pickup and your own technician meet that test.
> - **DMV vehicle immobilization:** covers a travel lane stop where a person had to drive or retrieve the car, which matches what you described.
>
> Which Car says no NHTSA crash report is needed, since no crash is alleged. The report does allege a delayed emergency response, so I'd confirm this one promptly.
>
> Which Car marks the logged event as synthetic data, so check that if you expected a live record. No reply has gone to the reporter. I can draft one for you to review once the vehicle is confirmed.

## 2. A car outside the fleet is refused

Claude Code 2.1.354, model `claude-opus-5-6`, 11 s from message to answer

**Message:**

> Please log this stop with Which Car: TW-9999 stopped at 37.75999, -122.41535 from 12:05 to 12:14 on 21 December San Francisco time, in a travel lane.

**Tool** `record-vehicle-event`

```json
{"fleetId": "TW-9999", "type": "stop", "latitude": 37.75999, "longitude": -122.41535, "start": "2026-12-21T12:05:00-08:00", "end": "2026-12-21T12:14:00-08:00", "travelLane": true}
```

**Answer from Which Car** (`record-vehicle-event`)

```json
{"error":"TW-9999 is not in Which Car's fleet registry, so the event was not stored. Only vehicles in the registry are matched to reports."}
```

**Claude:**

> The stop wasn't logged. Which Car rejected it because TW-9999 isn't in its fleet registry, and it only stores events for registered vehicles.
>
> This is what I submitted:
>
> | Field | Value |
> |---|---|
> | Vehicle | TW-9999 |
> | Event | Stop, in a travel lane |
> | Location | 37.75999, -122.41535 |
> | Time | 21 December 2026, 12:05 to 12:14 San Francisco time (UTC-8) |
>
> **Is TW-9999 the right fleet number?** If it's a typo, send me the correct one and I'll log the stop again. If it's right, the vehicle has to be added to the registry first, and I don't see a Which Car tool here that can do that.
>
> When you reply, you can also tell me these optional details, which I left blank:
> - **Trip:** what the vehicle was doing, such as running empty, heading to a pickup or carrying a passenger. If this is blank, Which Car assumes it was in passenger service, and the regulator row asks a person about passengers.
> - **Resolution:** how the stop ended, such as resumed, remote guidance, field technician or towed.

## 3. What is due

Claude Code 2.1.354, model `claude-opus-5-6`, 13 s from message to answer

**Message:**

> What does Which Car say we have to file in the next 14 days, and for which report?

**Tool** `list-due-filings`

```json
{"withinDays": 14}
```

**Answer from Which Car** (`list-due-filings`)

```json
{"projectKey":"AVR","count":1,"filings":[{"key":"AVR-47","title":"DMV vehicle immobilization (quarterly report row)","regulator":"California DMV","due":"by 31 December 2026","daysLeft":10,"late":false,"report":"AVR-46","vehicle":"TW-0412","cellsAPersonMustFill":0,"syntheticData":true}],"regulatorFiles":[{"file":"DMV Vehicle Immobilizations","period":"Q4 2026","due":"by 31 December 2026","filings":1,"cellsAPersonMustFill":0},{"file":"CPUC Stoppage-Incident","period":"Q4 2026","due":"by 1 February 2027","filings":1,"cellsAPersonMustFill":0},{"file":"CPUC Incidents-Complaints","period":"Q4 2026","due":"by 1 February 2027","filings":1,"cellsAPersonMustFill":0}]}
```

**Tool** `get-report-analysis`

```json
{"issueKey": "AVR-46"}
```

**Answer from Which Car** (`get-report-analysis`)

```json
{"issueKey":"AVR-46","headline":"AVR-46: vehicle TW-0412 confirmed; 3 filings required, the first due 31 December 2026.","reporterWrote":"One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this morning around 2:40, and Engine 7 couldn't get out on a call.","readBy":"model and rules","facts":[{"fact":"Place","value":"Fire Station 7, 2300 Folsom St","quote":"Station 7","source":"reporter","needsCheck":false},{"fact":"Time","value":"2026-12-21 02:25–02:55","quote":"this morning around 2:40","source":"reporter","needsCheck":false},{"fact":"How long","value":8,"quote":"for about 8 minutes","source":"reporter","needsCheck":false},{"fact":"Responder unit","value":"Engine 7","quote":"Engine 7","source":"reporter","needsCheck":false},{"fact":"Blocked a fire station","value":"yes","quote":"sat across our apparatus bay doors at Station 7","sourc…
```

**Claude:**

> You have one filing due in the next 14 days: the **California DMV vehicle immobilization** row for the Q4 2026 quarterly report. It's due by **31 December 2026** and tracked as **AVR-47**.
>
> **Which report it's for:** AVR-46. The reporter said one of your cars blocked the bay doors at Fire Station 7 (2300 Folsom St) for about 8 minutes on 21 December, around 2:40 am, and Engine 7 couldn't get out on a call. The vehicle is confirmed as TW-0412, whose log shows it stopped from 02:33 to 02:42.
>
> **Why it's required:** Which Car gives three reasons:
> - The car stopped in an active travel lane.
> - A field technician had to drive it away.
> - It was blocking an emergency vehicle or responder station (Code 1).
>
> **What's left to do:** No cells still need filling in, but Which Car only prepares filings, so someone has to submit it to the DMV.
>
> The same report also requires two CPUC quarterly rows, both due by 1 February 2027: AVR-48 (stoppage event) and AVR-49 (incident and complaint). Which Car says no NHTSA crash report is needed, because no crash is alleged.
>
> Which Car marks the filing and vehicle data as synthetic, so this looks like demo data, not a real incident.
