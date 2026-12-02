/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { CardFact } from '@/api/lookup-types';
import type { CardView } from '@/features/map/adapter';

type Lines = Pick<CardView, 'lines'>;

// The card's place line, whose end holds "길찾기 ›": its first line with the pin; -1 for none.
export function placeLineOf(card: Lines): number {
  return card.lines.findIndex(({ icon }) => icon === 'pin');
}

// Whether 길찾기 stands at the end of a line (P06 ticket 144) rather than in the row: on every card that has a place
// line and a way there, also where it is the card's one action (the owner, 2026-12-01). A card without a place line
// keeps it as its button, unless it shows the way there, whose line holds it (P06-193).
export function routeOnLine(
  card: Lines,
  { routes, way = [] }: { routes: boolean; way?: readonly CardFact[] },
): boolean {
  return routes && (placeLineOf(card) >= 0 || way.length > 0);
}
