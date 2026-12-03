/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { answerEvents, CAREER, MAJOR, MY_CAREER, pickEvent } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAt } from './support/party';
import { toast } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// 관련 행사 in 파티 만들기: the event picker, and recruiting for an event by attending it and changing the Quest, against
// the fake main server.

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

type User = Awaited<ReturnType<typeof openAt>>;

// The event leaves the title to the User.
async function fillRecruiting(user: User, title = 'AI 커리어 설명회 같이 가요'): Promise<void> {
  await user.type(screen.getByLabelText('제목'), title);
  await user.type(screen.getByLabelText('본문'), '설명회 끝나고 저녁도 같이 먹어요');
  await user.press(screen.getByRole('radio', { name: '진로 게시판' }));
}

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerEvents(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('the event picker', () => {
  it('says in its search field what the search reads', async () => {
    const user = await openAt('/party-form');

    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));
    expect(screen.getByLabelText('행사 검색')).toHaveProp('placeholder', '제목·장소·내용 검색');
  });

  it("opens a row's sheet over the picker, without choosing it: 원문 보기 and 이 행사 선택, no party button", async () => {
    const user = await openAt('/party-form');
    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));

    await user.press(screen.getByRole('button', { name: `행사 · ${CAREER.title}` }));

    expect(screen.getByRole('header', { name: '관련 행사 고르기' })).toBeVisible();
    const sheet = within(screen.getByTestId('event-detail'));
    expect(sheet.getByRole('header', { name: CAREER.title })).toBeVisible();
    expect(screen.getByRole('button', { name: '원문 보기' })).toBeVisible();
    expect(screen.getByRole('button', { name: '이 행사 선택' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: /파티/u })).toBeNull();

    await user.press(screen.getByRole('button', { name: `${CAREER.title} 닫기` }));
    await pass(500);
    expect(screen.queryByTestId('event-detail')).toBeNull();
    expect(screen.getByRole('button', { name: `행사 · ${CAREER.title}` })).not.toBeSelected();
  });

  it('marks the chosen event when it opens again, and its sheet offers 행사 빼기 in place of 이 행사 선택', async () => {
    const user = await openAt('/party-form');
    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));
    await pickEvent(user, CAREER);

    await user.press(screen.getByRole('button', { name: /^관련 행사 AI 커리어 설명회/u }));

    expect(screen.getByRole('header', { name: '관련 행사 고르기' })).toBeVisible();
    expect(screen.getByRole('button', { name: `행사 · ${CAREER.title}` })).toBeSelected();
    expect(screen.getByRole('button', { name: `행사 · ${MAJOR.title}` })).not.toBeSelected();
    await user.press(screen.getByRole('button', { name: `행사 · ${CAREER.title}` }));
    expect(screen.queryByRole('button', { name: '이 행사 선택' })).toBeNull();
    await user.press(screen.getByRole('button', { name: '행사 빼기' }));

    expect(screen.queryByRole('header', { name: '관련 행사 고르기' })).toBeNull();
    expect(screen.getByRole('button', { name: '관련 행사 고르기' })).toBeVisible();
  });
});

const ICON_BOX = '0 0 24 24';

// The owner's phone, 2026-12-03 (P06 ticket 199): "이 행사 추가" replaced the event a form already had.
describe('another event over the one chosen', () => {
  it('is 이 행사로 바꾸기, without the plus, and replaces the event and its day', async () => {
    const user = await openAt('/party-form');
    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));
    await pickEvent(user, CAREER);

    await user.press(screen.getByRole('button', { name: `관련 행사 ${CAREER.title}` }));
    await user.press(screen.getByRole('button', { name: `행사 · ${MAJOR.title}` }));
    expect(screen.queryByRole('button', { name: '이 행사 선택' })).toBeNull();
    expect(screen.queryByRole('button', { name: '이 행사 추가' })).toBeNull();
    const change = screen.getByRole('button', { name: '이 행사로 바꾸기' });
    // No icon: the words say it, as the plus of "추가" no longer would.
    expect(change.queryAll((node) => node.props.viewBox === ICON_BOX)).toEqual([]);
    await user.press(change);

    expect(screen.getByRole('button', { name: `관련 행사 ${MAJOR.title}` })).toBeVisible();
  });
});

describe('관련 행사', () => {
  // The user's phone, 2026-12-02 (P06 ticket 180): an event without an end read "10:00–11:00" here and "10:00" in the
  // P06 ticket 214, 나: an event without an end gives its step an end an hour later, which may be changed.
  it('writes the step of an event without an end an hour from its start, and says the end may change', async () => {
    const user = await openAt('/party-form');

    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));
    await pickEvent(user, MAJOR);

    const step = within(screen.getAllByTestId('plan-step')[0] ?? screen.getByTestId('plan-steps'));
    expect(step.getByText(`17:00–18:00 · ${MAJOR.place ?? ''}`)).toBeVisible();
    expect(step.getByText('행사는 17:00 시작 · 끝은 바꿀 수 있어요')).toBeVisible();
  });

  it('chooses an event with its sheet’s 이 행사 선택, which gives the form its day and its step and leaves the title empty', async () => {
    const user = await openAt('/party-form');

    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));
    expect(screen.getByRole('header', { name: '관련 행사 고르기' })).toBeVisible();
    await pickEvent(user, CAREER);

    expect(screen.queryByRole('header', { name: '관련 행사 고르기' })).toBeNull();
    expect(screen.getByRole('button', { name: `관련 행사 ${CAREER.title}` })).toBeVisible();
    expect(screen.getByLabelText('제목')).toHaveDisplayValue('');
    // P06 ticket 180: the event's day is the Quest's, and its step the 일정's first row, which it follows.
    expect(screen.getByLabelText(/^날짜 오늘 · 10월 6일/u)).toBeVisible();
    const step = within(screen.getAllByTestId('plan-step')[0] ?? screen.getByTestId('plan-steps'));
    expect(step.getByText(/^18:00.* · 301동 대강당$/u)).toBeVisible();
    expect(step.getByText('행사 시간 그대로예요')).toBeVisible();
  });

  it('keeps a title of the User’s when another event is chosen or the event is taken out', async () => {
    const user = await openAt('/party-form');
    await user.type(screen.getByLabelText('제목'), '설명회 같이 가요');
    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));
    await pickEvent(user, CAREER);

    await user.press(screen.getByRole('button', { name: `관련 행사 ${CAREER.title}` }));
    await pickEvent(user, MAJOR);
    expect(screen.getByLabelText('제목')).toHaveDisplayValue('설명회 같이 가요');

    await user.press(screen.getByRole('button', { name: `관련 행사 ${MAJOR.title}` }));
    await user.press(screen.getByRole('button', { name: `행사 · ${MAJOR.title}` }));
    await user.press(screen.getByRole('button', { name: '행사 빼기' }));
    expect(screen.getByLabelText('제목')).toHaveDisplayValue('설명회 같이 가요');
  });
});

