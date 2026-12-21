# Story brief: Which Car

Project in one line (checked against the code and README): a Forge app on Jira Service Management that reads a reporter's one sentence about a driverless vehicle, matches it to the operator's own vehicle events with the evidence shown, lets a person confirm, works out which regulator filings the report requires (each with its rule and date), prepares the regulator's own file rows, and drafts a reply that a person sends.

## The six answers

1. **Whose moment?** A fire captain at Station 7 in San Francisco, on the evening a car with nobody in it sits across the apparatus bay doors for eight minutes while Engine 7 has a call. Afterwards, the company asks them for the plate and the vehicle number, which nobody had time to note. The feeling is a tired "why bother": a real San Francisco Fire captain wrote that he stopped completing these forms.

2. **Why do today's options fail them?** Every channel asks the reporter to identify the car, at the scene, at the worst possible moment. The city's channel, 311, logs the complaint and closes it a week later with the same stock note. Nobody answers the person who reported it.

3. **The one reframing insight:** "You don't know which car it was. The car does." The operator already logs every stop like this one (California makes it report stops of two minutes or more in passenger service, with how each ended). So the work moves from the person at the scene to the data that already holds the answer, at the moment the legal clock starts.

4. **What makes it real?**
   - The captain's words, verbatim: "I have stopped completing these forms because I have been told to include information that I do not have." (SF Standard, 10 July 2026; research/USER-EVIDENCE.md.)
   - Real public data, on screen: 1,187 San Francisco 311 complaints about driverless vehicles (10 April 2025 to 19 December 2026). All 1,163 closed ones carry the same note, "Comment Noted", closed a median of 7.8 days after filing. (DataSF, PDDL; DATA.md 1.1.)
   - Real rules quoted in the product: the CPUC stoppage rule (Decision 24-11-002), the DMV definition of a vehicle immobilization (13 CCR §227.02(zz)), and the code "blocking an emergency vehicle or responder station".
   - A real place: Fire Station 7, 2300 Folsom St, from DataSF City Facilities.
   - The product running live: the real trigger reading the request within about 10 seconds, and the real reply email arriving on a real phone.

5. **The one strong example, start to finish:** the captain's single sentence. The fleet's stop arrives through the MCP tool; the captain writes the sentence in the help centre; Which Car reads it, with each fact next to the captain's words; it finds TW-0412 (18 m from the station, 9 minutes, a field technician drove it away); a person confirms; three filings appear with their rules and dates, and the two that do not apply say why; the regulator rows are ready; the Rovo agent answers what is due; a person sends the drafted reply; the email reaches the captain's phone.

6. **How does the person end?** The captain reads an answer that names the car, the minutes and what happened, and says "We are sorry that it held up your crew", instead of "Comment Noted". Closing line: "You didn't know which car it was. The car did. Now you do too."

## Choices (with one reason each)

- **Hook shape:** a lived moment, told to the captain in the second person, opening on the station's alert tones. The problem is physical and instant; it needs no number to be felt.
- **Register and music:** tense calm, then quiet relief. A low synth pulse under the cold open; silence on "The car does."; a restrained warm pad from the reply to the end. All music generated or self-made, so it is licence-clean (the rules forbid copyrighted music).
- **Voice:** female, mid-low, calm, American, measured: the cadence of a fire dispatcher, the voice crews trust under pressure. Dispatch talks to crews in the second person all day, so "you" sounds natural from her. The tension comes from pauses, not from drama.
- **Narration share:** the narrator carries the open, the turns and the close. In the middle, the product's own words carry the scene: the help text ("You do not need the plate or the vehicle number"), the match reasons, the rule text and the reply's own sentence. The phone's real notification sound lands the payoff.
- **Tech in the story?** Only the two pieces the bonus prizes ask to see, each in one clause where it is the point. The MCP tool is how the car's knowledge reaches Which Car (the insight's proof). The Rovo agent is how the team asks the desk what is due. Forge LLM, the geocoder and the duty engine belong in the Devpost text.
- **Nearest reference:** the Aevy short (start inside the moment; one insight changes how you see it; the tech is the reason the insight works) with Maga's sourced number as proof, and its "second point of view late": the operator's side appears only once the captain's sentence is sent.
- **Real-world footage needed:** a phone (any) showing the reply email arriving, filmed or mirrored; nothing else. The cold open is a dramatisation (see below).
- **Length target:** about 2:55. The brief asks for three minutes; Codegeist allows up to five, but every beat here earns its place and nothing repeats.

