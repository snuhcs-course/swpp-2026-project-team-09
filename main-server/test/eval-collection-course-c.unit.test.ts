/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { bootstrapInterval, passFigures, percentile, postIsRight } from '../eval/collection/c-course.ts';
import { type GoldItemC } from '../eval/collection/c-sittings.ts';
import { type SystemPost } from '../eval/collection/score-c.ts';

// The course's figures for set C on hand-made verdicts and posts.

const PLACE_IDS = new Map([['63 학생회관', 'student-centre']]);

function item(fields: Partial<GoldItemC>): GoldItemC {
  return {
    id: 'c-001',
    title: 'Talk',
    url: 'https://example.com/1',
    file: 'posts/snu-1.html',
    isEvent: true,
    sessions: [
      {
        n: 1,
        start: '2026-11-23T14:00',
        end: 'none',
        place: '63 학생회관',
        online: false,
        placeText: null,
        name: null,
      },
    ],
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

const published = (at: string, placeId = 'student-centre'): SystemPost => ({
  id: 'c-001',
  title: 'Talk',
  takenAsEvent: true,
  sittings: [{ start: new Date(at), end: null, placeId, overPeriod: false, published: true }],
});

describe('A post is right in a run', () => {
  it('when what it may publish is published right and nothing more', () => {
    expect(postIsRight(item({}), published('2026-11-23T05:00:00Z'), PLACE_IDS)).toBe(true);
  });

  it('not when a sitting is missed, published at another Place, or published for no event', () => {
    expect(postIsRight(item({}), undefined, PLACE_IDS)).toBe(false);
    expect(postIsRight(item({}), published('2026-11-23T05:00:00Z', 'library'), PLACE_IDS)).toBe(false);
    expect(postIsRight(item({ isEvent: false, sessions: [] }), published('2026-11-23T05:00:00Z'), PLACE_IDS)).toBe(
      false,
    );
  });
});

describe('pass@k and pass^k', () => {
  it('are measured per post over the runs and also computed from p', () => {
    const figures = passFigures([
      [true, true, true],
      [true, false, true],
      [false, false, false],
      [true, true, true],
    ]);
    expect(figures.p).toBeCloseTo(8 / 12);
    expect(figures.passAtK).toBe(0.75);
    expect(figures.passHatK).toBe(0.5);
    expect(figures.passHatKFromP).toBeCloseTo((8 / 12) ** 3);
    expect(figures.passAtKFromP).toBeCloseTo(1 - (4 / 12) ** 3);
  });
});

describe('Latency percentiles', () => {
  it('p50 and p95 of a list, with a bootstrap interval that holds the estimate', () => {
    const values = Array.from({ length: 100 }, (_, index) => index + 1);
    expect(percentile(values, 0.5)).toBe(50);
    expect(percentile(values, 0.95)).toBe(95);
    const [low, high] = bootstrapInterval(values, 0.95);
    expect(low).toBeLessThanOrEqual(95);
    expect(high).toBeGreaterThanOrEqual(95);
  });
});
