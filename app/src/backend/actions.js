// Rovo actions, also exposed as MCP tools (rovo:mcp). Each one logs a line, so `forge logs` shows
// when an agent or an MCP client used it. Reads only return what the caller can see in Jira, checked
// as the caller; when that check cannot be made, nothing is read (never a read as the app instead).
// The writes a person makes through the agent (confirming a vehicle, creating filings) are asked for
// first by the agent, reviewed on Rovo's own card, and recorded on the work item; fleet events come from the fleet's own systems, signed in as
// an administrator of the desk, and only for vehicles in the fleet registry.
import { route } from '@forge/api';
import { getProperty, searchIssues, jira, PROPERTY } from './jira.js';
import { analyzeIssue, confirmVehicle, createFilings, draftFor, UserError } from './reports.js';
import { listFilings } from './filings.js';
import { getDesk, getProfile } from './desk.js';
import { putEvent, getEvent, vehicleById } from './store.js';
import { eventWhen } from './view.js';
import { reportsForEvent, resolutionText } from '../lib/match.js';
import { geocode, distanceMetres } from '../lib/geo.js';
import { clock } from '../lib/time.js';
import { parseFleetEvent, senderRefusal, vehicleRefusal } from '../lib/fleet-event.js';
import { FACT_LABELS } from '../lib/analyze.js';
import { filingPlan } from '../lib/filing-plan.js';
import { callSurface, contextKeys } from '../lib/caller.js';

const KEY_RE = /^[A-Z][A-Z0-9_]+-\d+$/;

// surface says whether Rovo or an MCP client made the call (lib/caller.js); contextKeys shows what that was based on.
function log(action, payload, context, extra = {}) {
  console.log(`yield action ${action}`, JSON.stringify({
    surface: callSurface(payload), contextKeys: contextKeys(payload), caller: context?.principal?.accountId ? 'user' : 'unknown', ...extra,
  }));
}

function issueKeyFrom(payload) {
  const key = String(payload?.issueKey || payload?.context?.jira?.issueKey || '').trim().toUpperCase();
  if (!KEY_RE.test(key)) throw new UserError('Give the work item key of a report, for example AVR-12.');
  return key;
}

/** Why a check made as the caller could not be made. Logged with the status only, never the caller. */
function notCheckedError(e, what) {
  console.warn('yield access check failed', JSON.stringify({ what, name: e?.name || null, status: e?.status || null }));
  if (e?.name === 'NEEDS_AUTHENTICATION_ERR') {
    return `Which Car needs your permission to work as you in Jira first: open a report on the desk in Jira, allow access when asked, then try again. Nothing was ${what === 'permissions' ? 'stored' : 'read'}.`;
  }
  return `Which Car could not check ${what === 'permissions' ? 'your permissions' : `what you can see (${what})`} in Jira just now, so nothing was ${what === 'permissions' ? 'stored' : 'read'}. Try again.`;
}

/**
 * Can the caller see this work item? Asked as the caller. 404 and 403 are a plain no; any other
 * failure is an error, so a read never falls back to the app's own access.
 * @returns {Promise<string|null>} the error to return, or null when the caller can see it
 */
async function cannotSee(issueKey) {
  try {
    await jira.get(route`/rest/api/3/issue/${issueKey}?fields=summary`, 'user');
    return null;
  } catch (e) {
    if (e?.status === 404 || e?.status === 403) return `You cannot see ${issueKey}, or it does not exist.`;
    return notCheckedError(e, issueKey);
  }
}

/** A search as the caller, so it returns only work items they can see; no fallback to the app. */
async function searchAsCaller(jql, opts) {
  try {
    return { issues: await searchIssues(jql, { ...opts, who: 'user' }) };
  } catch (e) {
    if (e?.status === 400) throw e;
    return { error: notCheckedError(e, 'the desk') };
  }
}

