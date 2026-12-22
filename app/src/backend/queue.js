// One read per new report. The product trigger queues the reports people raise. Forge drops events
// the app causes itself (the trigger's ignoreSelf filter, which also covers calls made as a user), so
// the reports the app raises (setup's samples and City 311 records) are queued where they are raised.
// A panel that finds no reading asks once more, in case an event was lost. A marker stops a second
// read (and a second model call) of the same report within 15 minutes.
import { Queue } from '@forge/events';
import { kvs } from '@forge/kvs';
import { retry } from '../lib/retry.js';

const reports = new Queue({ key: 'yield-reports' });
const MARK_MS = 15 * 60000;
const markKey = (issueKey) => `read-queued:${issueKey}`;

/** Was a read of this report queued in the last 15 minutes? */
export async function readQueuedRecently(issueKey) {
  const at = await kvs.get(markKey(issueKey));
  return Boolean(at && Date.now() - Date.parse(at) < MARK_MS);
}

/**
 * Queue the first read of a report, unless one was queued in the last 15 minutes.
 * @param {string} issueKey
 * @param {string} via who asked: 'trigger', 'setup' or 'panel' (logged only)
 * @returns {Promise<boolean>} true when a read was queued
 */
export async function queueRead(issueKey, via) {
  if (await readQueuedRecently(issueKey)) return false;
  const at = new Date().toISOString();
  await kvs.set(markKey(issueKey), at, { ttl: { value: 1, unit: 'HOURS' } }).catch(() => kvs.set(markKey(issueKey), at));
  try {
    await retry(() => reports.push({ body: { issueKey, reason: 'created' } }));
  } catch (e) {
    // Not queued after all: take the marker away, so opening the panel asks again at once.
    await kvs.delete(markKey(issueKey)).catch(() => {});
    throw e;
  }
  console.log('yield report queued', JSON.stringify({ issueKey, via }));
  return true;
}
