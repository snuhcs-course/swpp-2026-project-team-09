/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service.js';
import { SignalsService } from '../common/signals.service.js';
import { JoinPolicy, Prisma, Quest } from '../generated/prisma/client.js';
import { RoomRequestSync } from '../library/room-request-sync.service.js';
import { VisibilityService } from '../location-sharing/visibility.service.js';
import { type GoneKind, type NewLeader, type PartyGone } from '../notifications/notification.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { UsersService } from '../users/users.service.js';
import { ClassQuestsService } from './class-quests.service.js';
import { CLOCK, type Clock } from './clock.js';
import { fitsJoinPolicy, type UpdateQuestDto } from './dto/quest-requests.dto.js';
import { QuestDto } from './dto/quest.dto.js';
import { newLeaderTold, tellNewLeader } from './new-leader.js';
import { PartyClosings } from './party-closings.js';
import { QuestParty } from './quest-party.js';
import { ALONE_CAPACITY, QuestsService } from './quests.service.js';
import { forgetLeaveBy } from './taken-alone.js';
import { conflict, notFound, notLeader, questNotFound, takenAloneRefused } from './refusals.js';

const notHolder = (): NotFoundException => notFound('NOT_QUEST_HOLDER', 'This User does not hold this Quest.');

// The Leader's controls, and the check that a User leads a Quest. A Leader's action on another User locks that User
// before the Quest, as entering does, and checks the Leader once the Quest is locked.
@Injectable()
export class LeaderService {
  private readonly logger = new Logger(LeaderService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly quests: QuestsService,
    private readonly signals: SignalsService,
    private readonly classQuests: ClassQuestsService,
    private readonly roomRequests: RoomRequestSync,
    private readonly notifications: NotificationsService,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly questParty: QuestParty,
    private readonly visibility: VisibilityService,
    private readonly closings: PartyClosings,
  ) {}

  // Refuses unless the User holds and leads the Quest. Read without a lock, so that the Leader's actions are refused in
  // the same order whatever else they lock; confirm it with lockLed() inside the transaction.
  async ledBy(questId: string, userId: string, tx: Prisma.TransactionClient = this.prisma): Promise<Quest> {
    const quest = await tx.quest.findFirst({ where: { id: questId, holders: { some: { userId } } } });
    if (quest === null) {
      await this.classQuests.refuse(userId, questId, tx);
      throw questNotFound();
    }
    if (quest.leaderId !== userId) {
      throw notLeader();
    }
    return quest;
  }

  // Locks the Quest, and refuses unless the User still holds and leads it.
  async lockLed(questId: string, userId: string, tx: Prisma.TransactionClient): Promise<Quest> {
    await this.quests.lock(questId, tx);
    return this.ledBy(questId, userId, tx);
  }

  // A capacity below the number of Holders is refused. The Quest the changes lead to is on a board when it is Open or
  // Approval, and on none when Closed: a change to Closed clears the board. An Open or an Approval Quest of one is
  // refused only to a change of the capacity or the Join Policy, so that one stored before still takes the others. A
  // Quest taken alone takes a change too, but a seat's stay (P05 ticket 87).
  async update(userId: string, questId: string, changes: UpdateQuestDto): Promise<QuestDto> {
    let gathered = false;
    let holders = 0;
    await this.changeAsLeader(userId, questId, async (tx, quest, holderIds) => {
      holders = holderIds.length;
      if (quest.takenAlone && quest.seatStay) {
        throw takenAloneRefused();
      }
      if (changes.capacity !== undefined && changes.capacity < holderIds.length) {
        throw conflict('CAPACITY_BELOW_HOLDERS', 'The Quest has more Holders than this capacity.');
      }
      const resized = changes.capacity !== undefined || changes.joinPolicy !== undefined;
      if (resized && !fitsJoinPolicy(changes.capacity ?? quest.capacity, changes.joinPolicy ?? quest.joinPolicy)) {
        throw conflict('OPEN_QUEST_OF_ONE', 'An Open or an Approval Quest has a capacity of 2 or more.');
      }
      const closed = (changes.joinPolicy ?? quest.joinPolicy) === JoinPolicy.closed;
      if (closed && changes.board !== undefined) {
        throw conflict('BOARD_FOR_CLOSED_QUEST', 'A Closed Quest is on no board.');
      }
      if (!closed && (changes.board ?? quest.board) === null) {
        throw conflict('BOARD_REQUIRED', 'An Open or an Approval Quest is on a board.');
      }
      // A Quest taken alone changed to hold more than one gathers, as an invitation gathers it (P05 ticket 87).
      gathered = quest.takenAlone && (changes.capacity ?? quest.capacity) > ALONE_CAPACITY;
      const data = { ...changes, ...(closed ? { board: null } : {}), ...(gathered ? { takenAlone: false } : {}) };
      await tx.quest.update({ where: { id: questId }, data });
    });
    if (gathered) {
      await forgetLeaveBy(this.notifications, this.logger, { userId, questId });
    }
    this.quests.changed(userId, 'settings', { holders });
    return this.quests.read(userId, questId);
  }

