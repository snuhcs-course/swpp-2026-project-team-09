/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 14: the two poster readings as labels/c.first.posters.yaml and labels/c.second.posters.yaml (the first
// files stay as they are), and the gold file with the poster items replaced by the first reading where both agree,
// and c-068 and c-137 settled by the rules given for them. Usage: node posters-gold.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const LABELS = new URL('../../../../../main-server/eval/collection/labels/', import.meta.url);
const HERE = new URL('./', import.meta.url);
const facts = (x) => JSON.stringify([x.announcesEvent, x.sessions.map(({ placeText, ...rest }) => rest), x.periods.map(({ placeText, ...rest }) => rest)]);
const first = parse(readFileSync(new URL('poster-reading-1.yaml', HERE), 'utf8')).items;
const second = parse(readFileSync(new URL('poster-reading-2.yaml', HERE), 'utf8')).items;
const comment = "# Set C labels by an agent that read the posts' poster images, never edited afterwards. Only the posts whose labels said `poster: unread`, and c-105.";
writeFileSync(new URL('c.first.posters.yaml', LABELS), `${comment}\n${stringify({ labeller: 'claude-agent-poster-1', labelledOn: '2026-12-03', items: first }, { lineWidth: 0 })}`);
writeFileSync(new URL('c.second.posters.yaml', LABELS), `${comment}\n${stringify({ labeller: 'claude-agent-poster-2', labelledOn: '2026-12-03', items: second }, { lineWidth: 0 })}`);
const differ = first.filter((x, index) => facts(x) !== facts(second[index])).map(({ id }) => id);
if (differ.length > 0) throw new Error(`the poster readings differ on ${differ.join(', ')}: a third reading is needed`);

const goldText = readFileSync(new URL('c.gold.yaml', LABELS), 'utf8');
const gold = parse(goldText);
const read = new Map(first.map((item) => [item.id, item]));
gold.items = gold.items.map((item) => {
  const poster = read.get(item.id);
  return poster === undefined ? item : { ...poster, settledBy: item.settledBy, needsHuman: false, reason: null };
});
const ruled = (id, change) => {
  const index = gold.items.findIndex((item) => item.id === id);
  gold.items[index] = { ...gold.items[index], ...change(gold.items[index]), settledBy: 'ruled' };
};
ruled('c-068', (item) => ({
  sessions: item.sessions.map((session) => ({ ...session, place: '7 인문관6' })),
  note: `Ruled: "인문관 6동" takes the row whose name matches, 7 인문관6; by its number it would be 6 인문관5. ${item.note ?? ''}`.trim(),
}));
ruled('c-137', (item) => ({
  sessions: [],
  periods: [
    { n: 1, from: '2026-09-14', to: '2026-09-18', weekdays: 'all', hours: '09:00-18:00', except: [], place: '62 중앙도서관 본관', online: false, placeText: null },
  ],
  irregular: true,
  note: `Ruled: the body describes an exhibition open all week, "전시 기간: 2026년 9월 14일(화) ~ 18일(금) 09:00~ 18:00", so a period 9/14–9/18. The title and the poster name only this page's 9/18 corner, "오전 10:00-12:30". ${item.note ?? ''}`.trim(),
}));
writeFileSync(new URL('c.gold.yaml', LABELS), `${goldText.split('\n')[0]}\n${stringify(gold, { lineWidth: 0 })}`);
console.log('posters', first.length, 'gold updated');
