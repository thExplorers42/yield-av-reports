#!/usr/bin/env node
// One theme for every visual (submission/THEME.md): Mermaid blocks, diagram images, video cards, gallery frames.
//   node scripts/render-visuals.mjs [diagrams] [cards] [gallery]     (default: all three)
// Needs tools/ui-preview's node_modules and Chrome; Mermaid is loaded from jsDelivr. The gallery frames need the
// screenshot crops in .dev/ui2/g (git-ignored) and are skipped without them.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

process.chdir(path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'));
const { chromium } = createRequire(path.resolve('tools/ui-preview/package.json'))('playwright-core');
const want = (name) => process.argv.length < 3 || process.argv.includes(name);
const T = {
  ink: '#292A2E', subtle: '#505258', line: '#7D818A', page: '#FFFFFF', sunken: '#F8F8F8', border: '#DDDEE1',
  purple: '#964AC0', purpleLine: '#AF59E1', purpleTint: '#F8EEFE', purpleText: '#803FA5',
  blue: '#1868DB', blueTint: '#E9F2FE', blueText: '#1558BC', green: '#5B7F24', greenTint: '#EFFFD6',
};
const FONT = 'Atlassian Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif';
const MERMAID_FONT = 'Atlassian Sans, Segoe UI, Helvetica Neue, Arial'; // Mermaid drops an init value that contains a hyphen

// ---------- Mermaid ----------
const vars = {
  fontFamily: MERMAID_FONT, fontSize: '16px', background: T.page, primaryColor: T.blueTint, primaryBorderColor: T.blue, primaryTextColor: T.ink,
  lineColor: T.line, textColor: T.ink, titleColor: T.ink, clusterBkg: T.sunken, clusterBorder: T.border, edgeLabelBackground: T.page,
};
const INIT = `%%{init: {'theme':'base','themeVariables':{${Object.entries(vars).map(([k, v]) => `'${k}':'${v}'`).join(',')}},'flowchart':{'wrappingWidth':320}}}%%`;
const CLASSES = {
  reported: `fill:${T.purpleTint},stroke:${T.purpleLine},color:${T.ink}`,
  app: `fill:${T.blueTint},stroke:${T.blue},color:${T.ink}`,
  person: `fill:${T.greenTint},stroke:${T.green},color:${T.ink}`,
  outside: `fill:${T.page},stroke:${T.line},color:${T.ink}`,
};
const ROLES = {
  'user-journey': { reported: 'A', app: 'B,C,E', person: 'D,F,G,H' },
  architecture: { reported: 'reporter,request,inbox', app: 'trigger,llm,rules,mcp,store,agent,panel,filings', person: 'analyst', outside: 'fleet,regulator' },
};
const which = (src) => (src.includes('subgraph site') ? 'architecture' : src.includes('subgraph row1') ? 'user-journey' : null);
function theme(src) {
  const roles = ROLES[which(src)];
  if (!roles) return src;
  const body = src.split('\n').filter((l) => !/^\s*(%%\{init|classDef|class )/.test(l)).join('\n').trimEnd();
  return [INIT, body, ...Object.keys(roles).map((r) => `  classDef ${r} ${CLASSES[r]}`), ...Object.entries(roles).map(([r, ids]) => `  class ${ids} ${r}`)].join('\n') + '\n';
}

// ---------- the map, as in the app ----------
const car = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="17" fill="${fill}" stroke="#fff" stroke-width="3"/><path fill="#fff" fill-rule="evenodd" d="M-9 5v-5l3-6q1-2 3-2h6q2 0 3 2l3 6v5q0 1-1 1h-2q-1 0-1-1v-1h-10v1q0 1-1 1h-2q-1 0-1-1zM-6-1h12l-2-4q0-1-1-1h-6q-1 0-1 1z"/></g>`;
const chip = (x, y, text, color, w) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="52" rx="8" fill="#fff" stroke="${T.border}" stroke-width="2"/><text x="${w / 2}" y="35" text-anchor="middle" font-size="26" font-weight="600" fill="${color}">${text}</text></g>`;
function map(found) {
  const roads = ['M90-40L190 1120', 'M330-40L430 1120', 'M560-40L660 1120', 'M790-40L890 1120', 'M-40 230L1000 150', 'M-40 560L1000 480', 'M-40 900L1000 820'];
  return `<svg class="map" viewBox="0 0 960 1080" width="960" height="1080"><rect width="960" height="1080" fill="${T.sunken}"/>
    ${roads.map((d) => `<path d="${d}" fill="none" stroke="${T.border}" stroke-width="50"/>`).join('')}${roads.map((d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="46"/>`).join('')}
    <circle cx="480" cy="540" r="330" fill="none" stroke="${T.purpleLine}" stroke-width="4" stroke-dasharray="14 14"/>
    <circle cx="480" cy="540" r="105" fill="${T.purple}" fill-opacity=".12"/>
    ${car(265, 330, 2, '#6B6E76')}${car(735, 700, 2, '#6B6E76')}
    ${found ? car(480, 540, 3, T.blue) : `<circle cx="480" cy="540" r="20" fill="${T.purple}" stroke="#fff" stroke-width="5"/>`}
    ${chip(370, 405, 'Fire Station 7', T.purpleText, 220)}${found ? chip(395, 615, 'TW-0412', T.blueText, 170) : ''}</svg>`;
}
const card = (found, text) => `<style>*{box-sizing:border-box}body{margin:0;width:1920px;height:1080px;display:flex;background:#fff;color:${T.ink};font-family:${FONT}}.t{width:960px;padding:0 90px 0 130px;display:flex;flex-direction:column;justify-content:center}h1{font-size:132px;font-weight:700;letter-spacing:-.03em;line-height:1;margin:0 0 34px}p{font-size:42px;line-height:1.35;margin:0;color:${T.subtle}}.u{margin-top:56px;font-size:30px;color:${T.blue};font-weight:600}.map{border-left:2px solid ${T.border}}</style><div class="t">${text}</div>${map(found)}`;
const CARDS = {
  title: card(false, '<h1>Which Car</h1><p>One sentence in.<br>No plate needed.</p>'),
  end: card(true, '<h1>Which Car</h1><p>For Jira Service Management.<br>Built on Atlassian Forge.</p><div class="u">github.com/thexplorers42/yield-av-reports</div>'),
};

// ---------- Devpost gallery frames ----------
const CROPS = '.dev/ui2/g/';
const FOOT = 'Real screenshots: Which Car on production, 21 and 22 December 2026. The Tollwind fleet is synthetic data.';
const GALLERY = [
  ['gallery-1-one-sentence', 'The report', 'One sentence in. No plate, no fleet number.', "A fire captain's report arrives as a normal Jira Service Management request. Which Car reads it and says what to do next.", [['A fire captain writes one sentence', 'report', 1310], ['Which Car names the vehicle', 'panel', 1310]]],
  ['gallery-2-match-evidence', 'The match', 'The match explains itself.', "Where the car stopped, when, and why it fits the captain's words, all from the fleet's own records.", [['', 'match', 1310]]],
  ['gallery-3-asks-first', 'The human gate', 'Nothing happens until a person says so.', 'Confirming the vehicle, creating the filings and sending the reply each ask first, and say exactly what will happen.', [['Confirm the vehicle', 'd1', 1000], ['Create the filings the report requires', 'd2', 1000], ['Send the drafted reply', 'd3', 1000]]],
  ['gallery-4-filings', 'The filings', 'Every deadline, in one place.', "Which Car prepares each row in the regulator's own template. A person checks it, submits it and records the reference.", [['', 'filings', 1310]]],
  ['gallery-5-rovo-agent', 'The Rovo agent', "Ask the desk's agent. It asks before it writes.", 'Inside a report, the agent explains the match, waits on Rovo\'s own review card, then creates the filings the report requires.', [['It finds the car', 'r1', 420], ['It waits for a yes', 'r2', 420], ['It creates the filings', 'r3', 420]]],
];
const png = (f) => `data:image/png;base64,${fs.readFileSync(`${CROPS}${f}.png`).toString('base64')}`;
const frame = ([, kicker, title, text, shots, foot = FOOT], row) => `<style>body{margin:0;background:${T.sunken};color:${T.ink};font-family:${FONT}}#r{padding:46px 44px 40px}.k{color:${T.blue};font-weight:600;font-size:22px}h1{font-size:44px;font-weight:700;letter-spacing:-.02em;margin:10px 0}p{font-size:23px;line-height:34px;color:${T.subtle};margin:0 0 28px}.s{display:flex;gap:26px;${row ? 'align-items:flex-start' : 'flex-direction:column;align-items:center'}}.c{font-weight:600;font-size:20px;margin-bottom:12px;display:flex;gap:10px;align-items:center}.c i{font-style:normal;background:${T.blue};color:#fff;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;font-size:17px}img{display:block;border-radius:8px;border:1px solid ${T.border}}.f{font-size:17px;color:${T.subtle};margin-top:26px}</style><div id="r"><div class="k">Which Car · ${kicker}</div><h1>${title}</h1><p>${text}</p><div class="s">${shots.map(([c, i, w], n) => `<div>${c ? `<div class="c"><i>${n + 1}</i>${c}</div>` : ''}<img src="${png(i)}" width="${w}"></div>`).join('')}</div><div class="f">${foot}</div></div>`;

// The lead image: one report before and after the fleet's own system calls record-vehicle-event over MCP.
// The terminal text is the real message, call and first part of the answer (submission/proof/mcp-claude-code.md).
const mcpFrame = () => {
  const img = (f) => `<img src="${png(f)}">`;
  const step = (n, label, body) => `<section><div class="s"><b>${n}</b>${label}</div>${body}</section>`;
  const cc = JSON.parse(fs.readFileSync('.dev/ui2/n/cc.json', 'utf8'));
  const md = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '$1');
  const answer = cc.text.split('\n\n').slice(0, 2).map(md).join('\n\n').replace(/^- /gm, '• ');
  const out = `<i>&gt;</i> ${md(cc.ask)}\n\n<i>●</i> which-car · <b>record-vehicle-event</b>\n\n<i>●</i> ${answer}\n\n<u>…</u>`;
  return `<style>body{margin:0;background:${T.sunken};color:${T.ink};font-family:${FONT}}#r{padding:46px 44px 40px}.k{color:${T.blue};font-weight:600;font-size:22px}h1{font-size:44px;line-height:1.15;letter-spacing:-.02em;margin:10px 0}p{font-size:22px;color:${T.subtle};margin:0 0 26px}.g{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:start}section{margin:0 0 24px}.s{font-weight:600;font-size:20px;margin:0 0 12px;display:flex;align-items:center;gap:10px}.s b{background:${T.blue};color:#fff;border-radius:50%;width:30px;height:30px;display:grid;place-items:center;font-size:17px}img{width:100%;box-sizing:border-box;display:block;background:#fff;border:1px solid ${T.border};border-radius:8px;padding:12px}pre{margin:0;background:${T.ink};color:#fff;border-radius:8px;padding:20px 22px;font:14.4px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap}pre u{text-decoration:none;opacity:.6}pre i{font-style:normal;color:#8FB8F6;font-weight:600}.f{font-size:17px;color:${T.subtle}}</style><div id="r"><div class="k">Which Car · Atlassian MCP</div><h1>No plate, and the robotaxi still gets caught.</h1><p>The fleet's own AI reports a stop through the Atlassian MCP server, and a waiting report names its car.</p><div class="g"><div>${step(1, 'A report waits. No car fits it.', img('m1'))}${step(2, "The fleet's own AI, Claude Code, calls it in", `<pre>${out}</pre>`)}</div><div>${step(3, 'The same report, seconds later', img('m3'))}</div></div><div class="f">Real screenshots and output: Which Car on production, 22 December 2026. The Tollwind fleet is synthetic data.</div></div>`;
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const open = async (width, height, scale, html) => { const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale }); await p.setContent(html); return p; };
try {
  if (want('diagrams')) {
    for (const f of ['README.md', 'USAGE-E2E.md', 'submission/DEVPOST.md']) {
      fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/```mermaid\n([\s\S]*?)```/g, (_, src) => `\`\`\`mermaid\n${theme(src)}\`\`\``));
    }
    const D = 'submission/diagrams/';
    for (const n of Object.keys(ROLES)) {
      const src = theme(fs.readFileSync(`${D}${n}.mmd`, 'utf8'));
      fs.writeFileSync(`${D}${n}.mmd`, src);
      for (const [width, out] of [[n === 'architecture' ? 3000 : 2400, `${D}${n}.png`], [1400, `submission/devpost/diagram-${n === 'architecture' ? 'architecture' : 'user-flow'}.png`]]) {
        const tall = width === 1400 && n === 'architecture';
        const p = await open(width / 2, 800, 2, `<body style="margin:0;background:${T.page}"><div id="d" style="padding:24px"></div></body>`);
        await p.addScriptTag({ url: 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js' });
        const svg = await p.evaluate(async (s) => {
          mermaid.initialize({ startOnLoad: false });
          const r = await mermaid.render('g', s);
          document.getElementById('d').innerHTML = r.svg;
          const e = document.querySelector('#d svg');
          Object.assign(e.style, { maxWidth: 'none', width: '100%', height: 'auto' });
          return r.svg;
        }, tall ? src.replace('flowchart LR', 'flowchart TB').replace('subgraph site["Atlassian site"]', '$&\n    direction TB') : src);
        if (width !== 1400) fs.writeFileSync(`${D}${n}.svg`, svg);
        await (await p.$('#d')).screenshot({ path: out });
        await p.close();
        console.log(out);
      }
    }
  }
  if (want('cards')) {
    fs.mkdirSync('submission/cards', { recursive: true });
    for (const [n, html] of Object.entries(CARDS)) {
      const p = await open(1920, 1080, 1, html);
      await p.screenshot({ path: `submission/cards/${n}.png` });
      await p.close();
      console.log(`submission/cards/${n}.png`);
    }
  }
  if (want('gallery') && fs.existsSync(CROPS)) {
    if (fs.existsSync(`${CROPS}m1.png`)) {
      const p = await open(1400, 800, 1, mcpFrame());
      await (await p.$('#r')).screenshot({ path: 'submission/devpost/gallery-0-mcp.png' });
      await p.close();
      console.log('submission/devpost/gallery-0-mcp.png');
    }
    for (const g of GALLERY) {
      const p = await open(1400, 800, 1, frame(g, g[0].includes('-5-')));
      await (await p.$('#r')).screenshot({ path: `submission/devpost/${g[0]}.png` });
      await p.close();
      console.log(`submission/devpost/${g[0]}.png`);
    }
  }
} finally { await browser.close(); }