  // Ends the Quest for every Holder at once, as when its last Holder drops it: it is deleted with its Sub Quests, its
  // Holders, its requests to join and its invitations. Tells the Holders and the Users who waited, and keeps
  // each of them but the Leader a Notification that it is gone; the Leader's of the requests waiting goes with it. Its
  // Party, if one runs, is closed with it, and its members stop seeing each other by it.
  async end(userId: string, questId: string): Promise<void> {
    const memberIds = await this.questParty.memberIdsOf(questId);
    const { told, holderIds, gone, partyAudience, madeAt } = await this.visibility.announceRemovals(memberIds, () =>
      this.prisma.$transaction(async (tx) => {
        await this.questParty.lockMembers(memberIds, tx);
        await this.lockLed(questId, userId, tx);
        const closed = await this.questParty.close(questId, tx);
        // Its usage event, read before the rows go (P08 ticket 18).
        await this.closings.deleting(questId, tx);
        const { title, leader, holders, joinRequests, invitations, createdAt } = await tx.quest.delete({
          where: { id: questId },
          select: {
            title: true,
            createdAt: true,
            leader: { select: { name: true } },
            holders: true,
            joinRequests: true,
            invitations: true,
          },
        });
        const kept = (kind: GoneKind, users: { userId: string }[]): [string, PartyGone][] =>
          users
            .filter((one) => one.userId !== userId)
            .map((one) => [one.userId, { kind, questId, questTitle: title, leaderName: leader.name }]);
        return {
          told: [...holders, ...joinRequests, ...invitations].map((one) => one.userId),
          holderIds: holders.map((one) => one.userId),
          gone: [
            ...kept('party-ended', holders),
            ...kept('join-cancelled', joinRequests),
            ...kept('invitation-cancelled', invitations),
          ],
          partyAudience: closed,
          madeAt: createdAt,
        };
      }),
    );
    this.quests.changed(userId, 'ended', { holders: holderIds.length, madeAt });
    this.signals.send([...new Set(told)], 'quests-changed');
    this.signals.send(partyAudience, 'party-changed');
    for (const [goneId, goneTold] of gone) {
      this.tellGone(goneId, goneTold);
    }
    await this.notifications.cancel(userId, 'join-asked', { kind: 'party', id: questId }).catch((error: unknown) => {
      this.logger.warn(`The Leader's Notification of the requests waiting was not cancelled: ${String(error)}`);
    });
    await Promise.all(holderIds.map((holderId) => this.forgetTimeToLeave(holderId, questId)));
    await this.roomRequests.questChanged(questId);
  }

