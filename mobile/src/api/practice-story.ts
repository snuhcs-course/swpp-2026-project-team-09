/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { now } from '@/clock';
import type { ApiClient } from './client';
import { FRAME_NOW } from './mock/data/frame';
import { FRIENDS, POSITIONS } from './mock/data/friends';
import { RECRUITING_QUESTS } from './mock/data/boards';
import { keepMadeQuest, mockMadeQuests } from './mock/plan-quest';
import type { LatLng, MyParty, Position, Quest } from './types';

// The story the Tour's chapter 파티 tells in Practice (P09, ADR 0016), on top of the mock: the User joins 최유나's
// 모집글, turns its Party on in its room, and 유나 shows on the map, as she does not before. Kept in memory for one
// Practice and forgotten with it.

// The 모집글 the chapter opens: 최유나's evening run.
export const STORY_POST_TITLE = '버들골 저녁 러닝 크루';

const YU_NA_ID = 'f4';

// The Party the User turned on in the story.
let party: MyParty | null = null;

export function forgetPracticeStory(): void {
  party = null;
}

export function storyPostId(): string | null {
  return RECRUITING_QUESTS.find(({ title }) => title === STORY_POST_TITLE)?.id ?? null;
}

// The Quest the Tour's chapter AI에게 묻기 made, which chapter 퀘스트 lights in the list.
export function storyMadeId(): string | null {
  return mockMadeQuests().at(-1)?.id ?? null;
}

// Where 유나 stands on the map once the Party is on, and null before.
export function storyMemberAt(): LatLng | null {
  const position = POSITIONS.find(({ userId }) => userId === YU_NA_ID);
  return party === null || position === undefined
    ? null
    : { latitude: position.latitude, longitude: position.longitude };
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

// The instant in the mock's frame that Practice, which moves the mock by `days`, dates to an hour from now: the joined
// Quest's step stays ahead of the User, so that its Party can be turned on whatever the time of day.
function anHourAhead(days: number): string {
  return new Date(now().getTime() + HOUR_MS - days * DAY_MS).toISOString();
}

function aheadOfNow(quest: Quest, days: number): Quest {
  return {
    ...quest,
    subQuests: quest.subQuests.map((step) => ({ ...step, startsAt: anHourAhead(days), endsAt: null })),
  };
}

// A position's instant in the mock's frame that Practice dates as long before now as it was before the frame's moment,
// so that a Friend's position is as fresh at any time of day as the mock made it, and the map keeps it.
function freshAsInFrame(measuredAt: string, days: number): string {
  const age = new Date(FRAME_NOW).getTime() - new Date(measuredAt).getTime();
  return new Date(now().getTime() - age - days * DAY_MS).toISOString();
}

function fresh(position: Position, days: number): Position {
  return { ...position, measuredAt: freshAsInFrame(position.measuredAt, days) };
}

type StoryOperations = Pick<
  ApiClient,
  'joinQuest' | 'getMyParty' | 'openParty' | 'listPositions' | 'listRecruitingQuests'
>;

// Whether a 모집글 is the story's: its Leader is one of the mock's Friends, the story's people.
function ofTheStory({ leader }: { leader: { id: string } }): boolean {
  return FRIENDS.some(({ id }) => id === leader.id);
}

// The mock's operations the story changes: a join keeps the joined Quest, no Party runs until the User turns one on,
// and that Party has 유나 in it, whose position shows only then. Positions are as fresh as in the frame. The boards
// list the story's own 모집글 only, those of the mock's Friends, as 파티's own tour shows 찾기: the mock's other posts
// name people and departments the story does not have. `days` is Practice's own move of the mock, fixed at its start,
// so that a Practice past midnight keeps its dates.
export function storyOf(mock: ApiClient, days: number): StoryOperations {
  return {
    listRecruitingQuests: async (filter) =>
      (await mock.listRecruitingQuests(filter)).filter((post) => ofTheStory(post)),
    joinQuest: async (questId) => {
      const quest = aheadOfNow(await mock.joinQuest(questId), days);
      keepMadeQuest(quest);
      return quest;
    },
    getMyParty: () => Promise.resolve(party),
    openParty: async (opening) => {
      const opened = await mock.openParty(opening);
      const title = mockMadeQuests().find(({ id }) => id === opening.questId)?.title ?? opened.title;
      const friend = FRIENDS.find(({ id }) => id === YU_NA_ID);
      const turnedOn: MyParty = {
        ...opened,
        quest: opened.quest === null ? null : { ...opened.quest, title },
        members: [
          ...opened.members,
          {
            id: YU_NA_ID,
            name: friend?.name ?? '최유나',
            department: friend?.department ?? '',
            leader: false,
            visible: true,
          },
        ],
      };
      party = turnedOn;
      return turnedOn;
    },
    listPositions: async () => {
      const positions = (await mock.listPositions()).map((position) => fresh(position, days));
      return party === null ? positions.filter(({ userId }) => userId !== YU_NA_ID) : positions;
    },
  };
}
