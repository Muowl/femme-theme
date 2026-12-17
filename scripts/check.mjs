// Palette accessibility report: WCAG contrast, APCA Lc, and perceptual
// distance between syntax and status roles. Exits with code 1 if anything fails.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alpha, apcaLc, contrast, deltaE, hex2oklch, over } from './color.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const palette = JSON.parse(readFileSync(join(root, 'palette/femme.json'), 'utf8'));

let failures = 0;
const row = (label, value, min, unit = ':1', note = '') => {
  const ok = value >= min;
  if (!ok) failures++;
  const extra = note ? `  ${note}` : '';
  console.log(`  ${ok ? '✓' : '✗'} ${label.padEnd(36)} ${value.toFixed(2)}${unit}  (min ${min})${extra}`);
};
const lc = (fg, bg) => `Lc ${apcaLc(fg, bg).toFixed(1).padStart(6)}`;
const hueDiff = (a, b) => {
  const d = Math.abs(hex2oklch(a)[2] - hex2oklch(b)[2]) % 360;
  return d > 180 ? 360 - d : d;
};

for (const [id, v] of Object.entries(palette.variants)) {
  const isDark = id === 'dark';
  const t = { ...v.neutral, ...v.accent, ...v.hue };
  const pick = (key) => t[key];
  console.log(`\n${v.label} (${id})`);

  console.log(' Text on editor background (AA = 4.5)');
  for (const k of ['fg', 'fg2', 'fg3']) row(`neutral.${k}`, contrast(t[k], t.bg), 4.5, ':1', lc(t[k], t.bg));
  row('neutral.fg4 (line numbers)', contrast(t.fg4, t.bg), 3, ':1', lc(t.fg4, t.bg));
  for (const [role, key] of Object.entries(palette.roles.syntax)) {
    const hex = pick(key);
    row(`syntax.${role} → ${key}`, contrast(hex, t.bg), 4.5, ':1', lc(hex, t.bg));
  }
  for (const key of ['reflux', 'amber']) {
    row(`status.${key}`, contrast(t[key], t.bg), 4.5, ':1', lc(t[key], t.bg));
  }

  console.log(' Syntax & status over editor overlays (AA = 4.5)');
  const overlays = {
    lineHL: over(alpha(t.fg, isDark ? 0.035 : 0.03), t.bg),
    surface1: t.surface1,
    pinkTint: over(alpha(t.accent, 0.12), t.bg),
    selection: over(alpha(t.accent, isDark ? 0.16 : 0.13), t.bg),
    findMatch: over(alpha(t.amber, isDark ? 0.16 : 0.14), t.bg),
  };
  const checkedHues = ['iris', 'lilac', 'neon', 'absinthe', 'hair', 'glass', 'reflux', 'amber'];
  for (const [bgName, bgHex] of Object.entries(overlays)) {
    let worst = { key: '', cr: Infinity };
    for (const key of checkedHues) {
      const cr = contrast(t[key], bgHex);
      if (cr < worst.cr) worst = { key, cr };
    }
    row(`worst hue on ${bgName} (${worst.key})`, worst.cr, 4.5, ':1', lc(t[worst.key], bgHex));
  }

  console.log(' Interface');
  row('accent (border/indicator, 3:1)', contrast(t.accent, t.bg), 3, ':1', lc(t.accent, t.bg));
  row('focusBorder (3:1)', contrast(over(alpha(t.accent, isDark ? 0.65 : 0.88), t.bg), t.bg), 3);
  row('accentText', contrast(t.accentText, t.bg), 4.5, ':1', lc(t.accentText, t.bg));
  row('button: onAccent on accentFill', contrast(t.onAccent, t.accentFill), 4.5, ':1', lc(t.onAccent, t.accentFill));
  row('button hover', contrast(t.onAccent, t.accentHover), 4.5, ':1', lc(t.onAccent, t.accentHover));
  row('offline status bar', contrast(t.bg, t.fg3), 4.5, ':1', lc(t.bg, t.fg3));
  row('fg on selection', contrast(t.fg, overlays.selection), 4.5, ':1', lc(t.fg, overlays.selection));
  for (const k of ['fg', 'fg2']) row(`${k} on surface2 (widgets)`, contrast(t[k], t.surface2), 4.5, ':1', lc(t[k], t.surface2));

  console.log(' ANSI terminal');
  for (const [k, hex] of Object.entries(v.ansi)) {
    if (isDark && (k === 'black' || k === 'brightBlack')) continue;
    row(`ansi.${k}`, contrast(hex, t.bg), 4.5, ':1', lc(hex, t.bg));
  }
  if (!isDark) {
    // On light backgrounds, bright* colors must be at least as dark as their normal pair
    row('ansi brightBlack < white (contrast)', contrast(v.ansi.white, t.bg) - contrast(v.ansi.brightBlack, t.bg), 0.5, '');
    row('ansi white < brightWhite (contrast)', contrast(v.ansi.brightWhite, t.bg) - contrast(v.ansi.white, t.bg), 0.5, '');
  }

  console.log(' Perceptual distance between syntax roles (ΔE OKLab ≥ 0.10)');
  const accents = ['keyword', 'function', 'type', 'string', 'constant', 'key'];
  for (let i = 0; i < accents.length; i++)
    for (let j = i + 1; j < accents.length; j++) {
      const a = palette.roles.syntax[accents[i]];
      const b = palette.roles.syntax[accents[j]];
      if (a === b) continue;
      row(`${accents[i]} × ${accents[j]}`, deltaE(pick(a), pick(b)), 0.1, '');
    }
  row('keyword × error (ΔH ≥ 20°)', hueDiff(t.iris, t.reflux), 20, '°', `ΔE ${deltaE(t.iris, t.reflux).toFixed(3)}`);
  if (isDark) {
    row('absinthe × amber (ΔL ≥ 0.05, CVD)', Math.abs(hex2oklch(t.absinthe)[0] - hex2oklch(t.amber)[0]), 0.05, '');
  }

  // Learned from testing in real VS Code (14px): pastels with ΔE < ~0.17 from the
  // base text read as "white" (or "black" in light) and lose their meaning.
  console.log(' Separation of each accent from the base text (ΔE ≥ 0.17)');
  for (const role of accents) row(`${role} × fg`, deltaE(pick(palette.roles.syntax[role]), t.fg), 0.17, '');
}

console.log(failures ? `\n✗ ${failures} check(s) failed` : '\n✓ All within limits');
process.exit(failures ? 1 : 0);
