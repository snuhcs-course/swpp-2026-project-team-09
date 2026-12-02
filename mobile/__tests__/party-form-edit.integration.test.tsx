/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { CAREER, MY_CAREER, pickEvent } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { MY_HIKE, openAt } from './support/party';
import { answerForm, fillPublic, pressTimes, submit } from './support/party-form';
import { answer, MIN_JUN_HOLDER, toast } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// 퀘스트 만들기's 인원 for 공개 and 비공개, editing 날짜 and 관련 행사, and the toasts after posting, against the fake
// main server.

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
  answerForm(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

describe('인원', () => {
  it('goes up to 8 for a public 파티', async () => {
    const user = await openAt('/party-form');
    expect(screen.getByText('4명')).toBeVisible();

    await pressTimes(user, '인원 늘리기', 4);

    expect(screen.getByText('8명')).toBeVisible();
    expect(screen.getByRole('button', { name: '인원 늘리기' })).toBeDisabled();
  });

  it('is shown for 비공개 and goes no lower than the User and the Friends invited, so that the form can be sent', async () => {
    const user = await openAt(`/party-form?friendId=${MIN_JUN_HOLDER.id}`);
    expect(screen.getByRole('radio', { name: '비공개' })).toBeChecked();

    await pressTimes(user, '인원 줄이기', 2);

    expect(screen.getByText('2명')).toBeVisible();
    expect(screen.getByRole('button', { name: '인원 줄이기' })).toBeDisabled();
    await user.type(screen.getByLabelText('제목'), '저녁 같이');
    await user.press(submit('파티 모집하기'));
    await pass(500);

    expect(server.received('POST /quests/own')[0]?.body).toMatchObject({ capacity: 2, joinPolicy: 'closed' });
    expect(server.received(`POST /quests/${MY_HIKE.id}/invitations`)).toHaveLength(1);
  });
});

// A 공개 파티 is for two or more, a 비공개 파티 one or more (P06 ticket 07).
describe('the least 인원', () => {
  it('is 2 for a public 파티, which recruits someone besides the User', async () => {
    const user = await openAt('/party-form');

    await pressTimes(user, '인원 줄이기', 2);

    expect(screen.getByText('2명')).toBeVisible();
    expect(screen.getByRole('button', { name: '인원 줄이기' })).toBeDisabled();
  });

  // P06 ticket 74: 인원 stays under 비공개 and goes down to 1, the User alone; under 공개 to 2.
  it('goes down to 1 under 비공개 with no Friend invited, and under 공개 no lower than 2', async () => {
    const user = await openAt('/party-form');
    await user.press(screen.getByRole('radio', { name: '비공개' }));

    await pressTimes(user, '인원 줄이기', 3);
    expect(screen.getByText('1명')).toBeVisible();
    expect(screen.getByRole('button', { name: '인원 줄이기' })).toBeDisabled();

    await user.press(screen.getByRole('radio', { name: '공개' }));
    await pressTimes(user, '인원 늘리기', 2);
    await pressTimes(user, '인원 줄이기', 3);

    expect(screen.getByText('2명')).toBeVisible();
    expect(screen.getByRole('button', { name: '인원 줄이기' })).toBeDisabled();
  });

  it('shows 2 for a public 파티 stored for the User alone, before 공개 was for two or more', async () => {
    const alone = { ...MY_HIKE, capacity: 1 };
    server.on(`GET /quests/${alone.id}`, { status: 200, body: alone });
    await openAt(`/party-form?questId=${alone.id}`);

    expect(screen.getByText('2명')).toBeVisible();
    expect(screen.getByRole('button', { name: '인원 줄이기' })).toBeDisabled();
  });
});

describe('editing', () => {
  // P06 ticket 180: an edit shows 관련 행사 and 날짜 alone; the room changes the 일정.
  it('shows 관련 행사 and 날짜 without the 일정, and a 날짜 moved sends each timed step to that day', async () => {
    const hike = { ...MY_HIKE, holders: [...MY_HIKE.holders] };
    const [step] = hike.subQuests;
    server.on(`GET /quests/${hike.id}`, { status: 200, body: hike });
    server.on(`PATCH /quests/${hike.id}`, { status: 200, body: hike });
    server.on(`PUT /quests/${hike.id}/sub-quests/${step?.id ?? ''}`, { status: 200, body: step });
    const user = await openAt(`/party-form?questId=${hike.id}`);

    expect(screen.getByRole('button', { name: '관련 행사 고르기' })).toBeVisible();
    expect(screen.getByRole('button', { name: /^날짜 오늘 · 10월 6일/u })).toBeVisible();
    expect(screen.queryByTestId('plan-steps')).toBeNull();
    expect(screen.queryByRole('button', { name: /^언제 /u })).toBeNull();
    expect(screen.queryByRole('button', { name: /^어디서 /u })).toBeNull();
    await user.press(screen.getByRole('button', { name: /^날짜 /u }));
    await user.press(screen.getByRole('button', { name: '10월 7일 (수)' }));
    await user.press(screen.getByRole('button', { name: '확인' }));
    expect(screen.getByRole('button', { name: /^날짜 내일 · 10월 7일/u })).toBeVisible();
    await answer(user, '수정 완료');

    expect(server.received(`PUT /quests/${hike.id}/sub-quests/${step?.id ?? ''}`).map(({ body }) => body)).toEqual([
      {
        title: step?.title,
        startsAt: '2026-10-07T11:10:00.000Z',
        endsAt: '2026-10-07T12:30:00.000Z',
        place: { placeId: 'p63' },
      },
    ]);
    expect(server.received(`PATCH /quests/${hike.id}`)).toEqual([]);
    expect(toast()).toHaveTextContent('퀘스트를 수정했어요');
  });

  it('keeps the title when an event is picked', async () => {
    server.on(`GET /quests/${MY_HIKE.id}`, { status: 200, body: MY_HIKE });
    const user = await openAt(`/party-form?questId=${MY_HIKE.id}`);

    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));
    await pickEvent(user, CAREER);

    expect(screen.getByRole('button', { name: `관련 행사 ${CAREER.title}` })).toBeVisible();
    expect(screen.getByLabelText('제목')).toHaveDisplayValue(MY_HIKE.title);
  });
});

