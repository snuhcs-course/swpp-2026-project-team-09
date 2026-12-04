/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../common/prisma.service.js';
import { Settings } from '../common/settings.js';
import { HolderJoin, type Prisma } from '../generated/prisma/client.js';
import { pairsNotFriends } from '../usage/party-counts.js';
import { type UsageEvents, visibilityOf } from '../usage/usage-events.js';
import { UsageService } from '../usage/usage.service.js';
import { UsersService } from '../users/users.service.js';
import { CLOCK, type Clock } from './clock.js';
import { subQuestsAheadWhere } from './dto/quest.dto.js';
import { SentClosings } from './sent-closings.js';
import { aloneByCount } from './taken-alone.js';

// How long a deletion's event waits for the deleting transaction to commit, and how often it looks.
const DELETION_WAIT_MS = 10_000;
const DELETION_LOOK_MS = 100;

const CLOSING_SELECT = {
  leaderId: true,
  globalEventId: true,
  joinPolicy: true,
  takenAlone: true,
  _count: { select: { holders: true, invitations: true } },
  seatStay: true,
  closedSentAt: true,
  holders: { select: { userId: true, joinedBy: true }, orderBy: [{ joinedAt: 'asc' }, { userId: 'asc' }] },
} satisfies Prisma.QuestSelect;

type ClosingQuest = Prisma.QuestGetPayload<{ select: typeof CLOSING_SELECT }>;

// A 파티 about to be told closed: who may hear it, the Leader first, then the others in the order they entered.
interface Closing {
  told: string[];
  properties: UsageEvents['party_closed'];
}

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

// The usage event party_closed (P08 ticket 18): once per 파티, to the Leader if they chose usage data, else to the
// earliest such Holder, at the first of its time ending (a check each minute, which claims the Quest with one update
// so that one pod sends it) and its deletion (read in the deleting transaction before the rows go, sent once the
// deletion is committed). A Quest taken alone, a seat's stay and a booking party are no 파티 and send none; a Class
// Quest is never stored.
@Injectable()
export class PartyClosings {
  private readonly logger = new Logger(PartyClosings.name);
  private checking = false;
  private readonly sentDeleted = new SentClosings();

  constructor(
    private readonly prisma: PrismaService,
    private readonly usage: UsageService,
    private readonly users: UsersService,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly settings: ConfigService<Settings, true>,
  ) {}

  // Call in the transaction that deletes the Quest, before its Holders' rows go. The event is sent once the deletion
  // is seen committed; a transaction that rolls back sends nothing.
  async deleting(questId: string, tx: Prisma.TransactionClient): Promise<void> {
    const quest = await tx.quest.findUnique({ where: { id: questId }, select: CLOSING_SELECT });
    const closing = quest === null ? null : await this.closingOf(questId, quest, 'deleted', tx);
    if (closing !== null) {
      void this.sendOnceDeleted(questId, closing);
    }
  }

  // The minute's check, unless PARTY_CLOSED_CHECK is off (the tests, which call `check` themselves).
  @Cron('20 * * * * *', { name: 'party-closed-check' })
  async scheduled(): Promise<void> {
    if (this.settings.get('PARTY_CLOSED_CHECK', { infer: true })) {
      await this.check();
    }
  }

  // The 파티 whose last step's end has passed, each claimed by this pod alone. A check that starts while the previous
  // one still runs is skipped.
  async check(): Promise<void> {
    if (this.checking) {
      return;
    }
    this.checking = true;
    try {
      const ended = await this.prisma.quest.findMany({
        where: {
          closedSentAt: null,
          takenAlone: false,
          seatStay: false,
          subQuests: { some: {} },
          NOT: subQuestsAheadWhere(this.clock.now()),
        },
        select: { id: true },
      });
      for (const { id } of ended) {
        // oxlint-disable-next-line no-await-in-loop -- one claim at a time keeps the check light
        await this.timeOver(id);
      }
    } catch (error) {
      this.logger.warn(`The check of 파티 that ended failed: ${String(error)}`);
    } finally {
      this.checking = false;
    }
  }

