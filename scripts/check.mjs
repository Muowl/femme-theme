// Palette accessibility report: WCAG contrast and perceptual distance
// between syntax roles. Exits with code 1 if anything essential fails.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrast, deltaE, over } from './color.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const palette = JSON.parse(readFileSync(join(root, 'palette/femme.json'), 'utf8'));

let failures = 0;
const row = (label, value, min, unit = ':1') => {
  const ok = value >= min;
  if (!ok) failures++;
  console.log(`  ${ok ? '✓' : '✗'} ${label.padEnd(34)} ${value.toFixed(2)}${unit}  (min ${min})`);
};

for (const [id, v] of Object.entries(palette.variants)) {
  const t = { ...v.neutral, ...v.accent, ...v.hue };
  const pick = (key) => t[key];
  console.log(`\n${v.label} (${id})`);

  console.log(' Text on the editor background (AA = 4.5)');
  for (const k of ['fg', 'fg2', 'fg3']) row(`neutral.${k}`, contrast(t[k], t.bg), 4.5);
  row('neutral.fg4 (line numbers)', contrast(t.fg4, t.bg), 3);
  for (const [role, key] of Object.entries(palette.roles.syntax)) row(`syntax.${role} → ${key}`, contrast(pick(key), t.bg), 4.5);

  console.log(' Interface');
  row('accent (border/indicator, 3:1)', contrast(t.accent, t.bg), 3);
  row('accentText', contrast(t.accentText, t.bg), 4.5);
  row('button: onAccent on accentFill', contrast(t.onAccent, t.accentFill), 4.5);
  row('button hover', contrast(t.onAccent, t.accentHover), 4.5);
  const sel = over(t.accent + (id === 'dark' ? '40' : '33'), t.bg);
  row('fg on selection', contrast(t.fg, sel), 4.5);
  for (const k of ['fg', 'fg2']) row(`${k} on surface2 (widgets)`, contrast(t[k], t.surface2), 4.5);

  console.log(' Perceptual distance between syntax roles (ΔE OKLab ≥ 0.08)');
  const accents = ['keyword', 'function', 'type', 'string', 'constant', 'key'];
  for (let i = 0; i < accents.length; i++)
    for (let j = i + 1; j < accents.length; j++) {
      const a = palette.roles.syntax[accents[i]];
      const b = palette.roles.syntax[accents[j]];
      if (a === b) continue;
      row(`${accents[i]} × ${accents[j]}`, deltaE(pick(a), pick(b)), 0.08, '');
    }

  // Learned from testing in real VS Code (14px): pastels with ΔE < ~0.17 from the
  // base text read as "white" (or "black" in light) and lose their meaning.
  console.log(' Separation of each accent from the base text (ΔE ≥ 0.17)');
  for (const role of accents) row(`${role} × fg`, deltaE(pick(palette.roles.syntax[role]), t.fg), 0.17, '');
}

console.log(failures ? `\n✗ ${failures} check(s) failed` : '\n✓ All within limits');
process.exit(failures ? 1 : 0);
