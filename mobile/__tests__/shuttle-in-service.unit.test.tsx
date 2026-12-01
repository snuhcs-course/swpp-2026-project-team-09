/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import { clockMoves } from '@/clock';
import { useShuttleInService } from '@/features/shuttle/use-in-service';

jest.mock('@/clock', () => ({
  now: (): Date => new Date(Date.now()),
  clockMoves: jest.fn<boolean, []>(),
}));

// A weekday 5 seconds before the service hours end, in Korea's time.
const BEFORE_THE_END = new Date('2026-10-06T20:59:55+09:00');

beforeEach(() => {
  jest.useFakeTimers({ now: BEFORE_THE_END });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('whether the shuttle is in service, by the clock', () => {
  it('follows the clock past the end of the hours while it moves', async () => {
    jest.mocked(clockMoves).mockReturnValue(true);
    const { result } = await renderHook(() => useShuttleInService());
    expect(result.current).toBe(true);

    await act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(result.current).toBe(false);
  });

  // The mock build's clock stands still: a timer would only keep `jest.runAllTimersAsync()` from ever ending.
  it('starts no timer while the clock stands still', async () => {
    jest.mocked(clockMoves).mockReturnValue(false);
    const intervals = jest.spyOn(globalThis, 'setInterval');

    await renderHook(() => useShuttleInService());

    expect(intervals).not.toHaveBeenCalled();
  });
});
