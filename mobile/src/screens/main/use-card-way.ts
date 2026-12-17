/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { LookupAction } from '@/api/lookup-types';
import { useTapAnswer } from '@/features/assistant/use-tap-answer';
import type { CardView } from '@/features/map/adapter';
import { type RouteTarget, targetOfGuide } from '@/features/map/route-target';
import { useHeldPress } from './held-press';
import type { MainRoute } from './use-route';

type GuideAction = Extract<LookupAction, { kind: 'guide' }>;

// The way of a card by the shuttle, from the main server's way to its Place: to the card's own point, by the ride the
// answer gives. Null for a way that takes no shuttle, which is the walk to the card's point.
export function shuttleWayOf(
  card: Pick<CardView, 'title' | 'position'>,
  guide: GuideAction | null,
): RouteTarget | null {
  if (guide?.ride === undefined) {
    return null;
  }
  return { ...targetOfGuide(guide), title: card.title, position: card.position };
}

// A card's "길찾기", as a building's card gives it (the owner, 2026-12-17): the main server is asked the way to the
// card's Place when the card opens, as a press on the building asks it, and the press draws that way once, by the
// shuttle when it takes it. A press before the answer is held until it comes, and dropped when the screen is left. An
// answer that failed, and a card that names no Place, give the walk.
export function useCardWay(route: Pick<MainRoute, 'routeTo'>, card: CardView): () => void {
  const placeId = card.placeId ?? null;
  const tap = useTapAnswer(placeId === null ? null : { kind: 'place', placeId });
  const known = placeId === null || tap.answer !== null || tap.failed;
  const { press } = useHeldPress(known, () => {
    const guide = tap.answer?.actions.find((one): one is GuideAction => one.kind === 'guide') ?? null;
    route.routeTo(shuttleWayOf(card, guide) ?? card);
  });
  return press;
}
