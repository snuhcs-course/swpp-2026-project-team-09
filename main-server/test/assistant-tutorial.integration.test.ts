/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { inject } from 'vitest';
import { type TestUser } from './friends.js';
import { LibraryStage } from './library.js';
import { postTutorial, QUEST_KEYS, tutorialAfter } from './tutorial.js';

// getTutorial at the Assistant's endpoint, with the scripted model in the model's place: the tutorial's content from
// tutorial.yaml, the same for every User: nothing of the User's progress, which an app from before 새내기 가이드 sends.

const stage = new LibraryStage();
let user: TestUser;

beforeAll(async () => {
  await stage.start(inject('settings'));
  user = await stage.user('튜토리얼학생');
});

afterAll(() => stage.stop());

describe('getTutorial', () => {
  it('answers the list of quests, without turning the tutorial on', async () => {
    expect(await stage.result(user, { tool: 'getTutorial', input: {} })).toEqual({
      result: 'found',
      total: 12,
      quests: QUEST_KEYS.map((key) => ({
        key,
        title: expect.any(String) as unknown,
        category: expect.any(String) as unknown,
        brief: expect.any(String) as unknown,
      })),
    });
    expect(
      await tutorialAfter(postTutorial(stage.app, user, 'quests/s-card/complete', { by: 'button' })),
    ).toMatchObject({
      state: 'off',
    });
  });
});

describe('getTutorial for one quest', () => {
  it("answers one quest with its places and links, and nothing of the User's progress or of completing it", async () => {
    await tutorialAfter(postTutorial(stage.app, user, 'enable'));
    await tutorialAfter(postTutorial(stage.app, user, 'quests/health-clinic/start'));

    expect(await stage.result(user, { tool: 'getTutorial', input: { questKey: 'health-clinic' } })).toEqual({
      result: 'found',
      total: 12,
      quests: [
        {
          key: 'health-clinic',
          order: 8,
          title: '서울대 보건진료소 이용',
          category: '건강',
          brief: expect.any(String) as unknown,
          body: [expect.stringContaining('학생회관(63동) 3–4층') as unknown],
          places: [{ place: '63', name: expect.any(String) as unknown, floor: 3 }],
          links: expect.arrayContaining([
            expect.objectContaining({ url: 'https://health4u.snu.ac.kr/index.do' }),
          ]) as unknown,
          facts: expect.arrayContaining([
            expect.objectContaining({ text: expect.stringContaining('02-880-5338') as unknown, checked: '2026-11-02' }),
          ]) as unknown,
          visit: expect.any(Object) as unknown,
          guide: expect.any(Object) as unknown,
        },
      ],
    });
    const all = JSON.stringify(await stage.result(user, { tool: 'getTutorial', input: { questKey: 'health-clinic' } }));
    for (const word of ['"state"', '"status"', '"condition"', 'completionMessage', 'completed']) {
      expect(all).not.toContain(word);
    }
  });
});

describe('getTutorial refusing', () => {
  it('answers none for a quest the tutorial does not have, listing those it has', async () => {
    expect(await stage.result(user, { tool: 'getTutorial', input: { questKey: 'dormitory' } })).toEqual({
      result: 'none',
      reason: expect.stringContaining('dormitory') as unknown,
      quests: QUEST_KEYS.map((key) => expect.objectContaining({ key }) as unknown),
    });
  });

  it('answers whatever the app can show', async () => {
    expect(await stage.result(user, { tool: 'getTutorial', input: {} }, {})).toMatchObject({ result: 'found' });
  });
});
