# Shoot script: Which Car (about 2:50)

Record it top to bottom. **Say** is the voice-over, word for word. **Do** is what to click. Every product shot is the production install.

**The story in one line:** a driverless car blocked a fire station, nobody got the plate, and the car's own records knew which one it was.
**Who:** you run the vehicle report desk at Tollwind, an invented robotaxi company. The captain, the resident and your colleagues are invented too.
**The line to remember:** "They didn't know which car it was. The car did."
**Don't give away early:** the number TW-0412. Keep it out of the title, the thumbnail and the opening.

## Timing

| # | Time | Beat | Picture | Voice starts |
|---|---|---|---|---|
| 1 | 0:00–0:10 | A car across the doors | Prop 1: the post, on a phone | "There's a car across the fire station's doors." |
| 2 | 0:10–0:24 | "What was the plate?" | Prop 2: the inbox | "The captain reports it." |
| 3 | 0:24–0:36 | My spreadsheet | Prop 3: the tracker | "Now it's my problem." |
| 4 | 0:36–0:47 | The city's answer, then the title card | Real 311 data, `cards/title.png` | "Residents tell the city, too." |
| 5 | 0:47–0:58 | One sentence is enough | The request in Jira | "But the captain did tell us something." |
| 6 | 0:58–1:20 | The reveal | The map and timeline | "One car was there." |
| 7 | 1:20–1:42 | Rovo asks first | Rovo chat | "I ask our Rovo agent how sure it is." |
| 8 | 1:42–2:02 | What the law wants | Filings tab, then the filings page | "Now it can work out what we owe." |
| 9 | 2:02–2:18 | Another assistant asks | Claude Code, over MCP | "Legal doesn't live in Jira." |
| 10 | 2:18–2:36 | A real answer | Reply tab, then the email | "And the captain?" |
| 11 | 2:36–2:50 | Close | Email, architecture, end card | "They didn't know which car it was." |

Running long? Cut shot 4's data first (keep the title card), then the *Show the rule* click in shot 8. Never cut 6, 7 or 10.

---

## Part 1. The pain today (47 s)

Put a small caption in the lower left on shots 1 to 3: **Re-enactment**. All captions and on-screen quotes: text `#292A2E` on a white box with an 8 px corner and a 1 px `#DDDEE1` border, in Atlassian Sans or the system font ([THEME.md](THEME.md)).

