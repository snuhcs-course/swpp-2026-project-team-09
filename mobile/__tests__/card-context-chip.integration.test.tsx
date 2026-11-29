/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerDining, JAHAYEON, STUDENT_CENTRE } from './support/dining';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { hideKeyboard, KEYBOARD, showKeyboard } from './support/keyboard';
import { AI_INPUT, LAYERS, SEND } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { press } from './support/markers';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// P06 ticket 85 (the user, 2026-11-29: "진행해봐" on the card-to-AI proposal): a card on the everyday map is the chat's
// context. While it is open the input asks about it; once the input takes the focus the card folds into a chip over
// the input, like an attached file, and the examples over the keyboard are the ones that fit it. The question goes to
// the Assistant with the card named in front, and the answer's caption shows the kind's square and the User's own
// words. ✕ drops it. Against the fake main server, with a 식당's card: 학생회관식당.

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

const NAME = '학생회관식당';
const REPLY = {
  text: '오늘 점심은 제육볶음이에요.',
  mapButtons: [],
  cards: [],
  proposal: null,
  answer: null,
  lookup: null,
};

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  server.on('GET /quests', { status: 200, body: [] });
  answerDining(server);
  server.on('POST /assistant/messages', { status: 200, body: REPLY });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

// The main screen with 학생회관식당's card open.
async function diningCardOpen(): Promise<User> {
  const user = await openMain();
  await press(user, LAYERS);
  await user.press(screen.getByRole('togglebutton', { name: /^식당/u }));
  await press(user, '편의기능 레이어 닫기');
  await pass(500);
  await press(user, STUDENT_CENTRE);
  return user;
}

// The input takes the focus, and the keyboard comes up.
async function focusInput(): Promise<void> {
  await fireEvent(screen.getByLabelText(AI_INPUT), 'focus');
  await showKeyboard(KEYBOARD);
}

describe('An open card on the map', () => {
  it('is what the input asks about', async () => {
    await diningCardOpen();

    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('placeholder', `${NAME}에 대해 물어보세요`);
  });

  it('folds into the chip over the input once the input takes the focus, with the examples that fit it', async () => {
    await diningCardOpen();

    await focusInput();

    expect(screen.queryByTestId('map-card')).toBeNull();
    expect(screen.getByTestId('context-chip')).toHaveTextContent(NAME);
    expect(within(screen.getByTestId('context-chip')).getByTestId('kind-square-dining')).toBeVisible();
    expect(screen.getByRole('button', { name: '오늘 메뉴 뭐야?' })).toBeVisible();
    expect(screen.getByRole('button', { name: '지금 열었어?' })).toBeVisible();
    expect(screen.queryByRole('button', { name: '배고파' })).toBeNull();
  });
});

// PR 836's review: the chip stands only while the keyboard is up, so that it never lies over the lines and buttons
// above the input; the keyboard coming up with no focus to tell (Android's back button left the focus in the field)
// folds the card as the focus does; the field leaves room for the words in front of the User's.
describe('The keyboard with a card attached', () => {
  it('takes the chip away when it goes down, and the input still names the card', async () => {
    await diningCardOpen();
    await focusInput();

    await hideKeyboard();

    expect(screen.queryByTestId('context-chip')).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('placeholder', `${NAME}에 대해 물어보세요`);
  });

  // Android's back button puts the keyboard down and leaves the focus in the field: the next tap brings the keyboard up
  // with no focus to tell, and the card open meanwhile folds.
  it('folds the card opened after it went down with the focus kept, when it comes up again', async () => {
    const user = await diningCardOpen();
    await focusInput();
    await hideKeyboard();
    await press(user, STUDENT_CENTRE);
    expect(screen.getByTestId('map-card')).toBeVisible();

    await showKeyboard(KEYBOARD);

    expect(screen.queryByTestId('map-card')).toBeNull();
    expect(screen.getByTestId('context-chip')).toHaveTextContent(NAME);
  });

  // PR 836's review: the keyboard of another field (a form, a search) leaves the map's open card alone.
  it('leaves the open card to the keyboard of another field', async () => {
    await diningCardOpen();

    await showKeyboard(KEYBOARD);

    expect(screen.getByTestId('map-card')).toBeVisible();
    expect(screen.queryByTestId('context-chip')).toBeNull();
  });
});

describe('The hint and the field with a card attached', () => {
  // PR 836's review: on the map the hint names the open card, which the next focus attaches, before the one attached.
  it('names the card opened after another was attached', async () => {
    const user = await diningCardOpen();
    await focusInput();
    await hideKeyboard();

    await press(user, JAHAYEON);

    const hint: unknown = screen.getByLabelText(AI_INPUT).props.placeholder;
    expect(hint).toMatch(/에 대해 물어보세요$/u);
    expect(hint).not.toContain(NAME);
  });

  it('leaves the field the room the words in front take', async () => {
    await diningCardOpen();
    await focusInput();

    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('maxLength', 1000 - `「${NAME}」(식당)에 대해: `.length);
  });
});

describe('A question about the attached card', () => {
  it('goes with the card named in front, and its caption shows the kind’s square and the User’s own words', async () => {
    const user = await diningCardOpen();
    await focusInput();

    await user.type(screen.getByLabelText(AI_INPUT), '지금 열었어?');
    await user.press(screen.getByRole('button', { name: SEND }));
    await hideKeyboard();
    await pass(500);

    const [sent] = server.received('POST /assistant/messages');
    expect(sent?.body).toMatchObject({ messages: [{ role: 'user', text: `「${NAME}」(식당)에 대해: 지금 열었어?` }] });
    const caption = screen.getByTestId('answer-caption');
    expect(caption).toHaveTextContent('지금 열었어?');
    expect(caption).not.toHaveTextContent(NAME, { exact: false });
    expect(within(caption).getByTestId('kind-square-dining')).toBeVisible();
  });
});

describe('The chip’s ✕', () => {
  it('drops the card: the input asks about anything again, and a question goes as typed', async () => {
    const user = await diningCardOpen();
    await focusInput();

    await user.press(screen.getByRole('button', { name: `${NAME} 떼기` }));

    expect(screen.queryByTestId('context-chip')).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('placeholder', '무엇이든 물어보세요');
    await user.type(screen.getByLabelText(AI_INPUT), '배고파');
    await user.press(screen.getByRole('button', { name: SEND }));
    await pass(500);
    expect(server.received('POST /assistant/messages')[0]?.body).toMatchObject({
      messages: [{ role: 'user', text: '배고파' }],
    });
  });
});

describe('The chip’s body', () => {
  it('opens the card again', async () => {
    const user = await diningCardOpen();
    await focusInput();

    await user.press(screen.getByRole('button', { name: `${NAME}, 카드 다시 보기` }));

    expect(screen.getByTestId('map-card')).toHaveTextContent(NAME, { exact: false });
  });
});
