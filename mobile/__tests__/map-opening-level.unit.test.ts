/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import { CAMPUS_CAMERA, NATIVE_MIN_LEVEL } from '@/map';
import { useOpeningLevel } from '@/map/opening-level';

// The user, after trying P06 ticket 110: "초기 화면은 기존처럼 어느정도 확대된 상태였으면 좋겠어." A campus map opens at
// Kakao's level 15, as on Main, and only its pinch goes out to the whole campus's level.

const told = jest.fn<void, []>();

describe('a campus map that may go out to the whole campus', () => {
  it('opens at level 15, as before, and lets a pinch reach its own level once its first camera is told', async () => {
    const { result } = await renderHook(() => useOpeningLevel(CAMPUS_CAMERA.nativeMinLevel, { reported: told }));

    expect(result.current.minLevel).toBe(NATIVE_MIN_LEVEL);
    expect(CAMPUS_CAMERA.nativeMinLevel).toBeLessThan(NATIVE_MIN_LEVEL);

    await act(() => {
      result.current.reported();
    });

    expect(result.current.minLevel).toBe(CAMPUS_CAMERA.nativeMinLevel);
    expect(told).toHaveBeenCalledTimes(1);
  });

  it('keeps a level of 15 or above as it is, and the SDK’s own where none is asked', async () => {
    const closer = await renderHook(() => useOpeningLevel(16, { reported: told }));
    const none = await renderHook(() => useOpeningLevel(undefined, { reported: told }));

    expect(closer.result.current.minLevel).toBe(16);
    expect(none.result.current.minLevel).toBeNull();
  });
});
