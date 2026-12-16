// Builds preview/index.html: the palette plus a VS Code mock-up in the theme's real colors.
// Works as visual QA (no need to install the theme) and as a style guide.

import { contrast, hex2oklch, over } from '../color.mjs';
import { tokensFor } from './vscode.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Hand-tokenized sample code: ⟦role|text⟧ (roles = keys of roles.syntax).
const SAMPLE = [
  "⟦comment|// Femme's Deception — triple round⟧",
  "⟦keyword|import⟧ ⟦punctuation|{⟧ ⟦variable|useState⟧ ⟦punctuation|}⟧ ⟦keyword|from⟧ ⟦string|\"react\"⟧⟦punctuation|;⟧",
  "⟦keyword|import⟧ ⟦keyword|type⟧ ⟦punctuation|{⟧ ⟦type|Shot⟧ ⟦punctuation|}⟧ ⟦keyword|from⟧ ⟦string|\"./bar\"⟧⟦punctuation|;⟧",
  "",
  "⟦keyword|const⟧ ⟦constant|MAX_SHOTS⟧ ⟦operator|=⟧ ⟦constant|3⟧⟦punctuation|;⟧",
  "",
  "⟦keyword|interface⟧ ⟦type|Props⟧ ⟦punctuation|{⟧",
  "  ⟦variable|rival⟧⟦operator|:⟧ ⟦type|string⟧⟦punctuation|;⟧",
  "  ⟦variable|deceptive⟧⟦operator|?:⟧ ⟦type|boolean⟧⟦punctuation|;⟧",
  "⟦punctuation|}⟧",
  "",
  "⟦keyword|export⟧ ⟦keyword|function⟧ ⟦function|Bar⟧⟦punctuation|({⟧ ⟦variable|rival⟧⟦punctuation|,⟧ ⟦variable|deceptive⟧ ⟦operator|=⟧ ⟦constant|true⟧ ⟦punctuation|}:⟧ ⟦type|Props⟧⟦punctuation|) {⟧",
  "  ⟦keyword|const⟧ ⟦punctuation|[⟧⟦variable|shots⟧⟦punctuation|,⟧ ⟦variable|setShots⟧⟦punctuation|]⟧ ⟦operator|=⟧ ⟦function|useState⟧⟦punctuation|<⟧⟦type|Shot⟧⟦punctuation|[]>([])⟧⟦punctuation|;⟧",
  "  ⟦keyword|const⟧ ⟦variable|reflux⟧ ⟦operator|=⟧ ⟦regex|/hic+/i⟧⟦punctuation|.⟧⟦function|test⟧⟦punctuation|(⟧⟦variable|rival⟧⟦punctuation|);⟧",
  "",
  "  ⟦keyword|return⟧ ⟦punctuation|(⟧",
  "    ⟦punctuation|<⟧⟦type|Table⟧ ⟦attribute|className⟧⟦operator|=⟧⟦string|\"bar\"⟧ ⟦attribute|onPour⟧⟦operator|=⟧⟦keyword|{⟧⟦punctuation|()⟧ ⟦keyword|=>⟧ ⟦function|setShots⟧⟦punctuation|([⟧⟦operator|...⟧⟦variable|shots⟧⟦punctuation|,⟧ ⟦function|pour⟧⟦punctuation|()])⟧⟦keyword|}⟧⟦punctuation|>⟧",
  "      ⟦keyword|{⟧⟦variable|shots⟧⟦punctuation|.⟧⟦property|length⟧ ⟦operator|>=⟧ ⟦constant|MAX_SHOTS⟧ ⟦operator|?⟧ ⟦string|\"Triple!\"⟧ ⟦operator|:⟧ ⟦string|`⟧⟦keyword|${⟧⟦variable|rival⟧⟦keyword|}⟧⟦string|, drink?⟧⟦escape|\\n⟧⟦string|`⟧⟦keyword|}⟧",
  "    ⟦punctuation|</⟧⟦type|Table⟧⟦punctuation|>⟧",
  "  ⟦punctuation|);⟧",
  "⟦punctuation|}⟧",
];

function renderCode(role, t) {
  return SAMPLE.map((line, i) => {
    const html = line.replace(/⟦([a-z]+)\|(.*?)⟧/g, (_, r, txt) => `<span style="color:${role(r) ?? t.fg}">${esc(txt)}</span>`);
    const n = i + 1;
    const active = n === 17;
    const sel = n === 18;
    return `<div class="ln${active ? ' active' : ''}${sel ? ' sel' : ''}"><span class="num">${n}</span><span class="code">${html || '&nbsp;'}${active ? '<span class="cursor"></span>' : ''}</span></div>`;
  }).join('');
}

