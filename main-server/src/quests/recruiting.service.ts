/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-02  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-05  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service.js';
import { type Hit, type SearchCounts } from '../common/search-sql.js';
import { SignalsService } from '../common/signals.service.js';
import { HolderJoin, JoinPolicy, Prisma, Quest, QuestBoard } from '../generated/prisma/client.js';
import { RoomRequestSync } from '../library/room-request-sync.service.js';
import { joinCounts } from '../usage/party-counts.js';
import { type JoinHow } from '../usage/usage-events.js';
import { UsageService } from '../usage/usage.service.js';
import { UsersService } from '../users/users.service.js';
import { ClassQuestsService } from './class-quests.service.js';
import { CLOCK, type Clock } from './clock.js';
import {
  QUEST_INCLUDE,
  QuestDto,
  RecruitingQuestDto,
  type StoredQuest,
  type SubQuestContent,
  subQuestContentsOf,
  toRecruitingQuestDto,
} from './dto/quest.dto.js';
import { QuestsService } from './quests.service.js';
import { type RecruitingSearch, recruitingSearchCounts, recruitingSearchHits } from './recruiting-search.js';
import { alreadyHolder, conflict, notRecruiting, questFull, removedAsk, sharedQuestHeld } from './refusals.js';
import { wasRemoved } from './removals.js';

// A Quest of the list that the reader can still enter, with all its Sub Quests.
export interface EnterableQuest {
  id: string;
  title: string;
  subQuests: SubQuestContent[];
}

