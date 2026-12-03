/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  type GoldItemC,
  goldUnits,
  mayPublish,
  scoreC,
  type SystemSession,
  wilson,
} from '../eval/collection/score-c.ts';

// Set C's scoring on hand-made posts: periods become days, the two policies, and what counts as published right.

const PLACE_IDS = new Map([
  ['63 학생회관', 'student-centre'],
  ['62 중앙도서관 본관', 'library'],
]);

function item(fields: Partial<GoldItemC>): GoldItemC {
  return {
    id: 'c-001',
    title: 'A post',
    url: 'https://example.com/1',
    file: 'posts/snu-1.html',
    announcesEvent: true,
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

const where = { place: '63 학생회관', online: false, placeText: null };

function published(id: string, at: string, placeId: string | null = 'student-centre'): SystemSession {
  return { id, number: 1, startsAt: new Date(at), placeId };
}

describe('The sittings of a gold post', () => {
  it('a weekly period becomes one day per weekday, less the days left out', () => {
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
    const days = goldUnits(weekly).map(({ day }) => day);
    expect(days).toEqual(['2026-10-01', '2026-10-08', '2026-10-22', '2026-10-29']);
    expect(goldUnits(weekly)[0].startMinute).toBe(19 * 60);
  });

  it('a period whose weekdays are unknown stays one span', () => {
    const span = item({
      periods: [
        { n: 1, from: '2026-11-09', to: '2026-11-13', weekdays: 'unknown', hours: 'none', except: [], ...where },
      ],
    });
    expect(goldUnits(span)).toEqual([
      expect.objectContaining({ kind: 'span', day: '2026-11-09', lastDay: '2026-11-13' }),
    ]);
  });
});

describe('What may be published', () => {
  const [timed, dayAlone, online, noDay] = goldUnits(
    item({
      sessions: [
        { n: 1, start: '2026-11-23T14:00', end: 'none', ...where },
        { n: 2, start: '2026-11-24', end: 'none', ...where },
        { n: 3, start: '2026-11-25T14:00', end: 'none', place: 'none', online: true, placeText: 'Zoom' },
        { n: 4, start: 'none', end: 'none', ...where },
      ],
    }),
  );

  it('today: a time of day and one Place', () => {
    expect([timed, dayAlone, online, noDay].map((unit) => mayPublish(unit, true, 'time-and-place'))).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });

  it('the other policy also publishes a day alone', () => {
    expect(mayPublish(dayAlone, true, 'day-alone')).toBe(true);
  });

  it('nothing of a post that announces no event', () => {
    expect(mayPublish(timed, false, 'day-alone')).toBe(false);
  });
});

describe('The scores', () => {
  const gold = [
    item({ id: 'c-001', sessions: [{ n: 1, start: '2026-11-23T14:00', end: 'none', ...where }] }),
    item({ id: 'c-002', sessions: [{ n: 1, start: '2026-11-24T10:00', end: 'none', ...where }] }),
    item({ id: 'c-003', announcesEvent: false }),
  ];

  it('right at the same day, minute and Place; wrong at another minute or for no event', () => {
    const score = scoreC(
      gold,
      [
        published('c-001', '2026-11-23T05:00:00Z'),
        published('c-002', '2026-11-24T02:00:00Z', 'library'),
        published('c-003', '2026-11-25T05:00:00Z'),
      ],
      'time-and-place',
      PLACE_IDS,
    );
    expect(score.publishedRight).toEqual({ k: 1, n: 3 });
    expect(score.found).toEqual({ k: 1, n: 2 });
    expect(score.missed).toBe(1);
    expect(score.wronglyPublished).toBe(2);
    expect(score.events.precision).toEqual({ k: 2, n: 3 });
    expect(score.events.recall).toEqual({ k: 2, n: 2 });
  });

  it('one gold sitting is right for one published session only', () => {
    const twice = [published('c-001', '2026-11-23T05:00:00Z'), published('c-001', '2026-11-23T05:00:00Z')];
    expect(scoreC(gold, twice, 'time-and-place', PLACE_IDS).publishedRight).toEqual({ k: 1, n: 2 });
  });

  it("Wilson's interval holds the rate", () => {
    const [low, high] = wilson({ k: 35, n: 40 });
    expect(low).toBeLessThan(0.875);
    expect(high).toBeGreaterThan(0.875);
    expect(wilson({ k: 0, n: 0 })).toEqual([0, 1]);
  });
});
