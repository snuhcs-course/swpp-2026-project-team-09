/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C's third held-out sample: the audit of 2026-12-04. One agent on another model (Sonnet 5.5) labelled c-331–c-400
// blind (audit-labels/c-331.yaml); it differs from the gold on 3 items, none borne out by the page (SET-C.md). Every
// reader called c-375, c-384 and c-385 no event for wording set C's audits already ruled on: a link sent to those "선발" or
// "선정" after an open sign-up is an event (c-190, c-302, c-322, c-325). They are made events here by that ruling, with
// the sittings their pages give; all are online, so nothing of them may be published. Only c-331 on is rewritten.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const GOLD = new URL('../../../../../main-server/eval/collection/labels/c.gold.yaml', import.meta.url);
const text = readFileSync(GOLD, 'utf8');
const cut = text.indexOf('\n  - id: c-331\n');
const items = parse(text).items.filter(({ id }) => Number(id.slice(2)) > 330);
const byId = new Map(items.map((item) => [item.id, item]));
const online = (n, start, end) => ({ n, start, end, place: 'none', online: true, placeText: null, name: null });

for (const [id, line, sessions, evidence] of [
  ['c-375', '강의 주소는 선발자에 한해 메일 송부 드립니다.', [online(1, '2026-10-21T15:00', '2026-10-21T16:00')], ['[1회차] 기간: 2026.10.21. 15:00 ~ 2026.10.21. 16:00 / 장소: ZOOM']],
  ['c-384', 'ZOOM을 활용한 비대면(대상자 선정 후 ZOOM링크 발송 예정)', [online(1, '2026-12-01T13:00', '2026-12-01T15:00'), online(2, '2026-12-08T13:00', '2026-12-08T16:00')], ['3. 일정: 2026. 12. 1.(화) 13~15시, 12. 8.(화) 13~16시', '5. 운영방식: ZOOM을 활용한 비대면(대상자 선정 후 ZOOM링크 발송 예정)']],
  ['c-385', 'ZOOM을 활용한 비대면 (대상자 선정 후 ZOOM링크 발송 예정)', [online(1, '2026-10-20T13:30', '2026-10-20T16:30')], ['[1회차] 기간: 2026.10.20. 13:30 ~ 2026.10.20. 16:30 / 장소: ZOOM을 활용한 비대면 특강']],
]) {
  const item = byId.get(id);
  Object.assign(item, { isEvent: true, sessions, periods: [], irregular: false, evidence, settledBy: 'audit-2026-12-04' });
  item.note = `Audit 2026-12-04: an open sign-up whose link goes to those 선정 or 선발 ("${line}"), with no word on how anyone is picked: an event, as c-190, c-322 and c-325. ${item.note ?? ''}`.trim();
}
const tail = stringify({ items }, { lineWidth: 0 }).split('\n').slice(1).join('\n');
writeFileSync(GOLD, `${text.slice(0, cut + 1)}${tail}`);
console.log('audit corrections written');
