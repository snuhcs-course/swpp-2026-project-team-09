/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { myUserId } from '@/auth/sign-in';
import { now } from '@/clock';
import type { RowAction } from '@/design-system';
import { meetInput } from '@/features/assistant/meet-input';
import type { Chat } from '@/features/assistant/use-chat';
import { friendIdOf } from '@/features/map/adapter';
import type { ChatSheetControl } from './chat-sheet';
import { type PlanAsk, usePlanAsk } from './use-plan-ask';

export const MEET = '만나기';

// "만나기" with a Friend asks the recalculation for a meet of the User and the Friend today, and its answer opens
// in the answer frame as a turn whose pill reads "{name} · 만나기". No model is asked.
export function useMeetAsk(
  addRecalculated: Chat['addRecalculated'],
  name: string,
): Pick<PlanAsk, 'asking'> & { ask: (userId: string) => void } {
  const plan = usePlanAsk(addRecalculated, name);
  return {
    asking: plan.asking,
    ask: (userId) => {
      plan.ask({ kind: 'plan', label: MEET, input: meetInput(myUserId(), userId, now()) });
    },
  };
}

// A card of the everyday map with its added action: "만나기" on a Friend's card, the outlined one beside its
// "파티 모집하기", and none on any other card.
export function useMeet<Shown extends { id: string; title: string }>(
  card: Shown,
  chat: ChatSheetControl,
): { card: Shown; extra: RowAction | undefined } {
  const userId = friendIdOf(card.id);
  const meet = useMeetAsk(chat.chat.addRecalculated, card.title);
  const extra =
    userId === null
      ? undefined
      : {
          label: MEET,
          busy: meet.asking,
          onPress: (): void => {
            meet.ask(userId);
          },
        };
  return { card, extra };
}
