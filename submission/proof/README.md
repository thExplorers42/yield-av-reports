# Proof: Which Car's MCP tools and Rovo agent, called on the production install

**Start here: [mcp-13-claude-code.md](mcp-13-claude-code.md).** The film's version is the last section, with the fleet's own program. Here Claude Code does the same check-in: it records a stop through the Atlassian MCP server, and a waiting report names its car (22 December 2026, production 3.16.0). Before: [mcp-13-claude-code-before.png](mcp-13-claude-code-before.png). After: [mcp-13-claude-code-after.png](mcp-13-claude-code-after.png).

Sections 1 and 2 below come from version 3.4.0, production, when the app was still called Yield, installed on the shared Codegeist demo site on 21 December 2026. The development install was removed first, so the tool names have no `_development` suffix. All times are UTC. The site host, account names, emails and ids are not in these files.

## 1. An outside MCP client: the fleet's event finds a report

The client is the shared test client (`apps/tools/mcp-client/client.mjs`, official MCP SDK). It signed in through Atlassian's OAuth consent, then called `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1`.

At 11:24:17 a fire crew's report came in as AVR-42 ("stopped in the middle of Hayes Street at Fillmore about 15 minutes ago … for around 5 minutes"). The product trigger queued it, and the model read it in 10 s. It checked 6 fleet events within 300 m and 30 minutes, and none fitted.

| File | Call | What came back |
|---|---|---|
| `mcp-tools-list.json` | `tools/list` (11:24:42) | The five tools: `get-report-analysis`, `draft-reporter-reply`, `list-due-filings`, `find-reports-near`, `record-vehicle-event` |
| `mcp-1-get-report-analysis-before.json` | `get-report-analysis` AVR-42 | "AVR-42: no vehicle of ours found nearby; no filings required." |
| `mcp-2-record-vehicle-event.json` | `record-vehicle-event`: TW-0277 stopped 03:08–03:13 Pacific at Hayes and Fillmore, then remote guidance | Stored, and `reportsItMayExplain`: AVR-42, score 1, with its evidence: "Stopped 15 m from Hayes St & Fillmore St", "03:08–03:13; the report says “about 15 minutes ago”", "It lasted 5 minutes; the report says “for around 5 minutes”", "Afterwards remote assistance guided it out" |
| `mcp-3-get-report-analysis-after.json` | `get-report-analysis` AVR-42 | "AVR-42: best match TW-0277 (strong), not yet confirmed" |
| `mcp-4-draft-reporter-reply.json` | `draft-reporter-reply` AVR-42 | A draft from the confirmed facts only, with "Yield never sends replies" |
| `mcp-5-record-vehicle-event-unknown-vehicle.json` | `record-vehicle-event` for TW-9999 | Refused: "TW-9999 is not in Yield's fleet registry, so the event was not stored." |
| `mcp-6-list-due-filings.json` | `list-due-filings` with `withinDays: 14` (16:06:54, later the same day) | AVR-47, the DMV immobilization row for AVR-46, due by 31 December 2026 (10 days left), and the three Q4 2026 regulator files |
| `mcp-7-find-reports-near.json` | `find-reports-near` with `place: "Hayes and Fillmore"` (16:07:06) | AVR-42 at Hayes St & Fillmore St, 0 m away, vehicle TW-0277, confirmed |

The same moment, on production 3.11.0 (22 December, 00:15 UTC; report raised with `node scripts/film-prep.mjs raise`):

| File | Call (UTC) | What came back |
|---|---|---|
| `mcp-8-station-7-before.json` | 00:15:39 `get-report-analysis` AVR-58, the captain's report | "no vehicle of ours found nearby" |
| `mcp-9-station-7-event.json` | 00:15:44 `record-vehicle-event`: TW-0412 stopped 15:45 to 15:54 Pacific at Fire Station 7 | Stored; `reportsItMayExplain`: AVR-58, "Stopped 18 m from Fire Station 7", "It lasted 9 minutes; the report says “for about 8 minutes”" |
| `mcp-10-station-7-after.json` | 00:15:50 `get-report-analysis` AVR-58 | "best match TW-0412 (strong), not yet confirmed" |
| `mcp-11-station-7-refused.json` | 00:15:53 the same stop for TW-9999 | Refused, nothing stored |

