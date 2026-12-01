/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type { AssistantReply, MealSet } from '@/api/assistant-types';
import { MEAL_ANSWER_REPLY } from '@/api/mock/data/meal-answer';
import { MEAL_ANSWER_ALONE } from '@/api/mock/data/meal-answers';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import { askOnMap } from './support/answer-map';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// P06 ticket 168, against the fake main server: 되돌리기 brings a conversation back as it was, with what became of its
// Plans. A kept conversation whose lunch was left as it is (그대로 두기) still says "그대로 둠" once its trash and
// 되돌리기 brought it back (#968's review).

jest.mock('expo-location');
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

const OWN: MealSet = {
  questId: 'q-lunch',
  title: '302동식당에서 점심',
  startAt: '2026-10-01T12:16:00+09:00',
  place: '302동식당',
  friendNames: [],
  shared: false,
};
const OWN_REPLY: AssistantReply = {
  ...MEAL_ANSWER_REPLY,
  text: '이미 12:16 302동식당 점심이 있어요. 바꿀까요?',
  answer: { ...MEAL_ANSWER_ALONE, mealSet: OWN },
};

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

const list = (): ReturnType<typeof within> => within(screen.getByTestId('question-list'));

describe('a kept conversation erased and brought back with 되돌리기', () => {
  it('still says what became of its lunch', async () => {
    const user = await askOnMap(server, OWN_REPLY);
    await user.press(within(screen.getByTestId('ai-input-beside')).getByRole('button', { name: '그대로 두기' }));
    await pass(300);
    await user.press(screen.getByRole('button', { name: '답 닫기' }));
    await user.type(screen.getByLabelText(AI_INPUT), '고마워');
    await user.press(screen.getByRole('button', { name: '보내기' }));
    await pass(500);
    await user.press(screen.getByTestId('answer-caption'));
    const [, keptTrash] = list().getAllByRole('button', { name: '이 대화 지우기' });
    if (keptTrash === undefined) {
      throw new Error('No kept conversation');
    }

    await user.press(keptTrash);
    await pass(300);
    await user.press(screen.getByRole('button', { name: '되돌리기' }));
    await pass(300);

    expect(list().getByRole('button', { name: /· 그대로 둠/u })).toBeVisible();
  });
});
