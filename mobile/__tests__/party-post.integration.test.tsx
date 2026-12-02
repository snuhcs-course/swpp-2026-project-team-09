/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { color } from '@/design-system';
import { pass, screen, shownAddress } from './support/app';
import { holdBackButton } from './support/back';
import { CAREER } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answer, HIS_PICNIC, toast, toastIcon } from './support/room';
import { answerParty, CODING, JAZZ, MY_HIKE, openAt, requestFor, RUN } from './support/party';
import { askMainServer, PHONE_NOW } from './support/server';

// 파티 모집글, the screen that a room, an invitation, the Assistant's cards and 행사 open, against the fake main server.
// It shows what 찾기's sheet shows (P06 ticket 12).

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

// The 재즈 정기공연 that JAZZ goes with, as the 행사 tab's list holds it.
const JAZZ_SHOW = { ...CAREER, id: 'e-jazz', title: '재즈 정기공연' };

let server: FakeServer;
let setAnswers: ReturnType<typeof answerParty>;

// 김민준's Approval Quest on the hobby board, which the User holds, posted yesterday.
const HIS_HOLD = { ...HIS_PICNIC, joinPolicy: 'approval', createdAt: '2026-10-05T01:00:00.000Z' } as const;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  setAnswers = answerParty(server, { quests: [MY_HIKE, HIS_HOLD] });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('파티 모집글', () => {
  it('shows the post with 참여하기 for an Open Quest', async () => {
    await openAt(`/post/${RUN.id}`);

    expect(screen.getByText('취미 게시판')).toBeVisible();
    expect(screen.getByText('3/8명')).toBeVisible();
    expect(screen.getByText('최유나 · 모집자')).toBeVisible();
    expect(screen.getByText('디자인학부 · 30분 전')).toBeVisible();
    expect(screen.getByRole('header', { name: RUN.title })).toBeVisible();
    expect(screen.getByText('최유나 외 2명 · 친구 1명 포함')).toBeVisible();
    expect(screen.getByRole('button', { name: '참여하기' })).toBeVisible();
  });

  it('shows the Leader’s Avatar once, without the members’ faces', async () => {
    await openAt(`/post/${RUN.id}`);

    expect(screen.getAllByRole('image', { name: /^[가-힣]{3}$/u })).toEqual([
      screen.getByRole('image', { name: '최유나' }),
    ]);
    expect(within(screen.getByLabelText('추천 이유')).getByText('친구 최유나님이 모집했어요.')).toBeVisible();
  });
});

describe('the event’s line on 파티 모집글', () => {
  it('shows the Global Event’s post with its event line, which opens the event’s detail over the post', async () => {
    const back = holdBackButton();
    server.on('GET /global-events', { status: 200, body: [JAZZ_SHOW] });
    const user = await openAt(`/post/${JAZZ.id}`);

    expect(screen.getByText('시간 미정')).toBeVisible();
    expect(screen.getByText('장소 미정')).toBeVisible();
    await user.press(screen.getByRole('button', { name: `행사 · ${JAZZ_SHOW.title}` }));
    await pass(500);

    const detail = within(screen.getByTestId('event-detail'));
    expect(detail.getByRole('header', { name: JAZZ_SHOW.title })).toBeVisible();
    expect(screen.queryByRole('button', { name: /찾기\/모집|모집 중인 파티/u })).toBeNull();

    expect(await back()).toBe(true);
    await pass(500);

    expect(screen.queryByTestId('event-detail')).toBeNull();
    expect(shownAddress()).toBe(`/post/${JAZZ.id}`);
  });

  it('draws the event line as plain words when the 행사 list does not hold the event', async () => {
    await openAt(`/post/${JAZZ.id}`);

    expect(screen.queryByRole('button', { name: `행사 · ${JAZZ_SHOW.title}` })).toBeNull();
    expect(within(screen.getByTestId('event-line')).getByText(JAZZ_SHOW.title)).not.toHaveStyle({
      color: color.blue600,
    });
  });
});

