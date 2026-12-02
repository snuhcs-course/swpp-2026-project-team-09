/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Inject, Injectable } from '@nestjs/common';
import { SignalsService } from '../common/signals.service.js';
import { CLOCK, type Clock } from './clock.js';
import { QuestsService } from './quests.service.js';

// A Holder's mark of done on a whole Quest (P06 ticket 190).
@Injectable()
export class QuestDoneService {
  constructor(
    private readonly quests: QuestsService,
    private readonly signals: SignalsService,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  // Marks the Quest done, or not done, for the User alone. Done is each Holder's own, so only the User's other devices
  // are told, and only of a change; it does not end the Quest or take it out of the list.
  async mark(userId: string, questId: string, done: boolean): Promise<void> {
    const { result: changed } = await this.quests.inQuest(userId, questId, async (tx, holder) => {
      if ((holder.doneAt !== null) === done) {
        return false;
      }
      await tx.questHolder.update({ where: { id: holder.id }, data: { doneAt: done ? this.clock.now() : null } });
      return true;
    });
    if (changed) {
      this.signals.send([userId], 'quests-changed');
    }
  }
}
