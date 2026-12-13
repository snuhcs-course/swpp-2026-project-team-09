/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service.js';
import { SignalsService } from '../common/signals.service.js';
import { FriendsService } from '../friends/friends.service.js';
import { HolderJoin, Prisma } from '../generated/prisma/client.js';
import { RoomRequestSync } from '../library/room-request-sync.service.js';
import { type Told } from '../notifications/notification.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { invitationMessage } from '../push/messages.js';
import { PushService } from '../push/push.service.js';
import { partyMade, UsageService } from '../usage/usage.service.js';
import { CLOCK, type Clock } from './clock.js';
import { QuestDto, subQuestsAheadWhere } from './dto/quest.dto.js';
import {
  RECEIVED_INVITATION_INCLUDE,
  ReceivedInvitationDto,
  toReceivedInvitationDto,
  toWaitingDto,
  toWaitingUserDto,
  WAITING_INCLUDE,
  WAITING_USER_INCLUDE,
  WaitingUserDto,
} from './dto/waiting.dto.js';
import { LeaderService } from './leader.service.js';
import { QuestsService } from './quests.service.js';
import { RecruitingService } from './recruiting.service.js';
import { alreadyHolder, conflict, notFound, questFull, takenAloneRefused } from './refusals.js';
import { forgetLeaveBy, gatheringFrom, PARTY_CAPACITY } from './taken-alone.js';

export type CreatedInvitation = Prisma.QuestInvitationGetPayload<{ include: typeof WAITING_INCLUDE }>;

export type AcceptedListener = (userId: string, questId: string) => void;

const invitationNotFound = (): NotFoundException => notFound('QUEST_INVITATION_NOT_FOUND', 'No such invitation waits.');

// The Leader's invitations of Friends. An invitation admits whatever the Join Policy is, waits until the invited User
// answers it, and ends with the Quest and when the User enters it in any way (RecruitingService.enter). One into a
// Quest with no Sub Quest ahead stays stored but is listed nowhere: accepting it would be refused.
@Injectable()
export class InvitationsService {
  private readonly logger = new Logger(InvitationsService.name);
  private readonly accepted: AcceptedListener[] = [];

  constructor(
    private readonly prisma: PrismaService,
    private readonly quests: QuestsService,
    private readonly recruiting: RecruitingService,
    private readonly leader: LeaderService,
    private readonly friends: FriendsService,
    private readonly signals: SignalsService,
    private readonly roomRequests: RoomRequestSync,
    private readonly push: PushService,
    private readonly notifications: NotificationsService,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly usage: UsageService,
  ) {}

  // Refused into a Quest its Holders fill at that moment. Waiting invitations take no place, so a Quest with places
  // left may invite more Friends than it has places: whoever accepts after it fills hears QUEST_FULL. create() alone,
  // which a Plan and a room request invite through, checks no capacity.
  // A Quest taken alone gathers here, its time and place as they are (P05 ticket 87): it is no longer taken alone,
  // takes the usual capacity, and its time to leave goes, as attending gathers it. A seat's stay refuses: one person's
  // booking, which no one shares.
  async invite(leaderId: string, questId: string, userId: string): Promise<void> {
    const { created, gathered } = await this.prisma.$transaction(async (tx) => {
      const quest = await this.leader.lockLed(questId, leaderId, tx);
      if (quest.takenAlone && quest.seatStay) {
        throw takenAloneRefused();
      }
      const holderIds = await this.quests.holderIds(questId, tx);
      if (holderIds.includes(userId)) {
        throw alreadyHolder();
      }
      const alone = quest.takenAlone && (await gatheringFrom(questId, tx));
      if (holderIds.length >= (alone ? PARTY_CAPACITY : quest.capacity)) {
        throw questFull();
      }
      return { created: await this.create(leaderId, questId, userId, tx), gathered: alone ? quest : null };
    });
    if (gathered !== null) {
      await forgetLeaveBy(this.notifications, this.logger, { userId: leaderId, questId });
      this.signals.send([leaderId], 'quests-changed');
      // The invitation that gathers it is the one this request sent.
      partyMade(this.usage, leaderId, gathered, { invitedCount: 1, globalEvent: gathered.globalEventId !== null });
    }
    this.announce(created);
  }

  // An invitation of the Leader's Friend into the Quest, sent by the Leader, in the caller's transaction. Announce it once
  // that is committed.
  async create(
    leaderId: string,
    questId: string,
    userId: string,
    tx: Prisma.TransactionClient,
  ): Promise<CreatedInvitation> {
    if (!(await this.friends.areFriends(leaderId, userId, tx))) {
      throw notFound('FRIEND_NOT_FOUND', 'This User is not your Friend.');
    }
    if ((await tx.questInvitation.findUnique({ where: { questId_userId: { questId, userId } } })) !== null) {
      throw conflict('QUEST_INVITATION_ALREADY_SENT', 'An invitation of this User into the Quest is waiting.');
    }
    await tx.questDecline.deleteMany({ where: { questId, userId } });
    return tx.questInvitation.create({ data: { questId, userId, invitedById: leaderId }, include: WAITING_INCLUDE });
  }

  announce(invitation: CreatedInvitation): void {
    this.signals.send([invitation.userId], 'quests-changed');
    void this.push.send([invitation.userId], invitationMessage(toWaitingDto(invitation)));
  }

