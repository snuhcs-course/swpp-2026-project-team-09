/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Inject, Injectable } from '@nestjs/common';
import { SignalsService } from '../common/signals.service.js';
import { CLOCK, type Clock } from './clock.js';
import { QuestsService } from './quests.service.js';

// A mark of done on a whole Quest (P06 ticket 190). The Leader's is for every Holder and is the Quest's; a member's is
// their own and is their Holder row's. Neither ends the Quest or takes it out of the list, and neither sends a push.
@Injectable()
export class QuestDoneService {
  constructor(
    private readonly quests: QuestsService,
    private readonly signals: SignalsService,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  // Marks the Quest done, or not done. The Leader, a Quest taken alone's one Holder included, marks or undoes it for
  // every Holder, and every Holder is told; the Leader's undoing leaves a member's own mark. A member marks or undoes
  // only their own and only they are told. A mark as it already is changes nothing and tells nobody.
  async mark(userId: string, questId: string, done: boolean): Promise<void> {
    const { result: told, holderIds } = await this.quests.inQuest(userId, questId, async (tx, holder) => {
      const quest = await tx.quest.findUniqueOrThrow({
        where: { id: questId },
        select: { leaderId: true, doneAt: true },
      });
      const doneAt = done ? this.clock.now() : null;
      if (quest.leaderId === userId) {
        if ((quest.doneAt !== null) === done) {
          return null;
        }
        await tx.quest.update({ where: { id: questId }, data: { doneAt } });
        return 'all' as const;
      }
      if ((holder.doneAt !== null) === done) {
        return null;
      }
      await tx.questHolder.update({ where: { id: holder.id }, data: { doneAt } });
      return 'self' as const;
    });
    if (told !== null) {
      this.signals.send(told === 'all' ? holderIds : [userId], 'quests-changed');
    }
  }
}
