/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { activationBox, answer, answerRoom, ME_HOLDER, openRoom, PICNIC } from './support/room';
import { askMainServer, JI_WOO, MIN_JUN, PHONE_NOW } from './support/server';

// P06 ticket 90 (the user's phone, 2026-11-30): the room cleaned. No fact twice, the steps as numbered rows that open
// the shared sheet, 파티 활성화 that says why it cannot be turned on, no "?", and 친구 초대 and 없애기 in plain sight.
// P06 ticket 198 made it a room to read: the steps' sheet, the pencil, 파티 설정's sheet and the red last row left it
// for 퀘스트 수정 and the ⋮ (`room-view-only`). Against the fake main server.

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

const [MEET, PICNIC_STEP] = PICNIC.subQuests;
if (MEET === undefined || PICNIC_STEP === undefined) {
  throw new Error('PICNIC has two steps');
}

// A Quest of one step, untimed and unplaced, whose name is the Quest's title (the user's "사진용").
const ONE_STEP = {
  ...PICNIC,
  title: '사진용',
  subQuests: [{ ...MEET, title: '사진용', startsAt: null, endsAt: null, place: null }],
};

// Every step behind: nothing ahead to turn the Party on for.
const ALL_OVER = {
  ...PICNIC,
  subQuests: PICNIC.subQuests.map((step) => ({ ...step, ended: true })),
};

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

// The scroll view that holds a node, or null for one pinned outside it.
function scrollOf(node: ReturnType<typeof screen.getByRole>): unknown {
  let at = node.parent;
  while (at !== null && at.type !== 'RCTScrollView') {
    at = at.parent;
  }
  return at;
}

function plan(): ReturnType<typeof within> {
  return within(screen.getByLabelText('일정'));
}

describe('the head', () => {
  it('with one step, has no summary line: its 일정 row alone says it, named by its title (P06 ticket 197)', async () => {
    answerRoom(server, ONE_STEP);
    await openRoom(ONE_STEP);

    expect(screen.queryByTestId('room-summary')).toBeNull();
    expect(screen.getAllByText('시간 미정 · 장소 미정')).toHaveLength(1);
    expect(plan().getByText('시간 미정 · 장소 미정')).toBeVisible();
    // A step's row is named by its title even when it is the Quest's own (P06 ticket 197).
    expect(screen.getAllByText('사진용')).toHaveLength(2);
    expect(plan().getByText('사진용')).toBeVisible();
  });

  it('with several, has no summary line either: the 일정 says the day once, and the maker has no time', async () => {
    answerRoom(server);
    await openRoom();

    expect(screen.queryByTestId('room-summary')).toBeNull();
    expect(plan().getByText('오늘 · 10월 6일 (화)')).toBeVisible();
    expect(screen.getAllByText('17:40 · 301동 앞')).toHaveLength(1);
    expect(screen.queryByText(/시간 전|방금/u)).toBeNull();
    expect(screen.getByText('공개 파티')).toBeVisible();
  });
});

describe('일정', () => {
  it('lists numbered rows with one grey line each, a step with its end as "18:00–20:00"', async () => {
    answerRoom(server);
    await openRoom();

    expect(plan().getByText('18:00–20:00 · 자하연')).toBeVisible();
    expect(plan().getByTestId('step-round-now')).toBeVisible();
    expect(plan().queryByLabelText('일정 삭제')).toBeNull();
  });
});

describe('파티 활성화', () => {
  it('has no "?" and, since P06 ticket 198, no caption: its question says what it does', async () => {
    answerRoom(server);
    await openRoom();

    expect(activationBox().queryByText('켜면 참여한 멤버끼리만 지도에서 서로의 위치를 봐요')).toBeNull();
    expect(screen.queryByLabelText(/도움말$/u)).toBeNull();
  });

  it('with no step ahead, is faint and says why before any press', async () => {
    answerRoom(server, ALL_OVER);
    await openRoom(ALL_OVER);

    expect(activationBox().getByRole('button', { name: '파티 활성화' })).toBeDisabled();
    expect(activationBox().getByText('남은 일정이 없어서 켤 수 없어요')).toBeVisible();
  });
});

