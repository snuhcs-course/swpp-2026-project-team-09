/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect } from 'react';
import { type ClockParts, TIMING_ON, twoFrames } from './launch-timing';

// How long a press takes to show what it opens (`mobile/scripts/launch-timing/README.md`): from the press reaching
// the JavaScript to the frame after what it opens is drawn with its content. A press is named where it is handled
// (`notePress`); what it opens says so by the same name once it holds its content (`usePressShown`), and one line is
// printed. Printed as `launch-timing.ts` prints, by the same builds only.

export const PRESS_LINE = 'SNUNOW_PRESS';

// A press older than this opened nothing that waited for it: it is forgotten.
export const PRESS_KEPT_MS = 10_000;

export interface PressClock {
  pressed: (name: string) => void;
  // `label` names the line; the press's name by default.
  shown: (name: string, label?: string) => void;
}

export function pressClock({ now, afterFrame, print }: ClockParts): PressClock {
  const presses = new Map<string, number>();
  return {
    pressed: (name) => {
      presses.set(name, now());
    },
    shown: (name, label = name) => {
      const at = presses.get(name);
      presses.delete(name);
      if (at === undefined || now() - at > PRESS_KEPT_MS) {
        return;
      }
      afterFrame(() => {
        print(`${PRESS_LINE} name=${label} ms=${String(now() - at)}`);
      });
    },
  };
}

const clock: PressClock | null =
  TIMING_ON && process.env.NODE_ENV !== 'test'
    ? pressClock({
        now: Date.now,
        afterFrame: twoFrames,
        print: (line) => {
          console.log(line);
        },
      })
    : null;

export function notePress(name: string): void {
  clock?.pressed(name);
}

// Ends the press `name` once `ready`: what it opened is drawn with its content.
export function usePressShown(name: string, ready: boolean, label?: string): void {
  useEffect(() => {
    if (ready) {
      clock?.shown(name, label);
    }
  }, [name, ready, label]);
}
