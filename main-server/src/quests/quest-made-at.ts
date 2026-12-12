/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type Prisma } from '../generated/prisma/client.js';
import { POLICY } from '../usage/usage-events.js';

// When the Quest was made, for the hours its usage event tells (P08 ticket 21): read only while that event is sent
// (POLICY.questLifecycle), else null, so that nothing is read for a value that is not sent.
export async function questMadeAt(questId: string, tx: Prisma.TransactionClient): Promise<Date | null> {
  if (!POLICY.questLifecycle) {
    return null;
  }
  return (await tx.quest.findUnique({ where: { id: questId }, select: { createdAt: true } }))?.createdAt ?? null;
}
