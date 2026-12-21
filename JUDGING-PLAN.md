# JUDGING-PLAN.md: working backwards from the five criteria

Criteria (20% each; tie-break order Tech, Design, Impact, Innovation, Presentation) come from `codegeist-context/JUDGING.md`. Each row names the proof a judge will see, not an intention.

## Targets

- **Category: Apps for Specialized Industries.** A physical-world, regulated workflow (driverless fleets and public safety) on native JSM objects. Past winners in this category put physical work on Jira/JSM objects with seeded data and a Rovo agent.
- **Bonus prizes (a project can win one; we qualify for two):**
  1. **Best app with Atlassian MCP** (`rovo:mcp`). The MCP tools are on the main path, not bolted on: the fleet's systems record vehicle events through `record-vehicle-event`, and analysts query the desk from any MCP client. We also ship an open `SKILL.md` for third-party agents, which this prize explicitly invites.
  2. **Best Agents** (`rovo:agent` plus reusable `rovo:skill` and `action` modules). The agent works inside the report: it explains a match, drafts the reply to the reporter, and lists what is due. Its actions are reusable by other agents.
- **Not targeted:** Teamwork Graph (no natural fit for this flow; adding one would be a forced feature). Marketplace listing: publishing is the user's call; what it takes, and the trap that a listed app loses its console install link, is in DONE.md.

## Criterion by criterion

| Criterion | What a judge sees (proof) | Risk and mitigation |
|---|---|---|
| **Technological Implementation** | A non-trivial pipeline that works on a fresh install: Forge LLM fact extraction with code-checked quotes (and a rules fallback); a local geocoder with measured accuracy on real data (addresses median 14 m, corners median 0 m, n=930); a vehicle matcher with reasons; a duty engine that encodes NHTSA, DMV and CPUC rules with tests against the quoted rule text; regulator-exact CSV exports; product triggers, an issue panel, a queue page, an admin page, a Rovo agent, skills, actions and an MCP server. `forge lint` clean, unit tests, and `forge logs` showing the agent and the MCP tools invoked. | Shallow-wrapper risk: avoided because the core logic is our own code with tests. Fresh-install risk: one-click setup creates the desk; tested on a clean project. LLM quota or billing risk: the rules fallback keeps the flow working. |
| **Design** | One calm, native flow. The report shows three things in Atlassian Design System components: what the reporter said (with their words highlighted), which vehicle (with the evidence and Confirm/Not this vehicle), and what this report requires (each duty with its rule, deadline and "why not" for the others). Empty, loading and error states are written. Native JSM does the rest: portal, email channel, queues, SLAs, organizations, sub-tasks. | Too much text in the panel: the UI pass trims each section to one line plus a "Show evidence" expander. No gimmick names: the UI says "Vehicle", "Filings", "Reply to reporter". |
| **Potential Impact** | Measured pain from real data: 1,187 SF 311 AV complaints, every closed one with the same "Comment Noted" note, median 7.8 days. A named, real role (Waymo's "Program Manager, Regulatory Response", $137k to $169k) and a real reporter quote ("I have stopped completing these forms because I have been told to include information that I do not have"). Real duties with real clocks: 5 calendar days (NHTSA), 72 or 24 hours (DMV OL 325), quarterly rows (CPUC, DMV). Before and after: the reporter's identification step and the analyst's log search are removed; duties are known at intake instead of at quarter end. | Small buyer pool: say so plainly, and show the same desk fits AV trucks, delivery robots and other driverless fleets that already run Jira (Zoox, Aurora, Waabi, May Mobility, Serve). No invented numbers: every figure in README and video is from DATA.md or USER.md. |
| **Innovation** | The approach, not a gimmick: **the reporter stops doing the identification work, because the operator's own vehicle data does it.** The work moves to whoever already holds the answer, and to the moment the law's clock starts. The same matching also runs the other way: when a vehicle event arrives, Yield finds the reports it explains. Not a "summarise ticket" bot and not a dashboard. | Judges may read it as "ticket triage": the demo shows the vehicle match and the duty list in the first 30 seconds of the product part. |
| **Presentation** | A 3-minute story-first film: a fire crew blocked at its own station door, the captain's quote, the 311 "Comment Noted" wall; then one sentence from the captain becomes a matched vehicle, three filings and a real answer, in one take. Architecture diagram, README with judge install steps (including enabling the MCP tools), Devpost text. | The story-first-demo-film skill drives the script. Synthetic parts are labelled on screen. |

## Proof checklist for DONE.md

- [ ] Fresh install on a clean project: setup creates the desk; the golden journey runs with no errors.
- [ ] `forge lint`: no issues.
- [ ] `forge logs` lines showing: the Rovo agent's actions invoked; an MCP tool invoked; the product trigger processing a new report; the LLM extraction (or its fallback, with the reason).
- [ ] Unit tests pass: geocoder, time parsing, extraction (including the Austin real-text set), matcher, duty rules, CSV exports.
- [ ] UI pass done: every screen has its empty, loading and error states, and real data.
- [ ] Submission kit drafted: README, judge install steps (MCP enablement stated), Devpost text, 3-minute script, architecture diagram.
