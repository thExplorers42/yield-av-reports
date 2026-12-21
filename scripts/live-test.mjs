#!/usr/bin/env node
// Live end-to-end test on the demo site. It drives the same resolver handler the UI calls, the
// Rovo action functions and the queue consumer through the development test hook (src/devhook.js),
// and checks the results through the Jira REST API as the site admin.
//
//   scripts/deploy-dev.sh                       # once: deploy development with the hook
//   node scripts/live-test.mjs setup golden     # or: trigger crash notice replay filings actions, or all
//
// Credentials come from the context pack's .env (never printed); the hook key and URL from
// .dev/test.env. Output redacts the site host. A run record is written to .dev/runs/.
import fs from 'node:fs';
import path from 'node:path';
import { filmTake } from './film-prep.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ENV_FILE = process.env.CODEGEIST_ENV || path.resolve(ROOT, '../../codegeist-context/.env');

function loadEnv(file) {
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
  return out;
}

const cred = loadEnv(ENV_FILE);
const hookEnv = loadEnv(path.join(ROOT, '.dev/test.env'));
const SITE = cred.FORGE_TEST_SITE.replace(/^https:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(`${cred.FORGE_EMAIL}:${cred.FORGE_API_TOKEN}`).toString('base64');
const redact = (s) => String(s).split(SITE).join('<site>').split(cred.FORGE_EMAIL).join('<email>');
const STATE_FILE = path.join(ROOT, '.dev/state.json');
const state = fs.existsSync(STATE_FILE) ? JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) : {};
const saveState = () => fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));

// ---------- plumbing ----------

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: Boolean(ok), detail: redact(typeof detail === 'string' ? detail : JSON.stringify(detail)) });
  console.log(`${ok ? '  ✔' : '  ✘'} ${name}${detail ? ` — ${redact(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 300)}` : ''}`);
  return Boolean(ok);
}
const note = (s) => console.log(`    ${redact(s)}`);

