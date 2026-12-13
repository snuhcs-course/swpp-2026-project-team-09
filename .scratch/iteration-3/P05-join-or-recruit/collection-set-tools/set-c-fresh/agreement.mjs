/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C's new posts (c-201–c-330): joins each pass's batches into labels/c.first.fresh.yaml and labels/c.second.fresh.yaml, prints the agreement per
// field, and writes the items the two passes differ on for the third reading.
// Usage: node agreement.mjs <pass1 folder> <pass2 folder> <disagreements.json>
import { createRequire } from 'node:module';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const LABELS = new URL('../../../../../main-server/eval/collection/labels/', import.meta.url);
const [first, second, out] = process.argv.slice(2);

const join = (folder) =>
  readdirSync(folder).filter((name) => name.endsWith('.yaml')).toSorted().flatMap((name) => parse(readFileSync(`${folder}/${name}`, 'utf8')).items);
const write = (name, labeller, items, comment) => {
  const body = stringify({ labeller, labelledOn: '2026-12-04', items }, { lineWidth: 0 });
  writeFileSync(new URL(name, LABELS), `# ${comment}\n${body}`);
};
const a = join(first);
const b = join(second);
if (a.length !== 130 || b.length !== 130) throw new Error(`items: ${a.length}, ${b.length}`);
const pass = "Labels of set C's new posts c-201–c-330 by an agent, never edited afterwards. The rules are in GUIDE.md, \"Set C\".";
write('c.first.fresh.yaml', 'claude-agent-1', a, pass);
write('c.second.fresh.yaml', 'claude-agent-2', b, pass);

const tally = {};
const count = (field, same) => {
  tally[field] ??= { n: 0, same: 0 };
  tally[field].n += 1;
  tally[field].same += same ? 1 : 0;
};
let both = { tt: 0, tf: 0, ft: 0, ff: 0 };
const differ = [];
for (const [index, x] of a.entries()) {
  const y = b[index];
  if (x.id !== y.id) throw new Error(`order: ${x.id} ${y.id}`);
  const fields = [];
  const check = (field, p, q) => {
    const same = JSON.stringify(p) === JSON.stringify(q);
    count(field, same);
    if (!same) fields.push(field);
  };
  both[`${x.isEvent ? 't' : 'f'}${y.isEvent ? 't' : 'f'}`] += 1;
  check('isEvent', x.isEvent, y.isEvent);
  check('number of sessions', x.sessions.length, y.sessions.length);
  check('number of periods', x.periods.length, y.periods.length);
  if (x.sessions.length === y.sessions.length) {
    for (const [i, s] of x.sessions.entries()) {
      const t = y.sessions[i];
      for (const key of ['start', 'end', 'place', 'online', 'name']) check(`session ${key}`, s[key], t[key]);
    }
  }
  if (x.periods.length === y.periods.length) {
    for (const [i, s] of x.periods.entries()) {
      const t = y.periods[i];
      for (const key of ['from', 'to', 'weekdays', 'hours', 'except', 'place', 'online', 'name']) check(`period ${key}`, s[key], t[key]);
    }
  }
  check('irregular', x.irregular, y.irregular);
  // Irregular alone does not send an item to the third reading: it is a remark on the shape, not a fact of the post.
  if (fields.some((field) => field !== 'irregular')) differ.push({ id: x.id, fields, first: x, second: y });
}
const n = a.length;
const po = (both.tt + both.ff) / n;
const pe = ((both.tt + both.tf) / n) * ((both.tt + both.ft) / n) + ((both.ff + both.ft) / n) * ((both.ff + both.tf) / n);
console.log('| Field | Compared | Same | Agreement |\n| --- | --- | --- | --- |');
for (const [field, { n: m, same }] of Object.entries(tally)) console.log(`| ${field} | ${m} | ${same} | ${(same / m).toFixed(3)} |`);
console.log(`isEvent kappa ${((po - pe) / (1 - pe)).toFixed(3)}, both ${JSON.stringify(both)}`);
console.log(`items that differ: ${differ.length}`);
writeFileSync(out, JSON.stringify(differ, null, 1));
