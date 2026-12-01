/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import { type RunInput, useRun } from '@/screens/main/answer/card-run';
import type { LevelHeights } from '@/screens/main/answer/card-levels';

// A toss up runs on the UI thread, and its `back` and `landed` reach the sheet in either order (P06 ticket 147). A
// run that ends after its `back`, at a place the heights moved while it ran, is not kept for the next toss (PR 937's
// review): that toss's `back` must wait for its own run. Expected values: the heights below and a room of 800.
const ROOM = 800;
const BEFORE: LevelHeights = { low: 100, mid: 300, high: 600 };
const MOVED: LevelHeights = { low: 100, mid: 300, high: 500 };

const NOTHING = (): void => undefined;

// A callback that counts its calls.
function counter(): { calls: number; call: () => void } {
  const count = {
    calls: 0,
    call: (): void => {
      count.calls += 1;
    },
  };
  return count;
}

function input(heights: LevelHeights): RunInput {
  return { heights, room: ROOM, extra: 0, onHeight: NOTHING };
}

describe('a toss up', () => {
  it('is told arrived when it lands before its back', async () => {
    const { result } = await renderHook(() => useRun(input(BEFORE), 'mid', true));
    const arrive = counter();

    await act(() => {
      result.current.landed('high');
      result.current.back('high', -1000, true, arrive.call);
    });

    expect(arrive.calls).toBe(1);
  });

  it('that landed after its back, the heights moved, does not tell the next toss arrived at once', async () => {
    const { result, rerender } = await renderHook(
      ({ heights }: { heights: LevelHeights }) => useRun(input(heights), 'mid', true),
      {
        initialProps: { heights: BEFORE },
      },
    );
    await act(() => {
      result.current.back('high', -1000, true);
    });
    await rerender({ heights: MOVED });
    await act(() => {
      result.current.landed('high');
    });
    const next = counter();

    await act(() => {
      result.current.back('high', -1000, true, next.call);
    });

    expect(next.calls).toBe(0);
  });
});
