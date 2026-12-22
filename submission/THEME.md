# Which Car theme

The app uses Atlassian's design tokens and no colours of its own, so its visuals do the same. Values are the light theme of `@atlaskit/tokens`, as used in `app/static/picture/picture.css` (the map and timelines) and `app/src/frontend/`. Every diagram, gallery image and video card uses this page.

| Use | Token | Hex |
|---|---|---|
| Ink: titles and body | `color.text` | `#292A2E` |
| Second line, captions | `color.text.subtle` | `#505258` |
| Connector lines, axes | `color.border.bold` | `#7D818A` |
| Page, cards | `elevation.surface` | `#FFFFFF` |
| Picture background, map land | `elevation.surface.sunken` | `#F8F8F8` |
| Border | `color.border`, solid on white | `#DDDEE1` |
| **Purple: what was reported** | `color.background.discovery.bold`, `color.border.discovery` | `#964AC0`, `#AF59E1` |
| Purple tint and text | `color.background.discovery`, `color.text.discovery` | `#F8EEFE`, `#803FA5` |
| **Blue: what Which Car does or found** | `color.background.information.bold` | `#1868DB` |
| Blue tint and text | `color.background.information`, `color.text.information` | `#E9F2FE`, `#1558BC` |
| **Green: a person approved it** | `color.background.success.bold` | `#5B7F24` |
| Green tint and text | `color.background.success`, `color.text.success` | `#EFFFD6`, `#4C6B1F` |

**The colours mean the same as on the app's map.** Purple is the reported place and time, blue is the matched vehicle, green is a vehicle a person confirmed. Anything outside Which Car is white with a grey border.

**Font:** Atlassian Sans, then the system font (`ui-sans-serif, system-ui, "Segoe UI", sans-serif`) where it isn't installed. Mermaid rejects hyphens in the setting, so diagrams fall back to Segoe UI, Helvetica Neue or Arial. Titles are semibold to bold, in sentence case.
**Corners:** cards 8 px, buttons 6 px, labels 4 px. **Lines:** 1 px borders, 2 px connectors. The searched area is a dashed purple circle, drawn only when no vehicle was found.

**Do:** white or `#F8F8F8` backgrounds; real screenshots with an 8 px corner and a 1 px border; the map's streets, pins and chips as the only decoration.
**Don't:** gradients, coloured page backgrounds, other blues, serif or mono display fonts, or green for something nobody has approved.

## Where it is used

`node scripts/render-visuals.mjs` holds these values. It writes the Mermaid `init` line and classes into the README, USAGE-E2E and DEVPOST diagrams, and renders the diagram images, the video cards (`submission/cards/`) and the gallery frames.
