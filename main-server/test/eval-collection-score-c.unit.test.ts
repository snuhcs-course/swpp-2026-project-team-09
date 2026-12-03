/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type GoldItemC, goldUnits, mayPublish, titlesOf } from '../eval/collection/c-sittings.ts';
import { wilson } from '../eval/collection/c-tables.ts';
import { scoreSteps, type SystemPost, type SystemSitting } from '../eval/collection/score-c.ts';

// Set C's scoring on hand-made posts: periods become open days, titles are computed, the two policies, and the three
// steps.

const PLACE_IDS = new Map([
  ['63 학생회관', 'student-centre'],
  ['62 중앙도서관 본관', 'library'],
]);

function item(fields: Partial<GoldItemC>): GoldItemC {
  return {
    id: 'c-001',
    title: 'Talk',
    url: 'https://example.com/1',
    file: 'posts/snu-1.html',
    isEvent: true,
    sessions: [],
    periods: [],
    irregular: false,
    evidence: [],
    note: null,
    settledBy: 'agreement',
    needsHuman: false,
    reason: null,
    ...fields,
  };
}

const where = { place: '63 학생회관', online: false, placeText: null, name: null };

function sitting(at: string, fields: Partial<SystemSitting> = {}): SystemSitting {
  return { start: new Date(at), end: null, placeId: 'student-centre', overPeriod: false, published: true, ...fields };
}

function post(id: string, sittings: SystemSitting[], takenAsEvent = true): SystemPost {
  return { id, title: 'Talk', takenAsEvent, sittings };
}

describe('The sittings of a gold post', () => {
  it('a weekly period is one sitting per open day, less the days left out, each "(n회차)"', () => {
    const weekly = item({
      periods: [
        {
          n: 1,
          from: '2026-10-01',
          to: '2026-10-31',
          weekdays: ['목'],
          hours: '19:00-22:00',
          except: ['2026-10-15'],
          ...where,
        },
      ],
    });
    const units = goldUnits(weekly);
    expect(units.map(({ day }) => day)).toEqual(['2026-10-01', '2026-10-08', '2026-10-22', '2026-10-29']);
    expect(units.map(({ title }) => title)).toEqual(['Talk (1회차)', 'Talk (2회차)', 'Talk (3회차)', 'Talk (4회차)']);
    expect(units[0]).toEqual(expect.objectContaining({ start: '2026-10-01T19:00', end: '2026-10-01T22:00' }));
  });

  it('titles: one sitting is the title, named or not; named ones "title · name"; the rest "(n회차)" by start', () => {
    expect(titlesOf('Talk', [{ name: null, period: null, start: '2026-11-02' }])).toEqual(['Talk']);
    expect(titlesOf('Talk', [{ name: '토크콘서트', period: null, start: '2026-11-02' }])).toEqual(['Talk']);
    const rows = [
      { name: null, period: null, start: '2026-11-09T10:00' },
      { name: null, period: null, start: '2026-11-02T10:00' },
      { name: '토크콘서트', period: null, start: '2026-11-03T10:00' },
    ];
    expect(titlesOf('Talk', rows)).toEqual(['Talk (2회차)', 'Talk (1회차)', 'Talk · 토크콘서트']);
    const withPeriods = [
      { name: null, period: null, start: '2026-11-01T10:00' },
      { name: null, period: 1, start: '2026-11-02' },
      { name: '전시', period: 2, start: '2026-11-03' },
      { name: '전시', period: 2, start: '2026-11-04' },
      { name: null, period: 1, start: '2026-11-05' },
    ];
    expect(titlesOf('Talk', withPeriods)).toEqual([
      'Talk (1회차)',
      'Talk (2회차)',
      'Talk · 전시 (1회차)',
      'Talk · 전시 (2회차)',
      'Talk (3회차)',
    ]);
  });
});

describe('What may be published', () => {
  const [timed, dayAlone, online, noDay] = goldUnits(
    item({
      sessions: [
        { n: 1, start: '2026-11-23T14:00', end: 'none', ...where },
        { n: 2, start: '2026-11-24', end: 'none', ...where },
        { n: 3, start: '2026-11-25T14:00', end: 'none', place: 'none', online: true, placeText: 'Zoom', name: null },
        { n: 4, start: 'none', end: 'none', ...where },
      ],
    }),
  );

  it('today: a time of day and one Place; never a sitting with no Place', () => {
    expect([timed, dayAlone, online, noDay].map((unit) => mayPublish(unit, true, 'time-and-place'))).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(mayPublish(online, true, 'day-alone')).toBe(false);
  });

  it('the other policy also publishes a day alone', () => {
    expect(mayPublish(dayAlone, true, 'day-alone')).toBe(true);
  });
});