describe('recruiting for an event', () => {
  it('attends the event, then changes the Quest into the recruiting, and shows 내 파티', async () => {
    const titled = { ...MY_CAREER, title: 'AI 커리어 설명회 같이 가요' };
    server.on('POST /quests', { status: 201, body: titled });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: titled });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillRecruiting(user);

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(server.received('POST /quests').map(({ body }) => body)).toEqual([
      { globalEventId: CAREER.id, title: 'AI 커리어 설명회 같이 가요' },
    ]);
    expect(server.received(`PATCH /quests/${MY_CAREER.id}`).map(({ body }) => body)).toEqual([
      { description: '설명회 끝나고 저녁도 같이 먹어요', capacity: 4, joinPolicy: 'open', board: 'career' },
    ]);
    expect(server.received(`POST /quests/${MY_CAREER.id}/sub-quests`)).toEqual([]);
    expect(toast()).toHaveTextContent('파티를 모집했어요');
    expect(screen.getByRole('tab', { name: /^내 파티/u })).toBeSelected();
  });

  it('gives a Quest the User already shared for the event room for its Holders', async () => {
    const people = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, name: id, department: '' }));
    const shared = { ...MY_CAREER, title: 'AI 커리어 설명회 같이 가요', holders: people, capacity: 5 };
    server.on('POST /quests', { status: 201, body: shared });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: shared });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillRecruiting(user);

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(server.received(`PATCH /quests/${MY_CAREER.id}`)[0]?.body).toMatchObject({ capacity: 5 });
  });

  it('opens the room of the attended Quest when changing it is refused', async () => {
    server.on('POST /quests', { status: 201, body: MY_CAREER });
    server.on(`PATCH /quests/${MY_CAREER.id}`, refusal(409, 'NOT_QUEST_LEADER'));
    server.on(`GET /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillRecruiting(user);

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(toast()).toHaveTextContent('파티장만 할 수 있어요');
    expect(shownAddress()).toBe(`/room/${MY_CAREER.id}`);
  });
});

describe('recruiting for an event under a title of the User’s', () => {
  it('attends the event with the title the User gave it', async () => {
    const titled = { ...MY_CAREER, title: '설명회 같이 가요' };
    server.on('POST /quests', { status: 201, body: titled });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: titled });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillRecruiting(user, '설명회 같이 가요');

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(server.received('POST /quests').map(({ body }) => body)).toEqual([
      { globalEventId: CAREER.id, title: '설명회 같이 가요' },
    ]);
    expect(server.received(`PATCH /quests/${MY_CAREER.id}`).map(({ body }) => body)).toEqual([
      { description: '설명회 끝나고 저녁도 같이 먹어요', capacity: 4, joinPolicy: 'open', board: 'career' },
    ]);
  });

  it('gives the title to a Quest for the event the User already held, which attending leaves as it was', async () => {
    server.on('POST /quests', { status: 201, body: MY_CAREER });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillRecruiting(user, '설명회 같이 가요');

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(server.received(`PATCH /quests/${MY_CAREER.id}`).map(({ body }) => body)).toEqual([
      {
        title: '설명회 같이 가요',
        description: '설명회 끝나고 저녁도 같이 먹어요',
        capacity: 4,
        joinPolicy: 'open',
        board: 'career',
      },
    ]);
  });
});

describe('editing a Quest for an event', () => {
  it('lets the Leader change its title', async () => {
    const recruiting = {
      ...MY_CAREER,
      capacity: 4,
      joinPolicy: 'open' as const,
      board: 'career' as const,
      description: '같이 가요',
    };
    server.on(`GET /quests/${MY_CAREER.id}`, { status: 200, body: recruiting });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: { ...recruiting, title: '설명회 모임' } });
    const user = await openAt(`/party-form?questId=${MY_CAREER.id}`);

    expect(screen.getByLabelText('제목')).toBeEnabled();
    await user.clear(screen.getByLabelText('제목'));
    await user.type(screen.getByLabelText('제목'), '설명회 모임');
    await user.press(screen.getByRole('button', { name: '수정 완료' }));
    await pass(500);

    expect(server.received(`PATCH /quests/${MY_CAREER.id}`).map(({ body }) => body)).toEqual([
      { title: '설명회 모임' },
    ]);
  });
});
