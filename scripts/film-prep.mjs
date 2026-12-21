#!/usr/bin/env node
// Prints what the demo film needs at the moment of recording (docs/demo/script.md): the arguments
// for the record-vehicle-event MCP call, and the captain's sentence for the help centre, both for a
// stop that started 20 minutes ago in San Francisco. It calls nothing and needs no credentials.
// scripts/live-test.mjs (step "film") rehearses the same take through filmTake().
//
//   node scripts/film-prep.mjs            # a stop that started 20 minutes ago
//   node scripts/film-prep.mjs 20:30      # a stop at 20:30 today, San Francisco time
import { pathToFileURL } from 'node:url';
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
    latitude: 37.75999, // about 18 m from Fire Station 7, 2300 Folsom St (DataSF City Facilities)
    longitude: -122.41535,
    resolution: 'field-technician',
    travelLane: true,
    trip: 'to-pickup',
    response: `${sfIso(startMs + 2 * MINUTE)}/${sfIso(startMs + 8 * MINUTE)}`,
  };
  const said = spokenTime(startMs + 7 * MINUTE, nowMs);
  const sentence = `One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes ${said}, and Engine 7 couldn't get out on a call.`;
  return { args, sentence, said };
}

function main() {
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
Then open the request in Jira as the agent: Yield reads it within about 10 seconds.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
