# Proof: an outside MCP client called Yield's tools (2026-12-21)

**What happened.** A site admin turned on Yield's MCP tools for the demo site (Atlassian Administration → Connected apps → Yield AV reports → Tools). An outside MCP client then connected to Yield's endpoint, `https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1`. The client was a small script on the official MCP TypeScript SDK (`@modelcontextprotocol/sdk`, Streamable HTTP with OAuth 2.1). The account approved the client on Atlassian's consent screen for the demo site, then the client listed the tools and called two of them. The demo site runs Yield's development installation, so the tool names carry Atlassian's `_development` suffix.

| File | What it is |
|---|---|
| [mcp-tools-list.json](mcp-tools-list.json) | `tools/list`: Yield's five tools, with their descriptions and inputs |
| [mcp-call-list-due-filings.json](mcp-call-list-due-filings.json) | `list-due-filings_development {"withinDays": 45}`: 27 filings due, soonest first (the first is AVR2-2, a DMV vehicle immobilization row for TW-0412, due by 31 December 2026) |
| [mcp-call-get-report-analysis.json](mcp-call-get-report-analysis.json) | `get-report-analysis_development {"issueKey": "AVR2-46"}`: "AVR2-46: vehicle TW-0412 confirmed; 3 filings required, the first due 31 December 2026.", with the reporter's words, each fact and its quote, and the duties |
| [mcp-call-times.txt](mcp-call-times.txt) | When the client made each call (UTC) |
| [forge-logs.txt](forge-logs.txt) | `node scripts/proof-logs.mjs 10m`: the same calls in the app's own `forge logs` |

**How the two sides match.** The client called `list-due-filings` between 07:29:03 and 07:29:07 UTC and `get-report-analysis` between 07:29:07 and 07:29:11. The app logged `yield action list-due-filings` at 07:29:06.445 and `yield action get-report-analysis` at 07:29:10.462. Neither came through the live tests' hook ("0 from the live tests' hook"). The three earlier lines in the log (07:23 to 07:26) are the same client's first calls, made while the log's caller label was being corrected (below).

**About the label in the log.** An MCP client's call reaches the action with the context `cloudId`, `moduleKey` and `userAccess`. Rovo chat away from a work item is not known to send anything different, so the log says `rovo-chat-or-mcp` rather than guessing; the earlier lines say `rovo`, the label before the correction. Rovo inside a work item adds a `jira` context and is logged as `rovo-in-jira`. What makes these calls MCP calls is the client's own record above, matched by time: each of the five action calls in the log falls inside one of the client's five calls (07:23:20 to 07:23:29 for the first two, 07:26:01 for `find-reports-near`, and the two above), and there are no others.

**What was redacted.** The site host and any email address would read `<site>` and `<email>`; there were none in these files. The results are the demo desk's synthetic data, which is labelled as such (`"syntheticData": true`).

**To repeat it:** turn on the tools as above, connect any MCP client to the endpoint, approve the consent screen, call `list-due-filings`, then run `node scripts/proof-logs.mjs 30m` from `apps/robotaxi-reports`.
