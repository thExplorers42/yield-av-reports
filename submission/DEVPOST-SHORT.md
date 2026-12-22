# Which Car

No plate, and the robotaxi still gets caught.

## The problem

A driverless car blocks a fire station, and the company asks the crew for a plate or fleet number they rarely have. San Francisco's 311 city hotline got 1,187 complaints about driverless cars from April 2025 to December 2026, and every closed one got the same "Comment Noted" reply.

## What it does

- A fire captain writes one sentence, and 17 seconds later the app names the likely car.

![A one-sentence report in Jira with the matching car named](devpost/gallery-1-one-sentence.png)

- It shows why that car fits, using the time and place in the company's own records.

![A strong match with its reasons listed](devpost/gallery-2-match-evidence.png)

- A person approves each big step: the car, the official reports and the reply.

![Three windows that ask before anything happens](devpost/gallery-3-asks-first.png)

- It fills in the files that state regulators (the agencies that make the rules) need, with due dates.

![The filings page: every filing, its deadline and its report](devpost/gallery-4-filings.png)

- You can also ask an AI helper in Jira's chat which car it was, and it checks with you before it saves anything.

![The AI helper explaining a match and asking for approval](devpost/gallery-5-rovo-agent.png)

The car company and its cars in these pictures are made-up sample data.

## How it's built

It runs on Forge, Atlassian's platform for apps inside Jira. AI only picks the facts out of the report; ordinary tested code finds the car and works out which official reports are due.

![How a report moves through the app](devpost/diagram-architecture.png)

## Try it

- [Install the app](https://developer.atlassian.com/console/install/5fea41b1-4b21-4461-aa39-59edcbe3d0b1?signature=AYABeOBN9KelvCGZNVjJqJ%2FR4iQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFnccKj5JR9uzLHnoynW99H%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7xKaVxm%2FBJECmMwTMcxaF4Vp1LQ9rvBWFE1e7e7%2FdYemz5Q8SiZWOqMhJ%2FO2i5rURDILmLo83f39ayuFsGDHByb4%3D&product=jira) (it needs Jira Service Management, Jira's help desk)
- [Code on GitHub](https://github.com/thexplorers42/yield-av-reports)
- To let outside AI tools use the app (through MCP, a shared way for AI tools to connect): admin.atlassian.com → Apps → Sites → your site → Connected apps → Which Car → View app details → Expose tools to MCP-compatible apps → Enable.

## Category and bonus

Category: Apps for Specialized Industries. Bonus: Best app with Atlassian MCP. The car company's own system sends a stop to the app through MCP, and seconds later the captain's report names the car. It works from any MCP client: we did the same check-in with Claude Code. The app also has a Rovo agent that works a report with you, asking before each change.
