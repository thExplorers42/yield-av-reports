// The fleet's own records, kept in Forge storage: the vehicle registry (one KVS value) and vehicle
// events (a custom entity indexed by start time). In a real deployment the fleet's systems write
// events through the record-vehicle-event action or MCP tool.
import { kvs, WhereConditions, Sort } from '@forge/kvs';

const EVENTS = 'vehicle-event';
const FLEET_KEY = 'fleet-registry';

// Entity attributes declared in manifest.yml (app.storage.entities).
function toEntity(e) {
  return {
    eventId: e.eventId,
    fleetId: e.fleetId,
    type: e.type,
    start: e.start,
    end: e.end || e.start,
    synthetic: Boolean(e.synthetic),
    data: e,
  };
}

export async function putEvents(events) {
  let saved = 0;
  for (let i = 0; i < events.length; i += 20) {
    const chunk = events.slice(i, i + 20);
    const res = await kvs.batchSet(chunk.map((e) => ({ entityName: EVENTS, key: e.eventId, value: toEntity(e) })));
    saved += res?.successfulKeys?.length ?? chunk.length;
    if (res?.failedKeys?.length) console.warn('yield events not saved', JSON.stringify(res.failedKeys.slice(0, 3)));
  }
  return saved;
}

export async function putEvent(e) {
  await kvs.entity(EVENTS).set(e.eventId, toEntity(e));
  return e;
}

export async function getEvent(eventId) {
  const v = await kvs.entity(EVENTS).get(eventId);
  return v?.data || null;
}

/** Events that started between two instants (ISO strings sort by time). */
export async function eventsBetween(fromIso, toIso, max = 500) {
  const out = [];
  let cursor;
  do {
    let q = kvs.entity(EVENTS).query().index('by-start').where(WhereConditions.between(fromIso, toIso)).limit(100);
    if (cursor) q = q.cursor(cursor);
    const page = await q.getMany();
    for (const r of page.results) out.push(r.value.data);
    cursor = page.nextCursor;
  } while (cursor && out.length < max);
  return out;
}

/** The most recent events, newest first. */
export async function recentEvents(limit = 50) {
  const page = await kvs.entity(EVENTS).query().index('by-start').where(WhereConditions.lessThanEqualTo('9999'))
    .sort(Sort.DESC).limit(limit).getMany();
  return page.results.map((r) => r.value.data);
}

export async function deleteEvents(eventIds) {
  for (let i = 0; i < eventIds.length; i += 20) {
    await kvs.batchDelete(eventIds.slice(i, i + 20).map((key) => ({ entityName: EVENTS, key })));
  }
}

export async function getFleet() {
  return (await kvs.get(FLEET_KEY)) || [];
}

export async function setFleet(fleet) {
  await kvs.set(FLEET_KEY, fleet);
}

export async function vehicleById(fleetId) {
  return (await getFleet()).find((v) => v.fleetId === fleetId) || null;
}

// Small settings and status values.
export async function getSetting(key, fallback = null) {
  const v = await kvs.get(`setting-${key}`);
  return v === undefined ? fallback : v;
}

export async function setSetting(key, value) {
  await kvs.set(`setting-${key}`, value);
}
