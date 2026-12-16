// Generates every artifact from palette/femme.json.
// New targets (terminal, UI, etc.) go in as modules under scripts/targets/.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildVSCodeTheme } from './targets/vscode.mjs';
import { buildPreview } from './targets/preview.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const palette = JSON.parse(readFileSync(join(root, 'palette/femme.json'), 'utf8'));

const write = (rel, content) => {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content, null, 2) + '\n');
  console.log('✓', rel);
};

// VS Code
const files = { dark: 'femme-color-theme.json', light: 'femme-light-color-theme.json' };
for (const [id, variant] of Object.entries(palette.variants)) {
  write(`vscode/themes/${files[id]}`, buildVSCodeTheme(variant, palette.roles));
}

// Preview / style guide
write('preview/index.html', buildPreview(palette));
