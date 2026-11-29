/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerReply, type EventsInput, type Plan, type PlanInput } from '../src/assistant/dto/answer.dto.js';
import { requestKey } from '../src/assistant/presented.js';
import { type AllStepsServices, presentAllSteps } from '../src/assistant/steps/all-steps.js';
import { answerOf, at, contextWith, events, HALL, KWANJEONG, meal, services } from './steps-fixtures.js';

// "점심 먹고 채용박람회 갈래" while the fair is open (the orchestrator's decision on PR 828): an event open for hours (four
// or more, or over several days, such as a fair or an exhibition) is planned again after the step before it, arriving
// within its hours, and is never "제때 못 감" while it is still open then. An event whose start matters (a talk, a show:
// under four hours) keeps its time: the step before ends in time for it when it has not started, and it stays not done
// when the step before ends after its start.

const lunch = meal('lunch');

const planAt = (place: typeof HALL, [start, end]: [string, string], more: Partial<Plan> = {}): Plan => ({
  id: `${place.placeId} ${start}`,
  title: `${place.label} ${start}`,
  place,
  startAt: at(start),
  endAt: at(end),
  togetherMinutes: 60,
  meeting: null,
  parts: [],
  subQuests: [],
  lines: [],
  basis: [],
  scene: { people: [], places: [], routes: [], flags: [] },
  band: {
    range: { startAt: at(start), endAt: at(end) },
    now: at('09:00'),
    lanes: [],
    startAt: at(start),
    endAt: at(end),
    text: '',
  },
  ...more,
});

// The events answer: the asker there from `start`, the event's own span `[from, until]`.
const eventsAnswer = (
  input: EventsInput,
  [start, end]: [string, string],
  [from, until]: [string, string],
): AnswerReply => ({
  ...answerOf(input),
  plans: [planAt(HALL, [start, end], { event: { startAt: at(from), endAt: at(until) } })],
});

const lunchAnswer = (start: string, end: string): AnswerReply => ({
  ...answerOf(lunch),
  plans: [planAt(KWANJEONG, [start, end])],
});

// The run of a message that drew this lunch and these events; the events planned again come back from `replanned`.
async function stepsOf(
  lunchAt: [string, string],
  drawn: AnswerReply,
  replanned: (input: PlanInput) => AnswerReply = answerOf,
): Promise<{ calls: PlanInput[]; steps: { kind: string; status: string; startAt: string | null }[]; said?: string }> {
  const replan = vi.fn<AllStepsServices['replan']>((input) => Promise.resolve(replanned(input)));
  const context = contextWith({ answers: [], steps: [] }, { answers: [lunchAnswer(...lunchAt), drawn], answer: drawn });
  await presentAllSteps(context, services(replan));
  const steps = (context.presented.steps ?? []).map(({ kind, status, startAt }) => ({ kind, status, startAt }));
  return { calls: replan.mock.calls.map(([input]) => input), steps, said: context.presented.addedWords };
}

describe('"점심 먹고 채용박람회 갈래" with the fair open 10:00–17:00, reached at 11:05', () => {
  it('plans the fair again after lunch, from lunch’s place at its end, and both are done', async () => {
    const fair = eventsAnswer(events, ['11:05', '17:00'], ['10:00', '17:00']);
    const after = (input: PlanInput): AnswerReply =>
      input.kind === 'events' ? eventsAnswer(input, ['12:06', '17:00'], ['10:00', '17:00']) : answerOf(input);

    const { calls, steps, said } = await stepsOf(['11:00', '12:00'], fair, after);

    expect(calls).toEqual([{ ...events, after: { placeId: KWANJEONG.placeId, time: '12:00' } }]);
    expect(steps).toEqual([
      { kind: 'meal', status: 'shown', startAt: at('11:00') },
      { kind: 'events', status: 'shown', startAt: at('12:06') },
    ]);
    // PR 828's review: the model worded the fair at 11:05; the reply says it moved.
    expect(said).toBe('앞 일정에 맞춰 12:06 문화관 12:06으로 바꿨어요.');
  });
});

describe('An event whose start matters, under way when lunch ends', () => {
  it('keeps its time and is not done, as a talk or a show is', async () => {
    const talk = eventsAnswer(events, ['11:05', '12:00'], ['10:30', '12:00']);

    const { calls, steps } = await stepsOf(['11:00', '12:00'], talk);

    expect(calls).toEqual([]);
    expect(steps.map(({ kind, status }) => [kind, status])).toEqual([
      ['meal', 'shown'],
      ['events', 'not-done'],
    ]);
  });
});

describe('An open fair not yet started when lunch ends after its start', () => {
  it('is planned again after lunch, and lunch is not cut short for it', async () => {
    const fair = eventsAnswer(events, ['13:00', '18:00'], ['13:00', '18:00']);
    const after = (input: PlanInput): AnswerReply =>
      input.kind === 'events' ? eventsAnswer(input, ['13:36', '18:00'], ['13:00', '18:00']) : answerOf(input);

    const { calls, steps } = await stepsOf(['12:30', '13:30'], fair, after);

    expect(calls.map(({ kind }) => kind)).toEqual(['events']);
    expect(steps.map(({ status }) => status)).toEqual(['shown', 'shown']);
  });
});

describe('An open fair that starts after lunch ends', () => {
  it('is left as it is', async () => {
    const fair = eventsAnswer(events, ['14:00', '18:00'], ['14:00', '18:00']);

    const { calls } = await stepsOf(['12:00', '13:00'], fair);

    expect(calls).toEqual([]);
  });
});

// The lunch's request key keeps each step's answer apart.
it('keys the lunch and the events apart', () => {
  expect(requestKey(lunch)).not.toBe(requestKey(events));
});
