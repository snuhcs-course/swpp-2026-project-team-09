/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect } from 'react';
import { AppState } from 'react-native';

// The end of NFR-02.1, "The map appears within 3 seconds of opening the app", as the JavaScript can know it
// (`mobile/scripts/launch-timing/README.md`). One line per launch: a cold one ends at the frame after the native map
// first reported its camera and the map's own marks were handed to it; a warm one, at the frame after the app came to
// the foreground with both already there. The launch's start is not known here: the script reads it from Android's
// log. A development build prints, and a bundle served with `EXPO_PUBLIC_LAUNCH_TIMING=1`; a released app prints
// nothing, and nothing is sent anywhere.

export const LAUNCH_LINE = 'SNUNOW_LAUNCH';

type Kind = 'cold' | 'warm';

interface Launch {
  kind: Kind;
  // The JavaScript's first instant: this file's evaluation for a cold launch, the foreground for a warm one.
  from: number;
  shown: boolean;
}

export interface LaunchClock {
  mapDrawn: () => void;
  marksKnown: () => void;
  background: () => void;
  foreground: () => void;
}

export interface ClockParts {
  now: () => number;
  // Calls back once the frame after the current one has been drawn.
  afterFrame: (callback: () => void) => void;
  print: (line: string) => void;
}

// A launch put in the background before its map was shown is dropped, with no line; the next foreground starts a warm
// one, which waits for whatever the cold one still lacked.
export function launchClock({ now, afterFrame, print }: ClockParts): LaunchClock {
  let launch: Launch | null = { kind: 'cold', from: now(), shown: false };
  let map: number | null = null;
  let marks: number | null = null;
  let waiting = false;
  const finish = (): void => {
    if (launch === null || launch.shown || waiting || map === null || marks === null) {
      return;
    }
    const current = launch;
    waiting = true;
    afterFrame(() => {
      waiting = false;
      if (launch !== current) {
        finish();
        return;
      }
      current.shown = true;
      const parts = [`kind=${current.kind}`, `shown=${String(now())}`, `js=${String(current.from)}`];
      if (current.kind === 'cold') {
        parts.push(`map=${String(map)}`, `marks=${String(marks)}`);
      }
      print(`${LAUNCH_LINE} ${parts.join(' ')}`);
    });
  };
  return {
    mapDrawn: () => {
      map ??= now();
      finish();
    },
    marksKnown: () => {
      marks ??= now();
      finish();
    },
    background: () => {
      launch = null;
    },
    foreground: () => {
      if (launch !== null) {
        return;
      }
      launch = { kind: 'warm', from: now(), shown: false };
      finish();
    },
  };
}

// Whether this build prints the timing lines, these and `press-timing.ts`'s.
export const TIMING_ON = __DEV__ || process.env.EXPO_PUBLIC_LAUNCH_TIMING === '1';

// Two frames: the first callback comes before the frame that holds the last commit is drawn, the second after it.
export function twoFrames(callback: () => void): void {
  requestAnimationFrame(() => {
    requestAnimationFrame(callback);
  });
}

const clock: LaunchClock | null =
  TIMING_ON && process.env.NODE_ENV !== 'test'
    ? launchClock({
        now: Date.now,
        afterFrame: twoFrames,
        print: (line) => {
          console.log(line);
        },
      })
    : null;

// The main screen's part: `ready` once the map's own marks are known and handed to the map in the same commit.
export function useLaunchTiming(ready: boolean): void {
  useEffect(() => {
    if (ready) {
      clock?.marksKnown();
    }
  }, [ready]);
  useEffect(() => (clock === null ? undefined : watchForeground(clock)), []);
}

// Tells the clock when the app goes to the background and comes back; gives what stops it.
function watchForeground(watched: LaunchClock): () => void {
  const listener = AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      watched.foreground();
    } else if (state === 'background') {
      watched.background();
    }
  });
  return (): void => {
    listener.remove();
  };
}

// The native map's first camera report: its engine has started and placed the campus camera.
export function launchMapDrawn(): void {
  clock?.mapDrawn();
}
