// What does this report require? Plain rules, no model. Each duty quotes the rule text it
// implements (verbatim, with section and link; see research/REGULATIONS.md), says which facts it
// rests on, and gives its deadline. Duties that do not apply say why not.
import { localParts, zonedTime, DEFAULT_TZ } from './time.js';
import { factValue } from './extract.js';

export const DEFAULT_PROFILE = {
  operator: 'Tollwind',
  state: 'CA',
  dmvPermit: 'deployment', // DMV Article 3.8 deployment permit
  cpucProgram: 'deployment', // CPUC driverless deployment program
  tz: DEFAULT_TZ,
  tcpId: 'PSG0000000', // demo CPUC carrier ID, not a real permit
  dmvPermitId: 'AVD000', // demo DMV deployment permit number
};

const URL = {
  sgo: 'https://www.nhtsa.gov/sites/nhtsa.gov/files/2025-04/third-amended-SGO-2021-01_2025.pdf',
  dmv37: 'https://www.dmv.ca.gov/portal/file/order-to-adopt-article-3-7-regulations-pdf/',
  dmv38: 'https://www.dmv.ca.gov/portal/file/order-to-adopt-article-3-8-regulations-pdf/',
  cpuc24: 'https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M546/K031/546031802.PDF',
  cpuc20: 'https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M352/K185/352185092.PDF',
};

const Q = (text, cite, url) => ({ text, cite, url });

const CPUC_QUARTERS = Q(
  'January 1 through March 31, reports due May 1; April 1 through June 30, reports due August 1; July 1 through September 30, reports due November 1; October 1 through December 31, reports due February 1',
  'CPUC Decision 24-11-002, Ordering Paragraph 3', URL.cpuc24,
);

