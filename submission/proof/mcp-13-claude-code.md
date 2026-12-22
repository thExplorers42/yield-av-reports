# The same check-in from Claude Code: a real run

**22 December 2026, production.** Three headless Claude Code sessions, each given one message, the open skill [`mcp-skill/SKILL.md`](../../mcp-skill/SKILL.md) and Which Car's tools on the Atlassian MCP server (`https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1`). No other MCP server, no shell, no files, no web. Start it yourself with [`scripts/fleet-agent.sh`](../../scripts/fleet-agent.sh).

What to know:

- The calls and answers are unedited; long tool results are cut at "…". The fleet is synthetic.
- Claude Code reached the server through a small local pass-through that reuses an OAuth sign-in made earlier. It forwards `tools/list` and `tools/call` and adds nothing.
- Session 1 ran at 01:03 UTC on version 3.15.0, sessions 2 and 3 at 01:00 UTC on 3.14.0. The app's `forge logs` show all three calls as `surface=mcp`.
- Session 1's report, before and after: [mcp-13-claude-code-before.png](mcp-13-claude-code-before.png) and [mcp-13-claude-code-after.png](mcp-13-claude-code-after.png). The report was deleted afterwards.
- An earlier try said "today" instead of the date. Claude recorded the stop on the wrong day, found the waiting report anyway, and asked for the date to be checked. The message now gives the date, and Which Car now refuses an event that is in the future.

## 1. A stop, and the report it explains

Claude Code 2.1.354, model `claude-opus-5-6`, 12 s

**Message:**

> TW-0412 is moving again. It stopped at 37.75999, -122.41535 from 16:51 to 17:00 on 21 December San Francisco time, in a travel lane, on its way to a pickup. We sent a field technician at 16:53, who got there at 16:59 and drove it away. Does this explain anyone's report?

**Skill** `which-car-fleet`

**Tool** `record-vehicle-event`

```json
{"fleetId": "TW-0412", "type": "stop", "start": "2026-12-21T16:51:00-08:00", "end": "2026-12-21T17:00:00-08:00", "latitude": 37.75999, "longitude": -122.41535, "resolution": "field-technician", "travelLane": true, "trip": "to-pickup", "response": "2026-12-21T16:53:00-08:00/2026-12-21T16:59:00-08:00"}
```

**Answer from Which Car**

```json
{"eventId":"TW-0412-20261221-1651","stored":"created","syntheticData":true,"reportsItMayExplain":[{"issueKey":"AVR-69","score":1,"evidence":["Stopped 18 m from Fire Station 7, 2300 Folsom St","16:51–17:00; the report says “this afternoon around 4:58”","It lasted 9 minutes; the report says “for about 8 minutes”","Afterwards a field technician drove it away"]}],"note":"Each report now lists this vehicle as a candidate. A person confirms it in the report panel."}
```

**Claude:**

> Yes, **AVR-69** may be about this stop. It's the only open report from the last 7 days that fits, with a match score of 1:
> 
> - **Place:** TW-0412 stopped 18 m from Fire Station 7, 2300 Folsom St.
> - **Time:** the stop ran 16:51 to 17:00, and the report says "this afternoon around 4:58".
> - **Duration:** the stop lasted 9 minutes, and the report says "for about 8 minutes".
> - **How it ended:** a field technician drove it away.
> 
> I recorded the stop in Which Car as `TW-0412-20261221-1651`, including your technician times, and it was flagged there as synthetic data. TW-0412 is now listed as a candidate on AVR-69, but the match isn't confirmed. **Someone needs to confirm the vehicle in the AVR-69 report panel**, and Which Car then works out any regulator filings.
> 
> I can also pull up what AVR-69 would require and its deadlines, or draft a reply to the reporter for someone to review and send.


## 2. A car outside the fleet is refused

Claude Code 2.1.354, model `claude-opus-5-6`, 10 s

**Message:**

> Please log this stop with Which Car: TW-9999 stopped at 37.75999, -122.41535 from 12:05 to 12:14 on 21 December San Francisco time, in a travel lane.

**Skill** `which-car-fleet`

**Tool** `record-vehicle-event`

```json
{"fleetId": "TW-9999", "type": "stop", "start": "2026-12-21T12:05:00-08:00", "end": "2026-12-21T12:14:00-08:00", "latitude": 37.75999, "longitude": -122.41535, "travelLane": true}
```

**Answer from Which Car**

```json
{"error":"TW-9999 is not in Which Car's fleet registry, so the event was not stored. Only vehicles in the registry are matched to reports."}
```

**Claude:**

> The stop was not logged. Which Car refused it because **TW-9999 isn't in its fleet registry**, and nothing was stored.
> 
> Could the fleet number be a typo? If so, send me the right one and I'll log the stop again with the same details:
> 
> - **Time:** 21 December 2026, 12:05 to 12:14 San Francisco time (-08:00)
> - **Location:** 37.75999, -122.41535
> - **In a travel lane:** yes
> 
> If TW-9999 is correct, it has to be added to the registry first. I can't do that with the tools I have here, but once it's added I can resend the stop.
> 
> If you know how the stop ended (for example, resumed or towed) or what the trip was (for example, empty or carrying a passenger), include that too. Both are optional, and I left them out because you didn't mention them.


## 3. What is due

Claude Code 2.1.354, model `claude-opus-5-6`, 10 s

**Message:**

> What do we have to file in the next 14 days, and for which report?

**Skill** `which-car-fleet`

**Tool** `list-due-filings`

```json
{"withinDays": 14}
```

**Answer from Which Car**

```json
{"projectKey":"AVR","count":1,"filings":[{"key":"AVR-47","title":"DMV vehicle immobilization (quarterly report row)","regulator":"California DMV","due":"by 31 December 2026","daysLeft":10,"late":false,"report":"AVR-46","vehicle":"TW-0412","cellsAPersonMustFill":0,"syntheticData":true}],"regulatorFiles":[{"file":"DMV Vehicle Immobilizations","period":"Q4 2026","due":"by 31 December 2026","filings":1,"cellsAPersonMustFill":0},{"file":"CPUC Stoppage-Incident","period":"Q4 2026","due":"by 1 February 2027","filings":1,"cellsAPersonMustFill":0},{"file":"CPUC Incidents-Complaints","period":"Q4 2026","due":"by 1 February 2027","filings":1,"cellsAPersonMustFill":0}]}
```

**Claude:**

> You have one filing due in the next 14 days, and it comes from report **AVR-46**.
> 
> | Filing | Regulator | Due | Report | Vehicle |
> |---|---|---|---|---|
> | **AVR-47**: vehicle immobilization (quarterly report row) | California DMV | By 31 December 2026 | AVR-46 | TW-0412 |
> 
> - **What's left:** no cells still need a person to fill them in. This is the only row in the Q4 2026 DMV Vehicle Immobilizations file. A person still has to review it and submit it to the DMV.
> - **Time left:** Which Car says 10 days. Counting from today's date here (22 December), it's 9.
> - **Demo data:** the filing is marked as synthetic, so it isn't a real obligation.
> 
> **Just outside the window:** two CPUC files for Q4 2026 are due by 1 February 2027: Stoppage-Incident and Incidents-Complaints. Each has one filing and no cells left to fill in. This list doesn't show which reports they came from.
