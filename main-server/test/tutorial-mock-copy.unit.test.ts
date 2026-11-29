/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { readFile } from 'node:fs/promises';
import { readTutorialContent, TUTORIAL_FILE, type TutorialContent } from '../src/tutorial/tutorial-content.js';

// The app's mock serves the tutorial's icons and guides from a copy of content/tutorial.yaml (P15 ticket 53), which
// must not drift from the file: copy it again after a change, as mobile/src/api/mock/data/tutorial.ts says. A copy may
// still hold a step's `pinText`, which the content dropped (P06 ticket 75): the app's half of that change (76) comes on
// its own, and the pin without it shows the step's number.

let content: TutorialContent;

beforeAll(async () => {
  content = await readTutorialContent(TUTORIAL_FILE);
});

describe("The app's mock copy of the guides", () => {
  it("holds every quest's icon and guide as the file does", async () => {
    const copy: unknown = JSON.parse(
      await readFile(new URL('../../mobile/src/api/mock/data/tutorial-guides.json', import.meta.url), 'utf8'),
      (key, value: unknown) => (key === 'pinText' ? undefined : value),
    );

    expect(copy).toEqual(Object.fromEntries(content.quests.map(({ key, icon, guide }) => [key, { icon, guide }])));
  });
});