/** Does the caller administer the desk project, or Jira itself? Asked as the caller. */
async function canAdministerDesk(projectKey) {
  const r = await jira.get(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=ADMINISTER_PROJECTS,ADMINISTER`, 'user');
  const p = r?.permissions || {};
  return Boolean(p.ADMINISTER_PROJECTS?.havePermission || p.ADMINISTER?.havePermission);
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
  const denied = await cannotSee(issueKey);
  if (denied) return { error: denied };
  const a = await getProperty(issueKey, PROPERTY);
  if (!a) return { issueKey, status: 'Which Car has not read this report yet.' };
  const { tz } = await getProfile();
  const required = a.duties.filter((d) => d.status === 'required');
  const vehicle = a.confirmed
    ? { state: 'confirmed', fleetId: a.confirmed.fleetId, event: a.confirmedEvent ? describeEvent(a.confirmedEvent, tz) : null, syntheticData: Boolean(a.confirmedEvent?.synthetic) }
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
    note: 'Times are Pacific. Which Car prepares filings and drafts; people confirm the vehicle, submit filings and send replies.',
  };
}

function headline(issueKey, a) {
  const req = a.duties.filter((d) => d.status === 'required');
  const first = req.filter((d) => d.due).sort((x, y) => (x.due.at < y.due.at ? -1 : 1))[0];
  const vehicle = a.confirmed ? `vehicle ${a.confirmed.fleetId} confirmed` : a.candidates.length ? `best match ${a.candidates[0].fleetId} (${a.candidates[0].confidence}), not yet confirmed` : 'no vehicle of ours found nearby';
  const duties = req.length ? `${req.length} filing${req.length === 1 ? '' : 's'} required${first ? `, the first due ${first.due.label.replace(/^by /, '')}` : ''}` : 'no filings required';
  return `${issueKey}: ${vehicle}; ${duties}.`;
}

/** The confirmed vehicle's event: its local date and times for people, its UTC instants for machines. */
function describeEvent(e, tz) {
  return {
    type: e.type,
    when: `${eventWhen(e, tz)} (Pacific time)`,
    start: e.start,
    end: e.end || e.start,
    latitude: e.lat,
    longitude: e.lon,
    afterwards: e.resolution ? resolutionText(e.resolution) : null,
  };
}

/** Open filings by deadline, optionally only those due within N days or for one regulator. */
async function listDueFilingsBody(payload, context) {
  const withinDays = Number(payload?.withinDays) > 0 ? Number(payload.withinDays) : null;
  const regulator = String(payload?.regulator || '').trim().toLowerCase();
  log('list-due-filings', payload, context, { withinDays, regulator: regulator || null });
  let result;
  try {
    result = await listFilings({ who: 'user' });
  } catch (e) {
    return { error: notCheckedError(e, 'the filings') };
  }
  const rows = result.filings
    .filter((f) => !regulator || String(f.regulator).toLowerCase().includes(regulator))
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
  const denied = await cannotSee(issueKey);
  if (denied) return { error: denied };
  const { text, basis, analysis } = await draftFor(issueKey);
  return {
    issueKey,
    draft: text,
    basedOn: basis,
    vehicleConfirmed: Boolean(analysis.confirmed),
    notSent: 'Which Car never sends replies. A person edits this draft and sends it from the report panel, so the reporter gets it by email.',
  };
}

/** Record a person's confirmation of the vehicle. The agent asks the person before calling this. */
async function confirmVehicleMatchBody(payload, context) {
  const issueKey = issueKeyFrom(payload);
  const fleetId = String(payload?.fleetId || '').trim().toUpperCase();
  log('confirm-vehicle-match', payload, context, { issueKey, fleetId });
  const denied = await cannotSee(issueKey);
  if (denied) return { error: denied };
  const a = await getProperty(issueKey, PROPERTY);
  if (!a) return { error: 'Which Car has not read this report yet.' };
  const candidate = (a.candidates || []).find((c) => (payload?.eventId && c.eventId === payload.eventId) || c.fleetId === fleetId);
  if (!candidate) return { error: `${fleetId || 'That vehicle'} is not among the candidates for ${issueKey}. Candidates: ${(a.candidates || []).map((c) => c.fleetId).join(', ') || 'none'}.` };
  const next = await confirmVehicle(issueKey, candidate.eventId, { accountId: context?.principal?.accountId || null, via: 'rovo' });
  const req = next.duties.filter((d) => d.status === 'required');
  return {
    issueKey,
    confirmed: candidate.fleetId,
    required: req.map((d) => ({ duty: d.title, due: d.due?.label || null })),
    nextStep: req.length ? 'Offer to create these filings with create-required-filings.' : 'No filings are required. Offer to draft the reply.',
    undo: 'Use "Undo confirmation" on the vehicle in the report panel.',
  };
}

/** Can the caller create work items in this project? Asked as the caller. */
async function canCreateIn(projectKey) {
  const r = await jira.get(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=CREATE_ISSUES`, 'user');
  return Boolean(r?.permissions?.CREATE_ISSUES?.havePermission);
}

/** Create the filings the report requires. The agent lists them and asks the person before calling this. */
async function createRequiredFilingsBody(payload, context) {
  const issueKey = issueKeyFrom(payload);
  log('create-required-filings', payload, context, { issueKey });
  const denied = await cannotSee(issueKey);
  if (denied) return { error: denied };
  const projectKey = issueKey.split('-')[0];
  try {
    if (!(await canCreateIn(projectKey))) return { error: `You do not have permission to create work items in ${projectKey}, so no filing was created.` };
  } catch (e) {
    return { error: notCheckedError(e, 'permissions') };
  }
  const a = await getProperty(issueKey, PROPERTY);
  if (!a) return { error: 'Which Car has not read this report yet.' };
  const { ids, already, waiting } = filingPlan(a);
  if (!ids.length) {
    return { issueKey, created: [], alreadyCreated: already, message: already.length ? 'Every required filing already exists.' : waiting ? 'No filing is required yet. Confirm the vehicle first.' : 'This report requires no filings.' };
  }
  const { created } = await createFilings(issueKey, ids, { accountId: context?.principal?.accountId || null, via: 'rovo' });
  return {
    issueKey,
    created: created.map((c) => ({ key: c.key, filing: c.title, due: c.due, preparedFile: c.fileName })),
    alreadyCreated: already,
    note: `${waiting ? 'The vehicle is not confirmed, so more filings may be needed once it is. ' : ''}Nothing was submitted: a person checks each row and submits it to the regulator.`,
    nextStep: a.reply?.at ? 'The reply was already sent.' : 'Offer to draft the reply to the reporter.',
  };
}

