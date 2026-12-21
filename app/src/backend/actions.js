// Rovo actions, also exposed as MCP tools (rovo:mcp). Each one logs a line, so `forge logs` shows
// when an agent or an MCP client used it. Reads only return reports the caller can see. The one
// write a person makes through the agent (confirming a vehicle) is asked for first by the agent and
// recorded on the work item; recording a fleet event comes from the fleet's own systems.
import { route } from '@forge/api';
import api from '@forge/api';
import { getProperty, searchIssues, PROPERTY } from './jira.js';
import { analyzeIssue, confirmVehicle, draftFor, UserError } from './reports.js';
import { listFilings } from './filings.js';
import { getDesk } from './desk.js';
import { putEvent, getEvent, vehicleById } from './store.js';
import { reportsForEvent, resolutionText } from '../lib/match.js';
import { geocode, distanceMetres } from '../lib/geo.js';
import { clock, localParts, DEFAULT_TZ } from '../lib/time.js';
import { FACT_LABELS } from '../lib/analyze.js';

const KEY_RE = /^[A-Z][A-Z0-9_]+-\d+$/;

function surface(payload) {
  return payload?.context?.jira ? 'rovo-in-jira' : payload?.context ? 'rovo' : 'mcp-or-chat';
}

function log(action, payload, context, extra = {}) {
  console.log(`yield action ${action}`, JSON.stringify({ surface: surface(payload), caller: context?.principal?.accountId ? 'user' : 'unknown', ...extra }));
}

function issueKeyFrom(payload) {
  const key = String(payload?.issueKey || payload?.context?.jira?.issueKey || '').trim().toUpperCase();
  if (!KEY_RE.test(key)) throw new UserError('Give the work item key of a report, for example AVR-12.');
  return key;
}

/**
 * Can the caller see this work item? Asked as the user. MCP clients outside Atlassian may have no
 * user consent for the app; then only a signed-in principal is accepted, and reads go as the app.
 */
