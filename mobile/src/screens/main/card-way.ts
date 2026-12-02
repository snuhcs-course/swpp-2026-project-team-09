/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect, useEffectEvent, useState } from 'react';
import type { CardFact, LookupAction } from '@/api/lookup-types';
import type { CardView } from '@/features/map/adapter';
import { targetOfGuide } from '@/features/map/route-target';
import { useTapAnswer } from '@/features/assistant/use-tap-answer';
import { usePlaceOf } from '@/features/places/use-place-at';

type GuideAction = Extract<LookupAction, { kind: 'guide' }>;

// The building card's way line while it is asked: its icon and "…", so that the card does not grow when it comes
// (P06-185).
export const WAITING_WAY: readonly CardFact[] = [{ icon: 'route', text: '…', strong: false, userId: null }];

const NO_WAY = { way: [], guide: null, settled: true } as const;

interface CardWay {
  way: readonly CardFact[];
  guide: GuideAction | null;
  // The answer came, failed, or there is no building to ask about: what 길찾기 draws is known.
  settled: boolean;
}

// The way to a thing's place, as its building's card has it (P06-193): the same main server's answer of a press on
// that building, whose way lines ("걸어서 7분 · 23:50 도착", or the shuttle's) the thing's card shows under its place
// line, and whose "길찾기" draws the same way. "…" while either is asked; no line for a point at no building, a
// failure, or a way with nothing to say.
function useCardWay(card: CardView | null): CardWay {
  const place = usePlaceOf(card?.position ?? null);
  const tap = useTapAnswer(place === undefined || place === null ? null : { kind: 'place', placeId: place.id });
  if (card === null || place === null || tap.failed) {
    return NO_WAY;
  }
  if (place === undefined || tap.answer === null) {
    return { way: WAITING_WAY, guide: null, settled: false };
  }
  const { card: answer, actions } = tap.answer;
  const guide = actions.find((action): action is GuideAction => action.kind === 'guide') ?? null;
  return { way: answer.facts.filter(({ icon }) => icon === 'route'), guide, settled: true };
}

// The way line of a thing's card and its 길찾기, which draws the way the line states: from where the answer's guide
// starts and by its shuttle, else from the User, to the card's mark. A press before the answer came is held until it comes, so that a second press draws the same way.
export function useWayPress(
  card: CardView | null,
  routeTo: (target: CardView | ReturnType<typeof targetOfGuide>) => void,
): { way: readonly CardFact[]; press: () => void } {
  const { way, guide, settled } = useCardWay(card);
  const [held, setHeld] = useState(false);
  const draw = (): void => {
    if (card !== null) {
      // To the thing's own mark, which may stand apart from its building's point, by the building's way there.
      routeTo(guide === null ? card : { ...targetOfGuide(guide), title: card.title, position: card.position });
    }
  };
  const drawHeld = useEffectEvent(draw);
  useEffect(() => {
    if (held && settled) {
      setHeld(false);
      drawHeld();
    }
  }, [held, settled]);
  return {
    way,
    press: () => {
      if (settled) {
        draw();
      } else {
        setHeld(true);
      }
    },
  };
}