function mock(variant, roles) {
  const { t, role, status } = tokensFor(variant, roles);
  const a = variant.ansi;
  const files = [
    ['palette', 'dir', t.fg2],
    ['femme.json', '', status('modified'), 'M'],
    ['scripts', 'dir', t.fg2],
    ['build.mjs', '', t.fg2],
    ['bar.tsx', 'sel', t.fg],
    ['shots.ts', '', status('added'), 'U'],
    ['reflux.ts', '', status('deleted'), 'D'],
    ['.env', '', t.disabled],
  ];
  const sideItems = files
    .map(([name, kind, color, badge]) =>
      `<div class="file ${kind}" style="color:${color}">${kind === 'dir' ? '▾ ' : '&nbsp;&nbsp;&nbsp;'}${name}${badge ? `<span class="badge-letter">${badge}</span>` : ''}</div>`)
    .join('');
  const term = [
    [[t.fg3, '~/femme'], [t.fg4, ' on '], [a.magenta, ' main'], [a.green, ' ✓']],
    [[t.accent, '❯ '], [t.fg, 'npm run build']],
    [[a.green, '✓ '], [t.fg2, 'vscode/themes/femme-color-theme.json']],
    [[a.green, '✓ '], [t.fg2, 'vscode/themes/femme-light-color-theme.json']],
    [[a.yellow, '⚠ 1 warning  '], [a.red, '✗ 0 errors  '], [a.blue, 'ℹ 640 colors  '], [a.cyan, '→ preview/index.html']],
  ]
    .map((segs) => `<div>${segs.map(([c, s]) => `<span style="color:${c}">${esc(s)}</span>`).join('')}</div>`)
    .join('');
  const ansiStrip = Object.entries(a)
    .map(([k, v]) => `<span class="ansi" title="${k} ${v}" style="background:${v}"></span>`)
    .join('');

  return `
<div class="win" style="
  --bg:${t.bg};--deep:${t.bgDeep};--s1:${t.surface1};--s2:${t.surface2};--bd:${t.border};--bds:${t.borderStrong};
  --fg:${t.fg};--fg2:${t.fg2};--fg3:${t.fg3};--fg4:${t.fg4};--dis:${t.disabled};
  --ac:${t.accent};--acf:${t.accentFill};--onac:${t.onAccent};--act:${t.accentText};
  --sel:${over(t.accent + (t.isDark ? '40' : '33'), t.bg)};--line:${over(t.fg + (t.isDark ? '09' : '08'), t.bg)};
  --tint:${over(t.accent + '24', t.bg)};--neon:${t.neon};">
  <div class="title"><span class="dots"><i></i><i></i><i></i></span><span class="cmd">femme — bar.tsx</span></div>
  <div class="body">
    <div class="activity">
      <div class="act on">▣</div><div class="act">⌕</div><div class="act">⑂<span class="pill">3</span></div><div class="act">▷</div><div class="act">⊞</div>
    </div>
    <div class="side">
      <div class="side-title">EXPLORER</div>
      <div class="side-head">▾ FEMME</div>
      ${sideItems}
    </div>
    <div class="main">
      <div class="tabs">
        <div class="tab on">bar.tsx</div><div class="tab">femme.json <span class="dot" style="background:${status('modified')}"></span></div><div class="tab">README.md</div>
      </div>
      <div class="crumbs">src › components › <span>bar.tsx</span> › <span style="color:${role('function')}">Bar</span></div>
      <div class="editor">
        ${renderCode(role, t)}
        <div class="squiggle-note" style="color:${status('error')}">● 1 error <span style="color:${status('warning')}">▲ 1 warning</span></div>
      </div>
      <div class="panel">
        <div class="ptabs"><span>PROBLEMS</span><span>OUTPUT</span><span class="on">TERMINAL</span></div>
        <div class="term">${term}<div class="ansirow">${ansiStrip}</div></div>
      </div>
    </div>
  </div>
  <div class="status">
    <span class="remote">&gt;&lt; WSL</span><span>⑂ main*</span><span style="color:${status('error')}">⊗ 1</span><span style="color:${status('warning')}">⚠ 1</span>
    <span class="grow"></span><span>Ln 17, Col 42</span><span>UTF-8</span><span>TypeScript JSX</span>
  </div>
  <div class="widgets">
    <button class="btn">Install theme</button><button class="btn2">Cancel</button>
    <span class="badge-acc">7</span>
    <span class="input">Search <b>fem</b>me…</span>
  </div>
</div>`;
}