async function callerCanSee(issueKey, context) {
  try {
    const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary`, { headers: { Accept: 'application/json' } });
    if (res.ok) return true;
    if (res.status === 404 || res.status === 403) return false;
    return Boolean(context?.principal?.accountId);
  } catch {
    return Boolean(context?.principal?.accountId);
  }
}

async function searchAsCaller(jql, opts) {
  try {
    return await searchIssues(jql, { ...opts, who: 'user' });
  } catch (e) {
    if (e.status === 400) throw e;
    return searchIssues(jql, { ...opts, who: 'app' });
  }
}

function factLine(f) {
  const label = FACT_LABELS[f.key] || f.key;
  const value = typeof f.value === 'boolean' ? (f.value ? 'yes' : 'no') : f.value;
  return { fact: label, value, quote: f.quote || null, source: f.source, needsCheck: Boolean(f.disputed) };
}

function dutyLine(d, filings) {
  return {
    duty: d.title,
    regulator: d.regulator,
    status: d.status,
    due: d.due ? d.due.label : null,
    late: Boolean(d.late),
    why: d.reasons,
    rule: (d.quotes || []).map((q) => ({ cite: q.cite, url: q.url })),
    filing: filings?.[d.id]?.key || null,
  };
}

/** A report's analysis in plain fields: facts with quotes, the vehicle, and what it requires. */
async function getReportAnalysisBody(payload, context) {
  const issueKey = issueKeyFrom(payload);
  log('get-report-analysis', payload, context, { issueKey });
  if (!(await callerCanSee(issueKey, context))) return { error: `You cannot see ${issueKey}, or it does not exist.` };
  const a = await getProperty(issueKey, PROPERTY);
  if (!a) return { issueKey, status: 'Yield has not read this report yet.' };
  const required = a.duties.filter((d) => d.status === 'required');
  const vehicle = a.confirmed
    ? { state: 'confirmed', fleetId: a.confirmed.fleetId, event: a.confirmedEvent ? describeEvent(a.confirmedEvent) : null, syntheticData: Boolean(a.confirmedEvent?.synthetic) }
    : {
      state: a.candidates.length ? 'needs confirmation by a person' : 'no vehicle of ours found',
      searched: `within ${a.searched.metres} m and ${a.searched.minutes} minutes of the place and time in the report (${a.searched.events} fleet events checked)`,
      candidates: a.candidates.map((c) => ({ fleetId: c.fleetId, eventId: c.eventId, strength: c.confidence, score: c.score, evidence: c.reasons, syntheticData: Boolean(c.summary?.synthetic) })),
    };
  return {
    issueKey,
    headline: headline(issueKey, a),
    reporterWrote: a.report?.text || null,
    readBy: a.extractor,
    facts: a.facts.filter((f) => !['reporterRole'].includes(f.key)).map(factLine),
    vehicle,
    required: required.map((d) => dutyLine(d, a.filings)),
    toCheck: a.duties.filter((d) => d.status === 'check').map((d) => dutyLine(d, a.filings)),
    notRequired: a.duties.filter((d) => d.status === 'not-required').map((d) => ({ duty: d.title, why: d.reasons[0] })),
    replySent: Boolean(a.reply?.at),
    note: 'Times are Pacific. Yield prepares filings and drafts; people confirm the vehicle, submit filings and send replies.',
  };
}

function headline(issueKey, a) {
  const req = a.duties.filter((d) => d.status === 'required');
  const first = req.filter((d) => d.due).sort((x, y) => (x.due.at < y.due.at ? -1 : 1))[0];
  const vehicle = a.confirmed ? `vehicle ${a.confirmed.fleetId} confirmed` : a.candidates.length ? `best match ${a.candidates[0].fleetId} (${a.candidates[0].confidence}), not yet confirmed` : 'no vehicle of ours found nearby';
  const duties = req.length ? `${req.length} filing${req.length === 1 ? '' : 's'} required${first ? `, the first due ${first.due.label.replace(/^by /, '')}` : ''}` : 'no filings required';
  return `${issueKey}: ${vehicle}; ${duties}.`;
}

function describeEvent(e) {
  const span = e.end && e.end !== e.start ? `${clock(e.start)}–${clock(e.end)}` : clock(e.start);
  return { type: e.type, when: `${e.start.slice(0, 10)} ${span} Pacific`, latitude: e.lat, longitude: e.lon, afterwards: e.resolution ? resolutionText(e.resolution) : null };
}

/** Open filings by deadline, optionally only those due within N days or for one regulator. */
async function listDueFilingsBody(payload, context) {
  const withinDays = Number(payload?.withinDays) > 0 ? Number(payload.withinDays) : null;
  const regulator = String(payload?.regulator || '').trim().toLowerCase();
  log('list-due-filings', payload, context, { withinDays, regulator: regulator || null });
  let result;
  try {
    result = await listFilings({ who: 'user' });
  } catch {
    if (!context?.principal?.accountId) return { error: 'Sign in to see filings.' };
    result = await listFilings({ who: 'app' });
  }
  const today = Date.now();
  const rows = result.filings
    .filter((f) => !regulator || String(f.regulator).toLowerCase().includes(regulator))
    .map((f) => ({ ...f, daysLeft: f.due?.at ? Math.ceil((Date.parse(f.due.at) - today) / 86400000) : null }))
    .filter((f) => withinDays == null || (f.daysLeft != null && f.daysLeft <= withinDays));
  return {
    projectKey: result.projectKey,
    count: rows.length,
    filings: rows.map((f) => ({
      key: f.key, title: f.title, regulator: f.regulator, due: f.due?.label || null, daysLeft: f.daysLeft, late: f.late,
      report: f.parent, vehicle: f.fleetId, cellsAPersonMustFill: f.openCells, syntheticData: f.synthetic,
    })),
    regulatorFiles: result.packages.map((p) => ({ file: p.name, period: p.label, due: p.due?.label || null, filings: p.filings.length, cellsAPersonMustFill: p.openCells })),
  };
}

/** A reply draft for the reporter. It is never sent from here. */
async function draftReporterReplyBody(payload, context) {
  const issueKey = issueKeyFrom(payload);
  log('draft-reporter-reply', payload, context, { issueKey });
  if (!(await callerCanSee(issueKey, context))) return { error: `You cannot see ${issueKey}, or it does not exist.` };
  const { text, basis, analysis } = await draftFor(issueKey);
  return {
    issueKey,
    draft: text,
    basedOn: basis,
    vehicleConfirmed: Boolean(analysis.confirmed),
    notSent: 'Yield never sends replies. A person edits this draft and sends it from the report panel, so the reporter gets it by email.',
  };
}

/** Record a person's confirmation of the vehicle. The agent asks the person before calling this. */
async function confirmVehicleMatchBody(payload, context) {
  const issueKey = issueKeyFrom(payload);
  const fleetId = String(payload?.fleetId || '').trim().toUpperCase();
  log('confirm-vehicle-match', payload, context, { issueKey, fleetId });
  if (!(await callerCanSee(issueKey, context))) return { error: `You cannot see ${issueKey}, or it does not exist.` };
  const a = await getProperty(issueKey, PROPERTY);
  if (!a) return { error: 'Yield has not read this report yet.' };
  const candidate = (a.candidates || []).find((c) => (payload?.eventId && c.eventId === payload.eventId) || c.fleetId === fleetId);
  if (!candidate) return { error: `${fleetId || 'That vehicle'} is not among the candidates for ${issueKey}. Candidates: ${(a.candidates || []).map((c) => c.fleetId).join(', ') || 'none'}.` };
  const next = await confirmVehicle(issueKey, candidate.eventId, { accountId: context?.principal?.accountId || null, via: 'rovo' });
  const req = next.duties.filter((d) => d.status === 'required');
  return {
    issueKey,
    confirmed: candidate.fleetId,
    required: req.map((d) => ({ duty: d.title, due: d.due?.label || null })),
    nextStep: 'Open the report panel to create the filings and send the reply.',
    undo: 'Use "Undo" next to the vehicle in the report panel.',
  };
}

const TYPES = ['stop', 'remote-assistance', 'collision', 'emergency-yield', 'passed'];
const RESOLUTIONS = ['resumed', 'remote-guidance', 'remote-driver', 'field-technician', 'first-responder', 'towed'];

function eventIdFor(fleetId, startIso) {
  const p = localParts(startIso, DEFAULT_TZ);
  const pad = (n) => String(n).padStart(2, '0');
  return `${fleetId}-${p.year}${pad(p.month)}${pad(p.day)}-${pad(p.hour)}${pad(p.minute)}`;
}

/** A vehicle event from the fleet's own systems; returns the open reports it may explain. */
async function recordVehicleEventBody(payload, context) {
  const fleetId = String(payload?.fleetId || '').trim().toUpperCase();
  const type = String(payload?.type || '').trim().toLowerCase();
  log('record-vehicle-event', payload, context, { fleetId, type });
  const start = new Date(payload?.start || '');
  const end = payload?.end ? new Date(payload.end) : start;
  const lat = Number(payload?.latitude);
  const lon = Number(payload?.longitude);
  const problems = [];
  if (!/^[A-Z0-9-]{2,20}$/.test(fleetId)) problems.push('fleetId, such as TW-0412');
  if (!TYPES.includes(type)) problems.push(`type, one of ${TYPES.join(', ')}`);
  if (Number.isNaN(start.getTime())) problems.push('start, an ISO date-time such as 2026-12-21T14:03:00-08:00');
  if (Number.isNaN(end.getTime()) || end < start) problems.push('end, after start');
  if (!(lat > 37.6 && lat < 37.9 && lon > -122.6 && lon < -122.3)) problems.push('latitude and longitude in San Francisco');
  const resolution = payload?.resolution ? String(payload.resolution).trim().toLowerCase() : null;
  if (resolution && !RESOLUTIONS.includes(resolution)) problems.push(`resolution, one of ${RESOLUTIONS.join(', ')}`);
  if (problems.length) return { error: `Check: ${problems.join('; ')}.` };

  const vehicle = await vehicleById(fleetId);
  const event = {
    eventId: eventIdFor(fleetId, start.toISOString()),
    fleetId,
    type,
    start: start.toISOString(),
    end: end.toISOString(),
    lat: Math.round(lat * 1e6) / 1e6,
    lon: Math.round(lon * 1e6) / 1e6,
    inService: payload?.inService === undefined ? true : Boolean(payload.inService),
    travelLane: payload?.travelLane === undefined ? type === 'stop' : Boolean(payload.travelLane),
    passengerPresent: Boolean(payload?.passengerPresent),
    resolution,
    adsEngaged: true,
    synthetic: Boolean(vehicle?.synthetic),
    source: 'Recorded by the fleet through the record-vehicle-event tool',
    note: payload?.note ? String(payload.note).slice(0, 300) : null,
  };
  const existed = Boolean(await getEvent(event.eventId));
  await putEvent(event);

  // Which open reports might this explain? Same matcher, the other way round.
  const desk = await getDesk();
  let explains = [];
  if (desk?.projectKey) {
    const issues = await searchIssues(`project = "${desk.projectKey}" AND issuetype not in subTaskIssueTypes() AND statusCategory != Done AND created >= -7d ORDER BY created DESC`, { fields: ['summary'], properties: [PROPERTY], max: 100 });
    const reports = issues
      .map((i) => ({ issueKey: i.key, a: i.properties?.[PROPERTY] }))
      .filter((r) => r.a && !r.a.confirmed && !(r.a.rejected || []).includes(event.eventId))
      .map((r) => ({ issueKey: r.issueKey, facts: r.a.facts }));
    explains = reportsForEvent(event, reports).slice(0, 5);
    for (const hit of explains) {
      await analyzeIssue(hit.issueKey, { reason: 'new-event', log: { at: new Date().toISOString(), action: 'new-event', by: null, detail: `${event.fleetId} ${event.type}, ${clock(event.start)}–${clock(event.end)}` } });
    }
  }
  console.log('yield event recorded', JSON.stringify({ eventId: event.eventId, updated: existed, explains: explains.map((h) => h.issueKey) }));
  return {
    eventId: event.eventId,
    stored: existed ? 'updated' : 'created',
    syntheticData: event.synthetic,
    reportsItMayExplain: explains.map((h) => ({ issueKey: h.issueKey, score: h.score, evidence: h.reasons })),
    note: explains.length ? 'Each report now lists this vehicle as a candidate. A person confirms it in the report panel.' : 'No open report from the last 7 days fits this event.',
  };
}

/** Reports near a place (and time): for fleet operations checking what the public said. */
async function findReportsNearBody(payload, context) {
  const placeText = String(payload?.place || '').trim();
  const lat = payload?.latitude != null ? Number(payload.latitude) : null;
  const lon = payload?.longitude != null ? Number(payload.longitude) : null;
  const withinMetres = Math.min(2000, Math.max(50, Number(payload?.withinMetres) || 250));
  const days = Math.min(90, Math.max(1, Number(payload?.days) || 14));
  log('find-reports-near', payload, context, { hasPlace: Boolean(placeText), hasPoint: lat != null, withinMetres, days });
  let point = null;
  let placeLabel = null;
  if (lat != null && lon != null && !Number.isNaN(lat) && !Number.isNaN(lon)) {
    point = [lon, lat];
    placeLabel = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  } else if (placeText) {
    const g = geocode(placeText);
    if (!g) return { error: `Yield could not place "${placeText}" in San Francisco. Try a corner ("Mission and 24th"), an address or a fire station.` };
    point = g.point;
    placeLabel = g.label;
  } else {
    return { error: 'Give a place (such as "Valencia and 17th") or a latitude and longitude.' };
  }
  const desk = await getDesk();
  if (!desk?.projectKey) return { error: 'The report desk is not set up yet.' };
  const at = payload?.at ? Date.parse(payload.at) : null;
  const issues = await searchAsCaller(`project = "${desk.projectKey}" AND issuetype not in subTaskIssueTypes() AND created >= -${days}d ORDER BY created DESC`, { fields: ['summary', 'status', 'created'], properties: [PROPERTY], max: 200 });
  const out = [];
  for (const i of issues) {
    const a = i.properties?.[PROPERTY];
    const place = a?.facts?.find((f) => f.key === 'place' && f.point);
    if (!place) continue;
    const d = distanceMetres(point, place.point);
    if (d > withinMetres) continue;
    const time = a.facts.find((f) => f.key === 'time');
    if (at && time && !(Date.parse(time.start) - 3600e3 <= at && at <= Date.parse(time.end) + 3600e3)) continue;
    out.push({
      issueKey: i.key, summary: i.fields.summary, status: i.fields.status?.name, metres: Math.round(d), place: place.value,
      reportedTime: time?.value || null, vehicle: a.confirmed?.fleetId || null, state: a.index?.state || null,
    });
  }
  out.sort((x, y) => x.metres - y.metres);
  return { near: placeLabel, withinMetres, days, count: out.length, reports: out.slice(0, 25) };
}

/**
 * Agents and MCP clients get problems back as data they can relay, never as a thrown error. A
 * person's mistake (a bad key) gets its own message; anything else is logged for the admin.
 */
function politely(name, fn) {
  return async (payload, context) => {
    try {
      return await fn(payload, context);
    } catch (e) {
      if (e instanceof UserError) return { error: e.message };
      console.error(`yield action ${name} failed`, String(e?.stack || e).slice(0, 600));
      return { error: 'Yield could not finish this just now. Try again; if it keeps failing, the app logs have the details.' };
    }
  };
}

export const getReportAnalysis = politely('get-report-analysis', getReportAnalysisBody);
export const listDueFilings = politely('list-due-filings', listDueFilingsBody);
export const draftReporterReply = politely('draft-reporter-reply', draftReporterReplyBody);
export const confirmVehicleMatch = politely('confirm-vehicle-match', confirmVehicleMatchBody);
export const recordVehicleEvent = politely('record-vehicle-event', recordVehicleEventBody);
export const findReportsNear = politely('find-reports-near', findReportsNearBody);
