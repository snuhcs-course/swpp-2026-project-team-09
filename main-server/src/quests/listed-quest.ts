/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { koreaDate } from '../assistant/korea-time.js';
import { type Prisma } from '../generated/prisma/client.js';
import { type QuestDto } from './dto/quest.dto.js';

type ListedQuest = Pick<QuestDto, 'classQuest'> & {
  subQuests: readonly Pick<QuestDto['subQuests'][number], 'ended' | 'cancelled' | 'endsAt'>[];
};

// Whether `GET /quests` lists a Quest: while a Sub Quest has not ended; past its last end, while its Party is on (P06
// ticket 95, the user's rule of 2026-11-30), which becomes past once the Party is turned off or its last member leaves;
// and a stored Quest whose last end, of its Sub Quests not cancelled, is on today's date in Korea at `now` (P06 ticket
// 190), so that one ended today stays to be folded. Only `GET /quests` reads it.
export function isListed(quest: ListedQuest, partyOn: boolean, now: Date): boolean {
  return partyOn || quest.subQuests.some(({ ended }) => !ended) || (!quest.classQuest && endedToday(quest, now));
}

function endedToday({ subQuests }: ListedQuest, now: Date): boolean {
  const ends = subQuests.flatMap(({ cancelled, endsAt }) => (cancelled || endsAt === null ? [] : [Date.parse(endsAt)]));
  return ends.length > 0 && koreaDate(new Date(Math.max(...ends))) === koreaDate(now);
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
