/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { PlanInput } from '@/api/assistant-types';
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

// The words of the button that opens an interest mark's 파티's answer, as a 새내기 가이드 item's does.
export const ANSWER_WORDS = '일정 보기';

// A card of the everyday map with its added action, the outlined one beside its own: "만나기" on a Friend's card,
// beside its "파티 만들기"; "일정 보기" on the card of an interest mark's recruiting 파티, which asks
// the recalculation for it and opens it in the answer frame, as a press on an interest mark did; none on any other.
export function useMeet<Shown extends { id: string; title: string; answer?: PlanInput }>(
  card: Shown,
  chat: ChatSheetControl,
): { card: Shown; extra: RowAction | undefined } {
  const userId = friendIdOf(card.id);
  const meet = useMeetAsk(chat.chat.addRecalculated, card.title);
  const plan = usePlanAsk(chat.chat.addRecalculated, card.title);
  const { answer } = card;
  if (userId !== null) {
    return {
      card,
      extra: {
        label: MEET,
        busy: meet.asking,
        onPress: (): void => {
          meet.ask(userId);
        },
      },
    };
  }
  if (answer === undefined) {
    return { card, extra: undefined };
  }
  return {
    card,
    extra: {
      label: ANSWER_WORDS,
      busy: plan.asking,
      onPress: (): void => {
        plan.ask({ kind: 'plan', label: ANSWER_WORDS, input: answer });
      },
    },
  };
}
