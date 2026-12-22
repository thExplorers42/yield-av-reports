# Shoot script: Which Car (about 2:48)

Record it top to bottom. **Say** is the voice-over, word for word. **Do** is what to click. Every product shot is the production install.

**The story in one line:** a driverless car blocked a fire station, nobody got the plate, and the car's own records knew which one it was.
**Who:** you run the vehicle report desk at Tollwind, an invented robotaxi company. The captain, the resident and your colleagues are invented too.
**The line to remember:** "They didn't know which car it was. The car did."
**Don't give away early:** the number TW-0412. Keep it out of the title, the thumbnail and the opening.

## Timing

| # | Time | Beat | Picture | Voice starts |
|---|---|---|---|---|
| 1 | 0:00–0:08 | A car across the doors | Prop 1: the post, on a phone | "There's a car across the fire station's doors." |
| 2 | 0:08–0:20 | "What was the plate?" | Prop 2: the inbox | "The captain reports it." |
| 3 | 0:20–0:28 | My spreadsheet | Prop 3: the tracker | "Now it's my problem." |
| 4 | 0:28–0:38 | One sentence, no car | `cards/title.png`, then the request in Jira | "This is Which Car, in Jira." |
| **5** | **0:38–0:58** | **The car turns itself in (MCP)** | **Terminal, then the report resolving** | **"Then the fleet's own system checks in."** |
| 6 | 0:58–1:18 | The reveal | The map and timeline | "One car was there." |
| 7 | 1:18–1:38 | Rovo asks first | Rovo chat | "I ask our Rovo agent how sure it is." |
| 8 | 1:38–2:00 | What the law wants | Filings tab, then the filings page | "Now it can work out what we owe." |
| 9 | 2:00–2:20 | A real answer | Reply tab, then the email | "And the captain?" |
| 10 | 2:20–2:32 | The city's answer | Real 311 data | "Residents tell the city, too." |
| 11 | 2:32–2:48 | Close | Email, architecture, end card | "They didn't know which car it was." |

**Shot 5 is the hero.** It shows our bonus prize, Best app with Atlassian MCP, with real output inside the first minute. Protect its 20 seconds and never let it start after 0:40.
Running long? Cut shot 10 first, then the *Show the rule* click in shot 8, then shot 3. Never cut 5, 6 or 9.

---

## Part 1. The pain today (28 s)

Put a small caption in the lower left on shots 1 to 3: **Re-enactment**. All captions and on-screen quotes: text `#292A2E` on a white box with an 8 px corner and a 1 px `#DDDEE1` border, in Atlassian Sans or the system font ([THEME.md](THEME.md)).

