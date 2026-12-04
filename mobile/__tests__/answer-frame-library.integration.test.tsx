/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { STUDY_BUILDINGS } from '@/api/mock/data/study-spaces';
import { markLibraryLoggedIn } from '@/library/flag';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import type { FakeServer } from './support/fake-server';
import type { FakeLibrary } from './support/kwanjeong/fake-library';
import { pressIn, SEAT_CARD, startLibraryChat } from './support/library-chat';
import { AI_INPUT, LAYERS } from './support/lists';
import { openMain } from './support/main';
import { press, zoomIn } from './support/markers';

// The library's cards and 관정관's 좌석 현황 with the answer frame (P02 ticket 01), against the fake main server and
// the fake library.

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

const KWANJEONG = '공부공간 · 관정관';

let server: FakeServer;
let library: FakeLibrary;

beforeEach(async () => {
  ({ server, library } = await startLibraryChat());
  server.on('GET /study-spaces', { status: 200, body: STUDY_BUILDINGS });
  await markLibraryLoggedIn();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function card(): ReturnType<typeof within> {
  return within(screen.getByTestId('answer-card'));
}

// Partitions: an answer with a library card, asked from the bar; the Assistant asked by a card on the map.
describe('a library card in the frame', () => {
  it('offers the seat with its buttons, and 예약하기 books it and adds the done message to the card', async () => {
    const body = { text: '카드에서 확인해 주세요.', mapButtons: [], cards: [SEAT_CARD], proposal: null };
    server.on('POST /assistant/messages', { status: 200, body });
    const user = await openMain();
    await user.type(screen.getByLabelText(AI_INPUT), '관정 7층 열람실 17시에 한 시간 예약해줘');
    await user.press(screen.getByRole('button', { name: '보내기' }));
    await pass(500);
    const seat = within(card().getByTestId(`library-book-${SEAT_CARD.library.key}`));
    expect(seat.getByText('7193번')).toBeVisible();

    await pressIn(seat, '예약하기');

    expect(library.writes()).toHaveLength(1);
    expect(card().getByLabelText(/^예약됨 · /u)).toBeVisible();
  });
});

describe("관정관's 좌석 현황", () => {
  // The press is the app's own turn, and nothing goes to the Assistant (P06 ticket 135).
  it("shows the seats in the app's own turn in the frame, not the chat sheet, and asks the Assistant nothing", async () => {
    const user = await openMain();
    await press(user, LAYERS);
    await user.press(screen.getByRole('togglebutton', { name: /^공부공간/u }));
    await press(user, '편의기능 레이어 닫기');
    await pass(500);
    await zoomIn(user, 2);
    await press(user, KWANJEONG);
    await pass(500);

    await user.press(within(screen.getByTestId('map-card')).getByRole('button', { name: '좌석 현황' }));
    await pass(500);

    expect(server.received('POST /assistant/messages')).toEqual([]);
    expect(within(screen.getByTestId('answer-caption')).getByText('관정관 좌석 현황')).toBeVisible();
    expect(card().getByText('관정관 7층 7A 열람실 2 구역 좌석 현황이에요.')).toBeVisible();
    expect(screen.queryByTestId('chat-sheet')).toBeNull();
  });
});
