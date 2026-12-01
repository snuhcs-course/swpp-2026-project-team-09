/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { QuestionRow } from '@/features/assistant/turn-outcome';

// The list of questions' two groups, moved out of `question-list.tsx` for its length (P06 ticket 157).

// A kept conversation as one row: its first question, how many it holds, and its last question's time, outcome and turn,
// which a press brings back.
export interface ConversationRow {
  conversation: number;
  first: string;
  count: number;
  last: QuestionRow;
}

// The current conversation's questions, latest first, and the kept conversations, each as one row, the latest first
// (P04 ticket 49).
export function groupsOf(rows: readonly QuestionRow[]): { now: QuestionRow[]; earlier: ConversationRow[] } {
  const byConversation = new Map<number, QuestionRow[]>();
  for (const row of rows) {
    if (row.conversation !== null) {
      byConversation.set(row.conversation, [...(byConversation.get(row.conversation) ?? []), row]);
    }
  }
  const earlier = [...byConversation].flatMap(([conversation, questions]): ConversationRow[] => {
    const inOrder = questions.toSorted((one, other) => one.turnId - other.turnId);
    const [first] = inOrder;
    const last = inOrder.at(-1);
    return first === undefined || last === undefined
      ? []
      : [{ conversation, first: first.asked, count: questions.length, last }];
  });
  return {
    now: rows.filter(({ conversation }) => conversation === null),
    earlier: earlier.toSorted((one, other) => other.last.turnId - one.last.turnId),
  };
}

// The second line of a kept conversation's row: "질문 3개 · 셔틀 두 대가 …", or just the outcome of a single question.
export function conversationLine({ count, last }: ConversationRow): string {
  return count === 1
    ? last.outcome
    : [`질문 ${String(count)}개`, last.outcome].filter((part) => part !== '').join(' · ');
}