  private async timeOver(questId: string): Promise<void> {
    const now = this.clock.now();
    const claimed = await this.prisma.quest.updateMany({
      where: { id: questId, closedSentAt: null },
      data: { closedSentAt: now },
    });
    if (claimed.count === 0) {
      return;
    }
    // Told closed by its time on this pod: a deletion that read it before this claim and rolled back, still looking
    // for it to go, sends no second party_closed when another path deletes it (review, 2026-12-04).
    this.sentDeleted.claim(questId, Date.now());
    const quest = await this.prisma.quest.findUnique({ where: { id: questId }, select: CLOSING_SELECT });
    if (quest === null) {
      return;
    }
    // Claimed just now: read as not yet sent.
    const closing = await this.closingOf(questId, { ...quest, closedSentAt: null }, 'time_over', this.prisma);
    if (closing !== null) {
      await this.send(closing);
    }
  }

  private async closingOf(
    questId: string,
    quest: ClosingQuest,
    ended: UsageEvents['party_closed']['ended'],
    db: Prisma.TransactionClient,
  ): Promise<Closing | null> {
    // Taken alone by the rule of what the Quest is now (a Plan whose invitations were all declined is, whatever its
    // stored `takenAlone`), so a Closed 파티 with no Global Event and no waiting invitation, left with its last Holder,
    // sends none either: no meeting happened there.
    if (quest.closedSentAt !== null || aloneByCount(quest) || quest.seatStay) {
      return null;
    }
    if ((await db.roomRequest.count({ where: { questId, madeForBooking: true } })) > 0) {
      return null;
    }
    const holderIds = quest.holders.map(({ userId }) => userId);
    const joinedBy = (way: HolderJoin): number => quest.holders.filter((holder) => holder.joinedBy === way).length;
    // A Holder added by a pod older than `joinedBy` (during the rollout) has none: the counts would be wrong, so the
    // event leaves them out rather than report 0.
    const ways = quest.holders.some((holder) => holder.joinedBy === null)
      ? {}
      : {
          joined_directly: joinedBy(HolderJoin.directly),
          joined_by_request: joinedBy(HolderJoin.request),
          joined_by_invitation: joinedBy(HolderJoin.invitation),
        };
    return {
      told: [quest.leaderId, ...holderIds.filter((id) => id !== quest.leaderId)],
      properties: {
        members: holderIds.length,
        pairs_not_friends: await pairsNotFriends(db, holderIds),
        visibility: visibilityOf(quest.joinPolicy),
        ...ways,
        ended,
      },
    };
  }

  private async sendOnceDeleted(questId: string, closing: Closing): Promise<void> {
    try {
      for (let waited = 0; waited < DELETION_WAIT_MS; waited += DELETION_LOOK_MS) {
        // oxlint-disable-next-line no-await-in-loop -- waits for the deleting transaction, one look at a time
        await delay(DELETION_LOOK_MS);
        // oxlint-disable-next-line no-await-in-loop -- as above
        if ((await this.prisma.quest.count({ where: { id: questId } })) === 0) {
          if (this.sentDeleted.claim(questId, Date.now())) {
            // oxlint-disable-next-line no-await-in-loop -- sent once, then the loop ends
            await this.send(closing);
          }
          return;
        }
      }
    } catch (error) {
      this.logger.warn(`party_closed of a deleted 파티 was dropped: ${String(error)}`);
    }
  }

  // To the first of the Holders whose account chose usage data; none if nobody did.
  private async send({ told, properties }: Closing): Promise<void> {
    for (const userId of told) {
      // oxlint-disable-next-line no-await-in-loop -- the first who chose usage data is the one
      if (await this.users.usageMayBeSent(userId)) {
        this.usage.sent(userId, 'party_closed', properties);
        return;
      }
    }
  }
}
