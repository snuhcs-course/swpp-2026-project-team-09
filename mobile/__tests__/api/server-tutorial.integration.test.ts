/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from '../support/secure-store';
import { refusal } from '../support/fake-server';
import { answered, startFresh } from '../support/mocks';
import { askMainServer, PHONE_NOW, TOKENS } from '../support/server';
import { apiClient } from '@/api/client';
import { TUTORIAL_CATEGORIES, TUTORIAL_CONTENT } from '@/api/mock/data/tutorial';
import { TUTORIAL_SERVED, tutorialClient } from '@/api/server/tutorial-client';
import type { Tutorial } from '@/api/tutorial-types';
import { googleAvailable } from '@/auth/google';

// The 새내기 가이드's routes (P06 spec "Endpoints") through the main server's client, which the server build reads
// since ticket P06-02 serves them (`main-server/src/tutorial`), and the mock of the mock build.

jest.mock('@/auth/google', () => ({
  googleAvailable: jest.fn<boolean, []>(),
  askGoogle: jest.fn(),
  forgetGoogle: jest.fn(),
}));
jest.mock('expo-secure-store', () => jest.requireActual<typeof SecureStoreFake>('../support/secure-store'));

const BEARER = `Bearer ${TOKENS.accessToken}`;

const BODY: Tutorial = { state: 'available', categories: [...TUTORIAL_CATEGORIES], quests: [...TUTORIAL_CONTENT] };

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  jest.mocked(googleAvailable).mockReset().mockReturnValue(false);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("the main server's tutorial routes", () => {
  it('reads the tutorial as the signed-in User', async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('GET /tutorial', { status: 200, body: BODY });

    await expect(tutorialClient.getTutorial()).resolves.toEqual(BODY);
    expect(server.received('GET /tutorial')[0]?.authorization).toBe(BEARER);
  });

  it('hides the pill, answered with the new tutorial', async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /tutorial/stop', { status: 200, body: BODY });

    await expect(tutorialClient.stopTutorial()).resolves.toEqual(BODY);
    expect(server.received('POST /tutorial/stop')).toHaveLength(1);
  });

  // The 편의기능 tile's ON (P06 ticket 164).
  it('turns the guide on again, answered with the new tutorial', async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /tutorial/enable', { status: 200, body: BODY });

    await expect(tutorialClient.enableTutorial()).resolves.toEqual(BODY);
    expect(server.received('POST /tutorial/enable')).toHaveLength(1);
  });
});

describe("the main server's tutorial answers", () => {
  it('takes an answer with the progress a main server counts for older apps, and a Place with its words', async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('GET /tutorial', {
      status: 200,
      body: {
        ...BODY,
        state: 'active',
        rowHidden: true,
        eligibleByDefault: false,
        quests: BODY.quests.map((quest) => ({
          ...quest,
          condition: '가 보기',
          completion: { kind: 'kwanjeongCheck', skipLabel: '이미 했어요' },
          completionMessage: '잘했어요',
          status: 'completed',
        })),
      },
    });

    const tutorial = await tutorialClient.getTutorial();

    expect(tutorial.state).toBe('active');
    expect(tutorial.quests[0]?.places[1]).toEqual({ place: '4', label: '우리은행 (4동)' });
  });

  it.each([
    ['an unknown state', { ...BODY, state: 'paused' }],
    ['no categories', { ...BODY, categories: undefined }],
    ['a category without its label', { ...BODY, categories: [{ key: 'life' }] }],
    ['a quest without its body', { ...BODY, quests: [{ ...BODY.quests[0], body: undefined }] }],
    ['a place without a point or a number', { ...BODY, quests: [{ ...BODY.quests[0], places: [{ floor: 2 }] }] }],
  ])('fails %s, as an answer of another shape', async (_, body) => {
    const server = await askMainServer({ signedIn: true });
    server.on('GET /tutorial', { status: 200, body });

    await expect(tutorialClient.getTutorial()).rejects.toMatchObject({ status: 0, code: 'UNEXPECTED_ANSWER' });
  });

  it('gives a refusal as it came', async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /tutorial/stop', refusal(401, 'UNAUTHENTICATED'));

    await expect(tutorialClient.stopTutorial()).rejects.toMatchObject({ status: 401 });
  });
});

describe('the server build', () => {
  it('reads the tutorial from the main server', async () => {
    expect(TUTORIAL_SERVED).toBe(true);
    const server = await askMainServer({ signedIn: true });
    server.on('GET /tutorial', { status: 200, body: BODY });

    await expect(apiClient.getTutorial()).resolves.toEqual(BODY);
    expect(server.received('GET /tutorial')).toHaveLength(1);
  });
});

describe('the mock build', () => {
  it('answers the content in order, off before the onboarding', async () => {
    const tutorial = await answered(apiClient.getTutorial());

    expect(tutorial.quests.map(({ key }) => key)).toEqual(TUTORIAL_CONTENT.map(({ key }) => key));
    expect(tutorial.quests).toHaveLength(12);
    expect(tutorial.categories.map(({ label }) => label)).toEqual(['생활', '공부·학사', '이동', '건강', '문화·여가']);
    expect(tutorial.state).toBe('off');
  });

  it('hides the pill, and keeps it hidden', async () => {
    expect((await answered(apiClient.stopTutorial())).state).toBe('stopped');
    expect((await answered(apiClient.getTutorial())).state).toBe('stopped');
  });
});
