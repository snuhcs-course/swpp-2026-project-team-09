/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Prisma } from '../generated/prisma/client.js';

// Whether `GET /quests` lists a Quest: while a Sub Quest has not ended, and, past its last end, while its Party is on
// (P06 ticket 93, the user's rule of 2026-11-30). It becomes past once the Party is turned off or its last member
// leaves, which ends the Party.
export function isListed({ subQuests }: { subQuests: readonly { ended: boolean }[] }, partyOn: boolean): boolean {
  return partyOn || subQuests.some(({ ended }) => !ended);
}

// The Quests among these whose Party is on.
export async function withPartyOn(
  db: Pick<Prisma.TransactionClient, 'party'>,
  quests: readonly { id: string }[],
): Promise<Set<string | null>> {
  const questIds = quests.map(({ id }) => id);
  const parties = await db.party.findMany({ where: { questId: { in: questIds } }, select: { questId: true } });
  return new Set(parties.map(({ questId }) => questId));
}
