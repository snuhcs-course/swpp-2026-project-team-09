/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act } from '@testing-library/react-native';
import { router } from 'expo-router';
import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answer, answerRoom, fromMenu, ME_HOLDER, openRoom, PICNIC, toast } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// A Quest taken alone (P03 tickets 17 and 19) beside the User's 비공개 파티, against the fake main server: no count of
// parties counts it, and its room says no 파티 word. It offers 수정 unless it is a seat's stay (P06 ticket 67).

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

// As the main server makes one (`plans.service.ts`): the User its one holder, closed, for one.
const TAKEN = { ...PICNIC, takenAlone: true, capacity: 1, joinPolicy: 'closed' as const, holders: [ME_HOLDER] };

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  // The User's Quests: the 비공개 파티 저녁 약속, and the picnic taken alone.
  answerRoom(server, TAKEN);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function open(address: string): Promise<void> {
  await openMain();
  await act(() => {
    router.push(address);
  });
  await pass(500);
}

// Partitions: the 파티 tab's count. Expected values: P06 ticket 180: a Quest taken alone is no 파티 and is not in 내
// 파티, so it counts 저녁 약속 alone. 내 정보 counts no parties since P06 ticket 151.
describe('the counts of parties', () => {
  it('leave the Quest taken alone out of the 파티 tab', async () => {
    await open('/party');

    expect(screen.getByRole('tab', { name: /^내 파티/u })).toHaveTextContent(/1/u);
    expect(screen.getByRole('tab', { name: /^내 파티/u })).not.toHaveTextContent(/2/u);
  });
});

// Partitions: the room of a Quest taken alone that the User leads; its one action. Expected values: P03 ticket 17's
// decisions and the review of PR 338 (C): a 퀘스트, with no 파티 활성화 and no 파티 채팅. Since P06 ticket 67 (the user,
// 2026-11-28: every Quest taken alone but a seat's stay may invite later) it offers 수정, but a seat's stay does not.
describe('the room of a Quest taken alone', () => {
  it('is 혼자 by its chip, with the ⋮’s 수정하기 that opens the 파티 form, no 파티 활성화 and no 파티 채팅', async () => {
    const user = await openRoom(TAKEN);

    expect(screen.getByRole('header', { name: TAKEN.title })).toBeVisible();
    await user.press(screen.getByRole('button', { name: '더보기' }));
    expect(screen.getByRole('menuitem', { name: '수정하기' })).toBeVisible();
    await user.press(screen.getByTestId('more-menu-outside'));
    expect(screen.getByTestId('room-kind')).toHaveTextContent('혼자');
    // P06 ticket 180: every room's app bar says 퀘스트.
    expect(screen.getByRole('header', { name: '퀘스트' })).toBeVisible();
    expect(screen.queryByRole('header', { name: '파티' })).toBeNull();
    expect(screen.queryByText(/^파티 · /u)).toBeNull();
    expect(screen.queryByText('내가 만든 파티')).toBeNull();
    expect(screen.queryByLabelText('파티 활성화')).toBeNull();
    expect(screen.queryByText('파티 채팅')).toBeNull();
  });

  it("offers no 수정하기, no 파티 설정 › and no seat for a seat's stay, which takes nobody", async () => {
    const seat = { ...TAKEN, seatStay: true };
    answerRoom(server, seat);
    const user = await openRoom(seat);

    expect(screen.getByTestId('room-kind')).toHaveTextContent('혼자');
    await user.press(screen.getByRole('button', { name: '더보기' }));
    expect(screen.queryByRole('menuitem', { name: '수정하기' })).toBeNull();
    expect(screen.getByRole('menuitem', { name: '삭제하기' })).toBeVisible();
    await user.press(screen.getByTestId('more-menu-outside'));
    expect(screen.queryByText('친구 초대')).toBeNull();
    expect(screen.queryByRole('button', { name: '퀘스트 수정' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^파티 설정/u })).toBeNull();
    expect(screen.queryByRole('button', { name: '친구 초대' })).toBeNull();
  });

  it('asks before 삭제하기 in the words every kind has (P06 tickets 90 and 198)', async () => {
    const user = await openRoom(TAKEN);

    await fromMenu(user, '삭제하기');

    expect(screen.getByText('퀘스트를 삭제할까요?')).toBeVisible();
    expect(screen.getByText('내 퀘스트 목록에서 사라져요.')).toBeVisible();
  });
});

// Partitions: the read room, the room once ended, and the room while it is read. Expected values: the decisions on the
// read of PR 339 (4), with the words of P06 tickets 90 and 198: the User's own row alone and no 파티장, "퀘스트를
// 삭제했어요", and no kind until read.
describe('the room of a Quest taken alone, read and ended', () => {
  it('shows the User’s own row alone, with no 파티장', async () => {
    await openRoom(TAKEN);

    expect(screen.getByTestId('room-kind')).toHaveTextContent('혼자');
    expect(within(screen.getByLabelText('멤버')).getAllByTestId('person-row')).toHaveLength(1);
    expect(screen.queryByLabelText('파티장')).toBeNull();
    expect(screen.queryByText('파티장')).toBeNull();
  });

  it('says "퀘스트를 삭제했어요" once ended, the one noun of every kind', async () => {
    server.on(`POST /quests/${TAKEN.id}/end`, { status: 204 });
    const user = await openRoom(TAKEN);

    await fromMenu(user, '삭제하기');
    await answer(user, '삭제');

    expect(server.received(`POST /quests/${TAKEN.id}/end`)).toHaveLength(1);
    expect(toast()).toHaveTextContent(/^퀘스트를 삭제했어요$/u);
  });

  it('has no kind until the room is read', async () => {
    server.on(`GET /quests/${TAKEN.id}`, { status: 200, body: TAKEN, afterMs: 3000 });
    await openRoom(TAKEN);

    expect(screen.queryByTestId('room-kind')).toBeNull();
    await pass(3000);
    expect(screen.getByTestId('room-kind')).toHaveTextContent('혼자');
  });
});
