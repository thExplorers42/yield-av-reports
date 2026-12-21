// Everything the desk does with one report. The trigger, the panel, the Rovo actions and the MCP
// tools all call these functions, so a report reads the same wherever you look at it.
// Consequential changes (confirming a vehicle, creating filings, sending a reply) only happen when a
// person asks for them; each one is recorded in the report's history and can be undone.
import { route, getAppContext } from '@forge/api';
import { analyzeReport, eventWindow, FACT_LABELS } from '../lib/analyze.js';
import { draftReply } from '../lib/reply.js';
import { buildRow, toCsv, exportFileName } from '../lib/rows.js';
import { RULES, STATUS_TEXT, humanDate } from '../lib/duties.js';
import { clock } from '../lib/time.js';
import { replayRecord } from '../lib/demo.js';
import { readWithModel } from './llm.js';
import { eventsBetween, getEvent, vehicleById } from './store.js';
import { jira, adf, adfToText, getProperty, setProperty, addComment, attachText, FILING_PROPERTY, PROPERTY } from './jira.js';
import { getDesk, getProfile, kindOf, requestTypeFieldId } from './desk.js';

export class UserError extends Error {}

const PANEL_MODULE = 'yield-panel';

// ---------- reading a report ----------

/** The report as the desk received it: its words, when it arrived, who sent it, its request type. */
export async function readReport(issueKey) {
  const rtField = await requestTypeFieldId().catch(() => null);
  const fields = ['summary', 'description', 'created', 'reporter', 'project', 'issuetype', 'status'];
  if (rtField) fields.push(rtField);
  const issue = await jira.get(route`/rest/api/3/issue/${issueKey}?fields=${fields.join(',')}`);
  const f = issue.fields || {};
  const rt = rtField ? f[rtField]?.requestType : null;
  const summary = String(f.summary || '').trim();
  const description = adfToText(f.description).trim();
  const text = !description ? summary : description.includes(summary) ? description : `${summary}\n${description}`;
  return {
    issueKey: issue.key,
    issueId: issue.id,
    projectKey: f.project?.key || null,
    isSubtask: Boolean(f.issuetype?.subtask),
    text,
    receivedAt: new Date(f.created || Date.now()).toISOString(),
    reporter: f.reporter ? { accountId: f.reporter.accountId, displayName: f.reporter.displayName || null } : null,
    requestType: rt ? { id: String(rt.id), name: rt.name || null } : null,
    status: f.status?.name || null,
  };
}

/** The reporter's customer organization on this desk, if any (fire, police, 311 feed). */
async function reporterOrganization(accountId, desk) {
  if (!accountId || !desk?.organizations?.length) return null;
  for (const org of desk.organizations) {
    const r = await jira.get(route`/rest/servicedeskapi/organization/${org.id}/user?limit=100`);
    if ((r?.values || []).some((u) => u.accountId === accountId)) return org;
  }
  return null;
}

function stateOf(a) {
  if (a.confirmed) return 'confirmed';
  if (!a.candidates.length) return 'no-vehicle-found';
  return 'needs-confirmation';
}

/** Flat values the jira:entityProperty module indexes for JQL (yieldVehicle, yieldState, yieldNextDue). */
function indexFields(a) {
  const open = a.duties.filter((d) => d.status === 'required' && d.due && !a.filings?.[d.id]);
  const next = open.map((d) => d.due.date).sort()[0] || null;
  return {
    state: stateOf(a),
    vehicle: a.confirmed?.fleetId || '',
    nextDue: next,
    required: a.duties.filter((d) => d.status === 'required').map((d) => d.id),
    replied: Boolean(a.reply?.at),
  };
}

function entry(action, actor, detail) {
  return { at: new Date().toISOString(), action, by: actor || null, detail: detail || null };
}

const READ_WORDS = { 'model and rules': 'by the language model, checked by rules', rules: 'by rules', 'city 311 record': 'from the City 311 record' };

/** "TW-0233-20261220-1649" → "TW-0233, event at 16:49" (event ids carry the local start time). */
function eventLabel(eventId) {
  const m = String(eventId).match(/^(.+)-(\d{8})-(\d{2})(\d{2})$/);
  return m ? `${m[1]}, event at ${m[3]}:${m[4]}` : String(eventId);
}

