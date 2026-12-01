/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';
import { answerShuttle } from './support/shuttle';

// P06 ticket 157, against the fake main server: the current conversation's row in the list of questions has the trash
// a kept conversation's row has. It erases that conversation at once and the everyday map comes back. Nothing offers
// it again: no "이어서" chip, no count on the bar's middle, and a reply on its way is dropped as 그만 drops it. Kept
// conversations stay, and the chip for them follows the rule it always had.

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

const ASKED = '예술관 음대1 어디';
const KEPT = '셔틀 어디 있어?';
const REPLY = '예술관은 49동이에요.';
const TRASH = '이 대화 지우기';

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerShuttle(server);
  server.on('POST /assistant/messages', {
    status: 200,
    body: { text: REPLY, mapButtons: [], cards: [], proposal: null },
    afterMs: 500,
  });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

async function ask(user: User, words: string, wait = 500): Promise<void> {
  await user.type(screen.getByLabelText(AI_INPUT), words);
  await user.press(screen.getByRole('button', { name: '보내기' }));
  await pass(wait);
}

function list(): ReturnType<typeof within> {
  return within(screen.getByTestId('question-list'));
}

// The caption's list, and the current conversation's trash in it: the first of the list's trash marks, on the
// current conversation's latest question.
async function removeCurrent(user: User): Promise<void> {
  await user.press(screen.getByTestId('answer-caption'));
  const [trash] = list().getAllByRole('button', { name: TRASH });
  if (trash === undefined) {
    throw new Error('No trash on the current conversation');
  }
  await user.press(trash);
  await pass(300);
}

// The everyday map with nothing of the conversation left: no frame, no chip, the map's input empty.
function everydayWithNothingKept(): void {
  expect(screen.queryByTestId('answer-card')).toBeNull();
  expect(screen.queryByTestId('past-chats')).toBeNull();
  expect(screen.getByLabelText(AI_INPUT)).toHaveProp('placeholder', '무엇이든 물어보세요');
  expect(screen.getByLabelText(AI_INPUT)).toHaveProp('value', '');
  expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
}

// Partitions: a conversation of one question, the reply shown; one whose reply is on its way.
describe("the current conversation's trash", () => {
  it('stands on the current question as on a kept conversation, and erases it back to the everyday map', async () => {
    const user = await openMain();
    await ask(user, ASKED);

    await user.press(screen.getByTestId('answer-caption'));
    expect(list().getAllByRole('button', { name: TRASH })).toHaveLength(1);
    await user.press(list().getByRole('button', { name: TRASH }));
    await pass(300);

    everydayWithNothingKept();
  });

  it('drops a reply on its way, which then shows nothing when it comes', async () => {
    const user = await openMain();
    await ask(user, ASKED, 100);

    await removeCurrent(user);
    await pass(1000);

    everydayWithNothingKept();
    expect(screen.queryByText(REPLY)).toBeNull();
  });
});

// Partitions: kept conversations beside the current one; the bar's middle pressed after.
describe('the map after the current conversation is erased', () => {
  it('leaves the kept conversations, which the map offers as before as "지난 대화"', async () => {
    const user = await openMain();
    await ask(user, KEPT);
    await user.press(screen.getByRole('button', { name: '답 닫기' }));
    await ask(user, ASKED);

    await removeCurrent(user);

    expect(screen.queryByTestId('answer-card')).toBeNull();
    expect(screen.queryByRole('button', { name: `이어서, ${ASKED}` })).toBeNull();
    await user.press(screen.getByRole('button', { name: '지난 대화 1개' }));
    expect(
      list()
        .getAllByTestId('question-row')
        .map((row) => String(row.props.accessibilityLabel)),
    ).toEqual([expect.stringContaining(KEPT)]);
  });

  it("leaves the bar's middle with nothing ready: pressed twice, the AI comes back up empty", async () => {
    const user = await openMain();
    await ask(user, ASKED);

    await removeCurrent(user);
    await user.press(screen.getByRole('tab', { name: '지도' }));
    await user.press(screen.getByRole('tab', { name: '지도' }));

    everydayWithNothingKept();
  });
});
