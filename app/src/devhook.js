// Development test hook. It is not part of the product: scripts/deploy-dev.sh adds it to the
// manifest only for the development environment, and it answers 404 unless the environment has a
// YIELD_TEST_KEY variable of at least 32 characters and the caller sends the same key.
//
// It lets scripts/live-test.mjs run the golden journey against a real site without a browser:
// the same resolver handler the UI calls, the same Rovo action functions, and the same queue
// consumer. A web trigger has no user, so resolver bodies run as the app user here.
import { createHash, timingSafeEqual } from 'node:crypto';
import { handler, onReportQueued } from './index.js';
import * as actions from './backend/actions.js';
import { runAsAppForTests } from './backend/jira.js';

const ACTIONS = {
  'get-report-analysis': actions.getReportAnalysis,
  'list-due-filings': actions.listDueFilings,
  'draft-reporter-reply': actions.draftReporterReply,
  'confirm-vehicle-match': actions.confirmVehicleMatch,
  'record-vehicle-event': actions.recordVehicleEvent,
  'find-reports-near': actions.findReportsNear,
};

const reply = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': [statusCode === 200 ? 'application/json' : 'text/plain'] },
  body: statusCode === 200 ? JSON.stringify(body) : String(body),
});

function header(request, name) {
  const entry = Object.entries(request?.headers || {}).find(([k]) => k.toLowerCase() === name);
  return entry ? String([].concat(entry[1])[0] || '') : '';
}

function sameKey(expected, given) {
  const a = createHash('sha256').update(expected).digest();
  const b = createHash('sha256').update(given).digest();
  return timingSafeEqual(a, b);
}

export async function testHook(request) {
  const key = process.env.YIELD_TEST_KEY || '';
  if (key.length < 32 || !sameKey(key, header(request, 'x-yield-test-key'))) return reply(404, 'Not found');
  let input;
  try { input = JSON.parse(request.body || '{}'); } catch { return reply(400, 'Send JSON.'); }
  const { op, accountId = null } = input;
  const started = Date.now();
  try {
    const result = await runAsAppForTests(async () => {
      if (op === 'ping') return { pong: true };
      if (op === 'resolver') {
        const extension = input.issueKey ? { issue: { key: input.issueKey } } : {};
        return handler(
          { call: { functionKey: input.functionKey, payload: input.payload || {} }, context: { moduleKey: input.moduleKey, extension } },
          { principal: { accountId } },
        );
      }
      if (op === 'action') {
        const fn = ACTIONS[input.action];
        if (!fn) throw new Error(`No action ${input.action}`);
        return fn(input.payload || {}, { principal: { accountId } });
      }
      if (op === 'consume') return onReportQueued({ body: { issueKey: input.issueKey, reason: input.reason || 'test' } });
      throw new Error(`Unknown op ${op}`);
    });
    const ms = Date.now() - started;
    console.log('yield devhook', JSON.stringify({ op, fn: input.functionKey || input.action || null, ms }));
    return reply(200, { ok: true, ms, result: result ?? null });
  } catch (e) {
    console.error('yield devhook failed', String(e?.stack || e).slice(0, 800));
    return reply(200, { ok: false, ms: Date.now() - started, error: String(e?.message || e).slice(0, 600) });
  }
}
