#!/usr/bin/env node
// Proof from `forge logs` that the Rovo agent and the MCP tools really called Yield's actions.
//
//   node scripts/proof-logs.mjs            # the last 24 hours of the development environment
//   node scripts/proof-logs.mjs 2h production
//
// Every action logs "yield action <name> {surface, caller}". The live tests call the same functions
// through the development test hook, and those invocations also log "yield devhook". So an action
// line whose invocation has no devhook line came from Rovo or an MCP client. surface is
// "rovo-in-jira" (the agent inside a work item) or "rovo-chat-or-mcp": an MCP client and Rovo chat away from a
// work item send the same context, so the time of each call, matched with the client's own record, tells them
// apart (submission/proof/). Lines before 2026-12-21 07:30 UTC used "rovo" for that case. The site host and
// email addresses are removed from the output.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ENV_FILE = process.env.CODEGEIST_ENV || path.resolve(ROOT, '../../codegeist-context/.env');
const env = { ...process.env };
for (const line of fs.readFileSync(ENV_FILE, 'utf8').split('\n')) {
  const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
}
const host = String(env.FORGE_TEST_SITE || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const redact = (s) => String(s).split(host || '\u0000').join('<site>').replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '<email>');

const since = process.argv[2] || '24h';
const environment = process.argv[3] || 'development';
const out = execFileSync('mise', ['exec', '--', 'forge', 'logs', '-e', environment, '--since', since, '-n', '1000'], {
  cwd: path.join(ROOT, 'app'), env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
});

// "INFO    2026-12-21T05:12:08.825Z <invocation id> yield action record-vehicle-event {...}"
const lines = out.split('\n').map((l) => l.match(/^\s*([A-Z]+)\s+(\S+)\s+([0-9a-f-]{36})\s+(.*)$/)).filter(Boolean)
  .map(([, level, at, invocation, text]) => ({ level, at, invocation, text }));
const hooked = new Set(lines.filter((l) => l.text.startsWith('yield devhook')).map((l) => l.invocation));
const actions = lines.filter((l) => l.text.startsWith('yield action '));

const real = actions.filter((a) => !hooked.has(a.invocation));
const fromHook = actions.length - real.length;
console.log(`forge logs, ${environment}, last ${since}: ${actions.length} action call(s); ${fromHook} from the live tests' hook; ${real.length} from Rovo or an MCP client.`);
for (const a of real) {
  const [, name, json] = a.text.match(/^yield action (\S+)\s*(.*)$/) || [];
  let info = {};
  try { info = JSON.parse(json); } catch { /* keep the raw text */ }
  console.log(redact(`  ${a.at}  ${name}  surface=${info.surface || '?'}  caller=${info.caller || '?'}  invocation ${a.invocation.slice(0, 8)}`));
}
const by = (s) => real.filter((a) => a.text.includes(`"surface":"${s}"`)).length;
console.log(`Rovo agent in a work item: ${by('rovo-in-jira')} call(s). Rovo chat or an MCP client: ${by('rovo-chat-or-mcp') + by('rovo') + by('mcp-or-chat')} call(s).`);
if (!real.length) console.log('None yet: try the agent in Rovo chat and call a tool from an MCP client (BLOCKERS.md, steps 2 and 3), then run this again.');
