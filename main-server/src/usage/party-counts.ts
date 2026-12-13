/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { JoinPolicy, type Prisma } from '../generated/prisma/client.js';
import { type UsageEvents, visibilityOf } from './usage-events.js';

// The counts the usage events carry about a 파티's members (P08 ticket 18): only how many were Friends, never who.

type Db = Prisma.TransactionClient;

// The User's Friends among these Users: accepted friendships only.
export async function friendsAmong(db: Db, userId: string, otherIds: readonly string[]): Promise<Set<string>> {
  if (otherIds.length === 0) {
    return new Set();
  }
  const rows = await db.friendship.findMany({
    where: {
      acceptedAt: { not: null },
      OR: [
        { userAId: userId, userBId: { in: [...otherIds] } },
        { userBId: userId, userAId: { in: [...otherIds] } },
      ],
    },
    select: { userAId: true, userBId: true },
  });
  return new Set(rows.map(({ userAId, userBId }) => (userAId === userId ? userBId : userAId)));
}

// Whether at least one of these Users is not the User's Friend.
export async function anyNotFriend(db: Db, userId: string, otherIds: readonly string[]): Promise<boolean> {
  return (await friendsAmong(db, userId, otherIds)).size < otherIds.length;
}

// How many pairs of these Users are not Friends.
export async function pairsNotFriends(db: Db, userIds: readonly string[]): Promise<number> {
  if (userIds.length < 2) {
    return 0;
  }
  const friendPairs = await db.friendship.count({
    where: { acceptedAt: { not: null }, userAId: { in: [...userIds] }, userBId: { in: [...userIds] } },
  });
  return (userIds.length * (userIds.length - 1)) / 2 - friendPairs;
}

// The counts of a join, of the Quest's Holders other than the joiner, read as they are now. A Quest gone meanwhile
// counts nobody.
export async function joinCounts(
  db: Db,
  questId: string,
  userId: string,
): Promise<Omit<UsageEvents['party_join_completed'], 'how'>> {
  const quest = await db.quest.findUnique({
    where: { id: questId },
    select: { leaderId: true, holders: { select: { userId: true } } },
  });
  const others = (quest?.holders ?? []).map((holder) => holder.userId).filter((id) => id !== userId);
  const friends = await friendsAmong(db, userId, others);
  return {
    friends_in_party: friends.size,
    strangers_in_party: others.length - friends.size,
    leader_was_friend: quest !== null && friends.has(quest.leaderId),
  };
}

// What a saved 한마디 carries: the Quest's visibility and whether any other Holder is not the writer's Friend, read as
// they are now. A Quest gone meanwhile counts nobody.
export async function holderNoteCounts(
  db: Db,
  questId: string,
  userId: string,
): Promise<UsageEvents['holder_note_saved']> {
  const quest = await db.quest.findUnique({
    where: { id: questId },
    select: { joinPolicy: true, holders: { select: { userId: true } } },
  });
  const others = (quest?.holders ?? []).map((holder) => holder.userId).filter((id) => id !== userId);
  return {
    visibility: visibilityOf(quest?.joinPolicy ?? JoinPolicy.closed),
    strangers_in_party: await anyNotFriend(db, userId, others),
  };
}

// Whether the User is a Friend of the Quest's Leader.
export async function leaderIsFriend(db: Db, questId: string, userId: string): Promise<boolean> {
  const quest = await db.quest.findUnique({ where: { id: questId }, select: { leaderId: true } });
  return quest !== null && (await friendsAmong(db, userId, [quest.leaderId])).size > 0;
}

// Whether the two Users hold one Quest.
export async function holdOneQuest(db: Db, userId: string, otherId: string): Promise<boolean> {
  const count = await db.quest.count({
    where: { AND: [{ holders: { some: { userId } } }, { holders: { some: { userId: otherId } } }] },
  });
  return count > 0;
}
