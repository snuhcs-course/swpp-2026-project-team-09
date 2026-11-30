/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type { Quest } from '@/api/types';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { socketServer } from './support/live';
import { pass, screen, shownAddress } from './support/app';
import { holdBackButton } from './support/back';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMyParty, DINNER_PARTY_MINE, myPicnicParty, PICNIC, toast } from './support/room';
import { answerParty, MY_HIKE, openAt } from './support/party';
import { askMainServer, DINNER, DINNER_PARTY, LOBBY, PHONE_NOW } from './support/server';

// 내 파티, against the fake main server, on Tuesday 6 October 2026 at 13:00 in Korea. 초대 is in
// `party-invites.integration.test.tsx`, a card's status and activation strip in
// `party-mine-activation.integration.test.tsx`, its tag, crown and lines in `party-mine-cards.integration.test.tsx`.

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
let setAnswers: ReturnType<typeof answerParty>;

// The User's Open Quest whose one Sub Quest starts at `startsAt`.
function plannedAt(title: string, startsAt: string | null): Quest {
  const [first] = MY_HIKE.subQuests;
  return { ...MY_HIKE, id: `quest-${title}`, title, subQuests: first === undefined ? [] : [{ ...first, startsAt }] };
}

const TIMED = [
  plannedAt('내일 점심', '2026-10-07T03:00:00.000Z'),
  plannedAt('목요일 스터디', '2026-10-08T10:00:00.000Z'),
  plannedAt('다음 주 축제', '2026-10-13T10:00:00.000Z'),
  plannedAt('월말 여행', '2026-10-25T00:00:00.000Z'),
  plannedAt('언젠가 등산', null),
];

function card(title: string): ReturnType<typeof within> {
  return within(screen.getByRole('button', { name: title }));
}

function groups(): string[] {
  const names = new Set([
    '활성화 중',
    '활성화 알림',
    '다른 활성 파티',
    '오늘',
    '내일',
    '이번 주',
    '다음 주',
    '그 이후',
    '시간 미정',
    '지난 일정',
  ]);
  return screen
    .getAllByRole('header')
    .map(({ props }) => String(props.children))
    .filter((name) => names.has(name));
}

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  setAnswers = answerParty(server, { quests: [DINNER, MY_HIKE] });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('내 파티', () => {
  it('groups the Quests, the running Parties first, then by the next Sub Quest’s day', async () => {
    setAnswers({ quests: [DINNER, MY_HIKE, PICNIC, ...TIMED] });
    answerMyParty(server, myPicnicParty());
    server.on('GET /parties', { status: 200, body: [DINNER_PARTY] });
    await openAt('/party?tab=mine');

    expect(groups()).toEqual([
      '활성화 중',
      '활성화 알림',
      '오늘',
      '내일',
      '이번 주',
      '다음 주',
      '그 이후',
      '시간 미정',
    ]);
    expect(card(DINNER.title).getByText('비공개')).toBeVisible();
    expect(card(DINNER.title).getByText('2명')).toBeVisible();
    expect(card(MY_HIKE.title).getByText('취미 게시판')).toBeVisible();
    expect(card(MY_HIKE.title).getByText('1/6명')).toBeVisible();
    expect(card(MY_HIKE.title).getByText('오늘 20:10–21:30')).toBeVisible();
    expect(card(MY_HIKE.title).getByText('학생회관 (63동)')).toBeVisible();
    expect(card('내일 점심').getByText('내일 12:00')).toBeVisible();
  });

  it('counts the Quests in the chips and filters by them', async () => {
    const user = await openAt('/party?tab=mine');

    expect(screen.getByText('전체 2')).toBeVisible();
    await user.press(screen.getByText('비공개 1'));
    expect(screen.getByRole('button', { name: DINNER.title })).toBeVisible();
    expect(screen.queryByRole('button', { name: MY_HIKE.title })).toBeNull();

    await user.press(screen.getByText('공개 1'));
    expect(screen.getByRole('button', { name: MY_HIKE.title })).toBeVisible();
    expect(screen.queryByRole('button', { name: DINNER.title })).toBeNull();
  });
});

describe('내 파티 without a Quest', () => {
  it.each([
    ['전체', '여기서는 참여 중인 파티를 볼 수 있어요'],
    ['비공개', '비공개 파티가 없어요'],
    ['공개', '참여 중인 공개 파티가 없어요'],
  ])('says when %s has no Quest', async (chip, words) => {
    setAnswers({ quests: [] });
    const user = await openAt('/party?tab=mine');

    await user.press(screen.getByText(`${chip} 0`));

    expect(screen.getByText(words)).toBeVisible();
  });
});

