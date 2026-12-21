// Thin helpers over the Jira and Jira Service Management REST APIs.
// `who` is 'app' (the app user; triggers, consumers, Rovo actions) or 'user' (the person using a
// panel or page; only inside UI resolvers).
import { AsyncLocalStorage } from 'node:async_hooks';
import api, { route } from '@forge/api';

export const PROPERTY = 'yield.analysis';
export const FILING_PROPERTY = 'yield.filing';

// The development test hook (src/devhook.js, deployed only by scripts/deploy-dev.sh) has no user,
// so it runs resolver bodies as the app user. Nothing in the product sets this.
const actor = new AsyncLocalStorage();
export const runAsAppForTests = (fn) => actor.run('app', fn);

const as = (who) => ((actor.getStore() || who) === 'user' ? api.asUser() : api.asApp());

async function call(who, path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  if (typeof options.body === 'string') headers['Content-Type'] = 'application/json';
  const res = await as(who).requestJira(path, { ...options, headers });
  if (res.status === 204) return null;
  const text = await res.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  if (!res.ok) {
    const detail = typeof body === 'string' ? body : JSON.stringify(body);
    const err = new Error(`Jira ${options.method || 'GET'} failed with ${res.status}: ${String(detail).slice(0, 400)}`);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

export const jira = {
  get: (path, who = 'app', headers) => call(who, path, { headers }),
  post: (path, data, who = 'app', headers) => call(who, path, { method: 'POST', body: JSON.stringify(data), headers }),
  put: (path, data, who = 'app') => call(who, path, { method: 'PUT', body: JSON.stringify(data) }),
  del: (path, who = 'app') => call(who, path, { method: 'DELETE' }),
};

// JSM marks some endpoints (request types) as experimental; they need this header.
export const EXPERIMENTAL = { 'X-ExperimentalApi': 'opt-in' };

export async function getProperty(issueKey, key = PROPERTY, who = 'app') {
  try {
    const r = await jira.get(route`/rest/api/3/issue/${issueKey}/properties/${encodeURIComponent(key)}`, who);
    return r?.value ?? null;
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

export async function setProperty(issueKey, value, key = PROPERTY) {
  await jira.put(route`/rest/api/3/issue/${issueKey}/properties/${encodeURIComponent(key)}`, value);
}

/**
 * A comment on a request, public (the reporter gets it by email) or internal. It goes in as ADF through the
 * platform API with JSM's sd.public.comment property: the request API reads text as wiki markup, which turns the
 * work item key in "Your reference is AVR-1" into a large link card in the help centre.
 */
export async function addComment(issueKey, body, { isPublic, who = 'user' }) {
  return jira.post(route`/rest/api/3/issue/${issueKey}/comment`, {
    body: textToAdf(body),
    properties: [{ key: 'sd.public.comment', value: { internal: !isPublic } }],
  }, who);
}

/** Plain text to ADF: blank lines separate paragraphs, single line breaks stay line breaks. */
export function textToAdf(text) {
  const paragraphs = String(text || '').replace(/\r\n?/g, '\n').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return adf.doc(paragraphs.map((p) => ({
    type: 'paragraph',
    content: p.split('\n').flatMap((line, i) => [...(i ? [{ type: 'hardBreak' }] : []), ...(line ? [{ type: 'text', text: line }] : [])]),
  })));
}

export async function searchIssues(jql, { fields = ['summary', 'duedate', 'status', 'parent'], properties = [], max = 100, who = 'app' } = {}) {
  const out = [];
  let nextPageToken;
  do {
    const body = { jql, fields, maxResults: Math.min(100, max), properties };
    if (nextPageToken) body.nextPageToken = nextPageToken;
    const r = await jira.post(route`/rest/api/3/search/jql`, body, who);
    out.push(...(r.issues || []));
    nextPageToken = r.nextPageToken;
  } while (nextPageToken && out.length < max);
  return out;
}

/**
 * Attach a UTF-8 text file. The multipart body is built by hand so the boundary and part headers
 * are exactly what the attachments endpoint expects (part name "file", no-check token).
 */
export async function attachText(issueKey, fileName, text, mime = 'text/csv') {
  const boundary = `----yield${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
  const safeName = fileName.replace(/["\r\n]/g, '');
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${safeName}"\r\nContent-Type: ${mime}\r\n\r\n`, 'utf8'),
    Buffer.from(text, 'utf8'),
    Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8'),
  ]);
  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/attachments`, {
    method: 'POST',
    headers: { 'X-Atlassian-Token': 'no-check', Accept: 'application/json', 'Content-Type': `multipart/form-data; boundary=${boundary}` },
    body,
  });
  if (!res.ok) throw new Error(`Attachment failed with ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** Move a work item to the first transition that lands in a Done status. */
export async function transitionToDone(issueKey, who = 'app') {
  const r = await jira.get(route`/rest/api/3/issue/${issueKey}/transitions`, who);
  const t = (r.transitions || []).find((x) => x.to?.statusCategory?.key === 'done');
  if (!t) return false;
  await jira.post(route`/rest/api/3/issue/${issueKey}/transitions`, { transition: { id: t.id } }, who);
  return true;
}

// ---------- Atlassian Document Format ----------

/** Plain text of an ADF document (or a plain string), keeping paragraph breaks. */
export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  const out = [];
  const walk = (n) => {
    if (!n) return;
    if (n.type === 'text') { out.push(n.text || ''); return; }
    if (n.type === 'hardBreak') { out.push('\n'); return; }
    if (n.type === 'mention') { out.push(n.attrs?.text || ''); return; }
    for (const c of n.content || []) walk(c);
    if (['paragraph', 'heading', 'listItem', 'blockquote', 'codeBlock'].includes(n.type)) out.push('\n');
  };
  walk(node);
  return out.join('').replace(/\n{3,}/g, '\n\n').trim();
}

const textNode = (x) => (typeof x === 'string' ? { type: 'text', text: x } : x);

export const adf = {
  doc: (...content) => ({ type: 'doc', version: 1, content: content.flat().filter(Boolean) }),
  p: (...parts) => ({ type: 'paragraph', content: parts.flat().filter((x) => x !== null && x !== undefined && x !== '').map(textNode) }),
  strong: (text) => ({ type: 'text', text, marks: [{ type: 'strong' }] }),
  em: (text) => ({ type: 'text', text, marks: [{ type: 'em' }] }),
  link: (text, href) => ({ type: 'text', text, marks: [{ type: 'link', attrs: { href } }] }),
  h: (level, text) => ({ type: 'heading', attrs: { level }, content: [{ type: 'text', text }] }),
  quote: (text) => ({ type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] }),
  list: (items) => ({
    type: 'bulletList',
    content: items.filter(Boolean).map((i) => ({ type: 'listItem', content: [{ type: 'paragraph', content: (Array.isArray(i) ? i : [i]).map(textNode) }] })),
  }),
  panel: (kind, ...content) => ({ type: 'panel', attrs: { panelType: kind }, content: content.flat().filter(Boolean) }),
};
