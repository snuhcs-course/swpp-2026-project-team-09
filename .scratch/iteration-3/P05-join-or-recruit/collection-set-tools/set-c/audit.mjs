/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 22: the corrections of the audit of 2026-12-03 (README, Set C, "Audit"), each checked against the saved
// page before it was written here. Four agents on another model read all 200 posts blind and then compared with the
// gold file. The corrections the page did not bear out are left out and listed in SET-C.md. The first files stay as
// they are. Usage: node audit.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const GOLD = new URL('../../../../../main-server/eval/collection/labels/c.gold.yaml', import.meta.url);
const text = readFileSync(GOLD, 'utf8');
const gold = parse(text);
const byId = new Map(gold.items.map((item) => [item.id, item]));
const changed = new Map();

function audit(id, why, change) {
  const item = byId.get(id);
  change(item);
  item.settledBy = 'audit-2026-12-03';
  item.note = `Audit 2026-12-03: ${why} ${item.note ?? ''}`.trim();
  changed.set(id, why);
}

function noEvent(item) {
  item.isEvent = false;
  item.sessions = [];
  item.periods = [];
  item.irregular = false;
  item.needsHuman = false;
  item.reason = null;
}

// Chosen by screening or by the content of the application, as the body says.
audit('c-110', 'participants are chosen after a phone interview ("전화 사전면담 … 선정합니다"): no event.', noEvent);
audit('c-157', 'participants are chosen after a pre-screening ("Participation depends on the program\'s fit"): no event.', noEvent);
audit('c-159', 'participants are chosen by their applications ("직접선발 방식으로 최종 참여자 … 선정"): no event.', noEvent);
audit('c-172', 'participants are chosen by their applications ("직접선발 방식으로 최종 참여자 … 선정"): no event.', noEvent);
audit('c-160', 'participants are chosen after a phone screening ("will be selected"): no event.', noEvent);
// An exhibition whose days are written is an event on each of them.
audit('c-100', 'an exhibition open on the days it writes ("기 간: 2026. 12. 4.(금) ~ 12. 19.(토)", "장 소: 중앙도서관 관정관 1층 관정 갤러리") is an event; the span ruling is for programmes whose gathering days are unknown.', (item) => {
  item.isEvent = true;
  item.sessions = [];
  item.periods = [
    { n: 1, from: '2026-12-04', to: '2026-12-19', weekdays: 'all', hours: 'none', except: [], place: '62-1 중앙도서관 관정관', online: false, placeText: null, name: null },
  ];
  item.evidence = ['● 기   간: 2026. 12. 4.(금) ~ 12. 19.(토)', '● 장   소: 중앙도서관 관정관 1층 관정 갤러리'];
});
audit('c-170', 'only the span 06.22–08.21 and the weekday of its title, like its siblings c-169, c-196, c-198: no event.', noEvent);
audit('c-068', '"인문관 6동" is building number 6, `6 인문관5` (c-094 has the same room and that row).', (item) => {
  for (const session of item.sessions) session.place = '6 인문관5';
});
audit('c-191', 'the title, the table row and the 활동기간 agree on 10/28; the body\'s "10월 21일" is the day sign-up closes.', (item) => {
  item.sessions = item.sessions.map((session) => ({ ...session, start: '2026-10-28T19:00', end: '2026-10-28T21:00' }));
  item.irregular = true;
  item.needsHuman = false;
  item.reason = null;
});
// Names: a single sitting's name is null when the title already says it.
for (const id of ['c-007', 'c-023', 'c-029', 'c-035', 'c-042', 'c-045', 'c-102', 'c-114', 'c-122', 'c-124', 'c-156', 'c-162', 'c-193']) {
  audit(id, "the one sitting's name is null: the title already says it.", (item) => {
    for (const session of item.sessions) session.name = null;
  });
}
audit('c-104', "each lecture takes its 강좌명 from the table's rows.", (item) => {
  const names = ['영어논문작성의 기초', 'Methodology + Results', 'Introduction + Discussion', '투고 실무 (Cover letter, Response letter) + AI 활용'];
  item.sessions.forEach((session, index) => (session.name = names[index]));
});
audit('c-105', "each session takes its title from the poster.", (item) => {
  const names = ['Employment Trends in Korea and Major Visa Categories', 'Korean Resume Writing', 'Career Talk with a DYD Executive', 'Mock Interview Practice'];
  item.sessions.forEach((session, index) => (session.name = names[index]));
});
audit('c-006', 'two classes to choose from at the same time (본격시작반, 실력늘리는반): irregular.', (item) => {
  item.irregular = true;
});
audit('c-177', 'placeText as the post writes it.', (item) => {
  for (const session of item.sessions) session.placeText = '온라인(via Zoom)';
});
audit('c-190', 'placeText as the post writes it.', (item) => {
  for (const session of item.sessions) session.placeText = 'ZOOM을 활용한 비대면';
});
// A sitting starts at the time its 일시 line states, not at registration before it.
audit('c-024', 'the sitting starts at the 일시 line\'s 14:00, not at registration (13:30).', (item) => {
  item.sessions = item.sessions.map((session) => ({ ...session, start: '2026-11-20T14:00' }));
});
audit('c-041', 'the sitting starts at the 일시 line\'s 15:00, not at registration (14:50).', (item) => {
  item.sessions = item.sessions.map((session) => ({ ...session, start: '2026-12-03T15:00' }));
});
writeFileSync(GOLD, `${text.split('\n')[0]}\n${stringify(gold, { lineWidth: 0 })}`);
console.log(changed.size, [...changed.keys()].join(' '));
