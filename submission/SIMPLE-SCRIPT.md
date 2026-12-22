# Which Car: the simple script (about 2 minutes)

This replaces the voice-over in [SHOOT-SCRIPT.md](SHOOT-SCRIPT.md). Prep, reset, backup steps and the YouTube text are still there.

| Say | Show and do |
|---|---|
| "Hey, I'm [name]. Imagine I work at Tollwind, a robotaxi company. When someone complains about one of our cars, it lands on my desk." | You on camera |
| "Today a fire captain wrote in. One of our cars had stopped right across the station's doors, and the fire engine couldn't get out on a call." | [post.html](shoot-props/post.html) for 3 seconds, then [inbox.html](shoot-props/inbox.html), pointer on the captain's first message. Caption on both: *Re-enactment* |
| "We asked for the plate number. But nobody stops to write down a plate in the middle of an emergency. And without it, how do we know which car it was?" | Same inbox: pointer on "We can't process your report without", then on "Nobody wrote down a plate". On "which car it was", cut to [tracker.html](shoot-props/tracker.html), pointer on *TW-0388 ???* |
| "That's why we built Which Car. It lives inside Jira, and all it needs is the captain's own sentence: where, when, and for how long. So far, no car fits." | [Title card](cards/title.png), then the captain's report in Jira. Scroll to the **Which Car** panel and hold on *No fleet vehicle was there* |
| "Then our cars' own system sends in a stop, through Atlassian's MCP server. That's how outside software can talk to Jira. And it matches the captain's report." | Terminal: type `node scripts/fleet-checkin.mjs`, press Enter, hold on *It may explain report AVR-…*. Back in Jira, reload the report |
| "Same place, same time. Here's where it stopped: right across the station's driveway." | **Vehicle** tab: hold on the map, click **Aerial**, hold. Then **Show the evidence** |
| "I ask our Rovo agent how sure it is, and it tells me why this is the car. I say yes, and it still checks with me before it saves anything." | **Ask Rovo** → new chat → pick **Which Car** → type `Which vehicle was this report about, and how sure is the match?` Then type `Yes, that is the one. Please confirm TW-0412 as the vehicle for this report.` → **Confirm selected** |
| "In California, robotaxi companies have to report stops like this to the state. Which Car works out which reports we owe and when they're due, and prepares them from our records. I check them before they go anywhere." | Close Rovo, reload. **Filings** tab → **Create filings** → **Create filings**. Then sidebar → **Which Car filings**, hold on the deadlines |
| "And the captain gets a real answer: which car it was, what happened, and that we're reporting it. I read it first, then I send it." | Back on the report: **Reply** tab, hold on the draft → **Send reply** → **Send reply**, hold on *Reply sent* |
| "Which Car. No plate, and the robotaxi still gets caught." | [End card](cards/end.png) |
