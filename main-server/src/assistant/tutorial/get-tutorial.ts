/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type TutorialCategory, type TutorialQuest } from '../../tutorial/tutorial-content.js';
import { TutorialService } from '../../tutorial/tutorial.service.js';
import { defineTool, noneFound, type Tool } from '../feature.js';
import { questWayOffer } from '../lookup/quest-way-tools.js';
import { type PlaceNames, questForModel, questListed } from './guide-for-model.js';

// The 새내기 가이드's content as the repository's tutorial.yaml holds it, the same for every User: it is information only
// (P06 ticket 75), so neither the tutorial's state, a quest's status nor its 완료 조건 reaches the model. Its text is the
// repository's own, so it is not wrapped as others' text. The reply names the quest read, or the list for the whole
// guide, which the app opens; an app that draws answers also gets 가는 길 보기 for one quest done at a place (board
// q11), which an app before the guide shows. Not a capability: a server refuses one it does not know.
// One quest comes whole, with what its guide on the map shows (P05 ticket 119); the whole guide is the short list.

// Letters and digits only, so that spaces, "…", brackets and dots do not tell two titles apart.
const normalised = (words: string): string =>
  words
    .normalize('NFC')
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]/gu, '');
// Fewer letters than this match too many titles to be read as a part of one.
const PART_MIN = 2;

// The quests a title names: the one of that title, else those whose title holds the words or that the words hold, as a
// title cut with "…" or one written with the words around it.
export function questsTitled(quests: readonly TutorialQuest[], title: string): TutorialQuest[] {
  const exact = quests.filter((quest) => quest.title === title.trim());
  if (exact.length > 0) {
    return exact;
  }
  const asked = normalised(title);
  const same = quests.filter((quest) => normalised(quest.title) === asked);
  if (same.length > 0 || asked.length < PART_MIN) {
    return same;
  }
  return quests.filter((quest) => {
    const own = normalised(quest.title);
    return own.includes(asked) || asked.includes(own);
  });
}

// The whole guide: each quest by its key, title, category and line, none of the texts.
function listOf(quests: readonly TutorialQuest[], categories: readonly TutorialCategory[]): object {
  return {
    result: 'found',
    total: quests.length,
    quests: quests.map((quest) => ({ ...questListed(quest, categories), brief: quest.brief })),
  };
}

// No one quest: those the words fit when they fit several, else every quest, to choose one from by its key.
function noneOf(
  asked: string,
  fitting: readonly TutorialQuest[],
  { quests, categories }: { quests: readonly TutorialQuest[]; categories: readonly TutorialCategory[] },
): object {
  const several = fitting.length > 1;
  const reason = several
    ? `Several quests fit ${asked}: choose one by its key.`
    : `The guide has no quest ${asked}. Choose one of its quests by its key.`;
  return { ...noneFound(reason), quests: (several ? fitting : quests).map((quest) => questListed(quest, categories)) };
}

export function getTutorial(
  tutorial: Pick<TutorialService, 'quests' | 'categories'>,
  placeNames: { numbered: PlaceNames },
): Tool {
  return defineTool({
    description:
      'Answers the 새내기 가이드 (freshman guide, called 튜토리얼 before): its quests, each with its text, places by name, links, facts (what its sources state beyond the text, each with its source), visit hours, and its guide on the map: the kinds to choose, the steps with their lines, chips, places and sites. Give questKey for one quest, or its title when only the title is known; with neither, the list of quests by key, title and category.',
    input: z.object({
      questKey: z.string().trim().min(1).max(40).optional().describe('One quest by its key, such as s-card.'),
      title: z
        .string()
        .trim()
        .min(1)
        .max(80)
        .optional()
        .describe('One quest by its title or a part of it, such as 천원의 식사, when its key is not known.'),
    }),
    run: ({ questKey, title }, { capabilities, presented }) => {
      const quests = tutorial.quests();
      const categories = tutorial.categories();
      if (questKey === undefined && title === undefined) {
        presented.guide = { questKey: null };
        return Promise.resolve(listOf(quests, categories));
      }
      const chosen =
        questKey === undefined ? questsTitled(quests, title ?? '') : quests.filter(({ key }) => key === questKey);
      const [one] = chosen;
      if (one === undefined || chosen.length > 1) {
        return Promise.resolve(noneOf(questKey ?? title ?? '', chosen, { quests, categories }));
      }
      presented.guide = { questKey: one.key };
      if (one.places.length > 0 && capabilities.has('answer')) {
        presented.offers = [questWayOffer(one.title)];
      }
      return Promise.resolve({
        result: 'found',
        total: quests.length,
        quests: [questForModel(one, categories, (number) => placeNames.numbered(number))],
      });
    },
  });
}