/**
 * Read (or re-read) a report and store the analysis on the work item.
 * @param {string} issueKey
 * @param {object} [opts]
 * @param {object} [opts.previous]   the stored analysis to build on (default: read it)
 * @param {boolean} [opts.readAgain] ask the model again even if it already read this text
 * @param {object} [opts.log]        a history entry to append
 */
export async function analyzeIssue(issueKey, { reason = 'created', previous: given, readAgain = false, log = null } = {}) {
  const started = Date.now();
  const [report, desk, profile] = await Promise.all([readReport(issueKey), getDesk(), getProfile()]);
  const previous = given !== undefined ? given : await getProperty(issueKey);
  const kind = kindOf(report.requestType, desk);
  const org = await reporterOrganization(report.reporter?.accountId, desk).catch((e) => {
    console.warn('yield organization lookup failed', String(e.message || e).slice(0, 200));
    return null;
  });
  const tz = profile.tz;
  const window = eventWindow(report.text, report.receivedAt, kind, tz);
  const events = await eventsBetween(window.from, window.to);

  let modelRead = previous?.modelRead || null;
  const textChanged = Boolean(previous?.report?.text) && previous.report.text !== report.text.slice(0, 6000);
  if (kind !== 'city-311' && (!modelRead || readAgain || textChanged)) modelRead = await readWithModel(report.text);

  const now = new Date().toISOString();
  const a = analyzeReport({
    text: report.text,
    receivedAt: report.receivedAt,
    requestType: kind,
    reporterRole: org?.role || null,
    reporterRoleSource: org ? `Reporter's organization: ${org.name}` : null,
    events,
    modelRead,
    previous,
    tz,
    profile,
    now,
  });
  const vehicle = a.confirmedEvent ? await vehicleById(a.confirmedEvent.fleetId) : null;
  const analysis = {
    ...a,
    report: { text: report.text.slice(0, 6000), kind, requestType: report.requestType?.name || null, organization: org?.name || null, receivedAt: report.receivedAt },
    modelRead: modelRead ? { facts: modelRead.facts || null, placeText: modelRead.placeText || '', timeText: modelRead.timeText || '', skipped: modelRead.skipped || null, model: modelRead.model || null, at: modelRead.at || null } : null,
    vehicle,
    filings: previous?.filings || {},
    reply: previous?.reply || null,
    history: [...(previous?.history || []), ...(log ? [log] : !previous ? [entry('read', null, READ_WORDS[a.extractor] || a.extractor)] : [])].slice(-40),
  };
  analysis.index = indexFields(analysis);
  await setProperty(issueKey, analysis);
  console.log('yield analysed', JSON.stringify({
    issueKey, reason, kind, extractor: a.extractor, modelNote: a.modelNote, events: events.length,
    candidates: a.candidates.length, top: a.candidates[0] ? { fleetId: a.candidates[0].fleetId, score: a.candidates[0].score } : null,
    confirmed: a.confirmed?.fleetId || null, required: analysis.index.required, ms: Date.now() - started,
  }));
  return analysis;
}

/** Make the report panel open by default on a desk report, so nobody has to find it. */
export async function showPanelByDefault(issueKey) {
  try {
    const ctx = getAppContext();
    const key = `ari:cloud:ecosystem::extension/${ctx.appAri.appId}/${ctx.environmentAri.environmentId}/static/${PANEL_MODULE}`;
    const existing = await getProperty(issueKey, key);
    if (existing) return;
    await setProperty(issueKey, [{ added: Date.now(), id: Math.random().toString(16).slice(2, 10), collapsed: false }], key);
  } catch (e) {
    console.warn('yield could not open the panel by default', String(e.message || e).slice(0, 200));
  }
}

async function requireAnalysis(issueKey) {
  const a = await getProperty(issueKey);
  if (!a) throw new UserError('Yield has not read this report yet. Use "Read again" and try once more.');
  return a;
}

// ---------- the vehicle ----------

