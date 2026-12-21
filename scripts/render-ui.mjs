#!/usr/bin/env node
// Render the three UI Kit screens in Node, without a browser, using real resolver responses
// captured from the demo site through the development test hook. It catches runtime errors in the
// screens and prints each screen as an outline (what a person would read and click), so copy and
// structure can be reviewed. The host's own rendering (Atlaskit styling) is not reproduced.
//
//   node scripts/render-ui.mjs capture        # fetch fixtures from the demo site into .dev/ui/
//   node scripts/render-ui.mjs [screen:case]  # render all cases, or one, e.g. panel:golden
//   node scripts/render-ui.mjs filings:open --click "Review row"   # click a button (repeatable), then outline
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const APP = path.join(ROOT, 'app');
const OUT = path.join(ROOT, '.dev/ui');
fs.mkdirSync(OUT, { recursive: true });

// ---------- fixtures ----------

function loadEnv(file) {
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
  return out;
}

async function capture() {
  const hookEnv = loadEnv(path.join(ROOT, '.dev/test.env'));
  const state = JSON.parse(fs.readFileSync(path.join(ROOT, '.dev/state.json'), 'utf8'));
  const call = async (moduleKey, functionKey, payload = {}, issueKey = null) => {
    const res = await fetch(hookEnv.YIELD_TEST_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-yield-test-key': hookEnv.YIELD_TEST_KEY },
      body: JSON.stringify({ op: 'resolver', moduleKey, functionKey, payload, issueKey }),
    });
    const out = await res.json();
    if (!out.ok) throw new Error(out.error);
    return out.result;
  };
  const fixtures = {
    'panel:golden': { getReport: await call('yield-panel', 'getReport', {}, state.golden) },
    'panel:candidate': { getReport: await call('yield-panel', 'getReport', {}, state.trigger) },
    'panel:no-vehicle': { getReport: await call('yield-panel', 'getReport', {}, state.replay) },
    'panel:notice': { getReport: await call('yield-panel', 'getReport', {}, state.notice) },
    'panel:crash': { getReport: await call('yield-panel', 'getReport', {}, state.crash) },
    'panel:reading': { getReport: { state: 'reading', issueKey: 'AVR-99' } },
    'panel:not-desk': { getReport: { state: 'not-desk', projectKey: 'AVR' } },
    'panel:no-desk': { getReport: { state: 'no-desk' } },
    'panel:error': { getReport: { error: 'Something went wrong (Jira said 500). If it keeps happening, a Jira admin can find the details in the app\'s logs.' } },
    'filings:open': { listFilings: await call('yield-filings', 'listFilings', {}) },
    'setup:done': { setupStatus: await call('yield-setup', 'setupStatus', {}) },
    'setup:fresh': { setupStatus: { desk: null, profile: (await call('yield-setup', 'setupStatus', {})).profile, fleet: { vehicles: 0, recentEvents: 0, loadedAt: null }, steps: { project: false, requestTypes: false, organizations: false, fleet: false }, replay: { source: 'DataSF', records: [] } } },
  };
  const open = fixtures['filings:open'].listFilings.filings.find((f) => f.openCells > 0);
  if (open) fixtures['filings:open'].getFiling = await call('yield-filings', 'getFiling', { key: open.key });
  fs.writeFileSync(path.join(OUT, 'fixtures.json'), JSON.stringify(fixtures, null, 1));
  console.log(`captured ${Object.keys(fixtures).length} cases into .dev/ui/fixtures.json`);
}

// ---------- rendering ----------

function bundle(screen) {
  const outfile = path.join(OUT, `${screen}.cjs`);
  execFileSync('npx', ['--yes', 'esbuild@0.25.11', path.join(APP, `src/frontend/${screen}.jsx`), '--bundle', '--platform=node', '--format=cjs',
    `--outfile=${outfile}`, '--log-level=warning', '--jsx=transform', '--define:process.env.NODE_ENV="production"'], { cwd: APP, stdio: ['ignore', 'inherit', 'inherit'] });
  return outfile;
}

const SKIP_PROPS = new Set(['children', 'xcss', 'testId', 'key', 'id', 'labelFor', 'name']);

