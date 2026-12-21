// When did it happen? Turns a report's own words ("this afternoon around 2:10", "20 minutes ago",
// "5:13pm on 12/14") into a time window, in the operator's time zone, relative to when the report
// arrived. Every result carries `quote`, the exact words it came from.

export const DEFAULT_TZ = 'America/Los_Angeles';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const NUMBER_WORDS = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'forty-five': 45,
  'a few': 3, few: 3, several: 5, 'a couple of': 2, 'a couple': 2, couple: 2, half: 0.5,
};
const NUM = '(\\d{1,3}(?:\\.\\d)?|a few|a couple(?: of)?|several|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|forty-five)';

const MONTHS = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6,
  jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10,
  nov: 11, november: 11, dec: 12, december: 12,
};
const WEEKDAYS = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };

// Parts of the day, as [startHour, endHour] (end may pass midnight).
const PARTS = {
  morning: [6, 12], 'this morning': [6, 12], afternoon: [12, 17], 'this afternoon': [12, 17],
  evening: [17, 21], 'this evening': [17, 21], tonight: [18, 24], 'last night': [19, 26],
  night: [19, 26], lunchtime: [11.5, 13.5], 'lunch time': [11.5, 13.5], 'rush hour': [16, 19],
  'morning rush': [7, 9.5], 'overnight': [0, 6],
};

function num(word) {
  if (word == null) return null;
  const w = String(word).toLowerCase();
  if (/^\d/.test(w)) return Number(w);
  return NUMBER_WORDS[w] ?? null;
}

// ---------- time zone helpers (Intl only, no libraries) ----------

const fmtCache = new Map();
function formatter(tz) {
  if (!fmtCache.has(tz)) {
    fmtCache.set(tz, new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short',
    }));
  }
  return fmtCache.get(tz);
}

/** Wall-clock parts of an instant in a time zone. */
export function localParts(date, tz = DEFAULT_TZ) {
  const parts = {};
  for (const p of formatter(tz).formatToParts(new Date(date))) parts[p.type] = p.value;
  const wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
  return {
    year: Number(parts.year), month: Number(parts.month), day: Number(parts.day),
    hour: Number(parts.hour), minute: Number(parts.minute), second: Number(parts.second), weekday: wd,
  };
}

function offsetMs(instantMs, tz) {
  const p = localParts(instantMs, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(instantMs / 1000) * 1000;
}

/** The instant at which the wall clock in `tz` reads the given time. Hours may exceed 23. */
export function zonedTime(year, month, day, hour = 0, minute = 0, tz = DEFAULT_TZ) {
  const guess = Date.UTC(year, month - 1, day, 0, 0) + hour * HOUR + minute * MINUTE;
  let t = guess - offsetMs(guess, tz);
  t = guess - offsetMs(t, tz); // settle across a DST change
  return new Date(t);
}

function startOfLocalDay(date, tz) {
  const p = localParts(date, tz);
  return { year: p.year, month: p.month, day: p.day };
}

function addDays({ year, month, day }, n) {
  const d = new Date(Date.UTC(year, month - 1, day) + n * DAY);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

function at(dayRef, hours, tz) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return zonedTime(dayRef.year, dayRef.month, dayRef.day, h, m, tz);
}

// ---------- parsing ----------

function findDay(text, received, tz) {
  const today = startOfLocalDay(received, tz);
  const tests = [
    [/\b(day before yesterday)\b/i, () => addDays(today, -2)],
    [/\b(yesterday(?:\s+(?:morning|afternoon|evening|night))?|last night)\b/i, () => addDays(today, -1)],
    [/\b(today|this morning|this afternoon|this evening|tonight|earlier today)\b/i, () => today],
    [/\b(\d{1,2}|a|one|two|three|four|five|six|seven)\s+days?\s+ago\b/i, (m) => addDays(today, -num(m[1]))],
  ];
  for (const [re, fn] of tests) {
    const m = text.match(re);
    if (m) return { day: fn(m), quote: m[0], index: m.index };
  }
  // ISO date 2026-12-14
  let m = text.match(/\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/);
  if (m) return { day: { year: +m[1], month: +m[2], day: +m[3] }, quote: m[0], index: m.index };
  // "Dec 14", "December 14th", "14 December"
  m = text.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(20\d\d))?\b/i);
  if (m) return { day: dateNear(+m[3] || null, MONTHS[m[1].toLowerCase().replace('.', '')], +m[2], received, tz), quote: m[0], index: m.index };
  m = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b(?:,?\s+(20\d\d))?/i);
  if (m) return { day: dateNear(+m[3] || null, MONTHS[m[2].toLowerCase()], +m[1], received, tz), quote: m[0], index: m.index };
  // US numeric date 12/14 or 12/14/2026 (not "24/7", not "1/2")
  m = text.match(/\b(1[0-2]|0?[1-9])\/(3[01]|[12]\d|0?[1-9])(?:\/(20\d\d|\d\d))?\b(?!\s*(?:mile|mi\b|of\b))/);
  if (m && !/24\/7/.test(m[0])) {
    const year = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : null;
    return { day: dateNear(year, +m[1], +m[2], received, tz), quote: m[0], index: m.index };
  }
  // "on Monday", "last Tuesday"
  m = text.match(/\b(?:on\s+|last\s+|this\s+(?:past\s+)?)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i);
  if (m) {
    const target = WEEKDAYS[m[1].toLowerCase()];
    const nowWd = localParts(received, tz).weekday;
    let back = (nowWd - target + 7) % 7;
    if (/^last/i.test(m[0]) && back === 0) back = 7;
    return { day: addDays(today, -back), quote: m[0], index: m.index };
  }
  return null;
}

