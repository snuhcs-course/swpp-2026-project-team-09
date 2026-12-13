/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 17: the sittings' names. Joins each pass's batches into labels/c.first.names.yaml and
// labels/c.second.names.yaml, and writes `name` into every row of the gold file: both passes' where they agree, the third
// reading's where they differ. Usage: node names.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const LABELS = new URL('../../../../../main-server/eval/collection/labels/', import.meta.url);
const HERE = new URL('names/', import.meta.url);
const join = (pass) => [1, 2, 3, 4].flatMap((k) => parse(readFileSync(new URL(`${pass}-batch-${k}.yaml`, HERE), 'utf8')).items);
const shape = (items) => items.map(({ id, sessions, periods }) => ({ id, sessions: sessions.map(({ n, name }) => ({ n, name: name ?? null })), periods: (periods ?? []).map(({ n, name }) => ({ n, name: name ?? null })) }));
const first = shape(join('first'));
const second = shape(join('second'));
const third = new Map(parse(readFileSync(new URL('third-reading.yaml', HERE), 'utf8')).items.map((item) => [item.id, item]));
const comment = "# Set C: the sittings' own names, labelled by an agent, never edited afterwards. The rules are in GUIDE.md, \"Set C\".";
writeFileSync(new URL('c.first.names.yaml', LABELS), `${comment}\n${stringify({ labeller: 'claude-agent-1', labelledOn: '2026-12-03', items: first }, { lineWidth: 0 })}`);
writeFileSync(new URL('c.second.names.yaml', LABELS), `${comment}\n${stringify({ labeller: 'claude-agent-2', labelledOn: '2026-12-03', items: second }, { lineWidth: 0 })}`);
let rows = 0;
let agreed = 0;
const settled = new Map();
for (const [index, item] of first.entries()) {
  const other = second[index];
  const names = (x) => [...x.sessions, ...x.periods].map(({ name }) => name);
  const [a, b] = [names(item), names(other)];
  rows += a.length;
  agreed += a.filter((name, k) => name === b[k]).length;
  const source = JSON.stringify(a) === JSON.stringify(b) ? item : third.get(item.id);
  if (source === undefined) throw new Error(`no third reading of ${item.id}`);
  settled.set(item.id, source);
}
const goldText = readFileSync(new URL('c.gold.yaml', LABELS), 'utf8');
const gold = parse(goldText);
for (const item of gold.items) {
  const names = settled.get(item.id);
  const nameOf = (rows, n) => rows?.find((row) => row.n === n)?.name ?? null;
  item.sessions = item.sessions.map((session) => ({ ...session, name: nameOf(names?.sessions, session.n) }));
  item.periods = item.periods.map((period) => ({ ...period, name: nameOf(names?.periods, period.n) }));
}
writeFileSync(new URL('c.gold.yaml', LABELS), `${goldText.split('\n')[0]}\n${stringify(gold, { lineWidth: 0 })}`);
console.log(`rows ${rows}, agreed ${agreed} (${(agreed / rows).toFixed(3)}), third readings ${third.size}`);
