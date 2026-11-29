/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  type AnswerReply,
  type MeetInput,
  type PersonConstraint,
  type Plan,
  type PlanInput,
} from '../src/assistant/dto/answer.dto.js';
import { requestKey } from '../src/assistant/presented.js';
import { type AllStepsServices, presentAllSteps } from '../src/assistant/steps/all-steps.js';
import {
  answerOf,
  answerStepAt,
  ASKER,
  at,
  contextWith,
  DATE,
  events,
  FRIEND,
  HALL,
  KWANJEONG,
  meal,
  quests,
  services,
  stepOf,
  study,
} from './steps-fixtures.js';

// A step that can move (a meal, a meet, a study place) right before a step at a fixed time (an event, a 파티, a new 파티)
// on the same day ends in time for it: it takes a leave-by from that step, its start at its Place, set by the steps
// (source `step`), which every planner reads as an item of the asker's day there, as a Class, so the walk between them
// counts and nothing is planned after it. When no plan fits before it, the step that moves is the one that says so.

const GYM = { placeId: 'gym', label: '체육관', latitude: 37.4676, longitude: 126.95238 };

const leaveByAt = (time: string, placeId: string): PersonConstraint => ({
  kind: 'leaveBy',
  time,
  placeId,
  source: 'step',
});

const lunch = meal('lunch');
const lunchStep = answerStepAt(requestKey(lunch), '12:00', '13:00', { kind: 'meal', place: KWANJEONG });
const studyAlone = study([ASKER]);
const meet: MeetInput = {
  kind: 'meet',
  date: DATE,
  people: [
    { userId: ASKER, constraints: [] },
    { userId: FRIEND, constraints: [] },
  ],
  window: { from: null, until: null },
  placeId: null,
};
const meetStep = {
  ...answerStepAt(requestKey(meet), '18:00', '18:00', { kind: 'meet', place: null }),
  startAt: null,
  endAt: null,
  status: 'not-done' as const,
};
const studyStep = (start: string, end: string): ReturnType<typeof answerStepAt> =>
  answerStepAt(requestKey(studyAlone), start, end, { kind: 'study', place: KWANJEONG });
const eventStep = (start: string, end: string): ReturnType<typeof answerStepAt> =>
  answerStepAt(requestKey(events), start, end);
const partyStep = answerStepAt(requestKey(quests), '18:00', '19:30', { kind: 'quests', place: GYM });

// A Plan of an answer at that place and time; an events Plan has its event's own span.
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

// The day's events answer drawn by this message: the asker there at `start`, the event's own start `eventStart`.
const eventsAnswer = (start: string, end: string, eventStart: string): AnswerReply => ({
  ...answerOf(events),
  plans: [planAt(HALL, [start, end], { event: { startAt: at(eventStart), endAt: at(end) } })],
});

// The conditions each planned again step was given, by kind, in the order planned. `fresh`: answers this message drew.
async function replannedWith(
  answers: PlanInput[],
  steps: ReturnType<typeof stepOf>[],
  fresh: AnswerReply[] = [],
  now = '09:00',
): Promise<[string, PersonConstraint[]][]> {
  const replan = vi.fn<AllStepsServices['replan']>((input) => Promise.resolve(answerOf(input)));
  const context = { ...contextWith({ answers, steps }, { answers: fresh }), now: new Date(at(now)) };
  await presentAllSteps(context, services(replan));
  return replan.mock.calls.map(([input]) => [
    input.kind,
    ('people' in input ? input.people[0]?.constraints : undefined) ?? [],
  ]);
}

const fromEvent = (time: string): PersonConstraint[] => [
  { kind: 'from', placeId: HALL.placeId, source: 'step' },
  { kind: 'notBefore', time, source: 'step' },
];

// Each case: what it is, the answers and the steps on screen, the answers this message drew, the time it is asked,
// and the conditions of each step planned again.
const CASES: [
  string,
  PlanInput[],
  ReturnType<typeof stepOf>[],
  AnswerReply[],
  string,
  [string, PersonConstraint[]][],
][] = [
  [
    'lunch → an event it reaches before its start: the lunch leaves for the event',
    [lunch, events],
    [lunchStep, eventStep('13:30', '15:00')],
    [eventsAnswer('13:30', '15:00', '13:30')],
    '09:00',
    [['meal', [leaveByAt('13:30', HALL.placeId)]]],
  ],
  [
    'study → party: the study ends for the party',
    [studyAlone, quests],
    [studyStep('15:00', '17:50'), partyStep],
    [],
    '09:00',
    [['study', [leaveByAt('18:00', GYM.placeId)]]],
  ],
  [
    'lunch → event → study: the lunch leaves for the event, the study sets out from it',
    [lunch, events, studyAlone],
    [lunchStep, eventStep('13:30', '15:00'), studyStep('15:10', '18:00')],
    [eventsAnswer('13:30', '15:00', '13:30')],
    '09:00',
    [
      ['meal', [leaveByAt('13:30', HALL.placeId)]],
      ['study', fromEvent('15:00')],
    ],
  ],
  [
    'two fixed steps: nothing is planned again',
    [events, quests],
    [eventStep('13:30', '15:00'), partyStep],
    [],
    '09:00',
    [],
  ],
  [
    'a fixed step first: the lunch after it sets out from it, with no leave-by',
    [events, lunch],
    [
      eventStep('11:00', '12:00'),
      answerStepAt(requestKey(lunch), '12:10', '13:00', { kind: 'meal', place: KWANJEONG }),
    ],
    [],
    '09:00',
    [['meal', fromEvent('12:00')]],
  ],
  // PR 828's review: only a start of its own bounds the step before.
  [
    'lunch 11:00 → a fair under way, reached at 11:05: no leave-by; the fair is planned again after lunch (event-after-steps)',
    [lunch, events],
    [
      answerStepAt(requestKey(lunch), '11:00', '12:00', { kind: 'meal', place: KWANJEONG }),
      eventStep('11:05', '17:00'),
    ],
    [eventsAnswer('11:05', '17:00', '10:00')],
    '09:00',
    [['events', []]],
  ],
  [
    'lunch → an events step on screen whose answer this message did not draw: left as it is',
    [lunch, events],
    [lunchStep, eventStep('13:30', '15:00')],
    [],
    '09:00',
    [],
  ],
  [
    'a lunch already eaten, before an event this message adds: left as it is',
    [lunch, events],
    [lunchStep, eventStep('15:00', '16:00')],
    [eventsAnswer('15:00', '16:00', '15:00')],
    '14:40',
    [],
  ],
  [
    'a meet with no plan on screen, after a concert: left as it is ("고마워")',
    [events, meet],
    [eventStep('18:00', '20:00'), meetStep],
    [],
    '17:40',
    [],
  ],
];

