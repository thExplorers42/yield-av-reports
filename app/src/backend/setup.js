// The setup page's steps: create the report desk (a JSM project with its request types and customer
// organizations), load the demo fleet, and raise sample reports. Each step is small, repeatable and
// safe to run twice, so a judge or an admin can see exactly what happened.
import { route } from '@forge/api';
import { jira, EXPERIMENTAL } from './jira.js';
import { getDesk, saveDesk, REQUEST_TYPES, ORGANIZATIONS, getProfile } from './desk.js';
import { putEvents, setFleet, getFleet, recentEvents, getSetting, setSetting } from './store.js';
import { FLEET, goldenScenario, crashScenario, noticeScenario, backgroundEvents, replayRecords, replayRecord, replayEvents, replayDescription, REPLAY_SOURCE } from '../lib/demo.js';
import { UserError } from './reports.js';
import { queueRead } from './queue.js';

const TEMPLATE = 'com.atlassian.servicedesk:company-managed-general-service-project';
const MARKER = 'Set up by Yield.';

// The project property that marks the desk. The manifest shows the Vehicle report panel only on projects
// that have it, so other projects on the site never see the panel (D26).
export const DESK_PROPERTY = 'yield-desk';

/** Marks the desk project, once; true when the mark is there. Never fails the caller: the panel is all it decides. */
export async function markDesk(projectKey, who = 'user') {
  if (!projectKey) return false;
  const path = route`/rest/api/3/project/${projectKey}/properties/${DESK_PROPERTY}`;
  try {
    const found = await jira.get(path, who).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (found) return true;
    await jira.put(path, { app: 'Yield', desk: projectKey, markedAt: new Date().toISOString() }, who);
    console.log('yield setup desk marked', JSON.stringify({ projectKey }));
    return true;
  } catch (e) {
    console.warn('yield setup desk mark failed', JSON.stringify({ projectKey, status: e.status || null }));
    return false;
  }
}

/** Takes the mark off a project that is no longer the desk, so the panel leaves with it. */
async function unmarkDesk(projectKey, who = 'user') {
  try {
    await jira.del(route`/rest/api/3/project/${projectKey}/properties/${DESK_PROPERTY}`, who);
  } catch (e) {
    if (e.status !== 404) console.warn('yield setup desk unmark failed', JSON.stringify({ projectKey, status: e.status || null }));
  }
}

/** What exists so far, for the setup page's checklist. */
export async function setupStatus() {
  const [desk, fleet, profile, demoLoadedAt] = await Promise.all([getDesk(), getFleet(), getProfile(), getSetting('demo-loaded-at', null)]);
  let events = [];
  try { events = await recentEvents(5); } catch { events = []; }
  // A desk set up before the panel checked for the mark gets it here, the next time an admin opens Setup.
  const marked = desk?.projectKey ? await markDesk(desk.projectKey) : false;
  return {
    desk,
    marked,
    profile,
    fleet: { vehicles: fleet.length, recentEvents: events.length, loadedAt: demoLoadedAt },
    steps: {
      project: Boolean(desk?.serviceDeskId),
      requestTypes: Boolean(desk?.requestTypes?.length),
      organizations: Boolean(desk?.organizations?.length),
      fleet: fleet.length > 0,
    },
    replay: { source: REPLAY_SOURCE, records: replayRecords(12).map((r) => ({ caseId: r.caseId, filed: r.filed, place: r.place, category: r.category, used: Boolean(desk?.replayed?.[r.caseId]), issueKey: desk?.replayed?.[r.caseId] || null })) },
  };
}

