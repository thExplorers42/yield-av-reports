---
name: which-car-fleet
description: Send a driverless fleet's own vehicle events (stops, remote assistance, collisions, yields to emergency vehicles) to the operator's Which Car desk in Jira Service Management through the Atlassian MCP server, and see which outside reports each event may explain. Use in fleet operations tooling when a vehicle event ends, or when someone asks what the public reported near a place, what a report requires, or what filings are due.
---
# Which Car: fleet events and outside reports

Which Car is a Forge app on Jira Service Management. Fire crews, police, city 311 and residents report problems with the operator's driverless vehicles in one sentence, without a plate or a fleet number. Which Car matches each report to the fleet's own vehicle events, shows the evidence, and works out the regulator filings once a person confirms the vehicle.

This skill is the fleet's side: it sends the events, so every report can find its vehicle. It uses only the tools Which Car exposes through the Atlassian MCP server.

## Connect

- MCP server: `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1`, signed in as a user of the Atlassian site where Which Car is installed.
- A site admin must first turn on the app's MCP tools: admin.atlassian.com → Apps → Sites → (the site) → Connected apps → Which Car → View app details → Tools ("Expose tools to MCP-compatible apps") → Enable tools → Enable.
- To record vehicle events, sign in with an account that administers the desk project, or a Jira admin. Which Car checks this as you, and only accepts vehicles already in its fleet registry. Otherwise it refuses and stores nothing, because an event can make a vehicle the candidate on reports that start legal deadlines. Reading tools return only what your account can see in Jira.
- Tools: `record-vehicle-event`, `find-reports-near`, `get-report-analysis`, `list-due-filings`, `draft-reporter-reply`. Confirming which vehicle a report is about is not a tool here: a person does that in the report panel.

## When a vehicle event ends: `record-vehicle-event`

Call it once per event, when the event is over: every stop where the vehicle could not go on by itself, every remote-assistance session, every collision, and every yield to an emergency vehicle.

| Input | Required | What to send |
|---|---|---|
| `fleetId` | yes | The fleet number, for example `TW-0412` |
| `type` | yes | `stop`, `remote-assistance`, `collision`, `emergency-yield` or `passed` |
| `start` | yes | ISO 8601 date-time with its offset, for example `2026-12-21T14:03:00-08:00` |
| `end` | no | Same format; leave it out for a moment in time |
| `latitude`, `longitude` | yes | Decimal degrees, inside San Francisco (the desk's street data covers San Francisco) |
| `resolution` | no | How a stop ended: `resumed`, `remote-guidance`, `remote-driver`, `field-technician`, `first-responder` or `towed` |
| `travelLane` | no | `true` if it stopped in an active travel lane |
| `trip` | no | `empty`, `to-pickup`, `passenger`, `passenger-completed`, `passenger-not-completed` or `out-of-service` |
| `response` | no | For help at the scene, when it was sent and when it arrived, as an ISO 8601 interval: `2026-12-21T14:05:00-08:00/2026-12-21T14:11:00-08:00` |

Example:

```json
{
  "fleetId": "TW-0412",
  "type": "stop",
  "start": "2026-12-21T20:34:00-08:00",
  "end": "2026-12-21T20:43:00-08:00",
  "latitude": 37.75999,
  "longitude": -122.41535,
  "resolution": "field-technician",
  "travelLane": true,
  "trip": "to-pickup",
  "response": "2026-12-21T20:36:00-08:00/2026-12-21T20:42:00-08:00"
}
```

It returns `eventId`, `stored` (`created`, or `updated` when the same vehicle and start were sent before), and `reportsItMayExplain`: open reports from the last 7 days that this event fits, each with a `score` and its `evidence` in words. Say it like this: "AVR-23 may be about this stop (Stopped 18 m from Fire Station 7, 2300 Folsom St). A person confirms it in the report panel." Never say the match is confirmed.

Give the real date in the fleet's local time zone. An event that ends in the future is refused.

If the answer has `error`, it names every input to fix at once ("Check: type, one of …; start, an ISO date-time …"). Fix those and send again; nothing was stored.

## Other questions

- "What did people report near Valencia and 17th?" → `find-reports-near` with `place` (or `latitude` and `longitude`), optionally `at` (an ISO date-time), `withinMetres` and `days`.
- "What does AVR-23 require?" → `get-report-analysis` with `issueKey`. Read `headline` first; each fact carries the reporter's own words in `quote`; each duty carries its rule and deadline.
- "What filings are due in the next 14 days?" → `list-due-filings` with `withinDays: 14` (and `regulator`: `CPUC`, `DMV` or `NHTSA`, if asked).
- "Draft a reply to the reporter" → `draft-reporter-reply` with `issueKey`. Show the draft and say it is not sent: a person sends it from the report panel, so the reporter gets an email.

## Rules

- Send only what the vehicle's own record says. Leave an input out when you do not know it. Which Car then asks a person for that value, so the regulator's row never carries a guess.
- Send no personal data about passengers, reporters or bystanders. The tool has no field for it; do not put it in any other field.
- A vehicle event is evidence, not a decision. Only a person confirms which vehicle a report is about, decides on a filing, submits it to a regulator, or sends a reply.
- Times always carry their offset. San Francisco is on Pacific time (`-08:00` in winter, `-07:00` in summer).
