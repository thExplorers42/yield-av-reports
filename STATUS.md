# STATUS.md

**Phase:** 5 of 8, build. Planning phases 1 to 4 are done (2026-12-21).

## Done
- Phase 1, USER.md: the buyer is the operator. The primary user is the regulatory response lead (a real Waymo job title, quoted). Reporters use the desk free. Evidence is in research/USER-EVIDENCE.md.
- Phase 2, DATA.md: real data is downloaded and profiled.
  - SF 311 AV complaints (PDDL).
  - NHTSA SGO ADS reports (public domain).
  - DataSF streets, intersections and fire stations (PDDL).
  - Regulator templates (verified in research/REGULATIONS.md).
  - Austin's log, for testing only.
- Phase 3, JUDGING-PLAN.md: category Specialized Industries; bonus targets Best MCP and Best Agents.
- Phase 4, SPEC.md: golden journey, screens, modules, data model, and what is not built.
- Built so far (all with node tests, 63 passing; `cd app && npm test`):
  - Local SF geocoder (`app/src/lib/geo.js`). Measured against real 311 coordinates: addresses median 14 m, corners median 0 m.
  - Time windows from the reporter's words (`time.js`), the rules extractor (`extract.js`; every quote is verbatim on all 378 real Austin reports), the vehicle matcher (`match.js`; place, time, kind and duration, with reasons in words).
  - Duty engine (`duties.js`): NHTSA 5-Day and Monthly, DMV collision, OL 325, immobilization, CPUC stoppage and complaint rows, CPUC copies, the First Responder plan note. Each duty quotes its rule with section and link, and says why not when it does not apply. Federal-holiday business days, CPUC and DMV quarter dates.
  - Regulator rows (`rows.js`): exact template headers for CPUC Stoppage-Incident (29) and Incidents-Complaints (50), DMV Vehicle Immobilizations (11) and OL 325 (38); each cell says where its value came from or that a person must fill it. Census tract and ZIP from DataSF boundaries (`areas.js`).
  - Analysis pipeline (`analyze.js`) and reply drafting (`reply.js`); demo fleet and scenarios generated relative to now (`demo.js`); 40 real 311 records for replay (`data/sf311-replay.js`).
  - The skeleton Forge app is registered, deployed and installed on the demo site; `forge lint` is clean.

## Next
1. Forge backend: storage for fleet and events; product trigger that analyses new reports (model, with the rules as fallback); confirm, reject, correct; filings as sub-tasks with the CSV attached; reply as a JSM comment.
2. UI Kit screens: issue panel, Filings queue page, setup admin page.
3. Rovo agent, actions and skills; MCP server and SKILL.md.
4. Deploy, create the AVR desk, then run the golden journey and the variants end to end.

## Blockers
None yet; see BLOCKERS.md for human-only steps.

## Buddy watch
The SQE thread (supplier-quality, account shi) was checked at 23:46 UTC and 00:08 UTC: running.
