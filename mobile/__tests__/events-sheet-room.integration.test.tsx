/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { space } from '@/design-system';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerEvents, card, CAREER, MY_CAREER, openEvents } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { askMainServer, DINNER, PHONE_NOW } from './support/server';

// P06 ticket 130 and 126, the user's report on the 행사 tab (2026-11-30): the room under a sheet's head. The 모집 중인 파티
// sheet's rows start at the head's rule and run from side to side, their words 20 in; a sheet whose content needs room,
// the event's detail, keeps the room under the rule and at its sides.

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

type Host = ReturnType<typeof screen.getByTestId>;

const SIDES = ['paddingHorizontal', 'paddingLeft', 'padding', 'marginHorizontal', 'marginLeft', 'margin'] as const;

// The left padding and margin a style gives, an array of styles too.
function sideOf(style: unknown): number {
  if (Array.isArray(style)) {
    return style.reduce<number>((sum, one: unknown) => sum + sideOf(one), 0);
  }
  if (typeof style !== 'object' || style === null) {
    return 0;
  }
  return SIDES.reduce((sum, key) => {
    const value: unknown = Reflect.get(style, key);
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);
}

// How far `element` stands in from the sheet's left side: the left padding and margin of everything between it and the
// sheet's body, `element` itself left out.
function inset(element: Host): number {
  let total = 0;
  for (let at: Host | null = element.parent; at !== null && at.props.testID !== 'sheet-body'; at = at.parent) {
    // A scroll's room is its content's, which the jest ScrollView keeps apart from its own style.
    const style: unknown = at.props.style;
    const content: unknown = at.props.contentContainerStyle;
    total += sideOf(style) + sideOf(content);
  }
  return total;
}

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
  answerEvents(server, { quests: [DINNER, MY_CAREER] });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('the 모집 중인 파티 sheet', () => {
  it("starts its first row, the User's own, right at the head's rule", async () => {
    const user = await openEvents();

    await user.press(card(CAREER).getByRole('button', { name: /^모집 중인 파티 \d$/u }));
    await pass(500);

    expect(screen.getByTestId('sheet-body')).toHaveStyle({ paddingTop: 0 });
  });

  // The user: "눌렀을 때 음영이 양옆이 짤리는게 아쉽긴 한데".
  // The button stands on the footer floor, 16 in from each side as every floor's (P06-187).
  it("runs a row's ground from side to side, its words 20 in and the button 16", async () => {
    const user = await openEvents();

    await user.press(card(CAREER).getByRole('button', { name: /^모집 중인 파티 \d$/u }));
    await pass(500);

    const row = screen.getByRole('button', { name: /^내 파티 1\/1명/u });
    expect(inset(row)).toBe(0);
    expect(inset(within(row).getByText(MY_CAREER.title))).toBe(space[5]);
    expect(inset(screen.getByRole('button', { name: '파티 모집' }))).toBe(space[4]);
  });
});

describe("the event's detail sheet", () => {
  it('keeps the room under the rule and at its sides', async () => {
    const user = await openEvents();

    await user.press(screen.getByTestId(`event-${CAREER.id}`));
    await pass(500);

    expect(screen.getByTestId('sheet-body')).toHaveStyle({ paddingTop: space[3] });
    expect(inset(screen.getByTestId('event-description'))).toBe(space[5]);
  });
});
