/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useId, useRef, useState } from 'react';

// The main button of a booking's ticket (P01 ticket 15), beside the input as a Plan's is: the done message's 길찾기,
// or 예약 취소 once its "예약 취소 ›" was pressed; a return card's 반납하기; a cancel card's 예약 취소, drawn in red. Every
// card that holds its own actions tells them here, so that they stand in the one row over the input (P05 ticket 116):
// an events or 파티 answer's, a Plan taken alone, a room's booking, a refusal's offers.
// The card that offers it tells it at each render, with its bubble, and the screen draws it only for the bubble on
// screen.

// The way back from an armed step without acting (P01 ticket 21): its words for a screen reader, and what it does.
export interface StepBack {
  label: string;
  onPress: () => void;
}

// A secondary action told beside the main one, at the row's left (P05 ticket 116).
export interface ToldSecondary {
  words: string;
  onPress: () => void;
  disabled: boolean;
}

export interface ActTold {
  words: string;
  onPress: () => void;
  disabled: boolean;
  danger: boolean;
  // An armed step: the round ✕ beside the button, which un-arms it.
  back?: StepBack;
  // Its request is on its way: the dots in place of its words (a 파티's 참여하기).
  busy?: boolean;
  secondary?: ToldSecondary;
  // Told by the card of the answer on screen, which is drawn only while it is on screen: its row stands whichever
  // bubble is the latest (an answer's own card under the app's own line after 여기로).
  forShown?: boolean;
  // The latest reply's own offers (a refusal's): while its bubble is the latest they stand before the button of a scene
  // the map keeps from a turn before (PR 953's review).
  turn?: boolean;
}

export interface ActSeen {
  // The card that told it.
  teller: string;
  bubbleId: number;
  words: string;
  disabled: boolean;
  danger: boolean;
  // The ✕'s label while the step is armed, else null.
  back: string | null;
  busy: boolean;
  secondary: { words: string; disabled: boolean } | null;
  forShown: boolean;
  turn: boolean;
}

export interface ActStage {
  // The first card's, as they first told; `all` holds every card's, in that order, for the screen to choose by what is
  // on screen (`libraryActOf`).
  seen: ActSeen | null;
  all: readonly ActSeen[];
  // `teller` names the card that tells, so that one that is gone takes away only its own.
  tell: (teller: string, bubbleId: number, told: ActTold | null) => void;
  // Each presses the first card's, or the one `teller` names.
  press: (teller?: string) => void;
  pressSecondary: (teller?: string) => void;
  // The ✕ of an armed step.
  stepBack: (teller?: string) => void;
}

function same(one: readonly ActSeen[], other: readonly ActSeen[]): boolean {
  return JSON.stringify(one) === JSON.stringify(other);
}

function seenOf(teller: string, bubbleId: number, told: ActTold): ActSeen {
  return {
    teller,
    bubbleId,
    words: told.words,
    disabled: told.disabled,
    danger: told.danger,
    back: told.back?.label ?? null,
    busy: told.busy === true,
    secondary: told.secondary === undefined ? null : { words: told.secondary.words, disabled: told.secondary.disabled },
    forShown: told.forShown === true,
    turn: told.turn === true,
  };
}

const NONE: readonly ActSeen[] = [];

// The cards that tell a main button, in the order they first told it: the first has it, whichever renders last, so
// that two cards in one reply never take it in turns; once it tells none, the next has it (PR 646's review). The
// screen may choose another by what is on screen (`libraryActOf`, PR 953's review).
export function useActStage(): ActStage {
  const tellers = useRef(new Map<string, { bubbleId: number; told: ActTold }>());
  const [all, setAll] = useState<readonly ActSeen[]>(NONE);
  const tell = useCallback((teller: string, bubbleId: number, told: ActTold | null): void => {
    if (told === null) {
      tellers.current.delete(teller);
    } else {
      tellers.current.set(teller, { bubbleId, told });
    }
    const next = [...tellers.current].map(([id, one]) => seenOf(id, one.bubbleId, one.told));
    setAll((last) => (same(last, next) ? last : next));
  }, []);
  const toldBy = useCallback((teller?: string): ActTold | undefined => {
    if (teller !== undefined) {
      return tellers.current.get(teller)?.told;
    }
    const [first] = tellers.current.values();
    return first?.told;
  }, []);
  const press = useCallback((teller?: string) => toldBy(teller)?.onPress(), [toldBy]);
  const pressSecondary = useCallback((teller?: string) => toldBy(teller)?.secondary?.onPress(), [toldBy]);
  const stepBack = useCallback((teller?: string) => toldBy(teller)?.back?.onPress(), [toldBy]);
  return { seen: all[0] ?? null, all, tell, press, pressSecondary, stepBack };
}

export type TellAct = ActStage['tell'];

// A card tells its main button at each render, and takes it away when it has none, or is gone.
export function useTellAct(tell: TellAct | null, bubbleId: number, told: ActTold | null): void {
  const teller = useId();
  useEffect(() => {
    tell?.(teller, bubbleId, told);
  });
  useEffect(
    () => (): void => {
      tell?.(teller, bubbleId, null);
    },
    [tell, teller, bubbleId],
  );
}
