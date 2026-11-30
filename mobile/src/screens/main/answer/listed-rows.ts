/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerReply, Plan } from '@/api/assistant-types';
import { withDayOf } from '@/features/assistant/listed-plans';
import { koreaClock } from '@/korea-time';

// An events or a 파티 answer in the meal answer's list (the user's phone, 2026-11-30): each Plan a row in the main
// server's order, which the map numbers too, named by its title, with its time and place as its flag on the map says
// them, and its day when it is not today.

// How the main server orders them: the soonest it recommends first.
export const LISTED_ORDER_WORDS = '추천 순';

// The Plan's time and place, "13:00–18:00 · 서울대 국제대학원 140동", as its flag on the map.
function timeAndPlace(plan: Plan): string {
  const flag = plan.scene.flags.find(({ role }) => role === 'place');
  return withDayOf(plan, flag?.text ?? `${koreaClock(plan.startAt)} · ${plan.place.label}`);
}

export function listedRowOf(
  plan: Plan,
  index: number,
): {
  number: number;
  planId: string;
  name: string;
  detail: string;
  startAt: string;
} {
  return { number: index + 1, planId: plan.id, name: plan.title, detail: timeAndPlace(plan), startAt: plan.startAt };
}

// "행사 3개", "파티 1개": a list of events or 파티 counts its Plans, not places.
export function listedCountWords({ input }: Pick<AnswerReply, 'input'>, count: number): string {
  return `${input.kind === 'events' ? '행사' : '파티'} ${String(count)}개`;
}
