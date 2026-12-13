/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { Friend, Lobby, Party, Position, Quest } from '@/api/types';
import type { FriendRequests, JoinRequest, KeptNotification, QuestInvitation } from '@/api/waiting-types';
import { googleAvailable } from '@/auth/google';
import { dropHeldTokens, forgetTokens, keepTokens, type Tokens } from '@/auth/tokens';
import { type FakeServer, MAIN_SERVER, type Received, type Reply, SOCKET_SERVER, startFakeServer } from './fake-server';
import { idTokenOf } from './id-token';

// A build that asks the main server: it signs in with Google, which the test file replaces, and it has the servers'
// addresses. A test file that uses it mocks `@/auth/google` and `expo-secure-store`:
//
//   jest.mock('@/auth/google', () => ({ googleAvailable: jest.fn(), askGoogle: jest.fn(), forgetGoogle: jest.fn() }));
//   jest.mock('expo-secure-store', () => jest.requireActual<typeof SecureStoreFake>('./support/secure-store'));

export const ME_ID = '0b5f8a2e-6a43-4d4b-9a4b-1f3f6f1c9a01';

// An access token as the main server signs one, with the User's id as its subject. Nobody here checks the signature.
export function accessTokenOf(userId: string, serial = 1): string {
  return idTokenOf({ sub: userId, sid: 's1', serial, exp: 4_102_444_800 });
}

export const TOKENS: Tokens = { accessToken: accessTokenOf(ME_ID), refreshToken: 'refresh-1' };
export const RENEWED: Tokens = { accessToken: accessTokenOf(ME_ID, 2), refreshToken: 'refresh-2' };

// Starts the fake main server and makes the build one that asks it. `signedIn` keeps the tokens of a Session.
export async function askMainServer({ signedIn }: { signedIn: boolean }): Promise<FakeServer> {
  process.env.EXPO_PUBLIC_MAIN_SERVER_URL = MAIN_SERVER;
  process.env.EXPO_PUBLIC_SOCKET_SERVER_URL = SOCKET_SERVER;
  jest.mocked(googleAvailable).mockReturnValue(true);
  await forgetTokens();
  dropHeldTokens();
  if (signedIn) {
    await keepTokens(TOKENS);
  }
  return startFakeServer();
}

// --- The main server's answers ---

export const MIN_JUN: Friend = {
  id: '6d1c3f5e-1111-4a5b-8c9d-000000000001',
  name: '김민준',
  department: '컴퓨터공학부',
  level: 'exact',
  seen: 'exact',
  sharing: true,
  visible: true,
  askedOff: false,
  askedPlan: false,
};

export const JI_WOO: Friend = {
  id: '6d1c3f5e-2222-4a5b-8c9d-000000000002',
  name: '서지우',
  department: '경영학과',
  level: 'exact',
  seen: 'timetable',
  sharing: true,
  visible: false,
  askedOff: false,
  askedPlan: false,
};

export const LIBRARY_POSITION: Position = {
  userId: MIN_JUN.id,
  latitude: 37.4598,
  longitude: 126.9521,
  measuredAt: '2026-10-06T05:00:00.000Z',
};

export const LOBBY: Lobby = {
  profile: {
    name: '홍길동',
    department: '컴퓨터공학부',
    admissionYear: 2022,
    hashtags: ['러닝'],
    friendId: '7KX2M9QD',
    studentNumber: null,
    registeredName: null,
    affiliation: null,
  },
  masterSwitch: false,
  masterOffAsked: false,
  consent: { version: 3, usage: false },
};

// The moment the tests that ask the main server run at, by the phone's clock: 6 October 2026, 13:00 in Korea. Give it
// to `jest.useFakeTimers({ now: PHONE_NOW })`.
export const PHONE_NOW = new Date('2026-10-06T04:00:00.000Z');

// A Quest the User holds with 김민준, which no Party names: a Shared Quest, tonight at 20:10.
export const DINNER: Quest = {
  id: '9a7e0c1d-0000-4f00-8000-00000000d001',
  title: '저녁 약속',
  globalEvent: null,
  leader: { id: ME_ID, name: '홍길동', department: '컴퓨터공학부' },
  capacity: 2,
  joinPolicy: 'closed',
  holders: [
    { id: ME_ID, name: '홍길동', department: '컴퓨터공학부' },
    { id: MIN_JUN.id, name: MIN_JUN.name, department: MIN_JUN.department },
  ],
  subQuests: [
    {
      id: '9a7e0c1d-0000-4f00-8000-00000000d002',
      attending: false,
      title: '저녁 약속',
      startsAt: '2026-10-06T11:10:00.000Z',
      endsAt: '2026-10-06T12:30:00.000Z',
      place: { placeId: 'p63', label: '학생회관 (63동)', latitude: 37.45932, longitude: 126.95058 },
      completion: 'by_time',
      cancelled: false,
      ended: false,
    },
  ],
  classQuest: false,
  waitingJoinRequests: 0,
  board: null,
  description: '',
  createdAt: '2026-10-05T09:00:00.000Z',
};

// A walk found along the one stroke between its ends: an answer's walk is drawn only along a path found, never straight
// (the user's phone, 2026-11-30), so the main screen's walks find this one unless a test says otherwise.
function straightPath(request: Received): Reply {
  const { startLatitude, startLongitude, endLatitude, endLongitude } = request.query;
  const line = [
    { latitude: Number(startLatitude), longitude: Number(startLongitude) },
    { latitude: Number(endLatitude), longitude: Number(endLongitude) },
  ];
  return { status: 200, body: { status: 'OK', route: { line, distance: 300, duration: 240 } } };
}

