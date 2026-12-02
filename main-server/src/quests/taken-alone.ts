/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Logger } from '@nestjs/common';
import { JoinPolicy, type Prisma } from '../generated/prisma/client.js';
import { type NotificationsService } from '../notifications/notifications.service.js';
import { type QuestDto, type StoredQuest } from './dto/quest.dto.js';

// What a Quest taken alone is, and what ends it as one (P03 tickets 15 and 17).

// A new Quest's capacity when none is given, as the schema's default.
export const PARTY_CAPACITY = 4;

// The capacity of a Quest taken alone (`takenAlone`), so that no one else enters it.
export const ALONE_CAPACITY = 1;

// A new Quest's settings when it is taken alone; none otherwise.
export const aloneIf = (takenAlone: boolean | undefined): { capacity?: number; takenAlone?: true } =>
  takenAlone === true ? { capacity: ALONE_CAPACITY, takenAlone } : {};

// A Quest taken alone: it gathers nobody, so it is never a 파티 (P06 ticket 84). A Quest of the User's own, without a
// Global Event, is one by rule from what it is now: Closed, held by one Holder, and with no invitation waiting for an
// answer, whatever its capacity. So one whose 인원 was brought down to one is, and one whose invitation was declined
// is again. A Quest for a Global Event is one only when it was made alone (the stored `takenAlone`, from a Plan for
// one or the party form's "혼자"): a 비공개 파티 made for an event with nobody invited yet holds what the User wrote,
// which joining another's 파티 of the event or attending it again would remove or overwrite, and the app warns before
// either only for a 파티 that is no Quest taken alone. An Open or an Approval Quest of one recruits; a Class Quest,
// never stored, is none.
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

interface AloneParts {
  globalEventId: string | null;
  takenAlone: boolean;
  joinPolicy: JoinPolicy;
  holders: number;
  invitations: number;
}

function aloneByParts({ globalEventId, takenAlone, ...counted }: AloneParts): boolean {
  return globalEventId === null ? isTakenAlone(counted) : takenAlone;
}

// Whether the Quest is taken alone, as above, and a seat's stay, which never gathers (P05 ticket 89).
export const aloneOf = (
  quest: Pick<StoredQuest, 'globalEventId' | 'takenAlone' | 'joinPolicy' | 'holders' | 'invitations' | 'seatStay'>,
): Pick<QuestDto, 'takenAlone' | 'seatStay'> => ({
  takenAlone: aloneByParts({
    ...quest,
    holders: quest.holders.length,
    invitations: quest.invitations.length,
  }),
  seatStay: quest.seatStay,
});

// What a stored Quest is read with to tell whether it is taken alone, as a query's select.
export const ALONE_SELECT = {
  globalEventId: true,
  takenAlone: true,
  joinPolicy: true,
  _count: { select: { holders: true, invitations: true } },
} satisfies Prisma.QuestSelect;

export function aloneByCount({ _count, ...quest }: Prisma.QuestGetPayload<{ select: typeof ALONE_SELECT }>): boolean {
  return aloneByParts({ ...quest, ..._count });
}

// Whether the stored Quest is taken alone now, in the caller's transaction.
export async function takenAloneNow(questId: string, tx: Prisma.TransactionClient): Promise<boolean> {
  const quest = await tx.quest.findUnique({ where: { id: questId }, select: ALONE_SELECT });
  return quest !== null && aloneByCount(quest);
}

// The Quest, if the User made it alone, from now on gathers others: it is no longer made alone and takes the usual
// capacity. True when it was made alone.
export async function gatheringFrom(questId: string, tx: Prisma.TransactionClient): Promise<boolean> {
  const { count } = await tx.quest.updateMany({
    where: { id: questId, takenAlone: true },
    data: { takenAlone: false, capacity: PARTY_CAPACITY },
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
