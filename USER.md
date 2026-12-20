# USER.md: who Yield is for

Evidence for every claim below is in `research/USER-EVIDENCE.md` (user and city side) and `research/REGULATIONS.md` (the rules), with URLs and dates. Quotes are verbatim.

## The buyer: the operator of a driverless fleet

The legal duties sit with the operator, not with the city. San Francisco says so itself: "The State of California has sole authority to regulate AVs. The City does not have direct regulatory authority over these services" (sf.gov). Austin says "Cities in Texas cannot regulate autonomous vehicles."

The operators most likely to buy run Jira or Jira Service Management already: Zoox (an Atlassian Cloud migration is under way, and 47 of 273 live ads mention Jira), Aurora (Jira, JSM, Confluence), Waabi (JSM), plus May Mobility, Avride, Serve Robotics, Motional, Nuro and Kodiak. Waymo is the weakest prospect, because it builds its compliance tooling in-house on Google tools. No commercial product was found that takes outside reports about AVs and manages them against the regulators' clocks.

## The primary user: the regulatory response lead

The real title is **"Program Manager, Regulatory Response"** (Waymo, posted 2026-11-30, $137,000 to $169,000). The ad describes the job:

> "Lead end-to-end responses to inbound regulatory inquiries, driving intake, triage, investigation, response preparation, and timely submission under tight deadlines."
>
> "Maintain rigorous inquiry intake, tracking, and archival workflows ... to ensure auditability, traceability, and readiness for regulatory scrutiny."

Similar roles exist at other operators. May Mobility's "Lead, Safety Assurance" must "Review SGO incident narratives prior to submission". Motional's "Mission Control Specialist" must "Maintain accurate incident documentation, communication logs, and escalation records". None of these ads names a commercial tool: they say "case management systems", "proprietary incident management platforms" or "internal tools".

### Their day today, for one outside report

1. A report arrives by email, a web form, a city relay, or a deputy chief forwarding a fire crew's form.
2. **Find the vehicle.** The report rarely says which car. Operators ask for "the numerical identifier of the vehicle in question, license plate, and any location information available" (Waymo), or "The VIN or license plate" (Tesla). Without it, the lead or an analyst queries fleet logs (the Waymo ad asks for SQL) by time and place.
3. **Work out what the law requires.** The answer depends on facts that sit in the vehicle's data: Was there contact? Was the driving system engaged? How long did the car stop, and who moved it? Each fact decides a different duty (see below).
4. **Track several clocks at once.** Some are measured in hours, some in days, some run to the end of a quarter.
5. **Write back to the reporter**, if anyone does. Nothing we read shows a response reaching a firefighter, and SF 311 closes every case with the same stock note.
6. **File**, keeping an audit trail of who approved what.

### The duties one outside report can start (California, from REGULATIONS.md)

| Fact in the report or the vehicle data | Duty | Deadline |
|---|---|---|
| A crash is alleged, with injury treated at a hospital, a pedestrian or cyclist struck, an air bag, or a tow-away | NHTSA SGO 5-Day report; the same report to the DMV as a CSV; a copy to the CPUC at the same time | 5 calendar days after **notice**, no weekend extension |
| Any other crash with property damage (with the $1,000 test) | NHTSA SGO Monthly report; DMV CSV | 15th of the next month |
| A police officer's Notice of AV Noncompliance (form OL 325) | Submit it to the DMV, and copy the CPUC at the same time | 72 hours after receipt, or **24 hours** if marked "priority review" |
| The car stopped 2 minutes or more in passenger service and could not proceed without help | One row in the CPUC Stoppage-Incident file, including "Blocking ingress to or egress from a fire station" | Quarterly package (Q4 2026 is due 1 February 2027) |
| The car stopped in a travel lane and had to be retrieved or driven by a person | One row in the DMV Vehicle Immobilization report, including "BLOCKING EMERGENCY VEHICLES/RESPONDER STATION" | Quarterly (31 Mar, 30 Jun, 30 Sep, 31 Dec) |
| Any complaint | One row in the CPUC Incidents-Complaints file | Quarterly package |
| An interaction with first responders | Input to the yearly review of the First Responder Interaction Plan ("updated based on incidents involving interactions with first responders") | Yearly |

Notice is defined broadly: information "from any internal or external source ... including ... consumer or customer reports ... regardless of whether the manufacturer has verified those facts." **An outside report can start the 5-day clock the moment it arrives.** That makes intake a compliance step, not a courtesy.

## The reporters (free users)

- **Firefighters and paramedics.** The single strongest finding is from a San Francisco Fire Suppression Captain, Kenneth C. Cordero (SF Standard, 2026-07-10): "I have stopped completing these forms because I have been told to include information that I do not have." SFFD staff "often do not have the time or capacity to note the license plate numbers". SFFD Chief Patrick Rabbitt: "Waymo is frequently now blocking our fire stations from access."
- **Police officers.** Since 1 July 2026 they can issue a Notice of AV Noncompliance (form OL 325) to the manufacturer, which starts a 72-hour or 24-hour clock.
- **City staff.** Austin staff compile reports and relay them "to the appropriate operators" through a different email or form for each company. In Austin, 161 of 379 logged reports (42.5%) came from police, fire, EMS or school police.
- **Residents.** San Francisco received 1,187 AV complaints through 311 between 10 April 2025 and 19 December 2026. All 1,163 closed cases carry the same note, "Comment Noted - This report has been logged and will help the City collect data on incidents involving autonomous vehicles.", closed a median 7.8 days after filing. 239 name no operator and 9 more say "unknown".

What reporters reliably have: the time, the place (a corner, an address, their own station), what happened, and their own unit. What they often lack: the plate, the fleet number, sometimes even the company.

## The insight: who does the work, and when

Today the **reporter** does the identification work, at the scene, at the worst possible moment, and the **operator** does the reporting work later, often against the clock. Yet the operator already holds the answer to "which car?": every one of its vehicles logs where it stopped, for how long, and who moved it.

Yield moves the work:

- **The reporter writes one sentence.** No plate, no fleet number, no form.
- **The operator's own vehicle data identifies the car,** at intake, with the evidence shown.
- **The duties are worked out at intake,** which is when the legal clock starts anyway, from the facts in the report plus the vehicle data, with each rule quoted.
- **The reporter gets an answer with substance**, and the city sees the outcome instead of "Comment Noted".

## Design implications we hold ourselves to

- Never require a plate or fleet number from the reporter.
- Show where every fact came from: the reporter's exact words, the vehicle event, or the rule text.
- Never decide a legal duty silently. Show each duty, why it applies, and why the others do not, and let a person confirm.
- Give every reporter an acknowledgement and an outcome.
- Treat reports as "reported, not validated", as Austin labels its log. Show 311 locations to the block, not the door.

## Out of scope

- Live operations: the 30-second emergency line, two-way voice and the 2-minute geofence directive are real-time duties handled by the operator's remote operations tools. Yield records them but does not control vehicles.
- Filing with regulators. No regulator offers a filing API (NHTSA's SGO portal is web-only), so Yield prepares the rows and files, and a person submits them and records the reference.
