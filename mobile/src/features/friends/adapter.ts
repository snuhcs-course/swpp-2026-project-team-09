/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Friend, FriendLevel, LatLng, Position, Presence } from '@/api/types';
import type { FriendRequests } from '@/api/waiting-types';
import { KEPT_POSITION_MS, OLD_POSITION_MS } from '@/position';

// One row of the friend list, and a Friend's Avatar on the map.
export interface FriendView {
  id: string;
  name: string;
  department: string;
  presence: Presence;
  // "중앙도서관", the Place nearest a Friend the User can see; "위치 꺼짐" for one the User cannot.
  line: string;
  // "도보 4분", "근처" when the User and the Friend are nearest the same Place, or "" when it is not known.
  walk: string;
  photo: string | null;
  // Null when the Friend cannot be seen.
  position: LatLng | null;
  // How many minutes ago an old position was measured; null for a recent one and for none.
  minutesOld: number | null;
  // Whether the User can see the Friend on the map now, as the main server says.
  visible: boolean;
  // The User's own end of this friendship.
  level: FriendLevel;
  // What the two see of each other, as the main server says.
  seen: FriendLevel;
  sharing: boolean;
  friendId?: string;
  friendsSince?: string;
}

export const PRESENCE_LABEL: Record<Presence, string> = {
  on: '위치 켜짐',
  off: '위치 꺼짐',
};

// The walk the main server gives from the Place nearest the User to the Place nearest the Friend: "근처" when it is
// the same Place, and nothing when the main server does not know it, as while the User's own position is unknown.
export function walkWords(position: Position | undefined): string {
  const minutes = position?.walkMinutes ?? null;
  if (minutes === null) {
    return '';
  }
  return minutes === 0 ? '근처' : `도보 ${minutes}분`;
}

// A Friend's line by what the main server knows alone: the Place nearest a Friend the User can see, or "위치 켜짐"
// while that is not known, and "위치 꺼짐" for a Friend the User cannot see. The age of an old position goes after it
// where the line is shown (`withAge`).
function knownLine(visible: boolean, position: Position | undefined): string {
  if (!visible) {
    return PRESENCE_LABEL.off;
  }
  return position?.nearPlace ?? PRESENCE_LABEL.on;
}

const MINUTE_MS = 60 * 1000;

function ageOf({ measuredAt }: Position, now: Date): number {
  return now.getTime() - Date.parse(measuredAt);
}

// The positions the main server still keeps at `now`: one measured longer ago is no longer answered.
export function keptPositions(positions: readonly Position[], now: Date): Position[] {
  return positions.filter((position) => ageOf(position, now) < KEPT_POSITION_MS);
}

// How many whole minutes ago an old position was measured, or null for a recent one.
export function minutesOld(position: Position, now: Date): number | null {
  const age = ageOf(position, now);
  return age >= OLD_POSITION_MS ? Math.floor(age / MINUTE_MS) : null;
}

// A line with the age of an old position after it: "중앙도서관 · 3분 전 위치".
export function withAge(words: string, minutes: number | null): string {
  if (minutes === null) {
    return words;
  }
  return words === '' ? `${minutes}분 전 위치` : `${words} · ${minutes}분 전 위치`;
}

// Joins the Friends and their positions by the Friend's id, in the order of the Friends. A Friend whom the User
// cannot see has no position, also when an old one is still in the answer, and neither has a Friend whose position
// the main server no longer keeps at `now`.
export function toFriendViews(friends: readonly Friend[], positions: readonly Position[], now: Date): FriendView[] {
  const kept = keptPositions(positions, now);
  return friends.map(({ id, name, department, visible, level, seen, sharing, friendId, friendsSince }) => {
    const position = visible ? kept.find(({ userId }) => userId === id) : undefined;
    return {
      id,
      name,
      department,
      presence: visible ? 'on' : 'off',
      line: knownLine(visible, position),
      walk: walkWords(position),
      photo: null,
      position: position === undefined ? null : { latitude: position.latitude, longitude: position.longitude },
      minutesOld: position === undefined ? null : minutesOld(position, now),
      visible,
      level,
      seen,
      sharing,
      friendId,
      friendsSince,
    };
  });
}

// One Friend Request in a list of 친구 요청: the other User, who sent it or received it.
export interface FriendRequestView {
  id: string;
  name: string;
  department: string;
}

export interface FriendRequestsView {
  received: FriendRequestView[];
  sent: FriendRequestView[];
}

// The request's id comes last: the other User carries their own `id`, which would take its place.
export function toFriendRequestViews({ received, sent }: FriendRequests): FriendRequestsView {
  return {
    received: received.map(({ id, sender }) => ({ ...sender, id })),
    sent: sent.map(({ id, receiver }) => ({ ...receiver, id })),
  };
}
