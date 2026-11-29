/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { Dimensions } from 'react-native';
import { color, text } from '@/design-system';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerParty } from './support/party';
import { askMainServer, DINNER, INVITATION, PHONE_NOW } from './support/server';
import { CLASS_LATER, KEPT, TIMETABLE, TOMORROW_PARTY } from './support/today';

// 오늘 일정's rows (P06 tickets 76 and 78), against the fake main server on Tuesday 6 October 2026 at 13:00 in Korea.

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
  answerParty(server, {
    quests: [CLASS_LATER, DINNER, TOMORROW_PARTY],
    invitations: [INVITATION],
  });
  server.on('GET /notifications', { status: 200, body: KEPT });
  server.on('POST /notifications/read', { status: 204 });
  server.on('GET /timetable/classes', { status: 200, body: TIMETABLE });
  server.on('GET /places', { status: 200, body: [] });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

async function openToday(): Promise<User> {
  const user = await openMain();
  await user.press(screen.getByRole('tab', { name: /^오늘/u }));
  await pass(500);
  return user;
}

function section(name: string): ReturnType<typeof within> {
  return within(screen.getByTestId(`today-${name}`));
}

// The user (2026-11-29), on a phone whose font size is above the default: "19:00" wrapped to "19:0 / 0" in a column
// fixed at 44 (P06 ticket 76). The column follows the words, as wide as the phone's scale (capped at 1.3) makes them.
describe('오늘 일정 on a phone with larger words', () => {
  it('keeps each time on one line, in a column as wide as the scaled words', async () => {
    const window = Dimensions.get('window');
    Dimensions.set({ window: { ...window, fontScale: 1.3 } });
    try {
      await openToday();

      const time = section('day').getByText('20:10');
      expect(time).toHaveProp('numberOfLines', 1);
      expect(time).toHaveStyle({ width: 44 * 1.3 });
    } finally {
      Dimensions.set({ window });
    }
  });
});

// P06 ticket 78 (the user's choice 나, 2026-11-29): the time in the title's words, on the title's line, the kind word
// above the title.
describe('오늘 일정’s rows', () => {
  it('set the time as the title is set, on the title’s line under the kind word', async () => {
    await openToday();

    expect(section('day').getByText('20:10')).toHaveStyle({ ...text.label, color: color.ink });
    const line = section('day')
      .getAllByTestId('day-title-line')
      .find((each) => within(each).queryByText(DINNER.title) !== null);
    expect(line).toBeDefined();
    expect(within(line ?? screen.getByTestId('today-day')).getByText('20:10')).toBeVisible();
    expect(within(line ?? screen.getByTestId('today-day')).queryByText('파티')).toBeNull();
  });
});
