// What the setup page created, and the operator's profile. Kept in Forge storage so every
// function (trigger, panel, actions) reads the same desk.
import { route } from '@forge/api';
import { getSetting, setSetting } from './store.js';
import { jira } from './jira.js';
import { DEFAULT_PROFILE } from '../lib/duties.js';

/** Request types the setup page creates, one field each (D4). `kind` is what the analysis uses. */
export const REQUEST_TYPES = [
  {
    kind: 'emergency',
    name: 'A vehicle blocked an emergency response',
    description: 'One of our driverless vehicles got in the way of fire, police or an ambulance.',
    helpText: 'Tell us what happened and where, in one sentence. You do not need the plate or the vehicle number.',
  },
  {
    kind: 'report',
    name: 'Report a problem with a vehicle',
    description: 'A driverless vehicle stopped, blocked the road, drove unsafely or hit something.',
    helpText: 'Tell us what you saw, where and roughly when. You do not need the plate or the vehicle number.',
  },
  {
    kind: 'notice',
    name: 'Notice of AV Noncompliance (OL 325)',
    description: 'For police officers who issued a California Notice of AV Noncompliance to one of our vehicles.',
    helpText: 'Give the place, the time and the vehicle number on the notice, and say if you marked priority review.',
  },
  {
    kind: 'city-311',
    name: 'City 311 record',
    description: 'A complaint the city received through 311 about a driverless vehicle.',
    helpText: 'The 311 case number and what the record says.',
  },
];

/** Customer organizations for the people who report most. `role` feeds the analysis. */
export const ORGANIZATIONS = [
  { name: 'San Francisco Fire Department', role: 'fire' },
  { name: 'San Francisco Police Department', role: 'police' },
  { name: 'City 311 feed', role: null },
];

export async function getDesk() {
  return getSetting('desk', null);
}

export async function saveDesk(desk) {
  await setSetting('desk', desk);
  return desk;
}

export async function getProfile() {
  return { ...DEFAULT_PROFILE, ...(await getSetting('profile', {})) };
}

export async function saveProfile(profile) {
  const allowed = ['operator', 'tcpId', 'dmvPermitId', 'dmvPermit', 'cpucProgram'];
  const clean = Object.fromEntries(Object.entries(profile || {}).filter(([k, v]) => allowed.includes(k) && typeof v === 'string' && v.trim()).map(([k, v]) => [k, v.trim()]));
  await setSetting('profile', clean);
  return getProfile();
}

/** Which kind of report a request type stands for: the setup's own types first, then by name. */
export function kindOf(requestType, desk) {
  if (!requestType) return 'report';
  const mine = desk?.requestTypes?.find((t) => String(t.id) === String(requestType.id));
  if (mine) return mine.kind;
  const name = requestType.name || '';
  if (/emergency/i.test(name)) return 'emergency';
  if (/noncompliance|OL ?325/i.test(name)) return 'notice';
  if (/\b311\b/.test(name)) return 'city-311';
  return 'report';
}

/** The site's "Request Type" field id (it differs per site), found once and remembered. */
export async function requestTypeFieldId() {
  const cached = await getSetting('request-type-field', null);
  if (cached) return cached;
  const fields = await jira.get(route`/rest/api/3/field`);
  const f = (fields || []).find((x) => x.schema?.custom === 'com.atlassian.servicedesk:vp-origin');
  if (f) await setSetting('request-type-field', f.id);
  return f?.id || null;
}

/** Is this work item one of the desk's reports (not a filing sub-task, not another project)? */
export function isDeskReport(issue, desk) {
  const fields = issue?.fields || {};
  if (!desk?.projectKey) return false;
  if (fields.project?.key !== desk.projectKey) return false;
  if (fields.issuetype?.subtask) return false;
  return true;
}
