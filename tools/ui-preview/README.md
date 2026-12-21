# UI preview

Draws Which Car's three screens (the report panel, the Filings page, Which Car setup) with the Atlaskit components that UI Kit is built on, then screenshots them at real widths. It is for checking spacing, long text, empty and error states and narrow widths when a browser signed in to the site is not available.

How it works:

1. `node scripts/render-ui.mjs capture` fetches real resolver output from the development site into `.dev/ui/fixtures.json` (git-ignored).
2. `node scripts/render-ui.mjs` renders each screen state with `@forge/react` in Node and writes the component tree to `.dev/ui/<state>.json`.
3. `node tools/ui-preview/shoot.mjs panel-golden:700,460 filings-open:1180 "filings-open+review-row:1280x900"` maps that tree onto Atlaskit components (`host.jsx`), loads it in headless Chrome with the Atlassian light theme tokens, and saves `tools/ui-preview/shots/<state>@<width>.png` (git-ignored).

It is an approximation of Jira's renderer, not a copy of it:

- `host.jsx` maps each UI Kit component to the Atlaskit component of the same name.
- `FileCard` and `User` are stand-ins: users show as "A desk agent".
- A component type it does not know is outlined in red, so gaps are visible.
- The real check is still the app in Jira. See BLOCKERS.md, step 1.

Setup: `cd tools/ui-preview && npm install`. It needs Google Chrome installed; playwright-core drives it, and no browser is downloaded.

## The real thing: `look-live.mjs`

Once the agent browser is signed in to the demo site (BLOCKERS.md, step 1), one command looks at Which Car in Jira itself:

```sh
node tools/ui-preview/look-live.mjs           # every view
node tools/ui-preview/look-live.mjs filings   # only the views whose name contains "filings"
```

It opens the report panel (confirmed and needs-confirmation; 1440 and 1024 px; the confirm dialog open), the Filings page (1440 and 1024 px; Review row open), Which Car setup, and the help-centre view of a request. It saves `shots/live-<view>.png` and the text of Which Car's frames as `shots/live-<view>.txt`. It opens dialogs but never confirms them, so no data changes. The site host and every email address are removed from everything it prints or writes, and if the session has no access to the site it stops before taking any screenshot. `YIELD_DESK_KEY`, `YIELD_LOOK_CONFIRMED`, `YIELD_LOOK_CANDIDATE`, `YIELD_ENV_ID` and `YIELD_BROWSER_PROFILE` change what it opens.
