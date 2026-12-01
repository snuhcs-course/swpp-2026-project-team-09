/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TimeBand } from '@/api/assistant-types';
import { reachOf, widened } from '@/features/assistant/band-reach';
import type { Stretch } from '@/features/assistant/time-band';
import { useShownBand } from './band-track';

// The range the track shows while a handle is held past its edge (P01 ticket 58): each frame it widens on that side
// (`widened`), and the handle is drawn again at the finger, which now stands on a later or earlier time. It stops where
// the finger lets go or comes back inside, and keeps that range until the next reply's band, whose own range holds the
// span set.

export type EdgeSide = 'left' | 'right';

export interface EdgeSlide {
  // The range widened, or null for the band's own.
  view: Stretch | null;
  // The finger is `past` points beyond the track's `side`, none at 0 or less; `follow` draws the handle again on the
  // range of each frame.
  hold: (side: EdgeSide, past: number, follow: (range: Stretch) => void) => void;
  // The range shown now, widened or not.
  current: () => Stretch;
  release: () => void;
}

interface Held {
  side: EdgeSide;
  past: number;
  follow: (range: Stretch) => void;
}

// The first frame's time, before a frame before it to measure from.
const FIRST_FRAME_MS = 16;

// `step` on every animation frame from `start` to `stop`, with the milliseconds since the frame before.
function useFrames(step: (elapsed: number) => void): { start: () => void; stop: () => void } {
  const frame = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  const stepRef = useRef(step);
  stepRef.current = step;
  const stop = useCallback((): void => {
    last.current = null;
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
  }, []);
  const start = useCallback((): void => {
    const tick = (time: number): void => {
      const elapsed = last.current === null ? FIRST_FRAME_MS : time - last.current;
      last.current = time;
      frame.current = requestAnimationFrame(tick);
      stepRef.current(elapsed);
    };
    frame.current ??= requestAnimationFrame(tick);
  }, []);
  useEffect(() => stop, [stop]);
  return { start, stop };
}

export function useEdgeSlide(band: Pick<TimeBand, 'range' | 'reach'>, shown: Stretch): EdgeSlide {
  const [view, setView] = useState<Stretch | null>(null);
  const range = useRef<Stretch>(shown);
  const held = useRef<Held | null>(null);
  range.current = view ?? shown;

  useEffect(() => {
    setView(null);
  }, [band]);

  const frames = useFrames((elapsed) => {
    const now = held.current;
    if (now === null) {
      return;
    }
    const next = widened(range.current, reachOf(band), now.side, now.past, elapsed);
    if (next !== range.current) {
      range.current = next;
      setView(next);
      now.follow(next);
    }
  });
  const { start, stop } = frames;

  const release = useCallback((): void => {
    held.current = null;
    stop();
  }, [stop]);
  const hold = useCallback(
    (side: EdgeSide, past: number, follow: (at: Stretch) => void): void => {
      if (past <= 0) {
        release();
        return;
      }
      held.current = { side, past, follow };
      start();
    },
    [release, start],
  );
  const current = useCallback((): Stretch => range.current, []);
  return { view, hold, current, release };
}

// The band a time card draws (`useShownBand`) over the range a handle held past its edge widened, and the band before
// it, `own`, which changes only with the reply: what keeps a handle's place and its handlers goes by it, so that a
// frame's range does not put the handle back (PR 943's review).
export function useSlidBand(given: TimeBand, folded: boolean): { band: TimeBand; own: TimeBand; slide: EdgeSlide } {
  const own = useShownBand(given, folded);
  const slide = useEdgeSlide(given, own.range);
  const band = useMemo(() => (slide.view === null ? own : { ...own, range: slide.view }), [own, slide.view]);
  return { band, own, slide };
}
