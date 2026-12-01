/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { use, useCallback, useEffect, useRef } from 'react';
import type { PanGesture } from 'react-native-gesture-handler';
import type Reanimated from 'react-native-reanimated';
import {
  type AnimatedRef,
  scrollTo,
  type SharedValue,
  useAnimatedReaction,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { rangeAt, usePan, useListY } from './card-drag';
import { SETTLE, useRun } from './card-run';
import { useReduceMotionSetting } from '@/hooks/use-reduce-motion';
import type { Level, LevelHeights } from './card-levels';
import type { Raising } from './raise-handle';
import { SheetLinkContext } from './sheet-link';

// The answer sheet moving (P04 tickets 52 and 61). It is laid out once, at the most room any top leaves (`room`), and
// moved only by a translation on the UI thread, `offset`: how far below its laid-out place it stands, so that the step's
// height shows. Nothing inside is laid out again while it moves. A drag on the header moves it with the finger; on the
// content it scrolls the content first, at every step, and moves the card only at the content's ends. A let-go lands as
// `landingOf` says, carried by the finger's speed; every change of step runs to it, none with reduced motion. The camera
// hears the low card's height once it has settled.

export interface CardMotion {
  // How far below its laid-out place the card stands for its step, and where it rests, which React holds for the view.
  offset: SharedValue<number>;
  rest: number;
  // How far below low the card is dragged.
  drop: SharedValue<number>;
  // The card's drag, anywhere on it, which also scrolls the content where it scrolls.
  pan: PanGesture;
  // Letting go now closes the answer: 1, else 0, read by the hint on the UI thread alone, so that its coming commits
  // nothing of React's mid-drag (P06 ticket 118).
  past: SharedValue<number>;
}

interface MotionInput {
  raising: Raising;
  // The content's height at each step, null until the stage and the content are laid out.
  heights: LevelHeights | null;
  // The scrolling part's laid-out height, high's or more (`Caps.room`). Null until the stage is laid out.
  room: number | null;
  // What the card shows over and under its scrolling part: its header and the footer's room, so that its whole height
  // is known.
  extra: number;
  // The header's height: a drag that starts on it moves the card whatever the content's scroll.
  header: number;
  // The whole card's laid-out height, which a drag down measures against before the stage is laid out.
  laid: number;
  // The content's scroll view and how far it is scrolled. It keeps its place when the card changes step.
  scroll: AnimatedRef<Reanimated.ScrollView>;
  scrollY: SharedValue<number>;
  // The content's whole height with the fade's room under it, 0 until laid out: it scrolls by what it has more than
  // shows at the card's height.
  whole: number;
  // Told the whole card's height that shows once it has settled at low.
  onHeight: (height: number) => void;
}

// Past the close point, letting go closes the answer, and the hint says so, whatever the card shows (P04 ticket 63).
// The let-go leaves the card where the finger left it, and the answer goes from there: taken back to low at once, it
// stood there, a step up, until the frame went (P06 ticket 118, the user's phone and the emulator). A card still here
// after the close's commit, as when the close only ends picking a place, goes back up to low.
function useCloseSide(
  raising: Raising,
  drop: SharedValue<number>,
  reduce: boolean,
): Pick<CardMotion, 'past'> & { endPast: () => void; closeNow: () => void } {
  const own = useSharedValue(0);
  const past = raising.past ?? own;
  const { close } = raising;
  const closing = useRef(false);
  useEffect(() => {
    if (closing.current) {
      closing.current = false;
      drop.value = reduce ? 0 : withSpring(0, SETTLE);
    }
  });
  const endPast = useCallback(() => {
    past.value = 0;
  }, [past]);
  const closeNow = useCallback(() => {
    endPast();
    closing.current = true;
    close?.();
  }, [endPast, close]);
  return { past, endPast, closeNow };
}

// What a let-go does: runs to the step it lands on. It only changes the card's height: a layer over the card, the list
// of questions or a restaurant's menu, stays, and is left by its own control or by back (P04 ticket 63).
function useLetGo(
  raising: Raising,
  back: (to: Level, velocity?: number, started?: boolean, arrive?: () => void) => void,
  sheetLeads: SharedValue<number> | undefined,
): (to: Level, velocity: number, started: boolean) => void {
  const { level, setLevel } = raising;
  return useCallback(
    (to: Level, velocity: number, started: boolean) => {
      // React hears the new step when the run arrives there, so that no commit of its comes while the card runs: the
      // view stood still through each and then jumped on (the user's phone check of a toss). Arrived, this card's move
      // no longer leads the time card (`sheet-link`).
      back(to, velocity, started, (): void => {
        if (sheetLeads !== undefined) {
          sheetLeads.value = 0;
        }
        if (to !== level) {
          setLevel(to);
        }
      });
    },
    [level, setLevel, back, sheetLeads],
  );
}

interface KeptEnd {
  room: number | null;
  whole: number;
  scroll: AnimatedRef<Reanimated.ScrollView>;
  scrollY: SharedValue<number>;
  listY: SharedValue<number>;
}

// Raised by a run, the card shows more of the content: scrolled further than it then scrolls, the content comes back
// with it, so that its end stays clear of the footer and its fade.
function useKeptEnd(offset: SharedValue<number>, { room, whole, scroll, scrollY, listY }: KeptEnd): void {
  useAnimatedReaction(
    () => offset.value,
    (at) => {
      if (room === null) {
        return;
      }
      const limit = rangeAt(whole, room - at);
      if (scrollY.value > limit + 0.5) {
        scrollTo(scroll, 0, limit, false);
        scrollY.value = limit;
        listY.value = limit;
      }
    },
    [room, whole],
  );
}

export function useCardMotion(input: MotionInput): CardMotion {
  const { raising, heights, room, extra, laid, header, scroll, scrollY, whole } = input;
  const { level } = raising;
  // Until the phone has said whether it asks for less motion, nothing runs.
  const reduce = useReduceMotionSetting() !== false;
  const link = use(SheetLinkContext);
  const { sheetLeads } = link;
  const onUnled = useCallback((): void => {
    if (sheetLeads !== undefined) {
      sheetLeads.value = 0;
    }
  }, [sheetLeads]);
  const { offset, rest, back, landed } = useRun({ ...input, onUnled }, level, reduce);
  const drop = useSharedValue(0);
  const { past, endPast, closeNow } = useCloseSide(raising, drop, reduce);
  const letGo = useLetGo(raising, back, link.sheetLeads);
  const stepped = room !== null && heights !== null;
  const listY = useListY(scroll, scrollY);
  useKeptEnd(offset, { room, whole, scroll, scrollY, listY });
  const pan = usePan({
    level,
    heights: stepped ? heights : null,
    room: room ?? 0,
    offset,
    drop,
    closeAt: (stepped ? header + heights.low : laid - extra + header) / 2,
    closable: raising.close !== undefined,
    header,
    whole,
    scrollY,
    listY,
    reduce,
    past,
    onClose: closeNow,
    onLetGo: (to: Level, velocity: number, started: boolean): void => {
      endPast();
      letGo(to, velocity, started);
    },
    onLanded: landed,
    following: link.following,
    sheetLeads: link.sheetLeads,
    onStay: endPast,
  });
  return { offset, rest, drop, pan, past };
}
