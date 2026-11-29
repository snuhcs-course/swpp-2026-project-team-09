/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { vi } from 'vitest';
import { type AnswerReply, NO_CONTEXT, type Plan, type PlanInput } from '../src/assistant/dto/answer.dto.js';
import { type ClientCapability, type Presented, type ToolContext } from '../src/assistant/feature.js';
import { FoundIds } from '../src/assistant/found-ids.js';
import { INTEREST_RULES, showInterestMatches } from '../src/assistant/interests/interest-tools.js';
import { type InterestMatches } from '../src/interests/interests.service.js';

// P05 ticket 94: "내 관심 행사 뭐 있어?", "관심사에 맞는 파티 보여 줘", "내 관심사에 맞는 거 다 보여 줘" are answered in one go
// with what matches the User's hashtags and watched interests, as the answers a press on an interest mark gives: the
// events of the earliest event's day, and the recruiting parties, by their ids.

const ME = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const NOW = new Date('2026-11-30T10:00:00+09:00');
const id = (n: number): string => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const at = (day: string, time = '14:00'): Date => new Date(`2026-${day}T${time}:00+09:00`);

const PLAN = {
  id: 'plan',
  title: '채용박람회',
  place: { placeId: 'p', label: '학생회관', latitude: 0, longitude: 0 },
  startAt: '2026-11-30T14:00:00+09:00',
  endAt: '2026-11-30T15:00:00+09:00',
  togetherMinutes: 60,
  meeting: null,
  parts: [],
  subQuests: [],
  lines: [],
  basis: [],
  scene: { people: [], places: [], routes: [], flags: [] },
  band: {
    range: { startAt: '2026-11-30T09:00:00+09:00', endAt: '2026-11-30T21:00:00+09:00' },
    now: '2026-11-30T10:00:00+09:00',
    lanes: [],
    startAt: '2026-11-30T14:00:00+09:00',
    endAt: '2026-11-30T15:00:00+09:00',
    text: '14:00–15:00',
  },
} satisfies Plan;

// The answer the plan services give: one plan for each id asked.
function answerOf(input: PlanInput): AnswerReply {
  const ids = input.kind === 'events' ? (input.eventIds ?? []) : input.kind === 'quests' ? (input.questIds ?? []) : [];
  const plans: Plan[] = [];
  for (const one of ids) {
    plans.push({ ...PLAN, id: one });
  }
  return { input, chips: [], plans, dropped: [], noPlan: null };
}

function setUp(matches: InterestMatches): {
  plan: ReturnType<typeof vi.fn>;
  context: ToolContext;
  run: (what: string) => Promise<unknown>;
} {
  const plan = vi.fn((_userId: string, input: PlanInput) => Promise.resolve(answerOf(input)));
  const presented: Presented = { mapButtons: [], cards: [], proposal: null, answer: null, lookup: null, refusal: null };
  const context: ToolContext = {
    userId: ME,
    now: NOW,
    context: NO_CONTEXT,
    capabilities: new Set<ClientCapability>(['answer', 'answers']),
    found: new FoundIds(),
    shown: null,
    presented,
    judged: new Map(),
    restaurants: new Map(),
  };
  const tool = showInterestMatches({ interestMatches: () => Promise.resolve(matches) }, { plan });
  return { plan, context, run: (what) => tool.run({ what }, context) };
}

const EVENTS = [
  { id: id(1), startsAt: at('11-30', '09:00') },
  { id: id(2), startsAt: at('11-30', '18:00') },
  { id: id(3), startsAt: at('12-02') },
  { id: id(4), startsAt: at('12-20') },
];
const QUESTS = [id(11), id(12)];

describe('내 관심 행사 뭐 있어?', () => {
  it('plans the events of the earliest event’s day by their ids, and says how many are on other days', async () => {
    const { plan, context, run } = setUp({ interested: true, events: EVENTS, questIds: QUESTS });

    const result = await run('events');

    expect(plan.mock.calls.map(([, input]) => input as unknown)).toEqual([
      { kind: 'events', date: '2026-11-30', eventIds: [id(1), id(2)] },
    ]);
    expect(context.presented.answer?.input).toEqual({ kind: 'events', date: '2026-11-30', eventIds: [id(1), id(2)] });
    expect(result).toEqual({
      result: 'shown',
      events: { day: '2026-11-30', shown: 2, attendable: 2, onOtherDays: 1, laterThanAWeek: 1 },
    });
  });

  it('takes today for an event already under way', async () => {
    const { plan, run } = setUp({ interested: true, events: [{ id: id(1), startsAt: at('11-29') }], questIds: [] });

    await run('events');

    expect(plan.mock.calls[0]?.[1]).toMatchObject({ kind: 'events', date: '2026-11-30' });
  });
});

describe('관심사에 맞는 파티 보여 줘', () => {
  it('plans the recruiting parties by their ids, as one Quests answer', async () => {
    const { plan, context, run } = setUp({ interested: true, events: EVENTS, questIds: QUESTS });

    const result = await run('parties');

    expect(plan.mock.calls.map(([, input]) => input as unknown)).toEqual([
      { kind: 'quests', globalEventId: null, questIds: QUESTS },
    ]);
    expect(context.presented.answer?.input).toMatchObject({ kind: 'quests', questIds: QUESTS });
    expect(result).toEqual({ result: 'shown', parties: { shown: 2, reachable: 2 } });
  });
});

describe('내 관심사에 맞는 거 다 보여 줘', () => {
  it('draws both answers, the events and the parties', async () => {
    const { context, run } = setUp({ interested: true, events: EVENTS, questIds: QUESTS });

    const result = await run('both');

    expect(context.presented.answers?.map(({ input }) => input.kind)).toEqual(['events', 'quests']);
    expect(result).toMatchObject({ result: 'shown', events: { shown: 2 }, parties: { shown: 2 } });
  });
});

describe('a User without interests, or whose interests match nothing', () => {
  it('answers none, to offer to watch one, when the User has no hashtag and watches nothing', async () => {
    const { plan, context, run } = setUp({ interested: false, events: [], questIds: [] });

    expect(await run('both')).toMatchObject({ result: 'none', reason: expect.stringContaining('watch') as unknown });
    expect(plan).not.toHaveBeenCalled();
    expect(context.presented.answer).toBeNull();
  });

  it('answers none when nothing matches, and for events only later than a week', async () => {
    const nothing = setUp({ interested: true, events: [], questIds: [] });
    expect(await nothing.run('both')).toMatchObject({
      result: 'none',
      reason: expect.stringContaining('matches') as unknown,
    });

    const later = setUp({ interested: true, events: [{ id: id(4), startsAt: at('12-20') }], questIds: [] });
    expect(await later.run('events')).toMatchObject({ result: 'none', laterThanAWeek: 1 });
    expect(later.plan).not.toHaveBeenCalled();
  });
});

describe('the rules of interests', () => {
  it('send the three questions to showInterestMatches', () => {
    expect(INTEREST_RULES).toContain('showInterestMatches');
    expect(INTEREST_RULES).toContain('내 관심 행사 뭐 있어?');
    expect(INTEREST_RULES).toContain('관심사에 맞는 파티 보여 줘');
    expect(INTEREST_RULES).toContain('내 관심사에 맞는 거 다 보여 줘');
  });
});
