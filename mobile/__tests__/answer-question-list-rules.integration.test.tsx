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

// P06 ticket 168, against the fake main server: the list of questions' rules of 2026-12-01. The trash stands inside the
// tinted row, and a kept conversation's inside its own row. A kept conversation's row is its last question, with "질문
// N개 · …" under it. A trash erases at once, and the notice "대화를 지웠어요" offers 되돌리기 for its 3 s, which brings the
// conversation back as it was. The map's chip is always the most recent conversation, "이어서 · …"; "지난 대화 N" and
// the list over the map are gone.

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
const OTHER = '학관 셔틀은?';
const NOW = '자연대 셔틀은?';
const REPLY = '셔틀이 와요.';
// PHONE_NOW, 04:00 UTC, in Korea.
const AT = '13:00';
const TRASH = '이 대화 지우기';
const ERASED = '대화를 지웠어요';
const UNDO = '되돌리기';

type Shade = ReturnType<typeof screen.getByTestId>;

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

const rowNames = (): string[] =>
  list()
    .getAllByTestId('question-row')
    .map((row) => String(row.props.accessibilityLabel));

// A kept conversation of two questions, then the current one of one question, with the list open.
async function keptAndCurrent(): Promise<User> {
  const user = await openMain();
  await ask(user, FIRST);
  await ask(user, SECOND);
  await user.press(screen.getByRole('button', { name: '답 닫기' }));
  await ask(user, NOW);
  await user.press(screen.getByTestId('answer-caption'));
  return user;
}

// The row a question's words stand in: its whole shade, the trash included.
function shadeOf(label: string): Shade {
  const shade = list()
    .getAllByTestId('question-shade')
    .find((one) => within(one).queryByRole('button', { name: label }) !== null);
  if (shade === undefined) {
    throw new Error(`No row for ${label}`);
  }
  return shade;
}

const TINT = { backgroundColor: color.blue50 };

const CURRENT = `${AT}, ${NOW}, ${REPLY}, 지금`;
const KEPT_TWO = `${AT}, ${SECOND}, 질문 2개 · ${REPLY}`;

// Rule 1. Partitions: the latest question on screen; a kept conversation. An older one on screen is
// `answer-question-list-branch`'s.
describe('the trash in the list of questions', () => {
  it("stands inside the tinted row's shade, and a kept conversation's inside its own row", async () => {
    await keptAndCurrent();

    const current = shadeOf(CURRENT);
    expect(current).toHaveStyle(TINT);
    expect(within(current).getByRole('button', { name: TRASH })).toBeVisible();
    const kept = shadeOf(KEPT_TWO);
    expect(kept).not.toHaveStyle(TINT);
    expect(within(kept).getByRole('button', { name: TRASH })).toBeVisible();
    expect(list().getAllByRole('button', { name: TRASH })).toHaveLength(2);
  });
});

// Rule 2. Partitions: a kept conversation of two questions; of one.
describe("a kept conversation's row", () => {
  it("has its last question as its title, with how many questions and that turn's outcome under it", async () => {
    const user = await keptAndCurrent();
    await user.press(screen.getByRole('button', { name: '답 닫기' }));
    await ask(user, OTHER);
    await user.press(screen.getByTestId('answer-caption'));

    expect(rowNames()).toEqual([`${AT}, ${OTHER}, ${REPLY}, 지금`, `${AT}, ${NOW}, 질문 1개 · ${REPLY}`, KEPT_TWO]);
    expect(list().getByText(SECOND)).toBeVisible();
    expect(list().queryByText(FIRST)).toBeNull();
  });
});