describe('editing a Quest for an event', () => {
  it('shows the event and its day, which stay, and no 일정 to change', async () => {
    server.on(`GET /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    await openAt(`/party-form?questId=${MY_CAREER.id}`);

    expect(screen.getByTestId('plan-box')).toHaveTextContent(CAREER.title, { exact: false });
    expect(screen.queryByRole('button', { name: /^관련 행사/u })).toBeNull();
    expect(screen.getByLabelText(/^날짜 오늘 · 10월 6일/u)).toBeVisible();
    expect(screen.queryByRole('button', { name: /^날짜/u })).toBeNull();
    expect(screen.queryByTestId('plan-steps')).toBeNull();
    expect(screen.queryByRole('button', { name: /^언제 /u })).toBeNull();
  });
});

describe('the toast after posting', () => {
  it('counts the Friends invited to a public 파티', async () => {
    const user = await openAt('/party-form');
    await fillPublic(user);
    await user.press(screen.getByRole('button', { name: '친구 초대 고르기' }));
    await user.press(screen.getByRole('checkbox', { name: MIN_JUN_HOLDER.name }));
    await user.press(screen.getByRole('button', { name: '1명 초대' }));

    await user.press(submit('파티 모집하기'));
    await pass(500);

    expect(toast()).toHaveTextContent('파티를 모집했어요 · 1명에게 초대 요청');
  });

  it('says only that a public 파티 was posted when nobody was invited', async () => {
    const user = await openAt('/party-form');
    await fillPublic(user);

    await user.press(submit('파티 모집하기'));
    await pass(500);

    expect(toast()).toHaveTextContent(/^파티를 모집했어요$/u);
  });
});
