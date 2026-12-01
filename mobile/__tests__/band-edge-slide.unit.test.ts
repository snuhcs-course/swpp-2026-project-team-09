/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import type { Stretch } from '@/features/assistant/time-band';
import { useEdgeSlide } from '@/screens/main/answer/band-edge-slide';

// The track's range while a handle is held past its edge (P01 ticket 58): frame by frame while the finger stays there,
// no further once it lets go, back to the band's own for the next reply's band. Partitions: held a second; let go;
// held inside the edge; a new band. Expected values: a lunch shown 12:30–14:45, reaching to 23:30, at 90 minutes a
// second far past the edge.

const at = (clock: string): string => `2026-12-01T${clock}:00+09:00`;
const SHOWN = { startAt: at('12:30'), endAt: at('14:45') };
const BAND = {
  range: { startAt: at('11:30'), endAt: at('14:30') },
  reach: { startAt: at('11:30'), endAt: at('23:30') },
};
const minutesPast = (range: Stretch | null): number =>
  range === null ? 0 : (Date.parse(range.endAt) - Date.parse(SHOWN.endAt)) / 60_000;

const noop = (): void => undefined;

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('The range while a handle is held past the right edge', () => {
  it('widens frame by frame, about 90 minutes in a second far past, and draws the handle again each frame', async () => {
    const { result } = await renderHook(() => useEdgeSlide(BAND, SHOWN));
    let follows = 0;
    const follow = (): void => {
      follows += 1;
    };

    await act(() => {
      result.current.hold('right', 48, follow);
      jest.advanceTimersByTime(1000);
    });

    expect(minutesPast(result.current.view)).toBeGreaterThan(80);
    expect(minutesPast(result.current.view)).toBeLessThanOrEqual(92);
    expect(follows).toBeGreaterThan(30);
  });

  it('stops where the finger lets go, keeping the range it reached', async () => {
    const { result } = await renderHook(() => useEdgeSlide(BAND, SHOWN));

    await act(() => {
      result.current.hold('right', 48, noop);
      jest.advanceTimersByTime(500);
      result.current.release();
    });
    const reached = minutesPast(result.current.view);
    await act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(reached).toBeGreaterThan(0);
    expect(minutesPast(result.current.view)).toBe(reached);
  });
});

describe('The range while a handle is not held past an edge', () => {
  it('does not widen while the finger is inside the edge', async () => {
    const { result } = await renderHook(() => useEdgeSlide(BAND, SHOWN));

    await act(() => {
      result.current.hold('right', 0, noop);
      jest.advanceTimersByTime(1000);
    });

    expect(result.current.view).toBeNull();
  });

  it('gives the next reply’s band its own range', async () => {
    const { result, rerender } = await renderHook(({ band }: { band: typeof BAND }) => useEdgeSlide(band, SHOWN), {
      initialProps: { band: BAND },
    });
    await act(() => {
      result.current.hold('right', 48, noop);
      jest.advanceTimersByTime(200);
      result.current.release();
    });

    await rerender({ band: { ...BAND } });

    expect(result.current.view).toBeNull();
  });
});