function outline(node, depth = 0, lines = []) {
  if (!node) return lines;
  const pad = '  '.repeat(depth);
  if (node.type === 'String') {
    lines.push(`${pad}"${node.props?.text}"`);
    return lines;
  }
  const props = Object.entries(node.props || {})
    .filter(([k, v]) => !SKIP_PROPS.has(k) && typeof v !== 'function' && v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v).slice(0, 80) : JSON.stringify(v)}`);
  const handlers = Object.entries(node.props || {}).filter(([, v]) => typeof v === 'function').map(([k]) => k);
  const label = node.type === 'Root' ? null : `${pad}<${node.type}${props.length ? ` ${props.join(' ')}` : ''}${handlers.length ? ` {${handlers.join(',')}}` : ''}>`;
  if (label) lines.push(label);
  for (const c of node.children || []) outline(c, label ? depth + 1 : depth, lines);
  return lines;
}

function findAll(node, pred, acc = []) {
  if (!node) return acc;
  if (pred(node)) acc.push(node);
  for (const c of node.children || []) findAll(c, pred, acc);
  return acc;
}

async function render(screen, caseName, fixture, clicks = []) {
  const docs = [];
  const raw = [];
  const errors = [];
  const invoked = [];
  let picture = null;
  globalThis.self = globalThis;
  globalThis.__bridge = {
    callBridge: async (cmd, data) => {
      if (cmd === 'reconcile') { raw.push(data.forgeDoc); docs.push(JSON.parse(JSON.stringify(data.forgeDoc))); return undefined; }
      if (cmd === 'onError') { errors.push(String(data?.error?.message || data?.error)); return undefined; }
      if (cmd === 'invoke') {
        invoked.push(data.functionKey);
        if (!(data.functionKey in fixture)) return { error: `no fixture for ${data.functionKey}` };
        return JSON.parse(JSON.stringify(fixture[data.functionKey]));
      }
      if (cmd === 'emit') { if (data?.event === 'yield.picture' || data?.eventName === 'yield.picture') picture = data.payload; return undefined; }
      if (cmd === 'on') return { unsubscribe() {} };
      if (cmd === 'getContext') return { extension: { issue: { key: 'AVR-1' } }, moduleKey: `yield-${screen}`, timezone: 'America/Los_Angeles', locale: 'en-US' };
      return undefined;
    },
  };
  const file = path.join(OUT, `${screen}.cjs`);
  const require = createRequire(import.meta.url);
  delete require.cache[file];
  const origError = console.error;
  console.error = (...a) => errors.push(a.map(String).join(' ').slice(0, 400));
  const settle = async () => { for (let i = 0; i < 30; i += 1) await new Promise((r) => setTimeout(r, 10)); };
  const textOfRaw = (n) => findAll(n, (x) => x.type === 'String').map((x) => x.props.text).join('');
  try {
    require(file);
    await settle();
    for (const label of clicks) {
      const target = findAll(raw[raw.length - 1], (n) => ['Button', 'LoadingButton'].includes(n.type) && textOfRaw(n) === label)[0];
      if (!target) { errors.push(`no button labelled "${label}"`); break; }
      if (typeof target.props?.onClick !== 'function') { errors.push(`"${label}" has no onClick`); break; }
      await target.props.onClick();
      await settle();
    }
  } catch (e) {
    errors.push(String(e?.stack || e).slice(0, 600));
  } finally {
    console.error = origError;
  }
  const doc = docs[docs.length - 1];
  const lines = outline(doc);
  const textOf = (n) => findAll(n, (x) => x.type === 'String').map((x) => x.props.text).join('');
  const buttons = findAll(doc, (n) => ['Button', 'LoadingButton'].includes(n.type)).map((b) => textOf(b));
  const suffix = clicks.length ? `+${clicks.map((c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-')).join('+')}` : '';
  fs.writeFileSync(path.join(OUT, `${screen}-${caseName}${suffix}.txt`), lines.join('\n'));
  // The component tree itself, for drawing the screen with Atlaskit components (.dev/atlaskit).
  fs.writeFileSync(path.join(OUT, `${screen}-${caseName}${suffix}.json`), JSON.stringify(doc || null));
  const pictureFile = path.join(OUT, `${screen}-${caseName}${suffix}.picture.json`);
  if (picture) fs.writeFileSync(pictureFile, JSON.stringify(picture)); else fs.rmSync(pictureFile, { force: true });
  return { lines, errors, invoked, buttons, renders: docs.length };
}

const cmd = process.argv[2];
if (cmd === 'capture') {
  await capture();
} else {
  const fixtures = JSON.parse(fs.readFileSync(path.join(OUT, 'fixtures.json'), 'utf8'));
  const clicks = process.argv.flatMap((a, i) => (process.argv[i - 1] === '--click' ? [a] : []));
  const wanted = cmd && !cmd.startsWith('--') ? [cmd] : Object.keys(fixtures);
  const screens = new Set(wanted.map((w) => w.split(':')[0]));
  for (const s of screens) bundle(s);
  let failed = 0;
  for (const w of wanted) {
    const [screen, caseName] = w.split(':');
    const r = await render(screen, caseName, fixtures[w], clicks);
    const ok = !r.errors.length && r.lines.length > 0;
    if (!ok) failed += 1;
    console.log(`${ok ? '✔' : '✘'} ${w}: ${r.renders} render(s), ${r.lines.length} lines, invoked ${[...new Set(r.invoked)].join(', ') || 'nothing'}; buttons: ${r.buttons.join(' | ')}`);
    for (const e of r.errors) console.log(`    error: ${e}`);
    if (process.argv.includes('--print')) console.log(r.lines.join('\n'));
  }
  process.exitCode = failed ? 1 : 0;
}