export const RULES = {
  'nhtsa-5day': {
    regulator: 'NHTSA',
    title: 'NHTSA crash report (5-Day)',
    inForceFrom: '2025-06-16',
    quotes: [
      Q('For each incident that meets the criteria in subparts A, B, C, and D of this Request No. 1, submit an incident report not later than five calendar days after receipt of notice of such incident', 'NHTSA Standing General Order 2021-01, third amendment, Request No. 1', URL.sgo),
      Q('D. The crash results in any of the following: i. Fatality; ii. Any individual being transported to a hospital for medical treatment; iii. Strike of a vulnerable road user; iv. Air bag deployment; or v. Vehicle tow-away, if the crash involved a subject vehicle equipped with an ADS.', 'Request No. 1.D', URL.sgo),
      Q('A manufacturer or operator has notice of a crash or a specified reporting criterion ... when it has notice of facts or alleged facts sufficient to meet the definition of a crash or a specified reporting criterion, regardless of whether the manufacturer has verified those facts.', 'Definition of "Notice"', URL.sgo),
    ],
  },
  'nhtsa-monthly': {
    regulator: 'NHTSA',
    title: 'NHTSA crash report (Monthly)',
    inForceFrom: '2025-06-16',
    quotes: [
      Q('For each incident that meets the following criteria and is not reportable under Request No. 1, submit an incident report by the fifteenth (15th) calendar day of the month following the calendar month in which notice of the incident was received', 'NHTSA Standing General Order 2021-01, third amendment, Request No. 2', URL.sgo),
      Q('D. The crash resulted in property damage with one of the following characteristics: i. The property damage is reasonably expected to exceed $1,000; or ii. The property damage is reasonably expected to not exceed $1,000, but the crash involved one or more of the following circumstances: 1. The subject vehicle was the only vehicle involved in the crash; or 2. The subject vehicle struck another vehicle or object.', 'Request No. 2.D', URL.sgo),
      Q('If the deadline for the submission of any report required by this General Order, other than those reports required within five calendar days under Request No. 1, falls on a weekend or Federal holiday, the deadline is extended to the next business day that is not a Federal holiday.', 'Instruction 8', URL.sgo),
    ],
  },
  'dmv-collision': {
    regulator: 'California DMV',
    title: 'DMV collision report (the NHTSA report, as CSV)',
    inForceFrom: '2026-04-28',
    quotes: [
      Q('shall provide to the department the full National Highway Traffic Safety Administration Standing General Order 2021-01 (June 2025) crash report for crashes occurring within the State of California, including full content of the report, within the timeframes specified pursuant to the National Highway Traffic Safety Administration Standing General Order 2021-01 (June 2025)', '13 CCR §227.54; §228.34 applies the same rule to deployment permits', URL.dmv37),
      Q('The manufacturer shall submit the report electronically in .csv format via the department\'s web page or portal.', '13 CCR §227.54', URL.dmv37),
    ],
  },
  'dmv-ol325': {
    regulator: 'California DMV',
    title: 'Police Notice of AV Noncompliance (OL 325) to the DMV',
    inForceFrom: '2026-07-01',
    quotes: [
      Q('The manufacturer shall provide the notice and/or information related to the incident to the department within 72 hours of receipt.', '13 CCR §228.42(b)', URL.dmv38),
      Q('If a priority review is marked on the form, the manufacturer shall submit the notice to the department within 24 hours of receipt.', '13 CCR §228.42(e)', URL.dmv38),
    ],
  },
  'dmv-immobilization': {
    regulator: 'California DMV',
    title: 'DMV vehicle immobilization (quarterly report row)',
    inForceFrom: '2026-07-01', // the first full calendar quarter after the regulations took effect on 28 April 2026
    quotes: [
      Q('\'Vehicle immobilization\' means a stop on a public road in an active travel lane when the autonomous vehicle operating in a driverless configuration is not able to continue the dynamic driving task and must be retrieved or requires the vehicle to be driven by a human driver at the scene or a remote driver.', '13 CCR §227.02(zz)', URL.dmv37),
      Q('Reports shall be provided on the following dates: March 31st; June 30th; September 30th; December 31st.', '13 CCR §228.36', URL.dmv38),
    ],
  },
  'cpuc-stoppage': {
    regulator: 'CPUC',
    title: 'CPUC stoppage event (quarterly report row)',
    inForceFrom: '2025-04-01', // the full stoppage definition applies from 1 April 2025
    quotes: [
      Q('Incident-level stoppage event data shall be reported for all stoppage events occurring in passenger service lasting two (2) minutes or more', 'CPUC Decision 24-11-002, Ordering Paragraph 5', URL.cpuc24),
      Q('1) an AV operating under a CPUC permit has stopped, 2) it cannot proceed without outside assistance, and 3) where the stop lasts a specified duration.', 'Decision 24-11-002, section 3.4.2', URL.cpuc24),
      Q('Outside assistance can include, but is not limited to, remote assistance or guidance provided by the AV operator or its contractors and manual, in-person assistance provided by the AV operator or its contractors, first responders, or other individuals.', 'Decision 24-11-002, section 3.4.2', URL.cpuc24),
      CPUC_QUARTERS,
    ],
  },
  'cpuc-complaint': {
    regulator: 'CPUC',
    title: 'CPUC incident and complaint (quarterly report row)',
    inForceFrom: '2025-01-01',
    quotes: [
      Q('the Commission will require reporting on each individual incident, including time and location, in the incident categories currently required, and will no longer require aggregated reporting on incidents.', 'CPUC Decision 24-11-002, section 3.1.2', URL.cpuc24),
      Q('Whether there was a complaint and if so: o The type of complaint (e.g. safety, pickup and drop off, lane blocking, accessibility, wheelchair accessibility, or customer service);', 'Decision 24-11-002, section 3.1.2', URL.cpuc24),
      CPUC_QUARTERS,
    ],
  },
  'frip-review': {
    regulator: 'California DMV',
    title: 'First Responder Interaction Plan review',
    inForceFrom: '2026-04-28',
    quotes: [
      Q('The First Responder Interaction Plan shall be reviewed at least annually and updated based on incidents involving interactions with first responders, including, but not limited to, traffic stops and emergency response scenes that occur on public roads, as changes are needed.', '13 CCR §227.42(i)(3)', URL.dmv37),
    ],
  },
};

// Copies to the CPUC have no clock of their own: they go when the original goes.
const COPY_SGO = {
  to: 'CPUC',
  what: 'Send the same report, unredacted, to the CPUC at the same time, and note the permit the vehicle was operating under.',
  quote: Q('Autonomous Vehicle (AV) Deployment participants shall simultaneously submit to the Commission unredacted collision reports currently submitted to the National Highway Traffic Safety Administration per its Standing General Order on Incident Reporting for Automated Driving Systems and Level 2 Advanced Driver Assistance Systems. When transmitting these reports to the Commission, carriers shall note the specific authority the AV was operating under when the collision occurred.', 'CPUC Decision 24-11-002, Ordering Paragraph 4', URL.cpuc24),
};
const COPY_DMV = {
  to: 'CPUC',
  what: 'Send the CPUC a copy at the same time as the DMV.',
  quote: Q('Transmit simultaneously to the Commission all reports required by Department of Motor Vehicles regulations', 'CPUC Decision 20-11-046, Ordering Paragraph 7(g)', URL.cpuc20),
};