describe('what stays in sight', () => {
  it('ends the members with the empty seat "친구 초대", which invites a Friend not yet in', async () => {
    answerRoom(server);
    server.on('GET /friends', { status: 200, body: [MIN_JUN, JI_WOO] });
    server.on(`POST /quests/${PICNIC.id}/invitations`, { status: 204 });
    const user = await openRoom();

    await user.press(within(screen.getByLabelText('멤버')).getByRole('button', { name: '친구 초대 · 1자리 남음' }));
    await user.press(screen.getByRole('checkbox', { name: JI_WOO.name }));
    await answer(user, '1명 초대');

    expect(server.received(`POST /quests/${PICNIC.id}/invitations`).map(({ body }) => body)).toEqual([
      { userId: JI_WOO.id },
    ]);
  });
});

describe('changing the head', () => {
  it('opens the 파티 form filled with the Quest from the ⋮’s 수정하기, titled 퀘스트 수정', async () => {
    answerRoom(server);
    server.on(`GET /quests/${PICNIC.id}`, { status: 200, body: PICNIC });
    const user = await openRoom();

    await user.press(screen.getByRole('button', { name: '더보기' }));
    await user.press(screen.getByRole('menuitem', { name: '수정하기' }));
    await pass(500);

    expect(shownAddress()).toBe(`/party-form?questId=${PICNIC.id}`);
    expect(screen.getByRole('header', { name: '퀘스트 수정' })).toBeVisible();
    expect(screen.getByLabelText('제목')).toHaveDisplayValue(PICNIC.title);
  });
});

describe('what is pinned and what is last', () => {
  it('pins 파티 활성화 under the page, outside the scroll', async () => {
    answerRoom(server);
    await openRoom();

    expect(scrollOf(activationBox().getByRole('button', { name: '파티 활성화' }))).toBeNull();
  });

  it('has no danger row in the scroll: 삭제하기 is in the ⋮ (P06 ticket 198)', async () => {
    answerRoom(server);
    await openRoom();

    expect(screen.queryByTestId('room-end')).toBeNull();
    expect(screen.queryByText('삭제하기')).toBeNull();
  });
});

// The action words a room shows its Leader: no noun that turns on the kind, so nothing flips when a Friend joins.
async function actionWords(quest: typeof PICNIC): Promise<string[]> {
  answerRoom(server, quest);
  const user = await openRoom(quest);
  await user.press(screen.getByRole('button', { name: '더보기' }));
  return [
    screen.queryByRole('header', { name: '퀘스트' }) === null ? '' : '퀘스트',
    screen.getByTestId('room-settings').props.accessibilityLabel,
    screen.getByTestId('room-end').props.accessibilityLabel,
  ].map((label: unknown) => String(label).replace(/ (비공개|공개) · \d명$/u, ''));
}

// One room per test: a second room pushed in the same render is no route the test's router has.
describe('the words of the room, the same for every kind (P06 ticket 90)', () => {
  it.each([
    [
      'a Quest taken alone',
      { ...PICNIC, joinPolicy: 'closed' as const, takenAlone: true, capacity: 1, holders: [ME_HOLDER] },
      '혼자',
    ],
    ['a 파티', { ...PICNIC, id: '9a7e0c1d-0000-4f00-8000-0000000a0099', joinPolicy: 'closed' as const }, '비공개 파티'],
  ])('shows %s the same 퀘스트, 파티 설정 and 삭제하기, the kind only on the chip', async (_kind, quest, chip) => {
    const words = await actionWords(quest);

    expect(screen.getByTestId('room-kind')).toHaveTextContent(chip);
    expect(words).toEqual(['퀘스트', '파티 설정', '삭제하기']);
  });
});
