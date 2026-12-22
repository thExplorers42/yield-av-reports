---
name: prepare-regulator-filing
description: Explain which regulatory filings (NHTSA, California DMV, CPUC) a vehicle report requires and what is due when. Use when someone asks about deadlines, filings, or what to submit to a regulator.
allowed-tools: get-report-analysis create-required-filings list-due-filings
---
# Prepare a regulator filing

Which Car prepares filings; a person submits them on the regulator's portal and records the reference. Each filing is a sub-task of the report with its due date, the rule quoted and, where the regulator has a template, the prepared row attached as CSV.

## For one report

1. Call `get-report-analysis`.
2. List `required` filings with `due` and `why`. Cite each rule with its `rule.cite` and link.
3. List `toCheck` filings: these need a person's judgement first (for example, whether the vehicle was ours or whether damage exceeds $1,000).
4. Summarise `notRequired` in one line each, with the reason.
5. If a filing is `late`, say so plainly: the deadline had passed before the report reached the desk.
6. If a required filing has no `filing` key yet, offer to create it. Call `create-required-filings` only after a clear yes. It skips filings that already exist and submits nothing.

## Across reports

1. Call `list-due-filings`, with `withinDays` when the person asks about a period and `regulator` when they name one.
2. Order by `daysLeft`. Point out filings with `cellsAPersonMustFill` above zero: a person must complete those cells before submitting.
3. `regulatorFiles` are the quarterly files built from the rows. Each is exported from the Filings page in the service project.

## Deadlines to know

- NHTSA 5-Day report: 5 calendar days after notice; weekends and holidays do not extend it.
- NHTSA Monthly report: the 15th of the next month, moved to the next business day.
- DMV Notice of AV Noncompliance (OL 325): 72 hours after receipt, or 24 hours if priority review is marked.
- CPUC quarterly package: 1 May, 1 August, 1 November and 1 February, moved to the next business day.

Never present a deadline that the tools did not return, and never say a filing was submitted unless its record says so.
