#!/usr/bin/env node
// Stands in for the fleet's own system: sends one vehicle event to Which Car through the Atlassian MCP server
// (tool record-vehicle-event) and prints the app's answer. Needs the app's MCP tools switched on, and the shared
// MCP client in ../tools/mcp-client (official MCP SDK, signed in as an admin of the desk).
//
//   node scripts/fleet-checkin.mjs            # the stop behind the last `film-prep.mjs raise`
//   node scripts/fleet-checkin.mjs TW-9999    # the same stop from a car outside the fleet: refused
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const APP = '5fea41b1-4b21-4461-aa39-59edcbe3d0b1';
const TAKE = here('../.dev/film-take.json');
if (!fs.existsSync(TAKE)) { console.error('Raise a report first: node scripts/film-prep.mjs raise'); process.exit(1); }
const args = JSON.parse(fs.readFileSync(TAKE, 'utf8'));
if (process.argv[2]) args.fleetId = process.argv[2];

const t = (iso) => iso.slice(11, 16);
console.log(`\nTollwind fleet  ->  mcp.atlassian.com
record-vehicle-event
  vehicle  ${args.fleetId}
  stopped  ${t(args.start)} to ${t(args.end)}
  at       ${args.latitude}, ${args.longitude}\n`);
const began = Date.now();
const out = JSON.parse(execFileSync('node', [here('../../tools/mcp-client/client.mjs'), `https://mcp.atlassian.com/forge/${APP}`, 'call', 'record-vehicle-event', JSON.stringify(args)], { encoding: 'utf8' }));
const text = out.content?.[0]?.text || '';
let r = out.structuredContent; try { r ||= JSON.parse(text); } catch { /* a plain message */ }
console.log(`Which Car  (${((Date.now() - began) / 1000).toFixed(1)} s)`);
if (out.isError || !r || r.error || !r.eventId) console.log(`  Refused: ${r?.error || r?.message || text}`);
else if (!r.reportsItMayExplain?.length) console.log('  Stored. It explains no open report.');
else for (const m of r.reportsItMayExplain) console.log(`  It may explain report ${m.issueKey}:\n${m.evidence.map((e) => `   - ${e}`).join('\n')}`);
console.log('');
