/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { checkBooking, clockOfMinutes, lastBookableDate, minutesOfClock } from '../assistant/library/booking-rules.js';
import { type Catalogue, KWANJEONG_PLACE_NUMBER, type LibrarySpace, statusOf } from '../assistant/library/catalogue.js';
import { bookKeyOf } from '../assistant/library/library-card.js';
import { windowOpening } from '../assistant/library/window-opening.js';
import { PrismaService } from '../common/prisma.service.js';
import { type Settings } from '../common/settings.js';
import { SignalsService } from '../common/signals.service.js';
import { FriendsService } from '../friends/friends.service.js';
import { JoinPolicy, Prisma, RoomRequest, RoomRequestStatus } from '../generated/prisma/client.js';
import { CLOCK, type Clock } from '../quests/clock.js';
import { type CreatedInvitation, InvitationsService } from '../quests/invitations.service.js';
import { QuestsService } from '../quests/quests.service.js';
import { conflict } from '../quests/refusals.js';
import { UsersService } from '../users/users.service.js';
import { type CreateRoomRequestDto, type RoomInboxDto, type RoomRequestDto } from './dto/room-request.dto.js';
import {
  ACTIVE,
  type HeldRequest,
  isIn,
  notInStatus,
  overRefusal,
  refusedFor,
  refusedWith,
  requestNotFound,
  type Settling,
  settleOwn,
  spaceOf,
  startsAtOf,
  toRoomRequestDto,
} from './room-request-parts.js';
import { ROOM_CATALOGUE, RoomRequestSync } from './room-request-sync.service.js';
import { buildingLabelOf } from '../assistant/gathering/place-naming.js';

// The room requests of the app (README.md: Group study room requests), never the Assistant's tools. A request is made
// from a book card's key, checked again as the Assistant's tool checks it, and asks the requester's Friends through a
// booking party made for it, or the other Holders of a Quest the requester holds.

const BOOKING_OFF = '관정도서관 예약은 공식 사이트나 앱에서 해 주세요.';

const STRANGER = '친구가 아닌 사람이 있어요';

interface Slot {
  date: string;
  start: string;
  minutes: number;
}

