/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { CardFact, LookupAction } from '@/api/lookup-types';
import type { CardView } from '@/features/map/adapter';
import { useTapAnswer } from '@/features/assistant/use-tap-answer';
import { usePlaceNear } from '@/features/places/use-place-at';

type GuideAction = Extract<LookupAction, { kind: 'guide' }>;

// The building card's way line while it is asked: its icon and "…", so that the card does not grow when it comes
// (P06-185).
export const WAITING_WAY: readonly CardFact[] = [{ icon: 'route', text: '…', strong: false, userId: null }];

const NO_WAY = { way: [], guide: null } as const;

// The way to a thing's place, as its building's card has it (P06-193): the same main server's answer of a press on
// that building, whose way lines ("걸어서 7분 · 23:50 도착", or the shuttle's) the thing's card shows under its place
// line, and whose "길찾기" draws the same way. "…" while either is asked; no line for a point at no building, a
// failure, or a way with nothing to say.
export function useCardWay(card: CardView | null): { way: readonly CardFact[]; guide: GuideAction | null } {
  const place = usePlaceNear(card?.position ?? null);
  const tap = useTapAnswer(place === undefined || place === null ? null : { kind: 'place', placeId: place.id });
  if (card === null || place === null || tap.failed) {
    return NO_WAY;
  }
  if (place === undefined || tap.answer === null) {
    return { way: WAITING_WAY, guide: null };
  }
  const { card: answer, actions } = tap.answer;
  const guide = actions.find((action): action is GuideAction => action.kind === 'guide') ?? null;
  return { way: answer.facts.filter(({ icon }) => icon === 'route'), guide };
}
