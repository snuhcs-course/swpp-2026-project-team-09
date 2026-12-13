/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type NotificationWords, type Told } from './notification.js';

// What two new Friends see of each other, as 오늘's record says it.
const FRIENDS_SEEN = {
  timetable: '시간표만 서로 보여요',
  building: '지금 있는 건물까지 서로 보여요',
  exact: '정확한 위치까지 서로 보여요',
} as const;

// "안진영님과 친구가 됐어요", on the card of the Friend, `friend:<userId>`, which opens the friend sheet.
export function friendsMadeWords({
  friendId,
  friendName,
  seen,
  rings,
}: Extract<Told, { kind: 'friends-made' }>): NotificationWords {
  const line = FRIENDS_SEEN[seen];
  return {
    title: `${friendName}님과 친구가 됐어요`,
    ahead: null,
    line,
    card: { kind: 'friend', id: friendId },
    about: null,
    rings,
    body: rings ? `${line}.` : null,
  };
}
