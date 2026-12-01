/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type CardView, cardId } from '@/features/map/adapter';
import type { ChatSheetControl } from '../chat-sheet';
import type { Selection } from '../use-selection';
import { useAskedGuide } from './use-asked-guide';
import { type TutorialFlow, useTutorialFlow } from './use-tutorial-flow';

// The 새내기 가이드 over the main screen, and whether its pill shows (not while a card is open). A reply that names it
// opens it (P06 ticket 94). A row of its list opens the item's card on the map where the item has one, its mark chosen,
// the list closed; an item with none opens its scene (the user's decision of 2026-12-01, P06 ticket 170).
export function useMainTutorial(
  selection: Selection,
  chat: ChatSheetControl,
  cards: readonly CardView[],
): { tutorial: TutorialFlow; start: boolean } {
  const flow = useTutorialFlow();
  const tutorial: TutorialFlow = {
    ...flow,
    openQuest: (key) => {
      const id = cardId.guide(key);
      if (flow.list !== null && cards.some((card) => card.id === id)) {
        flow.closeList();
        selection.select(id);
      } else {
        flow.openQuest(key);
      }
    },
  };
  useAskedGuide(tutorial, chat, selection);
  return { tutorial, start: tutorial.layerOn && !selection.open && tutorial.guide === null };
}
