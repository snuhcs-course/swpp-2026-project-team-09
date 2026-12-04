/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of a sitting whose day is known and not its time (P05-130), with DAY_ONLY_PUBLICATION off and on: a day
// alone read by the rules or by a Judgement, a period without hours, and what each stores of its time of day.

import { ruleReading } from '../src/global-events/collected-posts.service.js';
import { type CollectedSession } from '../src/global-events/dto/events-collected.dto.js';
import { type AnsweredSession, type JudgedSession } from '../src/global-events/judgement-answer.js';
import { checkedSessions } from '../src/global-events/judgement-checks.js';
import { POST_SOURCES } from '../src/global-events/post-sources.js';
import { publishedValues } from '../src/global-events/draft-values.js';

const PLACE = { id: 'b', name: '제1공학관', number: '301', latitude: 37.45, longitude: 126.95 };
const PLACE_LINE = '- 장소: 301동 117호';
const DAY_LINE = '- 일시: 2026. 11. 23.(월) 오후';

function judged(dayOnly: boolean, lines: string[], changes: Partial<AnsweredSession> = {}): JudgedSession[] {
  return checkedSessions(
    {
      isEvent: true,
      sessions: [
        {
          start: '2026-11-23',
          end: null,
          place: '301동 117호',
          name: null,
          period: null,
          lines: { start: [lines[0] ?? ''], end: [], place: [PLACE_LINE], name: [], period: [] },
          ...changes,
        },
      ],
    },
    {
      post: { title: '공청회', text: [...lines, PLACE_LINE].join('\n') },
      source: POST_SOURCES.snu_events,
      places: [PLACE],
      now: new Date('2026-11-01T12:00:00+09:00'),
      readStarts: [],
      dayOnly,
    },
  );
}

function failing(session: JudgedSession | undefined): string[] {
  return session?.checks.filter(({ passed }) => !passed).map(({ name }) => name) ?? ['none'];
}

describe('A day alone read by a Judgement', () => {
  it('fails hasTimeOfDay with day-only publication off', () => {
    expect(failing(judged(false, [DAY_LINE])[0])).toEqual(['hasTimeOfDay']);
  });

  it('passes with it on, and is published with its time of day not known', () => {
    const [session] = judged(true, [DAY_LINE]);

    expect(failing(session)).toEqual([]);
    expect(session === undefined ? null : publishedValues(session, PLACE)).toMatchObject({
      startsAt: new Date('2026-11-23T00:00:00+09:00'),
      timeOfDayKnown: false,
    });
  });
});

describe('A period without hours, read by a Judgement', () => {
  const span = '- 기간: 2026. 10. 26.(월) ~ 10. 29.(목)';
  const period = { weekdays: null, hours: { start: null, end: null }, except: [] };
  const lines = { start: [span], end: [span], place: [PLACE_LINE], name: [], period: [] };
  const changes = { start: '2026-10-26', end: '2026-10-29', period, lines };

  it('stays one Draft with day-only publication off', () => {
    expect(judged(false, [span], changes).map((session) => failing(session))).toEqual([['hasTimeOfDay']]);
  });

  it('becomes its days alone with it on', () => {
    const days = judged(true, [span], changes);

    expect(days.map(({ start, passed }) => [start, passed])).toEqual([
      ['2026-10-26', true],
      ['2026-10-27', true],
      ['2026-10-28', true],
      ['2026-10-29', true],
    ]);
  });
});

describe('A sitting with a time of day', () => {
  it('is published with its time of day known', () => {
    const line = '- 일시: 2026. 11. 23.(월) 14:00';
    const [session] = judged(false, [line], { start: '2026-11-23T14:00' });

    expect(session === undefined ? null : publishedValues(session, PLACE).timeOfDayKnown).toBe(true);
  });
});

// Left to the Judgement, which may find its time elsewhere in the post: on set C's development part, letting the rules
// publish a day alone kept the Judgement from one post's timed sitting.
describe('A day alone read by the rules', () => {
  it('is not read by the rules', () => {
    const dayAlone: CollectedSession = {
      number: 1,
      start: { at: new Date('2026-11-22T15:00:00Z'), hasTimeOfDay: false },
      end: null,
      readFrom: 'body',
      place: '21동 113호',
    };

    expect(
      ruleReading('snu_events', dayAlone, [{ ...PLACE, number: '21', id: 'p21' }], {
        title: 'Talk',
        description: '',
      }).readByRules,
    ).toBe(false);
  });
});
