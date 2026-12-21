// Draft rows for the regulators' own templates, with their exact column headers. Every cell says
// where its value came from; cells only a person can fill are marked, never guessed. Which Car
// prepares these rows; a person reviews and submits them.
import { localParts, DEFAULT_TZ } from './time.js';
import { factValue } from './extract.js';
import { cpucQuarter, complaintKinds } from './duties.js';
import { censusTract, zipCode } from './areas.js';

// Demo identifiers, clearly not real permits; a real operator sets its own in the profile.
export const DEMO_IDS = { tcpId: 'PSG0000000', dmvPermitId: 'AVD000' };

// Headers copied from the templates (research/REGULATIONS.md, sections 2.3 and 4.3). Spelling as published.
export const TEMPLATES = {
  'cpuc-stoppage': {
    name: 'CPUC Stoppage-Incident',
    headers: ['TCPID', 'Year', 'Quarter', 'StopID', 'DateTime', 'TimeResolution', 'VIN', 'LocLat', 'LocLong', 'LocCurb', 'LocTravelLane', 'LocTransitInf', 'LocBikeLane', 'LocDrivewayFD', 'LocCrosswalk', 'LocIntersection', 'LocRail', 'PassengerPresent', 'RideComplete', 'EnRoute', 'NHTSAReportID1', 'NHTSAReportID2', 'NHTSAReportID3', 'NHTSAReportID4', 'NHTSAReportID4', 'InjurySeverity', 'Resolution', 'TimeDispatch', 'TimeArrive'],
    fileName: ({ tcpId, yyyymm }) => `${tcpId}_${yyyymm}_AV_Stoppage-Incident_Part0.csv`,
  },
  'cpuc-complaint': {
    name: 'CPUC Incidents-Complaints',
    headers: ['TCPID', 'TimeofIncident', 'IncLat', 'IncLong', 'IncidenceTract', 'IncidenceZip', 'VIN', 'CollisionOccupant', 'CollisionPedestrian', 'CollisionBicycleScooter', 'CollisionMotorcycles', 'CollisionOtherVehicle', 'CollisionRail', 'CollisionProperty', 'CollisionSeverityPropertyDamage', 'CollisionSeverityInjuryPossible', 'CollisionSeverityInjuryMinor', 'CollisionSeverityInjurySevere', 'CollisionSeverityFatality', 'CollisionPUDOPassenger', 'CollisionPUDOPedestrian', 'CollisionPUDOBicycleScooter', 'CollisionPUDOMotorcycles', 'CollisionPUDOOtherVehicle', 'CollisionPUDORail', 'CollisionPUDOProperty', 'CollisionReport', 'Citation', 'CitViolation', 'CitIssuer', 'AssaultSexual', 'AssaultNonsexual', 'AssaultClaimantPassengerPassenger', 'AssaultClaimaintPassengerDriver', 'AssaultClaimaintDriverPassenger', 'HarassmentSexual', 'HarassmentNonsexual', 'HarassmentClaimantPassengerPassenger', 'HarassmentClaimantPassengerDriver', 'HarassmentClaimantDriverPassenger', 'PUDOTravelLane', 'ComplaintSafety', 'ComplaintPUDO', 'ComplaintAccessibility', 'ComplaintWAV', 'ComplaintCustomerService', 'ComplaintOther', 'PayoutTotal', 'CitationPD', 'CitIssuerPD'],
    optional: ['CollisionReport', 'CitViolation', 'CitIssuer', 'CitIssuerPD'],
    fileName: ({ tcpId, yyyymm }) => `${tcpId}_${yyyymm}_AV_Incidents_Complaints_Part0.csv`,
  },
  'dmv-immobilization': {
    name: 'DMV Vehicle Immobilizations',
    headers: ['DATE', 'TIME', 'VIN', 'LATITUDE', 'LONGITUDE', 'SPEED LIMIT OF THE ROADWAY', 'LENGTH OF IMMOBILIZATION', 'TYPES OF EFFORTS TO MOVE A VEHICLE BEFORE MANUAL INTERVENTION', 'ACTIONS TAKEN TO REMOVE THE VEHICLE', 'BLOCKING EMERGENCY VEHICLES/RESPONDER STATION = 1, STOPPED ON RAIL TRACKS = 2, INTERFER WITH ACTIVE EMERCENY = 3, MULTIPLE VEHICLES INVOLVED = 4, OTHER = 5 (Enter all that apply)', 'NARRITIVE'],
    fileName: ({ dmvPermit, quarter, year }) => `${dmvPermit}.VIR.Q${quarter}.${year}.csv`,
  },
  'dmv-ol325': {
    name: 'DMV Notice of AV Noncompliance',
    headers: ['SECTION 1 - DATE OF INCIDENT', 'SECTION 1 - TIME OF INCIDENT', 'SECTION 1 - LOCATION OF INCIDENT (GPS coordinates with four places after the decimal)', 'SECTION 2 - YEAR', 'SECTION 2 - MAKE', 'SECTION 2 - MODEL', 'SECTION 2 - VEHICLE PLATE', 'SECTION 2 - VIN', 'SECTION 2 - AV MANUFACTURER', 'SECTION 3 - NOT PRESENT IN VEHICLE (Yes/No)', 'SECTION 3 - NAME (FIRST, MIDDLE, LAST)', 'SECTION 3 - DRIVER LICENSE NUMBER', 'SECTION 3 - STATE', 'SECTION 3 - BIRTHDATE', 'SECTION 4 - NO INTERACTION (Yes/No)', 'SECTION 4 - NAME', 'SECTION 4 - COMPANY', 'SECTION 5 - NO HUMAN DRIVER (Yes/No)', 'SECTION 5 - PARKED (Yes/No)', 'SECTION 5 - TOWED AWAY (Yes/No)', 'SECTION 5 - DRIVEN AWAY BY (Yes/No)', 'SECTION 5 - NAME', 'SECTION 5 - OTHER (Yes/No)', 'SECTION 5 - DESCRIBE', 'SECTION 6 - DISCRIPTION OF OBSERVED DRIVING BEHAVIOR', 'SECTION 6 - OBSERVED DRIVING BEHAVIOR - NOTICE OF PRIORITY NONCOMPLIANCE (Yes/No)', 'SECTION 7 - ISSUING AGENCY', 'SECTION 7 - TELEPHONE NUMBER', 'SECTION 7 - STREET ADDRESS', 'SECTION 7 - CITY', 'SECTION 7 - STATE', 'SECTION 7 - ZIP CODE', 'SECTION 7 - OFFICER NAME', 'SECTION 7 - BADGE OR ID NUMBER', 'SECTION 7 - OFFICER SIGNATURE (Yes/No)', 'SECTION 7 - DATE', 'SECTION 7 - COPY LEFT WITH VEHICLE (Yes/No)', 'SECTION 7 - EXPLANATION IF COPY NOT LEFT WITH VEHICLE'],
    fileName: ({ dmvPermit, hhmm, mm, dd, yyyy }) => `${dmvPermit}.AVNC.${hhmm}.${mm}.${dd}.${yyyy}.csv`,
  },
};

