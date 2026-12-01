/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { color } from '@/design-system';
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

// P06 ticket 168, the rest of the list of questions' rules of 2026-12-01, against the fake main server. While an old
// turn is on screen, the tint is on its row and the trash stays on the current conversation's top row; a line over the
// answer says which turn it is, "최신으로" goes back to the latest, and the input says "여기서 이어 말하기". A message
// sent there goes on from that turn: the conversation as it was is kept among the earlier ones, with no mark, and the
// request carries the turns up to that one only. The list has no title "이전 질문". "모두 지우기" erases at once, with
// the same 3 s 되돌리기.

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

const FIRST = '셔틀 어디 있어?';
const SECOND = '정문 셔틀은?';
const NEXT = '학관 셔틀은?';
const KEPT = '자연대 셔틀은?';
const REPLY = '셔틀이 와요.';
// PHONE_NOW, 04:00 UTC, in Korea.
const AT = '13:00';
const TRASH = '이 대화 지우기';
const UNDO = '되돌리기';
const TINT = { backgroundColor: color.blue50 };
const OLD_PLACEHOLDER = '여기서 이어 말하기';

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

async function ask(user: User, words: string): Promise<void> {
  await user.type(screen.getByLabelText(AI_INPUT), words);
  await user.press(screen.getByRole('button', { name: '보내기' }));
  await pass(500);
}

function list(): ReturnType<typeof within> {
  return within(screen.getByTestId('question-list'));
}

const caption = (): ReturnType<typeof within> => within(screen.getByTestId('answer-caption'));

const rowNames = (): string[] =>
  list()
    .getAllByTestId('question-row')
    .map((row) => String(row.props.accessibilityLabel));

function shadeOf(label: string): ReturnType<typeof screen.getByTestId> {
  const shade = list()
    .getAllByTestId('question-shade')
    .find((one) => within(one).queryByRole('button', { name: label }) !== null);
  if (shade === undefined) {
    throw new Error(`No row for ${label}`);
  }
  return shade;
}

const OLD = `${AT}, ${FIRST}, ${REPLY}`;

// Two questions asked, and the first one's answer brought back from the list.
async function oldTurnOnScreen(): Promise<User> {
  const user = await openMain();
  await ask(user, FIRST);
  await ask(user, SECOND);
  await user.press(screen.getByTestId('answer-caption'));
  await user.press(list().getByRole('button', { name: OLD }));
  return user;
}

// A. Partitions: the latest turn on screen is `answer-question-list-rules`'; an old one here.
describe('the trash while an old turn is on screen', () => {
  it('stays on the top row, untinted, while the tint is on the old turn, which has nothing at its right', async () => {
    const user = await oldTurnOnScreen();
    await user.press(screen.getByTestId('answer-caption'));

    const top = shadeOf(`${AT}, ${SECOND}, ${REPLY}`);
    expect(top).not.toHaveStyle(TINT);
    expect(within(top).getByRole('button', { name: TRASH })).toBeVisible();
    const old = shadeOf(`${OLD}, 지금`);
    expect(old).toHaveStyle(TINT);
    expect(within(old).queryByRole('button', { name: TRASH })).toBeNull();
    expect(list().getAllByRole('button', { name: TRASH })).toHaveLength(1);
  });
});

// D. Partitions: an old turn on screen; 최신으로 pressed; the latest turn on screen.
describe('the line over an old turn', () => {
  it('says which turn it is, the input says 여기서 이어 말하기, and 최신으로 goes back to the latest', async () => {
    const user = await oldTurnOnScreen();

    expect(screen.getByText('2개 중 첫 질문의 답')).toBeVisible();
    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('placeholder', OLD_PLACEHOLDER);
    await user.press(screen.getByRole('button', { name: '최신으로' }));

    expect(caption().getByText(SECOND)).toBeVisible();
    expect(screen.queryByText('2개 중 첫 질문의 답')).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).not.toHaveProp('placeholder', OLD_PLACEHOLDER);
  });
});

// B. Partitions: a message from an old turn; from the latest one.
describe('a message sent while an old turn is on screen', () => {
  it('goes on from that turn, the request carrying it alone, and the whole conversation is kept', async () => {
    const user = await oldTurnOnScreen();

    await ask(user, NEXT);

    const sent = JSON.stringify(server.received('POST /assistant/messages').at(-1)?.body);
    expect(sent).toContain(FIRST);
    expect(sent).toContain(NEXT);
    expect(sent).not.toContain(SECOND);
    await user.press(screen.getByTestId('answer-caption'));
    expect(rowNames()).toEqual([`${AT}, ${NEXT}, ${REPLY}, 지금`, OLD, `${AT}, ${SECOND}, 질문 2개 · ${REPLY}`]);
  });

  it('keeps the conversation it came from, which the chip takes up again at its last turn', async () => {
    const user = await oldTurnOnScreen();
    await ask(user, NEXT);
    await user.press(screen.getByTestId('answer-caption'));
    await user.press(within(shadeOf(`${AT}, ${NEXT}, ${REPLY}, 지금`)).getByRole('button', { name: TRASH }));
    await pass(3500);

    await user.press(screen.getByRole('button', { name: `이어서, ${SECOND}` }));

    expect(caption().getByText(SECOND)).toBeVisible();
    expect(screen.queryByTestId('old-turn-line')).toBeNull();
  });

  it('from the latest turn, goes on with the conversation and keeps nothing apart', async () => {
    const user = await openMain();
    await ask(user, FIRST);

    await ask(user, NEXT);

    await user.press(screen.getByTestId('answer-caption'));
    expect(list().queryByText('이전 대화')).toBeNull();
    expect(rowNames()).toEqual([`${AT}, ${NEXT}, ${REPLY}, 지금`, OLD]);
  });
});

// E and F. Partitions: the list's head; 모두 지우기 and its 되돌리기.
describe('the list of questions', () => {
  it('has no title "이전 질문"', async () => {
    const user = await openMain();
    await ask(user, FIRST);

    await user.press(screen.getByTestId('answer-caption'));

    expect(list().queryByText('이전 질문')).toBeNull();
  });

  it('erases every kept conversation at once with 모두 지우기, and 되돌리기 brings them back', async () => {
    const user = await openMain();
    await ask(user, KEPT);
    await user.press(screen.getByRole('button', { name: '답 닫기' }));
    await ask(user, FIRST);
    await user.press(screen.getByTestId('answer-caption'));
    const before = rowNames();

    await user.press(list().getByRole('button', { name: '모두 지우기' }));
    await pass(300);

    expect(screen.queryByRole('header', { name: '이전 대화를 모두 지울까요?' })).toBeNull();
    expect(rowNames()).toEqual([`${OLD}, 지금`]);
    expect(screen.getByText('이전 대화를 모두 지웠어요')).toBeVisible();
    await user.press(screen.getByRole('button', { name: UNDO }));
    await pass(300);
    expect(rowNames()).toEqual(before);
  });
});
