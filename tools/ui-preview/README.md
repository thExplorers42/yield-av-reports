# UI preview

Draws Yield's three screens (the report panel, the Filings page, Yield setup) with the Atlaskit components that UI Kit is built on, then screenshots them at real widths. It is for checking spacing, long text, empty and error states and narrow widths when a browser signed in to the site is not available.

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
