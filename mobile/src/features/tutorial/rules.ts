/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Tutorial, TutorialQuest } from '@/api/tutorial-types';

// What the 새내기 가이드 shows where, from the main server's answer. It is information only (P06 ticket 76): nothing in
// it is started or completed. Who is offered it is the server's rule alone.

// The guide's layer is on, and with it the chip on the map (P06 ticket 164): while the main server offers the guide
// and the User has not turned it off. A User who went through
// it with an app from before ticket 76 (`active`) still sees it, one who finished or stopped it does not. What gives
// way over the map (a card, the chat, a guide) is the screen's.
export function showsPill(tutorial: Tutorial | undefined): boolean {
  return tutorial?.state === 'available' || tutorial?.state === 'active';
}

// The kicker of a quest's guide and of its window: "새내기 가이드 · {category}".
export function kickerOf(tutorial: Tutorial, quest: TutorialQuest): string {
  const category = tutorial.categories.find(({ key }) => key === quest.category);
  return category === undefined ? '새내기 가이드' : `새내기 가이드 · ${category.label}`;
}
