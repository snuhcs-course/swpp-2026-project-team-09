/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Inject, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service.js';
import { GlobalEventState, JoinPolicy } from '../generated/prisma/client.js';
import { notEnded } from '../global-events/global-events.service.js';
import { CLOCK, type Clock } from '../quests/clock.js';
import { subQuestsAheadWhere } from '../quests/dto/quest.dto.js';
import { LIST_NAMES } from './list.js';
import { TopicsReader } from './topics-reader.js';
import { TOPICS_TRIES } from './topics-step.service.js';

// The most rows of each kind one step reads again.
const PER_STEP = 10;

// Reads again what holds a topic outside the fixed list, from before the list: the watched interests, the published
// events that have not ended and the recruiting Quests. Nobody is told, since these posts were read before. A failed
// read is left for the next step. Runs only while TOPICS_RELIST is on.
@Injectable()
export class TopicsRelist {
  private readonly logger = new Logger(TopicsRelist.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly reader: TopicsReader,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async run(): Promise<void> {
    const now = this.clock.now();
    const list = [...LIST_NAMES];
    const interests = await this.prisma.$queryRaw<{ id: string; words: string }[]>`
      SELECT id, words FROM watched_interests WHERE NOT (topics <@ ${list}::text[]) ORDER BY id LIMIT ${PER_STEP}`;
    for (const { id, words } of interests) {
      // oxlint-disable-next-line no-await-in-loop -- one model call at a time
      const topics = await this.reader.readWords(words);
      if (topics !== null) {
        // oxlint-disable-next-line no-await-in-loop -- as above
        await this.prisma.watchedInterest.update({ where: { id }, data: { topics } });
      }
    }
    const eventIds = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM global_events WHERE NOT (topics <@ ${list}::text[])`;
    const events = await this.prisma.globalEvent.findMany({
      where: { id: { in: eventIds.map(({ id }) => id) }, state: GlobalEventState.published, AND: [notEnded(now)] },
      orderBy: { id: 'asc' },
      take: PER_STEP,
    });
    for (const { id, title, description } of events) {
      // oxlint-disable-next-line no-await-in-loop -- one model call at a time
      await this.again('event', id, `${title}\n${description}`);
    }
    const questIds = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM quests WHERE NOT (topics <@ ${list}::text[])`;
    const quests = await this.prisma.quest.findMany({
      where: {
        id: { in: questIds.map(({ id }) => id) },
        joinPolicy: { in: [JoinPolicy.open, JoinPolicy.approval] },
        board: { not: null },
        AND: [subQuestsAheadWhere(now)],
      },
      orderBy: { id: 'asc' },
      take: PER_STEP,
    });
    for (const { id, title, description } of quests) {
      // oxlint-disable-next-line no-await-in-loop -- one model call at a time
      await this.again('quest', id, `${title}\n${description}`);
    }
  }

  private async again(subject: 'event' | 'quest', id: string, text: string): Promise<void> {
    const topics = await this.reader.readPost(text);
    if (topics === null) {
      this.logger.warn(`Reading the topics of ${subject} ${id} again failed`);
      return;
    }
    // No list topic fits: kept as read, as the topics step keeps it.
    const data = topics.length === 0 ? { topics, topicsTries: TOPICS_TRIES } : { topics };
    if (subject === 'event') {
      await this.prisma.globalEvent.update({ where: { id }, data });
    } else {
      await this.prisma.quest.update({ where: { id }, data });
    }
  }
}
