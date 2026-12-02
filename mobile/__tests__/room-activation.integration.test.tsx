/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { socketServer } from './support/live';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import {
  activationBox,
  answer,
  answerMyParty,
  answerRoom,
  DINNER_PARTY_MINE,
  HIS_PICNIC,
  ME_HOLDER,
  MIN_JUN_HOLDER,
  myPicnicParty,
  openRoom,
  PICNIC,
  PICNIC_PARTY,
  SEO_YEON_HOLDER,
  toast,
} from './support/room';
import { askMainServer, ME_ID, MIN_JUN, PHONE_NOW } from './support/server';
import { keep } from '@/storage/kept';

// The app bar of a Quest's room, its 활성화 (the domain Party opened for the Quest) and the card of a running one,
// against the fake main server.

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

const NOT_DONE = '요청하지 못했어요. 다시 시도해 주세요';

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerRoom(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("the room's app bar and title", () => {
  it('shows the Leader of an Open Quest the title, the ⋮ and 파티 설정, with no 모집글 보기 or badges', async () => {
    await openRoom();

    // 퀘스트 in the head for every kind; the kind is the chip over the title (P06 tickets 90 and 180).
    expect(screen.getByRole('header', { name: '퀘스트' })).toBeVisible();
    expect(screen.getByTestId('room-kind')).toHaveTextContent('공개 파티');
    expect(screen.getByRole('button', { name: '뒤로' })).toBeVisible();
    // The ⋮ opens the 파티 form; the title has no pencil and 파티 설정 is a line to read (P06 ticket 198).
    expect(screen.getByRole('header', { name: '자하연 피크닉' })).toBeVisible();
    expect(screen.getByRole('button', { name: '더보기' })).toBeVisible();
    expect(screen.queryByRole('button', { name: '퀘스트 수정' })).toBeNull();
    expect(screen.getByLabelText('파티 설정 공개 · 4명')).toBeVisible();
    expect(screen.queryByRole('button', { name: '모집글 보기' })).toBeNull();
    for (const badge of ['파티 · 3/4명', '내가 만든 파티', '비공개']) {
      expect(screen.queryByText(badge)).toBeNull();
    }
    // 퀘스트 is the app bar's title alone, never a badge.
    expect(screen.getAllByText('퀘스트')).toHaveLength(1);
  });
});

// What the help's "?" said: its first line was the caption under the button until P06 ticket 198, whose question now
// says it; the next two are said by the questions a press asks (전체 위치 공유, another Party), and the last is the
// reason shown while no step is ahead (P06 ticket 90).
const CAPTION = '켜면 참여한 멤버끼리만 지도에서 서로의 위치를 봐요';

// The room's body fades out over the activation bar while more of it lies below, as every full screen's does over
// its footer floor (P06-187).
describe("the room's body over the activation bar", () => {
  it('fades out over the bar while more lies below, and not once all of it shows', async () => {
    await openRoom(HIS_PICNIC);
    const body = screen.getByTestId('full-screen-panel-body');

    await fireEvent(body, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 360, height: 500 } } });
    await fireEvent(body, 'contentSizeChange', 360, 900);
    expect(screen.getByTestId('footer-floor-fade')).toBeOnTheScreen();

    await fireEvent.scroll(body, {
      nativeEvent: {
        contentOffset: { x: 0, y: 400 },
        contentSize: { width: 360, height: 900 },
        layoutMeasurement: { width: 360, height: 500 },
      },
    });
    expect(screen.queryByTestId('footer-floor-fade')).toBeNull();
  });
});

describe('활성화 while none runs', () => {
  it('shows 파티 활성화 with no caption under it, and no ?', async () => {
    await openRoom(HIS_PICNIC);
    expect(activationBox().queryByText('아직 활성화하지 않았어요')).toBeNull();

    expect(activationBox().getByRole('button', { name: '파티 활성화' })).toBeEnabled();
    expect(activationBox().queryByText(CAPTION)).toBeNull();
    expect(screen.queryByRole('button', { name: '파티 활성화 도움말' })).toBeNull();
  });

  it('opens the Party for the Quest, closed and for 8, after the sheet, and shows that the User is in it', async () => {
    const mine = answerMyParty(server, null);
    server.on('POST /parties', () => {
      mine.set(myPicnicParty(ME_ID, [{ id: ME_ID, name: '홍길동', department: '컴퓨터공학부' }]));
      return { status: 201, body: myPicnicParty(ME_ID, [{ id: ME_ID, name: '홍길동', department: '컴퓨터공학부' }]) };
    });
    const user = await openRoom(HIS_PICNIC);

    await user.press(screen.getByRole('button', { name: '파티 활성화' }));

    expect(screen.getByRole('header', { name: '파티를 활성화할까요?' })).toBeVisible();
    expect(screen.getByText('멤버 2명에게 알림이 가요. 수락한 멤버끼리 서로의 정확한 위치를 봐요.')).toBeVisible();
    await answer(user, '활성화');

    expect(server.received('POST /parties').map(({ body }) => body)).toEqual([
      { title: '자하연 피크닉', capacity: 8, joinPolicy: 'closed', questId: PICNIC.id },
    ]);
    expect(toast()).toHaveTextContent(/^파티를 활성화했어요$/u);
    // The pinned bar reads the running state in the same place (P06 ticket 90).
    expect(activationBox().getByText('위치 공유 중')).toBeVisible();
    expect(activationBox().getByLabelText('나 참여 중')).toBeVisible();
    expect(activationBox().getByRole('button', { name: '활성화 끄기' })).toBeVisible();
  });
});

