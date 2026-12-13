/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set D: joins each pass's batches into labels/d.first.yaml and labels/d.second.yaml, prints the agreement, and writes
// labels/d.gold.yaml when the passes agree on every pair (a difference needs a third reading first).
// Usage: node d-labels.mjs <pass1 folder> <pass2 folder>
import { createRequire } from 'node:module';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const LABELS = new URL('../../../../../main-server/eval/collection/labels/', import.meta.url);
const [first, second] = process.argv.slice(2);
const join = (folder) => readdirSync(folder).filter((n) => n.endsWith('.yaml')).toSorted().flatMap((n) => parse(readFileSync(`${folder}/${n}`, 'utf8')).items);
const a = join(first);
const b = join(second);
const comment = 'Set D labels by an agent, never edited afterwards. The rules are in GUIDE.md, "Set D".';
const write = (name, labeller, items, note = comment) => writeFileSync(new URL(name, LABELS), `# ${note}\n${stringify({ labeller, labelledOn: '2026-12-03', items }, { lineWidth: 0 })}`);
write('d.first.yaml', 'claude-agent-1', a);
write('d.second.yaml', 'claude-agent-2', b);
const both = { tt: 0, tf: 0, ft: 0, ff: 0 };
for (const [i, x] of a.entries()) both[`${x.sameEvent ? 't' : 'f'}${b[i].sameEvent ? 't' : 'f'}`] += 1;
const n = a.length;
const po = (both.tt + both.ff) / n;
const pe = ((both.tt + both.tf) / n) * ((both.tt + both.ft) / n) + ((both.ff + both.ft) / n) * ((both.ff + both.tf) / n);
console.log(`pairs ${n}, agreement ${po.toFixed(3)}, kappa ${((po - pe) / (1 - pe)).toFixed(3)}`, both);
const differ = a.filter((x, i) => x.sameEvent !== b[i].sameEvent).map(({ id }) => id);
if (differ.length > 0) {
  console.log('differ', differ);
} else {
  write('d.gold.yaml', 'claude-agents', a.map((x) => ({ ...x, settledBy: 'agreement', needsHuman: false, reason: null })), 'Set D gold labels by agents: both passes agreed on every pair. No person has checked them yet.');
  console.log('gold written; true:', a.filter((x) => x.sameEvent).map(({ id }) => id).join(' '));
}
