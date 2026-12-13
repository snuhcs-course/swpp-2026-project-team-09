/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 23: the review of the audit (PR 1004). Rule 5 also moves c-070's start from registration (9:30) to the
// 일시 line's 10:00, and the notes of c-024, c-041 and c-070 lose the sentences of the old outer-span rule. A sweep of
// every gold sitting whose quoted lines mention registration found no other.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const GOLD = new URL('../../../../../main-server/eval/collection/labels/c.gold.yaml', import.meta.url);
const text = readFileSync(GOLD, 'utf8');
const gold = parse(text);
const byId = new Map(gold.items.map((item) => [item.id, item]));
const c070 = byId.get('c-070');
c070.sessions = c070.sessions.map((session) => ({ ...session, start: '2026-12-16T10:00' }));
c070.settledBy = 'audit-2026-12-03';
c070.note =
  'Audit 2026-12-03 (review): the sitting starts at the 일시 line\'s 10:00, not at registration ("9:30등록 시작"). 호암교수회관 삼성컨벤션센터 taken as row 125-1 컨벤션센타 (the 125 row the text names).';
byId.get('c-024').note =
  'Audit 2026-12-03: the sitting starts at the 일시 line\'s 14:00, not at registration (13:30). The optional 17:00~18:00 student meet-up at 나인온스버거(500동) is a separate optional gathering and is not added to the span.';
byId.get('c-041').note =
  "Audit 2026-12-03: the sitting starts at the 일시 line's 15:00, not at registration (14:50). Building 943 in the 연구공원 is the places.tsv row 943.";
writeFileSync(GOLD, `${text.split('\n')[0]}\n${stringify(gold, { lineWidth: 0 })}`);
console.log('c-070 starts at 10:00; three notes rewritten');
