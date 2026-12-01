/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import { useReduceMotion } from '@/hooks/use-reduce-motion';

// The frames' slide of a panel or a sheet.
export const SLIDE_MS = 280;
// How far below its place a sheet starts its slide.
export const RISE = 600;

// How far a panel or a sheet is in, from 0 to 1, and whether it is drawn: it stays drawn while it slides out. Where
// the phone asks for less motion it appears and goes at once.
export function useSlide(open: boolean): { shown: boolean; progress: Animated.Value } {
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(open ? 1 : 0));
  const [shown, setShown] = useState(open);
  if (open && !shown) {
    setShown(true);
  }
  useEffect(() => {
    const slide = reduceMotion
      ? null
      : Animated.timing(progress, {
          toValue: open ? 1 : 0,
          duration: SLIDE_MS,
          easing: Easing.out(Easing.ease),
          // The web has no native driver.
          useNativeDriver: Platform.OS !== 'web',
        });
    if (slide === null) {
      progress.setValue(open ? 1 : 0);
      if (!open) {
        setShown(false);
      }
    } else {
      slide.start(({ finished }) => {
        if (finished && !open) {
          setShown(false);
        }
      });
    }
    return (): void => {
      slide?.stop();
    };
  }, [open, reduceMotion, progress]);
  return { shown, progress };
}

// A sheet that is drawn open from its first frame slides up as `useSlide` slides one in (P06 ticket 147): from 0 to 1
// after it is drawn, at once where the phone asks for less motion.
export function useRise(): Animated.Value {
  const [risen, setRisen] = useState(false);
  useEffect(() => {
    setRisen(true);
  }, []);
  return useSlide(risen).progress;
}
