/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import type { FakeServer } from './support/fake-server';
import type { FakeLibrary } from './support/kwanjeong/fake-library';
import { askForCards, bookingRow, inCard, pressIn, SEAT_CARD, startLibraryChat } from './support/library-chat';

// 오늘's 예약 after a seat booked in the chat (P06-125), against the fake main server and the fake library, on Monday
// 2 November 2026 at 16:00 in Korea. One read that meets "session ended" while the site's session works no longer logs
// the app out of the library. The fake answers the booking's read back with `sessionEnded`, as the call script answers
// a reply that is not JSON.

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

const LOGIN_LINE = '관정도서관에 로그인하면 예약이 보여요';
const SEAT_TICKET = '예약됨 · 오늘 17:00–18:00, 7층 열람실, 좌석 7193번';

let server: FakeServer;
let library: FakeLibrary;

beforeEach(async () => {
  ({ server, library } = await startLibraryChat());
  server.on('GET /notifications', { status: 200, body: [] });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function bookings(): ReturnType<typeof within> {
  return within(screen.getByTestId('today-bookings'));
}

// 예약하기 on the chat's seat card, which the site then lists, then 오늘.
async function bookInChatThenToday(): Promise<void> {
  library.addBooking(bookingRow());
  const { user } = await askForCards({ server, library }, [SEAT_CARD]);
  await pressIn(inCard(`library-book-${SEAT_CARD.library.key}`), '예약하기');
  await pass(500);
  expect(library.writes()).toHaveLength(1);
  await user.press(screen.getByRole('button', { name: '답 닫기' }));
  await pass(500);
  await user.press(screen.getByRole('tab', { name: /^오늘/u }));
  await pass(500);
}

it('lists the booked seat when its read back met a reply that was not JSON once', async () => {
  library.answerNextTo('getMyBookingList', 'sessionEnded');

  await bookInChatThenToday();

  const tickets = bookings()
    .getAllByTestId('booked-ticket')
    .map((ticket) => String(ticket.props.accessibilityLabel));
  expect(tickets).toEqual([SEAT_TICKET]);
  expect(bookings().queryByText(LOGIN_LINE)).toBeNull();
});

it('asks for the login when the session really ended', async () => {
  library.answerNextTo('getMyBookingList', 'sessionEnded', 'sessionEnded');

  await bookInChatThenToday();

  expect(bookings().getByText(LOGIN_LINE)).toBeVisible();
  expect(bookings().queryByTestId('booked-ticket')).toBeNull();
});
