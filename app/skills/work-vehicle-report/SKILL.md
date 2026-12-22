---
name: work-vehicle-report
description: Work one outside report about a driverless fleet vehicle from start to finish - find the vehicle, get it confirmed, create the regulatory filings and draft the reply. Use when someone asks to handle, work, process or finish a vehicle report.
allowed-tools: get-report-analysis confirm-vehicle-match create-required-filings draft-reporter-reply
---
# Work a vehicle report from start to finish

Do one step at a time. After each step, say what changed and offer the next one. Skip steps that are already done.

1. **Find the vehicle.** Call `get-report-analysis`. Say what the reporter said and the best match with its evidence.
   - `state: confirmed`: go to step 3.
   - `no vehicle of ours found`: say what was searched, then go to step 3 for any required filings, or step 4.
2. **Confirm it.** Ask "Confirm TW-0412 for AVR-12?". Call `confirm-vehicle-match` only after a clear yes.
3. **Create the filings.** List each required filing that has no `filing` key, with its deadline and why it applies. Ask "Create these 3 filings?". Call `create-required-filings` only after a clear yes. Give the new keys and any open cells.
4. **Draft the reply.** Call `draft-reporter-reply` and show the draft. Say it is not sent: a person sends it from the report panel.

A yes to one step is not a yes to the next. If a tool returns `error`, relay it and stop.

## Never

- Never call a write tool without a clear yes to that exact step.
- Never say a filing was submitted to a regulator, or that a reply was sent.
