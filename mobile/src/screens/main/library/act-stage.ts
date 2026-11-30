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
}

export interface ActSeen {
  bubbleId: number;
  words: string;
  disabled: boolean;
  danger: boolean;
  // The ✕'s label while the step is armed, else null.
  back: string | null;
  busy: boolean;
  secondary: { words: string; disabled: boolean } | null;
  forShown: boolean;
}

export interface ActStage {
  seen: ActSeen | null;
  // `teller` names the card that tells, so that one that is gone takes away only its own.
  tell: (teller: string, bubbleId: number, told: ActTold | null) => void;
  press: () => void;
  pressSecondary: () => void;
  // The ✕ of an armed step.
  stepBack: () => void;
}

function same(one: ActSeen | null, other: ActSeen | null): boolean {
  return JSON.stringify(one) === JSON.stringify(other);
}

// The cards that tell a main button, in the order they first told it: the first has it, whichever renders last, so
// that two cards in one reply never take it in turns; once it tells none, the next has it (PR 646's review).
export function useActStage(): ActStage {
  const tellers = useRef(new Map<string, { bubbleId: number; told: ActTold }>());
  const [seen, setSeen] = useState<ActSeen | null>(null);
  const tell = useCallback((teller: string, bubbleId: number, told: ActTold | null): void => {
    if (told === null) {
      tellers.current.delete(teller);
    } else {
      tellers.current.set(teller, { bubbleId, told });
    }
    const [first] = tellers.current.values();
    const next =
      first === undefined
        ? null
        : {
            bubbleId: first.bubbleId,
            words: first.told.words,
            disabled: first.told.disabled,
            danger: first.told.danger,
            back: first.told.back?.label ?? null,
            busy: first.told.busy === true,
            secondary:
              first.told.secondary === undefined
                ? null
                : { words: first.told.secondary.words, disabled: first.told.secondary.disabled },
            forShown: first.told.forShown === true,
          };
    setSeen((last) => (same(last, next) ? last : next));
  }, []);
  const press = useCallback(() => {
    const [first] = tellers.current.values();
    first?.told.onPress();
  }, []);
  const pressSecondary = useCallback(() => {
    const [first] = tellers.current.values();
    first?.told.secondary?.onPress();
  }, []);
  const stepBack = useCallback(() => {
    const [first] = tellers.current.values();
    first?.told.back?.onPress();
  }, []);
  return { seen, tell, press, pressSecondary, stepBack };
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
