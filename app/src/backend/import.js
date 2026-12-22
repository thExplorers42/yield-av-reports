// The setup page's CSV import: preview, import, and remove what was imported.
import { searchIssues, PROPERTY } from './jira.js';
import { getDesk, getProfile } from './desk.js';
import { analyzeIssue, UserError } from './reports.js';
import { putEvents, deleteEvents, eventsBetween, getFleet, setFleet, getSetting, setSetting } from './store.js';
import { parseFleetCsv } from '../lib/fleet-csv.js';
import { reportsForEvent } from '../lib/match.js';
import { clock } from '../lib/time.js';

const IDS = 'imported-events';

async function read(payload) {
  const [registry, profile] = await Promise.all([getFleet(), getProfile()]);
  const parsed = parseFleetCsv(payload, { registry, tz: profile.tz });
  if (parsed.events.length) {
    // A stop the fleet already sent some other way is left as it is.
    const starts = parsed.events.map((e) => e.start).sort();
    const there = new Set((await eventsBetween(starts[0], starts.at(-1), 2000)).filter((e) => !e.imported).map((e) => e.eventId));
    const again = parsed.events.filter((e) => there.has(e.eventId)).length;
    if (again) parsed.problems.push(`Stops: ${again} already recorded, left as ${again === 1 ? 'it is' : 'they are'}.`);
    parsed.events = parsed.events.filter((e) => !there.has(e.eventId));
  }
  return { ...parsed, registry, tz: profile.tz };
}

export async function previewImport(payload) {
  const { vehicles, events, problems, tz } = await read(payload);
  return {
    vehicles: vehicles.length,
    stops: events.length,
    problems: problems.slice(0, 20),
    moreProblems: Math.max(0, problems.length - 20),
    sample: events.slice(0, 5).map((e) => ({ id: e.eventId, fleetId: e.fleetId, when: `${e.start.slice(0, 10) && new Date(e.start).toLocaleDateString('en-GB', { timeZone: tz, day: 'numeric', month: 'short', year: 'numeric' })}, ${clock(e.start, tz)}–${clock(e.end, tz)}`, where: `${e.lat.toFixed(5)}, ${e.lon.toFixed(5)}`, resolution: e.resolution })),
    sampleVehicles: vehicles.slice(0, 5).map((v) => v.fleetId),
  };
}

export async function runImport(payload) {
  const { vehicles, events, registry } = await read(payload);
  if (!vehicles.length && !events.length) throw new UserError('There is nothing to import. Check the rows and preview again.');
  if (vehicles.length) {
    const fresh = new Set(vehicles.map((v) => v.fleetId));
    await setFleet([...registry.filter((v) => !fresh.has(v.fleetId)), ...vehicles]);
  }
  // Remembered before they are saved, so Remove finds every one even if saving stops half way.
  await setSetting(IDS, [...new Set([...(await getSetting(IDS, [])), ...events.map((e) => e.eventId)])]);
  await putEvents(events);

  // Open reports these stops may explain are matched again, as when the fleet sends a stop itself.
  const desk = await getDesk();
  const hits = new Map();
  if (desk?.projectKey && events.length) {
    const issues = await searchIssues(`project = "${desk.projectKey}" AND issuetype not in subTaskIssueTypes() AND statusCategory != Done AND created >= -7d ORDER BY created DESC`, { fields: ['summary'], properties: [PROPERTY], max: 100 });
    const open = issues.map((i) => ({ issueKey: i.key, a: i.properties?.[PROPERTY] })).filter((r) => r.a && !r.a.confirmed).map((r) => ({ issueKey: r.issueKey, facts: r.a.facts }));
    for (const e of events) for (const h of reportsForEvent(e, open)) if (!hits.has(h.issueKey)) hits.set(h.issueKey, e);
  }
  const matched = [...hits.keys()].slice(0, 5);
  for (const key of matched) {
    await analyzeIssue(key, { reason: 'new-event', log: { at: new Date().toISOString(), action: 'new-event', by: null, detail: `${hits.get(key).fleetId}, from the imported stop log` } });
  }
  console.log('yield import', JSON.stringify({ vehicles: vehicles.length, events: events.length, matched: matched.length }));
  return { vehicles: vehicles.length, stops: events.length, matched };
}

export async function removeImport() {
  const [registry, ids] = await Promise.all([getFleet(), getSetting(IDS, [])]);
  const kept = registry.filter((v) => !v.imported);
  await deleteEvents(ids);
  await setFleet(kept);
  await setSetting(IDS, []);
  console.log('yield import removed', JSON.stringify({ vehicles: registry.length - kept.length, events: ids.length }));
  return { vehicles: registry.length - kept.length, stops: ids.length };
}

export async function importCounts(registry) {
  return { vehicles: registry.filter((v) => v.imported).length, stops: (await getSetting(IDS, [])).length };
}
