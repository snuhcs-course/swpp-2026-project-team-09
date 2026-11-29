/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Tool } from '../feature.js';
import { madeQuestIdOf } from '../proposal.js';
import { proposeQuest, type ProposeQuestServices } from './propose-quest.js';

// For an app that draws events, 파티 and meets, which plans a new 파티 with planNewQuest: proposeQuest only changes a
// 파티 made before with a Proposal card, the one of [Proposal made: …] or [Proposal change shown: …], so that taking the
// card away loses nothing the User could do with it. A new 파티 is refused (events in the frame).
export const NOT_A_CHANGE =
  'proposeQuest only changes the 파티 of [Proposal made: …] or [Proposal change shown: …], and none is in this conversation. A new 파티 is planned with planNewQuest.';

export function proposeQuestChange(services: ProposeQuestServices): Tool {
  const proposing = proposeQuest(services);
  return {
    description:
      'Changes a 파티 the User already made with a Proposal card, the one in [Proposal made: …] or [Proposal change shown: …]: give its values again with only the change, and it answers whether its time and place are shown as a change or how else it is changed. Give only ids the resolvers returned in this message or those of that line. Never for a new 파티: a new 파티 is planned with planNewQuest. When its answer has clashes, Classes or Quests of the User at that time, say the first and ask whether to keep the time.',
    input: proposing.input,
    run: (given, context) => {
      const another = typeof given === 'object' && given !== null && 'another' in given && given.another === true;
      if (madeQuestIdOf(context.shown) === undefined || another) {
        return Promise.resolve({ result: 'refused', reason: NOT_A_CHANGE });
      }
      return proposing.run(given, context);
    },
  };
}
