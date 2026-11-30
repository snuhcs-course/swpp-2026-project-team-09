/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import * as mapLayers from '@/storage/map-layers';
import { pass, screen } from './support/app';
import { type FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { LAYERS } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { press } from './support/markers';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer } from './support/server';
import { answerShuttle, GATE, lineDashes, shown, stopMarker, toggleShuttle } from './support/shuttle';

// The shuttle layer's notice and its tile outside the service hours (P06 ticket 157), against the fake main server and
// the fake socket server, on a phone that asks for less motion.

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

const NOT_IN_SERVICE = '지금은 셔틀버스가 운행하지 않아요 · 평일 08:00–21:00';

let server: FakeServer;

async function start(now: Date): Promise<void> {
  jest.useFakeTimers({ now });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerShuttle(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
}

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// In Korea's time.
function korea(instant: string): Date {
  return new Date(`${instant}+09:00`);
}

const SATURDAY_NOON = korea('2026-10-10T12:00:00');
const KEPT_ON = { dining: false, shuttle: true, study: false };

function shuttleTile(): ReturnType<typeof within> {
  return within(screen.getByRole('togglebutton', { name: /^셔틀버스/u }));
}

// The notice says the shuttle is not in service only when the User turns the layer on by hand outside the hours: never
// at the app's start with the layer left on, never when the hours end, never after a fetch recovers.
describe('the notice outside the service hours', () => {
  it.each([
    ['on a Saturday at noon', SATURDAY_NOON],
    ['on a weekday at 07:59', korea('2026-10-06T07:59:00')],
    ['on a weekday at 21:00', korea('2026-10-06T21:00:00')],
  ])('says once that the shuttle is not in service when the layer is turned on by hand %s', async (_when, now) => {
    await start(now);
    const user = await openMain();

    await toggleShuttle(user);

    expect(screen.getAllByText(NOT_IN_SERVICE)).toHaveLength(1);
    expect(lineDashes().length).toBeGreaterThan(0);
    expect(shown(stopMarker(GATE))).toBe(true);
    await pass(3000);
    expect(screen.queryByText(NOT_IN_SERVICE)).toBeNull();
    expect(shown(stopMarker(GATE))).toBe(true);
  });

  it('says nothing when the app starts with the layer left on', async () => {
    await start(SATURDAY_NOON);
    jest.spyOn(mapLayers, 'readMapLayers').mockResolvedValue(KEPT_ON);

    await openMain();
    // Each look comes before a notice that showed would have gone.
    await pass(1000);
    expect(screen.queryByText(NOT_IN_SERVICE)).toBeNull();
    await pass(1000);
    expect(screen.queryByText(NOT_IN_SERVICE)).toBeNull();
    await pass(4000);

    expect(lineDashes().length).toBeGreaterThan(0);
    expect(screen.queryByText(NOT_IN_SERVICE)).toBeNull();
  });

  it.each([
    ['at 08:00', korea('2026-10-06T08:00:00')],
    ['at 20:59', korea('2026-10-06T20:59:00')],
  ])('says nothing when the layer is turned on in the hours, on a weekday %s', async (_when, now) => {
    await start(now);
    const user = await openMain();

    await toggleShuttle(user);

    expect(lineDashes().length).toBeGreaterThan(0);
    expect(screen.queryByText(NOT_IN_SERVICE)).toBeNull();
  });
});

describe("the shuttle's tile as the clock passes the end of the hours", () => {
  it('says nothing when the hours end while the layer is on, and the tile reads 운행 종료 for ON', async () => {
    await start(korea('2026-10-06T20:59:40'));
    const user = await openMain();
    await toggleShuttle(user);
    await press(user, LAYERS);
    expect(shuttleTile().getByText('ON')).toBeVisible();

    await pass(25_000);

    expect(screen.queryByText(NOT_IN_SERVICE)).toBeNull();
    expect(shuttleTile().getByText('운행 종료')).toBeVisible();
    expect(shuttleTile().queryByText('ON')).toBeNull();
  });

  it('reads 운행 종료 for OFF too, by the clock alone, with nothing asked of the main server', async () => {
    await start(korea('2026-10-06T20:59:40'));
    const user = await openMain();
    await press(user, LAYERS);
    expect(shuttleTile().getByText('OFF')).toBeVisible();

    await pass(25_000);

    expect(shuttleTile().getByText('운행 종료')).toBeVisible();
    expect(server.received('GET /shuttle')).toHaveLength(0);
    expect(server.received('GET /shuttle/vehicles')).toHaveLength(0);
  });
});
