/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type { Place } from '@/api/types';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import { mapThings } from './support/answer-map';
import { PLACES } from './support/dining';
import type { FakeServer } from './support/fake-server';
import type { FakeLibrary } from './support/kwanjeong/fake-library';
import { askForCards, SEAT_CARD, startLibraryChat } from './support/library-chat';
import { layStage } from './support/lists';

// P06 ticket 157: the current conversation erased while a seat booked from it is on screen. The answer's scene goes
// with the conversation: its ticket, its mark on the map, and 길찾기 beside the input. The booking itself stays with
// the library: erasing asks nothing of it.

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

const KWANJEONG: Place = {
  id: 'p62-1',
  number: '62-1',
  name: '중앙도서관 관정관',
  latitude: 37.45903,
  longitude: 126.95247,
};
const BOOKED_MARK = /^관정 7층 열람실 · 17:00 · \d+번 · 예약됨$/u;

let server: FakeServer;
let library: FakeLibrary;

beforeEach(async () => {
  ({ server, library } = await startLibraryChat());
  server.on('GET /places', { status: 200, body: [...PLACES, KWANJEONG] });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('the current conversation erased with a booked seat on screen', () => {
  it('takes the answer and its mark off the map, cancels nothing, and leaves no chip', async () => {
    const { user } = await askForCards({ server, library }, [SEAT_CARD]);
    await layStage(390, 760);
    await pass(500);
    await user.press(within(screen.getByTestId('ai-input-beside')).getByRole('button', { name: '예약하기' }));
    await pass(500);
    expect(mapThings()).toContainEqual(expect.stringMatching(BOOKED_MARK));

    await user.press(screen.getByTestId('answer-caption'));
    await user.press(within(screen.getByTestId('question-list')).getByRole('button', { name: '이 대화 지우기' }));
    await pass(500);

    expect(screen.queryByTestId('answer-card')).toBeNull();
    expect(screen.queryByTestId('library-done')).toBeNull();
    expect(screen.queryByRole('button', { name: '길찾기' })).toBeNull();
    expect(mapThings().some((thing) => BOOKED_MARK.test(thing))).toBe(false);
    expect(screen.queryByTestId('past-chats')).toBeNull();
    expect(library.requestsTo('setCancelBooking')).toEqual([]);
  });
});
