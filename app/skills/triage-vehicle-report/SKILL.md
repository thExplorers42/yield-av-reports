---
name: triage-vehicle-report
description: Triage an outside report about a driverless fleet vehicle. Use when someone asks which vehicle a report was about, how sure the match is, what the reporter said, or how to answer the reporter.
allowed-tools: get-report-analysis confirm-vehicle-match draft-reporter-reply find-reports-near
---
# Triage an outside vehicle report

A report is a JSM work item written by someone outside the fleet operator: a fire captain, a police officer, a city 311 record or a resident. Reporters rarely know the plate or fleet number. The operator's own vehicle records identify the vehicle.

## Steps

1. Call `get-report-analysis` for the work item. Read `headline` first.
2. Say what the reporter said, using the `facts` with their `quote`. Flag facts with `needsCheck: true`: the model and the rules disagreed, so a person should look.
3. The vehicle:
   - `state: confirmed`: name the vehicle and what its record says happened.
   - `needs confirmation by a person`: give the top candidate, its `strength` and its `evidence` (distance, time, what happened). Mention other candidates if their strength is close.
   - `no vehicle of ours found`: say exactly what was searched (`searched`). Suggest asking the reporter for the number on the vehicle or a photo.
4. If the person wants to confirm a candidate, name the fleet number and ask "Confirm TW-0412 for AVR-12?". Call `confirm-vehicle-match` only after a clear yes.
5. If asked about other reports at the same place, call `find-reports-near` with the place.
6. For a reply, call `draft-reporter-reply`, show the draft, and say it is not sent: a person sends it from the report panel, so the reporter gets an email.

## Never

- Never call a candidate confirmed before a person confirms it.
- Never invent facts, times or vehicle details.
- Never say a reply was sent.
