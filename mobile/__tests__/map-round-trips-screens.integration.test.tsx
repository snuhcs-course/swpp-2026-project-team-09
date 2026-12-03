/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { answerEvents, card, CAREER, openEvents, SEO_YEON_GOING } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerRoom, openRoom, PICNIC } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// "지도에서 보기 ›" under the 일정 of a Quest's room and of a 모집글 (P06-206, part 2): the Quest's or the 파티's card on
// the map, as a visit whose pill opens the room or the 모집글 again. Against the fake main server.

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

const ON_MAP = '지도에서 보기';

function mapCard(): ReturnType<typeof within> {
  return within(screen.getByTestId('map-card'));
}

describe("the room's 지도에서 보기", () => {
  it('opens the Quest’s card on the map, and its pill opens the room again', async () => {
    answerRoom(server, PICNIC);
    const user = await openRoom(PICNIC);

    await user.press(screen.getByRole('button', { name: ON_MAP }));
    await pass(500);

    expect(shownAddress()).toBe('/main');
    expect(mapCard().getByRole('header', { name: PICNIC.title })).toBeVisible();
    await user.press(screen.getByRole('button', { name: '퀘스트로 돌아가기' }));
    await pass(500);

    expect(shownAddress()).toBe(`/room/${PICNIC.id}`);
  });

  it('is not there for a Quest whose step has no place on the map', async () => {
    const unplaced = {
      ...PICNIC,
      subQuests: PICNIC.subQuests.map((step) => Object.assign({}, step, { place: null })),
    };
    answerRoom(server, unplaced);
    await openRoom(unplaced);

    expect(screen.getByTestId('plan-steps')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: ON_MAP })).toBeNull();
  });
});

describe("a 모집글's 지도에서 보기", () => {
  it('opens the 파티’s card on the map with the sheet out of sight, and its pill shows the 모집글 again', async () => {
    answerEvents(server);
    server.on('GET /quest-join-requests', { status: 200, body: [] });
    const user = await openEvents();
    await user.press(card(CAREER).getByRole('button', { name: /^(?:모집 중인 파티 \d|함께 갈 파티 찾기)$/u }));
    await pass(500);
    await user.press(screen.getByRole('button', { name: /^이서연/u }));
    await pass(500);

    await user.press(screen.getByRole('button', { name: ON_MAP }));
    await pass(500);

    expect(shownAddress()).toBe('/main');
    expect(mapCard().getByRole('header', { name: SEO_YEON_GOING.title })).toBeVisible();
    expect(screen.queryByRole('button', { name: ON_MAP })).toBeNull();
    await user.press(screen.getByRole('button', { name: '모집글로 돌아가기' }));
    await pass(500);

    expect(shownAddress()).toBe('/events');
    expect(screen.getByRole('button', { name: ON_MAP })).toBeVisible();
  });
});
