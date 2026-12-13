/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 15: the development and held-out parts, 30 posts of each Source for development and the rest held out,
// drawn with the seed 20261203 (mulberry32, Fisher–Yates over each Source's ids in order). Writes `part` into set-c.yaml.
import { readFileSync, writeFileSync } from 'node:fs';
const PATH = new URL('../../../../../main-server/eval/collection/set-c.yaml', import.meta.url);
const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const random = mulberry32(20261203);
const shuffle = (items) => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
const text = readFileSync(PATH, 'utf8');
const items = [...text.matchAll(/^- id: (c-\d{3})\n  post: (\S+)\n/gm)].map(([, id, post]) => ({ id, post }));
const development = new Set();
for (const prefix of ['snu-', 'extra-']) {
  for (const { id } of shuffle(items.filter(({ post }) => post.startsWith(prefix))).slice(0, 30)) development.add(id);
}
const [header] = text.split(/^- id:/m);
const body = items.map(({ id, post }) => `- id: ${id}\n  post: ${post}\n  part: ${development.has(id) ? 'development' : 'held-out'}\n`).join('');
writeFileSync(PATH, header.replace('No answers here: those go in labels/.', 'No answers here: those go in labels/. `part`: 30 posts of each Source\n# for development, drawn with the seed 20261203; the held-out part is read by no evaluated model until the user says so.') + body);
console.log('development', development.size);
