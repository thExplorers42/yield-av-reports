# The same check-in from Claude Code

**22 December 2026, production 3.15.0.** Claude Code connected straight to Which Car's address on the Atlassian MCP server, with its own Atlassian sign-in:

```
claude mcp add --transport http whichcar https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1
claude -p "<message>" --allowedTools mcp__whichcar
```

What to know:

- Three sessions, one message each. No skill file was installed: Claude worked from the tools' own descriptions. Its other connected servers were not used.
- Calls and answers are unedited; long tool results are cut at "…". Claude's step of loading the tool definitions is left out. The fleet is synthetic.
- The report in session 1, [before](mcp-13-claude-code-before.png) and [after](mcp-13-claude-code-after.png). It was deleted afterwards.
- In an earlier try the message said "today", and Claude recorded the stop on the wrong day, then asked for the date to be checked. The message now gives the date, and Which Car refuses events in the future.

The app's own log for the three sessions (`forge logs`, UTC):

```
2026-12-22T01:12:32.411Z  record-vehicle-event  surface=mcp  caller=user
2026-12-22T01:12:35.779Z  find-reports-near  surface=mcp  caller=user
2026-12-22T01:12:40.343Z  get-report-analysis  surface=mcp  caller=user
2026-12-22T01:13:12.082Z  record-vehicle-event  surface=mcp  caller=user
2026-12-22T01:13:12.680Z  list-due-filings  surface=mcp  caller=user
```

## 1. A stop, and the report it explains

Claude Code 2.1.354, model `claude-opus-5-6`, 26 s from message to answer

**Message:**

> TW-0412 is moving again. It stopped at 37.75999, -122.41535 from 17:00 to 17:09 on 21 December San Francisco time, in a travel lane, on its way to a pickup. We sent a field technician at 17:02, who got there at 17:08 and drove it away. Does this explain anyone's report?

**Tool** `record-vehicle-event`

```json
{"fleetId": "TW-0412", "type": "stop", "latitude": 37.75999, "longitude": -122.41535, "start": "2026-12-21T17:00:00-08:00", "end": "2026-12-21T17:09:00-08:00", "travelLane": true, "trip": "to-pickup", "resolution": "field-technician", "response": "2026-12-21T17:02:00-08:00/2026-12-21T17:08:00-08:00"}
```

**Tool** `find-reports-near`

```json
{"latitude": 37.75999, "longitude": -122.41535, "at": "2026-12-21T17:05:00-08:00"}
```

**Answer from Which Car** (`record-vehicle-event`)

```json
{"eventId":"TW-0412-20261221-1700","stored":"created","syntheticData":true,"reportsItMayExplain":[{"issueKey":"AVR-70","score":1,"evidence":["Stopped 18 m from Fire Station 7, 2300 Folsom St","17:00–17:09; the report says “this evening around 5:07”","It lasted 9 minutes; the report says “for about 8 minutes”","Afterwards a field technician drove it away"]}],"note":"Each report now lists this vehicle as a candidate. A person confirms it in the report panel."}
```

**Answer from Which Car** (`find-reports-near`)

```json
{"near":"37.75999, -122.41535","withinMetres":250,"days":14,"count":1,"reports":[{"issueKey":"AVR-70","summary":"One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this evening around 5:07, and Engine 7 couldn't get out on a call.","status":"To Do","metres":18,"place":"Fire Station 7, 2300 Folsom St","reportedTime":"2026-12-21 16:52–17:16","vehicle":null,"state":"needs-confirmation"}]}
```

**Tool** `get-report-analysis`

```json
{"issueKey": "AVR-70"}
```

**Answer from Which Car** (`get-report-analysis`)

