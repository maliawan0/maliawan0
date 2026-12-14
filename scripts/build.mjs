// Writes every animated SVG used by the README into assets/.
// Run: node scripts/build.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets');
mkdirSync(out, { recursive: true });

const files = {};
const only = process.argv[2];

const modules = [
  ['./hero.mjs', (m) => ({ 'hero.svg': m.hero() })],
  ['./stack.mjs', (m) => ({ 'stack.svg': m.stack() })],
  ['./cards.mjs', (m) => m.cards()],
  ['./ui.mjs', (m) => m.ui()],
  ['./outro.mjs', (m) => ({ 'outro.svg': m.outro() })],
];

for (const [path, make] of modules) {
  let mod;
  try {
    mod = await import(path);
  } catch (err) {
    if (err.code === 'ERR_MODULE_NOT_FOUND') continue;
    throw err;
  }
  Object.assign(files, make(mod));
}

for (const [name, svg] of Object.entries(files)) {
  if (only && !name.startsWith(only)) continue;
  writeFileSync(join(out, name), svg);
  console.log(`${name.padEnd(22)} ${(svg.length / 1024).toFixed(1)} KB`);
}
