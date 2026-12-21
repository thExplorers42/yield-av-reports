#!/usr/bin/env node
// One command to look at Yield in a real browser on the demo site: the report panel (confirmed and
// needs-confirmation, wide and narrow, with the confirm dialog open), the Filings page (wide, narrow,
// Review row open), Yield setup, and the help-centre view of a request.
//
//   node tools/ui-preview/look-live.mjs              # every view
//   node tools/ui-preview/look-live.mjs panel        # only views whose name contains "panel"
//
// It needs a browser session on the demo site: it copies the cookies of the agent browser profile
// (the Playwright MCP's Chrome profile, or YIELD_BROWSER_PROFILE) into a temporary profile, deleted
// afterwards. Nothing is clicked that changes data: dialogs are opened and then left unconfirmed.
// Output is redacted: the site host and every email address never appear in what it prints or writes.
// Screenshots and the frames' text go to tools/ui-preview/shots/live-<view>.png and .txt (git-ignored).
//
// Page URLs are Atlassian's documented formats: /jira/settings/apps/{appId}/{envId} for an admin page,
// /jira/servicedesk/projects/{projectKey}/queues/apps/{appId}/{envId} for a queue page; the help-centre
// URL is the request's own `_links.web` from the JSM REST API.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(HERE, '../..');
const ENV_FILE = process.env.CODEGEIST_ENV || path.resolve(ROOT, '../../codegeist-context/.env');
const env = {};
for (const line of fs.readFileSync(ENV_FILE, 'utf8').split('\n')) {
  const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
}
const SITE = env.FORGE_TEST_SITE.replace(/\/$/, '').replace(/^(?!https?:\/\/)/, 'https://');
const HOST = new URL(SITE).host;
const redact = (s) => String(s ?? '').split(HOST).join('<site>').replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '<email>');