describe('A step that can move before one at a fixed time', () => {
  it.each(CASES)('%s', async (_case, answers, steps, fresh, now, expected) => {
    expect(await replannedWith(answers, steps, fresh, now)).toEqual(expected);
  });

  it('is not planned again once it already leaves for that step', async () => {
    const chained = meal('lunch', [leaveByAt('13:30', HALL.placeId)]);
    const back = [
      answerStepAt(requestKey(chained), '12:00', '13:00', { kind: 'meal', place: KWANJEONG }),
      eventStep('13:30', '15:00'),
    ];

    expect(await replannedWith([chained, events], back)).toEqual([]);
  });

  it('takes the leave-by of the step now after it, and keeps the one the User said', async () => {
    const asked: PersonConstraint = { kind: 'leaveBy', time: '19:00', source: 'asker' };
    const chained = meal('dinner', [leaveByAt('13:30', HALL.placeId), asked]);
    const back = [answerStepAt(requestKey(chained), '17:00', '17:50', { kind: 'meal', place: KWANJEONG }), partyStep];

    expect(await replannedWith([chained, quests], back)).toEqual([['meal', [asked, leaveByAt('18:00', GYM.placeId)]]]);
  });
});

// PR 828's review: "18시에 저녁도 추가해 줘" with a concert at 18:30 on screen from an earlier message.
describe('A new step before an event on screen from an earlier message', () => {
  it('ends in time for it, as the event’s own start is read again from its conditions on screen', async () => {
    const dinner = meal('dinner');
    const dinnerAnswer: AnswerReply = { ...answerOf(dinner), plans: [planAt(KWANJEONG, ['18:00', '19:00'])] };
    const concert = eventStep('18:30', '20:00');
    const replan = vi.fn<AllStepsServices['replan']>((input) =>
      Promise.resolve(input.kind === 'events' ? eventsAnswer('18:30', '20:00', '18:30') : answerOf(input)),
    );
    const context = contextWith({ answers: [events], steps: [concert] }, { answers: [dinnerAnswer] });

    await presentAllSteps(context, services(replan));

    const meals = replan.mock.calls.flatMap(([input]) => (input.kind === 'meal' ? [input] : []));
    expect(meals.map(({ people }) => people[0]?.constraints)).toEqual([[leaveByAt('18:30', HALL.placeId)]]);
  });
});

// PR 828's review: the event taken off, a lunch left alone on screen kept its leave-by for it.
describe('A step left alone once the fixed step after it is gone', () => {
  it('is planned again without the leave-by it took for that step', async () => {
    const chained = meal('lunch', [leaveByAt('13:30', HALL.placeId)]);
    const alone = [answerStepAt(requestKey(chained), '12:00', '13:00', { kind: 'meal', place: KWANJEONG })];

    expect(await replannedWith([chained], alone)).toEqual([['meal', []]]);
  });

  it('is left as it is with no leave-by of a step', async () => {
    expect(await replannedWith([lunch], [lunchStep])).toEqual([]);
  });
});

// PR 828's review: "친구랑 점심 먹고 설명회 갈래" opened the picking of Friends before the lunch was planned again.
describe('A meal planned again for the step after it', () => {
  it('keeps the picking of Friends its answer opened, while someone is left to pick', async () => {
    const others = [{ userId: FRIEND, name: '민수', busy: [], walkMinutes: 5 }];
    const lunchAnswer: AnswerReply = {
      ...answerOf(lunch),
      plans: [
        planAt(KWANJEONG, ['12:00', '13:00'], { band: { ...planAt(KWANJEONG, ['12:00', '13:00']).band, others } }),
      ],
      pickPeople: true,
    };
    const replan = vi.fn<AllStepsServices['replan']>((input) =>
      Promise.resolve({ ...answerOf(input), plans: lunchAnswer.plans }),
    );
    const context = contextWith(
      { answers: [lunch, events], steps: [lunchStep, eventStep('13:30', '15:00')] },
      { answers: [lunchAnswer, eventsAnswer('13:30', '15:00', '13:30')] },
    );

    await presentAllSteps(context, services(replan));

    expect(replan).toHaveBeenCalledTimes(1);
    expect(context.presented.answers?.find(({ input }) => input.kind === 'meal')?.pickPeople).toBe(true);
  });
});
