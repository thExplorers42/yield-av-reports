// Entry points: the product trigger and queue consumer that read new reports, the resolver behind
// the report panel, the Filings queue page and the setup page, and the Rovo actions / MCP tools.
import { makeResolver } from '@forge/resolver';
import { route } from '@forge/api';
import { getProperty, jira, FILING_PROPERTY } from './backend/jira.js';
import { queueRead, readQueuedRecently } from './backend/queue.js';
import { getDesk, getProfile, isDeskReport, saveProfile } from './backend/desk.js';
import {
  analyzeIssue, showPanelByDefault, confirmVehicle, rejectVehicle, unconfirmVehicle, restoreVehicle,
  correctFact, createFilings, draftFor, sendReply, UserError,
} from './backend/reports.js';
import { listFilings, exportPackage, getFiling, saveCells, markSubmitted, FilingError } from './backend/filings.js';
import {
  setupStatus, createProject, createRequestTypes, createOrganizations, addDemoReporter, loadFleet, raiseSample, raise311,
} from './backend/setup.js';
import { previewImport, runImport, removeImport } from './backend/import.js';
import { panelView } from './backend/view.js';
import { tourSeen, markTourSeen } from './backend/tour.js';

export {
  getReportAnalysis, listDueFilings, draftReporterReply, confirmVehicleMatch, createRequiredFilings, recordVehicleEvent, findReportsNear,
} from './backend/actions.js';

// ---------- reading new reports ----------

/** avi:jira:created:issue. Only the desk's own reports are queued; filings and other projects are not. */
export async function onIssueCreated(event) {
  const issue = event?.issue;
  const desk = await getDesk();
  if (!isDeskReport(issue, desk)) return;
  await queueRead(issue.key, 'trigger');
}

/** Queue consumer: read the report (model, with the rules as the fallback) and open the panel by default. */
export async function onReportQueued(event) {
  const { issueKey, reason } = event?.body || {};
  if (!issueKey) return;
  await analyzeIssue(issueKey, { reason: reason || 'created' });
  await showPanelByDefault(issueKey);
}

// ---------- the UI resolver ----------

// Named export: @forge/resolver is CommonJS, and its default export depends on bundler interop.
const definitions = {};

/** Run a resolver body; return person-readable errors instead of throwing into the UI. */
function guarded(name, modules, fn) {
  definitions[name] = async (req) => {
    const moduleKey = req.context?.moduleKey;
    if (modules && moduleKey && !modules.includes(moduleKey)) return { error: 'Not available here.' };
    try {
      return await fn(req);
    } catch (e) {
      if (e instanceof UserError || e instanceof FilingError) return { error: e.message };
      console.error(`yield ${name} failed`, String(e?.stack || e).slice(0, 800));
      const status = e?.status ? ` (Jira said ${e.status})` : '';
      return { error: `Something went wrong${status}. If it keeps happening, a Jira admin can find the details in the app's logs.`, detail: String(e?.message || e).slice(0, 300) };
    }
  };
}

const PANEL = ['yield-panel'];
const SETUP = ['yield-setup'];
const QUEUE = ['yield-filings'];

function issueKeyOf(req) {
  const key = req.context?.extension?.issue?.key;
  if (!key) throw new UserError('Open this from a work item.');
  return key;
}

async function reportView(issueKey, analysis) {
  const profile = await getProfile();
  const { text, basis } = await draftFor(issueKey).catch(() => ({ text: '', basis: [] }));
  return { report: panelView(analysis, { issueKey, tz: profile.tz, draft: { text, basis }, profile }) };
}

guarded('getReport', PANEL, async (req) => {
  const issueKey = issueKeyOf(req);
  const desk = await getDesk();
  if (!desk?.projectKey) return { state: 'no-desk' };
  if (issueKey.split('-')[0] !== desk.projectKey) return { state: 'not-desk', projectKey: desk.projectKey };
  const analysis = await getProperty(issueKey);
  if (!analysis) {
    // A filing keeps its report on the request it came from; it is never read as a report itself.
    const filing = await getProperty(issueKey, FILING_PROPERTY);
    if (filing) return { state: 'filing', parentKey: filing.parent || null };
    // Not read yet: ask once, in case the event that queues the read was lost (never a second read).
    if (!(await readQueuedRecently(issueKey))) {
      const issue = await jira.get(route`/rest/api/3/issue/${issueKey}?fields=project,issuetype`).catch(() => null);
      if (isDeskReport(issue, desk)) await queueRead(issueKey, 'panel');
    }
    return { state: 'reading', issueKey };
  }
  return { state: 'ready', ...(await reportView(issueKey, analysis)) };
});

