/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect, useRef, useState } from 'react';
import { Easing } from 'react-native';

// Numbers that move to where they are told over a while, a frame at a time, held in the component's own state: the
// Tour's hole and bubble (P09), whose places must survive every render of the screens under them. Where the phone asks
// for less motion they jump there.

export const EASE = Easing.bezier(0.3, 0.7, 0.2, 1);

function same(one: readonly number[], other: readonly number[]): boolean {
  return one.length === other.length && one.every((value, at) => value === other[at]);
}

// `to` as it moves from where it was; it starts at `from`, when given, so that its first move comes from there.
export function useTween(
  to: readonly number[],
  { ms, reduceMotion, from }: { ms: number; reduceMotion: boolean; from?: readonly number[] },
): readonly number[] {
  const [now, setNow] = useState<readonly number[]>(from ?? to);
  const shown = useRef<readonly number[]>(from ?? to);
  const key = to.join(',');
  useEffect((): (() => void) | void => {
    const target = key.split(',').map(Number);
    if (reduceMotion || same(shown.current, target)) {
      shown.current = target;
      setNow(target);
      return;
    }
    const start = shown.current;
    let began: number | null = null;
    let frame = requestAnimationFrame(function step(time: number): void {
      began ??= time;
      const done = Math.min(1, (time - began) / ms);
      const eased = EASE(done);
      const next = start.map((value, at) => value + ((target[at] ?? value) - value) * eased);
      shown.current = next;
      setNow(next);
      if (done < 1) {
        frame = requestAnimationFrame(step);
      }
    });
    return (): void => {
      cancelAnimationFrame(frame);
    };
  }, [key, ms, reduceMotion]);
  return now;
}
