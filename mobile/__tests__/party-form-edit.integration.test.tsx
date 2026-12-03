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

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { CAREER, MY_CAREER } from './support/events';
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

const NEW_STEP = { title: '카페에서 쉬기', startsAt: null, endsAt: null };

function hikeAnswered(): typeof MY_HIKE {
  const hike = { ...MY_HIKE, holders: [...MY_HIKE.holders] };
  const [step] = hike.subQuests;
  server.on(`GET /quests/${hike.id}`, { status: 200, body: hike });
  server.on(`PATCH /quests/${hike.id}`, { status: 200, body: hike });
  server.on(`PUT /quests/${hike.id}/sub-quests/${step?.id ?? ''}`, { status: 200, body: step });
  server.on(`DELETE /quests/${hike.id}/sub-quests/${step?.id ?? ''}`, { status: 204 });
  server.on(`POST /quests/${hike.id}/sub-quests`, { status: 201, body: { ...step, id: 'new-step', ...NEW_STEP } });
  return hike;
}

function firstRow(): ReturnType<typeof screen.getByTestId> {
  const [row] = within(screen.getByTestId('plan-steps')).getAllByTestId('plan-step');
  if (row === undefined) {
    throw new Error('No 일정 row');
  }
  return row;
}

async function addStep(user: Awaited<ReturnType<typeof openAt>>, title: string): Promise<void> {
  await user.press(screen.getByRole('button', { name: '일정 추가' }));
  await user.type(screen.getByLabelText('내용'), title);
  await user.press(screen.getByRole('button', { name: '추가' }));
  await pass(500);
}