describe('asking to join on 파티 모집글', () => {
  it('asks to join an Approval Quest, then waits with 신청 취소, which asks first as 찾기’s sheet does', async () => {
    server.on('POST /quest-join-requests', { status: 201, body: requestFor(CODING) });
    server.on('POST /quest-join-requests/qr1/withdraw', { status: 204 });
    const user = await openAt(`/post/${CODING.id}`);

    await user.press(screen.getByRole('button', { name: '참여 신청' }));
    setAnswers({ requests: [requestFor(CODING)] });
    await answer(user, '참여 신청');
    expect(screen.getByText('참여 신청을 기다리는 중이에요')).toBeVisible();

    await user.press(screen.getByRole('button', { name: '신청 취소' }));
    await pass(500);
    expect(screen.getByText(`‘${CODING.title}’ 참여 신청을 취소할까요?`)).toBeVisible();
    expect(screen.getByText('파티장에게 보낸 신청이 사라져요.')).toBeVisible();
    expect(server.received('POST /quest-join-requests/qr1/withdraw')).toHaveLength(0);

    setAnswers({ requests: [] });
    await answer(user, '신청 취소');
    expect(server.received('POST /quest-join-requests/qr1/withdraw')).toHaveLength(1);
    expect(toast()).toHaveTextContent('신청을 취소했어요');
    expect(screen.getByRole('button', { name: '참여 신청' })).toBeVisible();
  });

  it('says, as 보낸 신청 does, that the Leader declined when a withdrawal finds no request', async () => {
    setAnswers({ requests: [requestFor(CODING)] });
    server.on('POST /quest-join-requests/qr1/withdraw', refusal(404, 'QUEST_JOIN_REQUEST_NOT_FOUND'));
    const user = await openAt(`/post/${CODING.id}`);

    await user.press(screen.getByRole('button', { name: '신청 취소' }));
    await pass(500);
    await answer(user, '신청 취소');

    expect(toast()).toHaveTextContent('파티장이 신청을 받지 않았어요');
    expect(toastIcon()).toBe('alert');
  });
});

describe('파티 모집글 of a full 파티', () => {
  it('shows 정원이 다 찼어요 in place of 참여하기, and it takes no press', async () => {
    setAnswers({ recruiting: [{ ...RUN, holderCount: 8 }, CODING, JAZZ] });
    await openAt(`/post/${RUN.id}`);

    expect(screen.getByText('8/8명')).toBeVisible();
    expect(screen.getByRole('button', { name: '정원이 다 찼어요' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: '참여하기' })).toBeNull();
  });

  it('shows 정원이 다 찼어요 in place of 참여 신청 for an Approval Quest', async () => {
    setAnswers({ recruiting: [RUN, { ...CODING, holderCount: 4 }, JAZZ] });
    await openAt(`/post/${CODING.id}`);

    expect(screen.getByRole('button', { name: '정원이 다 찼어요' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: '참여 신청' })).toBeNull();
  });

  it('still waits with 신청 취소 when the User’s request waits', async () => {
    const full = { ...CODING, holderCount: 4 };
    setAnswers({ recruiting: [RUN, full, JAZZ], requests: [requestFor(full)] });
    await openAt(`/post/${CODING.id}`);

    expect(screen.getByText('참여 신청을 기다리는 중이에요')).toBeVisible();
    // On the footer floor's column a note that flexes takes the height of its padding alone, and its words are cut
    // away (the emulator, 2026-12-02).
    expect(screen.getByText('참여 신청을 기다리는 중이에요')).not.toHaveStyle({ flex: 1 });
    expect(screen.getByRole('button', { name: '신청 취소' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: '정원이 다 찼어요' })).toBeNull();
  });
});

