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

import type { Tutorial, TutorialQuest, TutorialState } from '@/api/tutorial-types';
import { kickerOf, showsPill } from '@/features/tutorial/rules';

// What the 새내기 가이드 shows where, by the main server's answer.

function quest(category?: string): TutorialQuest {
  return { key: 'q1', order: 1, category, title: 'q1', brief: '', body: [], places: [], links: [] };
}

function tutorialOf(state: TutorialState, ...quests: TutorialQuest[]): Tutorial {
  return { state, categories: [{ key: 'study', label: '공부' }], quests };
}

describe('the pill', () => {
  it.each<[string, Tutorial | undefined, boolean]>([
    ['not known yet', undefined, false],
    ['off', tutorialOf('off'), false],
    ['available', tutorialOf('available'), true],
    ['active', tutorialOf('active'), true],
    ['stopped', tutorialOf('stopped'), false],
    ['finished', tutorialOf('finished'), false],
  ])('%s: %p', (_, tutorial, shown) => {
    expect(showsPill(tutorial)).toBe(shown);
  });
});

describe('the kicker', () => {
  it.each([
    ["names the quest's category", 'study', '새내기 가이드 · 공부'],
    ['is the name alone for a quest without one', undefined, '새내기 가이드'],
  ])('%s', (_, category, kicker) => {
    const each = quest(category);

    expect(kickerOf(tutorialOf('available', each), each)).toBe(kicker);
  });
});