function swatches(variant, roles) {
  const { t } = tokensFor(variant, roles);
  const cell = (name, hex) => {
    const [L, C, H] = hex2oklch(hex);
    const cr = contrast(hex, t.bg);
    const txt = contrast(hex, '#000000') > contrast(hex, '#ffffff') ? '#000000' : '#ffffff';
    return `<div class="sw"><div class="chip" style="background:${hex};color:${txt}">${cr.toFixed(1)}</div><b>${name}</b><code>${hex}</code><small>L ${L.toFixed(2)} C ${C.toFixed(2)} H ${H.toFixed(0)}</small></div>`;
  };
  const group = (title, obj) =>
    `<h4>${title}</h4><div class="row">${Object.entries(obj).map(([k, v]) => cell(k, v)).join('')}</div>`;
  return group('Neutrals (ink)', variant.neutral) + group('UI accent', variant.accent) + group('Hues', variant.hue) + group('ANSI', variant.ansi);
}

export function buildPreview(palette) {
  const refs = Object.entries(palette.references)
    .map(([k, r]) => `<div class="sw"><div class="chip" style="background:${r.hex}"></div><b>${k}</b><code>${r.hex}</code><small>${esc(r.from)}</small></div>`)
    .join('');
  const syntaxTable = Object.entries(palette.roles.syntax)
    .map(([role, key]) => {
      const d = palette.variants.dark;
      const l = palette.variants.light;
      const find = (v) => v.neutral[key] ?? v.hue[key];
      return `<tr><td>${role}</td><td><code>${key}</code></td><td><span class="mini" style="background:${find(d)}"></span>${find(d)}</td><td><span class="mini" style="background:${find(l)}"></span>${find(l)}</td></tr>`;
    })
    .join('');
  const variants = Object.values(palette.variants);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Femme — palette and preview</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #080607; color: #eee7ea; font: 14px/1.5 "Geist", "Inter", system-ui, sans-serif; }
  main { max-width: 1240px; margin: 0 auto; padding: 48px 24px 96px; }
  h1 { font-size: 40px; letter-spacing: -0.04em; margin: 0 0 4px; font-weight: 600; }
  h1 span { color: #f79cb1; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .08em; color: #8e818e; margin: 56px 0 16px; font-weight: 500; border-bottom: 1px solid #251e21; padding-bottom: 8px; }
  h3 { font-size: 20px; letter-spacing: -0.02em; margin: 40px 0 12px; font-weight: 600; }
  h4 { font-size: 12px; color: #8e818e; font-weight: 500; margin: 20px 0 8px; }
  p.lead { color: #b1a5af; max-width: 720px; margin: 8px 0 0; }
  code, .mono { font-family: "Geist Mono", "JetBrains Mono", "Cascadia Code", Consolas, monospace; }
  .row { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 12px; }
  .sw { display: flex; flex-direction: column; gap: 2px; font-size: 12px; }
  .sw .chip { height: 56px; border-radius: 6px; border: 1px solid #ffffff14; display: flex; align-items: flex-end; justify-content: flex-end; padding: 4px 6px; font: 11px "Geist Mono", Consolas, monospace; }
  .sw code { color: #b1a5af; font-size: 11px; }
  .sw small { color: #756b74; font-size: 11px; line-height: 1.3; }
  table { border-collapse: collapse; width: 100%; font-size: 13px; }
  td, th { border-bottom: 1px solid #251e21; padding: 6px 8px; text-align: left; }
  th { color: #8e818e; font-weight: 500; }
  .mini { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 8px; vertical-align: -1px; }
  .pair { display: grid; gap: 32px; }

  /* VS Code mock-up */
  .win { background: var(--bg); color: var(--fg); border: 1px solid var(--bd); border-radius: 10px; overflow: hidden; font: 13px/1.6 "Geist Mono", "JetBrains Mono", "Cascadia Code", Consolas, monospace; box-shadow: 0 24px 64px #00000066; }
  .title { height: 36px; display: flex; align-items: center; border-bottom: 1px solid var(--bd); padding: 0 12px; position: relative; }
  .dots i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: var(--bds); margin-right: 6px; }
  .cmd { position: absolute; left: 50%; transform: translateX(-50%); background: var(--s1); border: 1px solid var(--bd); color: var(--fg2); border-radius: 6px; padding: 1px 80px; font-size: 12px; }
  .body { display: grid; grid-template-columns: 44px 200px 1fr; min-height: 560px; }
  .activity { border-right: 1px solid var(--bd); display: flex; flex-direction: column; align-items: center; padding-top: 8px; gap: 6px; }
  .act { width: 44px; height: 40px; display: grid; place-items: center; color: var(--fg4); font-size: 18px; position: relative; border-left: 2px solid transparent; }
  .act.on { color: var(--fg); border-left-color: var(--ac); }
  .pill { position: absolute; right: 6px; bottom: 6px; background: var(--acf); color: var(--onac); font-size: 9px; line-height: 14px; min-width: 14px; border-radius: 7px; text-align: center; font-weight: 700; }
  .side { border-right: 1px solid var(--bd); color: var(--fg2); font-size: 12.5px; padding: 0; }
  .side-title { padding: 10px 16px; font-size: 11px; color: var(--fg); letter-spacing: .04em; }
  .side-head { padding: 2px 8px; font-size: 11px; color: var(--fg); font-weight: 700; border-top: 1px solid var(--bd); }
  .file { padding: 1px 12px; display: flex; }
  .file.sel { background: var(--tint); outline: 1px solid color-mix(in srgb, var(--ac) 50%, transparent); outline-offset: -1px; }
  .badge-letter { margin-left: auto; }
  .main { display: grid; grid-template-rows: 35px 24px 1fr 170px; min-width: 0; }
  .tabs { display: flex; border-bottom: 1px solid var(--bd); }
  .tab { padding: 0 16px; display: flex; align-items: center; gap: 8px; color: var(--fg3); font-size: 12.5px; border-bottom: 1px solid transparent; margin-bottom: -1px; }
  .tab.on { color: var(--fg); border-bottom-color: var(--ac); }
  .tab .dot { width: 7px; height: 7px; border-radius: 50%; }
  .crumbs { color: var(--fg3); font-size: 12px; padding: 2px 16px; }
  .crumbs span { color: var(--fg); }
  .editor { padding: 6px 0; overflow: hidden; position: relative; }
  .ln { display: flex; white-space: pre; }
  .ln.active { background: var(--line); }
  .ln.active .num { color: var(--fg); }
  .ln.sel .code { background: linear-gradient(90deg, transparent 0 2ch, var(--sel) 2ch 34ch, transparent 34ch); }
  .num { width: 48px; text-align: right; padding-right: 20px; color: var(--fg4); flex: none; }
  .cursor { display: inline-block; width: 2px; height: 1.2em; background: var(--ac); vertical-align: -3px; margin-left: 1px; }
  .squiggle-note { position: absolute; right: 16px; top: 8px; font-size: 11px; }
  .panel { border-top: 1px solid var(--bd); }
  .ptabs { display: flex; gap: 20px; padding: 6px 16px 0; font-size: 11px; color: var(--fg3); }
  .ptabs .on { color: var(--fg); border-bottom: 1px solid var(--ac); padding-bottom: 4px; }
  .term { padding: 8px 16px; font-size: 12.5px; }
  .ansirow { margin-top: 8px; display: flex; gap: 4px; }
  .ansi { width: 22px; height: 12px; border-radius: 3px; display: inline-block; }
  .status { height: 24px; border-top: 1px solid var(--bd); display: flex; align-items: center; gap: 14px; font-size: 11.5px; color: var(--fg2); padding-right: 12px; }
  .status .remote { background: var(--acf); color: var(--onac); padding: 0 10px; height: 100%; display: flex; align-items: center; font-weight: 600; }
  .status .grow { flex: 1; }
  .widgets { border-top: 1px solid var(--bd); padding: 14px 16px; display: flex; gap: 12px; align-items: center; background: var(--deep); font-family: "Geist", "Inter", system-ui, sans-serif; }
  .btn { background: var(--acf); color: var(--onac); border: 0; border-radius: 6px; padding: 6px 14px; font: 600 12.5px inherit; }
  .btn2 { background: var(--s2); color: var(--fg); border: 1px solid var(--bd); border-radius: 6px; padding: 6px 14px; font: 500 12.5px inherit; }
  .badge-acc { background: var(--acf); color: var(--onac); font-size: 11px; font-weight: 700; border-radius: 10px; padding: 0 7px; }
  .input { border: 1px solid var(--bds); border-radius: 6px; padding: 4px 10px; color: var(--fg4); font-size: 12.5px; min-width: 200px; }
  .input b { color: var(--act); font-weight: 700; }
</style>
</head>
<body>
<main>
  <h1>Femme<span>.</span></h1>
  <p class="lead">${esc(palette.description)}</p>
  <p class="lead">${esc(palette.concept)}</p>

  <h2>References sampled from the official art</h2>
  <div class="row">${refs}</div>

  <h2>Syntax roles</h2>
  <table><tr><th>role</th><th>token</th><th>dark</th><th>light</th></tr>${syntaxTable}</table>

  ${variants
    .map(
      (v) => `<h2>${v.label}</h2>
  <div class="pair">${mock(v, palette.roles)}<div>${swatches(v, palette.roles)}</div></div>`,
    )
    .join('\n')}
  <p class="lead" style="margin-top:48px;font-size:12px;color:#756b74">The number on each swatch is its WCAG contrast against that variant's editor background. Generated by <code>npm run build</code>.</p>
</main>
</body>
</html>`;
}
