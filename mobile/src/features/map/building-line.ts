/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Place } from '@/api/types';

// A card's place line for the building a thing stands in (P06-173): its number and its name, "85동 수의과대학", so that a
// building is known by both on every card, as a building's own card heads with them; the one it has without the other.
export function buildingLine({ number, name }: Pick<Place, 'number' | 'name'>): string {
  return number === null ? name : `${number}동 ${name}`;
}