The props are staged. What they show is real:
- Operators ask first responders for the vehicle's "numerical identifier" and "license plate" (Waymo's guide), or "The VIN or license plate" (Tesla's plan).
- A San Francisco fire captain stopped filling in the forms because of it ([SF Standard, 10 July 2026](https://sfstandard.com/2026/07/10/waymo-robotaxi-emergency-response/)).
- The forwarded emails and the spreadsheet are our guess at the operator's side. No source describes them, so don't call them typical.

More quotes: [USER.md](../USER.md) and [research/USER-EVIDENCE.md](../research/USER-EVIDENCE.md).

All three props take the time from the address. Use the time in your raised report (prep step 4), in 24-hour form: `post.html?t=19:40`.

### Shot 1 · The post (0:00–0:08)
**Say:** "There's a car across the fire station's doors. Nobody's in it. And the engine has a call."

**Prop 1:** [shoot-props/post.html](shoot-props/post.html). A resident, Nadia R., posts a photo (AI-generated, already in the file). The scene is in daylight, so film it with a daytime report:

| Who | Message |
|---|---|
| Nadia R. | There's a robotaxi parked across the FIRE STATION doors. Nobody in it. The engine can't get out. It's just sitting there blinking 😳 |
| Jo T. | who do you even call for this |
| Marcus | did you get the plate? |
| Nadia R. | I was looking at the FIRE ENGINE. not the plate |

**Film:** a phone in your hand in a dim room, filmed by a second phone. Hold on the picture for 3 s, then scroll slowly to "did you get the plate?"

### Shot 2 · The inbox (0:08–0:20)
**Say:** "The captain reports it. And the company writes back: what was the plate?" (pause) "They were trying to get a fire engine out."

**Prop 2:** [shoot-props/inbox.html](shoot-props/inbox.html), full screen on the laptop. A forwarded thread, *FW: FW: RE: Vehicle blocking Station 7 (URGENT)*:

| Who | Message |
|---|---|
| Captain, Station 7 | One of your cars sat across our apparatus bay doors for about 8 minutes. Engine 7 couldn't get out on a call. Which car was it, and what are you doing about it? |
| Tollwind Support (automatic reply) | We can't process your report without: **license plate, VIN or vehicle number.** |
| Captain, Station 7 | We were trying to get a fire engine out. Nobody wrote down a plate. |
| Priya, Fleet Ops → You | FYI. not one of mine I think?? can you check. also legal is asking if we have to report this to someone |

**Film:** screen recording. Rest the pointer on "We can't process your report without", then on the captain's answer.
**On-screen quote, last 5 s:** *"I have stopped completing these forms because I have been told to include information that I do not have."* San Francisco fire captain, quoted by the SF Standard, July 2026.

### Shot 3 · The spreadsheet (0:20–0:28)
**Say:** "Now it's my problem. One car, three different guesses, and nobody knows if we have to tell the state."

**Prop 3:** [shoot-props/tracker.html](shoot-props/tracker.html), full screen. It looks like *AV complaints FINAL v3 (use this one)*. The top two rows are the same incident with different vehicles (*TW-0388 ???* and *TW-0107 or 0233*). Other cells say *due when??*, *MISSED?* and *Dan knows*.
**Film:** screen recording. Move from *TW-0388 ???* down to *TW-0107 or 0233*, then across to *due when??*. All the guesses are wrong; that pays off in shot 6.

---

## Part 2. The golden journey (production)

### Shot 4 · One sentence, no car (0:28–0:38)
**Say:** "This is Which Car, in Jira. The captain's one sentence is enough: where, when, how long. But no car fits it yet."

**Before rolling:** raise the report (prep step 4) and wait 20 s for it to be read.
**Do:**
1. **Title card**, [cards/title.png](cards/title.png), 2 s. It is the app's own map with no vehicle found yet.
2. The request: hold 3 s on its title, the captain's sentence.
3. Scroll to the **Which Car** panel. Hold 3 s on *No fleet vehicle was there*.

### Shot 5 · The car turns itself in (0:38–0:58) · *Atlassian MCP, our bonus prize*
**Say:** "Then the fleet's own system checks in, from outside Jira. A stop: this car, this corner, these minutes." (pause for the answer) "And Which Car knows whose report that was."

**The fleet's system:** `scripts/fleet-checkin.mjs`, a small program in a terminal. It calls the app through the Atlassian MCP server and prints the answer. Run on production on 22 December, it answered in 4.5 s.
**Do:**
1. In the terminal, type `node scripts/fleet-checkin.mjs` and press Enter. Leave the wait in: it is short, and it is real.
2. Hold 5 s on the answer: *It may explain report AVR-…*, then the evidence ("Stopped 73 m from Fire Station 7").
3. Back in Jira, reload the report. Hold 4 s on *Next: Confirm the vehicle: TW-0412 is a strong match*.

**Caption:** *A write over the Atlassian MCP server. Real output.*
**What it should look like:** [gallery-0-mcp.png](devpost/gallery-0-mcp.png), made from the same three steps.
**Extra take, if there is time:** `node scripts/fleet-checkin.mjs TW-9999`. The app refuses and stores nothing, because that car is not in the fleet.

### Shot 6 · The reveal (0:58–1:18)
**Say** (slower): "Same place. Same minutes." (pause on the map) "One car was there. TW-0412." [T-W, oh four one two] (click Aerial) "Right across the driveway. Stopped for nine minutes. Not one of our guesses."

**Do:** on the **Vehicle** tab, hold 4 s on the street map without moving. On "TW-0412", click **Aerial**, and hold 5 s on the photo: the car is on 19th Street, across the station's driveway. Rest the pointer on its bar in the timeline, inside the reported time. Click **Show the evidence** and hold 3 s.
**Check:** say "nine" only if the panel shows it; it did in our test. The evidence says 73 m, because the city's map point for the station is in the middle of its yard, not at its driveway. Don't say a distance.
**Label:** the photo says *USGS and USDA, May 2022* in its corner. Keep that in frame; it is not a live picture.
**Sound:** drop the music here.

### Shot 7 · Rovo asks first (1:18–1:38) · *Rovo agent*
**Say:** "I ask our Rovo agent how sure it is. It shows me the evidence. I say yes. And it still asks before it writes anything."

**Do:**
1. On the same request, click **Ask Rovo**, start a new chat, open the agent switcher and pick **Which Car**.
2. Type exactly: `Which vehicle was this report about, and how sure is the match?`
3. Wait about 12 s (cut). Hold 4 s on the answer.
4. Type exactly: `Yes, that is the one. Please confirm TW-0412 as the vehicle for this report.`
5. On Rovo's card, *Please review · Confirm vehicle match*, hold 2 s, then click **Confirm selected**.
6. Wait for the answer (cut), close Rovo and reload the page.

**If Rovo is slow or refuses:** click **Confirm vehicle** in the panel, then **Confirm vehicle** in the dialog. Retake Rovo later on another report.
**Crop:** the agent may add a note that Tollwind's data is synthetic. Leave it in if it shows.

### Shot 8 · What the law wants (1:38–2:00)
**Say:** "Now it can work out what we owe. Three filings, each with its rule and its deadline. Fixed rules decide that, not the AI. And each one is already a row in the regulator's own format."

**Do:**
1. **Filings** tab: hold 3 s on the three rows.
2. On the DMV row click **Show the rule**. Hold 2 s.
3. Click **Create filings**, then **Create filings** in the dialog.
4. Sidebar → **Which Car filings**. Hold 4 s on the deadline timeline.
5. **Review row** on the new CPUC stoppage filing. Hold 3 s on the column that says where each value came from.

### Shot 9 · A real answer (2:00–2:20)
**Say:** "And the captain? The reply is written from confirmed facts only. I read it. I send it." (silence while the email opens)

**Do:**
1. On the request, **Reply** tab. Hold 3 s on the draft.
2. Click **Send reply**, then **Send reply** in the dialog. Hold on *Reply sent*.
3. Film the phone: the email arrives; open it; hold 4 s on "Our vehicle TW-0412 was stopped at Fire Station 7".

**If the email doesn't arrive in rehearsal:** film the captain's page on the help center instead: `/servicedesk/customer/portal/27/AVR-…` on the site, with your report's key. It shows the report and the full reply. Your name shows as the sender, so blur it. Use the same picture in shot 11.

### Shot 10 · The city's answer (2:20–2:32) · real data, no "Re-enactment" caption
**Say:** "Residents tell the city, too. Eleven hundred complaints closed. Every one with the same two words." Let the viewer read them.

**Do:** data.sfgov.org → *311 Cases* → filter *Service Name* to **Autonomous Vehicle Complaints**. Show only the *Status Notes* column, and hide every address and company column. Scroll down the column of **Comment Noted**.
**Caption:** *1,163 closed complaints. San Francisco 311, April 2025 to December 2026.*

---

## Part 3. The close (16 s)

### Shot 11 (2:32–2:48)
**Say:** "They didn't know which car it was." (beat) "The car did. Now they do too."

**Do:**
1. Hold the email, 5 s.
2. [diagrams/architecture.png](diagrams/architecture.png), full screen, 5 s, no voice.
3. **End card**, 4 s: [cards/end.png](cards/end.png). The same map, now with the vehicle found, plus the app name and the repo address.

---

## Prep checklist

1. [ ] **Reset the demo:** `node scripts/film-prep.mjs reset` lists every report raised after AVR-49; add `--yes` to delete them with their filings. The desk is then back to AVR-41 to AVR-49. Run it after each rehearsal and once more after filming. Don't raise a report you want to keep on this desk.
2. [ ] **Fleet:** Settings (⚙) → Marketplace apps → **Which Car setup**. The top line says *Which Car is ready*.
3. [ ] **Reporter you can read mail for:** setup → **Raise a report** → *Reporter*. Email: a plus-address of your own (`you+captain7@…`). Name: `Captain, Station 7`. Click **Add reporter** (or **Change reporter**, then **Save reporter**). Don't film this. The arrival of the reply email has not been tested, so test it in rehearsal.
4. [ ] **Raise the report, just before filming:** in the repo folder run `node scripts/film-prep.mjs raise` (add the reporter's name or email if you used another). It raises the captain's report with no car behind it, and prints its key and what to run in shot 5 (use `node scripts/fleet-checkin.mjs`; the message for Claude Code is not needed for the film). Don't use setup's *Blocked fire station* for the film: that one brings its car along, so shot 5 would have nothing to do. Wait 20 s, then open the report. Use the time in its sentence for the props.
5. [ ] **MCP switch on:** `../tools/mcp-enable "Which Car"`, or admin.atlassian.com → Apps → Sites → your site → Connected apps → Which Car → View app details → Tools → **Enable tools**. It was on at the last check, on 22 December.
6. [ ] **MCP client:** already signed in on this Mac (`../tools/mcp-client`). Rehearsing shot 5 once proves it still is. If it asks to sign in again, approve it as an admin of the AVR desk, and never record that page: it shows your email.
7. [ ] **Tours:** open the panel, the filings page and setup once and close each tour, so none appears mid-shot.
8. [ ] **Rovo:** run shot 7 once on a rehearsal report. It passed on production on 22 December ([proof](proof/rovo-whole-report.txt)).
9. [ ] **Screen:** 1920 × 1080, browser full screen, zoom 110%, light theme, sidebar collapsed (open it for shot 8), one tab. Do Not Disturb on, on the laptop and the phone. Terminal font 20 pt or larger.
10. [ ] **Privacy:** your name shows as the person who confirmed and sent; the site address shows in the address bar and in the email. Film full screen without the address bar, and blur the name, avatar, email address and site address in the edit.
11. [ ] **Props:** open all three with the right `?t=`.
12. [ ] **Rehearse:** `node scripts/film-prep.mjs rehearse` raises a practice report at another corner. After every rehearsal and every take, run `node scripts/film-prep.mjs reset --yes`. It deletes the report and moves its stop out of the way, so the next one starts with no car. No waiting is needed between takes.

## Recording tips

- **Screen:** QuickTime (File → New Screen Recording) or OBS at 1920 × 1080, 30 fps. **Phone shots:** held sideways, 1080p.
- **Voice:** record it separately in a quiet, soft-furnished room, 15–20 cm from the mic, peaks at −12 to −6 dB. Read each line twice.
- **One take per shot.** Hold still for 2 s before and after each action.
- **Cut:** Rovo's waits, page loads, the wait for the email. **Never cut or speed up:** the map appearing, Rovo's review card, the send dialog.
- **Order matters:** shots 5 to 9 change the request. If one goes wrong, run `reset --yes`, raise a new report and start again from shot 4. Its time will be new, so change `?t=` if you also refilm the props.
- **Music:** a low pulse in Part 1, nothing in shot 6, calm from shot 7. Use only music you may publish.

## YouTube

**Title**

```text
Which Car · A robotaxi blocked the fire station. Which one?
```

**Description** (delete the lines in brackets that don't apply)

```text
No plate, and the robotaxi still gets caught.

A driverless car stops across a fire station's doors. Afterwards the crew is asked for a plate number nobody had time to write down. Which Car, an app for Jira Service Management, needs one sentence instead. It finds the car in the fleet's own records and shows why on a map. A person confirms it. Which Car then works out which regulator filings the report requires, each with its rule and deadline, and drafts an honest reply.

Built on Atlassian Forge, with Forge LLM, a Rovo agent and tools on the Atlassian MCP server.

Code and judge guide: https://github.com/thexplorers42/yield-av-reports
Built for Codegeist 2026.

Disclosures: the opening is a re-enactment; the post, emails, spreadsheet and people in it are invented, and the post's pictures are AI-generated. The operator Tollwind, its vehicles and their records, the captain's sentence and the reply are synthetic. The incident did not happen at Station 7, which is a real place. The quoted captain is real and is not the person in the story. The 311 figures are real. The aerial photo is from USGS and USDA, May 2022. Every app screen, Rovo answer and MCP answer is real output from the production app. Waits are shortened. Names and addresses are blurred.
[The narration is an AI voice.]
[Music: title, author, licence.]

Sources: SF Standard, 10 July 2026 (sfstandard.com/2026/07/10/waymo-robotaxi-emergency-response); San Francisco 311 Cases, DataSF, 10 April 2025 to 19 December 2026 (PDDL 1.0); CPUC Decision 24-11-002.
```

**Settings:** Public, not made for kids, under 5 minutes. Thumbnail: `submission/devpost/thumbnail-youtube.png`. Then paste the link into the Devpost draft, `README.md` and `submission/DEVPOST.md`.