// P06 ticket 199, the owner's phone of 2026-12-03: "퀘스트 수정에서는 일정 추가가 바로 안보이는구나? 일정도 안보이네?"
// 퀘스트 만들기 and 퀘스트 수정 are one screen: an edit shows its 일정, without the day beside the title, and changes them,
// all sent by 수정 완료.
describe('editing', () => {
  it('shows the 일정 with + 일정 추가 and no day beside its title, and a 날짜 moved sends each timed step to that day', async () => {
    const hike = hikeAnswered();
    const [step] = hike.subQuests;
    const user = await openAt(`/party-form?questId=${hike.id}`);

    expect(screen.getByRole('header', { name: '퀘스트 수정' })).toBeVisible();
    expect(screen.getByRole('button', { name: /^날짜 오늘 · 10월 6일/u })).toBeVisible();
    const plan = within(screen.getByTestId('plan-steps'));
    expect(plan.getAllByTestId('plan-step')).toHaveLength(1);
    expect(plan.getByRole('button', { name: '일정 추가' })).toBeVisible();
    expect(plan.queryByText(/10월 6일/u)).toBeNull();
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
});

describe('editing the 일정', () => {
  it('has no 삭제 on the only step of a Quest without an event, which never stands without one', async () => {
    const hike = hikeAnswered();
    const user = await openAt(`/party-form?questId=${hike.id}`);

    await user.press(firstRow());

    expect(screen.getByTestId('step-sheet')).toBeVisible();
    expect(screen.queryByRole('button', { name: '일정 삭제' })).toBeNull();
  });

  it('adds an 일정 and takes another away with the red 삭제 at the sheet’s head, sent in that order', async () => {
    const base = hikeAnswered();
    const [step] = base.subQuests;
    const second = { ...(step ?? base.subQuests[0]), id: 'second', title: '하산' };
    const hike = { ...base, subQuests: [...base.subQuests, second] };
    server.on(`GET /quests/${hike.id}`, { status: 200, body: hike });
    server.on(`DELETE /quests/${hike.id}/sub-quests/second`, { status: 204 });
    const user = await openAt(`/party-form?questId=${hike.id}`);

    await addStep(user, NEW_STEP.title);
    await user.press(screen.getByRole('button', { name: /하산/u }));
    expect(within(screen.getByTestId('step-sheet')).getByText('삭제')).toBeVisible();
    await user.press(screen.getByRole('button', { name: '일정 삭제' }));
    await pass(500);
    expect(within(screen.getByTestId('plan-steps')).getAllByTestId('plan-step')).toHaveLength(2);
    expect(server.received(`POST /quests/${hike.id}/sub-quests`)).toEqual([]);

    await answer(user, '수정 완료');
    await pass(500);

    expect(server.received(`POST /quests/${hike.id}/sub-quests`).map(({ body }) => body)).toEqual([NEW_STEP]);
    expect(server.received(`DELETE /quests/${hike.id}/sub-quests/second`)).toHaveLength(1);
    expect(server.received(`PUT /quests/${hike.id}/sub-quests/${step?.id ?? ''}`)).toEqual([]);
  });
});

describe('an edited 일정 whose time is left as it was', () => {
  // PR 841's review, kept for the form's own step sheet: a step stored without an end gets none made up.
  it('is sent with its stored time when only its 내용 changed', async () => {
    const hike = hikeAnswered();
    const [stored] = hike.subQuests;
    const endless = { ...hike, subQuests: hike.subQuests.map((one) => ({ ...one, endsAt: null })) };
    server.on(`GET /quests/${hike.id}`, { status: 200, body: endless });
    const user = await openAt(`/party-form?questId=${hike.id}`);

    await user.press(firstRow());
    await user.clear(screen.getByLabelText('내용'));
    await user.type(screen.getByLabelText('내용'), '정상에서 사진');
    await user.press(screen.getByRole('button', { name: '수정' }));
    await pass(500);
    await answer(user, '수정 완료');
    await pass(500);

    expect(server.received(`PUT /quests/${hike.id}/sub-quests/${stored?.id ?? ''}`).map(({ body }) => body)).toEqual([
      { title: '정상에서 사진', startsAt: stored?.startsAt, endsAt: null, place: { placeId: 'p63' } },
    ]);
  });
});

describe('editing a Quest without an event', () => {
  // The fault: an edit's picker chose an event that 수정 완료 never sent, as the main server cannot change it.
  it('shows 관련 행사 없음 for a Quest without an event, which takes no press', async () => {
    hikeAnswered();
    await openAt(`/party-form?questId=${MY_HIKE.id}`);

    expect(screen.getByLabelText('관련 행사 없음')).toBeVisible();
    expect(screen.queryByRole('button', { name: /^관련 행사/u })).toBeNull();
  });
});

describe('editing a Quest for an event', () => {
  it('shows the event and its day, which stay, and the event’s step at the event’s time', async () => {
    server.on(`GET /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    await openAt(`/party-form?questId=${MY_CAREER.id}`);

    expect(screen.getByTestId('plan-box')).toHaveTextContent(CAREER.title, { exact: false });
    expect(screen.queryByRole('button', { name: /^관련 행사/u })).toBeNull();
    expect(screen.getByLabelText(/^날짜 오늘 · 10월 6일/u)).toBeVisible();
    expect(screen.queryByRole('button', { name: /^날짜/u })).toBeNull();
    const plan = within(screen.getByTestId('plan-steps'));
    expect(plan.getByText('행사 시간 그대로예요')).toBeVisible();
    expect(plan.getByRole('button', { name: '일정 추가' })).toBeVisible();
  });

  // P06 ticket 214: the event's step's time is changed in the edit as in a new Quest, and sent by 수정 완료.
  it('changes the event’s step’s time and sends it by 수정 완료', async () => {
    const attending = MY_CAREER.subQuests.find((step) => step.attending);
    const path = `PUT /quests/${MY_CAREER.id}/sub-quests/${attending?.id ?? ''}`;
    server.on(`GET /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    server.on(path, { status: 200, body: attending });
    const user = await openAt(`/party-form?questId=${MY_CAREER.id}`);

    await user.press(screen.getAllByTestId('plan-step')[0] ?? screen.getByTestId('plan-steps'));
    await user.press(screen.getByRole('button', { name: '19시' }));
    await user.press(screen.getByRole('button', { name: '확인' }));
    await answer(user, '수정 완료');
    await pass(500);

    expect(server.received(path).map(({ body }) => body)).toEqual([
      { title: attending?.title, startsAt: '2026-10-06T10:00:00.000Z', endsAt: '2026-10-06T12:00:00.000Z' },
    ]);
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
