/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Weekday } from '../generated/prisma/client.js';
import { HolderDto } from './dto/quest.dto.js';

export interface ClassSession {
  weekday: Weekday;
  startTime: string;
  endTime: string;
  placeId: string | null;
  room: string | null;
}

export type FriendSession = ClassSession & { user: HolderDto };

// The course name is not compared, since people type it differently; a time without a Place or a room matches nobody.
function sameSession(a: ClassSession, b: ClassSession): boolean {
  return (
    a.placeId !== null &&
    a.room !== null &&
    a.weekday === b.weekday &&
    a.startTime === b.startTime &&
    a.endTime === b.endTime &&
    a.placeId === b.placeId &&
    a.room === b.room
  );
}

// The Friends with a time that is the same session as one of `times`, each once, in the order of GET /friends.
export function classmatesOf(times: readonly ClassSession[], friendTimes: readonly FriendSession[]): HolderDto[] {
  const found = new Map<string, HolderDto>();
  for (const friendTime of friendTimes) {
    if (times.some((time) => sameSession(time, friendTime))) {
      found.set(friendTime.user.id, friendTime.user);
    }
  }
  return [...found.values()].toSorted((a, b) => a.name.localeCompare(b.name, 'ko') || a.id.localeCompare(b.id));
}
