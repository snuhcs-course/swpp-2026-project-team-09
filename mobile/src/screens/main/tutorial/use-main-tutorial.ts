/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ChatSheetControl } from '../chat-sheet';
import type { Selection } from '../use-selection';
import { useAskedGuide } from './use-asked-guide';
import { type TutorialFlow, useTutorialFlow } from './use-tutorial-flow';

// The 새내기 가이드 over the main screen, and whether its pill shows (not while a card is open). A reply that names it
// opens it (P06 ticket 94).
export function useMainTutorial(
  selection: Selection,
  chat: ChatSheetControl,
): { tutorial: TutorialFlow; start: boolean } {
  const tutorial = useTutorialFlow();
  useAskedGuide(tutorial, chat, selection);
  return { tutorial, start: tutorial.layerOn && !selection.open && tutorial.guide === null };
}
