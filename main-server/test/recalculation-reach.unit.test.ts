/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { randomUUID } from 'node:crypto';
import { type PlanInput } from '../src/assistant/dto/answer.dto.js';
import { recalculationOutOfReach } from '../src/assistant/recalculation-reach.js';

// Friday 2026-12-04 20:32 in Korea, when an interest mark of an event on 12/29 was refused.
const NOW = new Date('2026-12-04T11:32:00.000Z');
const named = (date: string): PlanInput => ({ kind: 'events', date, eventIds: [randomUUID()] });
const wholeDay = (date: string): PlanInput => ({ kind: 'events', date, eventIds: null });
const newQuest = (date: string, globalEventId: string | null): PlanInput => ({
  kind: 'new-quest',
  date,
  globalEventId,
  title: null,
  placeId: null,
  time: null,
  people: [{ userId: randomUUID(), constraints: [] }],
});

describe('The day a recalculation may plan', () => {
  it.each<[string, PlanInput, boolean]>([
    ['named events weeks ahead, an interest mark of an event on 12/29', named('2026-12-29'), false],
    ['named events a week ahead', named('2026-12-11'), false],
    ['named events today', named('2026-12-04'), false],
    ['named events of a day past', named('2026-12-03'), true],
    ["a day's events a week ahead", wholeDay('2026-12-11'), false],
    ["a day's events more than a week ahead", wholeDay('2026-12-12'), true],
    ["a new Quest for an event weeks ahead, the far answer's 새로 모집", newQuest('2026-12-29', randomUUID()), false],
    ['a new Quest for an event of a day past', newQuest('2026-12-03', randomUUID()), true],
    ['a new Quest for an activity more than a week ahead', newQuest('2026-12-12', null), true],
    ['recruiting Quests', { kind: 'quests', globalEventId: null, questIds: [randomUUID()] }, false],
  ])('%s', (_, input, refused) => {
    expect(recalculationOutOfReach(input, NOW)).toBe(refused);
  });
});
