/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { screen, within } from '@testing-library/react-native';
import type { AnswerReply } from '@/api/assistant-types';
import { MEAL_ANSWER, MEAL_ANSWER_REPLY } from '@/api/mock/data/meal-answer';
import { MEAL_ANSWER_THREE } from '@/api/mock/data/meal-answers';
import { PLAN_QUEST } from '@/api/mock/data/plan-quest';
import { peopleOf } from '@/features/assistant/plan-input';
import type * as MarkerImages from '@/map/marker-images';
import { useMarkerImages } from '@/map/marker-images';
import { lookName } from '@/map/marker-looks';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass } from './support/app';
import { askOnMap, card, mapThings } from './support/answer-map';
import { recalculations } from './support/answer-correct';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { layStage } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { lookOf, press } from './support/markers';
import { startFresh } from './support/mocks';
import { pickDone } from './support/picking';
import { answerMainScreen, askMainServer, MIN_JUN, PHONE_NOW } from './support/server';
import { SENT_CAPABILITIES } from './support/capabilities';

// The "+" on the face of a Friend who can be picked (P02 ticket 09; P04 ticket 64, a press checks the Friend's row
// of the time card and 완료 asks), and a wrong add undone by 빼기 on that person's face, over the stored answer to
// "배고파, 민수랑 같이" and the fake main server's Friend 김민준, whose face is on the map and who is not in its
// conditions.

jest.mock('expo-location');
jest.mock('@/map/marker-images', () => {
  const actual = jest.requireActual<typeof MarkerImages>('@/map/marker-images');
  return { ...actual, useMarkerImages: jest.fn(actual.useMarkerImages) };
});
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));
jest.mock('@/auth/google', () => ({
  googleAvailable: jest.fn<boolean, []>(),
  askGoogle: jest.fn(),
  forgetGoogle: jest.fn(),
}));
jest.mock('expo-secure-store', () => jest.requireActual<typeof SecureStoreFake>('./support/secure-store'));
jest.mock('socket.io-client', () => jest.requireActual<typeof FakeSocketModule>('./support/fake-socket'));

const ASKER = MEAL_ANSWER.input.people[0];
const ADDABLE = /^person:.+:addable$/u;

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// Partitions: a Friend not in the conditions; a Friend in them whose face the Plan does not draw; after "만들고 초대
// 보내기".
describe('the + on a face', () => {
  it('is on the face of a Friend whom the conditions do not hold', async () => {
    await askOnMap(server, MEAL_ANSWER_REPLY);

    expect(lookOf(MIN_JUN.name)).toMatch(ADDABLE);
  });

  it('is asked for with the selected look of the same face before any press, so that neither waits for a picture', async () => {
    await askOnMap(server, MEAL_ANSWER_REPLY);

    const plus = String(lookOf(MIN_JUN.name));
    expect(plus).toMatch(ADDABLE);
    const asked = jest.mocked(useMarkerImages).mock.calls.flatMap(([looks]) => looks.map((look) => lookName(look)));
    expect(asked).toContain(plus);
    // The face is faint while the answer is up (P04 ticket 13), and lit, not faint, once pressed.
    expect(plus).toMatch(/:faded:addable$/u);
    expect(asked).toContain(plus.replace(/:faded:addable$/u, ':selected'));
  });

  it('is not on the face of a Friend whom the conditions hold', async () => {
    // The stored answer with its second person's user id changed to 김민준's, whose Avatar the scene does not hide.
    const input = { ...MEAL_ANSWER.input, people: [ASKER, { userId: MIN_JUN.id, constraints: [] }] };
    await askOnMap(server, { ...MEAL_ANSWER_REPLY, answer: { ...MEAL_ANSWER, input } });

    expect(lookOf(MIN_JUN.name)).toMatch(/^person:/u);
    expect(lookOf(MIN_JUN.name)).not.toMatch(/addable/u);
  });

  it('is on no face after "파티 모집하기"', async () => {
    server.on('POST /plans', { status: 201, body: PLAN_QUEST });
    const user = await askOnMap(server, MEAL_ANSWER_REPLY);

    await user.press(within(screen.getByTestId('ai-input-beside')).getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(card().getByText('김민수에게 점심 초대를 보냈어요')).toBeVisible();
    expect(lookOf(MIN_JUN.name)).toMatch(/^person:/u);
    expect(lookOf(MIN_JUN.name)).not.toMatch(/addable/u);
  });
});

// Partitions: a Friend selected on the everyday map before asking, whose card the answer frame hides.
describe('a face selected before asking', () => {
  it('carries the + and is not lit: only picking lights a face', async () => {
    await askOnMap(server, MEAL_ANSWER_REPLY, async (opened) => {
      await press(opened, MIN_JUN.name);
      expect(lookOf(MIN_JUN.name)).toMatch(/:selected$/u);
    });

    expect(lookOf(MIN_JUN.name)).toMatch(ADDABLE);
    expect(lookOf(MIN_JUN.name)).not.toMatch(/selected/u);
  });
});

// The stored answer for three with its third person's user id changed to 김민준's, in the conditions, on the chip and
// on the face "지은": the answer to adding him.
function threeWithMinJun(): AnswerReply {
  const [asker, minsu, jieun] = MEAL_ANSWER_THREE.input.people;
  if (asker === undefined || minsu === undefined || jieun === undefined) {
    throw new Error('The stored answer for three has no third person');
  }
  const swapped = (userId: string): string => (userId === jieun.userId ? MIN_JUN.id : userId);
  const people = [asker, minsu, { ...jieun, userId: MIN_JUN.id }];
  const plans = MEAL_ANSWER_THREE.plans.map((plan) => ({
    ...plan,
    parts: plan.parts.map((part) => ({ ...part, userId: swapped(part.userId) })),
    scene: { ...plan.scene, people: plan.scene.people.map((face) => ({ ...face, userId: swapped(face.userId) })) },
  }));
  const chips = MEAL_ANSWER_THREE.chips.map((chip) =>
    chip.userId === jieun.userId ? { ...chip, userId: MIN_JUN.id } : chip,
  );
  return { ...MEAL_ANSWER_THREE, input: { ...MEAL_ANSWER_THREE.input, people }, chips, plans };
}

// Partitions: 빼기 on the face of the person added.
describe('a wrong add', () => {
  it("is undone by 빼기 on that person's face, which brings back the Plan without him and the + on his face", async () => {
    const three = threeWithMinJun();
    server.on('POST /assistant/answers', { status: 200, body: three });
    const user = await askOnMap(server, MEAL_ANSWER_REPLY, () => layStage(390, 760));
    await press(user, MIN_JUN.name);
    await user.press(pickDone());
    await pass(500);
    expect(mapThings()).toContain('학생회관식당 · 12:33 점심');
    server.on('POST /assistant/answers', { status: 200, body: MEAL_ANSWER });

    await user.press(within(screen.getByTestId('main-map-touches')).getByRole('button', { name: /^지은/u }));
    await user.press(within(screen.getByTestId('mark-card')).getByRole('button', { name: '지은 빼기' }));
    await pass(500);

    expect(recalculations(server).at(-1)).toEqual({
      input: { ...three.input, people: peopleOf(three.input).slice(0, 2) },
      location: ON_CAMPUS,
      clientCapabilities: SENT_CAPABILITIES,
    });
    expect(mapThings()).toContain('302동식당 · 12:15 점심');
    expect(mapThings().some((name) => name.startsWith('지은'))).toBe(false);
    expect(lookOf(MIN_JUN.name)).toMatch(ADDABLE);
  });
});
