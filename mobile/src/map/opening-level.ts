/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useCallback, useState } from 'react';
import { NATIVE_MIN_LEVEL } from './campus';

// The lowest level a native map holds Kakao's camera to. Kakao opens a map at its own level, which the module holds
// to the lowest: so a map opens at level 15, as it did before the campus maps could go further out, and only once it
// has told its first camera (`reported`, which it wraps) does a pinch reach the map's own lower level (P06 ticket 110, the user: "초기 화면은 기존처럼
// 어느정도 확대된 상태였으면 좋겠어").
export function useOpeningLevel<Told extends { reported: () => void }>(
  level: number | undefined,
  told: Told,
): Told & { minLevel: number | null } {
  const [open, setOpen] = useState(false);
  const { reported } = told;
  const opened = useCallback(() => {
    reported();
    setOpen(true);
  }, [reported]);
  const minLevel = level === undefined ? null : open ? level : Math.max(level, NATIVE_MIN_LEVEL);
  return { ...told, reported: opened, minLevel };
}