// A date without a year means the most recent such date, not one in the future.
function dateNear(year, month, day, received, tz) {
  const today = startOfLocalDay(received, tz);
  let y = year || today.year;
  if (!year) {
    const candidate = Date.UTC(y, month - 1, day);
    if (candidate > Date.UTC(today.year, today.month - 1, today.day) + DAY) y -= 1;
  }
  return { year: y, month, day };
}

const APPROX = /\b(?:around|about|approximately|approx\.?|roughly|circa|ca\.|near|close to|sometime around)\s*$/i;

function findClock(text) {
  const results = [];
  // 2:10, 2:10pm, 2:10 p.m., 14:10, 2.10pm
  const re1 = /\b(\d{1,2})[:.](\d{2})\s*(a\.?\s?m\.?|p\.?\s?m\.?)?(?![\d/])/gi;
  let m;
  while ((m = re1.exec(text)) !== null) {
    const h = +m[1];
    const min = +m[2];
    if (h > 23 || min > 59) continue;
    if (m[0].includes('.') && !m[3]) continue; // "2.10" without am/pm is probably not a time
    results.push({ hour: h, minute: min, meridiem: mer(m[3]), quote: m[0].trim(), index: m.index, exactMinute: true });
  }
  // 2pm, 2 p.m., 11am
  const re2 = /\b(\d{1,2})\s*(a\.?\s?m\.?|p\.?\s?m\.?)(?![a-z])/gi;
  while ((m = re2.exec(text)) !== null) {
    if (results.some((r) => m.index >= r.index && m.index < r.index + r.quote.length)) continue;
    const h = +m[1];
    if (h < 1 || h > 12) continue;
    results.push({ hour: h, minute: 0, meridiem: mer(m[2]), quote: m[0].trim(), index: m.index, exactMinute: false });
  }
  // noon, midnight
  const re3 = /\b(noon|midday|midnight)\b/gi;
  while ((m = re3.exec(text)) !== null) {
    const isMidnight = m[1].toLowerCase() === 'midnight';
    results.push({ hour: isMidnight ? 0 : 12, minute: 0, meridiem: null, quote: m[0], index: m.index, exactMinute: false, fixed: true });
  }
  // "around 2" / "at about 3" (a bare hour after a time preposition)
  const re4 = /\b(?:at|around|about|approximately|roughly)\s+(?:about\s+|around\s+)?(\d{1,2})(?!\s*(?:[:.]\d|min|minute|hour|hr|block|car|vehicle|people|of|ft|feet|foot|mph|th|st|nd|rd|%|\/|[a-z]))\b/gi;
  while ((m = re4.exec(text)) !== null) {
    if (results.some((r) => Math.abs(r.index - m.index) < 12)) continue;
    const h = +m[1];
    if (h < 1 || h > 12) continue;
    const numStart = m.index + m[0].lastIndexOf(m[1]);
    results.push({ hour: h, minute: 0, meridiem: null, quote: m[0], index: m.index, exactMinute: false, bareHour: true, numStart });
  }
  results.sort((a, b) => a.index - b.index);
  for (const r of results) {
    const before = text.slice(Math.max(0, r.index - 22), r.index);
    r.approx = APPROX.test(before) || /^(?:around|about|approximately|roughly)/i.test(r.quote) || /^\s*(?:ish|-ish)\b/i.test(text.slice(r.index + r.quote.length));
    const pre = before.match(/(?:around|about|approximately|roughly|close to|near)\s*$/i);
    if (pre && !/^(?:around|about|approximately|roughly)/i.test(r.quote)) {
      r.quote = text.slice(r.index - pre[0].length, r.index + r.quote.length);
      r.index -= pre[0].length;
    }
  }
  return results;
}

function mer(s) {
  if (!s) return null;
  return /^p/i.test(s) ? 'pm' : 'am';
}

