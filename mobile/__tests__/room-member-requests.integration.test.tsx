/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answer, answerRoom, HIS_PICNIC, openRoom, PICNIC, SEO_YEON_HOLDER, toast, toastIcon } from './support/room';
import { askMainServer, JI_WOO, JOIN_REQUESTS, MIN_JUN, PHONE_NOW } from './support/server';

// The room's 친구 추가 on another member's row, an icon that asks first, and the Leader's mark on a request from a User
// the Leader removed, against the fake main server. 김민준 is a Friend of the User and 이서연 is not.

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

const QUEST = `/quests/${PICNIC.id}`;
const SEO_YEON = SEO_YEON_HOLDER;
const SENT_AT = '2026-10-06T03:00:00.000Z';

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

function section(name: string): ReturnType<typeof within> {
  return within(screen.getByLabelText(name));
}

function answerFriendRequests(body: object): void {
  server.on('GET /friend-requests', { status: 200, body: { received: [], sent: [], ...body } });
}

// 이서연's request accepted, after which the Friends hold her.
function answerAccepting(): void {
  let accepted = false;
  server.on('POST /friend-requests/fr7/accept', () => {
    accepted = true;
    return { status: 204 };
  });
  const asFriend = { ...MIN_JUN, id: SEO_YEON.id, name: SEO_YEON.name, level: 'building' };
  server.on('GET /friends', () => ({ status: 200, body: accepted ? [MIN_JUN, JI_WOO, asFriend] : [MIN_JUN, JI_WOO] }));
}

describe('친구 추가 on 멤버', () => {
  it('is an icon on the row of a member who is no Friend only', async () => {
    await openRoom();

    expect(section('멤버').queryByRole('button', { name: '김민준님 친구 추가' })).toBeNull();
    expect(section('멤버').queryByRole('button', { name: '홍길동님 친구 추가' })).toBeNull();
    expect(section('멤버').getByRole('button', { name: '이서연님 친구 추가' })).toHaveTextContent(/^$/u);
  });

  it('is the same icon dimmed and not pressable once the User sent a request', async () => {
    answerFriendRequests({ sent: [{ id: 'fr8', receiver: SEO_YEON, sentAt: SENT_AT }] });

    await openRoom();

    const sent = section('멤버').getByRole('button', { name: '이서연님에게 친구 요청됨' });
    expect(sent).toBeDisabled();
    expect(sent).toHaveTextContent(/^$/u);
    expect(section('멤버').queryByRole('button', { name: '이서연님 친구 추가' })).toBeNull();
  });

  it('is 수락 when the member sent one, which accepts it', async () => {
    answerFriendRequests({ received: [{ id: 'fr7', sender: SEO_YEON, sentAt: SENT_AT }] });
    const user = await openRoom();
    answerAccepting();

    // Still words, and no question first.
    expect(section('멤버').getByRole('button', { name: '이서연님의 친구 요청 수락' })).toHaveTextContent('수락');
    await user.press(section('멤버').getByRole('button', { name: '이서연님의 친구 요청 수락' }));
    await pass(500);

    expect(server.received('POST /friend-requests/fr7/accept')).toHaveLength(1);
    expect(screen.getByRole('header', { name: '이서연님과 친구가 됐어요' })).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('is on the rows a Holder who does not lead sees too, alone', async () => {
    answerRoom(server, HIS_PICNIC);

    await openRoom(HIS_PICNIC);

    expect(section('멤버').getByRole('button', { name: '이서연님 친구 추가' })).toBeVisible();
    expect(section('멤버').queryByRole('button', { name: '이서연님에게 파티장 넘기기' })).toBeNull();
    expect(section('멤버').queryByRole('button', { name: '이서연님 내보내기' })).toBeNull();
  });
});

describe('친구 추가 asks first', () => {
  it('sends a Friend Request by user id on 요청', async () => {
    server.on('POST /friend-requests', { status: 201, body: { status: 'waiting' } });
    const user = await openRoom();

    await user.press(section('멤버').getByRole('button', { name: '이서연님 친구 추가' }));
    expect(screen.getByRole('header', { name: '이서연님에게 친구 요청을 보낼까요?' })).toBeVisible();
    expect(server.received('POST /friend-requests')).toHaveLength(0);
    await answer(user, '요청');

    expect(server.received('POST /friend-requests').map(({ body }) => body)).toEqual([{ userId: SEO_YEON.id }]);
    expect(toast()).toHaveTextContent('이서연님에게 친구 요청을 보냈어요');
    expect(toastIcon()).toBe('check');
  });

  it('sends nothing on 취소', async () => {
    const user = await openRoom();

    await user.press(section('멤버').getByRole('button', { name: '이서연님 친구 추가' }));
    await answer(user, '취소');

    expect(screen.queryByRole('header', { name: '이서연님에게 친구 요청을 보낼까요?' })).toBeNull();
    expect(server.received('POST /friend-requests')).toHaveLength(0);
  });
});

describe('친구 추가 refused', () => {
  it('says why, with the alert', async () => {
    server.on('POST /friend-requests', refusal(409, 'FRIEND_REQUEST_ALREADY_SENT'));
    const user = await openRoom();

    await user.press(section('멤버').getByRole('button', { name: '이서연님 친구 추가' }));
    await answer(user, '요청');

    expect(toast()).toHaveTextContent('이미 친구 요청을 보냈어요');
    expect(toastIcon()).toBe('alert');
  });
});

describe('신청 of an Open Quest', () => {
  it('lists the requests from Users the Leader removed, each marked 전에 내보낸 멤버', async () => {
    const [removed, other] = JOIN_REQUESTS;
    server.on(`GET ${QUEST}/join-requests`, {
      status: 200,
      body: [
        { ...removed, removedBefore: true },
        { ...other, removedBefore: false },
      ],
    });

    await openRoom(PICNIC);

    expect(section('참여 신청').getByRole('header', { name: '신청 2' })).toBeVisible();
    expect(section('참여 신청').getAllByText('전에 내보낸 멤버')).toHaveLength(1);
  });
});
