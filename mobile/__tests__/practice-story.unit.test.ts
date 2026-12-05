/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import * as clock from '@/clock';
import { mockClient } from '@/api/mock/client';
import { FRAME_NOW } from '@/api/mock/data/frame';
import { forgetMadeQuest, mockMadeQuests } from '@/api/mock/plan-quest';
import { koreaDaysAfter } from '@/korea-time';
import { forgetPracticeStory, storyMemberAt, storyOf, storyPostId, STORY_POST_TITLE } from '@/api/practice-story';

// The Tour's chapter 파티 in Practice (P09, ADR 0016): the joined 모집글 kept, and 유나 on the map only once its Party is
// turned on.

const story = storyOf(mockClient);
const YU_NA = 'f4';

afterEach(() => {
  forgetPracticeStory();
  for (const { id } of mockMadeQuests()) {
    forgetMadeQuest(id);
  }
});

describe('Practice story of chapter 파티', () => {
  it('has no Party and no 유나 on the map at first', async () => {
    expect(await story.getMyParty()).toBeNull();
    expect(storyMemberAt()).toBeNull();
    const positions = await story.listPositions();
    expect(positions.map(({ userId }) => userId)).not.toContain(YU_NA);
  });

  it('keeps the joined 모집글 with its step an hour after now', async () => {
    const postId = storyPostId();
    expect(postId).not.toBeNull();
    const joined = await story.joinQuest(postId ?? '');
    expect(joined.title).toBe(STORY_POST_TITLE);
    expect(mockMadeQuests().at(-1)?.id).toBe(postId);
    const startsAt = new Date(joined.subQuests[0]?.startsAt ?? 0).getTime();
    expect(startsAt - new Date(FRAME_NOW).getTime()).toBe(60 * 60 * 1000);
  });

  it('turns the Party on with 유나 in it, who then shows on the map, and forgets it with Practice', async () => {
    const postId = storyPostId() ?? '';
    await story.joinQuest(postId);
    const party = await story.openParty({ title: '', capacity: 4, joinPolicy: 'open', questId: postId });
    expect(party.quest?.title).toBe(STORY_POST_TITLE);
    expect(party.members.find(({ id }) => id === YU_NA)).toMatchObject({ name: '최유나', visible: true });
    expect(await story.getMyParty()).toBe(party);
    expect(storyMemberAt()).not.toBeNull();
    expect((await story.listPositions()).map(({ userId }) => userId)).toContain(YU_NA);

    forgetPracticeStory();
    expect(await story.getMyParty()).toBeNull();
    expect(storyMemberAt()).toBeNull();
  });
});

describe('Practice story at any time of day', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('keeps 유나’s position as fresh as in the frame, so the map shows her at 19:00 on a later day', async () => {
    const phoneNow = new Date('2026-12-05T10:00:00.000Z');
    jest.spyOn(clock, 'now').mockReturnValue(phoneNow);
    const postId = storyPostId() ?? '';
    await story.joinQuest(postId);
    await story.openParty({ title: '', capacity: 4, joinPolicy: 'open', questId: postId });

    // As Practice's client answers: moved from the frame's day to the phone's.
    const yuNa = (await story.listPositions()).find(({ userId }) => userId === YU_NA);
    const days = koreaDaysAfter(new Date(FRAME_NOW), phoneNow);
    const age = phoneNow.getTime() - new Date(yuNa?.measuredAt ?? 0).getTime() - days * 24 * 60 * 60 * 1000;
    expect(age).toBeGreaterThanOrEqual(0);
    expect(age).toBeLessThan(10 * 60 * 1000);
  });
});
