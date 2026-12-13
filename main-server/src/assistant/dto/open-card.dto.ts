/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';

// The map card a question was asked from, by what the server knows it as: a 새내기 가이드 item by its key (P05 ticket
// 119), a Global Event by its id (P05 ticket 124). Another kind of card is added here by its own kind.
export type OpenCard = { kind: 'guide'; key: string } | { kind: 'event'; key: string };

const CARD_KEY_MAX = 40;

export const openCardSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('guide'), key: z.string().trim().min(1).max(CARD_KEY_MAX) }),
  z.strictObject({ kind: z.literal('event'), key: z.uuid() }),
]) satisfies z.ZodType<OpenCard>;
