/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { SubQuestContent } from '@/api/room-types';
import type { SubQuest } from '@/api/types';
import type { PickedPlace } from '@/features/places/picked-place';
import type { PlanStepView } from '@/features/quests/room-adapter';
import { stepWhen } from '@/korea-time';
import type { FormStep } from './making';

// The 일정 that 파티 만들기 holds below its time and place until the 파티 is posted (P06 ticket 161).

export function shownPlace(words: string, picked: PickedPlace | null): SubQuest['place'] {
  if (picked !== null) {
    return { placeId: picked.placeId, label: words, ...picked.position };
  }
  return words === '' ? null : { placeId: null, label: words, latitude: null, longitude: null };
}

// The most 일정 a 파티 is made with, the first among them (`MAX_STEPS` of the main server's `makeQuestSchema`).
export const MOST_STEPS = 20;

export function canAddStep(steps: readonly FormStep[]): boolean {
  return steps.length + 1 < MOST_STEPS;
}

// The step as its row shows it and its sheet opens it again, by the id it keeps in the form.
export function formStepOf(
  id: string,
  content: SubQuestContent,
  where: { words: string; picked: PickedPlace | null },
): FormStep {
  return {
    content,
    shown: {
      id,
      attending: false,
      title: content.title,
      startsAt: content.startsAt,
      endsAt: content.endsAt,
      place: shownPlace(where.words, where.picked),
      completion: 'by_time',
      cancelled: false,
      done: false,
      ended: false,
    },
  };
}

// The steps with `step` in place of the one of its id, or after them as a new one.
export function withStep(steps: readonly FormStep[], step: FormStep): FormStep[] {
  const at = steps.findIndex(({ shown }) => shown.id === step.shown.id);
  return at === -1 ? [...steps, step] : steps.map((held, index) => (index === at ? step : held));
}

export function withoutStep(steps: readonly FormStep[], id: string): FormStep[] {
  return steps.filter(({ shown }) => shown.id !== id);
}

// The rows of the steps not yet posted: none is next or behind.
export function formPlanOf(steps: readonly FormStep[], now: Date): PlanStepView[] {
  return steps.map(({ shown }) => ({
    subQuest: shown,
    time: shown.startsAt === null ? '' : stepWhen(shown.startsAt, shown.endsAt, now),
    place: shown.place?.label ?? '',
    next: false,
    over: false,
  }));
}
