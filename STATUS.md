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
- Built so far:
  - Local SF geocoder (`app/src/lib/geo.js`) with 11 unit tests. Measured against real 311 coordinates: addresses median 14 m, corners median 0 m.
  - The skeleton Forge app is registered, deployed and installed on the demo site; `forge lint` is clean.

## Next
1. Libraries with tests: time-window parsing, rules extractor (tested on Austin's real text), vehicle matcher, duty engine (NHTSA, DMV, CPUC), CSV rows.
2. Forge storage for the fleet and its events; synthetic demo fleet generator; 311 replay.
3. Product trigger to analyse new reports; issue panel; setup admin page; Filings queue page.
4. Forge LLM extraction with quote checks; Rovo agent, actions and skills; MCP server and SKILL.md.
5. Deploy, create the AVR desk, then run the golden journey and the variants end to end.

## Blockers
None yet; see BLOCKERS.md for human-only steps.

## Buddy watch
The SQE thread (supplier-quality, account shi) was checked at 23:46 UTC: running.
