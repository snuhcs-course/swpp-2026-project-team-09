/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Board, SubQuest, TimetableClass, Weekday } from '@/api/types';
import { NO_RESULTS } from '@/design-system';
import { matchesWords } from '@/features/search/matches-words';
import { koreaClock, koreaMinutes, koreaWeekday } from '@/korea-time';
import { boardName } from './boards';
import type { PostView } from './posts';

// 찾기's search and order, and the 모집글's line when a step falls in one of the User's Classes.

// Whether the post's title, text or place hold the words, spaces and every '#' left out.
export function matchesSearch(post: PostView, search: string): boolean {
  return matchesWords(search, [post.title, post.description, post.place]);
}

// 모집 중인 파티: the posts that match the search, in the order given.
export function findPosts(posts: readonly PostView[], search: string): PostView[] {
  return posts.filter((post) => matchesSearch(post, search));
}

// 찾기's filter: one board, or 전체.
export type BoardFilter = Board | 'all';

// The posts on the board, in the order given; 전체 keeps them all.
export function postsOnBoard(posts: readonly PostView[], board: BoardFilter): PostView[] {
  return posts.filter((post) => board === 'all' || post.board === board);
}

// What 찾기 says when nothing is left: "식사 게시판에 모집 중인 파티가 없어요" for a board, "결과 없음" for 전체 and a
// search.
export function noPostsWords(board: BoardFilter): string {
  return board === 'all' ? NO_RESULTS : `${boardName(board)}에 모집 중인 파티가 없어요`;
}

const WEEKDAYS: readonly Weekday[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function minutesOf(clock: string): number {
  const [hour = 0, minute = 0] = clock.split(':').map(Number);
  return hour * 60 + minute;
}

// The 모집글's one line under its `일정` (P06 ticket 180, in place of 추천 이유): the first step that starts during one of
// the User's Classes, "10:00 고급컴퓨터구조 수업과 겹쳐요"; null when none does or the timetable could not be read.
export function overlapOf(
  steps: readonly Pick<SubQuest, 'startsAt'>[],
  classes: readonly TimetableClass[] | null,
): string | null {
  for (const { startsAt } of steps) {
    if (startsAt !== null && classes !== null) {
      const start = new Date(startsAt);
      const weekday = WEEKDAYS[koreaWeekday(start)];
      const minute = koreaMinutes(start);
      const during = classes.find(({ times }) =>
        times.some(
          (time) => time.weekday === weekday && minutesOf(time.startTime) <= minute && minute < minutesOf(time.endTime),
        ),
      );
      if (during !== undefined) {
        return `${koreaClock(startsAt)} ${during.courseName} 수업과 겹쳐요`;
      }
    }
  }
  return null;
}
