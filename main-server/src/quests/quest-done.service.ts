/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Inject, Injectable } from '@nestjs/common';
import { SignalsService } from '../common/signals.service.js';
import { CLOCK, type Clock } from './clock.js';
import { questMadeAt } from './quest-made-at.js';
import { QuestsService } from './quests.service.js';

// A mark of done on a whole Quest (P06 ticket 190): always the presser's own, on their Holder row, Leader or member,
// and only they undo it. It does not end the Quest or take it out of the list, and it sends no push.
@Injectable()
export class QuestDoneService {
  constructor(
    private readonly quests: QuestsService,
    private readonly signals: SignalsService,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  // A mark as it already is changes nothing and tells nobody.
  async mark(userId: string, questId: string, done: boolean): Promise<void> {
    const { result: changed, holderIds } = await this.quests.inQuest(userId, questId, async (tx, holder) => {
      if ((holder.doneAt !== null) === done) {
        return null;
      }
      await tx.questHolder.update({ where: { id: holder.id }, data: { doneAt: done ? this.clock.now() : null } });
      return { madeAt: done ? await questMadeAt(questId, tx) : null };
    });
    if (changed !== null) {
      this.signals.send([userId], 'quests-changed');
      // The mark, for the usage data (P08 ticket 21): with the hours since the Quest was made when it is marked done.
      const facts = { holders: holderIds.length, ...(done ? { madeAt: changed.madeAt } : {}) };
      this.quests.changed(userId, done ? 'done' : 'undone', facts);
    }
  }
}
