/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Friend, Position } from '@/api/types';
import { FRAME_NOW, frameTime } from './frame';

// The twelve Friends of the `Main` frame, in the order of their names as the main server lists them. Two have their
// location off: the User cannot see them, no position exists for them, and the two see each other's Timetable only.
interface MockFriend extends Friend {
  latitude: number | null;
  longitude: number | null;
}

function friend(id: string, name: string, department: string, at: readonly [number, number] | null): MockFriend {
  return {
    id,
    name,
    department,
    level: 'exact',
    seen: at === null ? 'timetable' : 'exact',
    sharing: true,
    visible: at !== null,
    askedOff: false,
    askedPlan: false,
    latitude: at?.[0] ?? null,
    longitude: at?.[1] ?? null,
  };
}

const MOCK_FRIENDS: readonly MockFriend[] = [
  friend('f6', '강도윤', '수리과학부', [37.45532, 126.95206]),
  friend('f1', '김민준', '컴퓨터공학부', [37.45952, 126.95209]),
  friend('f3', '박지호', '전기정보공학부', [37.46108, 126.9527]),
  friend('f11', '서지우', '심리학과', null),
  friend('f12', '신예린', '건축학과', null),
  friend('f8', '윤태오', '물리천문학부', [37.45478, 126.95062]),
  friend('f2', '이서연', '경영학과', [37.45942, 126.95038]),
  friend('f10', '임채원', '화학생물공학부', [37.45799, 126.94868]),
  friend('f5', '정하은', '컴퓨터공학부', [37.45026, 126.95234]),
  friend('f7', '조수아', '사회학과', [37.46271, 126.951]),
  friend('f4', '최유나', '디자인학부', [37.45848, 126.95523]),
  friend('f9', '한지민', '영어영문학과', [37.46097, 126.95338]),
];

// The member of the User's Party who is not a Friend. A Party's members see each other while the Party shares.
export const PARTY_MEMBER = { id: 'pm1', name: '오현우', department: '산업공학과' } as const;

const PARTY_MEMBER_POSITION: Position = {
  userId: PARTY_MEMBER.id,
  latitude: 37.45519,
  longitude: 126.95325,
  measuredAt: FRAME_NOW,
};

// Each Friend's Friend ID, by their id.
export const FRIEND_IDS: Readonly<Record<string, string>> = {
  f1: 'KM4J8QZA',
  f2: 'YS3N7WEB',
  f3: 'PJ5H2RXC',
  f4: 'CY6N9TUD',
  f5: 'JH7E3VKF',
  f6: 'KD8Y4MPG',
  f7: 'JS9A5NRH',
  f8: 'YT2E6QWJ',
  f9: 'HJ3M7XSK',
  f10: 'YC4W8ZTM',
  f11: 'SJ5U9BVN',
  f12: 'SY6R2CXP',
};

// Since when the User and each Friend have been Friends, by their id, as GET /friends says it. The mock invents these
// and the Friend IDs above, so that a Friend's profile shows its two lines on a build without the main server.
const FRIENDS_SINCE: Readonly<Record<string, string>> = {
  f1: '2026-10-03T14:05:00+09:00',
  f2: '2026-10-05T19:20:00+09:00',
  f3: '2026-10-08T12:40:00+09:00',
  f4: '2026-10-12T21:15:00+09:00',
  f5: '2026-10-14T10:30:00+09:00',
  f6: '2026-10-19T16:50:00+09:00',
  f7: '2026-10-22T13:05:00+09:00',
  f8: '2026-10-27T18:45:00+09:00',
  f9: '2026-10-30T11:10:00+09:00',
  f10: '2026-11-02T20:25:00+09:00',
  f11: '2026-11-05T15:35:00+09:00',
  f12: '2026-11-09T09:55:00+09:00',
};

export const FRIENDS: Friend[] = MOCK_FRIENDS.map(
  ({ id, name, department, level, seen, sharing, visible, askedOff, askedPlan }) => ({
    id,
    name,
    department,
    level,
    seen,
    sharing,
    visible,
    askedOff,
    askedPlan,
    friendId: FRIEND_IDS[id],
    friendsSince: FRIENDS_SINCE[id],
  }),
);

export const POSITIONS: Position[] = [
  ...MOCK_FRIENDS.flatMap(({ id, latitude, longitude }) =>
    latitude === null || longitude === null ? [] : [{ userId: id, latitude, longitude, measuredAt: FRAME_NOW }],
  ),
  PARTY_MEMBER_POSITION,
];

// The User's own Friend ID, as the Lobby gives it.
export const MY_FRIEND_ID = '7KX2M9QD';

// Users of the `Friends` frame who are no Friend, each with a Friend ID. The first three sent the User a Friend
// Request, as in the frame's 친구 요청; the User sent one to 백승호; 유지안 sent the User an Invite Link.
export const OTHER_USERS = [
  { id: 'u1', name: '한도경', department: '산업공학과', friendId: 'HD3K8P2R' },
  { id: 'u2', name: '김하늘', department: '컴퓨터공학부', friendId: 'KH4N9S3T' },
  { id: 'u3', name: '박서준', department: '기계공학부', friendId: 'PS5J2U4V' },
  { id: 'u4', name: '백승호', department: '작곡과', friendId: 'BS6H3W5X' },
  { id: 'u5', name: '유지안', department: '경제학부', friendId: 'YJ7A4Y6Z' },
] as const;

// The Friend Requests waiting when the app starts: from whom, to whom (`me` is the User) and when, the newest first.
export const FRIEND_REQUESTS = [
  { id: 'r1', from: 'u1', to: 'me', sentAt: frameTime('13:20') },
  { id: 'r2', from: 'u2', to: 'me', sentAt: frameTime('12:05') },
  { id: 'r3', from: 'u3', to: 'me', sentAt: frameTime('09:40') },
  { id: 'r4', from: 'me', to: 'u4', sentAt: frameTime('11:00') },
] as const;

// An Invite Link from 유지안 that the User can accept: the app opens it at `/invite/from-yujian`.
export const INVITE_LINK_FROM_YUJIAN = 'from-yujian';