// The list of recruiting Quests and every way into a Quest (README.md: Quests).
@Injectable()
export class RecruitingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly quests: QuestsService,
    private readonly signals: SignalsService,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly classQuests: ClassQuestsService,
    private readonly roomRequests: RoomRequestSync,
    private readonly usage: UsageService,
  ) {}

  // The Open and Approval Quests the reader does not hold that have a Sub Quest ahead, the newest first.
  list(
    readerId: string,
    globalEventId: string | undefined,
    board: QuestBoard | undefined,
  ): Promise<RecruitingQuestDto[]> {
    return this.listWhere(readerId, { globalEventId, board });
  }

  // The Quests among `ids` that the list gives the reader, as it gives them, in the order of `ids`.
  async listedAmong(readerId: string, ids: readonly string[]): Promise<RecruitingQuestDto[]> {
    const listed = await this.listWhere(readerId, { id: { in: [...ids] } });
    return ids.flatMap((id) => listed.find((quest) => quest.id === id) ?? []);
  }

  // The Quests of the search, as the list gives them, in the search's order, each with why it was found. The list's rule
  // (`onBoard`) leaves Quests out before the search is cut, so that none it leaves out takes a candidate's place.
  async search(
    readerId: string,
    { take, ...search }: RecruitingSearch,
  ): Promise<(Omit<Hit, 'id'> & { quest: RecruitingQuestDto })[]> {
    return (await this.listedHits(readerId, search, this.clock.now())).slice(0, take);
  }

  // How many Quests the search finds before it is cut, by Board, day and word, of those the list gives.
  async searchCounts(readerId: string, search: Omit<RecruitingSearch, 'take'>): Promise<SearchCounts> {
    const now = this.clock.now();
    const listed = await this.listedHits(readerId, search, now);
    return recruitingSearchCounts(
      this.prisma,
      readerId,
      search,
      now,
      listed.map(({ quest }) => quest.id),
    );
  }

  private async listedHits(
    readerId: string,
    search: Omit<RecruitingSearch, 'take'>,
    now: Date,
  ): Promise<(Omit<Hit, 'id'> & { quest: RecruitingQuestDto })[]> {
    const hits = await recruitingSearchHits(this.prisma, readerId, search, now);
    const listed = await this.listedAmong(
      readerId,
      hits.map(({ id }) => id),
    );
    return hits.flatMap(({ id, matched, window }) => {
      const quest = listed.find((each) => each.id === id);
      return quest === undefined ? [] : [{ quest, matched, window }];
    });
  }

  // The Quests the list gives the reader, of that Board, that they have not asked for and entering would not refuse.
  async enterable(readerId: string, board: QuestBoard | undefined): Promise<EnterableQuest[]> {
    const quests = await this.storedListWhere(readerId, { board });
    const asked = await this.prisma.questJoinRequest.findMany({
      where: { userId: readerId },
      select: { questId: true },
    });
    const askedIds = new Set(asked.map(({ questId }) => questId));
    const removals = await this.prisma.questRemoval.findMany({
      where: { userId: readerId },
      select: { questId: true },
    });
    const removedIds = new Set(removals.map(({ questId }) => questId));
    const sharedEvents = await this.sharedQuestEvents(readerId);
    const now = this.clock.now();
    return quests
      .filter(
        (quest) =>
          toRecruitingQuestDto(quest, now) !== null &&
          quest.holders.length < quest.capacity &&
          !askedIds.has(quest.id) &&
          !(quest.joinPolicy === JoinPolicy.open && removedIds.has(quest.id)) &&
          (quest.globalEventId === null || !sharedEvents.has(quest.globalEventId)),
      )
      .map((quest) => ({ id: quest.id, title: quest.title, subQuests: subQuestContentsOf(quest) }));
  }

  private async sharedQuestEvents(userId: string): Promise<Set<string>> {
    const holders = await this.prisma.questHolder.findMany({
      where: { userId, globalEventId: { not: null } },
      // Two Holders are enough to tell a Shared Quest.
      select: { globalEventId: true, quest: { select: { holders: { select: { id: true }, take: 2 } } } },
    });
    return new Set(
      holders.flatMap(({ globalEventId, quest }) =>
        quest.holders.length > 1 && globalEventId !== null ? [globalEventId] : [],
      ),
    );
  }

  private async listWhere(readerId: string, where: Prisma.QuestWhereInput): Promise<RecruitingQuestDto[]> {
    const quests = await this.storedListWhere(readerId, where);
    const now = this.clock.now();
    return quests.flatMap((quest) => toRecruitingQuestDto(quest, now) ?? []);
  }

  private storedListWhere(readerId: string, where: Prisma.QuestWhereInput): Promise<StoredQuest[]> {
    return this.prisma.quest.findMany({
      where: {
        ...where,
        joinPolicy: { in: [JoinPolicy.open, JoinPolicy.approval] },
        holders: { none: { userId: readerId } },
      },
      include: QUEST_INCLUDE,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
  }

  // Joining an Open Quest, which makes the User a Holder at once, unless the Leader removed the User from it.
  async join(userId: string, questId: string): Promise<QuestDto> {
    const holderIds = await this.prisma.$transaction((tx) =>
      this.enter(questId, userId, HolderJoin.directly, tx, async ({ joinPolicy }) => {
        if (joinPolicy === JoinPolicy.closed) {
          throw notRecruiting();
        }
        if (joinPolicy === JoinPolicy.approval) {
          throw conflict('QUEST_NOT_OPEN', 'The Leader accepts each User who asks to join this Quest.');
        }
        if (await wasRemoved(tx, questId, userId)) {
          throw removedAsk();
        }
      }),
    );
    this.signals.send(holderIds, 'quests-changed');
    this.joined(userId, questId, 'joined_directly');
    await this.roomRequests.questChanged(questId);
    return this.quests.read(userId, questId);
  }

  // Makes the User a Holder of the Quest within its capacity and under the one-Quest rule for its Global Event: a Quest
  // the User held alone for the event is deleted, and a Shared Quest held for it refuses. Ends the User's request to
  // join the Quest, invitation into it, decline of one, and removal from it. Every way into a Quest ends here; `admits`
  // refuses whom that way does not take, once the Quest is locked. Locks the User and then the Quests in the order of
  // their ids, so lock no Quest before. Answers the Holders to tell, the User included.
  async enter(
    questId: string,
    userId: string,
    joinedBy: HolderJoin,
    tx: Prisma.TransactionClient,
    admits?: (quest: Quest) => void | Promise<void>,
  ): Promise<string[]> {
    await this.users.lock(userId, tx);
    const globalEventId = (await tx.quest.findUnique({ where: { id: questId } }))?.globalEventId ?? null;
    const held = globalEventId === null ? null : await this.quests.heldFor(userId, globalEventId, tx);
    // In one order for every entry, so that two entries never wait for each other.
    const [first = questId, second = questId] = [questId, held ?? questId].toSorted();
    await this.quests.lock(first, tx);
    await this.quests.lock(second, tx);
    const quest = await tx.quest.findUnique({ where: { id: questId }, include: { holders: true } });
    if (quest === null) {
      await this.classQuests.refuse(userId, questId, tx);
      throw notRecruiting();
    }
    if (quest.holders.some((holder) => holder.userId === userId)) {
      throw alreadyHolder();
    }
    await admits?.(quest);
    if ((await this.quests.withSubQuestsAhead([questId], tx)).length === 0) {
      throw conflict('QUEST_ENDED', 'This Quest has no Sub Quest ahead.');
    }
    if (quest.holders.length >= quest.capacity) {
      throw questFull();
    }
    if (globalEventId !== null && !(await this.quests.freeForSharedQuest(userId, globalEventId, tx))) {
      throw sharedQuestHeld();
    }
    await tx.questHolder.create({ data: { questId, userId, globalEventId, joinedBy } });
    await tx.questJoinRequest.deleteMany({ where: { questId, userId } });
    await tx.questInvitation.deleteMany({ where: { questId, userId } });
    await tx.questDecline.deleteMany({ where: { questId, userId } });
    await tx.questRemoval.deleteMany({ where: { questId, userId } });
    return [...quest.holders.map((holder) => holder.userId), userId];
  }

  // The usage event of a User stored as a Holder, once committed: the other Holders who were and were not the User's
  // Friends, read after the commit (P08 ticket 18).
  joined(userId: string, questId: string, how: JoinHow): void {
    this.usage.sentReading(userId, 'party_join_completed', async () => ({
      how,
      ...(await joinCounts(this.prisma, questId, userId)),
    }));
  }
}