let me = null;
async function rest(method, p, body, headers = {}) {
  const res = await fetch(`https://${SITE}${p}`, {
    method,
    headers: { Authorization: AUTH, Accept: 'application/json', 'X-ExperimentalApi': 'opt-in', ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  if (!res.ok) throw new Error(`${method} ${p} → ${res.status}: ${redact(text).slice(0, 300)}`);
  return json;
}

async function hook(input) {
  const res = await fetch(hookEnv.YIELD_TEST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-yield-test-key': hookEnv.YIELD_TEST_KEY },
    body: JSON.stringify({ accountId: me?.accountId || null, ...input }),
  });
  const text = await res.text();
  if (res.status !== 200) throw new Error(`hook ${res.status}: ${text.slice(0, 200)}`);
  const out = JSON.parse(text);
  if (!out.ok) throw new Error(`hook error after ${out.ms} ms: ${redact(out.error)}`);
  if (out.ms > 20000) note(`slow: ${input.functionKey || input.action || input.op} took ${out.ms} ms (UI resolvers stop at 25 s)`);
  return out;
}

async function resolver(moduleKey, functionKey, payload = {}, issueKey = null) {
  const out = await hook({ op: 'resolver', moduleKey, functionKey, payload, issueKey });
  const r = out.result || {};
  if (r.error) throw new Error(`${functionKey}: ${r.error}${r.detail ? ` (${redact(r.detail)})` : ''}`);
  return { ...r, _ms: out.ms };
}
const setup = (fn, payload) => resolver('yield-setup', fn, payload);
const panel = (issueKey, fn, payload) => resolver('yield-panel', fn, payload, issueKey);
const queue = (fn, payload) => resolver('yield-filings', fn, payload);
const action = async (name, payload) => (await hook({ op: 'action', action: name, payload })).result;
const consume = async (issueKey) => hook({ op: 'consume', issueKey });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const issueProperty = async (key, prop) => rest('GET', `/rest/api/3/issue/${key}/properties/${prop}`).then((r) => r.value).catch(() => null);

function summarize(report) {
  const r = report.report;
  note(`facts: ${r.facts.map((f) => `${f.label}=${f.display}${f.quote ? ` «${f.quote}»` : ''}`).join(' | ').slice(0, 600)}`);
  note(`candidates: ${r.candidates.map((c) => `${c.fleetId} (${c.strength}, ${c.score})`).join(', ') || 'none'}; vehicle: ${r.vehicle?.fleetId || '—'}`);
  note(`duties: ${r.duties.map((d) => `${d.status}:${d.title}${d.due ? ` [${d.due.label}]` : ''}${d.filing ? ` → ${d.filing.key}` : ''}`).join(' | ').slice(0, 700)}`);
}

// ---------- steps ----------

const steps = {
  async setup() {
    let st = await setup('setupStatus');
    if (!st.steps.project) {
      // The desk key: AVR normally; the fresh-install test uses AVR2 (YIELD_DESK_KEY=AVR2).
      const projectKey = process.env.YIELD_DESK_KEY || 'AVR';
      const r = await setup('setupProject', { projectKey, projectName: process.env.YIELD_DESK_NAME || 'Tollwind vehicle reports' });
      check('desk project created', r.desk?.serviceDeskId, `${projectKey} service desk ${r.desk?.serviceDeskId} in ${r._ms} ms`);
    }
    st = await setup('setupStatus');
    if (!st.steps.requestTypes) {
      const r = await setup('setupRequestTypes');
      check('request types created', r.desk?.requestTypes?.length === 4, r.desk?.requestTypes?.map((t) => `${t.kind}:${t.onPortal ? 'portal' : 'no portal group'}`).join(', '));
    }
    if (!st.steps.organizations) {
      const r = await setup('setupOrganizations');
      check('organizations created', r.desk?.organizations?.length === 3, r.desk?.organizations?.map((o) => o.name).join(', '));
    }
    const fleet = await setup('setupFleet');
    check('demo fleet loaded', fleet.vehicles > 0 && fleet.events > 0, `${fleet.vehicles} vehicles, ${fleet.events} events, ${fleet._ms} ms`);
    st = await setup('setupStatus');
    check('setup checklist complete', Object.values(st.steps).every(Boolean), JSON.stringify(st.steps));
    check('desk project marked, so the panel shows only there', st.marked === true, `${st.desk.projectKey} has the yield-desk property: ${st.marked}`);
    state.desk = { projectKey: st.desk.projectKey, requestTypes: st.desk.requestTypes };
    saveState();
  },

  async golden() {
    const raised = await setup('raiseSample', { kind: 'golden' });
    check('golden sample raised', raised.issueKey, raised.issueKey);
    state.golden = raised.issueKey;
    saveState();
    const read = await consume(raised.issueKey);
    check('report read (consumer)', true, `${read.ms} ms`);
    let rep = await panel(raised.issueKey, 'getReport');
    check('panel shows the reading', rep.state === 'ready', `state ${rep.state}`);
    summarize(rep);
    const r = rep.report;
    check('read by the model, with quotes', /model|Claude|claude/i.test(JSON.stringify(r.readBy || r.modelNote || '')) || r.facts.some((f) => f.quote), JSON.stringify(r.readBy || '').slice(0, 120));
    check('place is Station 7', r.facts.some((f) => /station 7/i.test(`${f.display} ${f.quote}`)));
    check('top candidate is TW-0412', r.candidates[0]?.fleetId === 'TW-0412', r.candidates.map((c) => c.fleetId).join(', '));
    rep = await panel(raised.issueKey, 'confirm', { eventId: r.candidates[0].eventId });
    check('vehicle confirmed', rep.report.vehicle?.fleetId === 'TW-0412', `${rep._ms} ms`);
    summarize(rep);
    const toFile = rep.report.duties.filter((d) => d.status === 'required' && !d.filing);
    check('filings required after confirmation', toFile.length > 0, toFile.map((d) => d.title).join(' | '));
    const made = await panel(raised.issueKey, 'createFilings', { dutyIds: toFile.map((d) => d.id) });
    check('filings created as sub-tasks', made.created?.length === toFile.length, `${(made.created || []).map((c) => c.key).join(', ')} in ${made._ms} ms; skipped ${JSON.stringify(made.skipped || [])}`);
    for (const c of made.created || []) {
      const sub = await rest('GET', `/rest/api/3/issue/${c.key}?fields=parent,duedate,attachment,issuetype,summary`);
      const rec = await issueProperty(c.key, 'yield.filing');
      check(`${c.key} is a sub-task of ${raised.issueKey} with its record`, sub.fields.parent?.key === raised.issueKey && rec?.dutyId,
        `"${sub.fields.summary}", due ${sub.fields.duedate || 'none'}, ${sub.fields.attachment.length} attachment(s)${rec?.template ? `, template ${rec.template}` : ''}`);
      if (rec?.template) check(`${c.key} has its CSV attached`, sub.fields.attachment.some((a) => a.filename === rec.fileName), rec.fileName);
    }
    rep = await panel(raised.issueKey, 'getReport');
    const draft = rep.report.reply?.draft || '';
    check('reply drafted', draft.length > 80, draft.slice(0, 220));
    const sent = await panel(raised.issueKey, 'sendReply', { text: draft });
    check('reply sent', sent.sent && sent.report.reply?.sent, `${sent._ms} ms`);
    const comments = await rest('GET', `/rest/servicedeskapi/request/${raised.issueKey}/comment?public=true&internal=false`);
    check('reporter can see the reply', comments.values.some((c) => c.body.includes(draft.slice(0, 40))), `${comments.values.length} public comment(s)`);
    const a = await issueProperty(raised.issueKey, 'yield.analysis');
    check('analysis property indexed for JQL', a?.index?.state && a?.index?.vehicle === 'TW-0412', JSON.stringify(a?.index));
    check('analysis property under 32 KB', JSON.stringify(a).length < 32768, `${JSON.stringify(a).length} bytes`);
    check('history records the reading and each step', ['read', 'confirmed', 'filings-created', 'replied'].every((x) => (a?.history || []).some((h) => h.action === x)), (a?.history || []).map((h) => h.action).join(', '));
  },

  async trigger() {
    // A request raised by a person (the admin, through the REST API) must be read by the product
    // trigger and queue on its own: no test hook involved.
    const st = await setup('setupStatus');
    const type = st.desk.requestTypes.find((t) => t.kind === 'report');
    const created = await rest('POST', '/rest/servicedeskapi/request', {
      serviceDeskId: st.desk.serviceDeskId,
      requestTypeId: type.id,
      requestFieldValues: { summary: 'Test report (synthetic): a driverless car stopped in the bike lane on Valencia at 17th about 20 minutes ago and would not move.' },
    });
    check('request raised by a person', created.issueKey, created.issueKey);
    state.trigger = created.issueKey;
    saveState();
    let a = null;
    const started = Date.now();
    while (Date.now() - started < 150000) {
      await sleep(5000);
      a = await issueProperty(created.issueKey, 'yield.analysis');
      if (a) break;
    }
    check('trigger → queue → reading, without the hook', a, a ? `after ${Math.round((Date.now() - started) / 1000)} s; state ${a.index?.state}; read by ${a.extractor?.by || a.extractor || '?'}` : 'no analysis after 150 s');
    if (a) {
      const rep = await panel(created.issueKey, 'getReport');
      summarize(rep);
      const panelProp = await rest('GET', `/rest/api/3/issue/${created.issueKey}/properties`);
      check('panel set to show by default', panelProp.keys.some((k) => k.key.includes('static/yield-panel')), panelProp.keys.map((k) => k.key.replace(/[0-9a-f-]{36}/g, '…')).join(', '));
    }
  },

  async crash() {
    const raised = await setup('raiseSample', { kind: 'crash' });
    state.crash = raised.issueKey;
    saveState();
    await consume(raised.issueKey);
    const rep = await panel(raised.issueKey, 'getReport');
    check('crash sample read', rep.state === 'ready', raised.issueKey);
    summarize(rep);
    check('crash: NHTSA report is on the list', rep.report.duties.some((d) => /NHTSA/i.test(`${d.regulator} ${d.title}`)));
  },

  async notice() {
    const raised = await setup('raiseSample', { kind: 'notice' });
    state.notice = raised.issueKey;
    saveState();
    await consume(raised.issueKey);
    const rep = await panel(raised.issueKey, 'getReport');
    check('notice sample read', rep.state === 'ready', raised.issueKey);
    summarize(rep);
    check('notice: vehicle named in the text is the top candidate', rep.report.candidates[0]?.fleetId === 'TW-0156', rep.report.candidates.map((c) => c.fleetId).join(', '));
    check('notice: OL 325 response is on the list', rep.report.duties.some((d) => /325/.test(`${d.title} ${d.id}`)));
    const confirmed = await panel(raised.issueKey, 'confirm', { eventId: rep.report.candidates[0].eventId });
    const toFile = confirmed.report.duties.filter((d) => d.status === 'required' && !d.filing);
    const made = await panel(raised.issueKey, 'createFilings', { dutyIds: toFile.map((d) => d.id) });
    check('notice: filings created', made.created?.length === toFile.length, (made.created || []).map((c) => `${c.key} ${c.title}`).join(' | '));
  },

  async undo() {
    // Every reading and every step a person takes can be changed back (product rule).
    const key = state.trigger;
    let rep = await panel(key, 'getReport');
    const top = rep.report.candidates[0];
    if (top) {
      rep = await panel(key, 'reject', { eventId: top.eventId });
      check('a candidate can be ruled out', !rep.report.candidates.some((c) => c.eventId === top.eventId) && rep.report.rejected.includes(top.eventId), top.fleetId);
      rep = await panel(key, 'restore', { eventId: top.eventId });
      check('and restored', rep.report.candidates.some((c) => c.eventId === top.eventId), top.fleetId);
      rep = await panel(key, 'confirm', { eventId: top.eventId });
      rep = await panel(key, 'unconfirm', {});
      check('a confirmation can be undone', !rep.report.vehicle, `${rep.report.candidates.length} candidate(s) back`);
    }
    const fact = rep.report.facts.find((f) => f.correctable && typeof f.value === 'boolean');
    if (fact) {
      rep = await panel(key, 'correct', { key: fact.key, value: !fact.value });
      const after = rep.report.facts.concat(rep.report.denied || []).find((f) => f.key === fact.key);
      check('a fact can be corrected', after?.corrected, `${fact.label}: ${fact.value} → ${after?.value}`);
      rep = await panel(key, 'correct', { key: fact.key, value: null });
      const back = rep.report.facts.find((f) => f.key === fact.key);
      check('and the correction undone', back && !back.corrected && back.value === fact.value, fact.label);
    }
    const again = await panel(key, 'readAgain', {});
    check('read again on request', again.state === 'ready', `${again._ms} ms`);
    const a = await issueProperty(key, 'yield.analysis');
    note(`history: ${(a.history || []).map((h) => h.action).join(', ')}`);
  },

  async replay() {
    const st = await setup('setupStatus');
    const rec = st.replay.records.find((r) => !r.used);
    if (!check('an unused 311 record to replay', rec, rec ? `${rec.caseId}, ${rec.place}` : 'all used')) return;
    const raised = await setup('raise311', { caseId: rec.caseId });
    state.replay = raised.issueKey;
    saveState();
    await consume(raised.issueKey);
    const rep = await panel(raised.issueKey, 'getReport');
    check('311 record read by the rules (no model)', rep.state === 'ready', JSON.stringify(rep.report.readBy || '').slice(0, 120));
    summarize(rep);
    check('311 record quotes its published fields', rep.report.facts.some((f) => f.quote), '');
  },

  async filings() {
    const list = await queue('listFilings', {});
    check('Filings page lists open filings', list.filings?.length > 0, `${list.filings?.length} filing(s), ${list.packages?.length} regulator file(s)`);
    for (const p of list.packages || []) note(`package ${p.id}: ${p.name}, ${p.filings.length} filing(s), ${p.openCells} open cell(s), due ${p.due?.label || '—'}`);
    if (list.packages?.length) {
      const exp = await queue('exportPackage', { packageId: list.packages[0].id });
      check('regulator file exports as CSV', exp.csv && exp.csv.split('\n').length >= 2, `${exp.fileName}: ${exp.rows} row(s), ${exp.openCells} open cell(s)`);
      note(exp.csv.split('\n').slice(0, 2).join(' ⏎ ').slice(0, 400));
    }
    const withRow = list.filings.find((f) => f.openCells > 0 && !f.done);
    if (withRow) {
      const { filing } = await queue('getFiling', { key: withRow.key });
      const open = filing.row.filter((c) => c.state === 'needs-person');
      const text = open.find((c) => !c.choices);
      if (text) {
        const saved = await queue('saveCells', { key: withRow.key, values: { [text.column]: 'Filled by the live test' } });
        check('a person can fill a cell; CSV re-attached', saved.filing?.changed?.includes(text.column), `${withRow.key} ${text.column}`);
      }
      const yesNo = open.find((c) => c.choices);
      if (yesNo) {
        const bad = await queue('saveCells', { key: withRow.key, values: { [yesNo.column]: 'maybe' } }).then(() => null, (e) => e.message);
        check('a Yes/No column refuses other words', /takes/.test(bad || ''), bad);
        const ok = await queue('saveCells', { key: withRow.key, values: { [yesNo.column]: 'y' } });
        const stored = ok.filing?.row?.find((c) => c.column === yesNo.column);
        check("and spells the answer the template's way", stored?.value === yesNo.choices[0], `${yesNo.column} = ${stored?.value}`);
      }
      // A prepared value a person changes can be put back, with its source.
      const prepared = filing.row.find((c) => c.state === 'filled' && c.from && c.from !== 'Entered by a person' && !c.choices && !c.original);
      if (prepared) {
        const edited = await queue('saveCells', { key: withRow.key, values: { [prepared.column]: `${prepared.value} (edited)` } });
        const mid = edited.filing?.row?.find((c) => c.column === prepared.column);
        check('a person can change a prepared value; Yield keeps what it prepared', mid?.from === 'Entered by a person' && mid?.original?.value === prepared.value, `${prepared.column}: ${mid?.value}`);
        const restored = await queue('saveCells', { key: withRow.key, values: { [prepared.column]: prepared.value } });
        const back = restored.filing?.row?.find((c) => c.column === prepared.column);
        check('and put it back with its source', back?.from === prepared.from && !back?.original, `${prepared.column}: ${back?.value} (${back?.from})`);
      }
    }
    const toSubmit = list.filings.find((f) => state.notice && f.parent === state.notice && !f.done) || null;
    if (toSubmit) {
      const done = await queue('markSubmitted', { key: toSubmit.key, reference: 'TEST-REFERENCE-001' });
      check('filing marked submitted and closed', done.submitted && done.closed, `${toSubmit.key} closed=${done.closed}`);
      await sleep(20000);
      const after = await rest('GET', `/rest/api/3/issue/${toSubmit.key}?fields=status`);
      check('and it stays done (no automation reopens it)', after.fields.status.statusCategory.key === 'done', after.fields.status.name);
      const locked = await queue('saveCells', { key: toSubmit.key, values: { x: 'y' } }).then(() => null, (e) => e.message);
      check('a done filing cannot be edited', /Reopen it in Jira/.test(locked || ''), locked);
    }
  },

  async film() {
    // The demo film's order (docs/demo/script.md): the fleet records a stop through the
    // record-vehicle-event action (the function behind the MCP tool) first; then the captain writes
    // one sentence on the emergency request type, and the product trigger finds the stop on its own.
    const st = await setup('setupStatus');
    const type = st.desk.requestTypes.find((t) => t.kind === 'emergency');
    const minute = 60000;
    const now = Math.floor(Date.now() / minute) * minute;
    // The same take scripts/film-prep.mjs prints for the recording.
    const { args, sentence } = filmTake(now - 20 * minute);
    const rec = await action('record-vehicle-event', args);
    check('the fleet records the stop (record-vehicle-event)', rec?.eventId && !rec.error, rec?.error || `${rec?.eventId}, ${rec?.stored}`);
    const created = await rest('POST', '/rest/servicedeskapi/request', {
      serviceDeskId: st.desk.serviceDeskId, requestTypeId: type.id, requestFieldValues: { summary: sentence },
    });
    check("the captain's sentence raised as a request", created.issueKey, `${created.issueKey}: ${sentence}`);
    state.film = created.issueKey;
    saveState();
    let a = null;
    const t0 = Date.now();
    while (Date.now() - t0 < 150000) {
      await sleep(4000);
      a = await issueProperty(created.issueKey, 'yield.analysis');
      if (a) break;
    }
    check('read by the product trigger, no hook', a, a ? `after ${Math.round((Date.now() - t0) / 1000)} s` : 'no analysis after 150 s');
    if (!a) return;
    const rep = await panel(created.issueKey, 'getReport');
    summarize(rep);
    const top = rep.report?.candidates?.[0];
    check('TW-0412 is the strong match', top?.fleetId === 'TW-0412' && top?.confidence === 'strong', top ? `${top.fleetId} (${top.strength}): ${top.reasons.join(' | ')}` : 'no candidate');
    if (top?.fleetId !== 'TW-0412') return;
    // The rest of the film: a person confirms, three filings, a complete stoppage row, the reply's draft.
    const conf = await panel(created.issueKey, 'confirm', { eventId: top.eventId });
    const toFile = conf.report.duties.filter((d) => d.status === 'required' && !d.filing);
    check('three filings required after confirmation', toFile.length === 3, toFile.map((d) => `${d.title} [${d.due?.label || '-'}]`).join(' | '));
    const notRequired = conf.report.duties.filter((d) => d.status === 'not-required');
    check('two duties not required, each with its reason', notRequired.length === 2 && notRequired.every((d) => d.reasons?.length), notRequired.map((d) => d.title).join(' | '));
    const made = await panel(created.issueKey, 'createFilings', { dutyIds: toFile.map((d) => d.id) });
    check('filings created', made.created?.length === toFile.length, (made.created || []).map((c) => c.key).join(', '));
    for (const c of made.created || []) {
      const rec = await issueProperty(c.key, 'yield.filing');
      if (rec?.template !== 'cpuc-stoppage') continue;
      const { filing } = await queue('getFiling', { key: c.key });
      const open = filing.row.filter((x) => x.state === 'needs-person').map((x) => x.column);
      const cellText = (col) => { const x = filing.row.find((r) => r.column === col); return `${col}=${x?.value || '∅'} (${x?.from || x?.state})`; };
      check('the stoppage row is complete from the fleet record', open.length === 0,
        `${c.key}: ${['PassengerPresent', 'EnRoute', 'TimeDispatch', 'TimeArrive', 'LocDrivewayFD'].map(cellText).join(', ')}${open.length ? `; open: ${open.join(', ')}` : ''}`);
    }
    const draft = conf.report.reply?.draft || '';
    check('the reply draft names the car and apologises to the crew', /TW-0412/.test(draft) && /held up your crew/.test(draft), draft.slice(0, 220));
  },

  async actions() {
    const key = state.golden;
    const g = await action('get-report-analysis', { issueKey: key });
    check('Rovo get-report-analysis', g?.headline, g?.headline || JSON.stringify(g).slice(0, 200));
    const due = await action('list-due-filings', { withinDays: 120 });
    check('Rovo list-due-filings', due?.count >= 0 && Array.isArray(due.filings), `${due?.count} due; files: ${(due?.regulatorFiles || []).map((f) => f.file).join(', ')}`);
    const d = await action('draft-reporter-reply', { issueKey: state.crash || key });
    check('Rovo draft-reporter-reply (never sends)', d?.draft && d.notSent, (d?.draft || JSON.stringify(d)).slice(0, 160));
    const near = await action('find-reports-near', { place: 'Valencia and 17th', withinMetres: 300, days: 7 });
    check('MCP find-reports-near', near?.count >= 1, `${near?.near}: ${(near?.reports || []).map((r) => `${r.issueKey} ${r.metres} m`).join(', ')}`);
    const start = new Date(Date.now() - 18 * 60000).toISOString();
    const end = new Date(Date.now() - 9 * 60000).toISOString();
    const ev = await action('record-vehicle-event', { fleetId: 'TW-0233', type: 'stop', start, end, latitude: 37.76339, longitude: -122.42189, resolution: 'remote-guidance', trip: 'passenger', travelLane: 'false' });
    check('MCP record-vehicle-event', ev?.eventId, `${ev?.eventId} ${ev?.stored}; may explain ${(ev?.reportsItMayExplain || []).map((r) => r.issueKey).join(', ') || 'none'}`);
    if (state.crash) {
      const a = await action('get-report-analysis', { issueKey: state.crash });
      const fleetId = a?.vehicle?.candidates?.[0]?.fleetId;
      if (fleetId) {
        const c = await action('confirm-vehicle-match', { issueKey: state.crash, fleetId });
        check('Rovo confirm-vehicle-match', c?.confirmed === fleetId, `${state.crash} → ${c?.confirmed}; required: ${(c?.required || []).map((x) => x.duty).join(' | ')}`);
      }
    }
    const bad = await action('get-report-analysis', { issueKey: 'nonsense' });
    check('actions refuse a bad key politely', /work item key/i.test(bad?.error || ''), JSON.stringify(bad).slice(0, 160));
    const badEvent = await action('record-vehicle-event', { fleetId: 'TW-0233', type: 'teleport', start: 'yesterday', latitude: 0, longitude: 0 });
    check('record-vehicle-event explains what to fix', /Check:/.test(badEvent?.error || ''), badEvent?.error);
  },
};

// ---------- run ----------

const order = ['setup', 'golden', 'trigger', 'film', 'crash', 'notice', 'replay', 'undo', 'filings', 'actions'];
let wanted = process.argv.slice(2);
if (!wanted.length || wanted.includes('all')) wanted = order;
me = await rest('GET', '/rest/api/3/myself');
const startedAt = new Date().toISOString();
for (const name of wanted) {
  if (!steps[name]) { console.log(`unknown step ${name}`); continue; }
  console.log(`\n== ${name}`);
  try {
    await steps[name]();
  } catch (e) {
    check(`${name} finished without an error`, false, e.message);
  }
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed${failed.length ? `; failed: ${failed.map((f) => f.name).join('; ')}` : ''}`);
fs.mkdirSync(path.join(ROOT, '.dev/runs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, `.dev/runs/${startedAt.replace(/[:.]/g, '-')}.json`), JSON.stringify({ startedAt, steps: wanted, results }, null, 2));
process.exitCode = failed.length ? 1 : 0;