/**
 * A vehicle event from the fleet's own systems; returns the open reports it may explain. Refused, with
 * nothing stored, unless the caller administers the desk (or Jira) and the vehicle is in the registry.
 */
async function recordVehicleEventBody(payload, context) {
  const fleetId = String(payload?.fleetId || '').trim().toUpperCase().slice(0, 20);
  const outcome = (extra) => log('record-vehicle-event', payload, context, { fleetId, type: String(payload?.type || '').slice(0, 20), ...extra });
  const desk = await getDesk();
  let canAdminister = false;
  if (desk?.projectKey) {
    try {
      canAdminister = await canAdministerDesk(desk.projectKey);
    } catch (e) {
      outcome({ ok: false, refused: 'permission-check' });
      return { error: notCheckedError(e, 'permissions') };
    }
  }
  // The sender first, then the input, then the registry: a caller without the role learns nothing more.
  const notSender = senderRefusal({ deskKey: desk?.projectKey, canAdminister });
  if (notSender) { outcome({ ok: false, refused: desk?.projectKey ? 'not-an-admin' : 'no-desk' }); return { error: notSender }; }
  const parsed = parseFleetEvent(payload);
  if (parsed.error) { outcome({ ok: false, refused: 'input' }); return { error: parsed.error }; }
  const vehicle = await vehicleById(parsed.event.fleetId);
  const unknown = vehicleRefusal({ fleetId: parsed.event.fleetId, vehicle });
  if (unknown) { outcome({ ok: false, refused: 'unknown-vehicle' }); return { error: unknown }; }
  outcome({ ok: true });

  const event = { ...parsed.event, synthetic: Boolean(vehicle.synthetic) };
  const existed = Boolean(await getEvent(event.eventId));
  await putEvent(event);

  // Which open reports might this explain? Same matcher, the other way round.
  const issues = await searchIssues(`project = "${desk.projectKey}" AND issuetype not in subTaskIssueTypes() AND statusCategory != Done AND created >= -7d ORDER BY created DESC`, { fields: ['summary'], properties: [PROPERTY], max: 100 });
  const reports = issues
    .map((i) => ({ issueKey: i.key, a: i.properties?.[PROPERTY] }))
    .filter((r) => r.a && !r.a.confirmed && !(r.a.rejected || []).includes(event.eventId))
    .map((r) => ({ issueKey: r.issueKey, facts: r.a.facts }));
  const explains = reportsForEvent(event, reports).slice(0, 5);
  for (const hit of explains) {
    await analyzeIssue(hit.issueKey, { reason: 'new-event', log: { at: new Date().toISOString(), action: 'new-event', by: null, detail: `${event.fleetId} ${event.type}, ${clock(event.start)}–${clock(event.end)}` } });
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
    if (!g) return { error: `Which Car could not place “${placeText}” in San Francisco. Try a corner (“Mission and 24th”), an address or a fire station.` };
    point = g.point;
    placeLabel = g.label;
  } else {
    return { error: 'Give a place (such as "Valencia and 17th") or a latitude and longitude.' };
  }
  const desk = await getDesk();
  if (!desk?.projectKey) return { error: 'The report desk is not set up yet.' };
  const at = payload?.at ? Date.parse(payload.at) : null;
  const found = await searchAsCaller(`project = "${desk.projectKey}" AND issuetype not in subTaskIssueTypes() AND created >= -${days}d ORDER BY created DESC`, { fields: ['summary', 'status', 'created'], properties: [PROPERTY], max: 200 });
  if (found.error) return { error: found.error };
  const { issues } = found;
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
      return { error: 'Which Car could not finish this just now. Try again; if it keeps failing, the app logs have the details.' };
    }
  };
}

export const getReportAnalysis = politely('get-report-analysis', getReportAnalysisBody);
export const listDueFilings = politely('list-due-filings', listDueFilingsBody);
export const draftReporterReply = politely('draft-reporter-reply', draftReporterReplyBody);
export const confirmVehicleMatch = politely('confirm-vehicle-match', confirmVehicleMatchBody);
export const createRequiredFilings = politely('create-required-filings', createRequiredFilingsBody);
export const recordVehicleEvent = politely('record-vehicle-event', recordVehicleEventBody);
export const findReportsNear = politely('find-reports-near', findReportsNearBody);