@Injectable()
export class RoomRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sync: RoomRequestSync,
    private readonly quests: QuestsService,
    private readonly invitations: InvitationsService,
    private readonly friends: FriendsService,
    private readonly users: UsersService,
    private readonly signals: SignalsService,
    private readonly settings: ConfigService<Settings, true>,
    @Inject(ROOM_CATALOGUE) private readonly catalogue: Catalogue,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async create(userId: string, body: CreateRoomRequestDto): Promise<RoomRequestDto> {
    if (!this.settings.get('LIBRARY_BOOKING_ENABLED', { infer: true })) {
      throw refusedFor('key', BOOKING_OFF);
    }
    const asked = bookKeyOf(body.key);
    if (asked === null) {
      throw refusedFor('key', '방 예약 카드가 아니에요');
    }
    const space = await this.roomSpace(userId, asked.spaceId);
    const companionIds = [
      ...new Set('questId' in body ? await this.holdersBesides(userId, body.questId) : body.friendIds),
    ];
    if ('friendIds' in body) {
      await this.refuseStrangers(userId, companionIds);
    }
    const people = 1 + companionIds.length;
    const now = this.clock.now();
    const waits = asked.waitsForWindow === true;
    const checked = checkBooking(this.catalogue, space, { ...asked, useDesc: body.useDesc, people }, now, waits);
    if ('refusals' in checked) {
      throw refusedWith(checked.refusals);
    }
    const { date, start, minutes, useDesc } = checked.booking;
    const slot = { date, start, minutes };
    const made = await this.prisma.$transaction(async (tx) => {
      const questId =
        'questId' in body
          ? await this.sameHolders(userId, body.questId, companionIds, tx)
          : await this.makeBookingParty(userId, space, slot, companionIds, tx);
      return tx.roomRequest.create({
        data: {
          ...slot,
          questId,
          madeForBooking: 'friendIds' in body,
          requesterId: userId,
          spaceId: space.id,
          startsAt: startsAtOf(date, start),
          useDesc,
          studyInput: body.input,
          // By the Quests' clock, from which the answers' deadline is counted.
          createdAt: now,
          consents: { create: companionIds.map((companion) => ({ userId: companion, askedAt: now })) },
        },
      });
    });
    this.signals.send(companionIds, 'quests-changed');
    this.signals.send([userId, ...companionIds], 'room-requests-changed');
    this.tellWhenWindowOpens(space, made, now);
    return this.read(userId, made.id);
  }

  async read(userId: string, requestId: string): Promise<RoomRequestDto> {
    await this.sync.expireDue(this.clock.now());
    const request = await this.prisma.roomRequest.findUnique({
      where: { id: requestId },
      include: { consents: true, notices: { where: { userId }, select: { id: true } } },
    });
    const concerned =
      request !== null &&
      (request.requesterId === userId ||
        request.consents.some((consent) => consent.userId === userId) ||
        request.notices.length > 0);
    if (request === null || !concerned) {
      return requestNotFound();
    }
    return toRoomRequestDto(this.prisma, this.catalogue, request);
  }

  // The requests that ask the User, and the User's notices, for the main screen.
  async inbox(userId: string): Promise<RoomInboxDto> {
    await this.sync.expireDue(this.clock.now());
    const consents = await this.prisma.roomConsent.findMany({
      where: { userId, OR: [{ consented: null }, { consented: true }], request: { status: { in: ACTIVE } } },
      include: { request: { include: { requester: { select: { id: true, name: true } } } } },
      orderBy: { request: { createdAt: 'asc' } },
    });
    const notices = await this.prisma.roomNotice.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return {
      asks: consents.map(({ request, consented }) => ({
        requestId: request.id,
        requester: { userId: request.requester.id, name: request.requester.name },
        space: spaceOf(this.catalogue, request.spaceId),
        date: request.date,
        start: request.start,
        minutes: request.minutes,
        consented,
        recheck: request.failedUserId === userId,
      })),
      notices: notices.map(({ id, requestId, text }) => ({ id, requestId, text })),
    };
  }

  // One more Friend into a gathering request made for booking: asked for consent and invited into the booking party,
  // whose capacity grows when the people no longer fit. A Friend who went out before is asked again.
  async askOneMore(userId: string, requestId: string, friendId: string): Promise<RoomRequestDto> {
    await this.sync.expireDue(this.clock.now());
    const invitation = await settleOwn(this.sync, userId, requestId, (settling, held) =>
      this.addCompanion(settling, held, friendId),
    );
    this.invitations.announce(invitation);
    return this.read(userId, requestId);
  }

  // The notice is shown once.
  async seen(userId: string, noticeId: string): Promise<void> {
    await this.prisma.roomNotice.deleteMany({ where: { id: noticeId, userId } });
  }

  // The requester of a request made before the booking window holds its date is told when the window opens.
  private tellWhenWindowOpens(space: LibrarySpace, request: RoomRequest, now: Date): void {
    const { requesterId, questId, date, start, minutes } = request;
    if (date > lastBookableDate(space, now)) {
      const told = { kind: 'room-window', questId, date, start, minutes } as const;
      this.sync.tellNow(requesterId, told, windowOpening(space, date));
    }
  }

  // A room sector this User may book.
  private async roomSpace(userId: string, spaceId: string): Promise<LibrarySpace> {
    const space = this.catalogue.byId.get(spaceId);
    const { affiliation } = await this.users.findById(userId);
    if (space === undefined || statusOf(space, affiliation) !== 'implemented' || space.unit !== 'room') {
      throw refusedFor('key', '함께 예약할 수 있는 방이 아니에요');
    }
    return space;
  }

  private async holdersBesides(userId: string, questId: string): Promise<string[]> {
    const quest = await this.quests.read(userId, questId);
    const others = quest.holders.map(({ id }) => id).filter((id) => id !== userId);
    if (others.length === 0) {
      throw refusedFor('questId', '파티에 다른 구성원이 없어요');
    }
    return others;
  }

  private async refuseStrangers(userId: string, friendIds: readonly string[]): Promise<void> {
    const friends = new Set((await this.friends.listFriends(userId)).map(({ id }) => id));
    if (friendIds.some((friendId) => !friends.has(friendId))) {
      throw refusedFor('friendIds', STRANGER);
    }
  }

  private async addCompanion(settling: Settling, held: HeldRequest, friendId: string): Promise<CreatedInvitation> {
    if (held.status !== RoomRequestStatus.gathering) {
      return notInStatus(held.status);
    }
    if (!held.madeForBooking) {
      throw conflict('ROOM_REQUEST_OF_QUEST', 'Invite the Friend into the Quest: a Holder who joins is asked.');
    }
    const { tx } = settling;
    if (!(await this.friends.areFriends(held.requesterId, friendId, tx))) {
      throw refusedFor('friendId', STRANGER);
    }
    if (held.consents.some((consent) => consent.userId === friendId && isIn(consent))) {
      throw refusedFor('friendId', '이미 함께 가자고 한 친구예요');
    }
    const people = 2 + held.consents.filter(isIn).length;
    const refusal = overRefusal(this.catalogue, this.catalogue.byId.get(held.spaceId), people);
    if (refusal !== null) {
      throw refusedWith([refusal]);
    }
    // Asked now: their answer's deadline is counted from it, so a Friend asked late is not out at once.
    const asked = { consented: null, answeredAt: null, askedAt: this.clock.now() };
    await tx.roomConsent.upsert({
      where: { requestId_userId: { requestId: held.id, userId: friendId } },
      create: { requestId: held.id, userId: friendId, askedAt: asked.askedAt },
      update: asked,
    });
    await tx.quest.updateMany({ where: { id: held.questId, capacity: { lt: people } }, data: { capacity: people } });
    const invitation = await this.invitations.create(held.requesterId, held.questId, friendId, tx);
    this.sync.tell(settling, {
      ...held,
      consents: [...held.consents, { requestId: held.id, userId: friendId, ...asked }],
    });
    return invitation;
  }

  // The existing Quest, once locked, still held by the requester and the companions counted.
  private async sameHolders(
    userId: string,
    questId: string,
    companionIds: readonly string[],
    tx: Prisma.TransactionClient,
  ): Promise<string> {
    await this.quests.lock(questId, tx);
    const holders = await this.quests.holderIds(questId, tx);
    const others = holders.filter((holder) => holder !== userId);
    if (!holders.includes(userId) || others.length !== companionIds.length) {
      throw refusedFor('questId', '파티 구성원이 바뀌었어요. 다시 해 주세요');
    }
    return questId;
  }

  // The Closed Quest "관정 {space} 예약" the requester leads, with one Sub Quest at 관정관 for the booking's time, and
  // an invitation for each Friend.
  private async makeBookingParty(
    userId: string,
    space: LibrarySpace,
    { date, start, minutes }: Slot,
    friendIds: readonly string[],
    tx: Prisma.TransactionClient,
  ): Promise<string> {
    const title = `관정 ${space.name} 예약`;
    const place = await tx.place.findFirst({ where: { number: KWANJEONG_PLACE_NUMBER }, select: { id: true } });
    const questId = await this.quests.createWithSubQuest(
      {
        title,
        startsAt: startsAtOf(date, start),
        endsAt: startsAtOf(date, clockOfMinutes(minutesOfClock(start) + minutes)),
        placeId: place?.id ?? null,
        latitude: null,
        longitude: null,
        placeLabel: place === null ? buildingLabelOf({ number: KWANJEONG_PLACE_NUMBER, name: '관정관' }) : null,
      },
      [userId],
      tx,
      { title, capacity: 1 + friendIds.length, joinPolicy: JoinPolicy.closed },
    );
    await tx.questInvitation.createMany({ data: friendIds.map((friendId) => ({ questId, userId: friendId })) });
    return questId;
  }
}