describe('a card of 내 파티', () => {
  it('shows the strip of a Party running without the User, whose 참여 enters it', async () => {
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, masterSwitch: true } });
    server.on('GET /parties', { status: 200, body: [DINNER_PARTY] });
    server.on(`POST /parties/${DINNER_PARTY.id}/join`, { status: 201, body: DINNER_PARTY_MINE });
    const user = await openAt('/party?tab=mine');

    expect(card(DINNER.title).getByText('활성화 중 · 김민준')).toBeVisible();
    expect(card(DINNER.title).getByRole('button', { name: `${DINNER.title} 활성화 거절` })).toBeVisible();
    await user.press(screen.getByRole('button', { name: `${DINNER.title} 활성화 참여` }));
    await pass(500);

    expect(server.received(`POST /parties/${DINNER_PARTY.id}/join`)).toHaveLength(1);
    expect(toast()).toHaveTextContent('활성화에 참여했어요 · 위치 공유 시작');
  });

  it('opens a card’s room', async () => {
    const user = await openAt('/party?tab=mine');

    await user.press(screen.getByRole('button', { name: MY_HIKE.title }));

    expect(shownAddress()).toBe(`/room/${MY_HIKE.id}`);
  });
});

describe('참여 중인 파티 above the tabs', () => {
  it('lists the User’s Quests as 내 파티 does, with its chips', async () => {
    const user = await openAt('/me/parties');

    expect(screen.getByRole('header', { name: '참여 중인 파티' })).toBeVisible();
    expect(card(DINNER.title).getByText('비공개')).toBeVisible();
    expect(card(MY_HIKE.title).getByText('1/6명')).toBeVisible();
    expect(screen.getByText('전체 2')).toBeVisible();
    await user.press(screen.getByText('비공개 1'));
    expect(screen.getByRole('button', { name: DINNER.title })).toBeVisible();
    expect(screen.queryByRole('button', { name: MY_HIKE.title })).toBeNull();
  });

  it('says when the User holds no Quest', async () => {
    setAnswers({ quests: [] });
    await openAt('/me/parties');

    expect(screen.getByText('여기서는 참여 중인 파티를 볼 수 있어요')).toBeVisible();
  });

  it('opens a card’s room, whose back returns to it', async () => {
    const pressBack = holdBackButton();
    const user = await openAt('/me/parties');

    await user.press(screen.getByRole('button', { name: MY_HIKE.title }));
    await pass(500);
    expect(shownAddress()).toBe(`/room/${MY_HIKE.id}`);

    expect(await pressBack()).toBe(true);
    await pass(500);
    expect(shownAddress()).toBe('/me/parties');
  });
});

describe('지난 일정 in the build that asks the main server', () => {
  it("shows none of the mock's past Quests beside the real User", async () => {
    await openAt('/party?tab=mine');
    await pass(500);

    expect(groups()).not.toContain('지난 일정');
    expect(screen.queryByText('자료구조 중간고사 스터디')).toBeNull();
    expect(screen.queryByText('버들골 저녁 러닝')).toBeNull();
  });

  it('keeps under 오늘 a Quest the User holds whose step started yesterday', async () => {
    setAnswers({ quests: [plannedAt('어제 시작한 여행', '2026-10-05T10:00:00.000Z')] });
    await openAt('/party?tab=mine');
    await pass(500);

    expect(groups()).toEqual(['오늘']);
    expect(card('어제 시작한 여행').getByText('10/5(월) 19:00')).toBeVisible();
  });
});

describe('the requests to join waiting on a card of 내 파티', () => {
  it('shows their number on a Quest the User leads, and nothing when none waits', async () => {
    setAnswers({ quests: [DINNER, { ...MY_HIKE, waitingJoinRequests: 2 }] });
    await openAt('/party?tab=mine');

    expect(card(MY_HIKE.title).getByLabelText('기다리는 참여 신청 2건')).toHaveTextContent('2');
    expect(card(DINNER.title).queryByLabelText(/기다리는 참여 신청/u)).toBeNull();
  });

  it('follows the requests after quests-changed, and goes when none waits', async () => {
    setAnswers({ quests: [{ ...MY_HIKE, waitingJoinRequests: 1 }] });
    await openAt('/party?tab=mine');
    await socketServer((socket) => {
      socket.accept();
    });
    expect(card(MY_HIKE.title).getByLabelText('기다리는 참여 신청 1건')).toBeVisible();

    setAnswers({ quests: [{ ...MY_HIKE, waitingJoinRequests: 3 }] });
    await socketServer((socket) => {
      socket.send('quests-changed');
    });
    await pass(500);
    expect(card(MY_HIKE.title).getByLabelText('기다리는 참여 신청 3건')).toHaveTextContent('3');

    setAnswers({ quests: [{ ...MY_HIKE, waitingJoinRequests: 0 }] });
    await socketServer((socket) => {
      socket.send('quests-changed');
    });
    await pass(500);
    expect(card(MY_HIKE.title).queryByLabelText(/기다리는 참여 신청/u)).toBeNull();
  });
});