## Beats → shots

Times are targets; the full narration and shot list are in `script.md`.

| # | Beat | Line (spoken or caption) | Picture | Sound |
|---|------|--------------------------|---------|-------|
| 1 | Moment (0:00) | "The tones drop. Engine 7 has a call. And there's a car across your bay doors. Nobody in it. Eight minutes." | Dramatisation, 3 shots: bay door rising onto headlights; a driverless car across the apron, empty seat; the engine's lights, not moving | Alert tones, engine idle, low pulse |
| 2 | The ask (0:13) | "Afterwards, the company asks you for the plate. The vehicle number. You were getting a crew out the door." Caption: the captain's quote | Dramatisation: the empty apron after the car has gone | Pulse |
| 3 | The wall (0:27) | "The city takes these reports through 311. One thousand, one hundred and eighty-seven, about driverless cars. Every closed one says the same thing. About a week later." | Real: DataSF 311 dataset, "Comment Noted" row after row | Pulse thins |
| 4 | Insight (0:42) | "You don't know which car it was. The car does." Then how: the fleet's stops reach Which Car through an open MCP tool | Real: an MCP client lists Which Car's tools and calls record-vehicle-event for TW-0412 | Silence, then a softer bed |
| 5 | One sentence (0:58) | "So you write one sentence. That's all." | Real: help centre form, help text visible, the sentence typed, sent | Keys, send |
| 6 | Read (1:13) | "At the operator, Which Car reads it in seconds…" | Real: the panel fills in; facts beside the captain's words | Bed |
| 7 | Match (1:30) | "TW-0412. Eighteen metres from your door. Nine minutes. A technician had to drive it away. A person checks the evidence, and confirms." | Real: Vehicle card and reasons; Confirm vehicle | Bed |
| 8 | Duties (1:50) | "…three filings, each with its rule and its date. And why the other two don't apply." | Real: What this report requires; Show the rule; Not required (2), and why; Create filings (3) | Bed |
| 9 | Files (2:08) | "Each one becomes a row in the regulator's own file. Every value says where it came from." | Real: Filings page; Review row; Regulator files | Bed |
| 10 | Agent (2:18) | "And anyone on the desk can ask its agent in Rovo what's due." | Real: Rovo chat, Which Car, "What filings are due in the next 14 days?" | Bed |
| 11 | Reply (2:32) | "The reply is drafted from the confirmed facts only. A person reads it, and sends it." | Real: Reply to reporter; Send reply | Bed |
| 12 | Payoff (2:43) | The email on the phone; then "You didn't know which car it was. The car did. Now you do too." | Real: the phone, the email open on "We are sorry that it held up your crew." Name caption on the last frame | Notification sound, warm pad |

## Disclosures (go in the upload text, the Devpost text and AUDIT.md; never in the film)

- **AI voice and music:** the narration is an AI voice; the music is generated or self-made.
- **Scripted input, speed-ups, joined takes:** the captain's sentence and the MCP call are scripted for the demo (`scripts/film-prep.mjs` prints both); the typing is sped up; the film joins separate takes of one continuous run.
- **Staged or dramatised scenes:** the opening is a dramatisation made with AI images; no real car, station or person is shown. The story's captain is a composite; the quoted captain is a real person, quoted from the press, and is not the person in the story. The incident did not happen at Station 7; the station is a real place used by the demo's data.
- **Sample or made-up data:** the operator ("Tollwind"), its fleet, vehicle TW-0412, its stop and the reply are synthetic (DATA.md says so; the app's screens carry no label). The 311 numbers and records, the station locations and the regulator rules are real.

## Stranger test (fill after the cut)

- Problem felt within ~10 s?
- One repeatable line?
- One example seen through to the payoff?
- Twist still a surprise?
- Not yet listened to by a human:
