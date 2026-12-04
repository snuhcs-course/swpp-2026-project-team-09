/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Third held-out sample, step 3: the order in which posts are drawn, with the seed 20261205, as set-c-fresh's draw.mjs:
// each Source's candidates, less the posts already in posts.yaml, are sorted by key and shuffled (Fisher–Yates over
// mulberry32), SNU Now first, then extra.snu from the same stream. Both orders are kept whole.
import { readFileSync, writeFileSync } from 'node:fs';
const POOL = process.argv[2];
const SEED = 20261205;
const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const shuffle = (items, random) => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
const saved = new Set([...readFileSync(new URL('../../../../../main-server/eval/collection/posts.yaml', import.meta.url), 'utf8').matchAll(/^- post: (\S+)/gm)].map((m) => m[1]));
const snu = JSON.parse(readFileSync(`${POOL}/snu-list.json`, 'utf8'));
const extra = JSON.parse(readFileSync(`${POOL}/extra-list.json`, 'utf8'));
const snuKeys = snu.keys.map(({ key }) => key).filter((key) => !saved.has(`snu-${key}`)).toSorted();
const extraAll = [...new Set([...extra.default, ...extra.closed, ...extra.added].map(({ key }) => key))];
const extraKeys = extraAll.filter((key) => !saved.has(`extra-${key}`)).toSorted();
const random = mulberry32(SEED);
const draw = {
  seed: SEED,
  snu: { listed: snu.keys.length, excluded: snu.keys.length - snuKeys.length, order: shuffle(snuKeys, random) },
  extra: { listedDefault: extra.default.length, listedClosed: extra.closed.length, listedAdded: extra.added.length, listed: extraAll.length, excluded: extraAll.length - extraKeys.length, order: shuffle(extraKeys, random) },
};
writeFileSync(`${POOL}/draw.json`, JSON.stringify(draw, null, 1));
console.log(JSON.stringify({ ...draw, snu: { ...draw.snu, order: draw.snu.order.length }, extra: { ...draw.extra, order: draw.extra.order.length } }));