// What every route of the main screen answers, for a User in no Party.
export function answerMainScreen(server: FakeServer): void {
  server.on('POST /lobby', { status: 200, body: LOBBY });
  server.on('GET /friends', { status: 200, body: [MIN_JUN, JI_WOO] });
  server.on('GET /positions', { status: 200, body: [LIBRARY_POSITION] });
  server.on('GET /quests', { status: 200, body: [DINNER] });
  server.on('GET /parties', { status: 200, body: [] });
  server.on('GET /parties/mine', {
    status: 404,
    body: { statusCode: 404, error: 'Not Found', code: 'NOT_IN_PARTY', message: 'The User is in no Party.' },
  });
  server.on('GET /walking-route', straightPath);
  server.on('GET /friend-requests', { status: 200, body: { received: [], sent: [] } });
  server.on('GET /quest-invitations', { status: 200, body: [] });
  server.on('GET /global-events', { status: 200, body: [] });
  server.on('GET /quests/recruiting', { status: 200, body: [] });
}

// --- What waits for the User, which 알림 lists ---

const SEO_YEON = { id: '6d1c3f5e-3333-4a5b-8c9d-000000000003', name: '이서연', department: '경영학과' };
const TAE_O = { id: '6d1c3f5e-4444-4a5b-8c9d-000000000004', name: '윤태오', department: '물리천문학부' };

export const FRIEND_REQUESTS: FriendRequests = {
  received: [{ id: 'fr1', sender: { name: '한도경', department: '산업공학과' }, sentAt: '2026-10-06T03:00:00.000Z' }],
  sent: [],
};

export const INVITATION: QuestInvitation = {
  id: 'qi1',
  quest: {
    id: '9a7e0c1d-0000-4f00-8000-00000000e001',
    title: '물리 실험 보고서',
    globalEvent: null,
    leader: TAE_O,
    holderCount: 1,
    capacity: 4,
    joinPolicy: 'closed',
    board: null,
    description: '실험 3 보고서 같이 정리해요.',
    createdAt: '2026-10-06T03:20:00.000Z',
  },
  sentAt: '2026-10-06T03:30:00.000Z',
  invitedBy: TAE_O,
  // Tomorrow, Wednesday 7 October, at 19:00 in Korea, at a point picked on the map.
  nextSubQuest: {
    id: 'sq-report',
    title: '보고서 정리',
    startsAt: '2026-10-07T10:00:00.000Z',
    endsAt: null,
    place: { placeId: null, label: '301동 앞', latitude: 37.4602, longitude: 126.9523 },
  },
};

// The Party opened for the dinner by 김민준, which the User has not entered.
// The same Quest met at a point with no building, for the tests of a pressed building's own card: at 학생회관's point
// a press on the building opens the Quest's card (P06 ticket 92).
export const DINNER_AWAY: Quest = {
  ...DINNER,
  subQuests: DINNER.subQuests.map((step) => ({
    ...step,
    place: { placeId: null, label: '자하연 앞', latitude: 37.46016, longitude: 126.95182 },
  })),
};

// The main screen as `answerMainScreen` answers it, with the Quest away from 학생회관.
export function answerMainScreenAway(server: FakeServer): void {
  answerMainScreen(server);
  server.on('GET /quests', { status: 200, body: [DINNER_AWAY] });
}

export const DINNER_PARTY: Party = {
  id: 'pa1',
  title: '저녁 먹으러 가요',
  memberCount: 1,
  capacity: 4,
  joinPolicy: 'closed',
  quest: { id: DINNER.id, title: '저녁 약속', globalEvent: null },
  holdsQuest: true,
  friends: [{ id: MIN_JUN.id, name: MIN_JUN.name, department: MIN_JUN.department }],
  leader: { id: MIN_JUN.id, name: MIN_JUN.name },
};

// A Quest the User leads that others ask to join, and two requests to it.
export const STUDY: Quest = {
  ...DINNER,
  id: '9a7e0c1d-0000-4f00-8000-00000000f001',
  title: '알고리즘 스터디',
  capacity: 6,
  joinPolicy: 'approval',
  board: 'career',
  holders: [{ id: ME_ID, name: '홍길동', department: '컴퓨터공학부' }],
};

export const JOIN_REQUESTS: JoinRequest[] = [
  {
    id: 'jr1',
    user: { id: TAE_O.id, name: TAE_O.name, department: TAE_O.department },
    sentAt: '2026-10-06T03:40:00.000Z',
  },
  { id: 'jr2', user: SEO_YEON, sentAt: '2026-10-06T03:50:00.000Z' },
];

// A Notification the main server keeps: 김민준 accepted the invitation into the dinner, two minutes before the phone's
// now. It opens the dinner's card on the map.
export const ACCEPTED: KeptNotification = {
  id: 'n1',
  kind: 'accepted',
  title: '김민준님이 초대를 수락했어요',
  line: '저녁 약속',
  at: '2026-10-06T12:58:00+09:00',
  url: `/main?card=party:${DINNER.id}`,
};

// The Leader's time to leave for the dinner, kept by the main server for 12:18 in Korea on the phone's day.
export const LEAVE_BY: KeptNotification = {
  id: `leave-by:party:${DINNER.id}`,
  kind: 'leave-by',
  title: '지금 나서요',
  ahead: '12:18 나설 시각',
  line: '학생회관식당까지 걸어서 15분',
  at: '2026-10-06T12:18:00+09:00',
  url: `/main?card=party:${DINNER.id}`,
};
