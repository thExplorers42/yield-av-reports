#!/usr/bin/env node
// Prints what the demo film needs at the moment of recording (docs/demo/script.md): the arguments
// for the record-vehicle-event MCP call, and the captain's sentence for the help centre, both for a
// stop that started 20 minutes ago in San Francisco. It calls nothing and needs no credentials, except with "raise".
// scripts/live-test.mjs (step "film") rehearses the same take through filmTake().
//
//   node scripts/film-prep.mjs            # a stop that started 20 minutes ago
//   node scripts/film-prep.mjs 20:30      # a stop at 20:30 today, San Francisco time
//   node scripts/film-prep.mjs raise [reporter's name or email]
//                                         # raises the captain's report on the AVR desk (scripts/jira.sh)
//                                         # and saves the matching stop for scripts/fleet-agent.sh and fleet-checkin.mjs
//   node scripts/film-prep.mjs rehearse [reporter's name or email]
//                                         # the same with another street and car, so the film's own place stays clear
//   node scripts/film-prep.mjs reset [--yes]
//                                         # lists (with --yes, deletes) every AVR report after AVR-49, with its
//                                         # filings, so the desk is back to its starting state, and removes
//                                         # any fleet rows imported on the setup page
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spokenTime } from '../app/src/lib/demo.js';

const TZ = 'America/Los_Angeles';
const MINUTE = 60000;

/** Parts of a moment in San Francisco, and its UTC offset ("-08:00"). */
function local(ms) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'longOffset',
  }).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  const offset = parts.timeZoneName === 'GMT' ? '+00:00' : parts.timeZoneName.replace('GMT', '');
  return { ...parts, offset };
}

/** An ISO date-time in San Francisco time, as a fleet system would send it. */
const sfIso = (ms) => {
  const p = local(ms);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00${p.offset}`;
};

/**
 * The film's take: TW-0412 stops across Fire Station 7's driveway for 9 minutes, a field technician
 * is sent after 2 minutes and arrives after 8; the captain's sentence names the moment 7 minutes in.
 */
export function filmTake(startMs, nowMs = Date.now()) {
  const args = {
    fleetId: 'TW-0412',
    type: 'stop',
    start: sfIso(startMs),
    end: sfIso(startMs + 9 * MINUTE),
    latitude: 37.76046, // 19th St, across the station's driveway (2022 aerial photo); 73 m from DataSF's point in the yard
    longitude: -122.41513,
    resolution: 'field-technician',
    travelLane: true,
    trip: 'to-pickup',
    response: `${sfIso(startMs + 2 * MINUTE)}/${sfIso(startMs + 8 * MINUTE)}`,
  };
  const said = spokenTime(startMs + 7 * MINUTE, nowMs);
  const sentence = `One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes ${said}, and Engine 7 couldn't get out on a call.`;
  return { args, sentence, said };
}

/** Raises the captain's report on the AVR desk, with no vehicle event behind it yet (through scripts/jira.sh). */
function raise(who, rehearsal = false) {
  const jira = (...a) => JSON.parse(execFileSync(fileURLToPath(new URL('./jira.sh', import.meta.url)), a, { encoding: 'utf8' }));
  const now = Math.floor(Date.now() / MINUTE) * MINUTE;
  let { args, sentence } = filmTake(now - 11 * MINUTE, now);
  if (rehearsal) {
    args = { ...args, fleetId: 'TW-0277', latitude: 37.77592, longitude: -122.43055 }; // Hayes St and Fillmore St
    sentence = `One of your cars sat in the middle of Hayes Street at Fillmore for about 8 minutes ${filmTake(now - 11 * MINUTE, now).said}, and Engine 5 couldn't get past on a call.`;
  }
  const desk = jira('GET', '/rest/servicedeskapi/servicedesk?limit=100').values.find((d) => d.projectKey === 'AVR');
  const type = jira('GET', `/rest/servicedeskapi/servicedesk/${desk.id}/requesttype`).values.find((t) => /emergency response/i.test(t.name));
  const people = jira('GET', `/rest/servicedeskapi/servicedesk/${desk.id}/customer?query=${encodeURIComponent(who)}`).values || [];
  if (!people.length) throw new Error('No such reporter on the desk. Add one in Which Car setup > Raise a report > Reporter.');
  const made = jira('POST', '/rest/servicedeskapi/request', JSON.stringify({
    serviceDeskId: desk.id, requestTypeId: type.id, requestFieldValues: { summary: sentence }, raiseOnBehalfOf: people[0].accountId,
  }));
  if (!made.issueKey) throw new Error(`Jira did not create the request: ${JSON.stringify(made).slice(0, 300)}`);
  const dev = fileURLToPath(new URL('../.dev/', import.meta.url));
  fs.mkdirSync(dev, { recursive: true });
  fs.writeFileSync(`${dev}film-take.json`, JSON.stringify(args));
  const t = (iso) => iso.slice(11, 16);
  const help = args.response.split('/');
  const day = new Date(args.start).toLocaleDateString('en-GB', { timeZone: TZ, day: 'numeric', month: 'long' });
  const ask = `${args.fleetId} is moving again. It stopped at ${args.latitude}, ${args.longitude} from ${t(args.start)} to ${t(args.end)} on ${day} San Francisco time, in a travel lane, on its way to a pickup. We sent a field technician at ${t(help[0])}, who got there at ${t(help[1])} and drove it away. Please log the stop with Which Car. Does it explain anyone's report?`;
  fs.writeFileSync(`${dev}film-ask.txt`, ask);
  console.log(`Raised ${made.issueKey}: ${sentence}
Wait 20 seconds, then open it. It should say "No fleet vehicle was there".

Then start the fleet's own AI, Claude Code, connected to the Atlassian MCP server:

  scripts/fleet-agent.sh

and give it this:

${ask}

(The same call without an AI: node scripts/fleet-checkin.mjs)`);
}

