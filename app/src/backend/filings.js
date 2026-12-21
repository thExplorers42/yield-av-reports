// Filings: the sub-tasks that carry each regulatory report, the quarterly files built from their
// rows, and the record of what a person submitted. Which Car prepares; people submit (D9).
import { route } from '@forge/api';
import { searchIssues, getProperty, setProperty, attachText, transitionToDone, jira, adf, FILING_PROPERTY } from './jira.js';
import { toCsv, exportFileName, TEMPLATES, choicesFor, normaliseChoice } from '../lib/rows.js';
import { humanDate } from '../lib/duties.js';
import { daysUntil, localDate } from '../lib/time.js';
import { getDesk, getProfile } from './desk.js';

export class FilingError extends Error {}

const QUARTERLY = new Set(['cpuc-stoppage', 'cpuc-complaint', 'dmv-immobilization']);

function periodOf(rec) {
  const p = rec?.due?.period;
  return p ? { year: p.year, quarter: p.quarter } : null;
}

function filingView(issue) {
  const rec = issue.properties?.[FILING_PROPERTY];
  if (!rec) return null;
  const f = issue.fields || {};
  const open = (rec.row || []).filter((c) => c.state === 'needs-person').length;
  return {
    key: issue.key,
    summary: f.summary,
    status: f.status?.name || null,
    done: f.status?.statusCategory?.key === 'done',
    parent: f.parent?.key || rec.parent,
    parentSummary: f.parent?.fields?.summary || null,
    assignee: f.assignee ? { accountId: f.assignee.accountId, displayName: f.assignee.displayName } : null,
    dutyId: rec.dutyId,
    regulator: rec.regulator,
    title: rec.title,
    due: rec.due || null,
    late: Boolean(rec.late),
    template: rec.template,
    templateName: rec.template ? TEMPLATES[rec.template]?.name : null,
    fileName: rec.fileName,
    period: periodOf(rec),
    fleetId: rec.fleetId,
    synthetic: Boolean(rec.synthetic),
    openCells: open,
    cells: rec.row ? rec.row.length : 0,
    submitted: rec.submitted || null,
  };
}

/** Filings on the desk, soonest deadline first. */
export async function listFilings({ includeDone = false, who = 'app' } = {}) {
  const desk = await getDesk();
  if (!desk?.projectKey) return { projectKey: null, filings: [], packages: [] };
  const jql = `project = "${desk.projectKey}" AND issuetype in subTaskIssueTypes()${includeDone ? '' : ' AND statusCategory != Done'} ORDER BY duedate ASC, created ASC`;
  const issues = await searchIssues(jql, { fields: ['summary', 'duedate', 'status', 'parent', 'assignee'], properties: [FILING_PROPERTY], max: 300, who });
  const profile = await getProfile();
  const filings = issues.map(filingView).filter(Boolean)
    .map((f) => ({ ...f, daysLeft: daysUntil(f.due?.date, profile.tz) }))
    .sort((a, b) => (a.due?.at || '9999').localeCompare(b.due?.at || '9999'));
  return { projectKey: desk.projectKey, filings, packages: packagesOf(filings, profile) };
}

/** The regulator files the filings add up to: one per template and quarter, or one per notice. */
function packagesOf(filings, profile) {
  const map = new Map();
  for (const f of filings) {
    if (!f.template) continue;
    const id = QUARTERLY.has(f.template) && f.period ? `${f.template}:${f.period.year}:${f.period.quarter}` : `${f.template}:${f.key}`;
    if (!map.has(id)) {
      map.set(id, {
        id,
        template: f.template,
        name: TEMPLATES[f.template].name,
        regulator: f.regulator,
        period: QUARTERLY.has(f.template) ? f.period : null,
        label: QUARTERLY.has(f.template) && f.period ? `Q${f.period.quarter} ${f.period.year}` : f.key,
        fileName: packageFileName(f.template, f.period, f.fileName, profile),
        due: f.due,
        filings: [],
        openCells: 0,
      });
    }
    const p = map.get(id);
    p.filings.push(f.key);
    p.openCells += f.openCells;
    if ((f.due?.at || '9999') < (p.due?.at || '9999')) p.due = f.due;
  }
  return [...map.values()].sort((a, b) => (a.due?.at || '9999').localeCompare(b.due?.at || '9999'));
}

/** The CSV for one package, with the regulator's headers and file name. */
export async function exportPackage(packageId, { who = 'app' } = {}) {
  const [template, a, b] = String(packageId).split(':');
  if (!TEMPLATES[template]) throw new FilingError('Unknown template.');
  const profile = await getProfile();
  const { filings } = await listFilings({ includeDone: true, who });
  const chosen = QUARTERLY.has(template) && b
    ? filings.filter((f) => f.template === template && f.period && String(f.period.year) === a && String(f.period.quarter) === b)
    : filings.filter((f) => f.template === template && f.key === a);
  if (!chosen.length) throw new FilingError('No filings in this package.');
  const rows = [];
  for (const f of chosen) {
    const rec = await getProperty(f.key, FILING_PROPERTY, who);
    if (rec?.row) rows.push(rec.row);
  }
  const csv = toCsv(template, rows);
  const fileName = packageFileName(template, QUARTERLY.has(template) && b ? { year: Number(a), quarter: Number(b) } : null, chosen[0].fileName, profile);
  const openCells = rows.reduce((n, r) => n + r.filter((c) => c.state === 'needs-person').length, 0);
  console.log('yield package exported', JSON.stringify({ packageId, rows: rows.length, openCells }));
  return { fileName, csv, rows: rows.length, openCells, filings: chosen.map((f) => f.key) };
}

