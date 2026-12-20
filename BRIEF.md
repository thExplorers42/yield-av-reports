# Idea brief: Public and first-responder reports about autonomous vehicles
- **Folder:** apps/robotaxi-reports
- **Assigned Jira project keys:** AVR (plus AVR2 if needed)
- **Likely category:** Specialized Industries (automotive). Decide.

## The pain
Fire departments, residents and cities report robotaxis that block emergency vehicles, stall or misbehave. The reports go nowhere. Meanwhile operators juggle several reporting obligations, each with its own deadline:
- NHTSA Standing General Order: crash reports with 1-day, 5-day and monthly deadlines
- California DMV: 5-day reports and monthly templates
- CPUC: quarterly reports

Evidence:
- SF's emergency management director says firefighters became "default roadside assistance".
- A San Francisco 311 dataset of autonomous-vehicle complaints has **1,187 reports, 1,163 closed with a stock note** ("Comment Noted…") and no recorded operator response.
- A San Francisco fire captain "stopped completing these forms".

Files: ../../codegeist-context/research/round4-physical-ai/4-field-mobility/SUMMARY.md, voices.csv, data.md.

## Pitch line (video only)
"A robotaxi is blocking a fire truck. Today you call 311 and nothing happens. Here, the company gets it in seconds and the clock is visible."

## Starting direction
**Reimagined:** every report gets a real, timely response, and one incident fills every regulator's requirement.
1. **Fire departments, residents and city staff** report through a JSM portal or email. Emergency reports take a fast lane.
2. **The agent triages each report:**
   - it identifies the vehicle and location
   - it decides which regulatory reports the incident triggers
   - it pre-fills them
   - each deadline is a JSM SLA
3. **The operator responds,** and the reporter and the city see the close-out.
4. **Optionally, the city's system and the operator exchange reports agent-to-agent,** via `rovo:agentConnector` or MCP, but only if it stays simple and real.
5. **A Rovo agent and MCP tools.**

## Real data leads (already verified)
- **SF 311 "Autonomous Vehicle Complaints":** data.sf.gov dataset vw6y-z8j6, Socrata JSON/CSV API. Check the licence on the dataset page.
- **NHTSA SGO ADS crash reports:** static.nhtsa.gov/odi/ffdd/sgo-2021-01/SGO-2021-01_Incident_Reports_ADS.csv. 2,008 rows × 116 columns, with narratives, public domain.
- **CA DMV AV reporting memo** (AVIM 2026-001A) for the template schema.

## Award fit
- **Category:** automotive.
- **Bonus:** Best Agents (agentConnector is rarely used), or MCP.

## Watch out
- **Buyer realism.** Only a few operators exist. Decide whether the customer is the operator or the city, and justify it with evidence. Consider whether the same product serves any autonomous fleet (delivery robots, drones).
- Don't fabricate operator responses as real. The demo responses are synthetic and labelled; the complaints are real.
- Handle personal data and location responsibly.
