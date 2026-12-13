/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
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
// Against the fake main server.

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
  it('with one step, has no summary line: its 일정 row alone says it, and the name is not said again', async () => {
    answerRoom(server, ONE_STEP);
    await openRoom(ONE_STEP);

    expect(screen.queryByTestId('room-summary')).toBeNull();
    expect(screen.getAllByText('시간 미정 · 장소 미정')).toHaveLength(1);
    expect(plan().getByText('시간 미정 · 장소 미정')).toBeVisible();
    // The title alone says 사진용: the step's row does not say it again.
    expect(screen.getAllByText('사진용')).toHaveLength(1);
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

  it('opens the sheet at a press on the row, whose foot deletes the step', async () => {
    answerRoom(server);
    server.on(`DELETE /quests/${PICNIC.id}/sub-quests/${PICNIC_STEP.id}`, { status: 204 });
    const user = await openRoom();

    await user.press(plan().getByRole('button', { name: /^2 피크닉/u }));
    const sheet = within(screen.getByTestId('step-sheet'));
    expect(sheet.getByText('일정 수정')).toBeVisible();
    expect(sheet.getByDisplayValue('피크닉')).toBeVisible();
    await answer(user, '일정 삭제');

    expect(server.received(`DELETE /quests/${PICNIC.id}/sub-quests/${PICNIC_STEP.id}`)).toHaveLength(1);
  });

  it('adds a step from "+ 일정 추가" in the same sheet, its two buttons side by side', async () => {
    answerRoom(server);
    const user = await openRoom();

    await user.press(plan().getByRole('button', { name: '일정 추가' }));
    const sheet = within(screen.getByTestId('step-sheet'));
    expect(sheet.getByRole('button', { name: '취소' })).toBeVisible();
    expect(sheet.getByRole('button', { name: '추가' })).toBeDisabled();
    expect(sheet.queryByText('일정 삭제')).toBeNull();
    expect(sheet.getByText('저장하면 다른 멤버에게 알림이 가요')).toBeVisible();
  });
});

describe('파티 활성화', () => {
  it('says what it does under it, with no "?"', async () => {
    answerRoom(server);
    await openRoom();

    expect(activationBox().getByText('켜면 참여한 멤버끼리만 지도에서 서로의 위치를 봐요')).toBeVisible();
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
  it('ends the members with "+ 친구 초대", which invites a Friend not yet in', async () => {
    answerRoom(server);
    server.on('GET /friends', { status: 200, body: [MIN_JUN, JI_WOO] });
    server.on(`POST /quests/${PICNIC.id}/invitations`, { status: 204 });
    const user = await openRoom();

    await user.press(within(screen.getByLabelText('멤버')).getByRole('button', { name: '친구 초대' }));
    await user.press(screen.getByRole('checkbox', { name: JI_WOO.name }));
    await answer(user, '1명 초대');

    expect(server.received(`POST /quests/${PICNIC.id}/invitations`).map(({ body }) => body)).toEqual([
      { userId: JI_WOO.id },
    ]);
  });
});

describe('changing the head', () => {
  it('opens the 파티 form filled with the Quest from the pencil after the title, titled 퀘스트 수정', async () => {
    answerRoom(server);
    server.on(`GET /quests/${PICNIC.id}`, { status: 200, body: PICNIC });
    const user = await openRoom();

    await user.press(screen.getByRole('button', { name: '퀘스트 수정' }));
    await pass(500);

    expect(shownAddress()).toBe(`/party-form?questId=${PICNIC.id}`);
    expect(screen.getByRole('header', { name: '퀘스트 수정' })).toBeVisible();
    expect(screen.getByLabelText('제목')).toHaveDisplayValue(PICNIC.title);
  });

  it('opens 파티 설정 in a sheet of its own, which saves only the settings', async () => {
    answerRoom(server);
    server.on(`PATCH /quests/${PICNIC.id}`, { status: 200, body: { ...PICNIC, capacity: 5 } });
    const user = await openRoom();

    await user.press(screen.getByRole('button', { name: '파티 설정 공개 · 4명' }));
    const sheet = within(screen.getByTestId('settings-sheet'));
    expect(sheet.getByText('공개 범위')).toBeVisible();
    await user.press(sheet.getByRole('button', { name: '인원 늘리기' }));
    await answer(user, '저장');

    expect(server.received(`PATCH /quests/${PICNIC.id}`).map(({ body }) => body)).toEqual([{ capacity: 5 }]);
    expect(shownAddress()).toBe(`/room/${PICNIC.id}`);
  });
});

describe('what is pinned and what is last', () => {
  it('pins 파티 활성화 under the page, outside the scroll', async () => {
    answerRoom(server);
    await openRoom();

    expect(scrollOf(activationBox().getByRole('button', { name: '파티 활성화' }))).toBeNull();
  });

  it('puts 없애기 as the scroll’s last row, the shared danger row with its trash and a line above', async () => {
    answerRoom(server);
    await openRoom();

    const end = screen.getByRole('button', { name: '퀘스트 없애기' });
    expect(scrollOf(end)).not.toBeNull();
    expect(end).toHaveStyle({ borderTopWidth: StyleSheet.hairlineWidth, minHeight: 48 });
  });
});

// The action words a room shows its Leader: no noun that turns on the kind, so nothing flips when a Friend joins.
async function actionWords(quest: typeof PICNIC): Promise<string[]> {
  answerRoom(server, quest);
  await openRoom(quest);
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
  ])('shows %s the same 퀘스트, 파티 설정 and 퀘스트 없애기, the kind only on the chip', async (_kind, quest, chip) => {
    const words = await actionWords(quest);

    expect(screen.getByTestId('room-kind')).toHaveTextContent(chip);
    expect(words).toEqual(['퀘스트', '파티 설정', '퀘스트 없애기']);
  });
});