/** Step 1: the JSM project. Never adopts someone else's project. */
export async function createProject({ projectKey, projectName, accountId }) {
  const key = String(projectKey || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9]{1,9}$/.test(key)) throw new UserError('Use 2 to 10 capital letters or digits for the key, starting with a letter (for example AVR).');
  const name = String(projectName || '').trim() || 'Vehicle reports';
  const previous = await getDesk();
  let project = await jira.get(route`/rest/api/3/project/${key}?expand=description,issueTypes`, 'user').catch((e) => {
    if (e.status === 404) return null;
    throw e;
  });
  if (project) {
    const ours = previous?.projectKey === key || String(project.description || '').includes(MARKER);
    if (!ours) throw new UserError(`A project with the key ${key} already exists. Yield creates its own desk, so choose a new key.`);
    if (project.projectTypeKey !== 'service_desk') throw new UserError(`${key} is not a service project.`);
  } else {
    await jira.post(route`/rest/api/3/project`, {
      key,
      name,
      projectTypeKey: 'service_desk',
      projectTemplateKey: TEMPLATE,
      leadAccountId: accountId,
      assigneeType: 'UNASSIGNED',
      description: `Reports about the fleet's driverless vehicles from the public, first responders and the city. ${MARKER}`,
    }, 'user').catch((e) => {
      // Jira explains a refused project per field: a name already in use (names are unique on a
      // site), a key held by another project or by one in the trash. Say it in the setup's words.
      const errors = e.status === 400 && e.body && typeof e.body === 'object' ? e.body.errors || {} : {};
      if (errors.projectName) throw new UserError(`A project named "${name}" already exists on this site. Choose another name.`);
      if (errors.projectKey) throw new UserError(`${String(errors.projectKey).replace(/\.?$/, '.')} Choose another key.`);
      const messages = Object.values(errors).map(String);
      if (messages.length) throw new UserError(messages.join(' '));
      throw e;
    });
    project = await jira.get(route`/rest/api/3/project/${key}?expand=description,issueTypes`, 'user');
  }
  const serviceDesk = await jira.get(route`/rest/servicedeskapi/servicedesk/${`projectKey:${key}`}`, 'user');
  const types = project.issueTypes || [];
  const requestType = types.find((t) => !t.subtask && /request or incident/i.test(t.name)) || types.find((t) => !t.subtask && !/^task$/i.test(t.name));
  const subtask = types.find((t) => t.subtask);
  const desk = await saveDesk({
    ...(previous?.projectKey === key ? previous : {}),
    projectKey: key,
    projectId: String(project.id),
    projectName: project.name,
    serviceDeskId: String(serviceDesk.id),
    requestIssueTypeId: requestType ? String(requestType.id) : null,
    subtaskTypeId: subtask ? String(subtask.id) : null,
    createdAt: previous?.createdAt || new Date().toISOString(),
  });
  await markDesk(key);
  if (previous?.projectKey && previous.projectKey !== key) await unmarkDesk(previous.projectKey);
  console.log('yield setup project', JSON.stringify({ projectKey: key, serviceDeskId: desk.serviceDeskId, subtask: Boolean(subtask) }));
  return desk;
}

/** Step 2: one-sentence request types (D4). Existing ones with the same name are reused. */
export async function createRequestTypes() {
  const desk = await getDesk();
  if (!desk?.serviceDeskId) throw new UserError('Create the project first.');
  const list = await jira.get(route`/rest/servicedeskapi/servicedesk/${desk.serviceDeskId}/requesttype?limit=100`, 'user', EXPERIMENTAL);
  const existing = list?.values || [];
  const out = [];
  for (const t of REQUEST_TYPES) {
    let rt = existing.find((x) => x.name === t.name);
    if (!rt) {
      rt = await jira.post(route`/rest/servicedeskapi/servicedesk/${desk.serviceDeskId}/requesttype`, {
        issueTypeId: desk.requestIssueTypeId, name: t.name, description: t.description, helpText: t.helpText,
      }, 'user', EXPERIMENTAL);
    }
    out.push({ id: String(rt.id), kind: t.kind, name: t.name, onPortal: Boolean(rt.groupIds?.length) });
  }
  const saved = await saveDesk({ ...desk, requestTypes: out });
  console.log('yield setup request types', JSON.stringify(out.map((x) => ({ id: x.id, kind: x.kind }))));
  return saved;
}

/** Step 3: customer organizations, added to the desk so each department sees its own requests. */
export async function createOrganizations() {
  const desk = await getDesk();
  if (!desk?.serviceDeskId) throw new UserError('Create the project first.');
  const out = [];
  for (const o of ORGANIZATIONS) {
    // "Returns the created organization or the existing organization if name already exists."
    const org = await jira.post(route`/rest/servicedeskapi/organization`, { name: o.name }, 'user');
    await jira.post(route`/rest/servicedeskapi/servicedesk/${desk.serviceDeskId}/organization`, { organizationId: Number(org.id) }, 'user');
    out.push({ id: String(org.id), name: o.name, role: o.role });
  }
  const saved = await saveDesk({ ...desk, organizations: out });
  console.log('yield setup organizations', JSON.stringify(out.map((x) => x.id)));
  return saved;
}

/** Optional: a demo reporter the admin controls, in the fire department organization. */
export async function addDemoReporter({ email, displayName }) {
  const desk = await getDesk();
  if (!desk?.serviceDeskId) throw new UserError('Create the project first.');
  const address = String(email || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) throw new UserError('Enter an email address you own, for example a plus-address of your own.');
  let accountId;
  try {
    const c = await jira.post(route`/rest/servicedeskapi/customer`, { email: address, displayName: displayName || 'Demo reporter' }, 'user');
    accountId = c.accountId;
  } catch (e) {
    // An existing account: find it by email.
    const found = await jira.get(route`/rest/api/3/user/search?query=${address}`, 'user').catch(() => []);
    accountId = found?.[0]?.accountId;
    if (!accountId) throw e;
  }
  await jira.post(route`/rest/servicedeskapi/servicedesk/${desk.serviceDeskId}/customer`, { accountIds: [accountId] }, 'user');
  const fire = desk.organizations?.find((o) => o.role === 'fire');
  if (fire) await jira.post(route`/rest/servicedeskapi/organization/${fire.id}/user`, { accountIds: [accountId] }, 'user');
  const saved = await saveDesk({ ...desk, demoReporter: { accountId, displayName: displayName || 'Demo reporter', organization: fire?.name || null } });
  console.log('yield setup demo reporter added');
  return saved;
}

