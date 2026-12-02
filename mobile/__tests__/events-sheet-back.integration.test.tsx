/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { holdBackButton } from './support/back';
import { answerEvents, card, CAREER, MY_CAREER, openEvents, SEO_YEON_GOING } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { submit } from './support/party-form';
import { askMainServer, DINNER, PHONE_NOW } from './support/server';

// Back from a screen that a sheet opened returns to that sheet, as it was (P06 ticket 167), against the fake main
// server: the 행사 tab's "모집 중인 파티" sheet, whose rows open a post or a room and whose 파티 모집 opens the form.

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

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const SHEET = /^모집 중인 파티 \d$/u;

// The 행사 tab with the sheet of CAREER's 파티 open, and where the app stood then.
async function openSheet(): Promise<{ user: Awaited<ReturnType<typeof openEvents>>; at: string }> {
  const user = await openEvents();
  await user.press(card(CAREER).getByRole('button', { name: /^(?:모집 중인 파티 \d|함께 갈 파티 찾기)$/u }));
  await pass(500);
  expect(screen.getByRole('header', { name: SHEET })).toBeVisible();
  return { user, at: shownAddress() };
}

describe('back from a screen the 모집 중인 파티 sheet opened', () => {
  it.each([
    ["another's post", /^이서연/u, `/post/${SEO_YEON_GOING.id}`],
    ["the User's own room", /^내 파티/u, `/room/${MY_CAREER.id}`],
    ['the party form from 파티 모집하기, left without posting', /^파티 모집하기$/u, `/party-form?eventId=${CAREER.id}`],
  ])('returns to the sheet from %s, which the sheet does not cover', async (_case, name, address) => {
    const back = holdBackButton();
    answerEvents(server, { quests: [DINNER, ...(address.startsWith('/room') ? [MY_CAREER] : [])] });
    server.on('GET /quest-join-requests', { status: 200, body: [] });
    server.on(`GET /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    server.on(`GET /quests/${MY_CAREER.id}/invitations`, { status: 200, body: [] });
    const { user, at } = await openSheet();

    await user.press(screen.getByRole('button', { name }));
    await pass(500);
    expect(shownAddress()).toBe(address);
    expect(screen.queryByRole('header', { name: SHEET })).toBeNull();

    expect(await back()).toBe(true);
    await pass(500);

    expect(shownAddress()).toBe(at);
    expect(screen.getByRole('header', { name: SHEET })).toBeVisible();
  });
});

// Left by another way than back, the sheet is closed: posting goes to the 파티 tab, and the 행사 tab is found as it
// would be with no sheet (PR 956's review).
describe('the 모집 중인 파티 sheet once its 파티 is posted', () => {
  it('is closed, and does not rise when the 행사 tab is pressed again', async () => {
    answerEvents(server, { quests: [DINNER] });
    server.on('GET /quest-join-requests', { status: 200, body: [] });
    server.on('POST /quests', { status: 201, body: MY_CAREER });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    const { user } = await openSheet();
    await user.press(screen.getByRole('button', { name: /^파티 모집하기$/u }));
    await pass(500);
    await user.type(screen.getByLabelText('제목'), '설명회 같이 가요');
    await user.type(screen.getByLabelText('본문'), '끝나고 저녁도 먹어요');
    await user.press(screen.getByRole('radio', { name: '진로 게시판' }));

    await user.press(submit('파티 모집하기'));
    await pass(500);
    expect(screen.getByRole('tab', { name: /^내 파티/u })).toBeSelected();
    await user.press(screen.getByRole('tab', { name: '행사' }));
    await pass(500);

    expect(screen.queryByRole('header', { name: SHEET })).toBeNull();
  });
});
