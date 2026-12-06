/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import * as clock from '@/clock';
import { mockClient } from '@/api/mock/client';
import { ME } from '@/api/mock/data/frame';
import { exampleBookings } from '@/api/mock/library-transport';
import { practiceClientOf } from '@/api/practice';
import type { ShownClient } from '@/api/quest-parts-types';
import { withQuestParts } from '@/api/quest-parts/with-parts';
import { koreaDateKey } from '@/korea-time';
import { shownBookings } from '@/library/cards/bookings';

// What Practice answers for the tabs' own tours (P09 ticket 11, ADR 0016): each list a step's thing is drawn from
// holds an example, so that every step of a tab has its thing on screen whatever the User's own tabs hold.

function practice(): ShownClient {
  return practiceClientOf(() => withQuestParts(mockClient, 'mock'), ME.id);
}

describe('Practice’s examples for the tabs’ own tours', () => {
  it('lists a 모집글 for 파티’s 찾기', async () => {
    expect((await practice().listRecruitingQuests()).length).toBeGreaterThan(0);
  });

  it('lists a Global Event for 행사’s ☆ and party line', async () => {
    expect((await practice().listGlobalEvents()).length).toBeGreaterThan(0);
  });

  it('holds an invitation that waits for an answer, a Quest of today and a 관정도서관 booking for 오늘', async () => {
    const today = koreaDateKey(clock.now());

    expect((await practice().listQuestInvitations()).length).toBeGreaterThan(0);
    const starts = (await practice().listQuests()).flatMap(({ subQuests }) =>
      subQuests.map(({ startsAt }) => startsAt),
    );
    expect(starts.some((startsAt) => startsAt !== null && koreaDateKey(new Date(startsAt)) === today)).toBe(true);
    expect(shownBookings(exampleBookings(), { until: null }, today).length).toBeGreaterThan(0);
  });

  it('holds classes for 내 정보’s Timetable and Friends for its 친구 관리', async () => {
    expect((await practice().listClasses()).length).toBeGreaterThan(0);
    expect((await practice().listFriends()).length).toBeGreaterThan(0);
  });
});