  // The User's invitations, the newest first.
  async list(userId: string): Promise<ReceivedInvitationDto[]> {
    const now = this.clock.now();
    const invitations = await this.prisma.questInvitation.findMany({
      where: { userId, quest: subQuestsAheadWhere(now) },
      include: RECEIVED_INVITATION_INCLUDE,
      orderBy: [{ sentAt: 'desc' }, { id: 'desc' }],
    });
    return invitations.map((invitation) => toReceivedInvitationDto(invitation, now));
  }

  // The Quest's waiting invitations, the newest first.
  listSent(leaderId: string, questId: string): Promise<WaitingUserDto[]> {
    return this.prisma.$transaction(async (tx) => {
      await this.leader.lockLed(questId, leaderId, tx);
      const invitations = await tx.questInvitation.findMany({
        where: { questId, quest: subQuestsAheadWhere(this.clock.now()) },
        include: WAITING_USER_INCLUDE,
        orderBy: [{ sentAt: 'desc' }, { id: 'desc' }],
      });
      return invitations.map((invitation) => toWaitingUserDto(invitation));
    });
  }

  async cancel(leaderId: string, questId: string, invitationId: string): Promise<void> {
    const userId = await this.prisma.$transaction(async (tx) => {
      await this.leader.lockLed(questId, leaderId, tx);
      const invitation = await tx.questInvitation.findFirst({ where: { id: invitationId, questId } });
      if (invitation === null || (await tx.questInvitation.deleteMany({ where: { id: invitationId } })).count === 0) {
        throw invitationNotFound();
      }
      return invitation.userId;
    });
    this.signals.send([userId], 'quests-changed');
    await this.roomRequests.questChanged(questId);
  }

  // A refused acceptance leaves the invitation waiting. Checked again once the Quest is locked, so that an invitation
  // the Leader cancelled meanwhile admits nobody. `forBooking` is a booking party's invitation, accepted with the
  // consent to its room request: no 파티 join of the usage data (README.md: Usage data).
  async accept(userId: string, invitationId: string, { forBooking = false } = {}): Promise<QuestDto> {
    const { questId, holderIds, answered } = await this.prisma.$transaction(async (tx) => {
      const invitation = await tx.questInvitation.findFirst({
        where: { id: invitationId, userId },
        include: { quest: { select: { leaderId: true, title: true } }, user: { select: { name: true } } },
      });
      if (invitation === null) {
        throw invitationNotFound();
      }
      const entered = await this.recruiting.enter(invitation.questId, userId, HolderJoin.invitation, tx, async () => {
        if ((await tx.questInvitation.count({ where: { id: invitationId } })) === 0) {
          throw invitationNotFound();
        }
      });
      return { questId: invitation.questId, holderIds: entered, answered: invitation };
    });
    this.signals.send(holderIds, 'quests-changed');
    if (!forBooking) {
      this.recruiting.joined(userId, questId, 'invitation_accepted');
    }
    this.signals.send([answered.quest.leaderId], 'invitation-accepted', { questId, userId });
    this.tellLeader(answered.quest.leaderId, {
      kind: 'accepted',
      questId,
      questTitle: answered.quest.title,
      friendId: userId,
      friendName: answered.user.name,
    });
    this.accepted.forEach((listener) => {
      listener(userId, questId);
    });
    await this.roomRequests.questChanged(questId);
    return this.quests.read(userId, questId);
  }

  // For a module this one cannot import: each listener hears of an acceptance once it is stored and signalled, and
  // must not throw.
  onAccepted(listener: AcceptedListener): void {
    this.accepted.push(listener);
  }

  // Keeps the decline in place of the invitation. Tells the Holders too, whose members list the User as declined.
  async decline(userId: string, invitationId: string): Promise<void> {
    const invitation = await this.prisma.questInvitation.findFirst({
      where: { id: invitationId, userId },
      include: { quest: { include: { holders: { select: { userId: true } } } }, user: { select: { name: true } } },
    });
    if (invitation === null) {
      throw invitationNotFound();
    }
    const { questId, quest } = invitation;
    await this.prisma.$transaction(async (tx) => {
      if ((await tx.questInvitation.deleteMany({ where: { id: invitationId, userId } })).count === 0) {
        throw invitationNotFound();
      }
      await tx.questDecline.deleteMany({ where: { questId, userId } });
      await tx.questDecline.create({ data: { questId, userId } });
    });
    this.signals.send([userId, ...quest.holders.map((holder) => holder.userId)], 'quests-changed');
    this.signals.send([quest.leaderId], 'invitation-declined', { questId, userId });
    // The booker of a room request made with this party hears of it from the request, with the room's count.
    const forRoom = await this.prisma.roomRequest.count({
      where: { questId, madeForBooking: true, status: { in: ['gathering', 'ready'] } },
    });
    if (forRoom === 0) {
      this.tellLeader(quest.leaderId, {
        kind: 'declined',
        questId,
        questTitle: quest.title,
        friendId: userId,
        friendName: invitation.user.name,
      });
    }
    await this.roomRequests.questChanged(questId);
  }

  // Not awaited: the Leader's Notification never fails the invited User's answer.
  private tellLeader(leaderId: string, told: Told): void {
    this.notifications.schedule(leaderId, told, this.clock.now()).catch((error: unknown) => {
      this.logger.warn(`The Leader was not told of an invitation answered: ${String(error)}`);
    });
  }
}