`mcp-call-times.txt` has each call's start and end time from the client. `forge-logs-mcp.txt` has the app's own log lines for the same minutes. Each MCP call is labelled `surface=mcp`, because an outside client sends only `cloudId`, `moduleKey` and `userAccess` (decision D27). Each line falls inside its call's time window. The refusal is logged as `refused: unknown-vehicle`.

## 2. The Rovo agent, inside the report, confirms the vehicle

`rovo-in-report.txt` holds the conversation and its log lines. In the shared signed-in browser (`scripts/rovo-in-report.sh AVR-42 TW-0277`), Rovo chat was opened on AVR-42 and switched to the **Vehicle report desk** agent. It took two turns:
1. "Which vehicle was this report about, and how sure is the match?" got the strong match TW-0277 with the same evidence, "not yet confirmed by a person", in 12 s.
2. "Yes, that is the one. Please confirm TW-0277 as the vehicle for this report." Rovo first showed its own review card for the write ("Confirm vehicle match · AVR-42 · TW-0277", Confirm selected / Cancel), because the action is declared as an update. After it was pressed, the agent said the confirmation was recorded and can be undone in the report panel, and listed the two CPUC filings now required. The panel, reloaded, showed the vehicle as confirmed.

The app's `forge logs` show `get-report-analysis` at 11:33:29 and `confirm-vehicle-match` at 11:33:53, three seconds after the press. Both are labelled `surface=rovo-in-jira`, from the `agentId` and `jira` keys Rovo sends.

## Reproduce

1. Install Yield, then in Yield setup create the desk and load the demo fleet.
2. Turn on the app's MCP tools (admin.atlassian.com → Apps → Sites → the site → Connected apps → Yield AV reports → View app details → Tools ("Expose tools to MCP-compatible apps") → Enable tools → Enable).
3. Raise a report that names a place and a time, then call `record-vehicle-event` for a registry vehicle at that place and time. `mcp-skill/SKILL.md` lists every input. Recording events needs an account that administers the desk project, or a Jira admin.
4. Open the report, ask Rovo the two questions above, then run `forge logs -e production` to see the calls.

## The Rovo agent works a whole report (22 December, 00:37 to 00:39 UTC)

`rovo-whole-report.txt` holds the conversation inside AVR-57: the strong match for TW-0277, Rovo's review card and the confirmation, a second review card and two filings created as sub-tasks, then the reply draft, which was not sent. `forge logs` for production (`node scripts/proof-logs.mjs 30m production`) showed the four calls:

```
2026-12-22T00:37:34.072Z  get-report-analysis      surface=rovo-in-jira  caller=user
2026-12-22T00:37:54.251Z  confirm-vehicle-match    surface=rovo-in-jira  caller=user
2026-12-22T00:38:19.990Z  create-required-filings  surface=rovo-in-jira  caller=user
2026-12-22T00:38:36.820Z  draft-reporter-reply     surface=rovo-in-jira  caller=user
```

## The same stop without an AI, on production 3.16.0 (22 December, about 02:10 UTC)

`node scripts/film-prep.mjs raise` raised the captain's report AVR-71. [mcp-12-report-before.png](mcp-12-report-before.png): no fleet vehicle fits it. `node scripts/fleet-checkin.mjs` then sent the stop through the Atlassian MCP server, and [mcp-12-report-after.png](mcp-12-report-after.png) shows the same report with TW-0412 as a strong match. [mcp-12-fleet-checkin.txt](mcp-12-fleet-checkin.txt) has the terminal output, and the refusal of a car outside the fleet. The report was deleted afterwards.

Files 8 to 11 were made before the demo car moved out of the station's yard, so they say 18 m; the later ones say 73 m (decision D38).