guarded('readAgain', PANEL, async (req) => {
  const issueKey = issueKeyOf(req);
  const a = await analyzeIssue(issueKey, { reason: 'read-again', readAgain: true, log: { at: new Date().toISOString(), action: 'read-again', by: req.context.accountId, detail: null } });
  return { state: 'ready', ...(await reportView(issueKey, a)) };
});

const who = (req) => ({ accountId: req.context?.accountId || null, via: 'panel' });

guarded('confirm', PANEL, async (req) => {
  const issueKey = issueKeyOf(req);
  return { state: 'ready', ...(await reportView(issueKey, await confirmVehicle(issueKey, req.payload.eventId, who(req)))) };
});

guarded('reject', PANEL, async (req) => {
  const issueKey = issueKeyOf(req);
  return { state: 'ready', ...(await reportView(issueKey, await rejectVehicle(issueKey, req.payload.eventId, who(req)))) };
});

guarded('unconfirm', PANEL, async (req) => {
  const issueKey = issueKeyOf(req);
  return { state: 'ready', ...(await reportView(issueKey, await unconfirmVehicle(issueKey, who(req)))) };
});

guarded('restore', PANEL, async (req) => {
  const issueKey = issueKeyOf(req);
  return { state: 'ready', ...(await reportView(issueKey, await restoreVehicle(issueKey, req.payload.eventId, who(req)))) };
});

guarded('correct', PANEL, async (req) => {
  const issueKey = issueKeyOf(req);
  const { key, value } = req.payload || {};
  return { state: 'ready', ...(await reportView(issueKey, await correctFact(issueKey, key, value, who(req)))) };
});

guarded('createFilings', PANEL, async (req) => {
  const issueKey = issueKeyOf(req);
  const { created, skipped, analysis } = await createFilings(issueKey, req.payload?.dutyIds || [], who(req));
  return { state: 'ready', created, skipped, ...(await reportView(issueKey, analysis)) };
});

guarded('sendReply', PANEL, async (req) => {
  const issueKey = issueKeyOf(req);
  return { state: 'ready', sent: true, ...(await reportView(issueKey, await sendReply(issueKey, req.payload?.text, who(req)))) };
});

// Filings queue page
// JSM lists the Filings page in every service project's queues (queue pages take no display conditions),
// so in any project but the desk it only points to the desk's own page.
guarded('listFilings', QUEUE, async (req) => {
  const desk = await getDesk();
  const here = req.context?.extension?.project?.key || null;
  if (desk?.projectKey && here && here !== desk.projectKey) return { projectKey: desk.projectKey, elsewhere: here, filings: [], packages: [] };
  return listFilings({ includeDone: Boolean(req.payload?.includeDone), who: 'user' });
});
guarded('getFiling', QUEUE, async (req) => ({ filing: await getFiling(req.payload?.key, { who: 'user' }) }));
guarded('saveCells', QUEUE, async (req) => ({ filing: await saveCells(req.payload?.key, req.payload?.values || {}, { accountId: req.context.accountId }) }));
guarded('markSubmitted', QUEUE, async (req) => markSubmitted(req.payload?.key, req.payload?.reference, { accountId: req.context.accountId, who: 'user' }));
guarded('exportPackage', QUEUE, async (req) => exportPackage(req.payload?.packageId, { who: 'user' }));

// Setup page
guarded('setupStatus', SETUP, async () => setupStatus());
guarded('setupProject', SETUP, async (req) => ({ desk: await createProject({ ...req.payload, accountId: req.context.accountId }) }));
guarded('setupRequestTypes', SETUP, async () => ({ desk: await createRequestTypes() }));
guarded('setupOrganizations', SETUP, async () => ({ desk: await createOrganizations() }));
guarded('setupReporter', SETUP, async (req) => ({ desk: await addDemoReporter(req.payload || {}) }));
guarded('setupFleet', SETUP, async () => loadFleet());
guarded('previewImport', SETUP, async (req) => previewImport(req.payload));
guarded('runImport', SETUP, async (req) => runImport(req.payload));
guarded('removeImport', SETUP, async () => removeImport());
guarded('saveProfile', SETUP, async (req) => ({ profile: await saveProfile(req.payload?.profile) }));
guarded('raiseSample', SETUP, async (req) => raiseSample(req.payload?.kind, { accountId: req.context.accountId }));
guarded('raise311', SETUP, async (req) => raise311(req.payload?.caseId));

// The first-run tour, on every screen. The screen is the module that asks, never a value it sends.
const screenOf = (req) => String(req.context?.moduleKey || '').replace(/^yield-/, '');
guarded('tourState', null, async (req) => ({ seen: await tourSeen(req.context?.accountId, screenOf(req)) }));
guarded('tourDone', null, async (req) => {
  await markTourSeen(req.context?.accountId, screenOf(req));
  return { seen: true };
});

export const handler = makeResolver(definitions);