describe('관심 없음 on 파티 모집글', () => {
  it('asks in a dialog, and 숨기기 hides the post and goes back to 찾기', async () => {
    const user = await openAt('/party');
    await act(() => {
      router.push(`/post/${RUN.id}`);
    });
    await pass(500);

    await user.press(screen.getByRole('button', { name: '관심 없음' }));
    expect(screen.getByRole('header', { name: `‘${RUN.title}’를 숨길까요?` })).toBeVisible();
    await answer(user, '숨기기');

    expect(shownAddress()).toBe('/party');
    expect(screen.queryByText(RUN.title)).toBeNull();
  });

  it('stays on 취소', async () => {
    const user = await openAt(`/post/${RUN.id}`);

    await user.press(screen.getByRole('button', { name: '관심 없음' }));
    await answer(user, '취소');

    expect(shownAddress()).toBe(`/post/${RUN.id}`);
    expect(screen.getByRole('header', { name: RUN.title })).toBeVisible();
  });
});

describe('파티 모집글 of a Quest the User holds', () => {
  it('notes that another Holder already holds it', async () => {
    await openAt(`/post/${HIS_HOLD.id}`);

    expect(screen.getByText('이미 참여 중인 파티예요')).toBeVisible();
    expect(screen.getByText('이미 참여 중인 파티예요')).not.toHaveStyle({ flex: 1 });
    expect(screen.queryByRole('button', { name: '참여하기' })).toBeNull();
  });

  it('lets the Leader end it with 파티 없애기, for every Holder', async () => {
    server.on(`POST /quests/${MY_HIKE.id}/end`, { status: 204 });
    const user = await openAt(`/post/${MY_HIKE.id}`);

    await user.press(screen.getByRole('button', { name: '파티 없애기' }));
    expect(screen.getByText('모집글과 함께 사라져요.')).toBeVisible();
    await answer(user, '파티 없애기');

    expect(server.received(`POST /quests/${MY_HIKE.id}/end`)).toHaveLength(1);
    expect(toast()).toHaveTextContent(/^파티를 없앴어요$/u);
  });

  it('opens the form in its edit mode with 수정하기', async () => {
    server.on(`GET /quests/${MY_HIKE.id}`, { status: 200, body: MY_HIKE });
    const user = await openAt(`/post/${MY_HIKE.id}`);

    await user.press(screen.getByRole('button', { name: '수정하기' }));
    await pass(500);

    expect(screen.getByRole('header', { name: '파티 수정' })).toBeVisible();
    expect(screen.getByDisplayValue(MY_HIKE.title)).toBeVisible();
  });
});

describe('the place of a 파티 picked on the map', () => {
  it('opens a small map with its pin from its words on the 모집글, which show the › of a line that opens', async () => {
    const user = await openAt(`/post/${RUN.id}`);
    expect(screen.getByTestId('place-chevron', { includeHiddenElements: true })).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: '버들골 (100동) 입구' }));
    await pass(500);

    const sheet = within(screen.getByLabelText('장소'));
    expect(sheet.getByLabelText('장소 · 버들골 (100동) 입구')).toBeVisible();
    expect(sheet.getByText('버들골 (100동) 입구')).toBeVisible();
  });

  it('leaves 장소 미정 as words', async () => {
    await openAt(`/post/${CODING.id}`);

    expect(screen.getByText('장소 미정')).toBeVisible();
    expect(screen.queryByRole('button', { name: '장소 미정' })).toBeNull();
    expect(screen.queryByTestId('place-chevron', { includeHiddenElements: true })).toBeNull();
  });
});

describe("파티 모집글's head", () => {
  it('draws the rule under "‹ 파티 모집글", as the post as a sheet and the other screens do', async () => {
    await openAt(`/post/${RUN.id}`);

    expect(within(screen.getByTestId('full-screen-panel')).getByTestId('app-bar')).toHaveStyle({
      borderBottomWidth: 1,
      borderBottomColor: color.border,
    });
  });
});