export async function confirmVehicle(issueKey, eventId, { accountId = null, via = 'panel' } = {}) {
  const previous = await requireAnalysis(issueKey);
  const event = await getEvent(eventId);
  if (!event) throw new UserError('That vehicle event is no longer in the fleet records.');
  const next = {
    ...previous,
    confirmed: { eventId, fleetId: event.fleetId, by: accountId, at: new Date().toISOString(), via },
    confirmedEvent: event,
    rejected: (previous.rejected || []).filter((id) => id !== eventId),
  };
  const analysis = await analyzeIssue(issueKey, { reason: 'confirmed', previous: next, log: entry('confirmed', accountId, `${event.fleetId}, ${event.type} at ${clock(event.start)}`) });
  const span = event.end && event.end !== event.start ? `${clock(event.start)}–${clock(event.end)}` : clock(event.start);
  await note(issueKey, `Vehicle confirmed: ${event.fleetId} (${event.type}, ${span} Pacific). ${requiredLine(analysis)}`, via);
  return analysis;
}

export async function rejectVehicle(issueKey, eventId, { accountId = null, via = 'panel' } = {}) {
  const previous = await requireAnalysis(issueKey);
  const wasConfirmed = previous.confirmed?.eventId === eventId;
  const next = {
    ...previous,
    rejected: [...new Set([...(previous.rejected || []), eventId])],
    confirmed: wasConfirmed ? null : previous.confirmed,
    confirmedEvent: wasConfirmed ? null : previous.confirmedEvent,
  };
  const fleetId = previous.candidates?.find((c) => c.eventId === eventId)?.fleetId || previous.confirmed?.fleetId || eventId;
  const analysis = await analyzeIssue(issueKey, { reason: 'rejected', previous: next, log: entry('rejected', accountId, fleetId) });
  if (wasConfirmed) await note(issueKey, `Vehicle ${fleetId} was marked as not this vehicle, so its confirmation is withdrawn.`, via);
  return analysis;
}

/** Undo a confirmation without ruling the vehicle out. */
export async function unconfirmVehicle(issueKey, { accountId = null, via = 'panel' } = {}) {
  const previous = await requireAnalysis(issueKey);
  if (!previous.confirmed) return previous;
  const fleetId = previous.confirmed.fleetId;
  const analysis = await analyzeIssue(issueKey, { reason: 'unconfirmed', previous: { ...previous, confirmed: null, confirmedEvent: null }, log: entry('unconfirmed', accountId, fleetId) });
  await note(issueKey, `Vehicle confirmation for ${fleetId} was undone.`, via);
  return analysis;
}

/** Give a rejected vehicle back its place among the candidates. */
export async function restoreVehicle(issueKey, eventId, { accountId = null } = {}) {
  const previous = await requireAnalysis(issueKey);
  return analyzeIssue(issueKey, { reason: 'restored', previous: { ...previous, rejected: (previous.rejected || []).filter((id) => id !== eventId) }, log: entry('restored', accountId, eventLabel(eventId)) });
}

// ---------- facts ----------

/** A person's correction of a fact (true or false); `value: null` removes the correction. */
export async function correctFact(issueKey, key, value, { accountId = null } = {}) {
  const previous = await requireAnalysis(issueKey);
  const others = (previous.corrections || []).filter((c) => c.key !== key);
  const corrections = value === null || value === undefined ? others : [...others, { key, value: Boolean(value), quote: '', source: 'analyst', by: accountId, at: new Date().toISOString() }];
  return analyzeIssue(issueKey, {
    reason: 'corrected',
    previous: { ...previous, corrections },
    log: entry(value === null || value === undefined ? 'correction-removed' : 'corrected', accountId,
      `${FACT_LABELS[key] || key}${value === null || value === undefined ? '' : `: ${value ? 'Yes' : 'No'}`}`),
  });
}

// ---------- filings ----------

function requiredLine(analysis) {
  const req = analysis.duties.filter((d) => d.status === 'required');
  if (!req.length) return 'No filings are required by the rules Yield checks.';
  return `Required: ${req.map((d) => `${d.title}${d.due ? ` (${d.due.label})` : ''}`).join('; ')}.`;
}

