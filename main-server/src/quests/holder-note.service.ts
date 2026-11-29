/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 ******************************************************************************/

import { Inject, Injectable } from '@nestjs/common';
import { SignalsService } from '../common/signals.service.js';
import { CLOCK, type Clock } from './clock.js';
import { QuestsService } from './quests.service.js';
import { takenAloneRefused } from './refusals.js';

// A Holder Note: one sentence a Holder leaves in a Quest for its other Holders.
@Injectable()
export class HolderNoteService {
  constructor(
    private readonly quests: QuestsService,
    private readonly signals: SignalsService,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  // The empty text clears it. The words that are stored change nothing and tell nobody.
  async write(userId: string, questId: string, words: string): Promise<void> {
    const note = words === '' ? null : words;
    const { result: changed, holderIds } = await this.quests.inQuest(userId, questId, async (tx, holder) => {
      const { takenAlone } = await tx.quest.findUniqueOrThrow({ where: { id: questId }, select: { takenAlone: true } });
      if (takenAlone) {
        throw takenAloneRefused();
      }
      if (holder.note === note) {
        return false;
      }
      const notedAt = note === null ? null : this.clock.now();
      await tx.questHolder.update({ where: { id: holder.id }, data: { note, notedAt } });
      return true;
    });
    if (changed) {
      this.signals.send(holderIds, 'quests-changed');
    }
  }
}
