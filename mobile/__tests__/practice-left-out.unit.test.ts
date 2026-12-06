/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { mockClient } from '@/api/mock/client';
import { RECRUITING_QUESTS } from '@/api/mock/data/boards';
import { COMPANION_SEEKERS, OFFICIAL_RECRUITING } from '@/api/mock/data/finding';
import { FRIENDS } from '@/api/mock/data/friends';
import { ME } from '@/api/mock/data/frame';
import { practiceClientOf } from '@/api/practice';
import { STORY_POST_TITLE } from '@/api/practice-story';
import type { ShownClient } from '@/api/quest-parts-types';
import { withQuestParts } from '@/api/quest-parts/with-parts';

// What Practice leaves out of the mock (P09, ADR 0016): official recruiting and the people looking for company, which
// the Tour points at nowhere, while the 모집글 its chapter 파티 opens stays.

function practice(): ShownClient {
  return practiceClientOf(() => withQuestParts(mockClient, 'mock'), ME.id);
}

describe('Practice’s 찾기', () => {
  it('lists no official recruiting and nobody looking for company', async () => {
    expect(OFFICIAL_RECRUITING.length).toBeGreaterThan(0);
    expect(COMPANION_SEEKERS.length).toBeGreaterThan(0);

    expect(await practice().listOfficialRecruiting()).toEqual([]);
    expect(await practice().listCompanionSeekers()).toEqual([]);
  });

  it('keeps the 모집글 the Tour’s chapter 파티 opens', async () => {
    const titles = (await practice().listRecruitingQuests()).map(({ title }) => title);

    expect(titles).toContain(STORY_POST_TITLE);
  });

  it('lists only the 모집글 of the story’s people, the mock’s Friends, on every board', async () => {
    const friends = new Set(FRIENDS.map(({ name }) => name));
    expect(RECRUITING_QUESTS.some(({ leader }) => !friends.has(leader.name))).toBe(true);

    const all = await practice().listRecruitingQuests();
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter(({ leader }) => !friends.has(leader.name))).toEqual([]);
    const meals = await practice().listRecruitingQuests({ board: 'meal' });
    expect(meals.filter(({ leader }) => !friends.has(leader.name))).toEqual([]);
  });
});
