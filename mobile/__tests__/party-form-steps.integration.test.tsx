/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerEvents, CAREER, MY_CAREER } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAt } from './support/party';
import { answerForm, fillPublic, setPlace, submit } from './support/party-form';
import { askMainServer, PHONE_NOW } from './support/server';

// P06 ticket 83 (the user, 2026-11-29): a new 파티's 일정 is a list of steps, in the room's look and with its inline
// form, in the order entered; with an event its row comes first and stays as it is. Against the fake main server.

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

type User = Awaited<ReturnType<typeof openAt>>;

const STEP = {
  id: 'sq-added',
  attending: false,
  title: '저녁 먹기',
  startsAt: null,
  endsAt: null,
  place: null,
  completion: 'by_hand' as const,
  cancelled: false,
  done: false,
  ended: false,
};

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
});

function plan(): ReturnType<typeof within> {
  return within(screen.getByLabelText('일정'));
}

// A step of its 내용 alone, added with the inline form.
async function addStep(user: User, title: string): Promise<void> {
  await user.press(screen.getByRole('button', { name: '일정 추가' }));
  await user.type(screen.getByLabelText('내용'), title);
  await user.press(screen.getByRole('button', { name: '추가' }));
  await pass(500);
}

// A step at 낙성대역, its words kept as typed, today at 19:00 when `timed`.
async function addPlacedStep(user: User, title: string, timed: boolean): Promise<void> {
  await user.press(screen.getByRole('button', { name: '일정 추가' }));
  await user.type(screen.getByLabelText('내용'), title);
  if (timed) {
    await user.press(screen.getByRole('button', { name: '언제 날짜·시간 선택' }));
    await user.press(screen.getByRole('button', { name: '확인' }));
  }
  await setPlace(user, '낙성대역');
  await user.press(screen.getByRole('button', { name: '추가' }));
  await pass(500);
}

// The body of each `POST /quests/own`.
function madeBodies(): unknown[] {
  return server.received('POST /quests/own').map(({ body }) => body);
}

describe("a new 파티's 일정, sent", () => {
  it('sends the steps in the order entered, one with only its 내용, after one is edited and one removed', async () => {
    const user = await openAt('/party-form');
    await fillPublic(user);
    expect(plan().getByText('일정 없음')).toBeVisible();

    await addPlacedStep(user, '역에서 만나기', true);
    await addStep(user, '장보기');
    await addStep(user, '버릴 일정');

    await user.press(plan().getAllByRole('button', { name: '일정 수정' })[1]);
    expect(screen.getByDisplayValue('장보기')).toBeVisible();
    await user.clear(screen.getByLabelText('내용'));
    await user.type(screen.getByLabelText('내용'), '마트 장보기');
    await user.press(screen.getByRole('button', { name: '수정' }));
    await pass(500);
    await user.press(plan().getAllByRole('button', { name: '일정 삭제' })[2]);
    expect(plan().getAllByTestId('plan-step')).toHaveLength(2);

    await user.press(submit('파티 올리기'));
    await pass(500);

    expect(madeBodies()).toEqual([
      expect.objectContaining({
        subQuests: [
          { title: '역에서 만나기', startsAt: '2026-10-06T10:00:00.000Z', place: { label: '낙성대역' } },
          { title: '마트 장보기' },
        ],
      }),
    ]);
  });

  it('sends the title as its one step when the list is left empty', async () => {
    const user = await openAt('/party-form');
    await fillPublic(user);

    await user.press(submit('파티 올리기'));
    await pass(500);

    expect(madeBodies()).toEqual([expect.objectContaining({ subQuests: [{ title: '보드게임 카페 가실 분' }] })]);
  });
});

describe("a new 파티's 일정, its rows", () => {
  it('shows a step in the room’s look, 시간 미정 and 장소 미정 for what it leaves out', async () => {
    const user = await openAt('/party-form');
    await addPlacedStep(user, '역에서 만나기', true);
    await addStep(user, '장보기');

    const rows = plan().getAllByTestId('plan-step');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText('오늘 19:00')).toBeVisible();
    expect(within(rows[0]).getByText('낙성대역')).toBeVisible();
    expect(within(rows[1]).getByText('시간 미정')).toBeVisible();
    expect(within(rows[1]).getByText('장소 미정')).toBeVisible();
  });

  it('keeps an edited step’s place when the step is opened again', async () => {
    const user = await openAt('/party-form');
    await addPlacedStep(user, '역에서 만나기', false);

    await user.press(plan().getByRole('button', { name: '일정 수정' }));

    expect(screen.getByRole('button', { name: '어디서 낙성대역' })).toBeVisible();
  });
});

describe("a new 파티's 일정 for an event", () => {
  beforeEach(() => {
    answerEvents(server);
    server.on('POST /quests', { status: 201, body: MY_CAREER });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    server.on(`POST /quests/${MY_CAREER.id}/sub-quests`, { status: 201, body: STEP });
  });

  it("lists the event's row first, which has no buttons, and no 언제 or 어디서 of the form's own", async () => {
    await openAt(`/party-form?eventId=${CAREER.id}`);

    const [first, ...rest] = plan().getAllByTestId('plan-step');
    expect(rest).toHaveLength(0);
    expect(within(first).getByText(CAREER.title)).toBeVisible();
    expect(within(first).getByText('오늘 18:00–20:00')).toBeVisible();
    expect(within(first).getByText('301동 대강당')).toBeVisible();
    expect(within(first).queryByRole('button', { name: '일정 수정' })).toBeNull();
    expect(within(first).queryByRole('button', { name: '일정 삭제' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^언제 /u })).toBeNull();
    expect(screen.queryByRole('button', { name: /^어디서 /u })).toBeNull();
  });

  it("adds the User's steps after the event's, in order, once the event is attended", async () => {
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await user.type(screen.getByLabelText('제목'), '설명회 같이 가요');
    await user.type(screen.getByLabelText('본문'), '끝나고 저녁도 같이 먹어요');
    await user.press(screen.getByRole('radio', { name: '진로 게시판' }));
    await addStep(user, '저녁 먹기');
    await addStep(user, '카페 가기');

    const rows = plan().getAllByTestId('plan-step');
    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByText(CAREER.title)).toBeVisible();
    expect(within(rows[2]).getByText('카페 가기')).toBeVisible();

    await user.press(submit('파티 올리기'));
    await pass(500);

    expect(server.received('POST /quests')).toHaveLength(1);
    expect(server.received(`PATCH /quests/${MY_CAREER.id}`)).toHaveLength(1);
    expect(server.received(`POST /quests/${MY_CAREER.id}/sub-quests`).map(({ body }) => body)).toEqual([
      { title: '저녁 먹기', startsAt: null },
      { title: '카페 가기', startsAt: null },
    ]);
  });
});
