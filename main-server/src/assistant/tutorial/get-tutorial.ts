/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { TutorialService } from '../../tutorial/tutorial.service.js';
import { defineTool, noneFound, type Tool } from '../feature.js';
import { questWayOffer } from '../lookup/quest-way-tools.js';

// The 새내기 가이드's content as the repository's tutorial.yaml holds it, the same for every User: it is information only
// (P06 ticket 75), so neither the tutorial's state, a quest's status nor its 완료 조건 reaches the model. Its text is the
// repository's own, so it is not wrapped as others' text. The reply names the quest read, or the list for the whole
// guide, which the app opens; an app that draws answers also gets 가는 길 보기 for one quest done at a place (board
// q11), which an app before the guide shows. Not a capability: a server refuses one it does not know.
export function getTutorial(tutorial: Pick<TutorialService, 'quests'>): Tool {
  return defineTool({
    description:
      "Answers the 새내기 가이드 (freshman guide, called 튜토리얼 before): its quests (학생증, 행정관 셔틀, 관정도서관, 보건진료소, 미술관/파워플랜트), each with its text, places and links. Each quest's facts are what its sources state beyond the text, such as the 보건진료소's hours, departments, how to use it, cost and phone, each with its source. Give questKey for one quest, or none for all.",
    input: z.object({
      questKey: z.string().trim().min(1).max(40).optional().describe('One quest by its key, such as s-card.'),
    }),
    run: ({ questKey }, { capabilities, presented }) => {
      const quests = tutorial.quests();
      const chosen = questKey === undefined ? quests : quests.filter(({ key }) => key === questKey);
      if (chosen.length === 0) {
        return Promise.resolve(
          noneFound(`The guide has no quest ${questKey}. Its quests are ${quests.map(({ key }) => key).join(', ')}.`),
        );
      }
      const [one] = chosen;
      presented.guide = { questKey: questKey ?? null };
      if (questKey !== undefined && one !== undefined && one.places.length > 0 && capabilities.has('answer')) {
        presented.offers = [questWayOffer(one.title)];
      }
      return Promise.resolve({
        result: 'found',
        total: quests.length,
        quests: chosen.map(({ key, order, title, brief, body, places, links, facts }) => ({
          key,
          order,
          title,
          brief,
          body,
          places,
          links,
          facts,
        })),
      });
    },
  });
}
