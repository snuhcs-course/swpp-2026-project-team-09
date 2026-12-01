/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, within } from '@testing-library/react-native';
import { color } from '@/design-system';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { hideKeyboard, KEYBOARD, showKeyboard } from './support/keyboard';
import { AI_INPUT, SEND } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { press } from './support/markers';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, MIN_JUN, PHONE_NOW } from './support/server';

// P06 ticket 137 (the user, 2026-12-01): with a Friend's card open on the everyday map, the input taking the focus closes
// the card as before and holds the Friend's mention "@이름 ", exactly as "@" and a pick from the list put it: the same
// colour, the same `context.mentions` entry, and one backspace takes it away whole. Words already in the field stay and
// get no mention. Against the fake main server, with 김민준's card.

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

const MENTION = `@${MIN_JUN.name}`;

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  server.on('GET /quests', { status: 200, body: [] });
  server.on('POST /assistant/messages', {
    status: 200,
    body: { text: '좋아요.', mapButtons: [], cards: [], proposal: null },
  });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

async function friendCardOpen(user: User): Promise<void> {
  await press(user, MIN_JUN.name);
  expect(screen.getByTestId('map-card')).toBeVisible();
}

// The input takes the focus, and the keyboard comes up.
async function focusInput(): Promise<void> {
  await fireEvent(screen.getByLabelText(AI_INPUT), 'focus');
  await showKeyboard(KEYBOARD);
}

describe('The input taking the focus with a Friend’s card open', () => {
  it('closes the card and holds the Friend’s mention, in the Friend colour, sent with their id', async () => {
    const user = await openMain();
    await friendCardOpen(user);

    await focusInput();

    expect(screen.queryByTestId('map-card')).toBeNull();
    expect(screen.queryByTestId('context-chip')).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).toHaveTextContent(`${MENTION} `);
    expect(screen.getByText(MENTION)).toHaveStyle({ color: color.friend });
    // Words typed after the mention, as the field reports them: its whole text.
    await fireEvent.changeText(screen.getByLabelText(AI_INPUT), `${MENTION} 내일 뭐해?`);
    await user.press(screen.getByRole('button', { name: SEND }));
    await pass(500);
    const [sent] = server.received('POST /assistant/messages');
    expect(sent?.body).toMatchObject({
      context: { mentions: [{ userId: MIN_JUN.id, name: MIN_JUN.name }] },
      messages: [{ role: 'user', text: `${MENTION} 내일 뭐해?` }],
    });
  });

  it('lets one backspace take the mention away whole', async () => {
    const user = await openMain();
    await friendCardOpen(user);
    await focusInput();

    await fireEvent.changeText(screen.getByLabelText(AI_INPUT), MENTION);

    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('value', '');
  });
});

describe('The input taking the focus, with no mention put in', () => {
  it('keeps the words already in the field', async () => {
    const user = await openMain();
    await user.type(screen.getByLabelText(AI_INPUT), '배고파');
    await hideKeyboard();
    await friendCardOpen(user);

    await focusInput();

    expect(screen.queryByTestId('map-card')).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('value', '배고파');
  });

  it('puts nothing in once the card was closed before the focus', async () => {
    const user = await openMain();
    await friendCardOpen(user);
    await user.press(within(screen.getByTestId('map-card')).getByRole('button', { name: '닫기' }));
    expect(screen.queryByTestId('map-card')).toBeNull();

    await focusInput();

    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('value', '');
  });
});
