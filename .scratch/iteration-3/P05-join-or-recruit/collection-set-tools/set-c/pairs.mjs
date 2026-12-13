/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set D, the same-event pairs of set C's posts: every pair linked by a body link, every pair with a sitting on the same
// day at the same Place, every pair on a same day with similar titles (Dice of title bigrams >= 0.3), then with the seed
// 20261203 a draw of series rounds (titles >= 0.6, no shared day), of same-day pairs across Sources, and of same-day
// pairs within one Source. Days and Places come from c.gold.yaml. Writes main-server/eval/collection/set-d.yaml.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse } = require('yaml');
const COLLECTION = new URL('../../../../../main-server/eval/collection/', import.meta.url);
const read = (name) => parse(readFileSync(new URL(name, COLLECTION), 'utf8'));
const gold = read('labels/c.gold.yaml').items.filter(({ announcesEvent }) => announcesEvent);
const post = new Map(read('set-c.yaml').map(({ id, post: name }) => [id, name]));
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
const bigrams = (t) => { t = t.replace(/\s/g, ''); const s = new Set(); for (let i = 0; i < t.length - 1; i++) s.add(t.slice(i, i + 2)); return s; };
const dice = (a, b) => { const A = bigrams(a), B = bigrams(b); let k = 0; for (const x of A) if (B.has(x)) k++; return (2 * k) / (A.size + B.size || 1); };
const sittings = (item) => [
  ...item.sessions.filter(({ start }) => start !== 'none').map(({ start, place }) => [start.slice(0, 10), place]),
  ...item.periods.flatMap(({ from, to, place }) => { const out = []; for (let t = Date.parse(from); t <= Date.parse(to); t += 864e5) out.push([new Date(t).toISOString().slice(0, 10), place]); return out; }),
];
const isSnu = (id) => post.get(id).startsWith('snu-');
const keyOf = new Map([...post].map(([id, name]) => [name.replace('extra-', ''), id]));

const pairs = new Map();
const add = (a, b, chosenAs) => { const key = [a, b].toSorted().join(' '); if (!pairs.has(key)) pairs.set(key, { a, b, chosenAs }); };
for (const item of gold.filter(({ id }) => isSnu(id))) {
  const html = readFileSync(new URL(`posts/${post.get(item.id)}.html`, COLLECTION), 'utf8');
  for (const key of new Set(html.match(/PGM\d{9}/g) ?? [])) if (keyOf.has(key) && keyOf.get(key) !== item.id) add(item.id, keyOf.get(key), 'body-link');
}
const all = [];
for (let i = 0; i < gold.length; i++) for (let j = i + 1; j < gold.length; j++) {
  const [x, y] = [gold[i], gold[j]];
  const [sx, sy] = [sittings(x), sittings(y)];
  const days = new Set(sy.map(([day]) => day));
  all.push({
    a: x.id, b: y.id,
    sameDay: sx.some(([day]) => days.has(day)),
    samePlace: sx.some(([day, place]) => place !== 'none' && sy.some(([d, p]) => d === day && p === place)),
    title: dice(x.title, y.title),
    across: isSnu(x.id) !== isSnu(y.id),
  });
}
for (const p of all.filter(({ samePlace }) => samePlace)) add(p.a, p.b, 'same-day-same-place');
for (const p of all.filter(({ sameDay, title }) => sameDay && title >= 0.3)) add(p.a, p.b, 'same-day-similar-title');
const draw = (pool, n, chosenAs) => { let k = 0; for (const p of shuffle(pool)) { if (k === n) break; const before = pairs.size; add(p.a, p.b, chosenAs); k += pairs.size - before; } };
draw(all.filter(({ sameDay, title }) => !sameDay && title >= 0.6), 35, 'series-round');
draw(all.filter(({ sameDay, across }) => sameDay && across), 25, 'same-day-across');
draw(all.filter(({ sameDay, across }) => sameDay && !across), 15, 'same-day-within');
const items = [...pairs.values()].map((pair, index) => {
  const [a, b] = random() < 0.5 ? [pair.a, pair.b] : [pair.b, pair.a];
  return `- id: d-${String(index + 1).padStart(3, '0')}\n  a: ${a}\n  b: ${b}\n  chosenAs: ${pair.chosenAs}\n`;
});
const header = `################################################################################
# AI-generated with Claude
#
# 2026-12-03  Opus 5.5   prompted by fyoon46
################################################################################

# Set D: pairs of set C's posts for the same-event step, each with why it was drawn, not its answer (labels/d.*.yaml).
`;
writeFileSync(new URL('set-d.yaml', COLLECTION), header + items.join(''));
const counts = {};
for (const { chosenAs } of pairs.values()) counts[chosenAs] = (counts[chosenAs] ?? 0) + 1;
console.log(pairs.size, counts);