The props are staged. What they show is real:
- Operators ask first responders for the vehicle's "numerical identifier" and "license plate" (Waymo's guide), or "The VIN or license plate" (Tesla's plan).
- A San Francisco fire captain stopped filling in the forms because of it ([SF Standard, 10 July 2026](https://sfstandard.com/2026/07/10/waymo-robotaxi-emergency-response/)).
- The forwarded emails and the spreadsheet are our guess at the operator's side. No source describes them, so don't call them typical.

More quotes: [USER.md](../USER.md) and [research/USER-EVIDENCE.md](../research/USER-EVIDENCE.md).

All three props take the time from the address. Use the time in your raised report (prep step 4), in 24-hour form: `post.html?t=19:40`.

### Shot 1 · The post (0:00–0:10)
**Say:** "There's a car across the fire station's doors. Nobody's in it. And the engine has a call."

**Prop 1:** [shoot-props/post.html](shoot-props/post.html). A resident, Nadia R., posts a picture (a drawing, already in the file):

| Who | Message |
|---|---|
| Nadia R. | There's a robotaxi parked across the FIRE STATION doors. Nobody in it. The engine can't get out. It's just sitting there blinking 😳 |
| Jo T. | who do you even call for this |
| Marcus | did you get the plate? |
| Nadia R. | it's DARK. I was not looking at the plate |

**Film:** a phone in your hand in a dim room, filmed by a second phone. Hold on the picture for 4 s, then scroll slowly to "did you get the plate?"

### Shot 2 · The inbox (0:10–0:24)
**Say:** "The captain reports it. And the company writes back: what was the plate?" (pause) "They were trying to get a fire engine out."

**Prop 2:** [shoot-props/inbox.html](shoot-props/inbox.html), full screen on the laptop. A forwarded thread, *FW: FW: RE: Vehicle blocking Station 7 (URGENT)*:

| Who | Message |
|---|---|
| Captain, Station 7 | One of your cars sat across our apparatus bay doors for about 8 minutes. Engine 7 couldn't get out on a call. Which car was it, and what are you doing about it? |
| Tollwind Support (automatic reply) | We can't process your report without: **license plate, VIN or vehicle number.** |
| Captain, Station 7 | We were trying to get a fire engine out. Nobody wrote down a plate. |
| Priya, Fleet Ops → You | FYI. not one of mine I think?? can you check. also legal is asking if we have to report this to someone |

**Film:** screen recording. Rest the pointer on the yellow line, then on the captain's answer.
**On-screen quote, last 5 s:** *"I have stopped completing these forms because I have been told to include information that I do not have."* San Francisco fire captain, quoted by the SF Standard, July 2026.

### Shot 3 · The spreadsheet (0:24–0:36)
**Say:** "Now it's my problem. Two rows for the same car, three different guesses, and nobody knows if we have to tell the state."

**Prop 3:** [shoot-props/tracker.html](shoot-props/tracker.html), full screen. It looks like *AV complaints FINAL v3 (use this one).xlsx*. The top two rows are the same incident with different vehicles (*TW-0388 ???* and *TW-0107 or 0233*). Other cells say *due when??*, *MISSED?* and *Dan knows*.
**Film:** screen recording. Move from *TW-0388 ???* down to *TW-0107 or 0233*, then across to *due when??*. All the guesses are wrong; that pays off in shot 6.

### Shot 4 · The city's answer (0:36–0:47) · real data, no "Re-enactment" caption
**Say:** "Residents tell the city, too. Eleven hundred complaints closed. Every one with the same two words." Let the viewer read them.

**Do:** data.sfgov.org → *311 Cases* → filter *Service Name* to **Autonomous Vehicle Complaints**. Show only the *Status Notes* column, and hide every address and company column. Scroll down the column of **Comment Noted**.
**Caption:** *1,163 closed complaints. San Francisco 311, April 2025 to December 2026.*
Then the **title card**, [cards/title.png](cards/title.png), full screen for 2 s with no voice. It is the app's own map with no vehicle found yet.

---

## Part 2. The golden journey (production)

### Shot 5 · One sentence is enough (0:47–0:58)
**Say:** "But the captain did tell us something. Where. When. How long. This is Which Car, in Jira. One sentence is enough."

**Before rolling:** raise the report (prep step 4) and wait until it has been read.
**Do:** open the new request. Hold 4 s on its title, the captain's sentence. Scroll to the **Which Car** panel. Hold 2 s on *Next: Confirm the vehicle: TW-0412 is a strong match*.

### Shot 6 · The reveal (0:58–1:20)
**Say** (slower): "It asks the fleet's own records. Who was near Station 7, at that minute?" (pause on the map) "One car was there. TW-0412." [T-W, oh four one two] "Fourteen meters from the doors. Stopped for nine minutes. Not one of our guesses."

**Do:** on the **Vehicle** tab, hold 5 s on the street map without moving. Rest the pointer on TW-0412, then on its bar in the timeline, inside the reported time. Click **Show the evidence** and hold 4 s.
**Check:** say "fourteen" and "nine" only if the panel shows them; the sample is built to.
**Sound:** drop the music here.

### Shot 7 · Rovo asks first (1:20–1:42) · *Rovo agent*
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

### Shot 8 · What the law wants (1:42–2:02)
**Say:** "Now it can work out what we owe. Three filings, each with its rule and its deadline. Fixed rules decide that, not the AI. And each one is already a row in the regulator's own format."

**Do:**
1. **Filings** tab: hold 3 s on the three rows.
2. On the DMV row click **Show the rule**. Hold 2 s.
3. Click **Create filings (3)**, then **Create filings** in the dialog.
4. Sidebar → **Which Car filings**. Hold 4 s on the deadline timeline.
5. **Review row** on the new CPUC stoppage filing. Hold 3 s on the column that says where each value came from.

### Shot 9 · Another assistant asks (2:02–2:18) · *Atlassian MCP*
**Say:** "Legal doesn't live in Jira. So their own assistant asks Which Car. Same record, same answer. No new spreadsheet."

**Client:** Claude Code in a terminal, signed in beforehand (prep step 6).
**Do:** type exactly, with your request's key: `Ask Which Car about AVR-57: which car was it, what do we owe the regulators, and by when?`
**Appears:** a call to `get-report-analysis`, then TW-0412, the DMV row by 31 December 2026, and the two CPUC rows by 1 February 2027. The wording changes every time; retake if it misses one.

### Shot 10 · A real answer (2:18–2:36)
**Say:** "And the captain? The reply is written from confirmed facts only. I read it. I send it." (silence while the email opens)

**Do:**
1. On the request, **Reply** tab. Hold 3 s on the draft.
2. Click **Send reply**, then **Send reply** in the dialog. Hold on *Reply sent*.
3. Film the phone: the email arrives; open it; hold 4 s on "Our vehicle TW-0412 was stopped at Fire Station 7".

**If the email doesn't arrive in rehearsal:** skip step 3, stay on the sent reply, and use that picture in shot 11.

---

## Part 3. The close (14 s)

### Shot 11 (2:36–2:50)
**Say:** "They didn't know which car it was." (beat) "The car did. Now they do too."

**Do:**
1. Hold the email, 5 s.
2. [diagrams/architecture.png](diagrams/architecture.png), full screen, 5 s, no voice.
3. **End card**, 4 s: [cards/end.png](cards/end.png). The same map, now with the vehicle found, plus the app name and the repo address.

---

## Prep checklist

1. [ ] **Starting state:** the AVR desk holds AVR-41 to AVR-49. There is no reset command. After each rehearsal, delete the report you raised together with its sub-tasks (⋯ → Delete).
2. [ ] **Fleet:** Settings (⚙) → Marketplace apps → **Which Car setup**. The tracker shows the desk and the fleet as done.
3. [ ] **Reporter you can read mail for:** setup → **Raise a report** → *Reporter*. Email: a plus-address of your own (`you+captain7@…`). Name: `Captain, Station 7`. Click **Add reporter**. Don't film this. The arrival of the reply email has not been tested, so test it in rehearsal.
4. [ ] **Raise the report, just before filming:** setup → **Raise a report** → *Blocked fire station* → **Raise**, then open the new AVR key. Wait 20 s before you open it: opened sooner, the panel is still collapsed (then reload the page). Its sentence names a time about 50 minutes ago in San Francisco; use that time for the props. The title says "this morning", "this afternoon" or "this evening" to match.
5. [ ] **MCP switch on:** `../tools/mcp-enable "Which Car"`, or admin.atlassian.com → Apps → Sites → your site → Connected apps → Which Car → View app details → Tools → **Enable tools**. It was on at the last check, on 21 December.
6. [ ] **MCP client:** `claude mcp add --transport http which-car https://mcp.atlassian.com/forge/5fea41b1-4b21-4461-aa39-59edcbe3d0b1`, then `claude`, `/mcp`, sign in, `/clear`. The tools are proven on production with the official MCP SDK client ([proof/](proof/)), not with Claude Code, so try this one before filming day. The sign-in page shows your email: never record it.
7. [ ] **Tours:** open the panel, the filings page and setup once and close each tour, so none appears mid-shot.
8. [ ] **Rovo:** run shot 7 once on a rehearsal report. The agent was proven on production before the app was renamed.
9. [ ] **Screen:** 1920 × 1080, browser full screen, zoom 110%, light theme, sidebar collapsed (open it for shot 8), one tab. Do Not Disturb on, on the laptop and the phone. Terminal font 20 pt or larger.
10. [ ] **Privacy:** your name shows as the person who confirmed and sent; the site address shows in the address bar and in the email. Film full screen without the address bar, and blur the name, avatar, email address and site address in the edit.
11. [ ] **Props:** open all three with the right `?t=`.
12. [ ] **Rehearse once**, delete that report (step 1), then raise a fresh one. The rehearsal's vehicle events stay in the fleet, so leave at least an hour between them, or TW-0412 can appear twice.

## Recording tips

- **Screen:** QuickTime (File → New Screen Recording) or OBS at 1920 × 1080, 30 fps. **Phone shots:** held sideways, 1080p.
- **Voice:** record it separately in a quiet, soft-furnished room, 15–20 cm from the mic, peaks at −12 to −6 dB. Read each line twice.
- **One take per shot.** Hold still for 2 s before and after each action.
- **Cut:** Rovo's and Claude's waits, page loads, the wait for the email. **Never cut or speed up:** the map appearing, Rovo's review card, the send dialog.
- **Order matters:** shots 5 to 10 change the request. If one goes wrong after shot 7, raise a new report and start again from shot 5. Its time will be new, so change `?t=` if you also refilm the props.
- **Music:** a low pulse in Part 1, nothing in shot 6, calm from shot 7. Use only music you may publish.

## YouTube

**Title**

```text
Which Car · A robotaxi blocked the fire station. Which one?
```

**Description** (delete the lines in brackets that don't apply)

```text
A driverless car stops across a fire station's doors. Afterwards the crew is asked for a plate number nobody had time to write down. Which Car, an app for Jira Service Management, needs one sentence instead. It finds the car in the fleet's own records and shows why on a map. A person confirms it. Which Car then works out which regulator filings the report requires, each with its rule and deadline, and drafts an honest reply.

Built on Atlassian Forge, with Forge LLM, a Rovo agent and tools on the Atlassian MCP server.

Code and judge guide: https://github.com/thexplorers42/yield-av-reports
Built for Codegeist 2026.

Disclosures: the opening is a re-enactment; the post, emails, spreadsheet and people in it are invented. The operator Tollwind, its vehicles and their records, the captain's sentence and the reply are synthetic. The incident did not happen at Station 7, which is a real place. The quoted captain is real and is not the person in the story. The 311 figures are real. Every app screen, Rovo answer and MCP answer is real output from the production app. Waits are shortened. Names and addresses are blurred.
[The narration is an AI voice.]
[Music: title, author, licence.]

Sources: SF Standard, 10 July 2026 (sfstandard.com/2026/07/10/waymo-robotaxi-emergency-response); San Francisco 311 Cases, DataSF, 10 April 2025 to 19 December 2026 (PDDL 1.0); CPUC Decision 24-11-002.
```

**Settings:** Public, not made for kids, under 5 minutes. Thumbnail: `submission/devpost/v2/thumb-youtube.png`. Then paste the link into Devpost, `README.md` and `submission/DEVPOST.md`.
