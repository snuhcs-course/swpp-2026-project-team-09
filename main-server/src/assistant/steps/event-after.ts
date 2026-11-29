/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerReply, type PlanInput, type ReplyStep } from '../dto/answer.dto.js';
import { type ToolContext } from '../feature.js';
import { koreaDate, koreaTime } from '../korea-time.js';
import { settleAnswer } from '../presented.js';
import { answerStep, planChanged } from './plan-steps.js';
import { openForHours } from './step-ahead.js';

// "점심 먹고 채용박람회 갈래" while the fair is open (PR 828's decision): an event open for hours that this message drew,
// right after a step on its day that ends after the asker would arrive, is planned again from that step's Place at its
// end, arriving within its hours, so it is never "제때 못 감" while still open then. An event whose start matters keeps
// its time (`withReach` marks it). The events planner reads the step as an item of the day (`EventsInput.after`).

interface EventSlot {
  step: ReplyStep;
  key: string | null;
  answer: AnswerReply | null;
  fresh: boolean;
}

const clockOf = (at: string): string => koreaTime(new Date(at)).slice(11, 16);

// The step before, done, with a Place and an end on the event's day, that ends after the event's planned arrival.
function stepToFollow(before: ReplyStep | undefined, plan: { startAt: string }): ReplyStep | null {
  if (before?.status !== 'shown' || before.place === null || before.endAt === null) {
    return null;
  }
  const sameDay = koreaDate(new Date(before.endAt)) === koreaDate(new Date(plan.startAt));
  return sameDay && Date.parse(before.endAt) > Date.parse(plan.startAt) ? before : null;
}

// The slots, in their order, with each such event planned again after the step before it, and the keys of those whose
// plan changed, which the reply's added sentence words (PR 828's review: the model worded the arrival before it).
export async function eventsAfterSteps<Slot extends EventSlot>(
  slots: readonly Slot[],
  context: ToolContext,
  replan: (input: PlanInput, context: ToolContext) => Promise<AnswerReply>,
): Promise<{ slots: Slot[]; moved: string[] }> {
  const settled = [...slots];
  const moved: string[] = [];
  for (const [at, slot] of slots.entries()) {
    const plan = slot.answer?.plans[0];
    const input = slot.answer?.input;
    if (!slot.fresh || input?.kind !== 'events' || plan === undefined || !openForHours(plan)) {
      continue;
    }
    const before = stepToFollow(settled[at - 1]?.step, plan);
    if (before === null) {
      continue;
    }
    const after = { placeId: before.place?.placeId ?? '', time: clockOf(before.endAt ?? '') };
    // oxlint-disable-next-line no-await-in-loop -- each event follows the step settled before it
    const planned = await replan({ ...input, after }, context).catch(() => null);
    if (planned !== null) {
      settleAnswer(context.presented, planned);
      settled[at] = { ...slot, answer: planned, step: answerStep(planned, slot.key ?? undefined) };
      if (slot.key !== null && slot.answer !== null && planChanged(slot.answer, planned)) {
        moved.push(slot.key);
      }
    }
  }
  return { slots: settled, moved };
}