// ---------- calendar ----------

function ymd(y, m, d) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function nthWeekday(year, month, weekday, n) {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return ymd(year, month, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7);
}

function lastWeekday(year, month, weekday) {
  const last = new Date(Date.UTC(year, month, 0));
  return ymd(year, month, last.getUTCDate() - ((last.getUTCDay() - weekday + 7) % 7));
}

// A holiday on Saturday is observed on Friday, on Sunday the following Monday.
function observed(year, month, day) {
  const wd = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const d = new Date(Date.UTC(year, month - 1, day + (wd === 6 ? -1 : wd === 0 ? 1 : 0)));
  return ymd(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

/** US federal holidays as observed (5 U.S.C. 6103). */
export function federalHolidays(year) {
  return new Set([
    observed(year, 1, 1), nthWeekday(year, 1, 1, 3), nthWeekday(year, 2, 1, 3), lastWeekday(year, 5, 1),
    observed(year, 6, 19), observed(year, 7, 4), nthWeekday(year, 9, 1, 1), nthWeekday(year, 10, 1, 2),
    observed(year, 11, 11), nthWeekday(year, 11, 4, 4), observed(year, 12, 25),
    observed(year + 1, 1, 1), // New Year's Day on a Saturday is observed on 31 December
  ]);
}

export function isBusinessDay(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return wd !== 0 && wd !== 6 && !federalHolidays(y).has(dateStr);
}

export function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

export function nextBusinessDay(dateStr) {
  let d = dateStr;
  while (!isBusinessDay(d)) d = addDays(d, 1);
  return d;
}

function localDateOf(iso, tz) {
  const p = localParts(iso, tz);
  return ymd(p.year, p.month, p.day);
}

function endOfLocalDay(dateStr, tz) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(zonedTime(y, m, d, 24, 0, tz).getTime() - 1000).toISOString();
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function humanDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
}

/** The CPUC quarterly package that covers a date, and when it is due. */
export function cpucQuarter(dateStr) {
  const [y, m] = dateStr.split('-').map(Number);
  const quarter = Math.floor((m - 1) / 3) + 1;
  const nominal = [null, ymd(y, 5, 1), ymd(y, 8, 1), ymd(y, 11, 1), ymd(y + 1, 2, 1)][quarter];
  return { year: y, quarter, nominal, date: nextBusinessDay(nominal) };
}

/** The earliest DMV quarterly date on or after the date. The DMV has not said which quarter each date covers. */
export function dmvQuarterlyDate(dateStr) {
  const [y] = dateStr.split('-').map(Number);
  return [ymd(y, 3, 31), ymd(y, 6, 30), ymd(y, 9, 30), ymd(y, 12, 31)].find((d) => d >= dateStr) || ymd(y + 1, 3, 31);
}

// ---------- the duties ----------

const STATUS_ORDER = { required: 0, check: 1, note: 2, 'not-required': 3 };

/** Plain words for a duty's status. */
export const STATUS_TEXT = { required: 'Required', check: 'Check', note: 'Note', 'not-required': 'Not required' };

function quoteOf(facts, key) {
  let q = null;
  for (const f of facts || []) if (f.key === key) q = f.quote;
  return q;
}

function because(facts, key, text) {
  const q = quoteOf(facts, key);
  return q ? `${text}: "${q}"` : text;
}

function make(id, status, reasons, due = null, extra = {}) {
  const rule = RULES[id];
  return { id, status, regulator: rule.regulator, title: rule.title, reasons, due, quotes: rule.quotes, copies: [], template: null, ...extra };
}

function dueAt(date, tz, label, basis, extra = {}) {
  return { date, at: endOfLocalDay(date, tz), label, basis, ...extra };
}

function cpucDue(dateStr, tz) {
  const q = cpucQuarter(dateStr);
  const moved = q.date !== q.nominal ? ` ${humanDate(q.nominal)} is a weekend or federal holiday, so it moves to the next business day.` : '';
  return dueAt(q.date, tz, `by ${humanDate(q.date)}`,
    `The CPUC quarterly package for the quarter the event happened in.${moved}`, { period: { year: q.year, quarter: q.quarter }, package: `Q${q.quarter} ${q.year} package` });
}

const SEVERITY_TEXT = {
  fatality: 'A death is alleged',
  hospital: 'Someone was taken to hospital',
  vulnerableRoadUser: 'A pedestrian, cyclist or other vulnerable road user was struck',
  airbag: 'An air bag deployed',
  towAway: 'A vehicle was towed away',
};

const RESOLUTION_WORDS = {
  resumed: 'it moved on by itself',
  'remote-guidance': 'remote assistance guided it out',
  'remote-driver': 'a remote driver drove it',
  'field-technician': 'a field technician drove it away',
  'first-responder': 'a first responder drove it out of the way',
  towed: 'it was towed',
};

const RESPONDER_FACTS = ['blockedFireStation', 'emergencyVehicleDelayed', 'emergencyScene'];

/**
 * @param {object} input
 * @param {object[]} input.facts    reporter facts plus analyst corrections (later entries win)
 * @param {object|null} input.event the vehicle event a person confirmed, if any
 * @param {string} input.noticeAt   when the operator received the report (ISO)
 * @param {object} [input.profile]
 * @returns {object[]} duties, most urgent first
 */
export function assessDuties({ facts, event = null, noticeAt, profile = DEFAULT_PROFILE }) {
  const tz = profile.tz || DEFAULT_TZ;
  const v = (key) => factValue(facts, key);
  const notice = noticeAt || new Date().toISOString();
  const noticeDate = localDateOf(notice, tz);
  const timeFact = (facts || []).find((f) => f.key === 'time');
  const incidentDate = localDateOf(event?.start || timeFact?.start || notice, tz);
  const inCalifornia = profile.state === 'CA';
  const named = v('operatorNamed');
  const ours = Boolean(event) || Boolean(v('fleetNumber')) || named === profile.operator;
  const confirmFirst = !event && named && named !== profile.operator
    ? `The reporter named ${named}, not ${profile.operator}. Confirm whether it was one of our vehicles`
    : 'No vehicle is confirmed yet. Confirm whether it was one of our vehicles';
  const out = [];

  // ---- Crashes: NHTSA, and the same report to the DMV for California crashes ----
  const crash = v('crashAlleged') === true;
  const severe = Object.keys(SEVERITY_TEXT).filter((k) => v(k) === true);
  if (!crash) {
    out.push(make('nhtsa-5day', 'not-required', [
      'No crash is alleged. A stop, a blocked road or a near miss is not reportable to NHTSA unless a crash happened.',
    ]));
  } else if (event && event.adsEngaged === false) {
    out.push(make('nhtsa-5day', 'check', [
      because(facts, 'crashAlleged', 'A crash is alleged'),
      'The vehicle record says the driving system was not engaged. The order still applies if it was engaged at any time from 30 seconds before the crash, so check that window.',
    ]));
  } else {
    const fiveDay = severe.length > 0;
    let due;
    if (fiveDay) {
      const date = addDays(noticeDate, 5);
      due = dueAt(date, tz, `by ${humanDate(date)}`, `Five calendar days after the report arrived on ${humanDate(noticeDate)}. Weekends and holidays do not extend it.`);
    } else {
      const [y, m] = noticeDate.split('-').map(Number);
      const fifteenth = m === 12 ? ymd(y + 1, 1, 15) : ymd(y, m + 1, 15);
      const date = nextBusinessDay(fifteenth);
      due = dueAt(date, tz, `by ${humanDate(date)}`,
        `The 15th of the month after the report arrived${date !== fifteenth ? `; ${humanDate(fifteenth)} is a weekend or federal holiday, so it moves to the next business day` : ''}.`);
    }
    const reasons = [because(facts, 'crashAlleged', 'A crash is alleged')];
    if (fiveDay) {
      for (const k of severe) reasons.push(because(facts, k, SEVERITY_TEXT[k]));
    } else {
      reasons.push('None of the 5-Day criteria is alleged: no death, hospital transport, vulnerable road user struck, air bag or tow-away.');
      if (v('injury') === true) reasons.push(because(facts, 'injury', 'An injury is mentioned. If anyone went to hospital, this becomes a 5-Day report'));
    }
    let status = 'required';
    if (!fiveDay && v('avWasStruck') === true) {
      status = 'check';
      reasons.push(because(facts, 'avWasStruck', 'Another vehicle struck ours, so this is reportable only if the damage is reasonably expected to exceed $1,000. Check the damage'));
    }
    if (!ours) {
      status = 'check';
      reasons.push(`${confirmFirst}. If it was, the clock started when the report arrived.`);
    } else {
      reasons.push('The clock starts when the report arrives, whether or not the facts are verified yet.');
    }
    if (event && event.type !== 'collision') {
      reasons.push('The vehicle record shows no collision. An alleged crash still counts as notice; if you conclude none happened, correct the fact and say why.');
    }
    out.push(make(fiveDay ? 'nhtsa-5day' : 'nhtsa-monthly', status, reasons, due, {
      copies: inCalifornia && profile.cpucProgram === 'deployment' ? [COPY_SGO] : [],
      template: 'nhtsa-sgo',
    }));
    if (inCalifornia) {
      out.push(make('dmv-collision', status, [
        'The crash is in California, so the DMV takes the same report, as CSV, on the same deadline.',
      ], due, { template: 'dmv-collision' }));
    }
  }

  // ---- Police Notice of AV Noncompliance (form OL 325) ----
  if (v('policeNotice') === true && inCalifornia) {
    const priority = v('priorityReview') === true;
    const hours = priority ? 24 : 72;
    const at = new Date(Date.parse(notice) + hours * 3600 * 1000).toISOString();
    const p = localParts(at, tz);
    const date = ymd(p.year, p.month, p.day);
    const hm = `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
    out.push(make('dmv-ol325', 'required', [
      because(facts, 'policeNotice', 'A police Notice of AV Noncompliance was received'),
      priority ? because(facts, 'priorityReview', 'Priority review is marked') : 'Priority review is not mentioned. If it is marked on the form, the deadline is 24 hours, not 72.',
    ], { date, at, label: `by ${humanDate(date)}, ${hm}`, basis: `${hours} hours after the notice arrived.` }, {
      copies: profile.cpucProgram ? [COPY_DMV] : [], template: 'dmv-ol325',
    }));
  } else {
    out.push(make('dmv-ol325', 'not-required', ['No police Notice of AV Noncompliance (form OL 325) is mentioned.']));
  }

  // ---- Stops: only the vehicle's own record says how long it stopped and who moved it ----
  if (!event) {
    const why = 'Depends on the vehicle record, so confirm the vehicle first.';
    if (profile.cpucProgram) out.push(make('cpuc-stoppage', 'check', [`${why} A stop of two minutes or more in passenger service that needed outside help is a row.`]));
    if (inCalifornia) out.push(make('dmv-immobilization', 'check', [`${why} A stop in a travel lane that a person had to drive or retrieve is a row.`]));
  } else {
    const minutes = (Date.parse(event.end || event.start) - Date.parse(event.start)) / 60000;
    const mins = `${Math.round(minutes * 10) / 10} minutes`;
    const helped = Boolean(event.resolution) && event.resolution !== 'resumed';
    const how = RESOLUTION_WORDS[event.resolution] || 'resolution not recorded';
    if (profile.cpucProgram) {
      if (event.type === 'stop' && minutes >= 2 && helped && event.inService !== false) {
        const reasons = [
          `It stopped for ${mins}, which is two minutes or more`,
          `It could not go on without outside help: ${how}`,
          'It was in passenger service under the CPUC permit',
        ];
        const fd = RESPONDER_FACTS.find((k) => v(k) === true);
        if (fd) reasons.push(because(facts, fd, 'Mark it as blocking a fire station or first responders (LocDrivewayFD = Y)'));
        out.push(make('cpuc-stoppage', 'required', reasons, cpucDue(localDateOf(event.start, tz), tz), { template: 'cpuc-stoppage' }));
      } else {
        const why = event.type !== 'stop' ? 'The vehicle record is not a stop.'
          : minutes < 2 ? `It stopped for ${mins}, under two minutes.${helped && minutes >= 0.5 ? ' It still counts in the monthly fleet totals, because it needed help and lasted 30 seconds or more.' : ''}`
            : !helped ? `It moved on by itself after ${mins}, without outside help.`
              : 'It was not in passenger service under the CPUC permit.';
        out.push(make('cpuc-stoppage', 'not-required', [why]));
      }
    }
    if (inCalifornia) {
      const personMoved = ['remote-driver', 'field-technician', 'first-responder', 'towed'].includes(event.resolution);
      if (event.type === 'stop' && event.travelLane && personMoved && profile.dmvPermit === 'deployment') {
        const date = dmvQuarterlyDate(localDateOf(event.start, tz));
        const reasons = ['It stopped in an active travel lane', `A person had to move it: ${how}`];
        if (v('blockedFireStation') || v('emergencyVehicleDelayed')) reasons.push('Code 1: blocking an emergency vehicle or responder station');
        if (v('rail') || event.rail) reasons.push('Code 2: stopped on rail tracks');
        if (v('emergencyScene')) reasons.push('Code 3: interfering with an active emergency');
        const [qy, qm] = date.split('-').map(Number);
        out.push(make('dmv-immobilization', 'required', reasons, dueAt(date, tz, `by ${humanDate(date)}`,
          'Quarterly reports are due on 31 March, 30 June, 30 September and 31 December. The DMV has not said which quarter each date covers, so this is the earliest date that could apply. Confirm with the DMV.',
          { period: { year: qy, quarter: Math.floor((qm - 1) / 3) + 1 } }), {
          copies: profile.cpucProgram ? [COPY_DMV] : [], template: 'dmv-immobilization',
        }));
      } else {
        const why = event.type !== 'stop' ? 'The vehicle record is not a stop.'
          : !event.travelLane ? 'It was not stopped in an active travel lane.'
            : !personMoved ? `Nobody had to drive or retrieve it: ${how}.`
              : 'This operator does not hold a DMV deployment permit.';
        out.push(make('dmv-immobilization', 'not-required', [why]));
      }
    }
  }

  // ---- Every complaint about one of our vehicles is a CPUC row ----
  if (profile.cpucProgram) {
    const kinds = complaintKinds(facts);
    const reasons = [`It is a complaint about ${kinds.map((k) => COMPLAINT_TEXT[k]).join(' and ')}.`];
    if (!ours) reasons.unshift(`${confirmFirst}.`);
    out.push(make('cpuc-complaint', ours ? 'required' : 'check', reasons, cpucDue(incidentDate, tz), {
      template: 'cpuc-complaint', complaintKinds: kinds,
    }));
  }

  // ---- First responders: evidence for the yearly plan review ----
  const role = v('reporterRole');
  const responderFact = RESPONDER_FACTS.find((k) => v(k) === true);
  if (inCalifornia && (['fire', 'police', 'ems'].includes(role) || responderFact)) {
    const who = { fire: 'the fire department', police: 'the police', ems: 'EMS' }[role];
    out.push(make('frip-review', 'note', [
      responderFact ? because(facts, responderFact, 'It involves first responders') : `It comes from ${who}`,
      'Add it to the evidence for the next review of the First Responder Interaction Plan.',
    ]));
  }

  // Rules not yet in force on the date that matters (notice for clocks, the event for quarterly rows).
  for (const d of out) {
    const from = RULES[d.id].inForceFrom;
    const on = ['nhtsa-5day', 'nhtsa-monthly', 'dmv-collision', 'dmv-ol325'].includes(d.id) ? noticeDate : incidentDate;
    if (from && on < from && d.status !== 'not-required') {
      Object.assign(d, { status: 'not-required', reasons: [`This rule applies from ${humanDate(from)}; this is dated ${humanDate(on)}.`], due: null, copies: [] });
    }
  }

  // A deadline that had passed before the report reached us: say so rather than hide it.
  for (const d of out) {
    if (d.due && d.status !== 'not-required' && d.due.date < noticeDate) {
      d.late = true;
      d.reasons = [...d.reasons, `The report reached us on ${humanDate(noticeDate)}, after this was due. File it with a correction and say when the report arrived.`];
    }
  }

  const key = (d) => d.due?.at || '9999';
  return out.sort((a, b) => (STATUS_ORDER[a.status] - STATUS_ORDER[b.status]) || (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
}

const COMPLAINT_TEXT = {
  safety: 'safety',
  pudo: 'pickup or drop-off',
  other: 'something other than safety or pickup and drop-off',
};

/** CPUC complaint-type columns this report marks Y. */
export function complaintKinds(facts) {
  const v = (k) => factValue(facts, k) === true;
  const kinds = [];
  if (['blockedFireStation', 'emergencyVehicleDelayed', 'emergencyScene', 'crashAlleged', 'nearMiss', 'trafficViolation', 'stopped', 'rail', 'crosswalk', 'intersection', 'bikeLane'].some(v)) kinds.push('safety');
  if (v('pickupDropoff') || v('doubleParked')) kinds.push('pudo');
  if (!kinds.length) kinds.push('other');
  return kinds;
}