function filingSummary(duty, analysis) {
  const vehicle = analysis.confirmed?.fleetId ? ` · ${analysis.confirmed.fleetId}` : '';
  return `${duty.title}${vehicle}`.slice(0, 250);
}

function filingDescription(duty, analysis, issueKey, row, fileName) {
  const blocks = [
    adf.panel('info', adf.p(`Prepared by Yield from ${issueKey}. A person checks it, submits it to the ${duty.regulator} and records the reference here. Yield never files anything itself.`)),
    adf.h(3, 'Due'),
    adf.p(duty.due ? `${duty.due.label}. ${duty.due.basis || ''}`.trim() : 'No fixed date.'),
    adf.h(3, 'Why this report needs it'),
    adf.list(duty.reasons),
  ];
  for (const q of duty.quotes || []) {
    blocks.push(adf.h(3, `Rule: ${q.cite}`));
    blocks.push(adf.quote(q.text));
    if (q.url) blocks.push(adf.p(adf.link('Source', q.url)));
  }
  if (duty.copies?.length) {
    blocks.push(adf.h(3, 'Copies'));
    blocks.push(adf.list(duty.copies.map((c) => `${c.to}: ${c.what}`)));
  }
  if (row) {
    const open = row.cells.filter((c) => c.state === 'needs-person');
    blocks.push(adf.h(3, 'Prepared row'));
    blocks.push(adf.p(`${fileName} is attached: ${row.cells.length - open.length} of ${row.cells.length} columns filled from the report and the vehicle record.`));
    if (open.length) {
      blocks.push(adf.p(adf.strong('A person must fill: ')));
      blocks.push(adf.list(open.map((c) => `${c.column}: ${c.note || 'not in the report or the vehicle record'}`)));
    }
  } else {
    blocks.push(adf.p('This report is filed on the regulator\'s own form or portal; there is no template row to prepare.'));
  }
  if (analysis.confirmedEvent?.synthetic) blocks.push(adf.panel('warning', adf.p('The vehicle record is synthetic demo data (Tollwind is a fictional operator).')));
  return adf.doc(blocks);
}

/** One row cells array, for the filing's CSV, built from the analysis as it stands. */
function rowFor(duty, analysis, profile) {
  if (!duty.template || !['cpuc-stoppage', 'cpuc-complaint', 'dmv-immobilization', 'dmv-ol325'].includes(duty.template)) return null;
  const zip = analysis.city311 ? replayRecord(analysis.city311.caseId)?.zip || null : null;
  return buildRow(duty.template, {
    facts: analysis.facts,
    event: analysis.confirmedEvent,
    vehicle: analysis.vehicle,
    profile,
    reportText: analysis.report?.text || '',
    zip,
  });
}

/**
 * Create the filing sub-tasks a person asked for. Each gets the due date, the rule quoted, and the
 * prepared row attached as CSV. Duties that already have a filing are skipped.
 */