describe('활성화 running', () => {
  it('shows the names of those in and 나도 참여 without 거절 in the pinned bar', async () => {
    answerMyParty(server, null);
    server.on('GET /parties', { status: 200, body: [{ ...PICNIC_PARTY, members: [MIN_JUN_HOLDER, SEO_YEON_HOLDER] }] });
    await openRoom(HIS_PICNIC);

    const card = within(screen.getByTestId('activation-join'));
    expect(card.getByLabelText('김민준, 이서연 참여 중')).toBeVisible();
    expect(card.getByRole('button', { name: '나도 참여' })).toBeVisible();
    expect(card.queryByRole('button', { name: '거절' })).toBeNull();
  });

  it('shows the same bar to a User who declined it on 내 파티', async () => {
    await keep({ declinedParties: [PICNIC_PARTY.id] });
    answerMyParty(server, null);
    server.on('GET /parties', { status: 200, body: [PICNIC_PARTY] });
    await openRoom(HIS_PICNIC);

    const card = within(screen.getByTestId('activation-join'));
    expect(card.getByLabelText('김민준 참여 중')).toBeVisible();
    expect(card.getByRole('button', { name: '나도 참여' })).toBeVisible();
  });

  it('reads 위치 공유 중 with 끄기 while the User is in, with the names in the order they entered and no switch', async () => {
    answerMyParty(server, myPicnicParty(MIN_JUN.id, [MIN_JUN_HOLDER, ME_HOLDER, SEO_YEON_HOLDER]));
    await openRoom(HIS_PICNIC);

    const card = within(screen.getByTestId('activation-on'));
    expect(card.getByText('위치 공유 중')).toBeVisible();
    expect(card.getByLabelText('김민준, 나, 이서연 참여 중')).toBeVisible();
    expect(card.getByRole('button', { name: '활성화에서 나가기' })).toBeVisible();
    expect(screen.queryByRole('switch', { name: '내 위치 공유' })).toBeNull();
  });
});

describe('opening 활성화 beside another Party', () => {
  it('leaves the Party the User is in first, after saying so', async () => {
    answerMyParty(server, DINNER_PARTY_MINE);
    server.on('POST /parties/mine/leave', { status: 204 });
    server.on('POST /parties', { status: 201, body: myPicnicParty() });
    const user = await openRoom();

    await user.press(screen.getByRole('button', { name: '파티 활성화' }));

    expect(
      screen.getByText(
        '멤버 2명에게 알림이 가요. 수락한 멤버끼리 서로의 정확한 위치를 봐요.\n한 번에 한 파티에만 참여할 수 있어요. 지금 참여 중인 ‘저녁 먹으러 가요’ 활성화에서는 나가게 돼요.',
      ),
    ).toBeVisible();
    await answer(user, '활성화');
    const asked = server.received().map(({ method, path }) => `${method} ${path}`);
    expect(asked.indexOf('POST /parties/mine/leave')).toBeLessThan(asked.indexOf('POST /parties'));
  });

  it('enters the Party another Holder opened at the same moment', async () => {
    server.on('POST /parties', refusal(409, 'PARTY_EXISTS_FOR_QUEST', { partyId: PICNIC_PARTY.id }));
    server.on(`POST /parties/${PICNIC_PARTY.id}/join`, { status: 201, body: myPicnicParty(MIN_JUN.id) });
    const user = await openRoom();

    await user.press(screen.getByRole('button', { name: '파티 활성화' }));
    await answer(user, '활성화');

    expect(server.received(`POST /parties/${PICNIC_PARTY.id}/join`)).toHaveLength(1);
    expect(toast()).toHaveTextContent('이미 활성화된 파티에 참여했어요');
  });
});

describe('a refused opening of 활성화', () => {
  it.each([
    [refusal(409, 'QUEST_ENDED'), '일정이 모두 끝난 파티는 활성화할 수 없어요'],
    [refusal(409, 'ALREADY_IN_PARTY'), '이미 다른 활성화에 참여 중이에요'],
    [refusal(500), NOT_DONE],
    ['no-answer' as const, NOT_DONE],
  ])('says why it was not opened, and fetches the Party again: %j', async (reply, words) => {
    server.on('POST /parties', reply);
    const user = await openRoom();
    const before = server.received('GET /parties/mine').length;

    await user.press(screen.getByRole('button', { name: '파티 활성화' }));
    await answer(user, '활성화');

    expect(toast()).toHaveTextContent(words);
    expect(server.received('GET /parties/mine').length).toBeGreaterThan(before);
  });
});

describe('활성 파티 for a Party tied to no Quest', () => {
  it('asks to leave it, since it has no room', async () => {
    answerMyParty(server, { ...myPicnicParty(MIN_JUN.id), quest: null });
    server.on('POST /parties/mine/leave', { status: 204 });
    const user = await openMain();

    await user.press(screen.getByRole('button', { name: '활성 파티 자하연 피크닉 열기' }));
    expect(screen.getByRole('header', { name: '활성화에서 나갈까요?' })).toBeVisible();
    await answer(user, '나가기');

    expect(shownAddress()).toBe('/main');
    expect(server.received('POST /parties/mine/leave')).toHaveLength(1);
  });
});

describe('the room of a Quest the User no longer holds', () => {
  it('closes the room when the User no longer holds the Quest', async () => {
    await openRoom();
    await socketServer((socket) => {
      socket.accept();
    });

    server.on(`GET /quests/${PICNIC.id}`, refusal(404, 'QUEST_NOT_FOUND'));
    await socketServer((socket) => {
      socket.send('quests-changed');
    });
    await pass(500);

    // The toast is the signed-in layout's, which `party-gone` covers.
    expect(shownAddress()).toBe('/main');
  });
});