/** Step 4: the demo fleet registry and a day of ordinary vehicle events (synthetic, labelled). */
export async function loadFleet() {
  const now = new Date().toISOString();
  await setFleet(FLEET);
  const events = backgroundEvents(now);
  // Fleet events near the real 311 complaints the desk can replay (D6).
  for (const r of replayRecords()) events.push(...replayEvents(r));
  const saved = await putEvents(events);
  await setSetting('demo-loaded-at', now);
  console.log('yield setup fleet', JSON.stringify({ vehicles: FLEET.length, events: saved }));
  return { vehicles: FLEET.length, events: saved };
}

const SCENARIOS = { golden: goldenScenario, crash: crashScenario, notice: noticeScenario };

/**
 * A sample report, written relative to now (D12), with the fleet events that explain it. The
 * request is raised by the admin (or on behalf of the demo reporter) and is labelled synthetic.
 */
export async function raiseSample(kind, { accountId = null } = {}) {
  const desk = await getDesk();
  if (!desk?.requestTypes?.length) throw new UserError('Create the desk first.');
  const make = SCENARIOS[kind];
  if (!make) throw new UserError('Unknown sample.');
  const sc = make(new Date().toISOString());
  await putEvents(sc.events);
  const type = desk.requestTypes.find((t) => t.kind === sc.report.requestType) || desk.requestTypes.find((t) => t.kind === 'report');
  const body = {
    serviceDeskId: desk.serviceDeskId,
    requestTypeId: type.id,
    requestFieldValues: { summary: sc.report.description.slice(0, 254) },
  };
  if (desk.demoReporter?.accountId && kind === 'golden') body.raiseOnBehalfOf = desk.demoReporter.accountId;
  const req = await jira.post(route`/rest/servicedeskapi/request`, body, 'user');
  await labelSynthetic(req.issueKey, 'This is a synthetic sample report raised from Yield setup. Tollwind is a fictional operator, and the vehicle events that explain it are synthetic demo data.');
  // The trigger ignores requests the app raises, so the read is queued here.
  await queueRead(req.issueKey, 'setup');
  console.log('yield sample raised', JSON.stringify({ kind, issueKey: req.issueKey, events: sc.events.length, by: accountId ? 'admin' : null }));
  return { issueKey: req.issueKey, kind };
}

/** A real 311 record from DataSF, raised as a City 311 request (D6). */
export async function raise311(caseId) {
  const desk = await getDesk();
  if (!desk?.requestTypes?.length) throw new UserError('Create the desk first.');
  const rec = replayRecord(caseId);
  if (!rec) throw new UserError('That 311 record is not in the replay set.');
  const type = desk.requestTypes.find((t) => t.kind === 'city-311');
  const category = rec.category ? rec.category.replace('_', ' ') : 'not recorded';
  const summary = `City 311 record ${rec.caseId}: autonomous vehicle complaint (${category}), ${rec.place}`.slice(0, 254);
  await putEvents(replayEvents(rec));
  const req = await jira.post(route`/rest/servicedeskapi/request`, {
    serviceDeskId: desk.serviceDeskId, requestTypeId: type.id, requestFieldValues: { summary },
  }, 'user');
  // The published fields, for people to read on the work item.
  await jira.put(route`/rest/api/3/issue/${req.issueKey}`, {
    fields: { description: { type: 'doc', version: 1, content: replayDescription(rec).split('\n').map((line) => ({ type: 'paragraph', content: [{ type: 'text', text: line }] })) } },
  }, 'user').catch((e) => console.warn('yield 311 description not set', String(e.message).slice(0, 160)));
  await labelSynthetic(req.issueKey, 'Real City 311 record (DataSF, PDDL 1.0). Any Tollwind vehicle event shown for it is synthetic demo data.');
  await queueRead(req.issueKey, 'setup');
  await saveDesk({ ...desk, replayed: { ...(desk.replayed || {}), [rec.caseId]: req.issueKey } });
  console.log('yield 311 raised', JSON.stringify({ caseId: rec.caseId, issueKey: req.issueKey }));
  return { issueKey: req.issueKey, caseId: rec.caseId };
}

async function labelSynthetic(issueKey, text) {
  await jira.post(route`/rest/api/3/issue/${issueKey}/comment`, {
    body: { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] },
    properties: [{ key: 'sd.public.comment', value: { internal: true } }],
  }, 'user').catch((e) => console.warn('yield label failed', String(e.message).slice(0, 160)));
}
