/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { EDGE_FULL_PAST, EDGE_MINUTES_PER_SECOND, reachOf, widened } from '@/features/assistant/band-reach';

// A handle held past the track's edge widens the range it shows, smoothly (P01 ticket 58, the user's decision,
// 2026-12-01): faster the further past, never past the reply's reach. Partitions: each side;
// a little and far past; at the reach; a reply with no reach. Expected values: a lunch shown 12:30–14:45, reaching
// 11:30–23:30, worked by hand from the speed below.

const at = (clock: string): string => `2026-12-01T${clock}:00+09:00`;
const VIEW = { startAt: at('12:30'), endAt: at('14:45') };
const REACH = { startAt: at('11:30'), endAt: at('23:30') };

describe('The range widened by a handle held past its edge', () => {
  it('slides the right edge on by the speed for the distance past, in one second', () => {
    const next = widened(VIEW, REACH, 'right', EDGE_FULL_PAST, 1000);

    // 14:45 and 90 minutes.
    expect(EDGE_MINUTES_PER_SECOND).toBe(90);
    expect(next).toEqual({ startAt: VIEW.startAt, endAt: at('16:15') });
  });

  it('goes slower a little past the edge than far past it', () => {
    const little = Date.parse(widened(VIEW, REACH, 'right', EDGE_FULL_PAST / 4, 100).endAt);
    const far = Date.parse(widened(VIEW, REACH, 'right', EDGE_FULL_PAST, 100).endAt);

    expect(little).toBeGreaterThan(Date.parse(VIEW.endAt));
    expect(far).toBeGreaterThan(little);
  });

  it('slides the left edge back the same way', () => {
    expect(Date.parse(widened(VIEW, REACH, 'left', EDGE_FULL_PAST, 100).startAt)).toBeLessThan(
      Date.parse(VIEW.startAt),
    );
  });

  it('stops at the reach on either side', () => {
    expect(widened(VIEW, REACH, 'right', EDGE_FULL_PAST, 60 * 60_000)).toEqual({
      startAt: VIEW.startAt,
      endAt: REACH.endAt,
    });
    expect(widened(VIEW, REACH, 'left', EDGE_FULL_PAST, 60 * 60_000).startAt).toBe(REACH.startAt);
  });

  it('does nothing while the finger is not past the edge', () => {
    expect(widened(VIEW, REACH, 'right', 0, 1000)).toEqual(VIEW);
  });
});

describe('How far a band reaches', () => {
  const band = { range: { startAt: at('11:30'), endAt: at('14:30') } };

  // The main server's reach starts where its range does, today the half hour at or before now (`bandRange`).
  it('is the reply’s reach', () => {
    expect(reachOf({ ...band, reach: REACH })).toEqual(REACH);
  });

  it('is the range itself from an older main server', () => {
    expect(reachOf(band)).toEqual(band.range);
  });
});
