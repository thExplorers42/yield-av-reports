# Driverless-vehicle incident reporting: regulations (research notes)

Research date: 2026-12-21. Status: COMPLETE (2026-12-21). Research notes, not legal advice: confirm the items marked UNVERIFIED with the agencies or counsel before relying on them.

Legend: **VERIFIED** = quoted from a primary source read during this research (URL given).
**UNVERIFIED** = could not read the primary source; treat as a lead only.

## Summary table

Deadlines below are quoted or closely paraphrased from the primary sources cited in sections 1 to 6. "UNVERIFIED" marks anything I could not read in a primary source. The NHTSA clocks start at **receipt of notice** and the DMV OL 325 clock at **receipt**. Neither starts at the time of the crash. CPUC "simultaneous" copies take the clock of the report they copy.

| Regime | Trigger | Deadline | Who files | Form/template | Source URL |
|---|---|---|---|---|---|
| **NHTSA SGO 2021-01, Third Amended (effective June 16, 2025): 5-Day report** (Request No. 1) | Crash on a publicly accessible US road, with ADS (or Level 2 ADAS) engaged at any time from 30 s before the crash to its end, resulting in any of: a fatality; anyone transported to a hospital for treatment; a vulnerable road user struck; any air bag deployment; or (ADS only) any involved vehicle towed away | Not later than **5 calendar days after receipt of notice**. No weekend or holiday extension | Reporting entity named on the SGO service list (manufacturer or operator) | NHTSA SGO portal form (https://mcp.nhtsa.gov/acr/signin), Report Type "5-Day". No filing API | https://www.nhtsa.gov/sites/nhtsa.gov/files/2025-04/third-amended-SGO-2021-01_2025.pdf |
| **NHTSA SGO: Monthly report** (Request No. 2, ADS only) | ADS crash not covered by Request 1 with property damage reasonably expected over $1,000, or $1,000 or less where the ADS vehicle was the only vehicle involved or struck another vehicle or object | **15th calendar day of the month after the month notice was received**, rolling to the next business day. Filed only when such a crash occurred | same | Portal, Report Type "Monthly" | same |
| **NHTSA SGO: Update** (Request No. 3) | Materially new or different information, for a crash already filed as a **5-Day** report, on any of these fields: VIN, engagement status, source, highest severity alleged, subject-vehicle damage, subject-vehicle pre-crash movement, air bags, data availability, narrative | **15th of the month after the month the new information was received**, rolling to the next business day | same | Portal, "Create Updated Report" (a complete report; no incorporation by reference) | same |
| NHTSA SGO: not reportable | ADS vehicle struck by another vehicle with damage of $1,000 or less. Events with no crash (stalls, blocking, near misses), unless the AV contributed or is alleged to have contributed to another vehicle's impact | none | n/a | n/a | same |
| NHTSA SGO, old regime: 1-day report, 10-day update, "no crashes" monthly report (Second Amended SGO, 2023) | (historical) | **Abolished.** These applied only until June 15, 2025 | n/a | Data in the old schema is in the archive CSV | https://www.nhtsa.gov/sites/nhtsa.gov/files/2023-04/Second-Amended-SGO-2021-01_2023-04-05_2.pdf |
| **CA DMV collision report** (Art. 3.7 §227.54, Art. 3.8 §228.34; effective April 28, 2026) | Crash **in California** that is reportable under the SGO, by a testing (OL 315/315A) or deployment permit holder | **Same as the SGO**: 5-day, update and monthly reports on SGO timeframes | Manufacturer (permit holder) | Collision Reporting Template (.csv) with the same 116 columns as NHTSA's ADS CSV. Files `AVT###` / `AVDT###` / `AVD###` + `.CRA.MM.DD.YYYY`, `.CRB.MM.DD.YYYY`, `.CRC.MM.YYYY` (CRA = 5-day, CRB = update, CRC = monthly is inferred: UNVERIFIED) | https://www.dmv.ca.gov/portal/file/order-to-adopt-article-3-7-regulations-pdf/ ; https://www.dmv.ca.gov/portal/file/order-to-adopt-article-3-8-regulations-pdf/ ; https://qr.dmv.ca.gov/portal/file/avim-2026-001-reporting-requirements-pdf/ |
| CA DMV "no collision" report (§227.54(c), §228.34(c)) | No collision in the reporting period | Cadence not stated (UNVERIFIED; presumably monthly) | Manufacturer | Not stated | same as above |
| **CA DMV DDT performance relevant system failures** (§227.56, §228.38) | Each takeover or fallback caused by a failure that stops the ADS from reliably performing the driving task. A "none" report is due if there were none | Drivered testing: **monthly, by the first business day on or after the 15th after month end**, from Aug 26, 2026. Deployment (Level 3, or an ADS service): **quarterly on Mar 31, Jun 30, Sep 30 and Dec 31**. The quarter each date covers is not stated | Manufacturer | DDTF template (.csv): `AVT###.DDTF.MM.YYYY`, `AVD###.DDTF.QX.YYYY` | same as above |
| **CA DMV vehicle immobilizations** (§227.58, §228.36) | Driverless AV stopped in an active travel lane that must be retrieved, or driven by a human at the scene or a remote driver. A "none" report is due if there were none | Driverless testing: **monthly, by the first business day on or after the 15th of the following month**, from Aug 26, 2026. Deployment (Level 4/5 or an ADS service): **quarterly on Mar 31, Jun 30, Sep 30 and Dec 31**; the first was due by Sep 30, 2026 per the AVIM | Manufacturer | Vehicle Immobilization Reporting Template (.csv): `AVDT###.VIR.MM.YYYY`, `AVD###.VIR.QX.YYYY` | same as above |
| CA DMV vehicle miles traveled (§227.60, §228.40) | Every reporting period (a "no testing" report if none) | Testing: monthly, by the first business day on or after the 15th, from Aug 26, 2026. Deployment: quarterly on Mar 31, Jun 30, Sep 30 and Dec 31 | Manufacturer | VMT template (.csv): `.VMT.MM.YYYY`, `.VMT.QX.YYYY` | same as above |
| CA DMV braking events (§227.66; testing only) | ADS braking above 5 m/s² for at least 0.5 s that cuts speed by 3 m/s or more, on a road posted 35 mph or higher. A "none" report is due if there were none | Monthly, **by the 30th of the following month**. The first report covers the period from 60 days after the permit was issued | Testing permit holder | Braking Event template (.csv): `AVT###.BER.MM.YYYY`, `AVDT###.BER.MM.YYYY` | same as above |
| **CA DMV Notice of AV Noncompliance, form OL 325** (§227.68, §228.42; implements AB 1777, Veh. Code §38752) | A peace officer issues an OL 325 for an alleged Vehicle Code or local traffic-ordinance violation by an AV with the autonomous technology engaged (from July 1, 2026) | **Within 72 hours of receipt, or 24 hours of receipt if the officer marked "priority review"**. The statute says 72 hours from "issuance" | Manufacturer (all permit types) | Notice of AV Noncompliance Reporting Template: `AVT###` / `AVDT` / `AVD###` + `.AVNC.hhmm.MM.DD.YYYY` | https://www.dmv.ca.gov/portal/file/avim-2026-002-notice-of-autonomous-vehicles-noncompliance-pdf/ ; Article 3.7 and 3.8 PDFs above |
| CA DMV Preliminary Information Notice (§227.70, §228.44) | A DMV request, for example after an OL 325 or "a credible report ... by local, state, or federal agencies or the public" | "within a reasonable time"; the DMV may set a shorter time where "an imminent hazard may exist" | Manufacturer | Response to the DMV | Article 3.7 and 3.8 PDFs above |
| CA DMV First Responder Interaction Plan to CHP (§227.42(i)(4)) | Approval of a permit application | **Within 10 business days** of approval, by e-mail to [email removed]. Review at least once a year | Manufacturer | The plan itself | Article 3.7 PDF above |
| **AB 1777: emergency phone line and two-way voice** (Veh. Code §38751(b); regs §227.42, §228.08) | Any time a driverless AV is on a public road (from July 1, 2026) | Calls **picked up within 30 seconds** by a remote human with situational awareness. An official at the vehicle reaches a remote operator **within 30 seconds** | Manufacturer (certifies this in its permit application) | No report: a certification, with the number listed in the First Responder Interaction Plan | https://leginfo.legislature.ca.gov/faces/billTextClient.xhtml?bill_id=202320240AB1777 |
| **AB 1777: emergency geofencing message** (§38751(d)(2)) | An emergency response official sends a geofencing message | **Issue direction to the fleet to leave or avoid the area within 2 minutes** of receiving it. The avoidance area lasts for the initial or extended duration the official sets | Manufacturer | No report form | same |
| AB 1777: geofencing onboarding (§38751(d)(3)) | An agency gives notice that it wants to start issuing geofencing messages | **Within 30 business days**, give the agency all the information it needs | Manufacturer | none specified | same |
| CPUC quarterly data report (all 4 AV programs) | Holding a CPUC AV permit, per calendar quarter. Pilot holders with "over 300" trips/quarter file the full Deployment set; "less than 300": the short pilot report (exactly 300 is not addressed); no trips: attestation only | Q1 (Jan-Mar) by May 1; Q2 by Aug 1; Q3 by Nov 1; Q4 by Feb 1 of next year (D.24-11-002 OP 3, in force since Jan 1, 2025) | Permit holder (TCP carrier) | CSV files per CPUC template v2 (Trip-Level, Month-Level, Monthly Tract, Incidents-Complaints, Incidents-Location, Chargers, Charging Sessions, Stoppage-Incident, Stoppage-Fleet) + narrative Word/PDF; file name `XXXX_YYYYMM_AV_<Report>_PartX.csv` | https://www.cpuc.ca.gov/regulatory-services/licensing/transportation-licensing-and-analysis-branch/autonomous-vehicle-programs/quarterly-reporting ; https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M546/K031/546031802.PDF |
| CPUC per-incident rows inside the quarterly report | Each collision, citation, complaint, assault/harassment claim, payout, double-parked PUDO (Deployment, and Pilot >300 trips/qtr); each stoppage >= 2 min in passenger service (one row); stoppages >= 30 s or any needing in-person help (monthly aggregate) | Same quarterly dates (no per-event clock) | Permit holder | Incidents-Complaints (50 cols), Stoppage-Incident (29 cols), Stoppage-Fleet (10 cols, one row per month) | https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/tlab/av-programs/cpuc-av-deployment-data-template-and-dictionary-av-pd---v2.xlsx |
| CPUC copy of NHTSA SGO crash reports | Any NHTSA SGO collision report by a Deployment participant (D.24-11-002 OP 4) | "Simultaneously" with the NHTSA filing (inherits the SGO clock) | Deployment permit holder | Full unredacted SGO report, labelled with the CPUC authority (Drivered/Driverless Pilot/Deployment) | https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M546/K031/546031802.PDF |
| CPUC copy of DMV reports | Any report required by DMV AV regulations (collision reports, law-enforcement interaction plan, etc.); drivered pilot: collision reports only | "Simultaneously" with the DMV filing (inherits the DMV clock) | Pilot and Deployment permit holders | Same document as filed with DMV | https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M352/K185/352185092.PDF (OP 5(h), 7(g)); https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M215/K279/215279920.PDF (OP 4, 7) |
| CPUC ODD update (non-incident) | DMV-approved ODD change (Driverless Pilot, Drivered Deployment) | Within one business day (D.26-12-001 OP 8, adopted Dec 3, 2026) | Permit holder | Public ODD info (map, cities/counties, time of day, road types, weather, speed range) | https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M635/K549/635549173.PDF |
| Texas SB 2807 / 43 TAC Ch. 220 (TxDMV authorization) | Driverless commercial operation (passengers or freight) | Authorization required from May 28, 2026; update documents within 30 days of a material change (incl. adding a vehicle); answer a TxDMV document request within 5 days. No AV-specific crash report to the state (TxDMV declined to add one); general Chapter 550 crash duties apply | Authorization holder | TxMCCS online application (https://txmccs.txdmv.gov/) | https://capitol.texas.gov/tlodocs/89R/billtext/html/SB02807F.htm ; https://www.txdmv.gov/AVprogram |
| Texas First Responder Interaction Plan (DPS) | Before driverless commercial operation | Before operation (prerequisite to authorization); update deadline UNVERIFIED | Operator | Plan emailed to [email removed] or filed via the DPS form | https://www.dps.texas.gov/section/cav/connected-autonomous-vehicles |
| Arizona A.R.S. 28-9702(C) law enforcement interaction plan | Driverless operation of a fully autonomous vehicle | Before operation begins; cities barred from adding requirements (28-9706). No AV-specific crash report in statute | Person operating the AV | Plan to ADOT and DPS, per the DPS protocol of May 14, 2018 (not read) | https://www.azleg.gov/ars/28/09702.htm |
| Pennsylvania PDD (PennDOT): sidewalk robots | PDD accident with bodily injury, death or property damage; quarterly data (Phase 2) | Accident report within 24 hours of the crash. Quarterly report "within 10 business days after the end of the quarter", but the same page's table lists Apr 10, Jul 10, Oct 10 and Jan 10, which are earlier; plan for the table dates | Authorized entity | Form PDD-02 (accident), Form PDD-01 (quarterly), emailed to [email removed] | https://pa.gov/en/services/penndot/apply-to-operate-a-personal-delivery-device.html |
| Drones: FAA 14 CFR 107.9 and NTSB 49 CFR 830 | Serious injury, loss of consciousness, or property damage over $500 (FAA); death, serious injury or listed serious incidents (NTSB) | FAA: within 10 calendar days. NTSB: immediately, then Form 6120.1/2 within 10 days after an accident | Remote pilot in command (FAA); operator (NTSB) | FAA report "in a manner acceptable to the Administrator"; NTSB Form 6120.1/2 | https://www.ecfr.gov/current/title-14/section-107.9 ; https://www.ecfr.gov/current/title-49/section-830.5 |

Penalty exposure (section 5):
- **NHTSA:** up to $27,874 per violation per day, and up to $139,356,994 for a related series of violations (49 CFR 578.6(a)(3), current eCFR).
- **CPUC:** $7,500 per day (Pub. Util. Code §5378(b), as applied in D.24-07-004).
- **Precedents:** for incomplete or false reports about its October 2, 2023 crash, Cruise paid:
  - $1.5M under the NHTSA consent order (September 2024);
  - $500K under the DOJ deferred prosecution agreement (November 2024);
  - $112,500 to the CPUC (D.24-07-004, July 2024).
- **Open NHTSA audit queries on SGO reporting:** Tesla (AQ25002, opened August 19, 2025) and Avride (AQ26003, opened September 14, 2026). Neither has a penalty yet.

### Corrections to the usual assumption

The assumption tested: "NHTSA SGO has 1-day, 5-day and monthly deadlines; CA DMV has 5-day reports and monthly templates; CPUC is quarterly".

- **NHTSA:** the 1-day report, the 10-day update and the mandatory "no crashes" monthly report all ended on June 15, 2025. Under the current order:
  - The 5-day report counts calendar days, with no weekend roll-forward.
  - The monthly report covers ADS crashes only, has a $1,000 damage test, and is filed only when such a crash happened.
  - Updates are required only for 5-day reports.
- **CA DMV:** there is no separate DMV 5-day rule.
  - A collision report is the SGO record for a California crash, filed as a CSV on the SGO clock. The old OL 316 form ("within 10 days") was dropped.
  - The other templates are monthly for testing permits but quarterly for deployment permits, on fixed dates.
  - Braking reports are due on the 30th of the following month.
  - Officer-issued OL 325 notices must be filed within 72 or 24 hours.
- **CPUC:** quarterly is correct; reports are due May 1, Aug 1, Nov 1 and Feb 1. But the CPUC also requires event-driven copies:
  - each SGO collision report (Deployment permit holders, unredacted), filed "simultaneously" with NHTSA;
  - every report filed with the DMV, filed "simultaneously" with the DMV (drivered-pilot permit holders: collision reports only).
- **AB 1777:** adds real-time duties that are not reports at all: a 30-second phone pickup, and fleet direction within 2 minutes of a geofencing message.

### Main UNVERIFIED items (details in each section)

- **NHTSA sample form:** the PDF is a scanned image and the download was blocked, so I could not check for fields that appear only in the portal (1.8).
- **DMV collision file names:** that CRA / CRB / CRC mean 5-day / update / monthly is my inference (2.1).
- **DMV cadences:** the cadence of the "no collision" report is not stated, nor is the period each quarterly deployment report covers (2.4).
- **DMV collision CSV contents:** whether the DMV wants the unredacted VIN and full date. "Full content of the report" suggests it does (2.3).
- **Not read:** form OL 325 itself (2.3) and the OAL approval notice for the DMV rules (2.2).
- **Vehicle Code text:** the official leginfo code pages were blocked. I checked the text against the chaptered AB 1777 and the california.public.law mirror (3.1).
- **CPUC:**
  - whether the weekend/holiday roll-forward still applies under the 2025 quarterly schedule;
  - whether there is a column for the citation number;
  - the current list of permit holders (4.6).
- **Cruise DOJ:** the press release was not readable, and the quotes from the deferred prosecution agreement are my transcription of a scan (5).
- **Other jurisdictions:** the Texas FRIP update deadline, the Arizona DPS protocol, Nevada's crash-report rules and the status of FAA Part 108 (6).

## 1. NHTSA Standing General Order 2021-01 (ADS crashes)

### 1.1 Which version is current (VERIFIED)

- Current order: **Third Amended Standing General Order 2021-01**, dated **April 24, 2025**, signed by Peter Simshauser, Chief Counsel; **effective June 16, 2025**. PDF: https://www.nhtsa.gov/sites/nhtsa.gov/files/2025-04/third-amended-SGO-2021-01_2025.pdf (34 pages; PDF metadata "Published Time: Thu, 24 Apr 2025").
  > "This General Order takes effect on June 16, 2025, and, as of that date, supersedes NHTSA's April 5, 2023 Second Amended Standing General Order 2021-01."
- Nothing newer found on NHTSA's SGO page as read on 2026-12-21 (https://www.nhtsa.gov/laws-regulations/standing-general-order-crash-reporting). The page says:
  > "The General Order was first issued in 2021 and amended in 2021, 2023 and 2025."
  > "Note: The 2025 amendment was issued April 24 with an effective date of June 16."
  The page's "Download" button still points to the 2025-04 PDF, and its data notes say "The data in the above charts are through November 16, 2026." So as of 2026-12-21 there is **no 2026 amendment** on NHTSA's own page (VERIFIED by absence on the official page; a separate web search for a "fourth amended" SGO is recorded below).
- Duration: Instruction 1:
  > "This is a standing reporting obligation, which shall continue for three years after issuance of this Third Amended Standing General Order 2021-01."
  (Issued April 24, 2025, so it runs to about April 2028 unless amended or extended. The end date is my inference from the quoted text.)
- Who is bound: only entities on the attached Service List, upon service. The order says:
  > "Individual manufacturers and operators will be served with this General Order, which triggers the entity's legal obligations to report crashes as required by the General Order."
  The service list in the PDF includes, among others, Waymo, Zoox, Tesla, Nuro, Aurora, Kodiak Robotics, Gatik, May Mobility, Motional, Avride.ai, Pony.ai, WeRide, Waabi, Plus AI, Torc, Bot Auto, Stack AV, Einride, and small road-going delivery-robot makers Box Bot, Clevon and Refraction.ai. I did **not** see Starship, Serve Robotics, Kiwibot or Coco on the list (sidewalk robots generally fall outside "motor vehicle"; this is my reading, not a NHTSA statement).
  NHTSA FAQ: "The reporting obligations included in the General Order apply only to the manufacturers, developers, and operators (also called "reporting entities") specifically named in the General Order."

### 1.2 Key definitions (verbatim, Third Amended SGO, pp. 4-7)

- **Crash**: "'Crash' means any physical impact between a vehicle and another road user (vehicle, pedestrian, cyclist, etc.) or property that results or allegedly results in any property damage, injury, or fatality. A subject vehicle is involved in a crash if it physically impacts another road user or if it contributes or is alleged to contribute (by steering, braking, acceleration, or other operational performance) to another vehicle's physical impact with another road user or property involved in that crash."
- **Engaged**: "'Engaged,' for the purpose of determining whether the ADS or Level 2 ADAS on the subject vehicle was 'engaged,' includes crashes in which an attempt was made to engage an ADAS or ADS to transfer partial or full control to an ADAS or ADS system, even if the attempt is rejected, aborted, or underway during the 30 seconds immediately prior to the commencement of the crash through the conclusion of the crash."
- **ADS**: "'Automated Driving System' means a Level 3, Level 4, or a Level 5 system ... regardless of whether it is limited to a specific operational design domain and regardless of the presence of a safety operator. For purposes of this General Order, a prototype of a system that is intended to function as an Automated Driving System in its mature form is an Automated Driving System."
- **Notice** (this is what starts every clock): "'Notice' is defined more broadly than in 49 CFR § 579.4 and means information you have received from any internal or external source and in any form (whether electronic, written, verbal, or otherwise) about an incident that occurred or is alleged to have occurred, including, but not limited to vehicle reports, test reports, crash reports, media reports, consumer or customer reports, claims, demands, and lawsuits. A manufacturer or operator has notice of a crash or a specified reporting criterion (i.e., fatality, a resulting hospital-treated injury, vehicle tow-away, air bag deployment, or the strike of a vulnerable road user) when it has notice of facts or alleged facts sufficient to meet the definition of a crash or a specified reporting criterion, regardless of whether the manufacturer has verified those facts. 'Notice' does not encompass any crash that you learned about solely from another entity's report pursuant to this General Order if you have no materially additional or different information to report. If you have any other source of notice regarding this crash, your duty to report the incident runs from the date the separate notice is received."
  - Product implication: a public/first-responder report received by the operator can itself be "notice" ("any internal or external source ... consumer or customer reports"), so the SGO clock can start at the moment a complaint arrives, even if unverified.
- **Operator**: "'Operator' means the entity operating a motor vehicle equipped with ADS on a publicly accessible road. An operator may also be a manufacturer."
- **Vulnerable Road User**: "'Vulnerable Road User' means and includes any person who is not an occupant of a motor vehicle with more than three wheels. This definition includes, but is not limited to, pedestrians, persons traveling in wheelchairs, bicyclists, motorcyclists, and riders or occupants of other transport vehicles that are not motor vehicles, such as all-terrain vehicles and tractors."

### 1.3 Triggers and deadlines (verbatim "REQUESTS", pp. 12-14) (VERIFIED)

**Request No. 1: 5-day report (ADS and Level 2 ADAS)**
> "1. For each incident that meets the criteria in subparts A, B, C, and D of this Request No. 1, submit an incident report not later than five calendar days after receipt of notice of such incident and an updated incident report of such incident when required pursuant to Request No. 3.
> A. A subject vehicle (whether equipped with ADS or Level 2 ADAS) is involved in a crash on a publicly accessible road in the United States (including any of its territories);
> B. The ADS or Level 2 ADAS on the subject vehicle was engaged at any time during the period from 30 seconds immediately prior to the commencement of the crash through the conclusion of the crash;
> C. Notice of the crash is received ten (10) calendar days or more after being first served with Standing General Order 2021-01; and
> D. The crash results in any of the following: i. Fatality; ii. Any individual being transported to a hospital for medical treatment; iii. Strike of a vulnerable road user; iv. Air bag deployment; or v. Vehicle tow-away, if the crash involved a subject vehicle equipped with an ADS.
> The fourth criterion (Request No. 1.D.) is met when (1) the crash results in a fatality or any person being transported to a hospital for medical treatment of an injury, regardless of whether the person killed or injured was an occupant of the subject vehicle; (2) a vulnerable road user is struck by any vehicle involved in the crash; or (3) when the crash results in a tow-away of or air bag deployment on any vehicle involved in the crash, regardless of whether the tow-away or air bag deployment involved the subject vehicle."

**Request No. 2: monthly report (ADS only, less severe crashes)**
> "2. For each incident that meets the following criteria and is not reportable under Request No. 1, submit an incident report by the fifteenth (15th) calendar day of the month following the calendar month in which notice of the incident was received:
> A. A subject vehicle equipped with ADS is involved in a crash on a publicly accessible road in the United States (including any of its territories);
> B. The ADS on the subject vehicle was engaged at any time during the period 30 seconds immediately prior to the commencement of the crash through the conclusion of the crash;
> C. Notice of the crash is received ten (10) calendar days or more after first being served with Standing General Order 2021-01; and
> D. The crash resulted in property damage with one of the following characteristics: i. The property damage is reasonably expected to exceed $1,000; or ii. The property damage is reasonably expected to not exceed $1,000, but the crash involved one or more of the following circumstances: 1. The subject vehicle was the only vehicle involved in the crash; or 2. The subject vehicle struck another vehicle or object."

  - Reading of 2.D (my interpretation, flag for legal review): an ADS crash with damage of $1,000 or less is **not** reportable if another vehicle struck the ADS vehicle (multi-vehicle, subject vehicle was struck, not the striker). Everything else with property damage is monthly-reportable.
  - Appendix A footnote 6: "These "Monthly" reports are reports submitted pursuant to Request No. 2, which are only required when a reportable crash occurs pursuant to that Request." (No more "nothing to report" monthly filings.)

**Request No. 3: updates to 5-day reports only**
> "3. For any incident previously reported under Request No. 1, submit an updated incident report by the fifteenth (15th) calendar day of the month following any calendar month in which you receive notice of any materially new or materially different information for any of the following fields in the incident report: VIN, engagement status, source, highest severity alleged, subject vehicle damage, subject vehicle pre-crash movement, air bags deployment status for any vehicle involved, data availability, and narrative."

  - Note: Request No. 3 only covers incidents "previously reported under Request No. 1". The order does not state an update duty for monthly (Request No. 2) reports. (My reading; the NHTSA web FAQ more loosely says "entities will only need to submit updated reports when they receive new information".)

**Weekend/holiday rule (Instruction 8)**
> "8. If the deadline for the submission of any report required by this General Order, other than those reports required within five calendar days under Request No. 1, falls on a weekend or Federal holiday, the deadline is extended to the next business day that is not a Federal holiday."
  - So the 5-day deadline is **calendar days with no weekend/holiday roll-forward**; the monthly (15th) and update (15th) deadlines roll to the next business day.

**Incomplete information (Instruction 2)**
> "If you do not possess the information necessary to complete fully a report required by this General Order by its due date, you must provide as much information as you have available at the time the report is due and subsequently update that information, as appropriate, consistent with the requirements of Request No. 3."

**One report per crash when several entities are responsible (Instruction 4)**
> "4. Each reporting entity is independently responsible for reporting incidents that involved their vehicles or equipment or ensuring that another appropriate reporting entity has reported the incident. When more than one reporting entity has responsibility for a vehicle or its equipment that is covered by this General Order, only one of the reporting entities needs to report the incident, unless they have notice of materially different information. If you are aware that you are filing a report involving the same crash of another existing report, NHTSA encourages reporting entities to list the Report ID for the other entry in the new report's narrative to help the agency correlate the two reports."

**Errors (Instruction 5)**
> "5. If a reporting entity submits an incident report (including an updated incident report) that it learns contains an error, the reporting entity should contact NHTSA at [email removed] as soon as possible to identify the issue. The reporting entity should also mention the correction in an updated incident report about the incident once the reporting entity determines a submission error exists."

**Questions do not stop the clock (Instruction 9)**
> "The deadlines for filing reports required by this General Order are not tolled or otherwise held in abeyance by the submission of a question."

**Penalties (Instruction 12)**
> "12. Failure to respond timely, fully, or truthfully to this General Order may result in a referral to the United States Department of Justice for a civil action to compel responses and may also subject you to civil penalties, currently up to $27,874 per violation per day, up to a maximum penalty of $139,356,994 for a related series of violations. See 49 U.S.C. § 30165(a)(3); 49 CFR § 578.6(a)(3)."
  (NHTSA's FAQ gives these amounts "as of December 30, 2024". The current eCFR text of 49 CFR 578.6(a)(3), read 2026-12-21, still says "$27,874 per violation per day" and "$139,356,994" for a related series: https://www.ecfr.gov/current/title-49/section-578.6 (VERIFIED; see section 5).)

### 1.4 The 1-day / 24-hour report: REMOVED (VERIFIED)

- The Third Amended SGO has only two report types: Appendix A, step 3: "The options for REPORT TYPE are 1) "5-Day," or 2) "Monthly."" There is no 1-day report and no 10-day update cycle.
- NHTSA FAQ ("What are some of the differences between the second and third amended versions of the General Order?"), verbatim bullets:
  > "Makes reports of the most severe types of crashes due within five days, and reports of less severe crashes due monthly;"
  > "Refines the scope of crashes that are reportable for ADS and ADAS, such as adding a property damage threshold for less severe crashes involving ADS;"
  > "Eliminates the requirement that multiple entities report the same crash, except in situations where entities have different information from one another;"
  > "Eliminates requirements that entities update reports at designated intervals, even if no new information exists. Instead, entities will only need to submit updated reports when they receive new information;"
  > "Only requires monthly reports if certain reportable crashes occurred during the prior month. Prior General Orders required entities to submit a report every month, even if they had nothing new to report; and"
  > "Streamlines some of the fields in the reporting form, while continuing to provide NHTSA with sufficient actionable information to investigate further, when appropriate."
- Old (pre-June 16, 2025) regime: see 1.7 below for the Second Amended SGO text (for historical data only).

### 1.5 How to file (Appendix A) (VERIFIED)

> "Each report required by this Standing General Order (General Order) must be provided to NHTSA in electronic format, via the NHTSA Incident Report – SGO 2021-01 Portal (the Portal)."
> "To submit a report to NHTSA under this General Order via the Portal, you must access the Portal at https://mcp.nhtsa.gov/acr/signin ... All data elements in the report form are required to be completed. Some data elements have restrictions based on entries made for other data elements."
> "9. To update a 5-Day report, select the report from the "Submitted Incident Reports" table and then select the "Create Updated Report" button ... An updated incident report must independently include all required information and must not attempt to incorporate information from prior reports by reference."
- Instruction 3: "Each updated incident report must independently provide all information required by the form set forth in Appendix C and must not refer to or attempt to incorporate by reference any information included in a previously submitted incident report."
- There is no public API for filing; it is a web portal form (manual entry). Product implication: the software can pre-fill a complete draft, but a human submits via the portal.

### 1.6 Confidential business information (Appendix B and Instruction 7) (VERIFIED)

> "These exceptions are limited to (1) the name, such as a trade name or other designator, of the automation version of the ADAS/ADS with which a vehicle is equipped; (2) whether the vehicle was within its operational design domain (ODD) at the time of the incident; and (3) the narrative."
> "7. You must email your confidentiality request to NHTSA's Office of the Chief Counsel at [email removed]. Your email must include in the subject line: the name of the reporting entity and the Report ID(s)."
- For the narrative, the filer must "manually insert brackets in the text of your response around the specific information you are claiming is confidential".

### 1.7 The old (pre-June 16, 2025) regime, for reading archived data only (VERIFIED)

Second Amended SGO, dated April 5, 2023 (signed Ann Carlson, Chief Counsel): https://www.nhtsa.gov/sites/nhtsa.gov/files/2023-04/Second-Amended-SGO-2021-01_2023-04-05_2.pdf
> "1. For each incident that meets the criteria in subparts A, B, C, and E of this Request No. 1, submit an Incident Report not later than one (1) calendar day after receipt of notice of such incident and an updated Incident Report on the tenth (10th) calendar day after receipt of notice of such incident; and for each incident that meets the criteria in subparts A, B, D, and E of this Request No. 1, submit an Incident Report not later than five (5) calendar days after receipt of notice of such incident:"
> "C. the crash results in a fatality or any individual being transported to a hospital for medical treatment, or involves a vulnerable road user;"
> "D. the crash results in a vehicle tow-away or an air bag deployment but does not result in a fatality or any individual being transported to a hospital for medical treatment and does not involve a vulnerable road user;"
> "4. In the absence of any new or updated Incident Reports due under Request No. 2 and Request No. 3, submit an Incident Report by the fifteenth (15th) calendar day of each month, confirming the lack of any reportable information under Request No. 2 and Request No. 3 during the previous calendar month ..."
So the **1-day report + 10-day update + mandatory "no incidents" monthly report existed only until June 15, 2025**. Under the old order, ADS monthly reports had no property-damage threshold and every entity on the list had to file something every month.

### 1.8 Report form / data elements (VERIFIED from NHTSA data dictionary)

Sources:
- Data dictionary: "Standing General Order (SGO) 2021-01 Data Dictionary", dated **December 15, 2026**, 33 pp.: https://static.nhtsa.gov/odi/ffdd/sgo-2021-01/SGO-2021-01_Data_Element_Definitions.pdf
- Static image of the form: https://www.nhtsa.gov/document/sgo-crash-reporting-adas-ads-sample-form (redirects to https://www.nhtsa.gov/sites/nhtsa.gov/files/2025-08/sgo-ADS-ADAS-Incident-Report-sample-form-3-2025.pdf, dated Aug 8, 2025). **UNVERIFIED (not read):** this PDF is a single scanned image with no text layer, and the NHTSA server returned "Access Denied" to a direct download, so I could not check whether the live portal form has fields not in the public CSV (for example the filer's contact details). The field list below is from the data dictionary, which describes the public CSV.
- OMB control number **2127-0754**, "Form 1612" (Federal Register, 91 FR 10682, March 4, 2026: https://www.govinfo.gov/content/pkg/FR-2026-03-04/html/2026-04240.htm).
- Appendix A: "All data elements in the report form are required to be completed."

Field groups (field numbers from the data dictionary). Fields marked (NHTSA) are created by NHTSA, not entered by the filer:
1. **General information**: Report ID (NHTSA), Report Version (NHTSA), Reporting Entity, **Report Type** (drop-down: "5-Day", "Monthly", "Update"), Report Month, Report Year, Report Submission Date (NHTSA).
2. **Basic incident information**: VIN (public file keeps first 11 characters only), VIN Decoded, Serial Number, Make, Model, Model Year (each with "Unknown" flag), Same Vehicle ID (NHTSA), **Driver / Operator Type** (Consumer; In-Vehicle (Commercial / Test); Remote (Commercial / Test); In-Vehicle and Remote (Commercial / Test); None; Other, see Narrative; Unknown), **Automation Feature Version** (+ CBI flag), **Automation System Engaged?** (ADAS / ADS / Unknown, see Narrative), **Engagement Status** (Verified Engaged / Alleged Engaged / Verified Not Engaged / Unknown, see Narrative), Operating Entity, **Source of notice** (multi-select: Complaint/Claim; Telematics; Law Enforcement; Field Report; Testing; Media; Other - See Narrative; Internal Process Review; NHTSA VOQ; Other Entity; State or Other Agency), **Incident Date** (public file shows month/year only), **Incident Time (24:00)**, Same Incident ID (NHTSA), **Latitude, Longitude** (if unknown or 0, an address/description box and ZIP box appear), Address, City, State, Zip Code.
3. **Surface conditions**: Roadway Type (Highway / Freeway; Street; Intersection; Parking Lot; Traffic Circle; Rural Road; Parking Garage; Unpaved Road; Unknown); Roadway description multi-select (Degraded Surface; Missing/Degraded Markings; No Unusual Conditions; Other; Traffic Incident; Unknown; Wet Surface Condition; Work Zone); Weather multi-select (Clear; Snow; Cloudy; Fog/Smoke/Haze; Rain; Severe Wind; Partly Cloudy; Structure-Indoor; Dust Storm; Severe Hurricane; Unknown).
4. **Crash scene**: **Crash With** (Passenger Car; SUV; Van; Pickup Truck; Motorcycle; Bus; Heavy Truck; **First Responder Vehicle**; Non-Motorist: Pedestrian; Non-Motorist: Cyclist; Non-Motorist: Scooter – Skateboard; Non-Motorist: Other; Pole / Tree; Other Fixed Object; Animal; Other, see Narrative; Unknown); **Highest Injury Severity Alleged** (Fatality; Serious With Hospitalization; Serious Without Hospitalization; Moderate With Hospitalization; Moderate Without Hospitalization; Minor With Hospitalization; Minor Without Hospitalization; No Injuries Reported; Property Damage, No Injury; Unknown); CP (crash partner) Pre-Crash Movement; CP Contact Area (multi-select: Rear Left, Left, Front Left, Rear, Top, Front, Rear Right, Right, Front Right, Bottom, Unknown); SV (subject vehicle) Pre-Crash Movement (Stopped; Proceeding Straight; ... Parked; Merging; Traveling Wrong Way; Other; Unknown); **Any Air Bags Deployed?** (subject vehicle / crash partner combinations); **Was Vehicle Towed?** (combinations); Were All Passengers Belted?; **SV Precrash Speed (MPH)**; SV Contact Area (multi-select).
5. **Incident data**: Data Availability multi-select (EDR; Police Rpt; Telematics; Complaints; Video; Other; No Data; Unknown); **Investigating Agency** (law-enforcement agency name); **Within ODD?** (Yes; No, see Narrative; Unknown, see Narrative; Exiting ODD) (+ CBI flag); **Narrative** ("The Reporting Entity's written narrative of the pre-crash, crash, and post-crash details, and other information.") (+ CBI flag).

Fields whose change triggers an update report (Request No. 3): "VIN, engagement status, source, highest severity alleged, subject vehicle damage, subject vehicle pre-crash movement, air bags deployment status for any vehicle involved, data availability, and narrative."

### 1.9 The public ADS CSV (VERIFIED)

- URL confirmed as the **ADS** file of the third-amendment data: NHTSA's page lists "[ADS Incident Report Data](https://static.nhtsa.gov/odi/ffdd/sgo-2021-01/SGO-2021-01_Incident_Reports_ADS.csv)", plus "Level 2 ADAS Incident Report Data" (..._ADAS.csv) and "Other Incident Report Data" (..._OTHER.csv), and says: "The below CSV files contain incident report data from June 16, 2025 to November 16, 2026."
- Pre-June 16, 2025 data (old schema) is in a separate archive: https://static.nhtsa.gov/odi/ffdd/sgo-2021-01/Archive-2021-2025/SGO-2021-01_Incident_Reports_ADS.csv
- Downloaded 2026-12-21 (HTTP Last-Modified: Tue, 15 Dec 2026 13:31:11 GMT): **116 columns, 2,008 rows**. Report Type counts: Monthly 981, 5-Day 967, Update 60. "Automation System Engaged?": ADS 2,007, ADAS 1. Top reporting entities: Waymo LLC 1,619; Avride Inc. 113; Zoox, Inc. 100; Tesla, Inc. 89; May Mobility 24; Motional 16; Aurora Operations, Inc. 9; Nuro 9; MOIA America LLC 6; Gatik AI Inc. 4; Beep, Inc. 4.
- Refresh cadence: NHTSA says "NHTSA plans to post updates to the CSV files monthly." The data dictionary change log shows monthly releases around the 15th (e.g. "12/15/2026 Data release of reports received through November 16, 2026."). City and State were added on 11/17/2025.
- Redactions: "The last 6 digits of the subject vehicle VIN have been withheld as PII, and dates are reported as month and year without the day."
- Multiple rows per crash: one row per report version; use "Same Incident ID" to group reports about one crash, and the latest "Report Version" per "Report ID".
- **Licence / terms**: no explicit licence file is attached to the CSV. What applies:
  - NHTSA Terms of Use (https://www.nhtsa.gov/about-nhtsa/terms-use): "Information presented on this web site is considered public information and may be distributed or copied." It also disclaims accuracy: "The NHTSA/DOT makes no claims, promises or guarantees about the accuracy, completeness, or adequacy of the contents of this web site ..."
  - 17 U.S.C. § 105(a) (https://www.law.cornell.edu/uscode/text/17/105): "Copyright protection under this title is not available for any work of the United States Government ..."
  - Caveat (my reading, not legal advice): the narrative text is written by the reporting companies, not by federal employees, so § 105 does not clearly cover it; but NHTSA publishes it as public information that "may be distributed or copied". Safe practice: attribute NHTSA as source, do not imply endorsement, and do not try to re-identify redacted people.

### 1.10 Other 2026 activity (VERIFIED)

- 91 FR 10682 (March 4, 2026), Docket NHTSA-2026-0529, Paperwork Reduction Act notice "request for extension of a currently approved information collection with modifications" for the SGO (OMB 2127-0754). It restates the third-amendment rules (it does not amend the order): "Crashes involving ADS or Level 2 ADAS equipped vehicles that meet specified criteria must be reported within five calendar days after the reporting entity receives notice of the crash, and other crashes involving ADS equipped vehicles must be reported on a monthly basis." It also says "Currently, there are 106 reporting entities named in the General Order." and that Request No. 2 covers crashes where "the property damage is reasonably expected to exceed $1,000, the subject vehicle was the only vehicle involved in the crash, or the subject vehicle struck another vehicle or object (as opposed to being struck)." Comments were due May 4, 2026. URL: https://www.govinfo.gov/content/pkg/FR-2026-03-04/html/2026-04240.htm
- A web search (2026-12-21) for a 2026 SGO amendment found no fourth amendment; NHTSA's page still lists 2021, 2021, 2023 and 2025 versions only.

### 1.11 Product rules derived from the SGO (my synthesis; check with counsel)

| Condition (ADS engaged within 30 s before crash through end of crash, on a publicly accessible US road) | Report | Deadline |
|---|---|---|
| Fatality, anyone transported to hospital for treatment, a vulnerable road user struck by any involved vehicle, any air bag deployment in any involved vehicle, or any involved vehicle towed away | 5-Day (Request 1) | Not later than 5 calendar days after **receipt of notice**; no weekend/holiday extension |
| Otherwise, property damage reasonably expected > $1,000, or ≤ $1,000 but single-vehicle crash or the ADS vehicle struck another vehicle/object | Monthly (Request 2) | 15th calendar day of the month after the month notice was received; rolls to next business day |
| Property damage ≤ $1,000 and the ADS vehicle was struck by another vehicle (multi-vehicle) | Not reportable under the SGO | n/a |
| New or materially different info on listed fields for a 5-Day report | Update (Request 3) | 15th of the month after the month the new info was received; rolls to next business day |
| Non-crash events (stalls, blocking, near-misses with no physical impact by any vehicle) | Not SGO-reportable | n/a (NHTSA may still investigate). Note: if the AV "contributes or is alleged to contribute" to another vehicle's impact, it is "involved in a crash" even without contact. |

## 2. California DMV autonomous vehicle regulations and AVIM 2026-001A

### 2.1 AVIM 2026-001A (VERIFIED, read in full)

Source: "Autonomous Vehicle Industry Memo AVIM 2026 – 001A AV Reporting Requirements", 6 pages, PDF metadata date Tue, 19 May 2026. URL: https://qr.dmv.ca.gov/portal/file/avim-2026-001-reporting-requirements-pdf/

Verbatim:
> "Effective : April 28, 2026. This memo supersedes AVIM 2026-001 and updates the requirements for naming of collision report files."
> "On April 28, 2026, new regulations introduce enhanced reporting requirements for manufacturers. Under these rules, manufacturers may submit detailed monthly and quarterly reports to the Department covering Braking Events, Vehicle Miles Traveled, Dynamic Driving Task Performance Relevant System Failures, and Vehicle Immobilizations. Additionally, collision reports must be submitted to the Department in alignment with the National Highway Traffic Safety Administration Standing General Order 2021-01 (June 2025). The type of permit determines both the report required and how often it must be submitted."
> "Submission Instructions Autonomous Vehicles manufacturers shall submit Data Reporting Templates on a monthly and quarterly basis to the Department using reporting templates located online. Collision reporting requirements begin immediately upon the regulations going into effect. Monthly reporting shall begin on August 26, 2026. The first quarterly report shall be submitted no later than September 30, 2026."
> "1) All AV Manufacturer Permit Holders will be provided with credentials along with directory information for submissions. 2) AV manufacturers may use any tool capable of submitting files. 3) Data reporting must be submitted within the timeframes pursuant to Articles 3.7 and 3.8. 4) All monthly and quarterly data reports must follow the reporting template structure and use .csv format."

**Drivered testing** (Article 3.7):
> "Collision Reports: A collision shall be reported to the Department as a 5-day, update, and monthly report using the Collision Reporting Template. Reference: CCR Title 13, Article 3.7, §227.54"
> "Braking Events: Manufacturers shall submit reports using the Braking Event Reporting Template. Reference: CCR Title 13, Article 3.7, §227.66"
> "Vehicle Miles Traveled: The report shall be submitted using the Vehicle Miles Traveled Reporting Template. Reference: CCR Title 13, Article 3.7, §227.60"
> "Dynamic Driving Task Performance Relevant System Failures: The report shall be submitted using the Dynamic Driving Task Performance Relevant System Failure Reporting Template. Reference: CCR Title 13, Article 3.7, §227.56"

| Report Type (drivered testing) | Frequency | Due Date | Naming Convention (verbatim) |
|---|---|---|---|
| Collisions | 5-day, Update, Monthly | "Various" | AVTXXX.CRA.MM.DD.YYYY, AVTXXX.CRB.MM.DD.YYYY, AVTXXX.CRC.MM.YYYY |
| Braking Events | Monthly | "30th of the following month" | AVTXXX.BER.MM.YYYY; "If reporting Driverless testing data in the same file, then use: AVTXXX.AVDTXXX.BER.MM.YYYY" |
| Vehicle Miles Traveled | Monthly | "1st business day after the 15th" | AVTXXX.VMT.MM.YYYY; "If reporting Driverless testing data in the same file, then use: AVTXXX_AVDTXXX.VMT.MM.YYYY" |
| DDT Performance Relevant System Failures | Monthly | "1st business day after the 15th" | AVTXXX.DDTF.MM.YYYY |

**Driverless testing** (Article 3.7):
> "Collision Reports: A collision shall be reported to the Department as a 5-day, update, and monthly report using the Collision Reporting Template. Reference: CCR Title 13, Article 3.7, §227.54"
> "Braking Events: Manufacturers shall submit reports using the Braking Event Reporting Template. o First Braking Events report is due 60 days after the issuance of the OL 315 or OL 315A permit. Reference: CCR Title 13, Article 3.7, §227.66"
> "Vehicle Miles Traveled ... Reference: CCR Title 13, Article 3.7, §227.60"
> "Vehicle Immobilizations: The report shall be submitted using the Vehicle Immobilization Reporting Template. Reference: CCR Title 13, Article 3.7, §227.58"

| Report Type (driverless testing) | Frequency | Due Date | Naming Convention (verbatim) |
|---|---|---|---|
| Collisions | 5-day, Update, Monthly | "Various" | AVDTXXX.CRA.MM.DD.YYYY, AVDTXXX.CRB.MM.DD.YYYY, AVDTXXX.CRC.MM.YYYY |
| Braking Events | Monthly | "30th of the following month" | AVDTXXX.BER.MM.YYYY; "If reporting Drivered testing data in the same file, then use: AVTXXX.AVDTXXX.BER.MM.YYYY" |
| Vehicle Miles Traveled | Monthly | "1st business day after the 15th" | AVDTXXX.VMT.MM.YYYY; "If reporting Drivered testing data in the same file, then use: AVTXXX.AVDTXXX.VMT.MM.YYYY" |
| Vehicle Immobilizations | Monthly | "1st business day after the 15th" | AVDTXXX.VIR.MM.YYYY |

**Deployment** (Article 3.8):
> "Collision Reports: A collision shall be reported to the Department as a 5-day, update, and monthly report using the Collision Reporting Template. Reference: CCR Title 13, Article 3.8, §228.34"
> "Vehicle Immobilizations: The first report is due for the first full calendar quarter following the regulations effective date. o Submit the report using the Vehicle Immobilization Reporting Template. o Manufacturer authorized to operate an SAE International's Level 4 or 5 autonomous vehicle on public roads in deployment, or a manufacturer providing an automated driving system service, after receipt of notice of a vehicle immobilization shall prepare and submit to the department a quarterly report summarizing occurrences. o Manufacturers that provide privately owned vehicles for non-commercial use shall report each instance of an immobilization but are not required to provide the date and time of the occurrence, the longitude and latitude, or vehicle identification number. Reference: CCR Title 13, Article 3.8, §228.36"
> "Dynamic Driving Task Performance Relevant System Failures: The first report is due for the first full calendar quarter following the regulations effective date. o The report shall be submitted using the Dynamic Driving Task Performance Relevant System Failure Reporting Template. o Manufacturers authorized to operate an SAE International's Level 3 autonomous vehicle on public roads in deployment, or a manufacturer providing an automated driving system service, after receipt of notice shall report each instance in which a fallback ready user took over performance of the dynamic driving task, or performed the dynamic driving task fallback, in response to a dynamic driving task performance relevant system failure. o Manufacturers that provide privately owned vehicles for non-commercial use shall report each instance of a dynamic driving task performance relevant system failure but are not required to provide the date and time of the occurrence, the longitude and latitude, or vehicle identification number. Reference: CCR Title 13, Article 3.8, §228.38"
> "Vehicle Miles Traveled: The report shall be submitted using the Vehicle Miles Traveled Reporting Template. o Manufacturer-operated and privately owned vehicles. Reference: CCR Title 13, Article 3.8, §228.40"

| Report Type (deployment) | Frequency | Due Date (verbatim) | Naming Convention (verbatim) |
|---|---|---|---|
| Collisions | 5-day, Update, Monthly | "Various" | AVDXXX.CRA.MM.DD.YYYY, AVDXXX.CRB.MM.DD.YYYY, AVDXXX.CRC.MM.YYYY |
| Vehicle Immobilizations | Quarterly | "Mar 31, Jun 30, Sep 30, Dec 31" | AVDXXX.VIR.QX.YYYY |
| DDT Performance Relevant System Failures | Quarterly | "Mar 31, Jun 30, Sep 30, Dec 31" | AVDXXX.DDTF.QX.YYYY |
| Vehicle Miles Traveled | Quarterly | "Mar 31, Jun 30, Sep 30, Dec 31" | AVDXXX.VMT.QX.YYYY |

**Notice of Autonomous Vehicle Noncompliance** (all permit types):
> "Effective July 1, 2026 a Notice of Autonomous Vehicle Noncompliance, form OL 325, may be issued by a peace officer that observes an alleged violation of the Vehicle Code, or an alleged violation of local traffic ordinance. o The report shall be submitted using the Notice of Autonomous Vehicle Noncompliance Reporting Template. o The manufacturer shall provide the notice and/or information related to the incident to the department within 72 hours of receipt. o A peace officer may indicate a need for priority review. If a priority review is marked on the form, the manufacturer shall submit the notice to the department within 24 hours of receipt. Reference: CCR Title 13, Article 3.7, §227.68, Article 3.8, §228.42"

| Report Type | Frequency | Due Date | Naming Convention (verbatim) |
|---|---|---|---|
| Notice of Autonomous Vehicle Noncompliance | "24 or 72 hours" | "Upon receipt" | Drivered: AVTXXX.AVNC.hhmm.MM.DD.YYYY; Driverless: AVDT.AVNC.hhmm.MM.DD.YYYY; Deployment: AVDXXX.AVNC.hhmm.MM.DD.YYYY |

> "Questions regarding the information contained in this memo may be directed to the Autonomous Vehicle Branch at AutonomousVehicles@dmv.ca.gov."

Notes on the memo (my reading):
- The memo does not say which of CRA / CRB / CRC is the 5-day, update or monthly file. They are listed in the same order as "5-day, Update, Monthly", so CRA = 5-day, CRB = update, CRC = monthly is the likely mapping (**inference, UNVERIFIED**; confirm with the DMV or the template instructions). The monthly name has no day (MM.YYYY), which fits CRC = monthly.
- "XXX" is presumably the permit number (AVT = drivered testing permit, AVDT = driverless testing permit, AVD = deployment permit) (**inference, UNVERIFIED**).
- Inconsistencies in the memo itself, quoted as written: the driverless-testing AVNC pattern is "AVDT.AVNC..." (no XXX), and the combined VMT file uses "_" in one place ("AVTXXX_AVDTXXX.VMT.MM.YYYY") and "." in another ("AVTXXX.AVDTXXX.VMT.MM.YYYY").
- The memo says "manufacturers may submit" monthly/quarterly reports in the Summary but "shall submit" in the instructions; the regulation text governs.
- The memo does not list the template columns. See 2.3 for what I could find on the templates.

### 2.2 The adopted regulations (VERIFIED, read from the adopted text)

Sources (all read 2026-12-21):
- DMV regulations page, "Current Regulations": https://www.dmv.ca.gov/portal/vehicle-industry-services/autonomous-vehicles/california-autonomous-vehicle-regulations/
  - Order to Adopt, Title 13, Division 1, Chapter 1, **Article 3.7 "Testing of Autonomous Vehicles"** (60 pp.): https://www.dmv.ca.gov/portal/file/order-to-adopt-article-3-7-regulations-pdf/
  - Order to Adopt, **Article 3.8 "Deployment of Autonomous Vehicles"** (38 pp.): https://www.dmv.ca.gov/portal/file/order-to-adopt-article-3-8-regulations-pdf/
  - Final Statement of Reasons (278 pp.): https://www.dmv.ca.gov/portal/file/final-statement-of-reasons-regulations-pdf/
- Rulemaking history (from the same page): proposed April 25, 2025 (45-day comment to June 9, 2025); first modified text Dec 3-18, 2025; second modified text Jan 21 - Feb 5, 2026.
- DMV press release, **April 28, 2026**, "New Autonomous Vehicle Regulations Strengthen Oversight and Enforcement, Authorize Trucks and Transit": https://www.dmv.ca.gov/portal/news-and-media/new-autonomous-vehicle-regulations-strengthen-oversight-and-enforcement-authorize-trucks-and-transit/
  > "New autonomous vehicle (AV) regulations were approved today covering both light-duty and heavy-duty vehicles."
  > "The new regulations have now been officially adopted. Certain provisions are in immediate effect, while others will be phased in over the coming months, pursuant to effective dates."
  > "Data Reporting: Modernizes AV data reporting requirements, focusing on new safety metrics including system failures, vehicle immobilizations and hard braking events. Expands collision reporting and requires data on vehicle miles traveled."
- **Effective date**: April 28, 2026 (AVIM 2026-001A: "Effective : April 28, 2026"; press release: approved "today", April 28, 2026). I did not read the Office of Administrative Law approval notice itself (UNVERIFIED: OAL file number and the formal effective-date clause).

#### Collisions: §227.54 (testing) and §228.34 (deployment)
§227.54 (verbatim):
> "A manufacturer operating under a Drivered Testing Permit, form OL 315 (Rev. 9/2024), or a Driverless Testing Permit, form OL 315A (Rev. 10/2023), which is hereby incorporated by reference, shall provide to the department the full National Highway Traffic Safety Administration Standing General Order 2021-01 (June 2025) crash report for crashes occurring within the State of California, including full content of the report, within the timeframes specified pursuant to the National Highway Traffic Safety Administration Standing General Order 2021-01 (June 2025), which is hereby incorporated by reference. If the Standing General Order 2021-01 is rescinded, then reporting requirements from the National Highway Traffic Safety Administration Standing General Order 2021-01 (June 2025) shall apply. The report shall be submitted using the electronic Collision Reporting Template (Rev. 2/2025), which is hereby incorporated by reference, provided by the department, which contains all the data reporting categories from the National Highway Traffic Safety Administration Standing General Order 2021-01 (June 2025). The manufacturer shall submit the report electronically in .csv format via the department's web page or portal."
> "(c) If no collision occurred during the reporting period, the manufacturer shall report such to the department."
§228.34 (deployment) is the same in substance, and applies to "A manufacturer authorized to operate an autonomous vehicle on public roads in deployment, or a manufacturer providing an automated driving system service", with the added words "or the equivalent if such a requirement is revised", and also has "(c) If no collision occurred during the reporting period, the manufacturer shall report such to the department."
Both also require 30 seconds of pre-collision sensor data, kept 3 years:
> "(b) The manufacturer shall certify that the autonomous vehicle has a separate mechanism ... to capture and store the autonomous technology sensor data for at least 30 seconds before a collision occurs ... The data shall be preserved for three years after the date of the collision."

So: **CA DMV collision deadlines = the NHTSA SGO deadlines** (5 calendar days / 15th of next month / updates by the 15th), for California crashes, submitted as a CSV in the SGO format. Two differences from NHTSA: (1) the DMV also wants a **"no collision" report** for an empty reporting period (§227.54(c), §228.34(c)); (2) the DMV rule keeps the June 2025 SGO rules even if NHTSA rescinds the SGO.

#### DDT performance relevant system failures: §227.56 (drivered testing), §228.38 (deployment)
Definition (§227.02(aa)): "'Dynamic driving task performance relevant system failure' is a malfunction in an automated driving system and/or other vehicle system that prevents the automated driving system from reliably performing its portion of the dynamic driving task on a sustained basis, including the complete dynamic driving task that it would otherwise perform. Dynamic driving task performance relevant system failures include, but are not limited to, situations in which the automated driving system's performance of the dynamic driving task is degraded or inhibited."
§227.56:
> "(a) Reporting required under this section shall become operative 120 days after the effective date of these regulations."
> "(b) ... a manufacturer shall report each instance in which an autonomous vehicle test driver took over performance of the dynamic driving task, or performed the dynamic driving task fallback, in response to a dynamic driving task performance relevant system failure. All dynamic driving task performance relevant system failures shall be reported, irrespective of the results of simulations that predict the likely outcomes of crashes or events. If no dynamic driving task performance relevant system failure occurred during the reporting period, the manufacturer shall report such to the department."
> "(c) Every manufacturer with an authorized Drivered Testing Permit ... shall prepare and submit to the department a monthly report ... Monthly reports shall be submitted by the first business day on or after the fifteenth day following the end of the month."
> "(d) The report shall include the following: (1) The date (YYYY-MM-DD) and time of the occurrence (in 24-hour format). (2) The longitude and latitude coordinates of the location with four decimal places of precision. (3) A description of the underlying causes using the following categories: type of software issue, type of hardware issue, actions of other road users, weather conditions, road surface or traffic conditions, construction, loss of communication, other emergencies, or collisions. The description should be written in plain language with enough detail that a non-technical person can understand the circumstances."
§228.38 (deployment): applies to "a manufacturer authorized to operate an SAE International's Level 3 autonomous vehicle on public roads in deployment, or a manufacturer providing an automated driving system service"; "Every manufacturer with an authorized Deployment Permit ... shall prepare and submit to the department a quarterly report ... Reports shall be provided on the following dates: March 31st; June 30th; September 30th; December 31st. The first report is due for the first full calendar quarter after the effective date of the regulations."

#### Vehicle immobilizations: §227.58 (driverless testing), §228.36 (deployment)
Definition (§227.02(zz)): "'Vehicle immobilization' means a stop on a public road in an active travel lane when the autonomous vehicle operating in a driverless configuration is not able to continue the dynamic driving task and must be retrieved or requires the vehicle to be driven by a human driver at the scene or a remote driver."
§227.58:
> "(a) Reporting required under this section shall become operative 120 days after the effective date of these regulations."
> "(b) Every manufacturer with an authorized Driverless Testing Permit ... shall prepare and submit to the department a monthly report summarizing occurrences of vehicle immobilizations. Monthly reports shall be submitted by the first business day on or after the fifteenth day of the following month. ... If no vehicle immobilization occurred during the reporting period, the manufacturer shall report such to the department."
> "(c) The report shall include the following: (1) The date (YYYY-MM-DD) and time (in 24-hour format) of the occurrence. (2) The longitude and latitude coordinates of the location with four decimal places of precision. (3) 17-character vehicle identification number. (4) The speed limit of the roadway (in meters per second) where the vehicle immobilization occurred. (5) Length of time (in minutes) the vehicle was stopped before it was driven by a human driver at the scene or a remote driver. (6) Types of efforts to move a vehicle before manual intervention: automated driving system, remote assistance, or other. (7) The actions taken to remove the vehicle from where it stopped in the travel lane: driven by the autonomous test vehicle driver; driven by the remote driver; moved by command issued by the remote assistant; driven by first responder; driven by manufacturer's designee dispatched to stop location; towed away; or other actions taken. (8) Whether the autonomous vehicle was blocking an active emergency vehicle or first responder station (e.g., police or fire). (9) Whether the autonomous vehicle is interfering with the scene of an active emergency. (10) Whether the autonomous vehicle was stopped on rail tracks. (11) Whether the immobilization involves multiple autonomous vehicles of the same manufacturer simultaneously experiencing an immobilization and blocking a travel lane within 50 meters of each other."
§228.36 (deployment, Level 4/5 or ADS service): "after receipt of notice of a vehicle immobilization shall prepare and submit to the department a quarterly report summarizing occurrences. Manufacturers that provide privately owned vehicles for non-commercial use shall report each instance of an immobilization, but are not required to provide the date and time of the occurrence, the longitude and latitude, or vehicle identification number. Reports shall be provided on the following dates: March 31st; June 30th; September 30th; December 31st. The first report is due for the first full calendar quarter after the effective date of the regulations. ... If no vehicle immobilization occurred during the reporting period, the manufacturer shall report such to the department." "(b) The report shall include the requirements described in Section 227.58 of Article 3.7."

#### Vehicle miles traveled: §227.60 (testing), §228.40 (deployment)
§227.60: "(a) Reporting required under this section shall become operative 120 days after the effective date of these regulations." "(b) Every manufacturer with an authorized Drivered Testing Permit ... and/or Driverless Testing Permit ... shall prepare and submit to the department a monthly report summarizing total number of vehicle miles traveled while testing on public roads. The report shall specify the total number of miles each autonomous vehicle operated in autonomous mode on public roads, disaggregated by individual permit- Drivered Testing and Driverless Testing. If no testing in autonomous mode occurred on public roads during the reporting period, the manufacturer shall report such to the department." "(c) Monthly reports shall be submitted by the first business day on or after the fifteenth day of the following month."
§228.40 (deployment): quarterly, "Reports shall be provided on the following dates: March 31st; June 30th; September 30th; December 31st. The first report is due for the first full calendar quarter after the effective date of the regulations."

#### Braking events: §227.66 (testing only)
> "(a) Reporting required under this section shall become operative 120 days after the effective date of these regulations."
> "(b) The manufacturer shall report to the department any automated driving system braking event that produces speed decrease of 3 m/s or more from braking at a deceleration rate that exceeds 5 m/s/s for at least 0.5 seconds during the operation of an autonomous vehicle in autonomous mode on a public road with a posted speed limit of 35 miles per hour or higher. ... The report shall include the following: (1) Date (YYYY-MM-DD) and time (in 24-hour format) of the braking event. (2) 17-character vehicle identification number of autonomous test vehicle. (3) Latitude and longitude coordinates, with four decimal places of precision, where braking event was initiated by the autonomous test vehicle. (4) The type of object(s) that the automated driving system perceived to trigger the braking action (e.g., another vehicle, vulnerable road user, object on the road, roadside object, or no recognized object). (5) The range, in meters, and the closing rate (i.e., speed difference), in meters per second, between the autonomous vehicle and the object at the time that triggered the braking event. (6) Magnitude of speed reduction produced by the braking event in m/s. (7) Highest braking rate, averaged over 0.5 second interval, during the braking event."
> "(c) The first report shall cover the period from 60 days after issuance of the Drivered Testing Permit ... or a Driverless Testing Permit ... (1) After the first report, subsequent monthly reports shall be submitted by the thirtieth day of the following month."
> "(d) If no applicable braking event occurred during the reporting period, the manufacturer shall report such to the department."
I found no braking-event report in Article 3.8 (deployment) (section list checked: §228.34-§228.42 are collisions, immobilizations, DDT failures, VMT, notice of noncompliance).

#### Notice of Autonomous Vehicle Noncompliance: §227.68 (testing), §228.42 (deployment)
> "(a) Commencing July 1, 2026, a Notice of Autonomous Vehicle Noncompliance, form OL 325 (Rev. 12/2024), which is hereby incorporated by reference, may be issued by a peace officer that observes an alleged violation of the Vehicle Code, or an alleged violation of local traffic ordinance adopted pursuant to the Vehicle Code."
> "(b) The manufacturer shall provide the notice and/or information related to the incident to the department within 72 hours of receipt. The form shall be submitted using the electronic Notice of Autonomous Vehicle Noncompliance Reporting Template (Rev. 12/2025) provided by the department ... The form shall be submitted electronically to the department via the department's web page or portal."
> "(c) If conducting a traffic stop, a peace officer shall state their name and department and follow provisions of the Vehicle Code section 2806.5. The peace officer shall place the notice in the area where the registration and insurance documents are held as described in the First Responder Interaction Plan. The peace officer may also give the notice to the manufacturer's designee arriving at the scene of the incident."
> "(d) If a Notice of Autonomous Vehicle Noncompliance ... is issued by a peace officer in circumstances other than a traffic stop, the peace officer shall provide a copy of the notice to the department and to the manufacturer at the address listed in the First Responder Interaction Plan, within 72 hours of the incident."
> "(e) A peace officer may indicate a need for priority review of the form if the officer observes that the autonomous vehicle exhibited driving behavior which reasonably led the officer to believe that the operation presented a clear or potential danger or risk of injury to others. If a priority review is marked on the form, the manufacturer shall submit the notice to the department within 24 hours of receipt."
> "(f) The peace officer shall identify on the Notice ... at minimum the following: (1) Confirmation that the autonomous technology was engaged. (2) The alleged violation of the Vehicle Code or violation of the local ordinance observed. (3) The date (YYYY-MM-DD) the alleged violation occurred. (4) The time the alleged violation occurred. (5) The location the alleged violation occurred. (6) The autonomous vehicle's license plate number."
§228.42 adds: "(h) Nothing in this section relieves any person from compliance with any other applicable reporting requirements pursuant to California statutes or regulations."

AVIM 2026-002 "Notice of Autonomous Vehicle Noncompliance Reporting Requirements", "Effective: July 1, 2026" (PDF created April 29, 2026; modified May 8, 2026): https://www.dmv.ca.gov/portal/file/avim-2026-002-notice-of-autonomous-vehicles-noncompliance-pdf/
> "A manufacturer shall provide the notice to the department, issued by a peace officer, within 72 hours of receipt of the notice."
> "Failure to submit a notice within 72 or 24 hours of receipt may result in restriction, suspension or revocation of an autonomous vehicles driverless testing or deployment permit."

#### Other DMV information duties relevant to incidents
- **Preliminary Information Notice** (§227.70; §228.44 in Article 3.8): no fixed deadline, "a good faith effort to respond to the request within a reasonable time"; the DMV may require a shorter timeframe where "an imminent hazard may exist", e.g. "collisions involving a fatality or serious injury". Triggers include "(4) Receipt of a Notice of Autonomous Vehicle Noncompliance, form OL 325" and "(6) A credible report to the department about an incident by local, state, or federal agencies or the public, and or on publicly accessible platforms." (So public complaints can trigger a DMV information request.)
- Public channel: the DMV runs an "AV Incident Form" for the public (https://www.dmv.ca.gov/portal/vehicle-industry-services/autonomous-vehicles/autonomous-vehicles-incident-reporting/), and points to NHTSA's Automated Vehicle Complaint Form.

### 2.3 Templates and their columns (VERIFIED, from DMV PDFs)

All on the "Autonomous Vehicles Program Permit Resources" page, section "Data Reporting Templates and Resources": https://www.dmv.ca.gov/portal/vehicle-industry-services/autonomous-vehicles/autonomous-vehicles-program-permit-resources/ . Each template is a PDF showing the column headers plus a "DICTIONARY" page. Submission is ".csv format". (Template revision labels say "Revision 12/2025 Regs"; the regulation text cites Rev. 2/2025 for some deployment templates and Rev. 12/2025 for testing ones.)

**Collision Reporting Template** ("Collision Reporting Template (Revision 12/2025 Regs)", 16 pp.): https://www.dmv.ca.gov/portal/file/collision-reporting-template-pdf/
- Its 116 column headers are **identical, in the same order,** to the header row of NHTSA's public ADS CSV (I checked this by script on 2026-12-21: exact string match). They start "Report ID, Report Version, Reporting Entity, Report Type, Report Month, Report Year, Report Submission Date, VIN, ..." and end "... Within ODD?, Within ODD? - CBI, Narrative, Narrative - CBI?".
- Its dictionary page says only: "Please see the National Highway Traffic Safety Administration. (2021). Standing General Order 2021-01: Data element definitions. U.S. Department of Transportation. https://static.nhtsa.gov/odi/ffdd/sgo-2021-01/SGO-2021-01_Data_Element_Definitions.pdf."
- Product implication: one SGO record can be written to the NHTSA portal and, for California crashes, exported as the DMV CSV row with no field mapping. (Open question, UNVERIFIED: whether the DMV expects the full VIN and full date rather than the redacted public forms; §227.54 says "full content of the report", which suggests unredacted values.)

**Vehicle Immobilization Reporting Template** ("VEHICLE IMMOBILIZATIONS REPORTING TEMPLATE (Revision 12/2025 Regs)"): https://www.dmv.ca.gov/portal/file/vehicle-immobilization-reporting-template-pdf/
- Header cells: "ENTER SUBMISSION DATE HERE", "ENTER REPORTING DATE RANGE COVERED IN REPORT HERE".
- Columns (verbatim, in order): "DATE", "TIME", "VIN", "LATITUDE", "LONGITUDE", "SPEED LIMIT OF THE ROADWAY", "LENGTH OF IMMOBILIZATION", "TYPES OF EFFORTS TO MOVE A VEHICLE BEFORE MANUAL INTERVENTION", "ACTIONS TAKEN TO REMOVE THE VEHICLE", "BLOCKING EMERGENCY VEHICLES/RESPONDER STATION = 1, STOPPED ON RAIL TRACKS = 2, INTERFER WITH ACTIVE EMERCENY = 3, MULTIPLE VEHICLES INVOLVED = 4, OTHER = 5 (Enter all that apply)", "NARRITIVE" [sic].
- Dictionary (verbatim extracts): "DATE The date when the immobilization occurred (YYYY-MM-DD)"; "TIME The time the immobilization occurred in 24-hour format (e.g. 24:00)"; "LATITUDE Latitude of the immobilization location with 4 decimal places of precision."; "LONGITUDE Longitude of the immobilization location in decimal degrees with 4 decimal places of precision.There is no minus sign. The longitude is understood to be west of meridian."; "SPEED LIMIT OF THE ROADWAY ... (In meters per second)"; "LENGTH OF IMMOBILIZATION Length of time (in minutes) the vehicle was stopped before it was driven by a human driver at the scene or a remote driver."; "Enter OTHER if codes 1 to 4 do not apply. If OTHER, please provide a brief description in Column K ('Narrative')."
- Note: no permit-type column in this template (immobilizations are reported only by driverless-testing and deployment holders).

**Braking Event Reporting Template** ("BRAKING EVENT REPORTING TEMPLATE (Revision 12/2025 Regs)"): https://www.dmv.ca.gov/portal/file/braking-events-reporting-template-pdf/
- Columns: "PERMIT TYPE", "DATE", "TIME", "VIN", "LATITUDE", "LONGITUDE", "OBJECT TYPE", "RANGE", "CLOSING RATE", "MAGNITUDE", "HIGHEST BRAKING RATE"; header cells "SUBMISSION DATE HERE YYYY-MM-DD", "ENTER REPORT DATE RANGE HERE YYYY-MM-DD - YYY-MM-DD".
- "PERMIT TYPE Whether the braking event occurred under a Drivered (AVT###) or Driverless permit (AVDT###)."

**DDT Performance Relevant System Failure Reporting Template** ("(Revisions 12/2025 Regs)"): https://www.dmv.ca.gov/portal/file/dynamic-driving-task-performance-relevant-system-failure-reporting-template-pdf/
- Columns: "PERMIT TYPE", "DATE", "TIME", "LATITUDE", "LONGITUDE", "A DESCRIPTION OF THE UNDERLYING CAUSES USING THE FOLLOWING CATEGORIES" with codes "Software issue = 1, Hardware issue = 2, Actions of other road users = 3, Weather conditions = 4, Road surface or traffic conditions = 5, Construction = 6, Loss of communication = 7, Other emergencies = 8, Collisions = 9" ("Enter all underlying causes that apply").
- "PERMIT TYPE Drivered AVT### or L3 Deployment AVD###".

**Vehicle Miles Traveled Reporting Template**: https://www.dmv.ca.gov/portal/file/vehicles-miles-traveled-reporting-template-pdf/
- Columns: "PERMIT TYPE", "VIN NUMBER", "ENTER MONTH RANGE HERE (e.g, YYYY-MM-DD - YYYY-MM-DD)", "MILEAGE". "PERMIT TYPE Enter permit type AVT###, AVDT###, AVD###." "For testing reports enter the month being reported and the miles for each VIN. For deployment reports enter the quarterly range being reported and the miles for each VIN."

**Notice of Autonomous Vehicle Noncompliance Reporting Template** ("(Revision 12/2025 Regs)"): https://www.dmv.ca.gov/portal/file/notice-of-autonomous-vehicle-noncompliance-pdf/
- Header cell: "ENTER SUBMISSION DATE TO THE DMV HERE". Columns (verbatim): "SECTION 1 - DATE OF INCIDENT", "SECTION 1 - TIME OF INCIDENT", "SECTION 1 - LOCATION OF INCIDENT (GPS coordinates with four places after the decimal)", "SECTION 2 - YEAR", "SECTION 2 - MAKE", "SECTION 2 - MODEL", "SECTION 2 - VEHICLE PLATE", "SECTION 2 - VIN", "SECTION 2 - AV MANUFACTURER", "SECTION 3 - NOT PRESENT IN VEHICLE (Yes/No)", "SECTION 3 - NAME (FIRST, MIDDLE, LAST)", "SECTION 3 - DRIVER LICENSE NUMBER", "SECTION 3 - STATE", "SECTION 3 - BIRTHDATE", "SECTION 4 - NO INTERACTION (Yes/No)", "SECTION 4 - NAME", "SECTION 4 - COMPANY", "SECTION 5 - NO HUMAN DRIVER (Yes/No)", "SECTION 5 - PARKED (Yes/No)", "SECTION 5 - TOWED AWAY (Yes/No)", "SECTION 5 - DRIVEN AWAY BY (Yes/No)", "SECTION 5 - NAME", "SECTION 5 - OTHER (Yes/No)", "SECTION 5 - DESCRIBE", "SECTION 6 - DISCRIPTION [sic] OF OBSERVED DRIVING BEHAVIOR", "SECTION 6 - OBSERVED DRIVING BEHAVIOR - NOTICE OF PRIORITY NONCOMPLIANCE (Yes/No)", "SECTION 7 - ISSUING AGENCY", "SECTION 7 - TELEPHONE NUMBER", "SECTION 7 - STREET ADDRESS", "SECTION 7 - CITY", "SECTION 7 - STATE", "SECTION 7 - ZIP CODE", "SECTION 7 - OFFICER NAME", "SECTION 7 - BADGE OR ID NUMBER", "SECTION 7 - OFFICER SIGNATURE (Yes/No)", "SECTION 7 - DATE", "SECTION 7 - COPY LEFT WITH VEHICLE (Yes/No)", "SECTION 7 - EXPLANATION IF COPY NOT LEFT WITH VEHICLE".
- Dictionary: "Populate fields in this template with data provided in the Notice of Vehicle Noncompliance OL 325 form."
- UNVERIFIED: I did not read form OL 325 itself.

### 2.4 Deadline table for California DMV (VERIFIED unless marked)

| Report | Who | Trigger | Deadline (regulation text) | Template / file name (AVIM 2026-001A) |
|---|---|---|---|---|
| Collision, 5-day | Testing (OL 315/315A) and deployment holders | California crash meeting SGO Request 1 | Same as SGO: 5 calendar days after notice | Collision Reporting Template (.csv); AV[T/DT/D]XXX.CRA.MM.DD.YYYY (CRA = 5-day is inferred, UNVERIFIED) |
| Collision, monthly | same | California crash meeting SGO Request 2 | Same as SGO: 15th of following month | ...CRC.MM.YYYY (inferred mapping) |
| Collision, update | same | New info per SGO Request 3 | Same as SGO: 15th of following month | ...CRB.MM.DD.YYYY (inferred mapping) |
| "No collision" report | same | No collision in the reporting period | Not stated in the regulation (UNVERIFIED cadence; presumably monthly) | not stated |
| DDT failure | Drivered testing | Each takeover / fallback due to a DDT-relevant failure | Monthly, "first business day on or after the fifteenth day following the end of the month"; operative 120 days after April 28, 2026 = **Aug 26, 2026** | AVTXXX.DDTF.MM.YYYY |
| DDT failure | Deployment (L3) or ADS service | same | Quarterly on Mar 31, Jun 30, Sep 30, Dec 31 | AVDXXX.DDTF.QX.YYYY |
| Vehicle immobilization | Driverless testing | Stop in active travel lane, needs retrieval or a human/remote driver | Monthly, "first business day on or after the fifteenth day of the following month"; operative Aug 26, 2026 | AVDTXXX.VIR.MM.YYYY |
| Vehicle immobilization | Deployment (L4/5) or ADS service | same | Quarterly on Mar 31, Jun 30, Sep 30, Dec 31 | AVDXXX.VIR.QX.YYYY |
| VMT | Testing | Every month (or "no testing") | Monthly, first business day on or after the 15th of the following month; operative Aug 26, 2026 | AVTXXX.VMT.MM.YYYY / AVDTXXX.VMT.MM.YYYY |
| VMT | Deployment | Every quarter | Quarterly on Mar 31, Jun 30, Sep 30, Dec 31 | AVDXXX.VMT.QX.YYYY |
| Braking events | Testing | Decel > 5 m/s² for ≥ 0.5 s causing ≥ 3 m/s speed drop, on roads posted ≥ 35 mph | Monthly, "by the thirtieth day of the following month"; first report covers period from 60 days after permit issuance | AVTXXX.BER.MM.YYYY / AVDTXXX.BER.MM.YYYY |
| Notice of AV Noncompliance (OL 325) | All permit holders | Peace officer issues notice (from July 1, 2026) | **72 hours** of receipt; **24 hours** if "priority review" marked | AVTXXX / AVDT / AVDXXX .AVNC.hhmm.MM.DD.YYYY |

**Ambiguity to resolve with the DMV (flag in product):** for the quarterly deployment reports, the regulation gives fixed dates ("Reports shall be provided on the following dates: March 31st; June 30th; September 30th; December 31st") and says "The first report is due for the first full calendar quarter after the effective date". The Final Statement of Reasons says reports are due "at the end of each quarter, specifically on March 31, June 30, September 30, and December 31" with "the first report due after the first full calendar quarter following the effective date", while AVIM 2026-001A says "The first quarterly report shall be submitted no later than September 30, 2026." The texts do not say which quarter's data a given due date covers (same quarter or prior quarter). Do not hard-code the coverage period without DMV confirmation.

The memo's "Monthly reporting shall begin on August 26, 2026" matches 120 days after April 28, 2026 (my arithmetic).

### 2.5 First-responder obligations in the DMV regulations (VERIFIED)
(Also implements AB 1777; see section 3.)

Driverless testing, §227.42 (Article 3.7), certification required in applications:
> "(3) Commencing July 1, 2026, for autonomous vehicles with a gross vehicle weight rating of less than 10,001 pounds, a manufacturer submitting an Original Driverless Testing Permit Application ... shall certify:
> (A) That there is a dedicated emergency response telephone line available for emergency response officials during all hours when the autonomous vehicle is on a public road and is available at no cost to public agencies.
> (B) That the dedicated emergency response telephone line is equipped and staffed to ensure calls are picked up within 30 seconds by remote operations support personnel who have situational awareness of the autonomous vehicle.
> (C) That there is a two-way voice communication device that enables emergency response officials that are near the vehicle to communicate effectively with remote operations support personnel that have situational awareness.
> (D) That an emergency response official is able to reach remote operations support personnel within 30 seconds after making a request through the two-way voice communication device.
> (E) That there is remote operations support personnel with the ability to immobilize the autonomous vehicle, allow an emergency response official to move the vehicle, or cause the autonomous vehicle to move as directed by an emergency response official.
> (F) A manufacturer whose autonomous vehicle is operating under a Drivered Testing Permit ... or Driverless Testing Permit ... must issue direction to its fleet to leave or avoid the identified area within two minutes of receiving an emergency geofencing message from an emergency response official. The avoidance area shall remain in place for the initial duration provided by the emergency response official or for an extended duration, when specified by the emergency response official.
> (G) Within 30 business days of receiving a notice that an emergency response official wishes to begin issuing emergency geofencing messages, a manufacturer shall provide the emergency response official with all information necessary for the emergency response official to begin issuing and for the manufacturer to receive and respond to emergency geofencing messages."
Deployment, §228.08 (Article 3.8) item (10): "Commencing July 1, 2026, for autonomous vehicles capable of operating at SAE International's J3016 Level 4 or 5 with a gross vehicle weight rating less than 10,001 pounds, the manufacturer shall certify: (A) That there is a dedicated emergency response telephone line available for emergency response officials during all hours when the autonomous vehicle is on a public road and is staffed to ensure calls are picked up within 30 seconds by remote operations support personnel who have situational awareness of the autonomous vehicle. ... (E) A manufacturer whose autonomous vehicle operating under a Deployment Permit ... must issue direction to its fleet to leave or avoid an identified area within two minutes of receiving an emergency geofencing message from an emergency response official. ... (F) Within 30 business days of receiving a notice that an emergency response official wishes to begin issuing emergency geofencing messages, a manufacturer shall provide the emergency response official with all information necessary ..."
Definitions (§227.02): "(cc) 'Emergency geofencing message' is a message using commonly available communication methods to identify a location using a street address, intersection, coordinates, or any other reasonable and customary way of identifying a location, that directs an autonomous vehicle to leave or avoid an area because of an emergency." "(dd) 'Emergency response official' includes, but is not limited to, emergency dispatchers, first responders, and peace officers ..." "(j) 'Avoidance area' is a defined location identified by emergency response officials through an emergency geofencing message, from which a manufacturer must issue direction to its fleet of autonomous vehicles to leave or avoid for the initial duration provided by the emergency response official or for an extended duration, when specified by the emergency response official."
First Responder Interaction Plan (§227.42(i)): must include, among other items, "(C) A telephone number dedicated for emergency response officials to directly contact and communicate with a remote operations support personnel who has situational awareness of the vehicle and is available at all times that the vehicle is in operation ..." and "(D) The manufacturer's address." "(3) The First Responder Interaction Plan shall be reviewed at least annually and updated based on incidents involving interactions with first responders, including, but not limited to, traffic stops and emergency response scenes that occur on public roads, as changes are needed." "(4) Within 10 business days of the approval of the application, the manufacturer shall submit the First Responder Interaction Plan to the California Highway Patrol by E-mail to, [email removed]." Heavy-duty plan also needs the 30-second line (§227.42(i)(2)(E)).
Note the wording: the 2-minute rule is to "issue direction to its fleet" within two minutes, not that every vehicle must have physically left within two minutes. (The DMV press release paraphrases it as "requires AV manufacturers to direct their fleets to leave the identified areas within two minutes of receiving such messages".)

### 2.6 What happened to the old DMV collision form (OL 316) (VERIFIED)

Final Statement of Reasons (https://www.dmv.ca.gov/portal/file/final-statement-of-reasons-regulations-pdf/), on §228.34 and the testing collision rule:
> "Section 228.34 was amended to specify that only crashes occurring within the State of California are reportable and reference the current revision date (June 2025) of NHTSA's Standing General Order. In the event that the National Highway Traffic Safety Administration (NHTSA) Standing General Order (SGO) is rescinded, the department will continue to apply the existing NHTSA SGO (June 2025) reporting requirements to ensure consistency with established processes."
> "Manufacturers indicated that they should not be required to submit out-of-state crash reports, which they stated would be overly burdensome, resource intensive, and does not provide any safety relevance."
> "Subdivision (a) was proposed to align with NHTSA's Standing General Order collision reporting requirements and allow manufacturers to electronically submit a Report of Traffic Collision Involving an Autonomous Vehicle, form OL 316 through the department's web page or portal. Stakeholders provided comments demonstrating support for nonduplicative collision reporting requirements. The department ultimately removed the provisions of subdivision (a) as crash reporting requirements from the National Highway Traffic Safety Administration Standing General Order (June 2025) shall now apply in California if the Standing General Order 2021-01 is rescinded."
Reading (mine): the adopted text no longer mentions form OL 316 (I searched both adopted articles for "OL 316": no hits). So since April 28, 2026, a California AV collision goes to the DMV as the SGO record in the DMV's CSV template, on the SGO clock. The old "within 10 days on OL 316" rule should not be used for new incidents. Whether a crash that is **not** SGO-reportable (for example, an ADS vehicle struck by another vehicle with ≤ $1,000 damage) must still go to the DMV is not stated; the text ties the duty to "the full ... crash report", so it appears to follow SGO scope (my inference; confirm with the DMV).

## 3. California AB 1777 (2024, Ting)

### 3.1 The statute (VERIFIED)

Source: AB-1777 Autonomous vehicles (2023-2024), chaptered text, "Assembly Bill No. 1777 CHAPTER 682", "[ Approved by Governor September 27, 2024. Filed with Secretary of State September 27, 2024. ]", "Date Published: 09/30/2024": https://leginfo.legislature.ca.gov/faces/billTextClient.xhtml?bill_id=202320240AB1777
- It amends Vehicle Code §38750 and adds §§38751, 38752 and 38753.
- Current code text: leginfo's code-section pages were behind a Cloudflare challenge for my tools, so I checked the current text on a mirror, california.public.law, which shows §38751 and §38752 identical to the chaptered text, "updated Jan. 1, 2025; accessed Dec. 14, 2026" (https://california.public.law/codes/vehicle_code_section_38751 , https://california.public.law/codes/vehicle_code_section_38752). So **no amendment found through mid-December 2026** (secondary-source check; the official code page itself was not readable: UNVERIFIED on leginfo).

**Vehicle Code §38751 (dedicated line, two-way voice, geofencing)**, verbatim:
> "(a) For purposes of this section, the following definitions apply:
> (1) 'Emergency geofencing message' means a message delivered using commonly available communication methods to identify a location using a street address, intersection, coordinates, or any other reasonable and customary way of identifying a location, that directs an autonomous vehicle to leave or avoid an area because of an emergency.
> (2) 'Emergency response official' includes, but is not limited to, emergency dispatchers, peace officers as defined in Chapter 4.5 (commencing with Section 830) of Title 3 of Part 2 of the Penal Code, and first responders.
> (3) 'Emergency' means a sudden, unexpected occurrence demanding immediate action to prevent or mitigate loss or damage to life, health, property, or essential public services.
> (b) A manufacturer shall comply with all of the following requirements:
> (1)(A) A manufacturer operating an autonomous vehicle under a testing permit or deployment permit issued by the department shall maintain a dedicated emergency response telephone line that is available for emergency response officials during all hours when an autonomous vehicle is on a public road. The telephone line shall be available at no cost to public agencies.
> (B) The manufacturer shall continuously monitor the status of each autonomous vehicle on a public road and shall equip and staff the telephone line to ensure that calls are picked up within 30 seconds by a remote human operator who has situational awareness of all autonomous vehicles on public roads.
> (C) The remote human operator shall have the ability to immobilize the autonomous vehicle, allow an emergency response official to move the autonomous vehicle, or cause the autonomous vehicle to move as directed by an emergency response official.
> (2)(A) A manufacturer operating an autonomous vehicle under a testing permit or deployment permit issued by the department shall equip each autonomous vehicle with a two-way voice communication device that enables emergency response officials that are near the vehicle to communicate effectively with a remote human operator who has situational awareness about the autonomous vehicle. The manufacturer shall ensure that an emergency response official is able to reach a remote human operator within 30 seconds after making a request through the device. ...
> (c) The department shall not renew, reinstate, or approve an expansion of the operational design domain of a permit unless the manufacturer certifies that it is in full compliance with the requirements under subdivision (b).
> (d)(1) An emergency response official may issue an emergency geofencing message to a manufacturer.
> (2) Within two minutes of receiving an emergency geofencing message, a manufacturer shall issue direction to its fleet to leave or avoid the area identified.
> (3) Within 30 business days of receiving a notice that an emergency response official wishes to begin issuing emergency geofencing messages, a manufacturer shall provide the emergency response official with all information necessary for the emergency response official to begin issuing and for the manufacturer to receive and respond to emergency geofencing messages.
> (4) An emergency geofencing message shall include the initial duration for the defined avoidance area based on a reasonable assessment of the emergency. Where necessary, an emergency response official may extend the duration for the avoidance area.
> (e) This section shall only apply to manufacturers of autonomous vehicles that operate without a human operator physically present in the vehicle.
> (f) Paragraphs (2) and (3) of subdivision (b) and subdivision (c) shall not apply to a commercial motor vehicle with a gross vehicle weight rating or gross vehicle weight of at least 10,001 pounds, whichever is greater. This subdivision does not apply to a passenger transportation vehicle as defined in Section 464. ...
> (g) This section shall become operative on July 1, 2026."

**Vehicle Code §38752 (notice of autonomous vehicle noncompliance)**, verbatim:
> "(a) A 'notice of autonomous vehicle noncompliance' means a notice issued by a peace officer, as defined in Chapter 4.5 (commencing with Section 830) of Title 3 of Part 2 of the Penal Code, that identifies, at minimum, an alleged violation of this code or an alleged violation of a local traffic ordinance adopted pursuant to this code by an autonomous vehicle while the autonomous technology is engaged, the date, time, and location of the alleged violation, and the license plate number of the vehicle.
> (b) A peace officer, as defined in Chapter 4.5 (commencing with Section 830) of Title 3 of Part 2 of the Penal Code, may issue a notice of autonomous vehicle noncompliance upon observing an alleged violation of this code or an alleged violation of a local traffic ordinance adopted pursuant to this code.
> (c) A manufacturer of an autonomous vehicle shall provide any issued notice of autonomous vehicle noncompliance to the department within 72 hours of issuance, or within a timeframe otherwise determined by the department. The department shall make available a means by which the manufacturer can provide the notice.
> (d) The issuance of a notice of autonomous vehicle noncompliance shall not create a presumption that the autonomous vehicle is unsafe and shall not limit the manufacturer's ability to contest the nature or occurrence of an alleged violation identified in the notice.
> (e) This section shall not become operative until the department issues regulations addressing notices of autonomous vehicle noncompliance, as required by Section 38750."
- §38750(d)(1) (as amended by AB 1777): "The department shall adopt regulations setting forth requirements for ... processes related to notices of autonomous vehicle noncompliance pursuant to Section 38752."

### 3.2 How the DMV implemented AB 1777 (VERIFIED; full quotes in section 2.2 and 2.5)

| AB 1777 duty | Statute | DMV regulation (adopted April 28, 2026) | Operative |
|---|---|---|---|
| Dedicated emergency response phone line, picked up within 30 s by a remote human with situational awareness, 24/7 while AVs on road, free to public agencies | §38751(b)(1) | Certification in driverless testing (§227.42) and deployment (§228.08(10)) applications; number must appear in First Responder Interaction Plan | **July 1, 2026** (§38751(g); regs "Commencing July 1, 2026") |
| Two-way voice device in each AV; official reaches remote operator within 30 s | §38751(b)(2) | Same certifications | July 1, 2026 |
| Emergency geofencing: issue direction to fleet to leave/avoid area | §38751(d)(2): "Within two minutes of receiving" | §227.42 / §228.08: "within two minutes of receiving an emergency geofencing message"; avoidance area lasts the initial duration or an extended duration set by the official | July 1, 2026 |
| Onboarding an agency for geofencing messages | §38751(d)(3): within 30 business days of the agency's notice | Same, in §227.42 / §228.08 | July 1, 2026 |
| Notice of AV noncompliance (form OL 325) to DMV | §38752(c): "within 72 hours of issuance, or within a timeframe otherwise determined by the department" | §227.68 / §228.42: "within 72 hours of receipt"; "within 24 hours of receipt" if the officer marked priority review | "Commencing July 1, 2026" (regs); AVIM 2026-002 "Effective: July 1, 2026" |

Notes:
- Light-duty scope in the regs: the DMV certifications apply "for autonomous vehicles with a gross vehicle weight rating of less than 10,001 pounds" (testing) and Level 4/5 vehicles "with a gross vehicle weight rating less than 10,001 pounds" (deployment); heavy-duty AVs have their own 30-second line requirement in the heavy-duty First Responder Interaction Plan (§227.42(i)(2)(E)).
- **Who receives the notice of AV noncompliance**: the manufacturer. Regulation §227.68(c)/(d) and §228.42(c)/(d): at a traffic stop the officer "shall place the notice in the area where the registration and insurance documents are held as described in the First Responder Interaction Plan" or "may also give the notice to the manufacturer's designee arriving at the scene"; otherwise the officer "shall provide a copy of the notice to the department and to the manufacturer at the address listed in the First Responder Interaction Plan, within 72 hours of the incident."
- **Clock start differs**: the statute counts 72 hours from "issuance"; the regulation (the DMV's "timeframe otherwise determined") counts 72 hours, or 24 hours with priority review, from "receipt". Conservative product logic: start the clock at the earliest known of issuance time and receipt time, and show both.
- **Consequence** (AVIM 2026-002): "Failure to submit a notice within 72 or 24 hours of receipt may result in restriction, suspension or revocation of an autonomous vehicles driverless testing or deployment permit."
- The geofencing duty is to "issue direction to its fleet" within 2 minutes. Neither the statute nor the regulation sets a deadline for vehicles to physically clear the area. The DMV press release paraphrases it as fleets must "leave the identified areas within two minutes", which reads more strictly than the regulation text; the regulation text controls.
- The 30-second pickup is a staffing/certification standard, not a report. Neither the statute nor the regulation (as I read them) requires the manufacturer to file per-call logs with the DMV. The DMV can enforce through permit renewal certifications (§38751(c)) and its restriction/suspension powers. A product could still log time-to-answer as compliance evidence.

## 4. CPUC AV passenger service reporting

Status: complete (2026-12-21). VERIFIED = quoted from the primary source at the URL given, read on 2026-12-21.

### 4.1 Programs and decisions

Source: CPUC "Autonomous Vehicle Passenger Service Programs" page,
https://www.cpuc.ca.gov/regulatory-services/licensing/transportation-licensing-and-analysis-branch/autonomous-vehicle-programs
(read 2026-12-21; page shows no date). VERIFIED.

> "On May 31, 2018, pursuant to Decision 18-05-043 ... the Commission authorized two pilot programs for the private prearranged transportation of passengers in test autonomous vehicles (AVs)"

> "The \"Driverless AV Passenger Service\" pilot program allows for the provision of passenger service in test AVs without a driver in the vehicle. Under this pilot program, a communication link between passengers and \"remote operators\" of the vehicle must be available and maintained at all times during passenger service."

> "On November 20, 2020, pursuant to Decision 20-11-046 ... as modified by Decision 21-05-017, the Commission authorized Phase I of two deployment programs: one for drivered and one for driverless autonomous vehicle service. Under the Phase I Deployment Programs, participants are authorized to charge fares for AV passenger service. In addition, applicants to the Driverless Pilot Program and the Driverless Phase I Deployment Program are required to submit Passenger Safety Plans that outline their plans to protect passenger safety."

Decision PDFs linked from that page:
- D.18-05-043: http://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M215/K279/215279920.PDF
- D.20-11-046: https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M352/K185/352185092.PDF
- D.21-05-017: https://docs.cpuc.ca.gov/SearchRes.aspx?DocFormat=ALL&DocID=401288191

The page also lists a "June 22, 2023: Public Workshop on Autonomous Vehicle Data Reporting" (slides:
https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/tlab/av-programs/20230622-cpuc-av-data-workshop-slides.pdf).

**Decision map (all VERIFIED from the PDFs cited in this section):**

| Number | Date | What it does for reporting |
|---|---|---|
| D.18-05-043 | May 31, 2018 (issued 6/6/2018) | Created Drivered and Driverless Pilot programs; quarterly pilot data; simultaneous copies of DMV collision reports (drivered) / all DMV reports (driverless); ODD map update within 1 business day (driverless pilot) |
| D.20-11-046 | Nov 19, 2020 (issued 11/23/2020) | Created Drivered and Driverless Deployment (fared) programs; quarterly data incl. complaint and incident counts "separated into buckets based on a template developed by CPED"; simultaneous copies of all DMV reports; Passenger Safety Plan (driverless) incl. "collect, respond to, and retain any passenger comments and complaints" |
| D.21-05-017 | May 6, 2021 (issued May 13, 2021) | Order modifying D.20-11-046 (CEQA, "Phase I" framing) and denying rehearing; no incident-reporting change seen |
| D.24-11-002 | Nov 7, 2024 (issued 11/12/2024) | Per-incident (disaggregated) reporting; stoppage events (2 min incident-level, 30 s fleet-level); simultaneous unredacted NHTSA SGO reports; calendar quarters due May 1 / Aug 1 / Nov 1 / Feb 1; Pilot >300 trips = Deployment-level reporting; new data from Jan 1, 2025 |
| R.12-12-011 | Rulemaking filed Dec 20, 2012 | Predecessor proceeding; per the CPUC press release it "concluded" on Aug 28, 2025 |
| R.25-08-013 | Filed Aug 28, 2025 (issued 9/5/2025) | Successor AV rulemaking, open; scoping memo Apr 14, 2026 (3 tracks) |
| D.26-12-001 | Dec 3, 2026 (issued 12/09/2026) | Track 1A: airports in all programs (email notice), ODD disclosure + 1-business-day update (Driverless Pilot, Drivered Deployment), exemptions, permit reinstatement, new vehicle platforms; no change to incident reporting |

### 4.2 Reporting requirements: frequency and deadlines

Source: CPUC "AV Program Quarterly Reporting" page,
https://www.cpuc.ca.gov/regulatory-services/licensing/transportation-licensing-and-analysis-branch/autonomous-vehicle-programs/quarterly-reporting
(page states: "This page was last updated on November 17, 2026."; read 2026-12-21). VERIFIED.

**Frequency: quarterly. Due dates (calendar quarters since 1 Jan 2025):**

> "Effective January 1, 2025, the reporting periods and submission dates for all AV programs are:"
>
> | Reporting Period | Report Submission Date |
> |---|---|
> | January 1 - March 31 | May 1 |
> | April 1 - June 30 | August 1 |
> | July 1 - September 30 | November 1 |
> | October 1 - December 31 | February 1 (Following Year) |

(So each quarterly report is due on the 1st day of the second month after quarter end, i.e. roughly 31 days after quarter end: Q1 May 1, Q2 Aug 1, Q3 Nov 1, Q4 Feb 1.)

Old schedule (before 2025), for historical data only:

> "Prior to 2025, reports followed the dates below:" September 1 - November 30 -> January 1; December 1 - February 28 (29 in leap years) -> April 1; March 1 - May 31 -> July 1; June 1 - August 31 -> October 1.

Pilot programs:

> "Pursuant to Decisions 18-05-043 and 20-11-046 [(as modified by Decision 21-05-017),] on a quarterly basis, each entity participating in the AV Passenger Service pilot programs must submit a verified report containing the following data, disaggregated and anonymized, to provide information regarding each AV operating in the pilot programs:"

(followed by: per-vehicle quarterly passenger-service VMT; EV VMT; deadhead VMT to pickup; dwell time "expressed as both a daily average and a monthly total"; "Vehicle occupancy (total number of passengers) in each vehicle for each trip"; WAV rides requested / unfulfilled because no WAV was available / unfulfilled because operator denied / accepted and fulfilled.)

D.24-11-002 additions (verbatim from the same page):

> "Pursuant to Decision 24-11-002, the following has been added to the AV Pilot Program reporting requirement:
> - Participants in the Commission's AV Passenger Service Pilot (AV Pilot) programs reporting over 300 passenger service trips in a quarter shall submit the expanded data reports currently required of participants in the Phase I AV Passenger Service Deployment (AV Deployment) programs;
> - AV Pilot participants reporting less than 300 passenger service trips in a quarter shall continue to submit the AV Pilot data reports described in the Pilot and Deployment Decisions;
> - AV Pilot participants reporting no trips in a quarter shall submit an attestation to that effect, rather than a full set of reports;
> - AV Deployment and AV Pilot participants exceeding 300 quarterly passenger service trips shall report incident-level and fleet-level data on stoppage events i.e., situations where AVs have stopped and are not moving when they should be;"

Deployment programs:

> "Pursuant to Decision 20-11-046 (as modified by Decision 21-05-017), carriers participating in the Commission's AV Passenger Service Deployment programs must transmit to the Commission quarterly reports of data about the operation of their vehicles. Please review Ordering Paragraphs 5(k) and 7(m) and Appendix A for a full list of the required data."

> "Additionally, pursuant to Decision 24-11-002, AV operators participating in the AV Deployment program must include disaggregated incident reporting in their reports to the Commission."

> "Starting from January 1, 2025, the template below will be used for reporting the data collected from that date onward: [Quarterly Deployment Data Reporting Templates](https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/tlab/av-programs/cpuc-av-deployment-data-template-and-dictionary-av-pd---v2.xlsx)"

> "Carriers are also required to submit narrative responses, as described in D.20-11-046 (as modified by D.21-05-017) Ordering Paragraphs 5(k)(iv) and Appendix A. These should be submitted as a searchable electronic Word, PDF, or similar file alongside the numerical data."

Format and confidentiality (all programs):

> "The data must be provided in electronic Excel, CSV, or other searchable and sortable spreadsheet format and be provided in tables with separately labeled columns that identify the data reported in each column."

> "Each report must clearly indicate the period of time (by dates) covered in each report. The reporting period begins when the entity receives confirmation from the Consumer Protection and Enforcement Division that an AV has been successfully added to the carrier's passenger equipment list on file with the CPUC."

> "CPUC staff will post these reports as soon as they are complete, and will note on its website any delayed report, including the cause of the delay."

> "Confidentiality claims for quarterly reports are governed by General Order 66-D. If confidentiality claims are being made, the carrier should also submit redacted versions of the reports for public posting. ... Please preserve the template structure and format and redact individual cells by replacing the data with \"REDACTED,\" do not delete entire columns."

Public releases (same page): Deployment quarterly reports posted through "Reporting Period: July 1, 2026 – September 30, 2026" (Waymo only, zip
https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/tlab/av-programs/waymo-deployment-2026q3.zip).
Pilot quarterly reports for 2026 Q3: "Carriers reporting: Nuro, Tensor, Waymo, WeRide Corp, Zoox" (zip
https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/tlab/av-programs/av-pilot-2026q3.zip).
There was a one-month transition period "December 1, 2024 – December 31, 2024" between the old and new quarter schedules.

### 4.3 Incident, collision, complaint and stopped-vehicle fields

Source: CPUC "Quarterly Data Reporting Templates for Autonomous Vehicles Passenger Service Deployment Programs" (v2),
https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/tlab/av-programs/cpuc-av-deployment-data-template-and-dictionary-av-pd---v2.xlsx
(linked from the Quarterly Reporting page as the template used "Starting from January 1, 2025"; downloaded and parsed 2026-12-21; the workbook has no visible version date). VERIFIED.

README sheet (verbatim):

> "The California Public Utilities Commission (CPUC) ordered all participants in its Autonomous Vehicle Passenger Service Deployment programs to submit quarterly data reports as described in D.20-11-046 (as modified by D.21-05-017 and D.24-11-002)."

> "The reports below, described in more detail in subsequent tabs in this data dictionary, are to be submitted quarterly to the Transportation Licensing and Analysis Branch of the Consumer Protection and Enforcement Division at the CPUC."

Reporting period / submission date table in the README: "January 1 - March 31 | May 1", "April 1 - June 30 | August 1", "July 1 - September 30 | November 1", "October 1 - December 31 | February 1".

**Required files and file-name format (verbatim README table):**

| Report Name | File Format For Each Required Report |
|---|---|
| Trip-Level | `XXXX_YYYYMM_AV_Trips_PartX.csv` |
| Month-Level | `XXXX_YYYYMM_AV_Month_PartX.csv` |
| Monthly Tract | `XXXX_YYYYMM_AV_Monthly_Tract_PartX.csv` |
| Incidents-Complaints | `XXXX_YYYYMM_AV_Incidents_Complaints_PartX.csv` |
| Incidents-Location | `XXXX_YYYYMM_AV_Incidents_Location_PartX.csv` |
| Chargers | `XXXX_YYYYMM_AV_Chargers_PartX.csv` |
| Charging Sessions | `XXXX_YYYYMM_AV_Charging_Sessions_PartX.csv` |
| Stoppage-Incident | `XXXX_YYYYMM_AV_Stoppage-Incident_PartX.csv` |
| Stoppage-Fleet | `XXXX_YYYYMM_AV_Stoppage-Fleet_PartX.csv` |

> "1. Provide all data in CSV format. 2. Field delimiter must be a comma. 3. File naming must match the format shown above. 4. Fields labeled \"Mandatory\" must be filled out while fields labeled \"Optional\" may not be filled out. However, if an \"Optional\" field is not filled out it must be filled with the term \"Not provided.\""

> "XXXX - Carrier Code", "YYYYMM - Submission year and month", "PartX - File Number (when multiple files are submitted)"; example: "PSG0032513_2022_07_AV_Trips_Part0.csv (if submitting only one file)".

(Note: the example uses `YYYY_MM` with an underscore although the pattern says `YYYYMM`: an inconsistency in CPUC's own template.)

**Incidents-Complaints template: 50 columns, one row per incident/complaint (exact header order):**

`TCPID, TimeofIncident, IncLat, IncLong, IncidenceTract, IncidenceZip, VIN, CollisionOccupant, CollisionPedestrian, CollisionBicycleScooter, CollisionMotorcycles, CollisionOtherVehicle, CollisionRail, CollisionProperty, CollisionSeverityPropertyDamage, CollisionSeverityInjuryPossible, CollisionSeverityInjuryMinor, CollisionSeverityInjurySevere, CollisionSeverityFatality, CollisionPUDOPassenger, CollisionPUDOPedestrian, CollisionPUDOBicycleScooter, CollisionPUDOMotorcycles, CollisionPUDOOtherVehicle, CollisionPUDORail, CollisionPUDOProperty, CollisionReport, Citation, CitViolation, CitIssuer, AssaultSexual, AssaultNonsexual, AssaultClaimantPassengerPassenger, AssaultClaimaintPassengerDriver, AssaultClaimaintDriverPassenger, HarassmentSexual, HarassmentNonsexual, HarassmentClaimantPassengerPassenger, HarassmentClaimantPassengerDriver, HarassmentClaimantDriverPassenger, PUDOTravelLane, ComplaintSafety, ComplaintPUDO, ComplaintAccessibility, ComplaintWAV, ComplaintCustomerService, ComplaintOther, PayoutTotal, CitationPD, CitIssuerPD`

(Spellings such as "Claimaint" are CPUC's own; copy them exactly.)

Selected dictionary definitions (verbatim):
- `TCPID`: "Carrier ID number" / "Carrier ID number provided to the TCP by the CPUC; it appears on permit documents" (format `XXX#######`, e.g. `PSG0012345`).
- `TimeofIncident`: "The time and date the incident was occurred." / "Datetime should be in local time." (format `YYYYMMDD HH:MM:SS`).
- `IncLat` / `IncLong`: "Location of incident: Latitude" / "Longitude" (`##.######`).
- `IncidenceTract`: "Census Tract Code of incident (at time of trip request)" ("Input as an 11-digit GEOID"); `IncidenceZip`: "Zip Code of incident(at time of trip request)".
- `VIN`: "Full unredacted VIN of the AV involved".
- `CollisionOccupant`: "Type of incident: If collision involving any occupants of the AV, including passenger(s) and safety driver(s) (Y/N)." Comment: "A single collision may be entered in more than 1 field if multiple actors were involved. If multiple of a single type of actor was involved (e.g., 2 pedestrians), enter only once."
- `CollisionSeverityPropertyDamage` / `...InjuryPossible` / `...InjuryMinor` / `...InjurySevere` / `...Fatality` (Y/N); comment on InjuryPossible: "See Model Minimum Uniform Crash Criteria (https://www.nhtsa.gov/mmucc-1) for definitions."
- `CollisionReport` (Optional): "If incident was a collision, report ID(s) associated with any reports made to NHTSA per Standing General Order 2021-01 on AV Crash Reporting" (format `#####-####`).
- `Citation`: "If citation issued for the incident (Y/N)."; `CitViolation` (Optional): "type of violation including specific code or regulation violated" (example "CVC 21211 Bike Lane"); `CitIssuer` (Optional): "specific entity issuing the citation" (example "City DOT").
- `PUDOTravelLane`: "If pickup and drop-off event where the AV is stopped more than 18 inches from the curb (\"double parking\") (Y/N)."
- `ComplaintSafety`, `ComplaintPUDO`, `ComplaintAccessibility`, `ComplaintWAV`, `ComplaintCustomerService`, `ComplaintOther` (each Y/N), e.g. "If complaint related to safety (Y/N)."
- `PayoutTotal`: "Total payouts to parties involved in incident, if known. (dollars)".
- `CitationPD`: "If citation issued for the pickup or drop off (Y/N)." Comment: "within the period beginning five seconds prior to AV arriving at the pickup/drop off location through five seconds after the AV departs the pickup/drop off location".

**Incidents-Location template (7 columns, one row per census tract in the ODD per quarter):**
`TCPID, Year, Quarter, Tract, CollisionsAll, CollisionsPUDO, PUDOTravelLane`.
- `CollisionsAll`: "Count of all collisions occuring in each census tract of operations." Comment: "Any collision that caused any damage to property, injury, or death is reportable."
- `CollisionsPUDO` comment: "Pickup or drop-off related collisions are those that occurred in the period starting 5 seconds prior to AV arriving at pickup location through 5 seconds after passenger has entered vehicle OR in the period starting 5 seconds prior to AV arriving at drop-off location through 5 seconds after the passenger has exited the vehicle."
- CAUTION: the `Quarter` comment on this sheet still uses the OLD pre-2025 quarters ("Quarter 1 is the period between September 1 through November 30, reporting date January 1. ..."), whereas the Stoppage sheets and README use calendar quarters. The Quarterly Reporting web page and README (calendar quarters) are the current rule.

**Stoppage-Incident template (added by D.24-11-002): 29 columns, one row per stoppage event (exact header order):**

`TCPID, Year, Quarter, StopID, DateTime, TimeResolution, VIN, LocLat, LocLong, LocCurb, LocTravelLane, LocTransitInf, LocBikeLane, LocDrivewayFD, LocCrosswalk, LocIntersection, LocRail, PassengerPresent, RideComplete, EnRoute, NHTSAReportID1, NHTSAReportID2, NHTSAReportID3, NHTSAReportID4, NHTSAReportID4, InjurySeverity, Resolution, TimeDispatch, TimeArrive`

(The header really repeats `NHTSAReportID4` twice; the fifth is presumably meant to be `NHTSAReportID5`. Flag for the product: a CSV with duplicate header names.)

Dictionary definitions (verbatim):
- `Quarter`: "Quarter 1 is the period between January 1 through March 31, reporting date May 1. Quarter 2 is the period between April 1 through June 30, reporting date August 1. Quarter 3 is the period between July 1 through September 30, reporting date November 1. Quarter 4 is the period between October 1 through December 31, reporting date February 1."
- `StopID`: "Unique ID for each instance" (up to 150 chars).
- `DateTime`: "Date and time of initial stop (the time that AV stops which leads to the stoppage vent);" [sic]
- `TimeResolution`: "Date and time of resolution (e.g., manual removal, resume operations)"
- `VIN`: "Full unredacted VIN of the AV involved"
- `LocLat`, `LocLong`: "Location of instance: Latitude/Longitude"
- `LocCurb`: "More than 18 inches from the curb (Y/N)"
- `LocTravelLane`: "Blocking a travel lane (Y/N)"
- `LocTransitInf`: "Blocking a transit infrastructure (Y/N)"
- `LocBikeLane`: "Blocking a bike lane (Y/N)"
- `LocDrivewayFD`: "Blocking the ingress to or egress from a fire station (Y/N)"
- `LocCrosswalk`: "Blocking a crosswalk (Y/N)"
- `LocIntersection`: "Blocking an intersection (Y/N)"
- `LocRail`: "Within 7.5 feet of the nearest railroad, street railway or light rail (Y/N)"
- `PassengerPresent`: "If there was a passenger present in the vehicle (Y/N)" / "Inclusive of any and all passengers, including members of the public and carrier employees."
- `RideComplete`: "If a passenger was in the vehicle, if the ride was completed to its original destination (Y/N)"
- `EnRoute`: "If the vehicle was en route to pick up a passenger (Y/N)"
- `NHTSAReportID1..4`: "Report ID(s) associated with any report(s) made to NHTSA per the Standing General Order on ADS Crash Reporting in connection with this stoppage" / "Report ID format may vary; report exactly as appears in NHTSA reports."
- `InjurySeverity`: "Highest alleged injury severity of any injuries associated with the stoppage, per NHTSA SGO report(s)" / "Categories: Possible, Minor, Severe, Fatality."
- `Resolution`: "How the stoppage event was resolved" / "Categories: Manual removal (by carrier), Manual removal (by first responders), Manual removal (other), Resume operations following manual response, Resume operations, Other (describe)"
- `TimeDispatch`: "For stoppage events requiring manual in-person response, time carrier staff or designees were dispatched to vehicle"
- `TimeArrive`: "For stoppage events requiring manual in-person response, time carrier staff or designees arrived at vehicle"

**Stoppage-Fleet template (10 columns, one row per MONTH):**
`TCPID, Year, Month, ManualCount, ManualRelaunch, ManualResponseTime, ManualResolutionTime, ResolutionAverage, ResolutionMedian, PctManual`
- `ManualCount`: "For all stoppage events requiring manual in-person assistance, count of manual removals (AV physically driven away, towed, or otherwise removed from the street)"
- `ManualRelaunch`: "... count of relaunches where carrier staff responded in person but the vehicle was able to resume normal operations (no manual removal)"
- `ManualResponseTime`: "... average response time – duration in minutes between initial stop and staff arrival at vehicle"
- `ManualResolutionTime`: "... average resolution time – duration in minutes between initial stop and removal or relaunch"
- `ResolutionAverage` / `ResolutionMedian`: "For all stoppage events of 30 seconds or more, average [median] resolution time – duration in minutes from initial stop to removal or resuming normal operations"
- `PctManual`: "For all stoppage events of 30 seconds or more, percent of these events requiring manual removal" ("Format percentage as a decimal -- e.g., 0.75 rather than 75%").

**Appendix A of D.20-11-046 as reproduced in the template ("Reference D.20-11-046 App A" sheet)**, incident-related items under "Data for Entire Reporting Period": "Total number of complaints, bucketed by type."; "Total number of incidents, bucketed by type."; "Total payouts to parties involved in incidents, if known."

Other templates (not incident-related): Trip-Level (36 columns: `TCPID, RideID, Waybill1..7, TripStartDate, TripReqRequesterTract, TripReqRequesterZip, TripFulfilled, ReasonUnfulfilled, VIN, VehicleFuelType, VehicleWAV, NumberPassengers, TripAcceptDate, TripPickupDate, TripDropoffDate, VMTP1, VMTP2, VMTP3, EVMT, PassengerMilesTraveled, PickUpTract, DropOffTract, PickUpZip, DropOffZip, WAVReq, PoolRequest, SharedProvided, FaredRide, RideIDMilesTraveledP23, RideIDMilesTraveledP3`), Month-Level (15 columns), Monthly Tract, Chargers, Charging-Sessions.

### 4.3a D.24-11-002 (the "AV Data Decision"): verbatim requirements

Source: CPUC Decision 24-11-002, "Decision Adopting New Data Reporting Requirements for Autonomous Vehicles Deployment and Pilot Programs", Rulemaking 12-12-011, dated November 7, 2024, "Date of Issuance 11/12/2024", 45 pages.
https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M546/K031/546031802.PDF  VERIFIED (read 2026-12-21).

Background (p. 3-4):
> "Participants in the Commission's AV programs are currently required to submit data on a quarterly basis."
> "Neither program currently require participants to submit detailed information about non-collision incidents, such as stoppage events, i.e., situations where AVs have stopped and are not moving when they should be."

Disaggregated (per-incident) reporting (§3.1.2, pp. 8-10):
> "Accordingly, the Commission will require reporting on each individual incident, including time and location, in the incident categories currently required, and will no longer require aggregated reporting on incidents. Staff will modify the reporting template accordingly to include, at minimum, the following information that relates to each incident:
> - Date and time of incident;
> - AV Vehicle Identification Number;
> - Location of incident including Latitude and Longitude, Zip Code and Census Tract number;
> - Whether there was a citation and if so: o Type of violation, including reference to the code violated, as applicable; - Whether the citation was associated with pickup or drop off (within the period beginning five seconds prior to AV arriving at the pickup/drop off location through five seconds after the AV departs the pickup/drop off location); - The entity issuing the citation;
> - Whether there was a collision and if so: o Type of collision; o Parties involved in the collision; and o The identification of any reports made to the National Highway Traffic Safety Administration (NHTSA) pursuant to its Standing General Order 2021-01 ...;
> - Whether there was a complaint and if so: o The type of complaint (e.g. safety, pickup and drop off, lane blocking, accessibility, wheelchair accessibility, or customer service);
> - Whether there was a claim of harassment and if so the type of harassment;
> - Whether there was a claim of assault and if so the type of assault; and
> - Whether there were payouts to parties involved in the incident and the total amount (if known)."

Pilot program thresholds and cadence (§3.2.2, pp. 12-13):
> "We will require that AV Deployment reporting requirements, including any new reporting requirements established herein, be extended to Pilot participants when their quarterly passenger trip volume exceeds 300 trips."
> "... carriers who provided no reportable service shall be required only to submit an attestation to that effect, rather than submit a full set of reports."
> "- All AV data shall be reported quarterly;
> - Reporting quarters and deadlines shall be shifted to align with regular calendar year quarters: January 1 through March 31, reports due May 1; April 1 through June 30, reports due August 1; July 1 through September 30, reports due November 1; October 1 through December 31, reports due February 1"

**Collision reports: an event-driven (NOT quarterly) CPUC obligation (§3.3, pp. 13-16).** Pre-existing rule, restated:
> "Participants in the Commission's AV programs are required to submit simultaneously to the Commission any reports submitted to the DMV. [fn 11: "Pilot Decision Ordering Paragraphs (OPs) 5 and 8, and Deployment Decision OPs 5(h) and 7(g)."] These include collision reports, such as DMV's form OL-316 or SR-1."
> "DMV form SR-1 is a general collision form applicable to all vehicles (AVs or otherwise) that must be submitted if a collision resulted in an injury, death, or property damage in excess of $1,000. ... Both forms require submittal to the DMV (and to CPUC simultaneously) within 10 days of the collision."

New requirement (verbatim summary, pp. 15-16):
> "AV Deployment participants shall simultaneously submit to the Commission unredacted collision reports currently submitted to the National Highway Traffic Safety Administration per its Standing General Order on Incident Reporting for Automated Driving Systems and Level 2 Advanced Driver Assistance Systems if the collision occurs while in passenger service (i.e., Periods 1 [Service available, waiting for a passenger match], 2 [Match accepted and the vehicle is in route to pick up passenger], or 3 [Passenger is in vehicle until the passenger exists the vehicle]). When transmitting these reports to the Commission, carriers shall note the specific authority the AV was operating under when the collision occurred."

Context the CPUC gave (describing the then-current Second Amended SGO; section 1 has the current SGO deadlines):
> "The SGO requires reporting of a collision as soon as one calendar day after the incident, with provisions for extended reporting (five days or by the 15th of the following month) for less severe incidents."
> "If the SGO sunsets prior to the establishment of additional reporting requirements, the Commission grants authority to staff to issue guidance continuing or modifying collision submission guidelines."

Product implication: the CPUC copy has no separate clock; it is due at the same moment the SGO report (or DMV OL-316/SR-1) is filed ("simultaneously"), and must be unredacted and labelled with the permit authority (Drivered/Driverless Pilot/Deployment).

Cross-reference (my note, added when merging): the two quotes above are the CPUC's November 2024 description of the **old** DMV collision path (form OL 316 within 10 days). Since the DMV regulations took effect on April 28, 2026, the DMV collision report is the SGO record filed in the DMV's Collision Reporting Template on the SGO clock (sections 2.2 and 2.6). So the CPUC copy of a DMV collision report now follows the SGO deadlines too. Whether a driverless operator must still file the general SR-1 report (Vehicle Code §16000, 10 days) was not researched here: UNVERIFIED.

**Stoppage events (§3.4.2, pp. 17-23):**
> "we will define the term \"stoppage event\" as an instance where the following three criteria are met: 1) an AV operating under a CPUC permit has stopped, 2) it cannot proceed without outside assistance, and 3) where the stop lasts a specified duration. The stoppage event begins the moment the vehicle stops, regardless of whether the initial stop was routine, and ends when the vehicle mobilizes, regardless of whether it mobilizes in autonomous mode or is manually retrieved. This decision establishes the reportable duration of a stoppage event for fleet level reporting to be thirty (30) or more seconds and for incident level reporting to be two (2) or more minutes."
> "For purposes of this decision, an AV is not considered stopped when performing routine functions of the dynamic driving task like stopping at a stoplight, yielding to another road user, or during passenger pickup and drop-off."
> "Outside assistance can include, but is not limited to, remote assistance or guidance provided by the AV operator or its contractors and manual, in-person assistance provided by the AV operator or its contractors, first responders, or other individuals."
> "These requirements shall apply to all participants in the AV Deployment program and participants in the AV Pilot program that have passed the 300-passenger trip threshold"
> "We require that all stoppage events occurring in passenger service and lasting two minutes or more as defined above shall be reported with additional incident-level data"
> "Fleet-level reporting is intended to provide a monthly aggregation of fleetwide stoppage event metrics ... we will focus on stoppage events (as defined above) lasting 30 seconds or more."

Product rule derived from the above: stop >= 30 s needing outside assistance (remote assistance counts) -> counts toward the monthly Stoppage-Fleet aggregates; stop >= 2 min in passenger service -> one row in Stoppage-Incident. Both are filed in the quarterly package (no per-event deadline).

Three-part test (p. 23):
> "To assist in determining whether a specific stoppage event should be reported, operators can apply a three-part logical test associated with the definition: (1) \"Did the vehicle come to a complete stop?\"; (2) \"Was the vehicle unable to proceed without outside assistance?\"; and (3) \"Did the stop exceed the maximum stoppage threshold time?\" If the answer is yes to all three questions, the situation should be reported."

Not only with passengers aboard (p. 33):
> "the definition of stoppage event is not limited to stops with passengers on board. If a vehicle is operating under a Commission permit authority, the AV operator must report the stoppage event, as a passenger could have also been in the vehicle, or that vehicle could have been en route to a waiting passenger who became temporarily or permanently stranded due to the stoppage event."

Location categories in the DECISION (p. 21, OP 6) are broader than the template's short labels. Verbatim (OP 6):
> "Whether the AV was stopped: More than 18 inches from the curb; Blocking a travel lane; [fn: "An AV is blocking a travel lane if it is stopped in a location where stopping and parking are not authorized at the time."] Blocking a travel lane designated for the exclusive use of public transit, blocking a transit vehicle stop, or otherwise blocking the path of a public transit vehicle; Blocking a bike lane; [fn: "An AV is blocking a bike lane if any part of the vehicle is obstructing the bike lane."] Blocking ingress to or egress from a fire station, blocking the path of first responders traveling code 3 with lights and sirens or within the perimeter of an emergency response scene; [fn: "An AV is blocking a driveway if any part of it extends into the driveway past either curb cut, where the curb begins to slope downward to street level."] Blocking a crosswalk or a curb ramp; [fn: "An AV is blocking a crosswalk if any part of the AV is within the marked area of the crosswalk or if any part of the AV is blocking a curb ramp located inside or adjacent to the crosswalk."] and Within 7.5 feet of the nearest railroad, street railway, or light rail; [fn: "See California Vehicle Code Section 22656."]"

Product implication: a fire-department report of a robotaxi "blocking the path of first responders traveling code 3" or "within the perimeter of an emergency response scene" maps to the template's `LocDrivewayFD` = Y (the template's short description only says "fire station", but the ordered category is broader).

Cadence: monthly reporting was proposed and REJECTED (pp. 23-25, 36):
> "CPED proposed that certain data related to AV operations, unplanned stops, and pickup and drop-offs be reported on a monthly basis, with monthly reports due on the 10th of the following month."
> "We require that all data be reported on a quarterly basis. ... Commission staff shall have the authority to seek information from carriers on an ad hoc basis as needed and may expedite the use of that authority if data is needed more urgently."
> "Reports will continue to be due one month after the quarter's close, i.e.., on May 1, August 1, November 1, and February 1."
> "The Commission does not believe it is necessary to require real-time or monthly-basis data reporting for its regulatory purposes. Of course, if another regulatory agency such as the DMV adopts monthly data reporting, the Commission staff can decide if it wants the AV operators to share those monthly reports with the Commission."

Transition (p. 25-26): Jan-Mar 2025 simplified (stoppage incident-level on all stops >= 2 min regardless of outside assistance; no fleet-level); "Beginning April 1, 2025, AV operators will be expected to submit stoppage event data according to the complete definition"; "the updated Pilot reporting requirements will go into effect April 1, 2025." First full reports due August 1, 2025.

Citation numbers (p. 35):
> "The Commission declines to adopt reporting requirements that link incidents to trips at this time, but will adopt the requirement that citation numbers are reported as part of incident reporting."
(UNVERIFIED in the template: the v2 Incidents-Complaints template has `CitViolation` and `CitIssuer` but no explicit citation-number column.)

ORDERING PARAGRAPHS (verbatim, pp. 38-44):
> "1. Autonomous Vehicle (AV) operators participating in the AV Deployment program and Autonomous Vehicle operators participating in the AV Pilot program that exceed 300 passenger service trips in that quarter shall submit the disaggregated incident reporting in their reports to the Commission using the template that Commission staff will provide: [list as above]"
> "2. ... AV Pilot participants reporting no vehicle miles traveled in a quarter shall submit an attestation to that effect, rather than a full set of reports."
> "3. All Autonomous Vehicle (AV) data reports for all AV Pilot and AV Deployment participants shall be submitted as follows: All AV data shall be reported quarterly; Reporting quarters and deadlines shall be shifted to align with regular calendar year quarters: January 1 through March 31, reports due May 1; April 1 through June 30, reports due August 1; July 1 through September 30, reports due November 1; October 1 through December 31, reports due February 1; and Collection of any new data requirements adopted by the Commission will begin January 1, 2025."
> "4. Autonomous Vehicle (AV) Deployment participants shall simultaneously submit to the Commission unredacted collision reports currently submitted to the National Highway Traffic Safety Administration per its Standing General Order on Incident Reporting for Automated Driving Systems and Level 2 Advanced Driver Assistance Systems. When transmitting these reports to the Commission, carriers shall note the specific authority the AV was operating under when the collision occurred."
> "5. Autonomous Vehicle (AV) Deployment and AV Pilot participants exceeding 300 quarterly passenger service trips shall report incident-level and fleet-level data on stoppage events. Incident-level stoppage event data shall be reported for all stoppage events occurring in passenger service lasting two (2) minutes or more; and Fleet-level stoppage event data shall be reported for all stoppage events occurring in passenger service lasting 30 (thirty) seconds or more and all stoppage events where the AV required manual, in-person intervention."
> "8. If Autonomous Vehicle operators wish the Commission to treat data in their data submissions confidential, for now they are required to follow the protocol of General Order 66-D to establish a claim of confidentiality."
> "9. Commission staff shall have the authority to make adjustments (either additions or deletions) to the Autonomous Vehicle reporting templates attached to this decision without the need for a Commission decision to modify this decision."
> "This order is effective today. Dated November 7, 2024, at Bakersfield, California."

Note the small inconsistency: OP 2 says attestation when "no vehicle miles traveled in a quarter"; §3.2.2 and the CPUC web page say "no trips". Note also OP 4 (in the ORDER) does not repeat the "while in passenger service (Periods 1, 2 or 3)" limiter that appears in the §3.3.2 summary; the OP text is broader (all SGO collision reports from Deployment participants).

### 4.3b D.20-11-046 (Deployment Decision): ordering paragraphs relevant to incidents

Source: CPUC Decision 20-11-046, "Decision Authorizing Deployment of Drivered and Driverless Autonomous Vehicle Passenger Service", R.12-12-011, dated November 19, 2020, "Date of Issuance 11/23/2020", 145 pages.
https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M352/K185/352185092.PDF  VERIFIED (read 2026-12-21; ORDER section, pp. 120-130+).

Simultaneous copies of all DMV reports (event-driven, no separate CPUC clock):
> OP 5(h) (drivered deployment) and OP 7(g) (driverless deployment), identical text: "Transmit simultaneously to the Commission all reports required by Department of Motor Vehicles regulations, including the process in the event of a collision, law enforcement interaction plan, collision reporting, disclosure to the passenger regarding collection and use of personal information, and annual Autonomous Vehicle disengagement reports;"

Pilot equivalent, D.18-05-043 (Decision Authorizing a Pilot Test Program for Autonomous Vehicle Passenger Service ..., dated May 31, 2018, "Date of Issuance 6/6/2018", 67 pages), https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M215/K279/215279920.PDF  VERIFIED (read 2026-12-21, ORDER pp. 57-65):
> OP 4 (Drivered pilot): "Transmit simultaneously to the Commission all collision reports required by Department of Motor Vehicles regulations;" and "Transmit to the Commission public versions of the annual Autonomous Vehicle disengagement reports required by Department of Motor Vehicles regulations"
> OP 7 (Driverless pilot): "Transportation Charter-Party Carrier permit-holders participating in the program must transmit simultaneously to the Commission all reports required by Department of Motor Vehicles regulations, including the process in the event of a collision, law enforcement interaction plan, collision reporting, disclosure to the passenger regarding collection and use of personal information, and annual Autonomous Vehicle operations reports;"
> OP 7 (Driverless pilot): "Provide to the Commission a link to the entity's website where a map of the Operational Design Domain is provided and inform the Commission within 1 business day of an update to the Operational Design Domain map that is approved by the Department of Motor Vehicles."
> OP 7 also: "must record all communications from the passenger in the vehicle with the remote operator while Driverless Autonomous Vehicle Passenger Service was being provided and retain the recording for one year from the date of the recording."
(D.24-11-002 fn. 11 cites "Pilot Decision Ordering Paragraphs (OPs) 5 and 8"; in the PDF I read, the text is in OPs 4 and 7. Cite by quote, not number.)

**Product implication (my inference from the "all reports required by DMV regulations" wording):** whatever reports the 2026 California DMV AV regulations require (collision reports, and any new immobilization / DDT-failure / noncompliance-notice / monthly reports covered in section 2), a CPUC permit holder in the driverless pilot or either deployment program must copy them to the CPUC at the same time ("simultaneously"). Drivered-pilot holders: only collision reports (OP 4 of D.18-05-043). There is no separate CPUC deadline: the CPUC copy is due when the DMV report is filed. Collision copies go to the CPUC "regardless of whether the AV was operating in passenger service" (staff guidance §8.9, below).

Quarterly data reports (original 2020 wording; dates since superseded by D.24-11-002 OP 3):
> OP 5(k) / OP 7(m): "Transmit to the Commission quarterly reports of data about the operation of their vehicles providing Drivered [Driverless] AV Passenger Service. The data to be reported shall include the following: ... iii. For the entire reporting period [OP 7: "For the entire quarter"]: (1). Total number of complaints, separated into buckets based on a template developed by CPED. (2). Total number of incidents, separated into buckets based on a template developed by CPED. (3). Total payouts to parties involved in incidents, if known."
> OP 5(l): "Submit these reports using a template provided by the Consumer Protection and Enforcement Division."
> OP 5(m) (superseded): "Starting April 1, 2021, submit Quarterly Data reports on the following dates: January 1, April 1, July 1, and October 1. These reporting period for each of these submissions will be September 1 to November 30, December 1 to February 28 (February 29 in leap years), March 1 to May 31, and June 1 to August 31, respectively."

Driverless only: recording of passenger-remote operator communications (COL 7(l), mirrored in OP 7; text read in the Conclusions of Law, p. 110):
> "Record all communications from the passenger in the vehicle with the remote operator while Driverless Autonomous Vehicle Passenger Service was being provided and retain the recording for one year from the date of the recording. Any and all such recordings must be provided to the Commission upon request. The claimed confidentiality of the recording or recordings shall be governed by GO 66-D;"

Suspension link to DMV:
> OP 6: "A Transportation Charter-Party Carrier permit holder offering Drivered Autonomous Vehicle Passenger Service shall be suspended immediately from the deployment program upon suspension or revocation of their deployment permit by the California Department of Motor Vehicles and not reinstated until the Department of Motor Vehicles has reinstated the deployment permit."

### 4.4 Complaints and first-responder requirements

**Passenger Safety Plan (driverless pilot and driverless deployment).** D.20-11-046, §4.7.2 (pp. 34-35) and Conclusion of Law 8-9 (pp. 116-117), same URL as above. VERIFIED:
> "Each applicant for a Driverless Pilot Permit or a Driverless Deployment Permit must submit a Passenger Safety Plan that describes their policies and procedures to minimize risk for all passengers in their driverless vehicles. The Passenger Safety Plan must, at minimum, detail how the applicant will: minimize safety risks to passengers traveling in a ride operated without a driver in the vehicle; minimize safety risks to passengers traveling in a shared, driverless ride, including prevention and response to assaults and harassments; respond to unsafe scenarios outside and within the vehicle, such as hostile individuals; educate and orient passengers about the technology, experience, and safety procedures; ensure customers can safely identify, enter, and exit the AV they requested; enable passengers to contact the AV service provider during the ride and to ensure the passengers receive a timely and complete response; collect, respond to, and retain any passenger comments and complaints; and ensure the safety measures described above are accessible to and apply to all passengers, including those with limited mobility, vision impairments, or other disabilities. The Passenger Safety Plan must include the anticipated response time for when a passenger requests to contact the AV company."

> COL 19 (p. 120): "if an entity authorized to participate in the driverless deployment program intends to changes its operations in a way that would materially affect the approaches outlined in its Passenger Safety Plan, that entity should provide the Director of CPED with an updated Passenger Safety Plan by way of a Tier 2 Advice Letter."

**CPUC staff guidance on the PSP complaint topic (discretionary guidance, but it explicitly asks about the general public).** Source: "CPUC Autonomous Vehicle (AV) Drivered and Driverless Pilot and Phase I Deployment Programs: Application Instructions and Requirements for Permit Holders", "Last updated: August 16, 2024", 40 pages.
https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/tlab/av-programs/av-program-applications--general-guidance-august-2024.pdf  VERIFIED (read 2026-12-21).
> "This guidance is not intended as a checklist of items you must address (aside from the general topics and specific requirements mandated by D.20-11-046 as modified by Decision 21-05-017 as described above)"
> "7. Collect, respond to, and retain any passenger comments and complaints; a. How will former, current, or potential future passengers be able to submit comments and complaints? How will other road users and the general public be able to submit comments and complaints? b. How will your company review and take action where necessary? c. What is your company's anticipated response time to passenger comments and complaints? d. Describe your recordkeeping process for passenger comments and complaints. Your response should include the taxonomy used to classify comments and complaints and a description of why you chose this taxonomy."
> "6. ... d. Provide your anticipated response time to passenger requests for contact, and if this will vary based on any triaging you describe above."
> Topic 1 examples of risks: "collisions, vehicle mechanical or systems failures, safety issues if the vehicle achieves a minimal risk condition and/or needs to be manually removed from the street"

Other post-permit obligations in the same guidance (§8), VERIFIED:
> §8.9 "Pursuant to CPUC Decisions 18-05-043 and 20-11-046 (as modified by Decision 21-05-017), you must submit to CPUC all reports required to be submitted to DMV under its AV regulations. For Pilot Program participants holding DMV Testing permits, these reports include collision reports sent to CPUC simultaneously with DMV and the annual AV disengagement reports. CPUC regulations require that all reports submitted to the DMV must also be submitted to the CPUC; e.g., collision reports should be submitted to the CPUC regardless of whether the AV was operating in passenger service at the time of the incident."
> §8.10 "If any reporting deadline falls on a weekend or holiday, the reports are due on the next business day." (stated for the quarterly data reports; the dates in this August 2024 text are the pre-2025 schedule, but the weekend/holiday roll-forward rule is the latest staff guidance I found.)
> §8.4/8.5 "You must submit an update through the TC Portal within ten days of putting vehicles into service." / "... within ten days of removing vehicles from service."
> §8.15 "CPED strongly encourages ongoing, proactive engagement from carriers on topics such as impending changes to operations ..., notable safety incidents, or modifications to protocols or policies. You may contact us at AVPrograms@cpuc.ca.gov" (voluntary, no deadline).
> §8.15 "For the Drivered and Driverless Pilot Programs: CPUC Decision 18-05-043 requires that you inform the Commission within 1 business day of an update to the Operational Design Domain that is approved by the DMV."
> §8.3 "Public Utilities Code § 5411-5450 describes the fines and penalties (including imprisonment, impounding of vehicles) for violating Commission rules, including operating without an active permit."

Observations (my reading, not CPUC text): the CPUC complaint obligation in these decisions is about PASSENGER comments and complaints ("collect, respond to, and retain any passenger comments and complaints"), with no fixed response deadline (the plan itself must state the "anticipated response time" for passenger contact). I found no CPUC decision text that sets a deadline for responding to complaints from the general public or first responders. First-responder interaction is handled through the DMV's "law enforcement interaction plan", which CPUC permit holders must "transmit simultaneously to the Commission" (OP 5(h)/7(g)). Complaints of every type are reported to the CPUC only in the quarterly Incidents-Complaints file (`ComplaintSafety`, `ComplaintPUDO`, ..., `ComplaintOther`).

### 4.5 2025-2026 changes

**1. Calendar-quarter schedule and stoppage reporting took effect in 2025 (D.24-11-002, above).** New data collected from January 1, 2025; first reports under the new rules due May 1, 2025; full stoppage definition and Pilot expansion from April 1, 2025 (first due August 1, 2025). Template v2 in use "Starting from January 1, 2025".

**2. New successor rulemaking R.25-08-013 (opened August 28, 2025).**
Source: Order Instituting Rulemaking to Establish Polices, Processes, and Rules Regarding Autonomous Vehicle Passenger Transportation Service, Rulemaking 25-08-013, "FILED ... AUGUST 28, 2025", "Date of Issuance 9/5/2025", 31 pages.
https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M578/K911/578911303.PDF  VERIFIED (read 2026-12-21).
Press release: https://www.cpuc.ca.gov/news-and-updates/all-news/cpuc-opens-new-rulemaking-on-autonomous-vehicle-passenger-service (read via the mirror https://webproda.cpuc.ca.gov/news-and-updates/all-news/cpuc-opens-new-rulemaking-on-autonomous-vehicle-passenger-service ; the page body has no date; the search index dates it August 28, 2025).

> "We open this rulemaking to continue the work of the Order Instituting Rulemaking (R.) 12-12-011 as to the Commission's regulation of autonomous vehicle passenger service. R.12-12-011 is scheduled to close by the end of summer 2025."
> Press release: "Building on the current proceeding (R.12-12-011) that concluded today, the new Rulemaking opened today covers unresolved issues and serves as its successor." "The new proceeding includes areas such as advanced driver assistant system integration, partnerships between AV operators and other regulated passenger carriers, personally owned AV participation, shared and airport operations, and policies on unaccompanied minors."

Preliminary scope (table of contents): Partnerships between AV operators and other regulated carriers; Level 2 ADAS use by regulated carriers; personally owned Level 3 and Level 4/5 AVs; unaccompanied minors; shared rides; "Customer Support in Driverless Vehicles"; purpose-built AVs; airports; clarification of "materially affect" for the Passenger Safety Plan (PSP); GO 157-E exemptions; ODD disclosure; permit reinstatement. No scope item that changes the quarterly incident/stoppage reporting rules; data-related questions are limited to e.g.:
> "3. Should partnering permitholders that dispatch trip requests to a third-party AV operator be required to report data required by the AV program rules?"
> "2. Should the Commission require PSPs to include additional emergency response measures to address possible scenarios where passengers rely on a partnering permitholder's existing customer support services, including complaint mechanisms, rather than direct engagement with AV operator representatives?"
> "6. How should the data reporting requirements for the AV programs be modified or expanded to allow for monitoring of rides involving unaccompanied minors, including tracking of incidents?"
> "7. What incident reporting requirements beyond existing AV, TNC, and TCP reporting requirements should be imposed on TNCs and TCPs using Level 3 automation, if any?"
Customer support (§2.2.3):
> "There are currently no Commission regulations specific to remote customer support agents."
> "3. Should the Commission set minimum staffing levels, response times, or other standards for remote agents to ensure adequate coverage and access?"

**2a. Scoping memo for R.25-08-013 (April 14, 2026).** "Assigned Commissioner's Scoping Memo and Ruling", COM/MBK/jds, filed 04/14/26.
https://docs.cpuc.ca.gov/PublishedDocs/Efile/G000/M604/K930/604930010.PDF  VERIFIED (read 2026-12-21).
Three tracks. Items that could later change incident/complaint/first-responder reporting:
> Track Two: "This second track will also address the issue of whether or not any of the information that the Commission or its staff requires an AV operator to submit to the Commission is protected from public dissemination." "2.2.2 ... What reporting and safety protocols should be in place for regulated carriers using vehicles equipped with Level 2 Advanced Driver Assistance Systems (ADAS) in passenger service?" "2.2.4 Confidentiality Claims"
> Track Three: "2.3.4. Customer Support in Driverless Vehicles 1. Once the DMV has approved an AV for use on the road in commercial operations, what additional reporting and safety protocols need to be adopted to govern remote agents providing customer support?" "2.3.5 ... 2. Should the Commission modify any of the required content of the Passenger Safety Plan, including but not limited to content related to responses to widespread emergency situations such as power outages or earthquakes?" "2.3.6. New Department of Motor Vehicles AV Regulations 1. Following the adoption of new or modified autonomous vehicle regulations by the DMV, what if any changes should the Commission make to the requirements of the AV Pilot and/or AV Deployment programs?"
> Schedule: "Proposed Decision on Track One Issues, issued: Second or Third Quarter of 2026"; "Proposed Decision on Track Two Issues, issued: Third or Fourth Quarter of 2026"; "Proposed Decision on Track Three Issues, issued: Second or Third Quarter of 2027".
I did not find a Track Two proposed decision published by 2026-12-21 (searched; not found; treat as UNVERIFIED either way).

**3. D.26-12-001 (Track 1A decision in R.25-08-013), adopted December 3, 2026.** VERIFIED.
- Vote: CPUC "Results of Commission Meeting December 3, 2026 -- Agenda 3591 - REVISED": "3 24509 R.25-08-013 633619124 D.26-12-001 Signed Yes Yes Yes Yes Yes". https://ia.cpuc.ca.gov/agendadocs/3591_results.pdf (PDF dated Dec 9, 2026).
- Decision text: "Decision 26-12-001 December 3, 2026", "Date of Issuance 12/09/2026", 47 pages. https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M635/K549/635549173.PDF (read 2026-12-21).
- It does NOT change incident, collision, complaint or stoppage reporting. It adds these filing deadlines/notices (verbatim ORDER):
> "8. Following a Department of Motor Vehicles (DMV)-approved modification to its Operational Design Domain (ODD), an Autonomous Vehicle Driverless Pilot or Drivered Deployment carrier shall submit updated public ODD information to Commission staff within one business day of the DMV-approved modification."
> "9. ... a. Before beginning airport passenger service at an airport, an AV carrier shall provide Commission staff, by email, notice identifying the airport and confirming that the relevant airport authority has authorized the carrier to operate on its property. A separate notice is required for each airport. ... The carrier may commence airport passenger service upon sending the notice. ... c. A carrier providing Driverless Deployment airport passenger service as of the effective date of this decision shall provide the email notice described in subsection (a) for each airport it currently serves, if they have not already notified Commission staff, within 30 days of the effective date of this decision"
> "6. Where resolution of a Commission-regulated passenger safety issue requires remedial measures that materially affect the approaches outlined in a Driverless Deployment carrier's Passenger Safety Plan, the carrier shall submit an updated Passenger Safety Plan through the otherwise applicable Tier 2 Advice Letter process."
> "12. The Commission adopts a document retention policy requiring each Autonomous Vehicle (AV) company permitted by the Commission to provide passenger transportation to retain electronic and/or hard copies of all documents confirming its authority and/or authorizations for AV operations, including Department of Motor Vehicle and airport authorizations, while its permit with the Commission remains in effect."
> "This order is effective today. Dated December 3, 2026, at Sacramento, California."
- (The September 4, 2026 proposed decision, https://docs.cpuc.ca.gov/PublishedDocs/Efile/G000/M617/K649/617649845.PDF , required staff approval before airport service; the adopted text replaced that with email notice. Use the adopted text.)
- The remaining Track 1 issue (unaccompanied minors) is to be resolved "In a subsequent decision" (PD summary). Not checked further.

Current permit holders (secondary source, UNVERIFIED against the CPUC permit list): Electrek, Dec 10, 2026 (https://electrek.co/2026/12/10/tesla-loses-california-robotaxi-secrecy-fight-cpuc/): "Waymo is in all four programs. Zoox and WeRide hold drivered and driverless pilot permits, while Nuro and Tensor are in the drivered pilot. Tesla isn't listed." The same article reports CPUC deputy executive director Pat Tsen "confirmed Tesla's operations 'are not subject to the autonomous vehicle program reporting requirements.'" (Tesla holds an ordinary charter-party carrier permit.) The CPUC Pilot quarterly page lists 2026 Q3 pilot reporters as "Nuro, Tensor, Waymo, WeRide Corp, Zoox" and deployment reporter Waymo only (VERIFIED, see 4.2).

### 4.6 Unverified items and open points

- UNVERIFIED: whether the weekend/holiday roll-forward ("If any reporting deadline falls on a weekend or holiday, the reports are due on the next business day.") still applies after the 2025 calendar-quarter switch. It is in the August 16, 2024 staff guidance (the latest guidance linked from the CPUC site as of 2026-12-21), written for the old dates; no newer statement found.
- UNVERIFIED: a "citation number" field. D.24-11-002 p. 35 says the Commission "will adopt the requirement that citation numbers are reported as part of incident reporting", but OP 1 and the v2 template have no citation-number column (only `Citation`, `CitViolation`, `CitIssuer`, `CitationPD`, `CitIssuerPD`). Ask AVPrograms@cpuc.ca.gov or follow the template.
- UNVERIFIED: the template v2 workbook carries no version date; it is the file the Quarterly Reporting page (last updated November 17, 2026) links as the template "Starting from January 1, 2025". Staff may change templates without a Commission decision (D.24-11-002 OP 9), so re-check the page before each quarter.
- UNVERIFIED: no Track Two proposed decision of R.25-08-013 (confidentiality of AV data, Level 2 reporting, partnerships) was found as of 2026-12-21; the scoping memo targeted "Third or Fourth Quarter of 2026".
- UNVERIFIED (secondary source only): the list of current CPUC AV permit holders (Electrek, Dec 10, 2026). The quarterly page's list of 2026 Q3 reporters is VERIFIED.
- NOT FOUND: any CPUC rule that sets a deadline to respond to complaints from the public or first responders, a CPUC first-responder hotline requirement, or any CPUC per-incident notification deadline other than the "simultaneous" copy of DMV/NHTSA reports. CPUC staff only "strongly encourages" proactive notice of "notable safety incidents" (guidance §8.15, voluntary). AB 1777 / DMV first-responder rules are covered in sections 2.5 and 3.
- Not read: D.21-05-017 beyond its first pages (it is an "Order Modifying Certain Holdings of Decision 20-11-046 and Denying Rehearing", May 6, 2021, about CEQA and a phased "Phase I" deployment; https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M401/K288/401288970.PDF). Nothing seen there on incident reporting.
- Template quirks to handle in software (VERIFIED in the workbook): duplicate header `NHTSAReportID4` in Stoppage-Incident; filename pattern `YYYYMM` vs example `2022_07`; the Incidents-Location `Quarter` comment still describes the pre-2025 quarters; "Optional" fields left blank must contain "Not provided."; redacted public copies must replace cell values with "REDACTED" without deleting columns.

## 5. Penalty precedents

Research date: 2026-12-21. Status: complete.

### Penalty summary

| Who | Regulator / instrument | Date | Amount | Reason (short) | Status | Primary source |
|---|---|---|---|---|---|---|
| Cruise LLC | NHTSA consent order | Signed 2024-09-26; announced 09-30 | $1,500,000 civil penalty, plus a 2-yr consent order (corrective action plan, 90-day reports, quarterly meetings) | SGO 1-day and 10-day reports omitted the pedestrian dragging; 4 other SGO reports amended | VERIFIED | https://www.nhtsa.gov/document/consent-order-cruise-standing-general-order-reporting |
| Cruise LLC | DOJ (USAO N.D. Cal.) deferred prosecution agreement, 18 U.S.C. § 1519 | Information 2024-11-14; DPA filed 11-15 | $500,000 criminal penalty, plus a 3-yr DPA and safety compliance program (a Chief Safety Officer approves all regulator reports) | False SGO 1-day report (Oct 3, 2023) and 10-day report (Oct 11, 2023) narratives | VERIFIED (court filing and DOT OIG); DOJ press release not readable | https://storage.courtlistener.com/recap/gov.uscourts.cand.439386/gov.uscourts.cand.439386.2.0.pdf |
| Cruise LLC | CPUC D.24-07-004 (R.12-12-011) | POD 2024-06-20; final 07-25 | $112,500 ($7,500/day × 15 days, the statutory maximum), plus extra reporting duties | Withheld full account of the Oct 2, 2023 incident for 15 days (Oct 3-18); breach of D.20-11-046 OP 7(g) | VERIFIED | https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M536/K690/536690391.PDF |
| Cruise LLC | CA DMV | 2023-10-24 | Permit suspension (no fine) | Unsafe vehicles; misrepresentation; unreasonable risk | VERIFIED | https://www.dmv.ca.gov/portal/news-and-media/dmv-statement-on-cruise-llc-suspension/ |
| Tesla, Inc. | NHTSA Audit Query AQ25002 | Opened 2025-08-19 | No penalty (yet) | SGO reports filed months late, in batches (L2 ADAS) | Open as of 2026-12-20; VERIFIED | https://static.nhtsa.gov/odi/inv/2025/INOA-AQ25002-18184.pdf |
| Avride Inc. | NHTSA Audit Query AQ26003 | Opened 2026-09-14 | No penalty (yet) | ADS SGO reports possibly incomplete or inaccurate: injuries shown in police reports not reported; injuries walked back in updates | Open as of 2026-12-20; VERIFIED | https://static.nhtsa.gov/odi/inv/2026/INOA-AQ26003-17107.pdf |
| Waymo LLC | CPUC TEB Citation T.2026-10-013 | 2026-10-27 | $20,000 (paid) | Could not produce a 19-point inspection record when an incident (June 22, 2025) prompted a data request; vehicle ran 3 days without a verified inspection | VERIFIED; record-keeping, not an incident-report deadline | https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/teb/safety-assurance/public-teb-citations/2026-citations/citataion-t202610013-waymo-llc-cse000592-invetigave-reportredacted-1.pdf |
| Cruise LLC | CPUC TEB Citation T.24-11-001 | 2024-11-01 | $20,000 | Failed to keep records for 3 years; authority-number display violations | VERIFIED (list row only) | https://www.cpuc.ca.gov/regulatory-services/enforcement-and-citations/transportation-enforcement-branch/safety-assurance/2024-citations |

Statutory maximums:
- NHTSA: up to **$27,874 per violation per day**, capped at $139,356,994 for a related series (49 C.F.R. § 578.6(a)(3), current eCFR).
- CPUC: **$7,500 per day** per Pub. Util. Code § 5378(b), as applied in D.24-07-004.

### 5a. Cruise: NHTSA consent order (2024) — VERIFIED

- **Who / amount / date:** Cruise, LLC; **$1,500,000 civil penalty**; consent order signed **September 26, 2024**, announced **September 30, 2024**.
- **Reason:** incomplete SGO 2021-01 crash reports. The 1-day and 10-day reports for the Oct 2, 2023 San Francisco crash omitted that the driverless Cruise vehicle dragged a pedestrian about 20 feet after initially stopping. Four other SGO reports were also amended.
- **Statutory basis for the penalty:** violating an order issued under 49 U.S.C. § 30166 gives civil-penalty liability under 49 U.S.C. § 30165(a)(3) and 49 C.F.R. § 578.6(a). **Each day of failure to report counts as a separate violation.**
- **Sources:**
  - NHTSA press release, Sept 30, 2024: https://www.nhtsa.gov/press-releases/consent-order-cruise-crash-reporting
  - Consent order (22-page PDF, signed Sept 26, 2024): https://www.nhtsa.gov/document/consent-order-cruise-standing-general-order-reporting. The page resolves to https://www.nhtsa.gov/sites/nhtsa.gov/files/2024-09/cruise-consent-order-2024-web.pdf

**NHTSA press release (Sept 30, 2024), verbatim:**

> "The action addresses several incomplete reports by the company under NHTSA's Standing General Order for crashes involving automated driving systems. Two of these reports failed to disclose the post-crash details of an Oct. 2, 2023, crash in which a Cruise vehicle equipped with an ADS and operating without a driver dragged a pedestrian approximately 20 feet before coming to a complete stop."

> "NHTSA's Standing General Order requires crash reports within specified timeframes based on the severity of a crash. The crash reports must include pre-crash, crash, and post-crash details. NHTSA discovered Cruise had omitted details from its crash reports after viewing video it requested from Cruise of the Oct. 2 incident. Cruise has also amended four other Standing General Order reports to provide additional detail on other crashes."

> "The base term of the order is two years, with NHTSA reserving the option to extend the order for a third year. As part of the order, Cruise will pay a total monetary penalty of $1.5 million and is required to submit to NHTSA a corrective action plan on how it will improve its compliance with the Standing General Order."

> "Requirements to enhance NHTSA's oversight include reporting of information regarding the scope of Cruise's operations, including the vehicle miles traveled during the reporting period, the number of Cruise vehicles operating, and whether or not those vehicles are operating without a driver. Cruise will also be required to summarize software updates expected to affect ADS operations as well as to submit reporting on actual citations and observed violations of traffic laws."

**Consent order (PDF), verbatim excerpts:**

- Para 3 states the SGO deadlines in force in 2023. These are the **April 5, 2023 amended SGO** deadlines, which differ from the current SGO: the 1-day and 10-day reports were removed on June 16, 2025 (see section 1.4).
  > "The currently operative Standing General Order, amended April 5, 2023, requires entities subject to the Standing General Order to report specified crashes within one calendar day of receiving notice of the crash and provide an updated report on the tenth calendar day. An updated report is also due by the fifteenth day of the month following any month in which the entity receives any material new or materially different information about a previously reported crash."
- Para 4, the narrative requirement:
  > "A report under the Standing General Order must contain required information, as specified in the Incident Report Form at Appendix C of the Standing General Order. The required information includes a narrative of the incident. For the narrative field, the Incident Report Form instructs, in relevant part: 'Provide a written description of the pre-crash, crash, and post-crash details, including the direction(s) of travel.'"
- Para 5, the penalty basis and per-day violations:
  > "As an order issued pursuant to 49 U.S.C. § 30166, a person who violates the Standing General Order is liable to the United States Government for a civil penalty. See 49 U.S.C. § 30165(a)(3); 49 C.F.R. § 578.6(a). A separate violation occurs for each day a person fails or refuses to allow or perform a required act."
- Para 9:
  > "The October 2, 2023 crash required a one-day report under the Standing General Order and on October 3, 2023, Cruise filed a one-day report for the incident. That same day, and prior to submission of the one-day report, Cruise provided NHTSA with a video recording of the incident, including pre-crash, crash, and post-crash video. However, the one-day report did not include a description in the narrative of the vehicle's behavior after initially coming to a stop and, as such, did not disclose that the Cruise vehicle had dragged the pedestrian."
- Para 10:
  > "On October 11, 2023, Cruise filed a required ten-day report under the Standing General Order for the October 2 incident. This report also did not include a description in the narrative about the vehicle's behavior after initially coming to a stop."
- Para 11:
  > "On November 3, 2023, Cruise filed an updated report under the Standing General Order for the October 2 incident. This was the first report Cruise submitted under the Standing General Order describing the vehicle's additional post-crash movement after initially coming to a stop, including the dragging of the pedestrian."
- Para 12:
  > "NHTSA asserted that Cruise's one-day and ten-day reports regarding the October 2 incident did not comply with the requirements of the Standing General Order. Specifically, NHTSA asserted that Cruise was aware of the Cruise vehicle's post-crash behavior, including the dragging of the pedestrian, at the time the required one-day and ten-day reports were filed, but omitted that material information from the reports."
- Para 16:
  > "Cruise must pay a civil penalty in the sum of one million five hundred thousand dollars ($1,500,000) within thirty (30) calendar days after the Effective Date of this Consent Order in accordance with instructions provided by NHTSA."
- Para 22, the corrective action plan:
  > "Within sixty (60) calendar days of the Effective Date of this Consent Order, Cruise must submit to NHTSA a Corrective Action Plan regarding compliance with the Standing General Order. This Corrective Action Plan must describe any planned or implemented improvements in procedures, training, and practices that are intended to facilitate Cruise's compliance with its legal obligations to report crashes under the Standing General Order, including but not limited to promoting objective reporting of incidents by ensuring facts are presented in a way that describes the role or performance of the ADS related to the incident."
- Paras 23-26 impose further reports. Each is due within 60 days of the effective date (para 23) or every 90 calendar days (paras 24-26). NHTSA may shorten the cycle to 60 days (para 27). The four reports cover:
  - operations (vehicles, VMT and mode of operation, segregated by zip code);
  - ADS software updates;
  - "material known traffic violations … include both actual citations and observed violations";
  - the safety framework and metrics.
- Paras 30 and 32: quarterly (every 90 days) meetings with NHTSA. The base term is two years, extendable by up to one year.

**Product relevance:** the penalty here was for **content** (an incomplete narrative), not lateness. The SGO narrative must cover "pre-crash, crash, and post-crash details". A filing that is on time but omits known material facts was enough to trigger a $1.5M penalty.

### 5b. Cruise: DOJ deferred prosecution agreement (Nov 2024) — VERIFIED (court filing + DOT OIG); DOJ press release page itself NOT readable

- **Who / amount / date:** Cruise, LLC.
  - Criminal information filed **November 14, 2024**; DPA filed **November 15, 2024**.
  - Case: *United States v. Cruise, LLC*, No. 3:24-cr-00572-SI (N.D. Cal.).
  - **$500,000 criminal monetary penalty**, payable to the U.S. Treasury within 7 days of filing.
  - **3-year term**, extendable by up to 1 year.
- **Statute:** **18 U.S.C. § 1519, "Falsification of Records in Federal Investigation"**, one count.
- **What was false:** the SGO **1-day report** (submitted Oct 3, 2023, around 2:30 p.m.) and the **10-day report** (Oct 11, 2023). Their narratives omitted that the AV made a "secondary movement" and drove about 20 feet at about 7 mph while dragging the pedestrian.
- **Sources:**
  - DPA with Statement of Facts (Attachment A) and Information, 28 pages, court docket entry 2, from the CourtListener RECAP copy of the PACER filing: https://storage.courtlistener.com/recap/gov.uscourts.cand.439386/gov.uscourts.cand.439386.2.0.pdf. The PDF is scanned images; the quotes below are my transcription of the page images.
  - Docket: https://www.courtlistener.com/docket/69379879/united-states-v-cruise-llc/
  - DOJ's own copy of the DPA (blocked to automated readers, HTTP 401 / Akamai bot check): https://www.justice.gov/d9/2024-11/3_24cr572_deferred_prosecution_agreement_as_to_cruise_llc.pdf
  - DOJ USAO-NDCA press release, dated **Nov 14, 2024** per the DOT OIG item: https://www.justice.gov/usao-ndca/pr/cruise-admits-submitting-false-report-influence-federal-investigation-and-agrees-pay. **UNVERIFIED (not readable):** justice.gov returned HTTP 401 / an Akamai interstitial to every automated reader I tried. No press-release text is quoted here.
  - DOT Office of Inspector General summary (primary, DOT), Nov 14, 2024: https://www.oig.dot.gov/library-item/46548

**DOT OIG (Nov 14, 2024), verbatim:**

> "On November 14, 2024, the U.S. Attorney's Office for the Northern District of California charged Cruise, LLC (Cruise), an autonomous vehicle company based in San Francisco, with submitting a false report to the National Highway Safety Administration (NHTSA) with the intent to impede, obstruct, or influence the investigation of a crash involving one of Cruise's autonomous vehicles."
> "On the same day, Cruise entered into a deferred prosecution agreement (DPA) with the U.S. Department of Justice. The DPA required Cruise to pay a monetary penalty of $500,000, cooperate with Government investigations, implement a Safety Compliance Program, and provide annual reports to the U.S. Attorney's Office on implementation and remediation."
> "The criminal information alleges that on or about October 3, 2023, Cruise falsified records submitted during a Federal investigation under the jurisdiction of NHTSA."

**DPA, verbatim excerpts (my transcription of the scanned court filing):**

- DPA ¶1:
  > "Cruise acknowledges and agrees that the government will file the accompanying Information in the United States District Court for the Northern District of California charging Cruise with submitting a false report to a federal agency to impede, obstruct, or influence the investigation or proper administration of any matter within the jurisdiction of any department or agency of the United States in violation of Title 18, United States Code, Section 1519."
- DPA ¶4:
  > "This Agreement shall have a term of three (3) years from the date on which the fully-executed Agreement is filed with the Court (the "Term") …"
- DPA ¶9:
  > "The government and Cruise agree that a criminal monetary penalty of $500,000 shall be paid by Cruise pursuant to this Agreement."
- DPA ¶10:
  > "Cruise shall be responsible for paying $500,000 to the United States Treasury within 7 days of the filing of this Agreement."
- DPA ¶12, the remediation. Directly relevant to a reporting product: a **Chief Safety Officer must approve all reports to regulators**.
  > "Remedial measures include (a) taking steps to ensure that employees identified as responsible for the conduct at issue are no longer employed by or have a relationship with Cruise; and (b) revamping the companywide safety compliance and incident response protocols, including creating a new role of Chief Safety Officer, who is required to approve all reports to regulators and who reports to the Board of the Directors; (c) establishing a cross-disciplinary regulatory team who reports directly to the CEO with Board oversight comprised of government affairs, legal, communications, engineering, and safety personnel who are all responsible for regulatory compliance; and (d) training for all employees that might interact with regulators and government officials."
- DPA ¶13:
  > "Cruise agrees that it will report to the government annually during the Term regarding remediation and implementation of the safety compliance and incident response protocols described in Attachment B."
- Information, Count One:
  > "(18 U.S.C. § 1519 – Falsification of Records in Federal Investigation) On or about October 3, 2023, in the Northern District of California, the defendant, CRUISE, LLC, knowingly falsified, and made a false entry in a record, document, or tangible object with the intent to impede, obstruct, or influence the investigation or proper administration of a matter within the jurisdiction of a department or agency of the United States, to wit, the National Highway Traffic Safety Administration within the United States Department of Transportation, in violation of Title 18, United States Code, Section 1519."
- Statement of Facts ¶5. This is how the 2023 SGO deadlines applied (the **Second Amended** SGO, April 2023):
  > "Specifically, Cruise was required to report, among other crashes, crashes that involved a pedestrian by submitting an incident report to NHTSA within one calendar day of receiving notice of the crash. The SGO required Cruise to submit incident reports through an online form. Among other things, the incident report was required to include "a written description of the pre-crash, crash, and post-crash details." For such crashes, the SGO also required Cruise to submit an updated incident report on the tenth calendar day after receipt of notice of the incident."
- Statement of Facts ¶6, the duty to correct:
  > "The SGO required Cruise to contact NHTSA if it learned that a report contained an error and to identify the correction in its next report about the incident."
- Statement of Facts ¶26 (excerpt):
  > "… the regulatory attorney approved a 1-day-report due to NHTSA pursuant to the SGO which specifically required "a written description of the pre-crash, crash, and post-crash details." The narrative omitted the fact that the AV had initiated a secondary movement and driven forward approximately 20 feet, reaching a speed of approximately seven miles per hour while dragging the woman underneath the AV. That omission rendered the report inaccurate and incomplete in light of the SGO, which required Cruise to disclose aspects of the accident."
- Statement of Facts ¶¶27, 30, 32 (excerpts):
  > "At around 2:30 p.m., Cruise submitted the 1-day-report for the accident to NHTSA."
  > "On October 11, 2023, Cruise submitted a 10-day-report to NHTSA regarding the accident. The narrative contained the same false description of the accident as the 1-day-report."
  > "On November 3, 2023, Cruise submitted a 30-day-report to NHTSA that disclosed the secondary movement and pedestrian dragging."
- Statement of Facts ¶31, the California DMV:
  > "On October 24, 2023, the DMV suspended Cruise's driverless permit, in part, on grounds that Cruise had misled the DMV about the accident."
- Statement of Facts ¶25:
  > "Cruise also did not tell the California DMV about the dragging or the secondary movement."
- Attachment B ¶3, the Safety Compliance Program:
  > "Cruise will develop and promulgate compliance policies and procedures and appropriate incident response protocols designed to prevent violations of law in the reporting of incidents and other information required to be reported to federal regulators, including the National Highway Traffic Safety Administration, and Cruise will take appropriate measures to encourage and support the observance of accurate and timely government reporting in compliance with its regulatory obligations by personnel at all levels of Cruise."

**Product relevance:** a false or misleading narrative in a routine SGO crash report was prosecuted as a federal felony (18 U.S.C. § 1519). Remediation requires sign-off on every regulator report by a Chief Safety Officer. A reporting tool should therefore:
- keep an approval step and an audit trail;
- prompt for pre-crash, crash **and post-crash** facts;
- flag any known facts (video, telemetry) that are missing from the narrative.

### 5c. Cruise: CPUC settlement / fine; CA DMV suspension — VERIFIED

**CPUC: Decision D.24-07-004 (Rulemaking R.12-12-011), $112,500**

- **Who / amount / date:**
  - Cruise LLC paid **$112,500** to the state General Fund. That is **$7,500 per day × 15 days**, the maximum under Pub. Util. Code §5378(b).
  - The Presiding Officer's Decision was mailed **June 20, 2024**.
  - It became Commission **Decision 24-07-004** on **July 25, 2024**, because no appeal was filed.
  - This followed a Dec 1, 2023 Order to Show Cause and a Feb 6, 2024 OSC hearing.
- **Reason:**
  - For 15 days (Oct 3 – Oct 18, 2023), Cruise failed to give the CPUC a full account of the Oct 2, 2023 incident.
  - This violated D.20-11-046 Ordering Paragraph 7(g), the duty to transmit DMV-required reports to the CPUC simultaneously.
  - Cruise also made misleading public statements about its cooperation.
- **Source:** CPUC D.24-07-004 (25-page PDF, dated July 25, 2024): https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M536/K690/536690391.PDF

Verbatim excerpts:

- Summary:
  > "We approve the terms based on the representation from Craig Glidden, Cruise LLC's (Cruise) President and Chief Administrative Officer, made at the February 6, 2024 Order to Show Cause hearing, that Cruise would pay a penalty in the amount of $112,500, up from a previous settlement offer of $75,000. Pursuant to Public Utilities (Pub. Util.) Code §5378(b), $112,500 ($7,500.00 per day times fifteen days) is the maximum penalty to Commission can impose."
- §1.1, the reporting duty breached (D.20-11-046, OP 7(g)):
  > "7. Permit-holders participating in the driverless AV deployment program shall: g. Transmit simultaneously to the Commission all reports required by DMV regulations, including the process in the event of a collision, law enforcement interaction plan, collision reporting, disclosure to the passenger regarding collection and use of personal information, and annual Autonomous Vehicle disengagement reports[.]"
- §1.1, how a DMV reporting failure becomes a CPUC violation:
  > "Accordingly, as the DMV has determined that Cruise failed to comply with the DMV's reporting requirements, that failure also amounts to a violation of Ordering Paragraph 7g and applicable Commission's Rules of Practice and Procedure (Rules) and statutes."
- §1.2:
  > "For a total of fifteen (15 days, from October 3, 2023 to October 18, 2023, Cruise failed to provide the Commission with a full account of the October 2, 2023 incident."
- §4.2.4, the penalty rationale:
  > "Cruise knew that D.20-11-046 required it to provide accurate, complete, and timely information but failed to do so by withholding information about the incident. This failure strikes at the heart of the Commission's ability to regulate entities subject to its jurisdiction if the Commission lacks complete information about their operations, especially when an incident has occurred. Because of the severity of Cruise's actions, we have determined that the maximum daily penalty of $7,500 for TCPs pursuant to Pub. Util. Code §5378(b) is appropriate."
  > "Cruise had a duty to provide a complete accounting of the October 2, 2023 but failed to do so through a series of omissions that lasted for 15 days. As such, the daily maximum fine of $7,500 per Pub. Util. Code §5378(b) will be applied for each of the 15 days for a total penalty of $112,500."
- §4.1, the settlement's reporting enhancements. These are Cruise-specific obligations, but they show the CPUC's data model for collision and stopped-vehicle (MRC) reporting:
  > "a. Cruise will provide to the Commission collision reports for collisions in California at the same time Cruise provides these collision reports to the National Highway Traffic Safety Administration (NHTSA) under NHTSA's Standing General Order 2021-01.
  > b. Cruise will provide to the Commission collision reports modeled on the California Department of Motor Vehicles' (DMV) form OL 316 for collisions in California involving AVs operating under a DMV deployment permit that resulted in property damage, bodily injury, or death.
  > c. Cruise will provide to the Commission monthly reporting of AVs that entered a minimal risk condition (MRC) state while operating in California under a DMV deployment permit that resulted in a physical retrieval by field personnel where the AV blocked or partially blocked a travel lane, bike lane, or transit-only lane, or was within 200 feet of the nearest rail of any rail crossing. This monthly reporting will include the following information: • License plate, VIN, or other unique identifier for the AV involved • Date and time • Latitude and longitude of where the MRC occurred • Duration of the MRC • Result of the MRC – e.g., AV blocked or partially blocked a travel lane, bike lane, or transit-only lane, or was within 200 feet of the nearest rail of any rail crossing • Response time – approximate time of dispatch, arrival at vehicle, vehicle removed • Involvement of law enforcement or other first responders at the scene • Number of passengers in the vehicle, if applicable. o If passengers were present in the vehicle, how the ride was resolved – e.g., completed in a different vehicle, passenger ended ride early, etc."
- Ordering Paragraph 2:
  > "Cruise LLC shall make one lump sum payment of $112,500.00 … payable to the California Public Utilities Commission … within 30 days of the effective date of this decision."

**California DMV: permit suspension, Oct 24, 2023 (not a fine)**

- **Source:** DMV press release, Oct 24, 2023: https://www.dmv.ca.gov/portal/news-and-media/dmv-statement-on-cruise-llc-suspension/
  > "The California DMV today notified Cruise that the department is suspending Cruise's autonomous vehicle deployment and driverless testing permits, effective immediately."
- Grounds stated (verbatim):
  > "13 CCR §228.20 (b) (6) – Based upon the performance of the vehicles, the Department determines the manufacturer's vehicles are not safe for the public's operation."
  > "13 CCR §228.20 (b) (3) – The manufacturer has misrepresented any information related to safety of the autonomous technology of its vehicles."
  > "13 CCR §227.42 (b) (5) – Any act or omission of the manufacturer or one of its agents, employees, contractors, or designees which the department finds makes the conduct of autonomous vehicle testing on public roads by the manufacturer an unreasonable risk to the public."
  > "13 CCR §227.42 (c) – The department shall immediately suspend or revoke the Manufacturer's Testing Permit or a Manufacturer's Testing Permit – Driverless Vehicles if a manufacturer is engaging in a practice in such a manner that immediate suspension is required for the safety of persons on a public road."
- Note: these section numbers are from the **pre-2026** DMV AV regulations. In the regulations adopted April 28, 2026, suspension, revocation or restriction is **§227.48** (testing) and **§228.24** (deployment) (VERIFIED in the Orders to Adopt, section 2.2 URLs). Grounds that matter for reporting software, verbatim:
  - §227.48(a)(4) and §228.24(a)(6): "The manufacturer failed to respond to a Preliminary Information Request or Request for Information issued by the department or failed to respond in the time or manner specified."
  - §227.48(a)(2): "The manufacturer has violated Vehicle Code section 38750 or this Article." (Article 3.7 contains the testing reporting duties in section 2.)
  - §228.24(a)(3): "Any act or omission of the manufacturer or one of its agents, employees, contractors, or designees submitted incorrect or misleading information in the Original Deployment Permit Application ... or any other submission to the department, including, but not limited to data reporting, requests for information or any other data request made pursuant to this Article."
  - §228.24(a)(10): "The manufacturer fails to comply with any of the provisions of this article related to the deployment of autonomous vehicles."
  - Procedure for deployment permits, §228.24(a): "The department shall provide a 30-day written notice, under the procedures specified in Government Code section 11505, to the manufacturer before suspending, revoking, or restricting a Deployment Permit". Subdivision (b) lists separate grounds for immediate action.

**Product relevance:**
- One incomplete disclosure produced three separate penalties: NHTSA (civil, $1.5M), DOJ (criminal, $500K) and CPUC ($112,500). It also cost Cruise its DMV permits.
- Each regulator counted the violation **per day** until full disclosure: CPUC $7,500/day; NHTSA "a separate violation occurs for each day".
- The CPUC duty in D.20-11-046 OP 7(g) is to transmit DMV-required reports **simultaneously**. A late or incomplete DMV report is therefore also a CPUC violation.

### 5d. 2025-2026 enforcement against other operators for reporting failures

#### 5d-0. NHTSA civil-penalty record — VERIFIED

NHTSA's **Civil Penalty Settlements** page, read 2026-12-21: https://www.nhtsa.gov/laws-regulations/civil-penalty-settlements

- The Cruise order is the **only** SGO-related civil penalty listed.
- The newest table on the page is "Collected in FY-2025". No FY-2026 table appears.

Row, verbatim:

> "9/26/2024 | 10/4/2024 | Cruise, LLC | Amended Standing General Order Report Nos. 30412-3748-3, 30412-3978-3, 30412-6039-2, and 30412-6180-2 | Violations of Standing General Order reporting requirements. 49 U.S.C. § 30166 | $1,500,000"

Comparable reporting penalties on the same page (non-AV, for scale):
- Ford, 11/13/2024: "$65 million (total penalty $165 million)" for "Untimely recall, inaccurate 573 report, failing to timely submit quarterly recall reports …".
- Volvo Group NA, 1/27/2023: "$65 million (total penalty $130 million)", including "failing to report death and injury incidents".

#### NHTSA investigation flat file: 2024-2026 investigations that mention the SGO — VERIFIED

Source: https://static.nhtsa.gov/odi/ffdd/inv/FLAT_INV.zip (last-modified Dec 20, 2026).

Only two investigations concern **SGO reporting compliance**:
- **AQ25002** (Tesla, timeliness);
- **AQ26003** (Avride, completeness and accuracy).

The rest are defect investigations that use SGO reports as evidence. These are not reporting-failure cases:
- PE24015 Zoox;
- PE24016 Waymo;
- PE26001 Waymo;
- PE26003 Avride;
- PE24031, EA26002 and PE25012 Tesla;
- PE24012 and EA25001 Ford BlueCruise.

PE26001 (Waymo, opened Jan 29, 2026) shows how ODI tracks report timing:
> "On January 23, 2026, Waymo LCC (Waymo) reported to the Office of Defects Investigation (ODI) that a Waymo Automated Vehicle (AV) had struck a child near an elementary school earlier that day. Waymo provided its required report under SGO 2021-01 on January 28, 2026."
That is 5 days after the crash, which fits the current SGO's 5-day window for a vulnerable-road-user strike. NHTSA alleges no reporting failure.

#### 5d-1. Tesla: NHTSA Audit Query AQ25-002, opened Aug 19, 2025 — VERIFIED (open investigation, no penalty found yet)

- **What:** NHTSA's Office of Defects Investigation (ODI) opened Audit Query **AQ25002**, "Compliance with Standing General Order 2021-01 Reporting Requirements". The problem description is "Timeliness of incident reports".
  - Scope: all Tesla vehicles subject to the SGO, an estimated population of 2,600,000. The SGO reports at issue are L2 ADAS (Autopilot/FSD) crash reports.
  - Prompted by: "SGO Review".
  - Date opened: 08/19/2025. The resume was published Aug 21, 2025.
- **Sources:**
  - ODI Opening Resume (2 pages, PDF published Aug 21, 2025): https://static.nhtsa.gov/odi/inv/2025/INOA-AQ25002-18184.pdf
  - ODI Information Request letter AQ25002-01 to Tesla, dated **September 25, 2025** (9-page PDF; PDF metadata shows it was posted Apr 18, 2026): https://static.nhtsa.gov/odi/inv/2025/INIM-AQ25002-18871P1.pdf

**Opening Resume, verbatim:**

> "The Office of Defects Investigation ("ODI") has identified numerous incident reports submitted by Tesla, Inc. ("Tesla") in response to Standing General Order 2021-01 (the "SGO"), in which the reported crashes occurred several months or more before the dates of the reports. The majority of these reports involved crashes in which the Standing General Order in place at the time required a report to be submitted within one or five days of Tesla receiving notice of the crash. When the reports were submitted, Tesla submitted them in one of two ways. Many of the reports were submitted as part of a single batch, while others were submitted on a rolling basis. Preliminary engagement between ODI and Tesla on the issue indicates that the timing of the reports was due to an issue with Tesla's data collection, which, according to Tesla, has now been fixed. NHTSA is opening this Audit Query, a standard process for reviewing compliance with legal requirements, to evaluate the cause of the potential delays in reporting, the scope of any such delays, and the mitigations that Tesla has developed to address them. As part of this review, NHTSA will assess whether any reports of prior incidents remain outstanding and whether the reports that were submitted include all of the required and available data."

**Information Request letter (Sept 25, 2025), verbatim excerpts.** These are the questions a regulator asks about a reporting pipeline, which makes them a useful requirements checklist for an incident-to-report product.

- On why crash reports matter:
  > "Crash reports, such as the ones that are the subject of this investigation, are critical to the agency's monitoring for potential defects, a manufacturer's own identification of issues, and the public's ability to obtain safety-critical information about the operation of partially automated systems on public roads in the United States."
- Request 1(a):
  > "Provide the date on which Tesla first received notice of the subject incident;"
- Request 1(d), on the notice "source" field:
  > "The incident reports in Enclosure 2 include a field that lists the "source" of Tesla's notice of the incident. The source reported by Tesla for some reports is "Other: Internal Data Process Review". For each report, explain the information upon which Tesla's response to the "source" field was based. Include in your response what actions every relevant Tesla employee undertook to discover the underlying incident and the date on which the first Tesla employee to be notified about the underlying incident;"
- Request 2:
  > "Fully describe Tesla's business process for identifying potential incidents that may be reportable under the SGO. … c. An explanation of Tesla's review process for ensuring the information it reports is complete and accurate, including who conducts that review and how often."
- Request 3(a):
  > "How Tesla learns of service disruptions and what IT systems and infrastructure it has in place, if any, for alerting Tesla to potential system failures that may affect the timeliness or completeness of SGO reports;"
- Request 5:
  > "NHTSA has received information alleging crashes reported through consumer claims while either Autopilot or FSD was engaged that may not be reported under the SGO. Please list any incident that is SGO reportable occurring since August 12, 2021, that came from consumer claims (Tesla toolbox, consumer complaint or warranty platforms) that has not been reported under the SGO."
- Request 7:
  > "To the extent Tesla automates data mining for reportable incidents and has systems in place to automatically identify Tesla personnel of a potential incident in need of a report, describe all modifications, changes, and updates relating to these systems."
- Civil penalties: current per-day amounts for failing to perform an act required under § 30166, which is the same authority the SGO is issued under. The Cruise consent order treats SGO violations under § 30165(a)(3).
  > "The Vehicle Safety Act, 49 U.S.C. § 30165(a)(3), provides for civil penalties of up to $27,874 per violation per day, with a maximum of $139,356,994 for a related series of daily violations, for failing or refusing to perform an act required under 49 U.S.C. § 30166. See 49 C.F.R. § 578.6(a)(3)."
- Due date: "Tesla's response to this letter must be submitted to this office by November 6, 2025."

**Status:**
- No closing resume, upgrade or civil penalty for AQ25-002 was found as of this research (see the further checks below).
- **The amounts above are maximums quoted in an information request, not a penalty imposed on Tesla.**

**Product relevance:** this is a lateness case, not a content case. The questions NHTSA asked map directly onto features:
- the notice date for each incident;
- the notice "source" field;
- batch and late submissions;
- consumer claims and complaints that were never turned into SGO reports;
- monitoring of the reporting pipeline for IT outages;
- automated detection of reportable incidents.

**Further notes on AQ25002:**
- ODI re-issued the information request under the same ID (AQ25002-01) on **October 10, 2025**: https://static.nhtsa.gov/odi/inv/2025/INIM-AQ25002-21153.pdf (10 pages). Its opening text matches the Sept 25 letter.
- **Status check, VERIFIED from NHTSA's own investigations flat file** (https://static.nhtsa.gov/odi/ffdd/inv/FLAT_INV.zip, last-modified Dec 20, 2026). AQ25002 has an **empty close date**, so it is still open as of Dec 20, 2026.
  - The flat file gives the open date as 20250820; the resume says 08/19/2025.
- No penalty or consent order against Tesla for SGO reporting appears in NHTSA sources I could find.

#### 5d-2. Avride: NHTSA Audit Query AQ26003, opened Sept 14, 2026 — VERIFIED (open investigation, no penalty yet)

- **What:** an audit of the **completeness and accuracy** of Avride's ADS crash reports under the SGO.
  - Product: all motor vehicles with the Avride ADS, an estimated population of 344.
  - Problem description: "SGO reporting completeness and accuracy".
  - **Key fact pattern:**
    - Avride's SGO reports said no injuries were known and/or did not list police reports.
    - Police reports that ODI obtained itself indicated potential injuries.
    - Some updated reports also walked back injuries that earlier reports had stated.
- **Source:** ODI Opening Resume (1-page PDF, published Sept 16, 2026): https://static.nhtsa.gov/odi/inv/2026/INOA-AQ26003-17107.pdf. The open status is confirmed in NHTSA's flat file (AQ26003, open 20260914, no close date).

Verbatim:

> "The Office of Defects Investigation ("ODI") has identified several incident reports submitted by Avride Inc. ("Avride") in response to Standing General Order 2021-01 ("SGO") with potentially incomplete or inaccurate information. Certain of these reports indicate that, at the time of submission, Avride was not aware of any injuries resulting from the crashes, and some state that police reports of the crashes were available. ODI obtained copies of these police reports, as well as copies of police reports for other crashes Avride reported under the SGO for which Avride did not list police reports as an available source of data. The police reports indicate potential injuries were sustained by occupants of Avride vehicles and/or occupants of other vehicles involved in the crash."
> "ODI also identified SGO reports stating that an injury was reported or alleged, but subsequent updated reports indicate that no injuries were alleged."
> "NHTSA is opening this Audit Query ("AQ"), a standard process for reviewing compliance with legal requirements, to evaluate reporting accuracy and completeness. As part of this review, NHTSA will assess whether any reports of prior incidents remain outstanding and whether the reports that were submitted reflect complete and accurate data based on available information."

Cited SGO report IDs: 31101-13612, 31101-13761, 31101-14509, 31101-14813, 31101-15099, 31101-15189.

**Product relevance.** This is the first ADS-operator (robotaxi) SGO reporting-accuracy audit I found, and it was opened in 2026. NHTSA cross-checks SGO fields against police reports. A product should therefore:
- ingest police reports and other external sources and reconcile injury severity against them;
- record which data sources are available (police report, video);
- flag downgrades of injury status in update reports for review.

#### 5d-3. CPUC citations against AV operators, 2024-2026 — VERIFIED (record-keeping, not incident reporting as such)

I checked all three CPUC Transportation Enforcement Branch (TEB) citation lists on 2026-12-21:
- 2026: https://www.cpuc.ca.gov/regulatory-services/enforcement-and-citations/transportation-enforcement-branch/safety-assurance/teb-enforcement/citations (112 citations, T.2026-01-017 … T.2026-12-009)
- 2025: https://www.cpuc.ca.gov/regulatory-services/enforcement-and-citations/transportation-enforcement-branch/safety-assurance/2025-citations (105 rows)
- 2024: https://www.cpuc.ca.gov/regulatory-services/enforcement-and-citations/transportation-enforcement-branch/safety-assurance/2024-citations (72 rows)

Across all three lists, AV operators appear only twice. The TEB Administrative Consent Order, Administrative Enforcement Order and Order Instituting Investigation pages list no AV operators.

- **Waymo LLC: Citation T.2026-10-013, dated Oct 27, 2026, $20,000, status "Paid in Full".**
  - Citation PDF (39 pages, posted Oct 29, 2026): https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/teb/safety-assurance/public-teb-citations/2026-citations/citataion-t202610013-waymo-llc-cse000592-invetigave-reportredacted-1.pdf. I read it at the webproda.cpuc.ca.gov mirror of the same path.
  - Citations-page row, verbatim:
    > "T.2026-10-013 | 10-27-26 | CSE-592 | Waymo LLC | Operated a vehicle without completing a verified, initial 19-point inspection before entering passenger service; Failed to maintain and produce records showing completion of the required, initial 19-point vehicle inspection | $20,000 | Paid in Full"
  - Citation text, verbatim:
    > "(1) Operation of a vehicle without completing a verified, initial 19-point inspection before entering passenger service, in violation of CPUC General Order 157-E, Part 4.05 [3 counts, based on 3 days of unauthorized operation]. (2) Failure to maintain and produce records showing completion of the required, initial 19-point vehicle inspection, in violation of CPUC General Order 157-E, Part 4.06 [1 count]."
    > "The investigation was initiated following a review of records related to the June 22, 2025 incident in Santa Monica, California and Waymo's responses to the CPUC's data requests."
    > "Waymo admitted that it had failed to maintain the inspection record. Instead, Waymo provided a screenshot of an internal work order purporting to show "TCP Inspection Complete" on January 24, 2025. The screenshot did not contain the completed 19-point vehicle inspection record."
  - Fine basis, verbatim:
    > "Pay a fine of $20,000 (see the enclosed Penalty Assessment Methodology Form) pursuant to Pub. Util. Code Section 5378."
  - Timeline:
    - incident June 22, 2025;
    - data request Aug 1, 2025;
    - Notice of Probable Violation Jan 8, 2026;
    - citation Oct 27, 2026.
  - Consequence of not answering, verbatim:
    > "If Waymo LLC fails to respond by November 23, 2026, it will be in default and will have forfeited its right to appeal the Citation. In addition, Waymo LLC's operating authority will be immediately suspended and may be subsequently revoked pursuant to Resolution ALJ-187."
  - **Product relevance:** an incident triggered a CPUC data request. Waymo could not produce a required record, and that produced a fine. Incident handling should link each incident to the vehicle's compliance records, such as its 19-point inspection.
- **Cruise LLC: Citation T.24-11-001, dated Nov 1, 2024, $20,000.** From the 2024 citations list, verbatim:
  > "T.24-11-001 | 11-01-24 | CSE-000298 | Cruise LLC | Failed to maintain records for three years; Advertised without displaying its authority number; Operated vehicles without displaying its authority number | $20,000 | Due 11-21-24"
  - I did not open the citation PDF.
- **No 2025 CPUC citation against any AV operator** appears in the 2025 list.

#### 5d-4. Other 2025-2026 regulator actions checked: none is a penalty for incident-reporting failure

- **Waymo, California DMV freeway restriction (Nov 17, 2026): UNVERIFIED-secondary, and a safety restriction rather than a reporting penalty.**
  - News reports say the DMV barred Waymo's driverless vehicles from California freeways after construction-zone incidents. Sources: LAist, Nov 17, 2026 (https://laist.com/news/transportation/dmv-suspends-waymos-from-california-freeways-citing-imminent-public-safety-hazards); LA Times; USA Today.
  - I could not find the DMV primary release on the DMV news-release index (https://www.dmv.ca.gov/portal/news-and-media/news-releases/, read 2026-12-21).
- **Tesla, California DMV:**
  - "DMV Finds Tesla Violated California State Law";
  - "Tesla Takes Corrective Action to Avoid DMV Suspension".
  - Both are listed on the DMV news index. They concern **misleading marketing** of "Autopilot"/"Full Self-Driving Capability", **not incident reporting**, so they are out of scope and I did not read them further.
- **Tesla Cybercab, NHTSA (Sept 2026):**
  - AQ26002, opened Sept 3, 2026, concerns FMVSS **certification**, not reporting. Source: NHTSA flat file, and NHTSA press release https://www.nhtsa.gov/press-releases/investigation-tesla-cybercab-self-certification (seen in search results only, not read).
  - A Special Order followed, also not a reporting penalty.
- **Zoox, Waymo, May Mobility, Aurora, Nuro:** no NHTSA, DOJ, CPUC or DMV penalty or audit for **reporting failures** found in:
  - NHTSA's civil-penalty page;
  - NHTSA's investigations flat file (2024-2026);
  - the CPUC TEB citation lists (2024-2026).
  - Zoox's AQ23001 (closed Aug 4, 2025) was about FMVSS self-certification.
  - Waymo's PE24016 and PE26001 and Zoox's PE24015 are defect investigations.

### Unverified items (section 5)

1. **DOJ press release text** (USAO-NDCA, Nov 14, 2024): https://www.justice.gov/usao-ndca/pr/cruise-admits-submitting-false-report-influence-federal-investigation-and-agrees-pay. Every automated read was blocked (HTTP 401 / Akamai interstitial), so it is not quoted. The DPA, the Information and the DOT OIG summary cover the same facts and are quoted instead.
2. **DOJ-hosted DPA PDF** (https://www.justice.gov/d9/2024-11/3_24cr572_deferred_prosecution_agreement_as_to_cruise_llc.pdf): blocked. I used the identical court-filed copy from the CourtListener RECAP archive. That PDF is a scan, so the DPA quotes in 5b are my transcription from page images; spot-check them against the PDF before publishing verbatim.
3. **Waymo DMV freeway restriction (Nov 2026):** news only, no DMV primary found. It is not a reporting penalty either way.
4. **Status of NHTSA AQ25002 (Tesla) and AQ26003 (Avride):** both open as of NHTSA's Dec 20, 2026 flat file. No outcome or penalty is known. Neither audit query has established a violation; an audit query is "a standard process for reviewing compliance".
5. **Whether NHTSA extended the Cruise consent order** past its 2-year base term (Sept 26, 2024 to about Sept 26, 2026): not checked. Cruise's robotaxi operations were wound down in 2024-2025, which I did not verify here.
6. (Resolved, VERIFIED.) The NHTSA civil-penalty maximums quoted in the 2025 Tesla letter match the **current eCFR text of 49 C.F.R. § 578.6**, read 2026-12-21: https://www.ecfr.gov/current/title-49/section-578.6
   - § 578.6(a)(3), "Section 30166":
     > "A person who violates Section 30166 of Title 49 of the United States Code or a regulation in this chapter prescribed under that section is liable to the United States Government for a civil penalty for failing or refusing to allow or perform an act required under that section or regulation. The maximum penalty under this paragraph (a)(3) is $27,874 per violation per day. The maximum penalty under this paragraph (a)(3) for a related series of daily violations is $139,356,994."
   - § 578.6(a)(4), "False and misleading reports":
     > "A person who knowingly and willfully submits materially false or misleading information to the Secretary, after certifying the same information as accurate under the certification process established pursuant to Section 30166(o) of Title 49 of the United States Code, shall be subject to a civil penalty of not more than $6,823 per day. The maximum penalty under this paragraph (a)(4) for a related series of daily violations is $1,364,624."
   - **Product relevance:** each SGO report that is late or incomplete can accrue up to **$27,874 per day**. The Cruise consent order (5a, para 5) confirms that SGO violations fall under § 30165(a)(3) / § 578.6(a)(3).

## 6. Other jurisdictions (brief)

### 6a. Texas: SB 2807 (89th Legislature, Regular Session, 2025)

Source (VERIFIED, read 2026-12-21): enrolled bill text, https://capitol.texas.gov/tlodocs/89R/billtext/html/SB02807F.htm (page published 2025-06-01; Senate concurred in House amendment May 30, 2025).

**Who needs authorization (driverless commercial operation).** New Transportation Code Sec. 545.455(c):

> "In addition to satisfying the requirements of Subsection (b), a person may not operate an automated motor vehicle to transport property or passengers in furtherance of a commercial enterprise on a highway or street in this state without a human driver unless:
> (1) the person receives and maintains authorization to operate automated motor vehicles from the department under Section 545.456; and
> (2) the Department of Public Safety has been provided, in the form and manner prescribed by rule of the Public Safety Commission, a plan specifying how a person who provides firefighting, law enforcement, ambulance, medical, or other emergency services should interact with the automated motor vehicle during the provision of those services, including:
> (A) how to communicate with a fleet support specialist who is available during the period in which the vehicle is in operation;
> (B) how to safely remove the vehicle from the roadway and safely tow the vehicle;
> (C) how to recognize whether the vehicle is being operated with the automated driving system engaged; and
> (D) any additional information the person or the manufacturer of the vehicle or the automated driving system considers necessary regarding hazardous conditions or public safety risks associated with the operation of the vehicle."

("department" = Texas Department of Motor Vehicles, Sec. 545.451(5).) Violation is a Class B misdemeanor, each day a separate offense (Sec. 545.455(d)-(e)). This covers robotaxis AND driverless freight ("transport property or passengers").

**Update duty (30 days).** Sec. 545.456(e):

> "The person issued an authorization under this section shall provide to the department in the form and manner prescribed by the department an update to a document described by Subsection (b)(1), (2), or (3) not later than the 30th day after the date material information in the document changes."

(Subsection (b)(3) is "a certification acknowledging that the Department of Public Safety has been provided the plan required by Section 545.455(c)(2).") Failure lets TxDMV "immediately suspend, revoke, or cancel the authorization" (Sec. 545.456(f)).

**Crash duty: no AV-specific crash report to TxDMV in the statute.** Sec. 545.457:

> "In the event of a collision involving an automated motor vehicle, the automated motor vehicle, a person on behalf of the automated motor vehicle, or any human driver of the automated motor vehicle shall comply with Chapter 550."

(Chapter 550 = the general Texas duties after a collision: stop, render aid, exchange information, notify police. The statute itself sets no separate AV incident-report deadline to TxDMV.)

**Enforcement trigger.** Sec. 545.459(a)-(b): TxDMV issues a notice of intent to suspend/revoke/cancel or restrict when a vehicle "is not in safe operational condition and the operation of the vehicle on a highway or street in this state endangers the public", defined as operation that "has resulted in or is likely to result in serious bodily injury". Review request within 10 days of a decision (Sec. 545.459(h)).

**Effective dates.** SECTION 12:

> "(a) Not later than December 1, 2025: (1) the board of the Texas Department of Motor Vehicles shall adopt the rules required by Subchapter J, Chapter 545, Transportation Code, as amended by this Act; and (2) the Public Safety Commission shall adopt the rule required by Section 545.455(c)(2), Transportation Code, as added by this Act.
> (b) A person is not required to comply with Subchapter J, Chapter 545, Transportation Code, as amended by this Act, until the 90th day after the effective date of rules adopted by the Public Safety Commission and the board of the Texas Department of Motor Vehicles under Subsection (a) of this section."

SECTION 13: "This Act takes effect immediately if it receives a vote of two-thirds of all the members elected to each house ... If this Act does not receive the vote necessary for immediate effect, this Act takes effect September 1, 2025." (The House vote recorded in the enrolled text, "Yeas 96, Nays 42", is short of two-thirds of 150 members, so the Sept 1, 2025 date applies. TxDMV confirms it: "SB 2807 became effective on September 1, 2025" (Chapter 220 adoption preamble).)

**TxDMV implementing rules (VERIFIED).** 43 TAC Chapter 220, Automated Motor Vehicles (adopted; board exhibit dated 9/18/25), PDF: https://www.txdmv.gov/sites/default/files/body-files/Chap_220_Final_-_Adopt.pdf
- Effective date and compliance date, from the adoption preamble: "the effective date of Chapter 220 is February 27, 2026; however, a person is not required to comply with Subchapter J of Chapter 545 of the Transportation Code, as amended by SB 2807, and Chapter 220 until the later of May 28, 2026, or the 90th day after the effective date of the rules adopted by the Public Safety Commission as required by Transportation Code, §545.455(c)(2)."
- TxDMV program page (https://www.txdmv.gov/AVprogram, read 2026-12-21): "Senate Bill 2807 (89R) became effective September 1, 2025 ... The department and DPS both proposed and adopted administrative rules related to the new programs, the latest of which become effective on February 27, 2026. Per the implementing provisions of the bill, the authorization requirements become enforceable 90 days after the effect date of the final rules – May 28, 2026. All companies operating automated vehicles commercially on or after May 28, 2026, are required to maintain an active authorization with TxDMV."
- 43 TAC §220.26(a) (30-day update, adopted text): "Under Transportation Code, §545.456(e), an authorization holder shall provide the department with an update to a document described by §220.23(b) of this title (relating to Application Requirements) not later than the 30th day after the date material information changes, including, but not limited to, the addition of another vehicle."
- 43 TAC §220.26(b)(3) (5-day response to a TxDMV request): "The deadline for the authorization holder to electronically submit the updated or current document is five days from the date of the department's request, unless the department grants an extension ..."
- **TxDMV expressly declined to add incident/crash data reporting.** Adoption preamble, comment and response: "Comment: The City of Austin recommends that the proposed rules clarify what data, if any, must be reported to local jurisdictions, including information related to automated motor vehicle routes, collisions under the National Highway Traffic Safety Administration's Standing General Order, incidents, operational design domain (ODD) parameters, fleet size and local counts, and emergency response interactions. Response: The department disagrees with this comment because it is outside the scope of the department's rulemaking authority."
- Complaints channel (program page): "Beginning May 28, 2026, concerns about automated vehicles operating in ways that could result in serious bodily injury or death can be submitted to the TxDMV Enforcement Division for review at https://txmccs.txdmv.gov/truckstop. The department is unlikely to take administrative enforcement action in cases that do not meet this standard as defined by Texas Penal Code, Section 1.07."

**DPS First Responder Interaction Plans (FRIP).** DPS page "Connected Autonomous Vehicles" (dated February 27, 2026; page published 2026-12-18), https://www.dps.texas.gov/section/cav/connected-autonomous-vehicles, publishes the filed plans (Aurora, Avride, Bot Auto, Fountainhead Logistics, Gatik, Humble Robotics, International Transport Engineering, Kodiak, May Mobility, MOIA, Nuro, PlusAI, Robomart, Stack, Tesla Cybercab Robotaxi, Tesla Model Y Robotaxi, Torc, Volvo, Waabi, Waymo, Zoox Robotaxi, Zoox Test Fleet) and says "Email plans to: [email removed]". The Public Safety Commission rule text itself (Texas Administrative Code, Title 37) was NOT read: UNVERIFIED as to any update deadline or content beyond the statute.

**Product takeaway (Texas).** No AV-specific crash/incident report to a Texas agency with a deadline exists in SB 2807 or 43 TAC Ch. 220 (as read). Obligations are: hold a TxDMV authorization (from May 28, 2026), file a FRIP with DPS before driverless commercial operation, update TxDMV documents within 30 days of a material change (including adding a vehicle), answer TxDMV document requests within 5 days, and meet ordinary Chapter 550 crash duties. Ordinary Texas crash duties under Chapter 550 (e.g. police notification) were not re-read for this note.

### 6b. Arizona: A.R.S. Title 28, Chapter 33 (sections 28-9701 to 28-9706)

Note: A.R.S. 28-9602 (an early lead in this research) is not the AV section; on azleg.gov 28-9602 is now a peer-to-peer car sharing insurance section (https://www.azleg.gov/ars/28/09602.htm). The AV provisions are at 28-9702 to 28-9706 (all VERIFIED, read 2026-12-21; azleg.gov pages carry no date stamp).

**Law enforcement interaction plan (before driverless operation).** A.R.S. 28-9702(C), https://www.azleg.gov/ars/28/09702.htm:

> "A fully autonomous vehicle may operate on public roads without a human driver only if a person submits both:
> 1. A law enforcement interaction plan to the department of transportation and the department of public safety that is consistent with and addresses all of the elements in the law enforcement protocol that was issued by the department of public safety on May 14, 2018, before beginning the operation or if the operation has already begun, within sixty days after September 29, 2021.
> 2. A written statement to the department of transportation acknowledging all of the following: ..."

28-9702(D): "If a person fails to submit a law enforcement interaction plan or statement prescribed by subsection C of this section, the department may immediately issue a cease and desist letter prohibiting the operation of a fully autonomous vehicle on public roads of this state until the person submits the law enforcement interaction plan and statement."

**Plan content is set by DPS protocol, not statute.** A.R.S. 28-9703, https://www.azleg.gov/ars/28/09703.htm: DPS "shall maintain a law enforcement protocol for fully autonomous vehicles. The protocol shall include guidelines for persons who operate fully autonomous vehicles to provide information to law enforcement agencies and other first responders on how to interact with fully autonomous vehicles in emergency and traffic enforcement situations, including how to provide contact information for insurance and citation purposes and any other information needed to ensure the safe operation of fully autonomous vehicles in this state." (The May 14, 2018 DPS protocol itself was NOT read: UNVERIFIED.)

**Cities cannot add requirements.** A.R.S. 28-9706(A), https://www.azleg.gov/ars/28/09706.htm: "A county, city or town may not impose any tax, fee, for-hire vehicle requirement or other requirement on automated driving systems or autonomous vehicles or on a person who operates an autonomous vehicle, including a person who operates an autonomous vehicle for purposes of providing passenger transportation, freight transportation, goods delivery services or an on-demand autonomous vehicle network." 28-9706(C): ADOT and DPS "are the only state agencies that may implement or enforce this chapter".

**Crash/incident reporting.** None of 28-9702 to 28-9706 (as read) creates an AV-specific crash or incident report to the state with a deadline. 28-9702(A): "the operation of autonomous vehicles with or without a human driver is subject to all applicable federal and state laws" (so general Arizona crash duties apply; not re-read here). Whether any Arizona executive order (e.g. EO 2018-04) still imposes a crash-notification duty was NOT checked: UNVERIFIED.

### 6c. Other states and federal trucking (one-liners)

- Nevada (NRS/NAC 482A): NOT verified. The official site (leg.state.nv.us) blocked automated access (Cloudflare) on 2026-12-21. Any Nevada crash-report deadline for AV testing or deployment is UNVERIFIED.
- Florida, Georgia and other states: not checked within this brief's budget. UNVERIFIED.
- FMCSA (driverless trucks, e.g. warning-device exemption or ADS rulemaking): not checked. UNVERIFIED.

### 6d. Sidewalk delivery robots (personal delivery devices, PDDs)

**Pennsylvania: PennDOT PDD program (state; 24-hour accident report and quarterly data) (VERIFIED, agency page "Last Updated 10/23/2026")**, https://pa.gov/en/services/penndot/apply-to-operate-a-personal-delivery-device.html:

> "Accident Reporting
> Authorized entities shall report accidents that resulted in bodily injury, death, or damage to property within 24 hours of the crash as prescribed in the PennDOT PDD Operations Policy. Reports should use the Accident Report Form and are submitted via email to [email removed]."

(Accident Report Form PDD-02: https://www.pa.gov/content/dam/copapwp-pagov/en/penndot/documents/public/pubsforms/forms/pdd-02.pdf; the form's fields were not read.)

> "Quarterly Reporting
> Authorized entities operating under Phase 2 shall submit quarterly reports as prescribed in the PennDOT PDD Operations Policy. Reports should use the Quarterly Data Collection Form and are submitted via email to [email removed]. Quarterly reports are completed and submitted within 10 business days after the end of the quarter end date."

The page's table gives due dates of April 10, July 10, October 10 and January 10. Authorized entities listed include Avride (State College, Jan 8, 2025), DENSO (Pittsburgh, Sept 29, 2025) and RIVR (Pittsburgh, Oct 22, 2025). The page says PDDs are "classified as pedestrians". The statute (75 Pa.C.S. § 8513, Act 106 of 2020) was not rendered by the official site (https://www.legis.state.pa.us/cfdocs/legis/LI/consCheck.cfm?txtType=HTM&ttl=75&div=0&chpt=85&sctn=13&subsctn=0), so its exact wording is UNVERIFIED. That page also displayed "A provision of this statute is set to expire in 2026"; which provision expires is UNVERIFIED.

**Los Angeles: LADOT "Personal Delivery Devices (PDD) Rules and Guidelines 2021" (city permit) (VERIFIED text; whether it is still in force in Dec 2026 is UNVERIFIED)**, https://ladot.lacity.gov/sites/default/files/documents/final-personal-delivery-devices-pdd-rules-and-guidelines.pdf (document titled 2021; server timestamp 2026-11-02):

- Reporting: "PDD Operators shall be required to report information, including but not limited to, the following: ... 5. A description of any collisions involving a PDD and any form of traffic or property; 6. The nature and location of any incidents involving theft or vandalism of a PDD; and; 7. The nature and location of any incidents involving the cyber hacking of a PDD's systems." No deadline is stated; data flows through the Mobility Data Specification (MDS) API, and "Required information shall be available to the Department on a 24 hour/ 7 days a week basis."
- Response times: "Operators shall remedy devices parked incorrectly or are inoperable within two hours of being notified by the City." Also: "In emergency situations where the public's safety may be involved, Operators, when notified by the Department, shall deactivate and remove all vehicles within a given area and not re-deploy them until advised to do so by the City."
- **311 close-out duty (directly relevant to a complaints product):** "Operator agrees to be responsible for integrating with and closing out MyLA311 Service Request tickets within the 311 System. Failure to respond to open Service Requests in 311 will be grounds for discipline including but not limited to denying increased fleet sizes, reducing existing fleet size, and/or revoking permit."
- Public contact: "Operators shall provide easily visible contact information, including toll-free phone number and email address, on each Vehicle for the Customers or members of the public to make relocation requests or to report other issues with the vehicles." Also: "All Operators shall provide a mechanism for Customers or for bystanders to notify the Operator that there is a safety or maintenance issue with the Vehicle."
- Other state PDD regimes surfaced by search but NOT read (UNVERIFIED leads): Maryland's PDD pilot (report "by close of business the next business day following any incident"); Washington State RCW 46.75 (report injury or property-damage incidents "to local law enforcement within 48 hours").

### 6e. Drone delivery: FAA and NTSB incident reporting (federal)

**FAA, 14 CFR 107.9 (small UAS, Part 107) (VERIFIED, eCFR "current", read 2026-12-21)**, https://www.ecfr.gov/current/title-14/section-107.9 (last amended 87 FR 75846, Dec. 9, 2022):

> "§ 107.9 Safety event reporting.
> No later than 10 calendar days after an operation that meets the criteria of either paragraph (a) or (b) of this section, a remote pilot in command must report to the FAA, in a manner acceptable to the Administrator, any operation of the small unmanned aircraft involving at least:
> (a) Serious injury to any person or any loss of consciousness; or
> (b) Damage to any property, other than the small unmanned aircraft, unless one of the following conditions is satisfied:
> (1) The cost of repair (including materials and labor) does not exceed $500; or
> (2) The fair market value of the property does not exceed $500 in the event of total loss."

Note: the duty sits with the remote pilot in command, not the company. Drone delivery operators flying under Part 135 have additional obligations not reviewed here.

**NTSB, 49 CFR Part 830 (VERIFIED, eCFR "current", read 2026-12-21)**

- Definition, 49 CFR 830.2 (https://www.ecfr.gov/current/title-49/section-830.2): "Unmanned aircraft accident means an occurrence associated with the operation of any public or civil unmanned aircraft system that takes place between the time that the system is activated with the purpose of flight and the time that the system is deactivated at the conclusion of its mission, in which: (1) Any person suffers death or serious injury; or (2) The aircraft holds an airworthiness certificate and sustains substantial damage." The same section says "the definition of 'aircraft accident' includes 'unmanned aircraft accident'". "Serious injury" includes injury that "Requires hospitalization for more than 48 hours, commencing within 7 days from the date of the injury was received" or "results in a fracture of any bone (except simple fractures of fingers, toes, or nose)" (other limbs of the definition omitted here).
- Immediate notification, 49 CFR 830.5 (https://www.ecfr.gov/current/title-49/section-830.5): "The operator of any civil aircraft ... shall immediately, and by the most expeditious means available, notify the nearest National Transportation Safety Board (NTSB) office, when: (a) An aircraft accident or any of the following listed serious incidents occur: ..." The listed serious incidents include "(6) Damage to property, other than the aircraft, estimated to exceed $25,000 for repair (including materials and labor) or fair market value in the event of total loss, whichever is less."
- Written report, 49 CFR 830.15(a) (https://www.ecfr.gov/current/title-49/section-830.15): "The operator ... shall file a report on Board Form 6120.1/2 (OMB No. 3147-0001) within 10 days after an accident, or after 7 days if an overdue aircraft is still missing. A report on an incident for which immediate notification is required by § 830.5(a) shall be filed only as requested by an authorized representative of the Board."
- Implication: unlike 14 CFR 107.9 (property damage over $500), NTSB immediate notification for a drone with no airworthiness certificate is driven by death/serious injury, or by the listed serious incidents such as property damage over $25,000.

**FAA Part 108 (BVLOS) status.** The NPRM "Normalizing Unmanned Aircraft Systems Beyond Visual Line of Sight Operations" was published Aug 7, 2025: https://www.federalregister.gov/documents/2025/08/07/2025-14992/normalizing-unmanned-aircraft-systems-beyond-visual-line-of-sight-operations (not read in full). Trade press from early December 2026 (e.g. https://uavcoach.com/faa-misses-part-108-deadline/ and https://dronexl.co/2026/12/07/faa-misses-part-108-deadline-white-house-review-150-days/) reports that the final rule had **not** been published and was still under OIRA review after the Dec 7, 2026 statutory deadline. This is a secondary source: UNVERIFIED against the Federal Register. Assume 14 CFR 107.9 and 49 CFR 830 remain the operative drone incident rules as of 2026-12-21.

### Unverified items (section 6)

1. Texas Public Safety Commission FRIP rule text (Title 37 TAC): not read; FRIP update deadline unknown.
2. Texas Chapter 550 general crash duties as applied to AVs: not re-read.
3. Arizona DPS law enforcement protocol of May 14, 2018 (plan content) and any Arizona executive order on crash notification: not read.
4. Nevada NRS/NAC 482A crash-report rules: site blocked automated access.
5. Florida, Georgia, other states, FMCSA: not checked.
6. FAA Part 108 final rule status: from trade press only (not published as of early Dec 2026); not checked against the Federal Register.
7. Pennsylvania statute wording (75 Pa.C.S. § 8513) and the "expire in 2026" provision; the fields of PennDOT forms PDD-01 and PDD-02.
8. Whether LADOT's 2021 PDD Rules and Guidelines are still the operative permit terms in Dec 2026; Maryland and Washington PDD deadlines (search snippets only).

