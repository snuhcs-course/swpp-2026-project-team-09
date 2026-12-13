/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type CardFact, type LookupCard } from '../dto/answer.dto.js';

// The card of a pressed Place or Friend. Its facts are of one weight: none is strong (P06-173).

export const fact = (icon: CardFact['icon'], text: string, userId: string | null = null): CardFact => ({
  icon,
  text,
  strong: false,
  userId,
});

export function cardOf(
  title: string,
  subtitle: string | null,
  facts: readonly CardFact[],
  note: string | null,
): LookupCard {
  return { title, subtitle, facts: [...facts], note };
}
