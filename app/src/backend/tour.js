// The first-run tour: which screens each person has been shown. One small record per person, keyed by
// their account id, so the tour opens once per screen for each of them.
import { getSetting, setSetting } from './store.js';

export const SCREENS = ['panel', 'filings', 'setup'];

const keyFor = (accountId) => `tour:${accountId}`;

/** Has this person seen (or skipped) the tour of this screen? Unknown people are never interrupted. */
export async function tourSeen(accountId, screen) {
  if (!accountId || !SCREENS.includes(screen)) return true;
  const seen = await getSetting(keyFor(accountId), {});
  return Boolean(seen?.[screen]);
}

export async function markTourSeen(accountId, screen) {
  if (!accountId || !SCREENS.includes(screen)) return;
  const seen = await getSetting(keyFor(accountId), {});
  await setSetting(keyFor(accountId), { ...seen, [screen]: new Date().toISOString() });
}