// Rule 3. Partitions: the current conversation undone; a reply on its way at the trash.
describe("되돌리기 after the current conversation's trash", () => {
  it('brings the current conversation back as it was, the answer on screen', async () => {
    const user = await keptAndCurrent();

    await user.press(within(shadeOf(CURRENT)).getByRole('button', { name: TRASH }));
    await pass(300);
    expect(screen.queryByTestId('answer-card')).toBeNull();
    expect(screen.getByText(ERASED)).toBeVisible();
    await user.press(screen.getByRole('button', { name: UNDO }));
    await pass(300);

    expect(within(screen.getByTestId('answer-caption')).getByText(NOW)).toBeVisible();
    expect(screen.getByText(REPLY)).toBeVisible();
    await user.press(screen.getByTestId('answer-caption'));
    expect(rowNames()).toEqual([CURRENT, KEPT_TWO]);
  });

  it('is not offered when the conversation held only a question on its way, which nothing can bring back', async () => {
    const user = await openMain();
    await ask(user, FIRST, 100);

    await user.press(screen.getByTestId('answer-caption'));
    await user.press(list().getByRole('button', { name: TRASH }));
    await pass(300);

    expect(screen.getByText(ERASED)).toBeVisible();
    expect(screen.queryByRole('button', { name: UNDO })).toBeNull();
  });

  it('does not send again a question that was on its way', async () => {
    const user = await openMain();
    await ask(user, FIRST);
    await ask(user, SECOND, 100);
    const sent = server.received('POST /assistant/messages').length;

    await user.press(screen.getByTestId('answer-caption'));
    await user.press(list().getByRole('button', { name: TRASH }));
    await pass(300);
    await user.press(screen.getByRole('button', { name: UNDO }));
    await pass(1000);

    expect(server.received('POST /assistant/messages')).toHaveLength(sent);
    expect(within(screen.getByTestId('answer-caption')).getByText(FIRST)).toBeVisible();
    expect(screen.queryByText(SECOND)).toBeNull();
  });
});

// Rule 3. Partitions: a kept one undone in its place; the notice's 3 s passed. 모두 지우기 is
// `answer-question-list-branch`'s.
describe("되돌리기 after a kept conversation's trash", () => {
  it('brings a kept conversation back in its place in the list', async () => {
    const user = await keptAndCurrent();
    await user.press(screen.getByRole('button', { name: '답 닫기' }));
    await ask(user, OTHER);
    await user.press(screen.getByTestId('answer-caption'));
    const before = rowNames();

    await user.press(within(shadeOf(KEPT_TWO)).getByRole('button', { name: TRASH }));
    await pass(300);
    expect(rowNames()).not.toContain(KEPT_TWO);
    await user.press(screen.getByRole('button', { name: UNDO }));
    await pass(300);

    expect(rowNames()).toEqual(before);
  });

  it('is gone with the notice after 3 s, and the conversation stays erased', async () => {
    const user = await keptAndCurrent();

    await user.press(within(shadeOf(KEPT_TWO)).getByRole('button', { name: TRASH }));
    await pass(3500);

    expect(screen.queryByRole('button', { name: UNDO })).toBeNull();
    expect(rowNames()).toEqual([CURRENT]);
  });
});

// Rule 4. Partitions: the current conversation erased with one kept; ＋ 새 대화; nothing at all.
describe("the map's chip", () => {
  it('offers the most recent kept conversation once the current one is erased, and takes it up again', async () => {
    const user = await keptAndCurrent();

    await user.press(within(shadeOf(CURRENT)).getByRole('button', { name: TRASH }));
    await pass(3500);

    expect(screen.queryByRole('button', { name: /^지난 대화/u })).toBeNull();
    await user.press(screen.getByRole('button', { name: `이어서, ${SECOND}` }));
    expect(within(screen.getByTestId('answer-caption')).getByText(SECOND)).toBeVisible();
    expect(screen.queryByTestId('past-chats-scrim')).toBeNull();
  });

  it('offers the conversation ＋ 새 대화 left', async () => {
    const user = await openMain();
    await ask(user, FIRST);

    await user.press(screen.getByRole('button', { name: '새 대화' }));
    await pass(300);

    expect(screen.getByRole('button', { name: `이어서, ${FIRST}` })).toBeVisible();
    expect(screen.queryByRole('button', { name: /^지난 대화/u })).toBeNull();
  });

  it('is not there once no conversation is left', async () => {
    const user = await openMain();
    await ask(user, FIRST);

    await user.press(screen.getByTestId('answer-caption'));
    await user.press(list().getByRole('button', { name: TRASH }));
    await pass(3500);

    expect(screen.queryByTestId('past-chats')).toBeNull();
  });
});