const KEEP = 49; // the starting state is AVR-41 to AVR-49

/** Moves the last take's stop out of the way, as a drive past Ocean Beach, so the next take starts with no car nearby. */
export function clearTake(args) {
  const event = { fleetId: args.fleetId, type: 'passed', start: args.start, latitude: 37.7599, longitude: -122.5107 };
  return JSON.parse(execFileSync('node', [fileURLToPath(new URL('../../tools/mcp-client/client.mjs', import.meta.url)), 'https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1', 'call', 'record-vehicle-event', JSON.stringify(event)], { encoding: 'utf8' }));
}

/** Puts the AVR desk back to its starting state. */
function reset(yes) {
  const jira = (...a) => execFileSync(fileURLToPath(new URL('./jira.sh', import.meta.url)), a, { encoding: 'utf8' });
  const found = JSON.parse(jira('GET', `/rest/api/3/search/jql?jql=${encodeURIComponent('project = AVR ORDER BY key ASC')}&fields=summary,parent&maxResults=100`)).issues || [];
  const extra = found.filter((i) => Number(i.key.split('-')[1]) > KEEP && !i.fields.parent);
  const kept = found.filter((i) => Number(i.key.split('-')[1]) <= KEEP).map((i) => i.key);
  for (const i of extra) {
    if (yes) jira('DELETE', `/rest/api/3/issue/${i.key}?deleteSubtasks=true`);
    console.log(`${yes ? 'Deleted' : 'Would delete'} ${i.key}: ${i.fields.summary.slice(0, 80)}`);
  }
  console.log(extra.length ? (yes ? 'Done.' : 'Run again with --yes to delete these and their filings.') : 'Nothing to delete.');
  const take = fileURLToPath(new URL('../.dev/film-take.json', import.meta.url));
  if (yes && fs.existsSync(take)) {
    const out = clearTake(JSON.parse(fs.readFileSync(take, 'utf8')));
    if (out.isError || out.structuredContent?.error) console.log(`The last take's stop could not be moved: ${out.content?.[0]?.text}`);
    else { fs.rmSync(take); console.log("Moved the last take's stop away from the fire station."); }
  }
  if (yes) {
    const at = (p) => fileURLToPath(new URL(p, import.meta.url));
    try { process.stdout.write(execFileSync(at('../../tools/pw'), [at('./remove-import.mjs')], { encoding: 'utf8', timeout: 90000 })); } catch (e) { console.log(`Imported fleet rows not checked: ${String(e.message).split('\n')[0]}. In Which Car setup > Fleet, press Remove imported rows if it is there.`); }
  }
  console.log(`Starting reports on the desk: ${kept.join(', ')}`);
}

function main() {
  if (process.argv[2] === 'raise' || process.argv[2] === 'rehearse') { raise(process.argv[3] || 'Captain, Station 7', process.argv[2] === 'rehearse'); return; }
  if (process.argv[2] === 'reset') { reset(process.argv.includes('--yes')); return; }
  const now = Math.floor(Date.now() / MINUTE) * MINUTE;
  let start = now - 20 * MINUTE;
  const at = process.argv[2];
  if (at) {
    const m = at.match(/^(\d{1,2}):(\d{2})$/);
    if (!m) {
      console.error('Give the start as HH:MM, San Francisco time, for example 20:30.');
      process.exit(1);
    }
    // Walk back from now, minute by minute, to the last time the San Francisco clock showed HH:MM.
    let t = now;
    for (let i = 0; i < 24 * 60; i += 1, t -= MINUTE) {
      const p = local(t);
      if (Number(p.hour) === Number(m[1]) && Number(p.minute) === Number(m[2])) break;
    }
    start = t;
  }
  if (start + 9 * MINUTE > now) {
    console.error('The stop has to be over before the report is written. Pick a start at least 9 minutes ago.');
    process.exit(1);
  }
  const { args, sentence, said } = filmTake(start, Date.now());
  const today = local(now);
  console.log(`Film prep, San Francisco time now ${today.hour}:${today.minute} (${today.day}/${today.month}/${today.year})

1. MCP client, tool record-vehicle-event, arguments:

${JSON.stringify(args, null, 2)}

2. Help centre, as the demo reporter, request type "A vehicle blocked an emergency response":

${sentence}

Raise the request before midnight San Francisco time, or "${said.split(' around')[0]}" stops being true.
Then open the request in Jira as the agent: Which Car reads it within about 10 seconds.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
