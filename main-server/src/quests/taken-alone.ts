/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Logger } from '@nestjs/common';
import { JoinPolicy, type Prisma } from '../generated/prisma/client.js';
import { type NotificationsService } from '../notifications/notifications.service.js';
import { type QuestDto, type StoredQuest } from './dto/quest.dto.js';

// What a Quest taken alone is, and what ends it as one (P03 tickets 15 and 17).

// A new Quest's capacity when none is given, as the schema's default.
export const PARTY_CAPACITY = 4;

// A Quest taken alone, read by rule from the Quest as it is (P06 ticket 84): Closed, held by one Holder, and with no
// invitation waiting for an answer. It gathers nobody, so it is never a 파티. An Open or an Approval Quest of one
// recruits, and a Class Quest, never stored, is none; its capacity plays no part. The stored `takenAlone` column, written
// when a Quest is made alone, is no longer read: nothing set it when a Quest's 인원 was brought down to one later.
export function isTakenAlone({
  joinPolicy,
  holders,
  invitations,
}: {
  joinPolicy: JoinPolicy;
  holders: number;
  invitations: number;
}): boolean {
  return joinPolicy === JoinPolicy.closed && holders === 1 && invitations === 0;
}

// Whether the Quest is taken alone, by rule from its Join Policy, Holders and invitations (P06 ticket 84), and a seat's
// stay, which never gathers (P05 ticket 89).
export const aloneOf = ({
  joinPolicy,
  holders,
  invitations,
  seatStay,
}: Pick<StoredQuest, 'joinPolicy' | 'holders' | 'invitations' | 'seatStay'>): Pick<
  QuestDto,
  'takenAlone' | 'seatStay'
> => ({
  takenAlone: isTakenAlone({ joinPolicy, holders: holders.length, invitations: invitations.length }),
  seatStay,
});

// What isTakenAlone reads of a stored Quest, as a query's select.
export const ALONE_SELECT = {
  joinPolicy: true,
  _count: { select: { holders: true, invitations: true } },
} satisfies Prisma.QuestSelect;

export function aloneByCount({ joinPolicy, _count }: Prisma.QuestGetPayload<{ select: typeof ALONE_SELECT }>): boolean {
  return isTakenAlone({ joinPolicy, ..._count });
}

// Whether the stored Quest is taken alone now, in the caller's transaction.
export async function takenAloneNow(questId: string, tx: Prisma.TransactionClient): Promise<boolean> {
  const quest = await tx.quest.findUnique({ where: { id: questId }, select: ALONE_SELECT });
  return quest !== null && aloneByCount(quest);
}

// A Quest taken alone whose capacity of one leaves no place, made alone or brought down to one, from now on gathers
// others and takes the usual capacity (P05 ticket 87). True when it gathers. A Quest of more places that is taken alone,
// a 비공개 파티 nobody was invited into yet, takes an invitation as it is: it was counted as a 파티 when it was made.
export async function gatheringFrom(questId: string, tx: Prisma.TransactionClient): Promise<boolean> {
  if (!(await takenAloneNow(questId, tx))) {
    return false;
  }
  const { count } = await tx.quest.updateMany({
    where: { id: questId, capacity: 1 },
    data: { capacity: PARTY_CAPACITY },
  });
  return count > 0;
}

// The leave-by of a Quest the User took alone goes with it, and never fails the change.
export async function forgetLeaveBy(
  notifications: NotificationsService,
  logger: Logger,
  { userId, questId }: { userId: string; questId: string },
): Promise<void> {
  await notifications.cancel(userId, 'leave-by', { kind: 'party', id: questId }).catch((error: unknown) => {
    logger.warn(`The time to leave of a Quest taken alone was not cancelled: ${String(error)}`);
  });
}
