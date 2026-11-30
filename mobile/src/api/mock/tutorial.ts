/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ApiClient } from '@/api/client';
import type { Tutorial, TutorialQuest, TutorialState } from '@/api/tutorial-types';
import { now } from '@/clock';
import { koreaYear } from '@/korea-time';
import { readKept } from '@/storage/kept';
import { answer } from './answer';
import { TUTORIAL_CATEGORIES, TUTORIAL_CONTENT } from './data/tutorial';

// The tutorial's routes as the main server answers them to an app that only reads the content and hides the pill, with
// whether it is on and hidden kept in memory while the app runs. Each call answers with the `GET /tutorial` body. For
// the mock build and the tests only: the server build reads `main-server/src/tutorial`.

// The mock's stand-in for the main server's rule (`eligibleByDefault` in `main-server/src/tutorial/tutorial-state.ts`),
// over the onboarding answers kept on the phone: admitted this year in Korea or later. The answers hold no 소속, so
// the mock has no exchange student.
async function mockEligibleByDefault(): Promise<boolean> {
  const { answers } = await readKept();
  const admissionYear = answers?.admissionYear ?? null;
  return admissionYear !== null && admissionYear >= koreaYear(now());
}

// `guides`: off, the quests are served without their icons and guides, so that each opens its window. An object, so
// that a test can turn it.
export const MOCK_TUTORIAL_SWITCHES = { guides: true };

function served(content: TutorialQuest): TutorialQuest {
  const { icon: _icon, guide: _guide, ...withoutGuide } = content;
  return MOCK_TUTORIAL_SWITCHES.guides ? content : withoutGuide;
}

let enabled = false;
let stopped = false;

// For the tests: a User at the first start, and the guides served.
export function resetMockTutorial(): void {
  enabled = false;
  stopped = false;
  MOCK_TUTORIAL_SWITCHES.guides = true;
}

// The main server's order, the first that holds.
function stateOf(): TutorialState {
  if (stopped) {
    return 'stopped';
  }
  return enabled ? 'available' : 'off';
}

function body(): Tutorial {
  return {
    state: stateOf(),
    categories: [...TUTORIAL_CATEGORIES],
    quests: TUTORIAL_CONTENT.map((content) => served(content)),
  };
}

// The first read stores "eligible by default" for a User admitted this year, once.
async function read(): Promise<Tutorial> {
  if (!enabled && !stopped && (await mockEligibleByDefault())) {
    enabled = true;
  }
  return body();
}

export const mockTutorial: Pick<ApiClient, 'getTutorial' | 'stopTutorial' | 'enableTutorial'> = {
  getTutorial: () => answer('getTutorial', read),
  stopTutorial: () =>
    answer('stopTutorial', () => {
      stopped = true;
      return body();
    }),
  // As the main server's: on again, from any state.
  enableTutorial: () =>
    answer('enableTutorial', () => {
      enabled = true;
      stopped = false;
      return body();
    }),
};