```json
{"issueKey":"AVR-70","headline":"AVR-70: best match TW-0412 (strong), not yet confirmed; no filings required.","reporterWrote":"One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this evening around 5:07, and Engine 7 couldn't get out on a call.","readBy":"model and rules","facts":[{"fact":"Place","value":"Fire Station 7, 2300 Folsom St","quote":"Station 7","source":"reporter","needsCheck":false},{"fact":"Time","value":"2026-12-21 16:52–17:16","quote":"this evening around 5:07","source":"reporter","needsCheck":false},{"fact":"How long","value":8,"quote":"for about 8 minutes","source":"reporter","needsCheck":false},{"fact":"Responder unit","value":"Engine 7","quote":"Engine 7","source":"reporter","needsCheck":false},{"fact":"Blocked a fire station","value":"yes","quote":"sat across our apparatus bay doors at Station 7","source":"reporter","needsCheck":fal …
```

**Claude:**

> Yes, very likely **AVR-70**, from someone at Fire Station 7 (2300 Folsom St). They wrote:
>
> > "One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this evening around 5:07, and Engine 7 couldn't get out on a call."
>
> | | Report | TW-0412 |
> |---|---|---|
> | **Place** | Across the Station 7 bay doors | Stopped 18 m from the station |
> | **Time** | Around 5:07 pm | 5:00–5:09 pm |
> | **Duration** | About 8 minutes | 9 minutes |
>
> It's the only report within 250 m and an hour of the stop, and Which Car rates the match as strong. The location doesn't prove the car was across the doors. The times fit if 5:07 was during the stop, but not if it was when the stop began.
>
> I recorded the stop in Which Car as `TW-0412-20261221-1700`, so TW-0412 is now listed as a candidate on AVR-70. The tool marks this event as synthetic data.
>
> **Next step:** someone needs to confirm the vehicle in the AVR-70 report panel. The reported delay to Engine 7 makes this one a priority.
>
> **Possible filings:** none are marked as required yet, but confirming the vehicle could change that:
> - **CPUC incident and complaint row:** this is a safety complaint, and the row would be due by 1 February 2027.
> - **CPUC stoppage row:** this covers stops of two minutes or more in passenger service that needed outside help. The car was on its way to a pickup and needed a technician.
> - **California DMV immobilization row:** this covers stops in a travel lane where a person had to drive or retrieve the car, which matches what you described.
>
> The tool gives no due date yet for the last two. It says an NHTSA crash report isn't required because no crash is alleged.
>
> No reply has gone to the reporter. Once the vehicle is confirmed, I can draft one for you to review.

## 2. A car outside the fleet is refused

Claude Code 2.1.354, model `claude-opus-5-6`, 8 s from message to answer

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

> The stop was not logged. Which Car rejected it because TW-9999 isn't in its fleet registry, and it only stores events for registered vehicles.
>
> This is what I submitted:
> - **Vehicle:** TW-9999
> - **Event:** stop, in a travel lane
> - **Location:** 37.75999, -122.41535
> - **Time:** 21 December 2026, 12:05 to 12:14 San Francisco time (UTC-8)
>
> Could you check the fleet number? If it's a typo, send me the right one and I'll log the stop with the same details. If TW-9999 is correct, it needs to be added to the registry first, and the Which Car tools I have here can't do that.
>
> When you reply, you can also tell me how the stop ended (for example, resumed, remote guidance or towed) and whether the car was carrying a passenger. I left both out because you didn't mention them. With the trip status blank, Which Car treats the car as in passenger service.

## 3. What is due

Claude Code 2.1.354, model `claude-opus-5-6`, 10 s from message to answer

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

**Claude:**

> Which Car lists one filing due in the next 14 days, and it comes from report **AVR-46**:
>
> - **Filing:** AVR-47, a DMV vehicle immobilization entry (one row in the quarterly report)
> - **Regulator:** California DMV
> - **Goes in:** the DMV Vehicle Immobilizations file for Q4 2026
> - **Vehicle:** TW-0412
> - **Due:** by 31 December 2026. Which Car says 10 days left, but counting from today (22 December) it's 9.
> - **Still to fill in by hand:** nothing, though it's still listed as open
>
> Which Car marks this filing as synthetic data, so it looks like a demo record rather than a real obligation.
>
> Outside the 14 days, two CPUC files for Q4 2026 are due by 1 February 2027: Stoppage-Incident and Incidents-Complaints. Each has one filing and no cells left to fill.
