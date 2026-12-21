# Proof: Rovo chat and an outside MCP client called Yield's actions (2026-12-21)

Both bonus prizes ask for `forge logs` lines showing the app's Rovo actions and MCP tools at work. On the demo site, which runs Yield's development installation, a person's question in Rovo chat and an outside MCP client both reached Yield's actions. The app's own logs show each call, and the logs name the caller.

## Rovo chat

The desk's queue page (AVR2) was open in a signed-in browser. Rovo chat was opened from the top bar ("Ask Rovo") and switched to the **Vehicle report desk** agent, and "What filings are due in the next 14 days?" was sent at 07:42:10 UTC. The answer was complete at 07:42:23: the eight DMV filings due by 31 December 2026, each with its report and vehicle, the cells still to fill, and the quarterly file they belong to. The app logged the agent's `list-due-filings` call at 07:42:15.804, as `surface=rovo-chat`.

| File | What it is |
|---|---|
| [rovo-chat.txt](rovo-chat.txt) | The question, Rovo's whole answer as the chat showed it, and the matching `forge logs` line |

## An outside MCP client

A site admin turned on Yield's MCP tools for the demo site (Atlassian Administration → Connected apps → Yield AV reports → Tools). An outside MCP client then connected to Yield's endpoint, `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1`. The client is a small script on the official MCP TypeScript SDK (`@modelcontextprotocol/sdk`, Streamable HTTP with OAuth 2.1). The signed-in account approved it on Atlassian's consent screen for the demo site. The client then listed the tools and called them. On a development installation the tool names carry Atlassian's `_development` suffix.

| File | What it is |
|---|---|
| [mcp-tools-list.json](mcp-tools-list.json) | `tools/list`: Yield's five tools, with their descriptions and inputs |
| [mcp-call-list-due-filings.json](mcp-call-list-due-filings.json) | `list-due-filings_development {"withinDays": 45}`: 27 filings due, soonest first (the first is AVR2-2, a DMV vehicle immobilization row for TW-0412, due by 31 December 2026) |
| [mcp-call-get-report-analysis.json](mcp-call-get-report-analysis.json) | `get-report-analysis_development {"issueKey": "AVR2-46"}`: "AVR2-46: vehicle TW-0412 confirmed; 3 filings required, the first due 31 December 2026.", with the reporter's words, each fact and its quote, and the duties |
| [mcp-call-list-due-filings-14-days.json](mcp-call-list-due-filings-14-days.json) | `list-due-filings_development {"withinDays": 14}` at 07:38 UTC: the same eight filings Rovo listed |
| [mcp-call-times.txt](mcp-call-times.txt) | When the client made each call (UTC) |
| [forge-logs.txt](forge-logs.txt) | `node scripts/proof-logs.mjs 10m` at 07:30 UTC: the client's first five calls in the app's own `forge logs` |

## How the logs name the caller

[forge-logs-labels.txt](forge-logs-labels.txt) is `node scripts/proof-logs.mjs 10m` at 07:43 UTC. It has one call of each kind:

```
2026-12-21T07:38:54.085Z  list-due-filings  surface=mcp        context keys: cloudId,moduleKey,userAccess
2026-12-21T07:42:15.804Z  list-due-filings  surface=rovo-chat  context keys: accountId,agentId,cloudId,moduleKey,userAccess
```

Rovo sends the agent's `agentId` and the user's `accountId` with each call; an outside MCP client sends only `cloudId`, `moduleKey` and `userAccess`. Each log line has the key names, never their values, so anyone can check the label (decision D27, `app/src/lib/caller.js`). Neither call came through the live tests' hook ("0 from the live tests' hook").

The client's first five calls came before the label could tell the two apart. They are logged as `rovo` (07:23 to 07:26) and `rovo-chat-or-mcp` (07:29), and they are matched with the client's own record by time:

- The client called `list-due-filings` between 07:29:03 and 07:29:07 UTC, and the app logged it at 07:29:06.445.
- It called `get-report-analysis` between 07:29:07 and 07:29:11, logged at 07:29:10.462.
- Its first two calls (07:23:20 to 07:23:29) and `find-reports-near` (07:26:01) match the log's three earlier lines.
- The log has no other action calls in that window.

## What was redacted

The site host reads `<site>`; Rovo's answer named the page it was asked from. Email addresses and the account's name would read `<email>` and `<name>`; there were none. The results are the demo desk's synthetic data, labelled as such (`"syntheticData": true`, and Rovo's own "this data is synthetic").

## To repeat it

From `apps/robotaxi-reports`:
- **Rovo chat:** open Rovo chat, choose **Vehicle report desk** and ask "What filings are due in the next 14 days?". In this workspace, `../tools/with-browser scripts/rovo-ask.sh "What filings are due in the next 14 days?" .dev/rovo/ask` does the same in the shared signed-in browser.
- **MCP:** turn on the tools as above, connect any MCP client to the endpoint, approve the consent screen and call `list-due-filings`.
- Then run `node scripts/proof-logs.mjs 30m`.
