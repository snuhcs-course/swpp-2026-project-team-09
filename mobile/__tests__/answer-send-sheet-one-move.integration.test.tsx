/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent } from '@testing-library/react-native';
import { StyleSheet, type ViewStyle } from 'react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { hideKeyboard, KEYBOARD, showKeyboard } from './support/keyboard';
import { AI_INPUT, layStage } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// P06 ticket 111, the user's phone: as a question was sent with the keyboard up, the answer's sheet stood for a moment
// at about its middle step, then dropped to low. Android tells of the keyboard going down only once it is down, so the
// sheet kept the keyboard's room and stood over the empty place. Here the keyboard's going down is told late, after the
// waiting content is laid out, as on the phone: from the send on, the sheet stands at low in one move.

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

const REPLY = '오늘 학생회관식당 점심은 제육볶음이에요.';
// The sheet's low top over the stage's bottom with the keyboard down, on this stage: the input's room and low's step.
// 208: Main's 204 and the 4 more over the footer, OPEN_EDGE 16 for 12, while low keeps two lines (P06 ticket 187).
const LOW_TOP = 208;

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  server.on('POST /assistant/messages', {
    status: 200,
    body: { text: REPLY, mapButtons: [], cards: [], proposal: null },
    afterMs: 1000,
  });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

function styleOf(found: ReturnType<typeof screen.getByTestId>): ViewStyle {
  const style: unknown = found.props.style;
  return StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
}

// The sheet's top edge over the stage's bottom: the room it keeps for the input, and its content's room less how far
// it stands under its laid-out place.
function sheetTop(): number {
  const sheet = screen.getByTestId('answer-card');
  const { transform } = styleOf(sheet);
  const shift: unknown = Array.isArray(transform) ? transform.at(-1) : undefined;
  const under = typeof shift === 'object' && shift !== null && 'translateY' in shift ? Number(shift.translateY) : NaN;
  const inner = sheet.children[0];
  const barRoom = typeof inner === 'object' ? Number(styleOf(inner).paddingBottom) : NaN;
  const room = Number(styleOf(screen.getByTestId('answer-card-content')).height);
  return barRoom + room - under;
}

async function layParts(height: number): Promise<void> {
  await fireEvent(screen.getByTestId('answer-card-parts'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height } },
  });
}

async function send(user: User, words: string): Promise<void> {
  await user.type(screen.getByLabelText(AI_INPUT), words);
  await user.press(screen.getByRole('button', { name: '보내기' }));
}

// The sheet's top after each step from the send to the reply laid out, the keyboard's going down told after the
// waiting content is laid out, as Android tells it.
async function topsFromSend(user: User, words: string, keyboardUp: boolean): Promise<number[]> {
  const tops: number[] = [];
  await send(user, words);
  tops.push(sheetTop());
  await layParts(80);
  tops.push(sheetTop());
  if (keyboardUp) {
    await hideKeyboard();
    tops.push(sheetTop());
  }
  await pass(1200);
  await layParts(300);
  tops.push(sheetTop());
  return tops;
}

async function answered(): Promise<User> {
  const user = await openMain();
  await layStage(390, 760);
  await send(user, '배고파');
  await pass(1200);
  await layParts(300);
  return user;
}

// Partitions: the first question and a follow-up; the keyboard up and down as it is sent.
describe('the sheet as a question is sent', () => {
  it('goes to low in one move for a follow-up sent with the keyboard up', async () => {
    const user = await answered();
    await showKeyboard(KEYBOARD);
    await layParts(120);
    const typing = sheetTop();

    const tops = await topsFromSend(user, '더 보여 줘', true);

    expect(typing).toBeGreaterThan(LOW_TOP);
    expect(tops).toEqual([LOW_TOP, LOW_TOP, LOW_TOP, LOW_TOP]);
  });

  it('stays at low for a follow-up sent with the keyboard down', async () => {
    const user = await answered();
    expect(sheetTop()).toBe(LOW_TOP);

    const tops = await topsFromSend(user, '더 보여 줘', false);

    expect(tops).toEqual([LOW_TOP, LOW_TOP, LOW_TOP]);
  });

  it('first stands at low for the first question sent with the keyboard up', async () => {
    const user = await openMain();
    await layStage(390, 760);
    await showKeyboard(KEYBOARD);

    const tops = await topsFromSend(user, '배고파', true);

    expect(tops).toEqual([LOW_TOP, LOW_TOP, LOW_TOP, LOW_TOP]);
  });

  it('first stands at low for the first question sent with the keyboard down', async () => {
    const user = await openMain();
    await layStage(390, 760);

    const tops = await topsFromSend(user, '배고파', false);

    expect(tops).toEqual([LOW_TOP, LOW_TOP, LOW_TOP]);
  });
});
