/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-04  Opus 5.5   prompted by fyoon46
 * 2026-10-04  Fable 5.1  prompted by fyoon46
 * 2026-10-05  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { BadRequestException, ConflictException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service.js';
import { SignalsService } from '../common/signals.service.js';
import { FriendLevel, Prisma, User } from '../generated/prisma/client.js';
import { levelSeen } from '../location-sharing/friend-level.js';
import { VisibilityService } from '../location-sharing/visibility.service.js';
import { RoomRequestSync } from '../library/room-request-sync.service.js';
import { UsersService } from '../users/users.service.js';
import { checkFellowHolders } from './fellow-holders.js';
import { FriendsMadeNotices } from './friends-made-notices.js';
import {
  endOf,
  FriendDto,
  FriendRequestsDto,
  type SendFriendRequestDto,
  SentFriendRequestDto,
  toFriendDto,
} from './dto/friends.dto.js';

interface Pair {
  userAId: string;
  userBId: string;
}

function pairOf(userId: string, otherUserId: string): Pair {
  return userId < otherUserId ? { userAId: userId, userBId: otherUserId } : { userAId: otherUserId, userBId: userId };
}

const USER_SUMMARY = { select: { id: true, name: true, department: true } } as const;

const AS_FRIEND = { select: { ...USER_SUMMARY.select, friendId: true, masterSwitchOn: true } } as const;

function otherOf<T>(row: { userAId: string; userA: T; userB: T }, userId: string): T {
  return row.userAId === userId ? row.userB : row.userA;
}

export function ofUser(userId: string): Prisma.FriendshipWhereInput {
  return { OR: [{ userAId: userId }, { userBId: userId }] };
}

function receivedBy(userId: string, requestId: string): Prisma.FriendshipWhereInput {
  return { id: requestId, senderId: { not: userId }, ...ofUser(userId) };
}

async function removeWaiting(tx: Prisma.TransactionClient, requestId: string): Promise<number> {
  const { count } = await tx.friendship.deleteMany({ where: { id: requestId, acceptedAt: null } });
  return count;
}

const friendIdNotFound = (): NotFoundException =>
  new NotFoundException({
    statusCode: HttpStatus.NOT_FOUND,
    error: 'Not Found',
    code: 'FRIEND_ID_NOT_FOUND',
    message: 'Nobody holds this Friend ID.',
  });

const friendRequestNotFound = (): NotFoundException =>
  new NotFoundException({
    statusCode: HttpStatus.NOT_FOUND,
    error: 'Not Found',
    code: 'FRIEND_REQUEST_NOT_FOUND',
    message: 'No such Friend Request waits for this answer from this User.',
  });

const alreadyFriends = (): ConflictException =>
  new ConflictException({
    statusCode: HttpStatus.CONFLICT,
    error: 'Conflict',
    code: 'ALREADY_FRIENDS',
    message: 'This User is already your Friend.',
  });

export const friendNotFound = (): NotFoundException =>
  new NotFoundException({
    statusCode: HttpStatus.NOT_FOUND,
    error: 'Not Found',
    code: 'FRIEND_NOT_FOUND',
    message: 'This User is not your Friend.',
  });

@Injectable()
export class FriendsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly signals: SignalsService,
    private readonly visibility: VisibilityService,
    private readonly roomRequests: RoomRequestSync,
    private readonly made: FriendsMadeNotices,
  ) {}

  async ownerOf(friendId: string): Promise<User> {
    const owner = await this.prisma.user.findUnique({ where: { friendId } });
    if (owner === null) {
      throw friendIdNotFound();
    }
    return owner;
  }

  // To the owner of a Friend ID, or by user id to a User who holds a Quest with the sender (fellow-holders.ts).
  async sendRequest(senderId: string, to: SendFriendRequestDto): Promise<SentFriendRequestDto> {
    const [receiverId, own] =
      'friendId' in to
        ? [(await this.ownerOf(to.friendId)).id, { code: 'OWN_FRIEND_ID', message: 'This is your own Friend ID.' }]
        : [to.userId, { code: 'OWN_USER_ID', message: 'This is your own user id.' }];
    if (receiverId === senderId) {
      throw new BadRequestException({ statusCode: HttpStatus.BAD_REQUEST, error: 'Bad Request', ...own });
    }
    const pair = pairOf(senderId, receiverId);
    const sent = await this.changeBetween(pair, async (tx): Promise<SentFriendRequestDto> => {
      if ('userId' in to) {
        await checkFellowHolders(tx, senderId, receiverId);
      }
      const existing = await tx.friendship.findUnique({ where: { userAId_userBId: pair } });
      if (existing === null) {
        await tx.friendship.create({ data: { ...pair, senderId } });
        return { status: 'waiting' };
      }
      if (existing.acceptedAt !== null) {
        throw alreadyFriends();
      }
      if (existing.senderId === senderId) {
        throw new ConflictException({
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          code: 'FRIEND_REQUEST_ALREADY_SENT',
          message: 'Your Friend Request to this User is waiting.',
        });
      }
      // The other User's request waits, so the two have asked each other.
      await tx.friendship.update({ where: { id: existing.id }, data: { acceptedAt: new Date() } });
      return { status: 'friends' };
    });
    if (sent.status === 'friends') {
      await this.made.made(senderId, receiverId, 'requests_crossed');
    }
    return sent;
  }

  // Makes two Users Friends at once, as accepting an Invite Link does: a Friend Request waiting between them becomes
  // the friendship. `alongside` runs in the same transaction once both are locked, so that what it changes is stored
  // only with the friendship, and a refusal it throws stores neither. It sends no usage event: the Invite Link's
  // accept does, and the admin site's befriending is not counted.
  async befriend(
    senderId: string,
    receiverId: string,
    alongside: (tx: Prisma.TransactionClient) => Promise<void>,
  ): Promise<void> {
    const pair = pairOf(senderId, receiverId);
    await this.changeBetween(pair, async (tx) => {
      const existing = await tx.friendship.findUnique({ where: { userAId_userBId: pair } });
      if (existing !== null && existing.acceptedAt !== null) {
        throw alreadyFriends();
      }
      await alongside(tx);
      const acceptedAt = new Date();
      if (existing === null) {
        await tx.friendship.create({ data: { ...pair, senderId, acceptedAt } });
      } else {
        await tx.friendship.update({ where: { id: existing.id }, data: { acceptedAt } });
      }
    });
  }

  async listRequests(userId: string): Promise<FriendRequestsDto> {
    const waiting = await this.prisma.friendship.findMany({
      where: { acceptedAt: null, ...ofUser(userId) },
      include: { userA: USER_SUMMARY, userB: USER_SUMMARY },
      orderBy: { sentAt: 'desc' },
    });
    const lists: FriendRequestsDto = { received: [], sent: [] };
    for (const row of waiting) {
      const other = otherOf(row, userId);
      const sentAt = row.sentAt.toISOString();
      if (row.senderId === userId) {
        lists.sent.push({ id: row.id, receiver: other, sentAt });
      } else {
        lists.received.push({ id: row.id, sender: other, sentAt });
      }
    }
    return lists;
  }

  async accept(userId: string, requestId: string): Promise<void> {
    const pair = await this.answer(receivedBy(userId, requestId), async (tx) => {
      const { count } = await tx.friendship.updateMany({
        where: { id: requestId, acceptedAt: null },
        data: { acceptedAt: new Date() },
      });
      return count;
    });
    await this.made.made(userId, pair.userAId === userId ? pair.userBId : pair.userAId, 'request_accepted');
  }

  async decline(userId: string, requestId: string): Promise<void> {
    await this.answer(receivedBy(userId, requestId), (tx) => removeWaiting(tx, requestId));
  }

  async cancel(userId: string, requestId: string): Promise<void> {
    await this.answer({ id: requestId, senderId: userId }, (tx) => removeWaiting(tx, requestId));
  }

  // A common Party leaves `seen` as it is: it shows the position only while it lasts, not by the friendship.
  async listFriends(userId: string): Promise<FriendDto[]> {
    const rows = await this.prisma.friendship.findMany({
      where: { acceptedAt: { not: null }, ...ofUser(userId) },
      include: { userA: AS_FRIEND, userB: AS_FRIEND },
    });
    const visible = await this.visibility.visibleTo(userId);
    return rows
      .flatMap((row) => {
        const { acceptedAt } = row;
        if (acceptedAt === null) {
          return [];
        }
        const friend = otherOf(row, userId);
        const seen = levelSeen({
          bothMasterSwitchesOn: row.userA.masterSwitchOn && row.userB.masterSwitchOn,
          commonParty: false,
          friendship: [row.userALevel, row.userBLevel],
        });
        return [toFriendDto(friend, endOf(row, userId), { seen, visible: visible.has(friend.id), acceptedAt })];
      })
      .toSorted((a, b) => a.name.localeCompare(b.name, 'ko') || a.id.localeCompare(b.id));
  }

  // The Quests the two hold together stay.
  async end(userId: string, friendUserId: string): Promise<void> {
    const pair = pairOf(userId, friendUserId);
    await this.visibility.announceRemovals(userId, () =>
      this.changeBetween(pair, async (tx) => {
        const { count } = await tx.friendship.deleteMany({ where: { ...pair, acceptedAt: { not: null } } });
        if (count === 0) {
          throw friendNotFound();
        }
      }),
    );
    await this.roomRequests.friendshipEnded(userId, friendUserId);
  }

  // What the User lets the Friend see of where they are, at their own end of the friendship.
  async setLevel(userId: string, friendUserId: string, level: FriendLevel): Promise<void> {
    const pair = pairOf(userId, friendUserId);
    const data = userId === pair.userAId ? { userALevel: level } : { userBLevel: level };
    const before = await this.visibility.announceRemovals(userId, async () => {
      const row = await this.prisma.friendship.findUnique({ where: { userAId_userBId: pair } });
      const { count } = await this.prisma.friendship.updateMany({
        where: { ...pair, acceptedAt: { not: null } },
        data,
      });
      if (count === 0 || row === null) {
        throw friendNotFound();
      }
      return userId === pair.userAId ? row.userALevel : row.userBLevel;
    });
    this.made.levelChanged(userId, before, level);
  }

  // For other features, such as one that lets a User act only towards a Friend.
  async areFriends(userId: string, otherUserId: string, tx: Prisma.TransactionClient = this.prisma): Promise<boolean> {
    const row = await tx.friendship.findUnique({ where: { userAId_userBId: pairOf(userId, otherUserId) } });
    return row !== null && row.acceptedAt !== null;
  }

  // The Users who are a Friend of any of these Users, some of them possibly among them.
  async friendsOfAny(userIds: readonly string[], tx: Prisma.TransactionClient = this.prisma): Promise<string[]> {
    const ids = new Set(userIds);
    const rows = await tx.friendship.findMany({
      where: { acceptedAt: { not: null }, OR: [{ userAId: { in: [...ids] } }, { userBId: { in: [...ids] } }] },
      select: { userAId: true, userBId: true },
    });
    const friendIds = new Set<string>();
    for (const { userAId, userBId } of rows) {
      if (ids.has(userAId)) {
        friendIds.add(userBId);
      }
      if (ids.has(userBId)) {
        friendIds.add(userAId);
      }
    }
    return [...friendIds];
  }

  // Answers the waiting Friend Request that `where` finds. `change` answers how many rows it changed, none when the
  // request was answered in the meantime.
  // Answers the two Users of the request, once the change is stored.
  private async answer(
    where: Prisma.FriendshipWhereInput,
    change: (tx: Prisma.TransactionClient) => Promise<number>,
  ): Promise<Pair> {
    const request = await this.prisma.friendship.findFirst({ where: { ...where, acceptedAt: null } });
    if (request === null) {
      throw friendRequestNotFound();
    }
    await this.changeBetween(request, async (tx) => {
      if ((await change(tx)) === 0) {
        throw friendRequestNotFound();
      }
    });
    return { userAId: request.userAId, userBId: request.userBId };
  }

  // Every change between two Users locks both in the order of their ids first, so that changes between the same two
  // run one after another and each sees what the one before left. Tells both apps once the change is stored.
  private async changeBetween<T>(pair: Pair, change: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    const result = await this.prisma.$transaction(async (tx) => {
      await this.users.lock(pair.userAId, tx);
      await this.users.lock(pair.userBId, tx);
      return change(tx);
    });
    this.signals.send([pair.userAId, pair.userBId], 'friends-changed');
    return result;
  }
}