  // The new Leader is told in 알림; a Leader who names themselves is told nothing.
  async handOver(userId: string, questId: string, newLeaderId: string): Promise<void> {
    const handed: { told?: NewLeader } = {};
    await this.changeAsLeader(userId, questId, async (tx, _quest, holderIds) => {
      if (!holderIds.includes(newLeaderId)) {
        throw notHolder();
      }
      if (newLeaderId !== userId) {
        handed.told = await newLeaderTold(questId, userId, 'handed', tx);
      }
      await tx.quest.update({ where: { id: questId }, data: { leaderId: newLeaderId } });
    });
    if (handed.told !== undefined) {
      tellNewLeader(
        { notifications: this.notifications, logger: this.logger },
        newLeaderId,
        handed.told,
        this.clock.now(),
      );
    }
  }

  // The Holder goes as one who dropped the Quest, with their mark of done. The removal is kept, so that the User comes back
  // only by the Leader's approval (QuestRemoval). A Holder in the Quest's Party leaves it too, so that its members no
  // longer see them by it.
  async remove(userId: string, questId: string, holderId: string): Promise<void> {
    // What the one removed is told, and who hears that the Party changed, read with the change.
    const removed: { told?: PartyGone; partyAudience: string[]; holders?: number; madeAt?: Date } = {
      partyAudience: [],
    };
    await this.visibility.announceRemovals(holderId, () =>
      this.changeAsLeader(
        userId,
        questId,
        async (tx, quest, holderIds) => {
          const { name } = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { name: true } });
          removed.told = { kind: 'party-removed', questId, questTitle: quest.title, leaderName: name };
          if (!holderIds.includes(holderId)) {
            throw notHolder();
          }
          removed.holders = holderIds.length;
          removed.madeAt = quest.createdAt;
          removed.partyAudience = await this.questParty.leave(questId, holderId, tx);
          await this.quests.removeHolder(questId, holderId, tx);
          // A row a seed left behind keeps its time.
          await tx.questRemoval.upsert({
            where: { questId_userId: { questId, userId: holderId } },
            create: { questId, userId: holderId },
            update: {},
          });
        },
        holderId,
      ),
    );
    this.signals.send(removed.partyAudience, 'party-changed');
    if (removed.told !== undefined) {
      this.tellGone(holderId, removed.told);
    }
    if (removed.holders !== undefined) {
      // The Leader's usage event, as the removal is the Leader's act (P08 ticket 22): the removed Holder did nothing, and
      // an event of theirs would count a change they did not make.
      this.quests.changed(userId, 'removed', { holders: removed.holders, madeAt: removed.madeAt });
    }
    await this.forgetTimeToLeave(holderId, questId);
    await this.roomRequests.questChanged(questId);
  }

  // Not awaited: the Notification never fails the Leader's change.
  private tellGone(userId: string, told: PartyGone): void {
    this.notifications.schedule(userId, told, this.clock.now()).catch((error: unknown) => {
      this.logger.warn(`A User was not told of a 파티 gone: ${String(error)}`);
    });
  }

  // A Holder's time to leave goes with them: when the Quest ends, and when they are removed or drop it. Awaited before
  // the change answers, so that no leave-by is left for a Quest the answer says is gone; it never fails the change.
  async forgetTimeToLeave(holderId: string, questId: string): Promise<void> {
    await this.notifications.cancel(holderId, 'leave-by', { kind: 'party', id: questId }).catch((error: unknown) => {
      this.logger.warn(`A Holder's time to leave was not cancelled: ${String(error)}`);
    });
  }

  // Locks the User the change is about, if any, then the Quest, checks that the actor leads it and makes the change.
  // Tells every Holder the Quest had, a removed one included.
  private async changeAsLeader(
    userId: string,
    questId: string,
    change: (tx: Prisma.TransactionClient, quest: Quest, holderIds: string[]) => Promise<void>,
    otherUserId?: string,
  ): Promise<void> {
    const holderIds = await this.prisma.$transaction(async (tx) => {
      if (otherUserId !== undefined) {
        await this.users.lock(otherUserId, tx);
      }
      const quest = await this.lockLed(questId, userId, tx);
      const ids = await this.quests.holderIds(questId, tx);
      await change(tx, quest, ids);
      return ids;
    });
    this.signals.send(holderIds, 'quests-changed');
  }
}
