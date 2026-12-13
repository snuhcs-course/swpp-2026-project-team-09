/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import type { Tutorial, TutorialGuidePlace, TutorialQuest, TutorialStep } from '@/api/tutorial-types';
import { type CardView, cardId } from '@/features/map/adapter';
import { shortTitle } from '@/features/map/short-name';
import { stepsOf } from './guide';

// The 새내기 가이드's items on the everyday map while its layer is on (the user's decision of 2026-12-01, P06 ticket
// 172): one card each, marked in the guide's rose at its first place, which the map groups with the other things at
// that place as it groups every card. An item with no place has none: it opens from the list.

// The item's first step at a place, of its first kind when it has kinds to choose from.
function firstPlacedStep(quest: TutorialQuest): TutorialStep | null {
  const guide = quest.guide;
  if (guide === undefined) {
    return null;
  }
  const steps = guide.kinds === undefined ? stepsOf(guide, null) : (guide.kinds[0]?.steps ?? []);
  return steps.find(({ place }) => place !== undefined) ?? null;
}

// "학생회관 · 63동": the place's name and its building, as the scene's place line says it.
function placeWords(step: TutorialStep, quest: TutorialQuest): string {
  return [step.name ?? quest.title, step.sub].filter((words) => words !== undefined && words !== '').join(' · ');
}

function guideCard(tutorial: Tutorial, quest: TutorialQuest, step: TutorialStep, position: LatLng): CardView {
  const category = tutorial.categories.find(({ key }) => key === quest.category)?.label;
  const kicker = category === undefined ? '새내기 가이드' : `새내기 가이드 · ${category}`;
  return {
    id: cardId.guide(quest.key),
    kind: 'guide',
    mark: { type: 'place', place: 'guide' },
    marker: { name: `${kicker} · ${quest.title}`, short: shortTitle(quest.title), count: 0, minutesOld: null },
    subLabel: kicker,
    title: quest.title,
    lines: [{ icon: 'pin', text: placeWords(step, quest) }],
    primary: { label: '퀘스트에 넣기', action: 'guide-add', key: quest.key },
    secondary: null,
    position,
    guide: { key: quest.key },
    detail: { action: 'guide', key: quest.key },
  };
}

// Every item's card that has a place the map knows.
export function toGuideCards(tutorial: Tutorial, positionOf: (place: TutorialGuidePlace) => LatLng | null): CardView[] {
  return tutorial.quests.flatMap((quest) => {
    const step = firstPlacedStep(quest);
    const position = step?.place === undefined ? null : positionOf(step.place);
    return step === null || position === null ? [] : [guideCard(tutorial, quest, step, position)];
  });
}