/** The regulator's file name: per quarter for the quarterly reports, per notice otherwise. */
function packageFileName(template, period, filingFileName, profile) {
  if (QUARTERLY.has(template) && period) {
    return exportFileName(template, { profile, quarter: period.quarter, year: period.year, when: lastDayOfQuarter(period.year, period.quarter) });
  }
  return filingFileName || exportFileName(template, { profile });
}

function lastDayOfQuarter(year, quarter) {
  const month = quarter * 3; // 3, 6, 9, 12
  return new Date(Date.UTC(year, month, 0, 20)).toISOString();
}

/** One filing's record, for review: every column, its value, where it came from. */
export async function getFiling(key, { who = 'app' } = {}) {
  const [rec, issue] = await Promise.all([
    getProperty(key, FILING_PROPERTY, who),
    jira.get(route`/rest/api/3/issue/${key}?fields=status`, who).catch(() => null),
  ]);
  if (!rec) throw new FilingError(`${key} is not a Which Car filing.`);
  // Rows stored before columns carried their accepted values get them here, as saveCells checks them.
  const row = rec.row ? rec.row.map((c) => { const choices = choicesFor(c); return choices ? { ...c, choices } : c; }) : rec.row;
  return { key, ...rec, row, status: issue?.fields?.status?.name || null, done: issue?.fields?.status?.statusCategory?.key === 'done' };
}

/** A person fills or corrects cells. The CSV attachment is replaced with the new version. */
export async function saveCells(key, values, { accountId = null } = {}) {
  const rec = await getProperty(key, FILING_PROPERTY);
  if (!rec?.row) throw new FilingError('This filing has no prepared row.');
  // A filing that is done is what was submitted. To correct it, a person reopens the work item in
  // Jira first; then the row can change again and be submitted with a new reference.
  const issue = await jira.get(route`/rest/api/3/issue/${key}?fields=status`);
  if (issue?.fields?.status?.statusCategory?.key === 'done') throw new FilingError(`${key} is done. Reopen it in Jira before changing the row.`);
  const changed = [];
  const row = rec.row.map((c) => {
    if (!(c.column in values)) return c;
    const raw = String(values[c.column] ?? '').trim().slice(0, 2000);
    const choices = choicesFor(c);
    const v = raw && choices ? normaliseChoice(choices, raw) : raw;
    if (v === null) throw new FilingError(`${c.column} takes ${choices.join(' or ')}.`);
    if (v === c.value) return c;
    changed.push(c.column);
    // The value Which Car prepared is kept, so a person can see it and put it back.
    const prepared = c.original || { value: c.value, from: c.from, state: c.state, note: c.note ?? null };
    if (v === prepared.value) {
      const { original, ...rest } = c;
      return { ...rest, ...prepared };
    }
    return {
      ...c,
      value: v,
      from: v ? 'Entered by a person' : null,
      state: v ? 'filled' : 'needs-person',
      note: v ? null : prepared.state === 'needs-person' ? prepared.note : 'Cleared by a person',
      original: prepared,
    };
  });
  if (!changed.length) return { key, ...rec, changed };
  const csv = toCsv(rec.template, [row]);
  const attached = await attachText(key, rec.fileName, csv);
  if (rec.attachmentId) {
    await jira.del(route`/rest/api/3/attachment/${rec.attachmentId}`).catch((e) => console.warn('yield old attachment kept', String(e.message).slice(0, 120)));
  }
  const next = { ...rec, row, attachmentId: attached?.[0]?.id || null, edits: [...(rec.edits || []), { at: new Date().toISOString(), by: accountId, columns: changed }].slice(-20) };
  await setProperty(key, next, FILING_PROPERTY);
  console.log('yield filing row saved', JSON.stringify({ key, changed }));
  return { key, ...next, changed };
}

/** Record what a person submitted, close the sub-task, and note the reference on it. */
export async function markSubmitted(key, reference, { accountId = null, who = 'user' } = {}) {
  const ref = String(reference || '').trim();
  if (!ref) throw new FilingError('Enter the reference the regulator gave you.');
  const rec = await getProperty(key, FILING_PROPERTY);
  if (!rec) throw new FilingError(`${key} is not a Which Car filing.`);
  const submitted = { reference: ref.slice(0, 200), at: new Date().toISOString(), by: accountId };
  await setProperty(key, { ...rec, submitted }, FILING_PROPERTY);
  // The reference goes at the top of the description, not in a comment: the service project's
  // default automation reopens a done work item when any comment lands on it (tested live).
  const [issue, profile] = await Promise.all([
    jira.get(route`/rest/api/3/issue/${key}?fields=description`, who).catch(() => null),
    getProfile(),
  ]);
  // The desk's own date: a submission at 17:00 in San Francisco is already the next day in UTC.
  const note = adf.panel('success', adf.p(`Submitted to the ${rec.regulator} on ${humanDate(localDate(submitted.at, profile.tz))}. Reference: `, adf.strong(submitted.reference), '.'));
  const description = issue?.fields?.description?.content ? { ...issue.fields.description, content: [note, ...issue.fields.description.content] } : adf.doc(note);
  await jira.put(route`/rest/api/3/issue/${key}`, { fields: { description } }, who)
    .catch((e) => console.warn('yield submit note failed', String(e.message).slice(0, 160)));
  const closed = await transitionToDone(key, who).catch(() => false);
  console.log('yield filing submitted', JSON.stringify({ key, closed }));
  return { key, submitted, closed };
}
