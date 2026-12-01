/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ActSeen, ActStage } from '../library/act-stage';
import type { PlanAction } from './plan-action';

// Only the latest reply's own offers, or only the answer on screen's card; left out, any card on screen.
export type Which = 'turn' | 'shown';

// How much a card's told row is the one on screen (PR 953's review): the latest reply's own offers, then the answer on
// screen's own card, then a card of the latest bubble; 0 for one that is not on screen, or not of the kind `which` keeps.
function rankOf({ bubbleId, forShown, turn }: ActSeen, last: number | undefined, which?: Which): number {
  if (turn && bubbleId === last) {
    return 3;
  }
  if (which === 'turn') {
    return 0;
  }
  if (forShown) {
    return 2;
  }
  return which === undefined && bubbleId === last ? 1 : 0;
}

function chosenOf(all: readonly ActSeen[], last: number | undefined, which?: Which): ActSeen | null {
  let best: ActSeen | null = null;
  let bestRank = 0;
  for (const one of all) {
    const rank = rankOf(one, last, which);
    if (rank > bestRank) {
      best = one;
      bestRank = rank;
    }
  }
  return best;
}

// A card's own actions (P01 ticket 15; P05 ticket 116): a booking's ticket's 길찾기, or 예약 취소 once its "예약 취소 ›"
// was pressed; a return card's 반납하기; a cancel card's 예약 취소; a room's 예약 안 함 · 예약하기; an events or 파티
// answer's, a Plan taken alone, a refusal's offers. Of the cards that tell, the one on screen has the row, the first
// that told among its like (`rankOf`); `last` is the latest bubble's id.
export function toldActionOf(
  stage: ActStage,
  last: number | undefined,
  waiting: boolean,
  which?: Which,
): PlanAction | null {
  const seen = chosenOf(stage.all, last, which);
  if (seen === null) {
    return null;
  }
  const { teller } = seen;
  const back =
    seen.back === null
      ? {}
      : {
          back: {
            label: seen.back,
            onPress: (): void => {
              stage.stepBack(teller);
            },
          },
        };
  const second = seen.secondary;
  const onSecondary = (): void => {
    stage.pressSecondary(teller);
  };
  const secondary =
    second === null
      ? {}
      : { secondary: { words: second.words, onPress: onSecondary, disabled: second.disabled || waiting } };
  return {
    words: seen.words,
    onPress: (): void => {
      stage.press(teller);
    },
    disabled: seen.disabled || waiting,
    busy: seen.busy,
    danger: seen.danger,
    ...back,
    ...secondary,
  };
}
