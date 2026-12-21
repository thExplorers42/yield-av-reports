// Where a Rovo action or MCP tool call came from, as far as its payload tells.
//
// Seen live on 2026-12-21 (forge logs of this app and of another Forge app on the same site): Rovo sends the
// agent's agentId and the user's accountId in payload.context, and adds context.jira inside a work item. An
// outside MCP client sends only cloudId, moduleKey and userAccess.

/** 'rovo-in-jira', 'rovo-chat', 'mcp' or 'no-context'. */
export function callSurface(payload) {
  const c = payload?.context;
  if (!c || typeof c !== 'object') return 'no-context';
  if (c.jira) return 'rovo-in-jira';
  return c.agentId ? 'rovo-chat' : 'mcp';
}

/** The context's key names, never their values, so a log line shows what its label was based on. */
export function contextKeys(payload) {
  const c = payload?.context;
  return c && typeof c === 'object' ? Object.keys(c).sort().join(',') : '';
}