describe('The three steps', () => {
  const gold = [
    item({ id: 'c-001', sessions: [{ n: 1, start: '2026-11-23T14:00', end: '2026-11-23T16:00', ...where }] }),
    item({ id: 'c-002', sessions: [{ n: 1, start: '2026-11-24T10:00', end: 'none', ...where }] }),
    item({ id: 'c-003', isEvent: false }),
    item({ id: 'c-004', isEvent: false }),
  ];
  const posts = [
    post('c-001', [sitting('2026-11-23T05:00:00Z', { end: new Date('2026-11-23T07:00:00Z') })]),
    post('c-002', [sitting('2026-11-24T01:00:00Z', { placeId: 'library' })]),
    post('c-003', [sitting('2026-11-25T05:00:00Z')]),
    post('c-004', [], false),
  ];
  const steps = scoreSteps(gold, posts, 'time-and-place', PLACE_IDS);

  it('① counts posts found, wrongly taken and rightly left', () => {
    expect(steps.events).toEqual(expect.objectContaining({ found: 2, missed: 0, wronglyTaken: 1, rightlyLeft: 1 }));
  });

  it('② reads each found sitting field by field, and counts a sitting of no event as invented', () => {
    expect(steps.sittings.found).toEqual({ k: 2, n: 2 });
    expect(steps.sittings.start).toEqual({ k: 2, n: 2 });
    expect(steps.sittings.end).toEqual({ k: 2, n: 2 });
    expect(steps.sittings.place).toEqual({ k: 1, n: 2 });
    expect(steps.sittings.title).toEqual({ k: 2, n: 2 });
    expect(steps.sittings.invented).toBe(1);
    expect(steps.sittings.everyRight).toEqual({ k: 1, n: 2 });
  });

  it('③ right at the same day, minute and Place; wrong at another Place or for no event', () => {
    expect(steps.published).toEqual({
      right: { k: 1, n: 3 },
      found: { k: 1, n: 2 },
      missed: 1,
      wronglyPublished: 2,
      offCampus: [],
    });
  });

  it("Wilson's interval holds the rate", () => {
    const [low, high] = wilson({ k: 35, n: 40 });
    expect(low).toBeLessThan(0.875);
    expect(high).toBeGreaterThan(0.875);
    expect(wilson({ k: 0, n: 0 })).toEqual([0, 1]);
  });
});

describe('A system period', () => {
  it('a system period is one sitting per day, against the gold days', () => {
    const exhibition = item({
      id: 'c-005',
      periods: [
        { n: 1, from: '2026-09-14', to: '2026-09-15', weekdays: 'all', hours: '09:00-18:00', except: [], ...where },
      ],
    });
    const period = sitting('2026-09-14T00:00:00Z', { end: new Date('2026-09-15T09:00:00Z'), overPeriod: true });
    const scored = scoreSteps([exhibition], [post('c-005', [period])], 'time-and-place', PLACE_IDS);
    expect(scored.sittings.found).toEqual({ k: 2, n: 2 });
    expect(scored.sittings.end).toEqual({ k: 2, n: 2 });
    expect(scored.published.right).toEqual({ k: 2, n: 2 });
  });
});

describe('A sitting published wrong off Gwanak', () => {
  it('is listed when its gold sitting that day is at a place elsewhere', () => {
    const away = item({
      id: 'c-006',
      sessions: [
        {
          n: 1,
          start: '2026-11-23T14:00',
          end: 'none',
          place: 'none',
          online: false,
          placeText: '서울대학교병원 연건캠퍼스',
          name: null,
        },
      ],
    });
    const steps = scoreSteps([away], [post('c-006', [sitting('2026-11-23T05:00:00Z')])], 'time-and-place', PLACE_IDS);
    expect(steps.published.wronglyPublished).toBe(1);
    expect(steps.published.offCampus).toEqual(['c-006 2026-11-23T14:00 (서울대학교병원 연건캠퍼스)']);
  });
});
