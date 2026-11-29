/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QuestsPlanService } from '../src/assistant/recruiting/quests-plan.service.js';
import { type RecruitingQuestDto } from '../src/quests/dto/quest.dto.js';

// "그 행사 같이 갈 파티 있어?" and "관심 파티 보여 줘" offer only the 파티 the asker can join, as the search does: not one
// they already asked to join (its 참여 신청 is refused as asked), nor one for an event they already hold a Shared Quest
// for, which joining refuses.

const ME = 'me';
const EVENT = 'job-fair';

// A Quest of the list with only what the filter reads.
function listed(id: string, globalEvent: string | null = EVENT): RecruitingQuestDto {
  const quest = { id, title: id, globalEvent: globalEvent === null ? null : { id: globalEvent, title: '채용박람회' } };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the filter reads its id and event alone
  return quest as RecruitingQuestDto;
}

function serviceOf({
  asked = [],
  held = [],
}: {
  asked?: string[];
  held?: { globalEventId: string; holders: number }[];
}): QuestsPlanService {
  const quests = [listed('one'), listed('two'), listed('free', null)];
  const recruiting = {
    list: (): Promise<RecruitingQuestDto[]> => Promise.resolve(quests),
    listedAmong: (_: string, ids: readonly string[]): Promise<RecruitingQuestDto[]> =>
      Promise.resolve(quests.filter(({ id }) => ids.includes(id))),
  };
  const prisma = {
    questJoinRequest: {
      findMany: (): Promise<{ questId: string }[]> => Promise.resolve(asked.map((questId) => ({ questId }))),
    },
    questHolder: {
      findMany: (): Promise<{ globalEventId: string; quest: { holders: { userId: string }[] } }[]> =>
        Promise.resolve(
          held.map(({ globalEventId, holders }) => ({
            globalEventId,
            quest: { holders: Array.from({ length: holders }, (_, index) => ({ userId: String(index) })) },
          })),
        ),
    },
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- stand-ins with the calls listedFor makes
  const none = {} as never;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- stand-ins with the calls listedFor makes
  return new QuestsPlanService(prisma as never, recruiting as never, none, none, none, none, none);
}

const ids = (quests: RecruitingQuestDto[]): string[] => quests.map(({ id }) => id);

describe('the 파티 a recruiting answer offers', () => {
  it('leaves out one the asker already asked to join, for an event and by ids alike', async () => {
    const service = serviceOf({ asked: ['one'] });

    expect(ids(await service.listedFor(ME, { kind: 'quests', globalEventId: EVENT, questIds: null }))).toEqual([
      'two',
      'free',
    ]);
    expect(ids(await service.listedFor(ME, { kind: 'quests', globalEventId: null, questIds: ['one', 'two'] }))).toEqual(
      ['two'],
    );
  });

  it('leaves out the 파티 of an event the asker holds a Shared Quest for', async () => {
    const service = serviceOf({ held: [{ globalEventId: EVENT, holders: 2 }] });

    expect(ids(await service.listedFor(ME, { kind: 'quests', globalEventId: EVENT, questIds: null }))).toEqual([
      'free',
    ]);
  });

  it('keeps them while the asker holds the event’s Quest alone, which joining gives up', async () => {
    const service = serviceOf({ held: [{ globalEventId: EVENT, holders: 1 }] });

    expect(ids(await service.listedFor(ME, { kind: 'quests', globalEventId: EVENT, questIds: null }))).toEqual([
      'one',
      'two',
      'free',
    ]);
  });
});
