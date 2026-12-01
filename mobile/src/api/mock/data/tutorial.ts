/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isTutorialGuide } from '@/api/server/tutorial-guide-answers';
import type { TutorialCategory, TutorialGuide, TutorialQuest } from '@/api/tutorial-types';
import guides from './tutorial-guides.json';
import { FIRST_QUESTS } from './tutorial-quests-first';
import { LAST_QUESTS } from './tutorial-quests-last';

// The mock's stand-in for `main-server/content/tutorial.yaml`: its twelve quests in their five Tutorial
// Categories, with the file's texts and without its facts and what only an app from before P06 ticket 76 shows, so that
// the mock answers `GET /tutorial` as the main server does. The screens never read this file: they show what the
// client answers.

export const TUTORIAL_CATEGORIES: readonly TutorialCategory[] = [
  { key: 'life', label: '생활' },
  { key: 'study', label: '공부' },
  { key: 'transit', label: '이동' },
  { key: 'health', label: '건강' },
  { key: 'culture', label: '문화·여가' },
];

// Each quest's icon and guide, copied whole from the file into `tutorial-guides.json` and checked as the client checks
// the server's answer. `main-server/test/tutorial-mock-copy.unit.test.ts` fails once the copy drifts from the file.
function guideOf(key: string): { icon?: string; guide?: TutorialGuide } {
  const copy: unknown = Reflect.get(guides, key);
  const icon: unknown = Reflect.get(copy ?? {}, 'icon');
  const guide: unknown = Reflect.get(copy ?? {}, 'guide');
  if (typeof icon !== 'string' || !isTutorialGuide(guide)) {
    throw new Error(`The stored guide of ${key} fails the check of an answer`);
  }
  return { icon, guide };
}

export const TUTORIAL_CONTENT: readonly TutorialQuest[] = [...FIRST_QUESTS, ...LAST_QUESTS].map((quest) =>
  Object.assign({}, quest, guideOf(quest.key)),
);
