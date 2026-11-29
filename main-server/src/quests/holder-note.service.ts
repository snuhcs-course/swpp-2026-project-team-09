/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 ******************************************************************************/

import { Inject, Injectable, Logger } from '@nestjs/common';
import { SignalsService } from '../common/signals.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { CLOCK, type Clock } from './clock.js';
import { QuestsService } from './quests.service.js';
import { takenAloneRefused } from './refusals.js';

// A Holder Note: one sentence a Holder leaves in a Quest for its other Holders.
@Injectable()
export class HolderNoteService {
  private readonly logger = new Logger(HolderNoteService.name);

  constructor(
    private readonly quests: QuestsService,
    private readonly signals: SignalsService,
    private readonly notifications: NotificationsService,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  // The empty text clears it. The words that are stored change nothing and tell nobody.
  async write(userId: string, questId: string, words: string): Promise<void> {
    const note = words === '' ? null : words;
    const { result: written, holderIds } = await this.quests.inQuest(userId, questId, async (tx, holder) => {
      const { takenAlone } = await tx.quest.findUniqueOrThrow({ where: { id: questId }, select: { takenAlone: true } });
      if (takenAlone) {
        throw takenAloneRefused();
      }
      if (holder.note === note) {
        return null;
      }
      const at = this.clock.now();
      const { user } = await tx.questHolder.update({
        where: { id: holder.id },
        data: { note, notedAt: note === null ? null : at },
        select: { user: { select: { name: true } } },
      });
      return { name: user.name, at };
    });
    if (written === null) {
      return;
    }
    this.signals.send(holderIds, 'quests-changed');
    const { name, at } = written;
    const others = holderIds.filter((id) => id !== userId);
    // Awaited, so that a save and a clear from one phone keep their order.
    const told = await Promise.allSettled(
      others.map((id) =>
        note === null
          ? this.notifications.cancel(id, 'holder-note', { kind: 'party', id: questId }, userId)
          : this.notifications.schedule(id, { kind: 'holder-note', questId, userId, name, words: note }, at),
      ),
    );
    const failures = told.filter((each) => each.status === 'rejected');
    if (failures[0] !== undefined) {
      const reason: unknown = failures[0].reason;
      // Its name alone: the error's text may hold the words.
      const cause = reason instanceof Error ? reason.name : typeof reason;
      const tally = `${String(failures.length)} of ${String(others.length)} Notifications`;
      const done = note === null ? 'cancelled' : 'kept';
      this.logger.warn(`${tally} of User ${userId}'s Holder Note in Quest ${questId} were not ${done}: ${cause}`);
    }
  }
}
