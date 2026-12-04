/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import { checkedReading } from '../src/timetable-reading/reading-checks.js';
import { answerSchema } from '../src/timetable-reading/reading-model.js';

// P05 tickets 90 and 92: the user's 에브리타임 timetable (dark, 1032 × 2000), whose Friday class, a long name over seven
// lines at the picture's right edge, was left out. The answer is the server's model's (Claude Haiku 5.5 through
// OpenRouter) on the grid found on that picture, saved on 2026-11-28; the grid's own test is
// timetable-grid-everytime-dark-2.unit.test.ts.

const ANSWER = answerSchema.parse(
  JSON.parse(readFileSync(new URL('fixtures/timetable/everytime-dark-2.answer.json', import.meta.url), 'utf8')),
);

describe('the user’s 에브리타임 timetable', () => {
  it('reads all six classes, Friday’s whole as far as it is printed, and leaves nothing out', () => {
    const reading = checkedReading(ANSWER);

    expect(reading.kind === 'read' ? reading.leftOut : null).toEqual([]);
    expect(
      reading.kind === 'read'
        ? reading.classes.map(({ name, times }) => [
            name,
            times.map(({ weekday, start, end, room }) => `${weekday} ${start}–${end} ${room ?? '-'}`),
          ])
        : [],
    ).toEqual([
      ['고급컴퓨터구조', ['monday 09:30–10:45 301-203', 'wednesday 09:30–10:45 301-203']],
      [
        '소프트웨어 개발의 원리와 실습',
        ['monday 15:30–16:45 302-311-1', 'wednesday 15:30–16:45 302-311-1', 'wednesday 19:00–20:50 302-311-1'],
      ],
      ['공학수학 2', ['tuesday 11:00–12:15 301-118', 'thursday 11:00–12:15 301-118']],
      ['한국정치의 분석과 이해', ['tuesday 12:30–13:45 83-404', 'thursday 12:30–13:45 83-404']],
      ['체력단련', ['wednesday 13:00–14:50 -']],
      ['인공지능특강 (멀티모달 인공지능을 위한 파운데이션 모델과 피지컬 월', ['friday 13:00–15:50 302-106']],
    ]);
  });
});