// ---------- formatting ----------

const pad = (n, w = 2) => String(n).padStart(w, '0');

/** CPUC "YYYYMMDD HH:MM:SS", local time. */
export function cpucDateTime(iso, tz = DEFAULT_TZ) {
  const p = localParts(iso, tz);
  return `${p.year}${pad(p.month)}${pad(p.day)} ${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`;
}

function isoDate(iso, tz) {
  const p = localParts(iso, tz);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

function hhmm(iso, tz) {
  const p = localParts(iso, tz);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

const yn = (b) => (b ? 'Y' : 'N');
const YN = ['Y', 'N'];
const yesNo = (b) => (b ? 'Yes' : 'No');

// A cell: value, where it came from, and whether a person must act.
const cell = (value, from, extra = {}) => ({ value: value == null ? '' : String(value), from, state: 'filled', ...extra });
const needs = (why, choices = null) => ({ value: '', from: null, state: 'needs-person', note: why, ...(choices ? { choices } : {}) });
const notApplicable = (why) => ({ value: '', from: null, state: 'not-applicable', note: why });

const CPUC_RESOLUTION = {
  resumed: 'Resume operations',
  'remote-guidance': 'Resume operations',
  'field-technician': 'Manual removal (by carrier)',
  towed: 'Manual removal (by carrier)',
  'first-responder': 'Manual removal (by first responders)',
};

const DMV_ACTION = {
  'remote-guidance': 'moved by command issued by the remote assistant',
  'remote-driver': 'driven by the remote driver',
  'field-technician': "driven by manufacturer's designee dispatched to stop location",
  'first-responder': 'driven by first responder',
  towed: 'towed away',
};

const DMV_EFFORT = { ads: 'automated driving system', 'remote-assistance': 'remote assistance', other: 'other' };

function flag(facts, event, factKeys, eventKey) {
  const fromFact = factKeys.find((k) => factValue(facts, k) === true);
  if (event?.blocking?.[eventKey] === true) return cell('Y', 'vehicle record');
  if (fromFact) return cell('Y', 'reporter', { note: quoteOf(facts, fromFact) });
  return cell('N', 'default', { note: 'Neither the report nor the vehicle record says so' });
}

function quoteOf(facts, key) {
  let q = null;
  for (const f of facts || []) if (f.key === key) q = f.quote;
  return q;
}

function point(facts, event) {
  if (event) return { lon: event.lon, lat: event.lat, from: 'vehicle record' };
  const place = (facts || []).find((f) => f.key === 'place' && f.point);
  return place ? { lon: place.point[0], lat: place.point[1], from: 'report (geocoded)' } : null;
}

function nhtsaIds(event) {
  const ids = event?.nhtsaReportIds || [];
  return [0, 1, 2, 3, 4].map((i) => (ids[i] ? cell(ids[i], 'vehicle record')
    : notApplicable(i === 0 ? 'No NHTSA report is linked to this stop' : 'No further NHTSA report')));
}

// ---------- row builders ----------

function stoppageRow({ facts, event, vehicle, profile }) {
  const tz = profile.tz || DEFAULT_TZ;
  const q = cpucQuarter(isoDate(event.start, tz));
  const inPerson = ['field-technician', 'towed'].includes(event.resolution);
  const resolution = CPUC_RESOLUTION[event.resolution]
    ? cell(CPUC_RESOLUTION[event.resolution], 'vehicle record')
    : event.resolution === 'remote-driver'
      ? cell('Other (driven away by a remote driver)', 'vehicle record', { note: 'The CPUC list has no remote-driver category; check the wording' })
      : needs('How the stop was resolved is not in the vehicle record');
  const injury = factValue(facts, 'fatality') ? 'Fatality' : null;
  const curb = event.curbOffsetM != null
    ? cell(yn(event.curbOffsetM > 0.4572), 'vehicle record', { note: `${event.curbOffsetM} m from the curb` })
    : event.travelLane ? cell('Y', 'vehicle record', { note: 'Stopped in a travel lane' }) : needs('Distance from the curb is not in the vehicle record', YN);
  return [
    cell(profile.tcpId || DEMO_IDS.tcpId, 'operator profile'),
    cell(q.year, 'vehicle record'),
    cell(q.quarter, 'vehicle record'),
    cell(event.eventId, 'vehicle record'),
    cell(cpucDateTime(event.start, tz), 'vehicle record'),
    event.end ? cell(cpucDateTime(event.end, tz), 'vehicle record') : needs('The end of the stop is not recorded'),
    vehicle?.vin ? cell(vehicle.vin, 'fleet registry') : needs('VIN not in the fleet registry'),
    cell(event.lat.toFixed(6), 'vehicle record'),
    cell(event.lon.toFixed(6), 'vehicle record'),
    curb,
    cell(yn(event.travelLane), 'vehicle record'),
    flag(facts, event, ['transit'], 'transit'),
    flag(facts, event, ['bikeLane'], 'bikeLane'),
    flag(facts, event, ['blockedFireStation', 'emergencyVehicleDelayed', 'emergencyScene'], 'fireStation'),
    flag(facts, event, ['crosswalk'], 'crosswalk'),
    flag(facts, event, ['intersection'], 'intersection'),
    flag(facts, event, ['rail'], 'rail'),
    // Never a guessed N: what the vehicle record does not say, a person fills in.
    event.passengerPresent == null ? needs('Whether a passenger was aboard is not in the vehicle record', YN) : cell(yn(event.passengerPresent), 'vehicle record'),
    event.passengerPresent === false ? notApplicable('No passenger was aboard')
      : event.passengerPresent == null ? needs('Fill in if a passenger was aboard: was the ride completed?', YN)
        : event.rideComplete == null ? needs('Whether the ride was completed is not in the vehicle record', YN) : cell(yn(event.rideComplete), 'vehicle record'),
    event.enRoute == null ? needs('Whether it was on its way to pick someone up is not in the vehicle record', YN) : cell(yn(event.enRoute), 'vehicle record'),
    ...nhtsaIds(event),
    injury ? cell(injury, 'reporter') : notApplicable('No injury alleged'),
    resolution,
    inPerson && event.timeDispatch ? cell(cpucDateTime(event.timeDispatch, tz), 'vehicle record') : inPerson ? needs('Dispatch time not recorded') : notApplicable('No in-person response'),
    inPerson && event.timeArrive ? cell(cpucDateTime(event.timeArrive, tz), 'vehicle record') : inPerson ? needs('Arrival time not recorded') : notApplicable('No in-person response'),
  ];
}

function complaintRow({ facts, event, vehicle, profile, zip: givenZip }) {
  const tz = profile.tz || DEFAULT_TZ;
  const v = (k) => factValue(facts, k) === true;
  const pt = point(facts, event);
  const tract = pt ? censusTract([pt.lon, pt.lat]) : null;
  const zip = pt ? zipCode([pt.lon, pt.lat]) : null;
  const timeFact = (facts || []).find((f) => f.key === 'time');
  const when = event?.start
    ? cell(cpucDateTime(event.start, tz), 'vehicle record')
    : timeFact?.start ? cell(cpucDateTime(new Date((Date.parse(timeFact.start) + Date.parse(timeFact.end)) / 2).toISOString(), tz), 'report', { note: `Middle of ${timeFact.value}` }) : needs('No time');
  const crash = v('crashAlleged');
  const kinds = complaintKinds(facts);
  const pudo = v('pickupDropoff');
  const collisionParty = crash ? needs('Which parties were involved in the collision', YN) : cell('N', 'report', { note: 'No collision alleged' });
  const severity = (key) => {
    if (!crash) return cell('N', 'report', { note: 'No collision alleged' });
    if (key === 'fatality') return cell(yn(v('fatality')), 'reporter');
    return needs('Injury severity (MMUCC scale)', YN);
  };
  const noCollision = () => (crash && pudo ? needs('Was the collision during pickup or drop-off', YN) : cell('N', 'report'));
  const noClaim = () => cell('N', 'report', { note: 'No assault or harassment alleged' });
  return [
    cell(profile.tcpId || DEMO_IDS.tcpId, 'operator profile'),
    when,
    pt ? cell(pt.lat.toFixed(6), pt.from) : needs('No location'),
    pt ? cell(pt.lon.toFixed(6), pt.from) : needs('No location'),
    tract ? cell(tract, 'DataSF 2020 census tracts') : needs('Census tract (11-digit GEOID): the point is outside the San Francisco tracts'),
    givenZip ? cell(givenZip, 'reporter address')
      : zip ? cell(zip, 'DataSF ZIP code areas', { note: 'ZIP areas follow postal routes only roughly; check near a boundary' }) : needs('ZIP code'),
    vehicle?.vin ? cell(vehicle.vin, 'fleet registry') : needs('Confirm the vehicle to fill the VIN'),
    collisionParty, collisionParty, collisionParty, collisionParty, collisionParty, collisionParty, collisionParty,
    severity('property'), severity('possible'), severity('minor'), severity('severe'), severity('fatality'),
    noCollision(), noCollision(), noCollision(), noCollision(), noCollision(), noCollision(), noCollision(),
    cell('Not provided.', 'template rule', { note: 'Optional; add the NHTSA report ID if one is filed' }),
    v('policeNotice') ? needs('Was a citation issued? (A Notice of AV Noncompliance was received)', YN) : cell('N', 'report'),
    cell('Not provided.', 'template rule'),
    cell('Not provided.', 'template rule'),
    noClaim(), noClaim(), noClaim(), noClaim(), noClaim(), noClaim(), noClaim(), noClaim(), noClaim(), noClaim(),
    cell(yn(pudo && (v('doubleParked') || event?.travelLane === true)), pudo ? 'report' : 'default'),
    cell(yn(kinds.includes('safety')), 'report'),
    cell(yn(kinds.includes('pudo')), 'report'),
    cell('N', 'report'),
    cell('N', 'report'),
    cell('N', 'report'),
    cell(yn(kinds.includes('other')), 'report'),
    cell('0.00', 'default', { note: 'No payout recorded on this work item' }),
    cell('N', 'report'),
    cell('Not provided.', 'template rule'),
  ];
}

function immobilizationRow({ facts, event, vehicle, profile }) {
  const tz = profile.tz || DEFAULT_TZ;
  const minutes = event.end ? Math.round((Date.parse(event.end) - Date.parse(event.start)) / 60000) : null;
  const codes = [];
  if (factValue(facts, 'blockedFireStation') || factValue(facts, 'emergencyVehicleDelayed') || event.blocking?.fireStation) codes.push(1);
  if (factValue(facts, 'rail') || event.blocking?.rail) codes.push(2);
  if (factValue(facts, 'emergencyScene')) codes.push(3);
  if (event.multipleVehicles) codes.push(4);
  const efforts = (event.effortsBefore || []).map((e) => DMV_EFFORT[e] || e).join(', ');
  return [
    cell(isoDate(event.start, tz), 'vehicle record'),
    cell(hhmm(event.start, tz), 'vehicle record'),
    vehicle?.vin ? cell(vehicle.vin, 'fleet registry') : needs('VIN not in the fleet registry'),
    cell(event.lat.toFixed(4), 'vehicle record'),
    cell(Math.abs(event.lon).toFixed(4), 'vehicle record', { note: 'No minus sign: the DMV reads longitude as west' }),
    event.speedLimitMs != null ? cell(event.speedLimitMs, 'vehicle record') : needs('Speed limit (m/s)'),
    minutes != null ? cell(minutes, 'vehicle record') : needs('How long it was stopped'),
    efforts ? cell(efforts, 'vehicle record') : needs('What was tried before a person moved it'),
    DMV_ACTION[event.resolution] ? cell(DMV_ACTION[event.resolution], 'vehicle record') : needs('How it was removed'),
    codes.length ? cell(codes.join(','), 'report and vehicle record') : cell('5', 'template rule', { note: 'None of codes 1 to 4 applies, so the narrative must describe it' }),
    cell(narrative(facts, event, tz), 'Which Car draft', { note: 'Edit before filing' }),
  ];
}

function ol325Row({ facts, event, vehicle, profile, reportText }) {
  const tz = profile.tz || DEFAULT_TZ;
  const pt = point(facts, event);
  const at = event?.start || (facts || []).find((f) => f.key === 'time')?.start;
  const fromForm = (what) => needs(`${what} (from the officer's form)`);
  const towed = event?.resolution === 'towed';
  const drivenAway = ['field-technician', 'first-responder', 'remote-driver'].includes(event?.resolution);
  return [
    at ? cell(isoDate(at, tz), event ? 'vehicle record' : 'report') : fromForm('Date'),
    at ? cell(hhmm(at, tz), event ? 'vehicle record' : 'report') : fromForm('Time'),
    pt ? cell(`${pt.lat.toFixed(4)}, ${pt.lon.toFixed(4)}`, pt.from) : fromForm('Location'),
    vehicle?.year ? cell(vehicle.year, 'fleet registry') : needs('Confirm the vehicle'),
    vehicle?.make ? cell(vehicle.make, 'fleet registry') : needs('Confirm the vehicle'),
    vehicle?.model ? cell(vehicle.model, 'fleet registry') : needs('Confirm the vehicle'),
    vehicle?.plate ? cell(vehicle.plate, 'fleet registry') : factValue(facts, 'plate') ? cell(factValue(facts, 'plate'), 'reporter') : needs('Confirm the vehicle'),
    vehicle?.vin ? cell(vehicle.vin, 'fleet registry') : needs('Confirm the vehicle'),
    cell(profile.operator, 'operator profile'),
    cell('Yes', 'operator profile', { note: 'Driverless: nobody in the driver seat' }),
    notApplicable('No driver'), notApplicable('No driver'), notApplicable('No driver'), notApplicable('No driver'),
    fromForm('Interaction with operator staff'), fromForm('Staff name'), fromForm('Company'),
    cell('Yes', 'operator profile'),
    fromForm('Parked'),
    event ? cell(yesNo(towed), 'vehicle record') : fromForm('Towed away'),
    event ? cell(yesNo(drivenAway), 'vehicle record') : fromForm('Driven away'),
    fromForm('Driven away by (name)'),
    fromForm('Other'), fromForm('Describe'),
    reportText ? cell(reportText.slice(0, 500), 'reporter', { note: 'The officer\'s own words; replace with the form text' }) : fromForm('Observed driving behaviour'),
    cell(yesNo(factValue(facts, 'priorityReview') === true), 'reporter'),
    fromForm('Issuing agency'), fromForm('Telephone'), fromForm('Street address'), fromForm('City'), fromForm('State'), fromForm('ZIP code'),
    fromForm('Officer name'), fromForm('Badge or ID number'), fromForm('Officer signature'), fromForm('Date'),
    fromForm('Copy left with vehicle'), fromForm('Explanation if no copy was left'),
  ];
}

function narrative(facts, event, tz) {
  const parts = [];
  const place = factValue(facts, 'place');
  const mins = event.end ? Math.round((Date.parse(event.end) - Date.parse(event.start)) / 60000) : null;
  parts.push(`Stopped in a travel lane${place ? ` at ${place}` : ''} at ${hhmm(event.start, tz)}${mins != null ? ` for ${mins} minutes` : ''}.`);
  if (event.effortsBefore?.length) parts.push(`Tried first: ${(event.effortsBefore || []).map((e) => DMV_EFFORT[e] || e).join(', ')}.`);
  if (DMV_ACTION[event.resolution]) parts.push(`Then ${DMV_ACTION[event.resolution]}.`);
  if (factValue(facts, 'blockedFireStation')) parts.push('A fire crew reported it blocking the station.');
  else if (factValue(facts, 'emergencyVehicleDelayed')) parts.push('Responders reported it delayed an emergency vehicle.');
  return parts.join(' ');
}

const BUILDERS = {
  'cpuc-stoppage': stoppageRow,
  'cpuc-complaint': complaintRow,
  'dmv-immobilization': immobilizationRow,
  'dmv-ol325': ol325Row,
};

/**
 * One draft row for a template.
 * @returns {{template: string, name: string, headers: string[], cells: object[], open: number}}
 */
export function buildRow(templateId, input) {
  const t = TEMPLATES[templateId];
  const build = BUILDERS[templateId];
  if (!t || !build) return null;
  const profile = { tz: DEFAULT_TZ, ...input.profile };
  const cells = build({ ...input, profile }).map((c, i) => {
    const cellWithColumn = { column: t.headers[i], ...c };
    const choices = choicesFor(cellWithColumn);
    return choices ? { ...cellWithColumn, choices } : cellWithColumn;
  });
  if (cells.length !== t.headers.length) throw new Error(`${templateId}: ${cells.length} cells for ${t.headers.length} columns`);
  return { template: templateId, name: t.name, headers: t.headers, cells, open: cells.filter((c) => c.state === 'needs-person').length };
}

/** The values a column accepts, when the template fixes them (Yes/No columns), else null. */
export function choicesFor(cell) {
  if (cell?.choices) return cell.choices;
  return /\(Yes\/No\)/.test(cell?.column || '') ? ['Yes', 'No'] : null;
}

/**
 * A person's entry for a column with fixed values, in the template's spelling: "yes", "Y" and
 * "Yes" all become the template's own word. Returns null when the entry is not one of them.
 */
export function normaliseChoice(choices, raw) {
  const v = String(raw ?? '').trim();
  const exact = choices.find((c) => c.toLowerCase() === v.toLowerCase());
  if (exact) return exact;
  if (choices.length === 2 && /^(y|yes)$/i.test(v)) return choices[0];
  if (choices.length === 2 && /^(n|no)$/i.test(v)) return choices[1];
  return null;
}

function csvField(value) {
  const s = String(value ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV text (RFC 4180, CRLF) for rows of one template. Each row is a cells array or a values array. */
export function toCsv(templateId, rows) {
  const t = TEMPLATES[templateId];
  const lines = [t.headers.map(csvField).join(',')];
  for (const r of rows) {
    const values = r.map((c) => (typeof c === 'object' && c !== null ? c.value : c));
    lines.push(values.map(csvField).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

/** File name in the regulator's convention, for an export made at `when`. */
export function exportFileName(templateId, { when = new Date().toISOString(), profile = {}, quarter, year } = {}) {
  const p = localParts(when, profile.tz || DEFAULT_TZ);
  return TEMPLATES[templateId].fileName({
    tcpId: profile.tcpId || DEMO_IDS.tcpId,
    dmvPermit: profile.dmvPermitId || DEMO_IDS.dmvPermitId,
    yyyymm: `${p.year}${pad(p.month)}`,
    quarter: quarter ?? Math.floor((p.month - 1) / 3) + 1,
    year: year ?? p.year,
    hhmm: `${pad(p.hour)}${pad(p.minute)}`,
    mm: pad(p.month),
    dd: pad(p.day),
    yyyy: p.year,
  });
}
