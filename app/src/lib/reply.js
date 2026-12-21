// A plain reply to the reporter, drafted only from confirmed facts. Which Car never sends it: a person
// edits it and sends it as a normal Jira Service Management reply.
import { clock, localDate, DEFAULT_TZ } from './time.js';
import { factValue } from './extract.js';
import { resolutionText } from './match.js';
import { MATCH_LIMITS } from './match.js';

const WHO = { NHTSA: 'NHTSA', 'California DMV': 'the California DMV', CPUC: 'the California Public Utilities Commission (CPUC)' };

function dayWord(iso, nowIso, tz) {
  const d = localDate(iso, tz);
  if (d === localDate(nowIso, tz)) return 'today';
  if (d === localDate(new Date(Date.parse(nowIso) - 86400000).toISOString(), tz)) return 'yesterday';
  const [y, m, day] = d.split('-').map(Number);
  return `on ${day} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`;
}

/**
 * @param {object} analysis  from analyzeReport
 * @param {object} opts { issueKey, operator, now, tz }
 * @returns {{text: string, basis: string[]}} the draft and the facts it rests on
 */
export function draftReply(analysis, { issueKey, operator = 'Tollwind', now = new Date().toISOString(), tz = DEFAULT_TZ } = {}) {
  const facts = analysis.facts || [];
  const place = factValue(facts, 'place');
  const ev = analysis.confirmedEvent;
  const basis = [];
  const lines = ['Hello,', '', 'Thank you for reporting this.'];

  if (ev) {
    const mins = ev.end ? Math.round((Date.parse(ev.end) - Date.parse(ev.start)) / 60000) : null;
    const span = ev.end && mins >= 1 ? `from ${clock(ev.start, tz)} to ${clock(ev.end, tz)}` : `at ${clock(ev.start, tz)}`;
    const what = ev.type === 'stop' ? 'was stopped' : ev.type === 'collision' ? 'was involved in a collision' : ev.type === 'passed' ? 'passed' : 'was';
    lines.push('', `We have identified the vehicle. Our vehicle ${ev.fleetId} ${what}${place ? ` at ${place}` : ''} ${dayWord(ev.start, now, tz)} ${span}.`);
    basis.push(`Vehicle ${ev.fleetId}, confirmed by the desk`);
    if (ev.type === 'stop' && ev.resolution && ev.resolution !== 'resumed') {
      lines.push(`It could not continue on its own, and ${resolutionText(ev.resolution)}.`);
      basis.push(`Resolution from the vehicle record: ${resolutionText(ev.resolution)}`);
    }
    if (factValue(facts, 'blockedFireStation') || factValue(facts, 'emergencyVehicleDelayed')) {
      lines.push('We are sorry that it held up your crew. We are reviewing why it stopped there.');
    }
  } else if ((analysis.candidates || []).length === 0) {
    lines.push('', `We checked our fleet records within ${MATCH_LIMITS.maxMetres} m and ${MATCH_LIMITS.maxMinutesApart} minutes of the place and time you gave, and none of our vehicles was there. If you have the number shown on the vehicle, or a photo of it, please reply with it and we will check again.`);
    basis.push(`No fleet event within ${MATCH_LIMITS.maxMetres} m and ${MATCH_LIMITS.maxMinutesApart} minutes`);
  } else {
    lines.push('', 'We are identifying which of our vehicles this was and will update you here.');
    basis.push('Vehicle not yet confirmed');
  }

  if (factValue(facts, 'injury') || factValue(facts, 'hospital')) {
    lines.push('', 'We are sorry you were hurt. Someone from our team will contact you about it directly.');
    basis.push('The reporter said they were hurt');
  }

  const required = (analysis.duties || []).filter((d) => d.status === 'required' && d.regulator);
  const regulators = [...new Set(required.map((d) => WHO[d.regulator] || d.regulator))];
  if (ev && regulators.length) {
    lines.push('', `We report incidents like this to ${joinWords(regulators)}, as the rules require, and this one will be included.`);
    basis.push(`Required filings: ${required.map((d) => d.title).join('; ')}`);
  }

  lines.push('', `Your reference is ${issueKey || 'this request'}. If anything here is wrong, reply to this message and a person will look at it.`, '', `${operator} report desk`);
  return { text: lines.join('\n'), basis };
}

function joinWords(list) {
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}
