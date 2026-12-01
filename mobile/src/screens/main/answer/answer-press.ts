/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerReply, Plan } from '@/api/assistant-types';
import { partyOf } from '@/features/assistant/listed-plans';
import { drawsMeal } from '@/features/assistant/meal-marks';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import { openCardDetail } from '../card-detail';

// What a press on the chosen Plan opens: a meal's menu or a study place's spaces, an event's detail sheet, a 파티's
// scene, the small card of the chosen place over the map, or, with nothing to show, the answer's sheet raised.
export type Opening = 'menu' | 'event' | 'party' | 'card' | 'raise';

export function openingOf(answer: AnswerReply, plan: Plan | null | undefined): Opening {
  const { kind } = answer.input;
  if (kind === 'meal' || kind === 'study') {
    return drawsMeal(answer) ? 'menu' : 'card';
  }
  if (kind === 'events') {
    return 'event';
  }
  if (kind === 'quests') {
    return partyOf(answer, plan) === null ? 'raise' : 'party';
  }
  return 'card';
}

export interface AnswerPressing {
  answer: AnswerReply;
  shown: Pick<ShownAnswer, 'index' | 'show' | 'openMenu' | 'openScene'>;
  // The small card over the map, and the sheet raised: what a list row, already in the raised sheet, does without.
  card: () => void;
  raise: () => void;
}

// One rule for a Plan's row and its mark (P05 ticket 117): the first press chooses it, the camera following as a choice
// does; a press on the chosen one, or on its "›", opens what `openingOf` says. The recommended first Plan is chosen from
// the start, so its first press opens it.
export function pressPlan({ answer, shown, card, raise }: AnswerPressing, planId: string): void {
  const chosen = answer.plans[shown.index];
  if (chosen?.id !== planId) {
    shown.show(planId);
    return;
  }
  const opening = openingOf(answer, chosen);
  if (opening === 'menu') {
    shown.openMenu(planId);
  } else if (opening === 'event') {
    // An event's Plan carries the Global Event's id as its own.
    openCardDetail({ action: 'event', eventId: chosen.id });
  } else if (opening === 'party') {
    const quest = partyOf(answer, chosen);
    if (quest !== null && shown.openScene !== undefined) {
      shown.openScene({ ...quest, faces: [] });
    } else {
      raise();
    }
  } else if (opening === 'card') {
    card();
  } else {
    raise();
  }
}

// Whether the chosen row says with "›" that a press on it opens more than the choice.
export function chosenOpens(answer: AnswerReply, plan: Plan | null | undefined, openScene: unknown): boolean {
  const opening = openingOf(answer, plan);
  return opening === 'menu' || opening === 'event' || (opening === 'party' && openScene !== undefined);
}
