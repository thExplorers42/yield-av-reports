# Which Car UI upgrade: research and design

Written 2026-12-21 23:10 UTC, before the code. Brief: `apps/UI-UPGRADE-BRIEF.md`.

## 1. What fits, from the docs

| Option | Finding | Use in Which Car |
|---|---|---|
| `ProgressTracker` | Up to 6 short steps, each with a status and a click handler | The report's journey at the top of the panel; setup progress |
| `Tabs` (controlled) | `selected` and `onChange` | One job per view in place of a long scroll; opens on the step that is next |
| `Frame` | Custom UI resource inside UI Kit. One per module. Data goes both ways with the Events API. Inline CSS is blocked unless a permission is added | The match map and the deadline timeline. CSS and JS ship as files, so no new permission |
| `ProgressBar`, `Badge`, `Lozenge`, `EmptyState`, `Grid`, `Popup`, `Tile` | Standard Marketplace building blocks | Columns filled per filing, counts, deadlines, empty tabs, summary figures |
| Charts (`BarChart`, `PieChart`, `LineChart`...) | Good for many values. A desk has a handful of open filings on two or three dates | Not used: a bar chart of three bars says less than a dated timeline |
| `Image` with a drawn SVG | Works, but has no clicks, and does not follow the theme tokens | Fallback only, if Frame does not hold up on production |
| Onboarding (atlassian.design) | 3 to 4 steps at most, two lines each, dismiss at every step, talk only about what is visible | First-run tour below |

**The map needs no network.** The app already carries San Francisco's street segments (DataSF, public domain) to geocode reports. The streets around a report are cut from that file on the server and drawn as SVG. No tiles, no egress, no new scope.

## 2. Screens

### Report panel (work item)
- **One glance:** which vehicle it was, and the one thing to do next.
- **Now:** about 2.5 screens of text: status line, evidence bullets, duties, facts, reply and history stacked, two or three primary buttons at once, "Synthetic data" lozenges.
- **Next:**
  1. A line with the next step, and a tracker: Report, Vehicle, Filings, Reply.
  2. Tabs: Vehicle, Filings, Reply, Report, Activity. The panel opens on the tab that is next, and moves on when a step is done.
  3. Vehicle tab: street map with the reported place, its precision, and each candidate at its recorded position; under it, a time strip with the reported time against each vehicle's event. Click a vehicle on the map to see its card. The card says Where, When and What in three short facts; the full evidence is one click away.
  4. Filings tab: one row per duty with its deadline lozenge. The rule's words stay one click away.
  5. One primary button per tab.
- **No match:** the same map with the search radius drawn and nothing in it, so "not one of ours" can be seen.

### Filings (queue page)
- **One glance:** what is due next, and what still needs a person.
- **Now:** a paragraph, a card of files, then a table.
- **Next:** four figures (open, next deadline, columns to fill, late), a timeline of real deadlines, then tabs: Open, Submitted, Regulator files. Each row shows how much of the regulator's row is filled.

### Which Car setup (admin page)
- **One glance:** is the desk ready, and what is left.
- **Now:** seven numbered cards with long text and a demo-data banner.
- **Next:** a tracker (Desk, Fleet, First report), then tabs: Desk, Fleet, Try it out, City 311, Agent and tools. Each tab has one action and at most one sentence.

## 3. First-run tour
- A discovery card above the content, with step dots, Back, Next and Skip. Each step switches to the tab it describes and outlines it. It does not block the work item, as a modal would.
- 3 or 4 steps per screen, shown the first time each person opens that screen. Seen or skipped is stored in Forge storage under the person's account id, per screen.
- "Take the tour" in the header replays it.

## 4. Copy
- Removed from the screens: "demo", "sample", the synthetic-data lozenges and banner, paragraphs that explain the product.
- Kept, once per screen and quiet: the vehicle records are the Tollwind test fleet. It is true and a reader needs it; plates (`SYN0412`) and VINs (`SYNTHTW...`) also say so.

## 5. Not changed
Behaviour, data, permissions, scopes, and every confirmation dialog.