function to24(hour, meridiem) {
  if (meridiem === 'am') return hour === 12 ? 0 : hour;
  if (meridiem === 'pm') return hour === 12 ? 12 : hour + 12;
  return hour;
}

function findPart(text) {
  const keys = Object.keys(PARTS).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const m = text.match(new RegExp(`\\b${k.replace(' ', '\\s+')}\\b`, 'i'));
    if (m) return { name: k, range: PARTS[k], quote: m[0], index: m.index };
  }
  return null;
}

function findRelative(text) {
  let m = text.match(new RegExp(`\\b(?:about\\s+|around\\s+|maybe\\s+)?${NUM}\\s*(min(?:ute)?s?|hours?|hrs?)\\s+ago\\b`, 'i'));
  if (m) {
    const n = num(m[1]) ?? 1;
    const ms = /^h/i.test(m[2]) ? n * HOUR : n * MINUTE;
    return { agoMs: ms, quote: m[0], index: m.index, approx: /^(about|around|maybe)/i.test(m[0]) || /^h/i.test(m[2]) };
  }
  m = text.match(/\b(just now|right now|currently|at the moment|is (?:blocking|stopped|stuck|sitting|parked)|are (?:blocking|stopped|stuck)|has been (?:blocking|stopped|stuck|sitting)|still (?:there|blocking|stopped|stuck))\b/i);
  if (m) return { agoMs: 0, quote: m[0], index: m.index, approx: true, present: true };
  return null;
}

/** "for about 8 minutes", "for over an hour", "15-20 minutes", "for 20+ min" -> minutes */
export function findDuration(text) {
  const src = String(text || '');
  let m = src.match(new RegExp(`\\b(?:for|lasting|over|nearly|almost|about|around|at least|more than)?\\s*(?:about|around|over|nearly|almost|at least|more than|a good|like)?\\s*(\\d{1,3})\\s*(?:-|–|to)\\s*(\\d{1,3})\\s*(min(?:ute)?s?|hours?|hrs?)\\b`, 'i'));
  if (m) {
    const unit = /^h/i.test(m[3]) ? 60 : 1;
    return { minutes: Math.round(((+m[1] + +m[2]) / 2) * unit), low: +m[1] * unit, high: +m[2] * unit, quote: m[0].trim() };
  }
  m = src.match(new RegExp(`\\b(for|lasting|took|waited|wait(?:ed)? for|blocked us for|over|nearly|almost|at least|more than)\\s+(?:about\\s+|around\\s+|over\\s+|nearly\\s+|almost\\s+|at least\\s+|more than\\s+|a good\\s+|like\\s+)?${NUM}\\+?\\s*(min(?:ute)?s?|hours?|hrs?)\\b`, 'i'));
  if (m) {
    const n = num(m[2]);
    if (n != null) {
      const minutes = Math.round(/^h/i.test(m[3]) ? n * 60 : n);
      return { minutes, low: minutes, high: minutes, quote: m[0].trim() };
    }
  }
  m = src.match(/\b(?:for\s+)?(half an hour|an hour and a half|over an hour|more than an hour|an hour)\b/i);
  if (m) {
    const minutes = /half an hour/i.test(m[1]) ? 30 : /and a half/i.test(m[1]) ? 90 : 60;
    return { minutes, low: minutes, high: minutes, quote: m[0].trim() };
  }
  m = src.match(/\b(\d{1,3})\s*\+?\s*(min(?:ute)?s?|hrs?|hours?)\b(?!\s+ago)/i);
  if (m && !/ago/.test(src.slice(m.index + m[0].length, m.index + m[0].length + 6))) {
    const minutes = /^h/i.test(m[2]) ? +m[1] * 60 : +m[1];
    return { minutes, low: minutes, high: minutes, quote: m[0].trim() };
  }
  return null;
}

/**
 * The window in which the event most likely happened.
 * @returns {{start: string, end: string, quote: string, basis: string, confidence: 'high'|'medium'|'low', label: string}}
 */
export function parseTimeWindow(text, receivedAt, tz = DEFAULT_TZ) {
  const src = String(text || '');
  const received = new Date(receivedAt || Date.now());
  const rMs = received.getTime();
  const latest = rMs + 5 * MINUTE; // nobody reports the future

  const rel = findRelative(src);
  if (rel && rel.agoMs > 0) {
    const centre = rMs - rel.agoMs;
    const half = rel.approx ? Math.max(15 * MINUTE, rel.agoMs * 0.25) : Math.max(10 * MINUTE, rel.agoMs * 0.15);
    return result(centre - half, Math.min(centre + half, latest), rel.quote, 'relative', 'high', tz);
  }

  const day = findDay(src, received, tz);
  const clocks = findClock(src);
  const part = findPart(src);

  if (clocks.length) {
    const c = clocks[0];
    const baseDay = day ? day.day : startOfLocalDay(received, tz);
    const hours = [];
    if (c.fixed) hours.push(c.hour);
    else if (c.meridiem) hours.push(to24(c.hour, c.meridiem));
    else if (c.hour > 12 || c.hour === 0) hours.push(c.hour);
    else if (part && part.range[0] >= 12) hours.push(c.hour === 12 ? 12 : c.hour + 12);
    else if (part && part.range[1] <= 12) hours.push(c.hour === 12 ? 0 : c.hour);
    else hours.push(c.hour === 12 ? 12 : c.hour + 12, c.hour === 12 ? 0 : c.hour);
    // The most recent reading that is not in the future; without a day word, look back one day.
    let centre = null;
    for (const back of day ? [0] : [0, -1]) {
      const d = addDays(baseDay, back);
      for (const h of hours) {
        const t = at(d, h, tz).getTime() + c.minute * MINUTE;
        if (t <= latest && (centre === null || t > centre)) centre = t;
      }
      if (centre !== null) break;
    }
    if (centre === null) centre = at(baseDay, hours[0], tz).getTime() + c.minute * MINUTE;
    const half = c.bareHour ? 30 * MINUTE : c.exactMinute ? (c.approx ? 15 * MINUTE : 10 * MINUTE) : 30 * MINUTE;
    let quote = c.quote;
    let qStart = c.index;
    let qEnd = c.index + c.quote.length;
    for (const extra of [day, part]) {
      if (!extra) continue;
      const eStart = extra.index;
      const eEnd = extra.index + extra.quote.length;
      if (Math.max(eStart, qStart) - Math.min(eEnd, qEnd) <= 25) { // close together: quote both
        qStart = Math.min(qStart, eStart);
        qEnd = Math.max(qEnd, eEnd);
      }
    }
    quote = src.slice(qStart, qEnd);
    const confidence = c.bareHour || c.approx ? 'medium' : 'high';
    return result(centre - half, Math.min(centre + half, latest), quote, 'clock', confidence, tz);
  }

  if (part) {
    const baseDay = day ? day.day : startOfLocalDay(received, tz);
    let start = at(baseDay, part.range[0], tz).getTime();
    let end = at(baseDay, part.range[1], tz).getTime();
    if (!day && start > latest) { start -= DAY; end -= DAY; }
    const quote = day && day.quote.toLowerCase() !== part.quote.toLowerCase() && day.index < part.index
      ? src.slice(day.index, part.index + part.quote.length) : part.quote;
    return result(start, Math.min(end, latest), quote.length <= 60 ? quote : part.quote, 'part-of-day', 'medium', tz);
  }

  if (rel && rel.present) {
    return result(rMs - 20 * MINUTE, latest, rel.quote, 'present', 'high', tz);
  }

  if (day) {
    const start = at(day.day, 0, tz).getTime();
    const end = Math.min(at(day.day, 24, tz).getTime(), latest);
    return result(start, end, day.quote, 'day', 'low', tz);
  }

  return result(rMs - 6 * HOUR, latest, '', 'received', 'low', tz);
}

function result(startMs, endMs, quote, basis, confidence, tz) {
  const s = Math.min(startMs, endMs);
  return {
    start: new Date(s).toISOString(),
    end: new Date(endMs).toISOString(),
    quote,
    basis,
    confidence,
    label: describeWindow(s, endMs, tz),
  };
}

/** Alias kept for readability at call sites. */
export const timeWindow = parseTimeWindow;

/** "Today 14:00–14:20" style label in the operator's zone. */
export function describeWindow(startMs, endMs, tz = DEFAULT_TZ) {
  const s = localParts(startMs, tz);
  const e = localParts(endMs, tz);
  const hm = (p) => `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
  const date = (p) => `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
  if (date(s) === date(e)) return `${date(s)} ${hm(s)}–${hm(e)}`;
  return `${date(s)} ${hm(s)} – ${date(e)} ${hm(e)}`;
}

/** "14:03" in the operator's zone. */
export function clock(iso, tz = DEFAULT_TZ) {
  const p = localParts(iso, tz);
  return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
}

/** "2026-12-21" in the operator's zone. */
export function localDate(iso, tz = DEFAULT_TZ) {
  const p = localParts(iso, tz);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

/**
 * Whole days from today in the operator's zone to a "YYYY-MM-DD" date: 0 today, negative once past.
 * Every screen and tool counts days this way, so they agree whoever looks and from wherever.
 */
export function daysUntil(date, tz = DEFAULT_TZ, now = new Date()) {
  if (!date) return null;
  const today = localDate(now.toISOString(), tz);
  return Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86400000);
}