const DESK = process.env.YIELD_DESK_KEY || 'AVR2';
const CONFIRMED = process.env.YIELD_LOOK_CONFIRMED || `${DESK}-1`; // the golden sample: vehicle confirmed, filings, reply sent
const CANDIDATE = process.env.YIELD_LOOK_CANDIDATE || `${DESK}-5`; // raised like a member of the public: a candidate to confirm
const APP_ID = fs.readFileSync(path.join(ROOT, 'app/manifest.yml'), 'utf8').match(/app\/([0-9a-f-]{36})/)[1];
const ENV_ID = process.env.YIELD_ENV_ID || '3f88e093-ee09-4d95-b083-633f6dcdba93'; // the development environment
const PROFILE = process.env.YIELD_BROWSER_PROFILE || path.join(os.homedir(), 'Library/Caches/ms-playwright-mcp/mcp-chrome-08d6d78');
const SHOTS = path.join(HERE, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

async function rest(p) {
  const auth = Buffer.from(`${env.FORGE_EMAIL}:${env.FORGE_API_TOKEN}`).toString('base64');
  const res = await fetch(SITE + p, { headers: { Authorization: `Basic ${auth}`, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${p}: ${res.status}`);
  return res.json();
}

const filings = `/jira/servicedesk/projects/${DESK}/queues/apps/${APP_ID}/${ENV_ID}`;
const portal = await rest(`/rest/servicedeskapi/request/${CONFIRMED}`).then((r) => r._links?.web || null, () => null);
const VIEWS = [
  { name: 'panel-confirmed-1440', path: `/browse/${CONFIRMED}`, width: 1440 },
  { name: 'panel-confirmed-1024', path: `/browse/${CONFIRMED}`, width: 1024 },
  { name: 'panel-candidate-1440', path: `/browse/${CANDIDATE}`, width: 1440 },
  { name: 'panel-candidate-confirm-dialog', path: `/browse/${CANDIDATE}`, width: 1440, click: 'Confirm vehicle' },
  { name: 'filings-1440', path: filings, width: 1440 },
  { name: 'filings-1024', path: filings, width: 1024 },
  { name: 'filings-review-row', path: filings, width: 1440, height: 1000, click: 'Review row' },
  { name: 'setup-1440', path: `/jira/settings/apps/${APP_ID}/${ENV_ID}`, width: 1440 },
  { name: 'setup-1024', path: `/jira/settings/apps/${APP_ID}/${ENV_ID}`, width: 1024 },
  ...(portal ? [{ name: 'help-centre-request', url: portal, width: 1280 }] : []),
];
const only = process.argv.slice(2);
const views = VIEWS.filter((v) => !only.length || only.some((o) => v.name.includes(o)));

if (!fs.existsSync(path.join(PROFILE, 'Default', 'Cookies'))) {
  console.log(`No browser session found. Sign the agent browser in to the demo site first (BLOCKERS.md, step 1), or set YIELD_BROWSER_PROFILE.`);
  process.exit(1);
}
const chromeVersion = execFileSync('defaults', ['read', '/Applications/Google Chrome.app/Contents/Info.plist', 'CFBundleShortVersionString']).toString().trim();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yield-look-'));
fs.mkdirSync(path.join(tmp, 'Default'), { recursive: true });
for (const f of ['Cookies', 'Cookies-journal']) {
  const src = path.join(PROFILE, 'Default', f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(tmp, 'Default', f));
}

let ctx;
try {
  ctx = await chromium.launchPersistentContext(tmp, {
    channel: 'chrome',
    headless: true,
    userAgent: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeVersion} Safari/537.36`,
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles',
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  for (const v of views) {
    await page.setViewportSize({ width: v.width, height: v.height || 1000 });
    await page.goto(v.url || SITE + v.path, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch((e) => console.log(`  ${v.name}: ${redact(e.message).slice(0, 160)}`));
    if (/id\.atlassian\.com|\/login/.test(page.url())) {
      console.log(`✘ ${v.name}: the browser is not signed in to the demo site (BLOCKERS.md, step 1).`);
      process.exitCode = 1;
      break;
    }
    await page.waitForTimeout(v.wait ?? 12000);
    // A session for another account lands on Jira's "no access" page, which shows that account's
    // email: stop before any screenshot is taken.
    const body = await page.evaluate(() => document.body?.innerText || '').catch(() => '');
    if (/have access to|Log in to continue|Sign in to continue/i.test(body)) {
      console.log(`✘ ${v.name}: this browser session has no access to the demo site (BLOCKERS.md, step 1). No screenshot taken.`);
      process.exitCode = 1;
      break;
    }
    if (v.click) {
      const clicked = await clickText(page, v.click);
      console.log(`  ${v.name}: "${v.click}" ${clicked ? 'opened' : 'not found'}`);
      await page.waitForTimeout(4000);
    }
    await page.screenshot({ path: path.join(SHOTS, `live-${v.name}.png`), fullPage: false });
    const frames = [];
    for (const fr of page.frames()) {
      if (!/atlassian-dev\.net|forge|cdn\.prod/.test(fr.url())) continue;
      const text = await fr.evaluate(() => document.body?.innerText || '').catch(() => '');
      if (text.trim()) frames.push(text.trim());
    }
    fs.writeFileSync(path.join(SHOTS, `live-${v.name}.txt`), redact(frames.join('\n\n-----\n\n')));
    const where = redact(page.url()).replace(/^https?:\/\/<site>/, '');
    console.log(`✔ ${v.name}: ${where.slice(0, 100)} | "${redact(await page.title()).slice(0, 70)}" | ${frames.length} Yield frame(s) | ${v.width}px`);
  }
} catch (e) {
  console.log(`✘ ${redact(e.stack || e.message).slice(0, 400)}`);
  process.exitCode = 1;
} finally {
  await ctx?.close().catch(() => {});
  fs.rmSync(tmp, { recursive: true, force: true });
}

// Click the first visible element with exactly this text, in the page or in any frame. Only used to
// open dialogs; the dialog's own buttons are never pressed.
async function clickText(page, text) {
  for (const fr of [page.mainFrame(), ...page.frames().filter((f) => f !== page.mainFrame())]) {
    const loc = fr.getByText(text, { exact: true });
    const n = await loc.count().catch(() => 0);
    for (let i = 0; i < n; i += 1) {
      const el = loc.nth(i);
      if (await el.isVisible().catch(() => false)) {
        await el.click({ timeout: 5000 }).catch(() => {});
        return true;
      }
    }
  }
  return false;
}
