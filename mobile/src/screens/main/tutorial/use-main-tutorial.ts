/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { showsPill } from '@/features/tutorial/rules';
import type { ChatSheetControl } from '../chat-sheet';
import type { Selection } from '../use-selection';
import { useAskedGuide } from './use-asked-guide';
import { useAskedList } from './use-asked-list';
import { type TutorialFlow, useTutorialFlow } from './use-tutorial-flow';

// The 새내기 가이드 over the main screen, and whether its pill shows (not while a card is open). 내 정보's 보기 opens its
// list, and a reply that names it opens it (P06 ticket 94).
export function useMainTutorial(
  selection: Selection,
  chat: ChatSheetControl,
): { tutorial: TutorialFlow; start: boolean } {
  const tutorial = useTutorialFlow();
  useAskedList(tutorial, selection, chat);
  useAskedGuide(tutorial, chat, selection);
  return { tutorial, start: showsPill(tutorial.tutorial) && !selection.open && tutorial.guide === null };
}
