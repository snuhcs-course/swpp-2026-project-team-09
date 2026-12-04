/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C's new posts: the corrections of the audit of 2026-12-04. Two agents on another model (Sonnet 5.5) labelled
// c-201–c-330 blind; their labels differ from the gold on 16 items, each checked against the saved page. The five the
// page bears out are written here; the other eleven stay, with the reason in SET-C.md. Only the gold file's appended
// part (c-201 on) is rewritten. Usage: node audit.mjs <audit c-201.yaml> <audit c-266.yaml>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const GOLD = new URL('../../../../../main-server/eval/collection/labels/c.gold.yaml', import.meta.url);
const audit = new Map(process.argv.slice(2).flatMap((path) => parse(readFileSync(path, 'utf8')).items).map((item) => [item.id, item]));
const text = readFileSync(GOLD, 'utf8');
const cut = text.indexOf('\n  - id: c-201\n');
const items = parse(text).items.filter(({ id }) => Number(id.slice(2)) > 200);
const byId = new Map(items.map((item) => [item.id, item]));

function correct(id, why, change) {
  const item = byId.get(id);
  change(item);
  item.settledBy = 'audit-2026-12-04';
  item.note = `Audit 2026-12-04: ${why} ${item.note ?? ''}`.trim();
}

// A link or a set-up sent to those "선정" after an open sign-up, with no word on how anyone is picked: an event, as set C's
// audit kept c-190 ("대상자 선정 후 ZOOM 링크 발송").
for (const [id, line] of [
  ['c-302', '선정자에게 Zoom 접속 링크를 별도 메일로 안내'],
  ['c-322', '강의 주소는 선발자에 한해 메일 송부 드립니다.'],
  ['c-325', '대상자 선정 후 ZOOM링크 발송 예정'],
  ['c-327', '설치 방법은 대상자 선정 후 별도 안내'],
]) {
  correct(id, `an open sign-up whose link or set-up goes to those 선정 ("${line}"), with no word on how anyone is picked: an event, as c-190.`, (item) => {
    const read = audit.get(id);
    item.isEvent = true;
    item.sessions = read.sessions;
    item.periods = read.periods;
    item.irregular = read.irregular;
    item.evidence = read.evidence;
  });
}
correct('c-290', 'this page is the series\' online lecture; its own place line is "비대면 ZOOM", and the in-person room is another page\'s (rule 4).', (item) => {
  for (const session of item.sessions) {
    session.place = 'none';
    session.placeText = null;
    session.online = true;
  }
  item.evidence = item.evidence.filter((line) => !line.includes('43-1'));
});
const tail = stringify({ items }, { lineWidth: 0 }).split('\n').slice(1).join('\n');
writeFileSync(GOLD, `${text.slice(0, cut + 1)}${tail}`);
console.log('audit corrections written');