export async function createFilings(issueKey, dutyIds, { accountId = null, via = 'panel' } = {}) {
  const analysis = await requireAnalysis(issueKey);
  const [desk, profile] = await Promise.all([getDesk(), getProfile()]);
  if (!desk?.subtaskTypeId) throw new UserError('The desk has no sub-task type. Run setup again from Apps > Yield setup.');
  const projectKey = issueKey.split('-')[0];
  const who = via === 'panel' ? 'user' : 'app';
  const created = [];
  const skipped = [];
  for (const id of dutyIds || []) {
    const duty = analysis.duties.find((d) => d.id === id);
    if (!duty || !['required', 'check'].includes(duty.status)) { skipped.push({ id, why: 'not required by this report' }); continue; }
    if (analysis.filings?.[id]) { skipped.push({ id, why: `already filed as ${analysis.filings[id].key}` }); continue; }
    const row = rowFor(duty, analysis, profile);
    const when = analysis.confirmedEvent?.start || analysis.noticeAt;
    const fileName = row ? exportFileName(duty.template, { when, profile, quarter: duty.due?.period?.quarter, year: duty.due?.period?.year }) : null;
    const fields = {
      project: { key: projectKey },
      parent: { key: issueKey },
      issuetype: { id: desk.subtaskTypeId },
      summary: filingSummary(duty, analysis),
      description: filingDescription(duty, analysis, issueKey, row, fileName),
    };
    if (duty.due?.date) fields.duedate = duty.due.date;
    let sub;
    try {
      sub = await jira.post(route`/rest/api/3/issue`, { fields }, who);
    } catch (e) {
      // Some screens leave out the due date; the date is still on the filing record and in the queue.
      if (fields.duedate && /duedate/i.test(String(e.message))) {
        delete fields.duedate;
        sub = await jira.post(route`/rest/api/3/issue`, { fields }, who);
      } else throw e;
    }
    const attached = row ? await attachText(sub.key, fileName, toCsv(duty.template, [row.cells])) : null;
    const record = {
      version: 1,
      parent: issueKey,
      dutyId: duty.id,
      regulator: duty.regulator,
      title: duty.title,
      status: duty.status,
      due: duty.due,
      late: Boolean(duty.late),
      template: row ? duty.template : null,
      fileName,
      attachmentId: attached?.[0]?.id || null,
      row: row ? row.cells.map(({ column, value, from, state, note }) => ({ column, value, from, state, note: note || null })) : null,
      fleetId: analysis.confirmed?.fleetId || null,
      synthetic: Boolean(analysis.confirmedEvent?.synthetic),
      createdAt: new Date().toISOString(),
      createdBy: accountId,
      submitted: null,
    };
    await setProperty(sub.key, record, FILING_PROPERTY);
    analysis.filings = { ...(analysis.filings || {}), [duty.id]: { key: sub.key, at: record.createdAt, by: accountId } };
    created.push({ dutyId: duty.id, key: sub.key, title: duty.title, due: duty.due?.label || null, fileName });
  }
  if (created.length) {
    analysis.history = [...(analysis.history || []), entry('filings-created', accountId, created.map((c) => `${c.key} ${c.title}`).join('; '))].slice(-40);
    analysis.index = indexFields(analysis);
    await setProperty(issueKey, analysis);
  }
  console.log('yield filings created', JSON.stringify({ issueKey, via, created: created.map((c) => c.key), skipped }));
  return { created, skipped, analysis };
}

// ---------- the reply ----------

export async function draftFor(issueKey) {
  const analysis = await requireAnalysis(issueKey);
  const profile = await getProfile();
  return { ...draftReply(analysis, { issueKey, operator: profile.operator, tz: profile.tz }), analysis };
}

/** Send the person's edited reply as a public JSM comment, so the reporter gets an email. */
export async function sendReply(issueKey, text, { accountId = null } = {}) {
  const body = String(text || '').trim();
  if (body.length < 20) throw new UserError('The reply is too short to send.');
  const analysis = await requireAnalysis(issueKey);
  const comment = await addComment(issueKey, body, { isPublic: true, who: 'user' });
  analysis.reply = { at: new Date().toISOString(), by: accountId, commentId: comment?.id || null };
  analysis.history = [...(analysis.history || []), entry('replied', accountId, null)].slice(-40);
  analysis.index = indexFields(analysis);
  await setProperty(issueKey, analysis);
  console.log('yield reply sent', JSON.stringify({ issueKey, commentId: comment?.id || null, chars: body.length }));
  return analysis;
}

/**
 * An internal note on the work item: the native audit trail for a consequential change. Uses the
 * Jira comment API with the JSM "internal" comment property, which works for the app user too.
 */
async function note(issueKey, text, via) {
  const by = via === 'rovo' ? ' (via the Rovo agent)' : via === 'mcp' ? ' (via an MCP tool)' : '';
  try {
    await jira.post(route`/rest/api/3/issue/${issueKey}/comment`, {
      body: adf.doc(adf.p(`${text}${by}`)),
      properties: [{ key: 'sd.public.comment', value: { internal: true } }],
    }, via === 'panel' ? 'user' : 'app');
  } catch (e) {
    console.warn('yield note failed', String(e.message || e).slice(0, 200));
  }
}

export { STATUS_TEXT, RULES, humanDate, PROPERTY };
