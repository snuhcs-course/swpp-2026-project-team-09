/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: the day's words today, tomorrow and later; a range on one day, without an end and over midnight; a plan
// on one day, on two days, and with an untimed step; moving the form and an edited Quest's steps to another day, the
// event's step kept. Expected values: P06 ticket 180's pictures, in Korea's time.

import type { Quest, SubQuest } from '@/api/types';
import { emptyForm, type FormEvent } from '@/features/party/making';
import { stepChangesOf, storedStepsOf } from '@/features/party/form-steps';
import { withDay, withEvent, withoutDay } from '@/features/party/quest-day';
import { clockRange, onDayOf, planDays, questDayWords } from '@/features/quests/plan-days';
import type { PlanStepView } from '@/features/quests/room-adapter';

const NOW = new Date('2026-12-01T09:00:00+09:00');

function step(id: string, startsAt: string | null, more: Partial<SubQuest> = {}): SubQuest {
  return {
    id,
    attending: false,
    title: id,
    startsAt,
    endsAt: null,
    place: null,
    completion: 'by_time',
    cancelled: false,
    ended: false,
    ...more,
  };
}

function view(subQuest: SubQuest): PlanStepView {
  return { subQuest, time: 'with a day', place: '', next: false, over: false };
}

describe('questDayWords', () => {
  it('today, tomorrow and a later day', () => {
    expect(questDayWords('2026-12-01T12:15:00+09:00', NOW)).toBe('오늘 · 12월 1일 (화)');
    expect(questDayWords('2026-12-02T10:00:00+09:00', NOW)).toBe('내일 · 12월 2일 (수)');
    expect(questDayWords('2026-12-05T10:00:00+09:00', NOW)).toBe('12월 5일 (토)');
  });
});

describe('clockRange', () => {
  it('a range on its day, a start alone, and an end past midnight', () => {
    expect(clockRange('2026-12-02T17:00:00+09:00', '2026-12-02T18:30:00+09:00')).toBe('17:00–18:30');
    expect(clockRange('2026-12-02T17:00:00+09:00', null)).toBe('17:00');
    expect(clockRange('2026-12-02T23:00:00+09:00', '2026-12-03T01:00:00+09:00')).toBe('23:00');
  });
});

describe('planDays', () => {
  it('one day: the day in the title, each step its clock alone, numbered from 1', () => {
    const days = planDays(
      [
        view(step('모이기', '2026-12-02T09:50:00+09:00', { endsAt: '2026-12-02T10:00:00+09:00' })),
        view(step('점심', '2026-12-02T12:00:00+09:00')),
      ],
      NOW,
    );
    expect(days.day).toBe('내일 · 12월 2일 (수)');
    expect(days.rows.map((row) => (row.kind === 'step' ? [row.number, row.step.time] : row.words))).toEqual([
      [1, '09:50–10:00'],
      [2, '12:00'],
    ]);
  });

  it('a Quest made over two days keeps a day line where the later day begins', () => {
    const rows = planDays(
      [view(step('a', '2026-12-02T10:00:00+09:00')), view(step('b', '2026-12-03T10:00:00+09:00'))],
      NOW,
    ).rows.map((row) => (row.kind === 'day' ? row.words : row.step.subQuest.id));
    expect(rows).toEqual(['a', '12월 3일 (목)', 'b']);
  });

  it('no timed step: no day, and an untimed step has no clock', () => {
    const days = planDays([view(step('a', null))], NOW);
    expect(days.day).toBeNull();
    expect(days.rows.map((row) => (row.kind === 'step' ? row.step.time : row.words))).toEqual(['']);
  });
});

describe('onDayOf and withDay', () => {
  const DAY = '2026-12-04T12:00:00+09:00';

  it('keeps the clock on the other day', () => {
    expect(onDayOf('2026-12-02T09:50:00+09:00', DAY)).toBe(new Date('2026-12-04T09:50:00+09:00').toISOString());
  });

  it('moves the form’s time and every step added', () => {
    const form = {
      ...emptyForm(),
      startsAt: '2026-12-02T09:00:00+09:00',
      endsAt: '2026-12-02T10:00:00+09:00',
      steps: [
        {
          content: { title: '점심', startsAt: '2026-12-02T12:00:00+09:00', endsAt: null },
          shown: step('s', '2026-12-02T12:00:00+09:00'),
        },
      ],
    };
    const moved = withDay(form, DAY);
    expect(moved.day).toBe(DAY);
    expect(moved.startsAt).toBe(new Date('2026-12-04T09:00:00+09:00').toISOString());
    expect(moved.endsAt).toBe(new Date('2026-12-04T10:00:00+09:00').toISOString());
    expect(moved.steps[0]?.content.startsAt).toBe(new Date('2026-12-04T12:00:00+09:00').toISOString());
    expect(moved.steps[0]?.shown.startsAt).toBe(new Date('2026-12-04T12:00:00+09:00').toISOString());
  });
});

// 날짜's 지우기 (P06 ticket 192): since a new Quest with a day needs a time, a day picked by mistake had no way out.
describe('withoutDay', () => {
  it('takes the day away, and the times on it of the form and every step added', () => {
    const form = {
      ...emptyForm(),
      day: '2026-12-04T12:00:00+09:00',
      startsAt: '2026-12-04T09:00:00+09:00',
      endsAt: '2026-12-04T10:00:00+09:00',
      steps: [
        {
          content: { title: '점심', startsAt: '2026-12-04T12:00:00+09:00', endsAt: '2026-12-04T13:00:00+09:00' },
          shown: step('s', '2026-12-04T12:00:00+09:00'),
        },
      ],
    };

    const cleared = withoutDay(form);

    expect(cleared.day).toBeNull();
    expect([cleared.startsAt, cleared.endsAt]).toEqual([null, null]);
    expect([cleared.steps[0]?.content.startsAt, cleared.steps[0]?.content.endsAt]).toEqual([null, null]);
    expect([cleared.steps[0]?.shown.startsAt, cleared.steps[0]?.shown.endsAt]).toEqual([null, null]);
    expect(cleared.steps[0]?.content.title).toBe('점심');
  });
});

describe('withEvent', () => {
  it('an event gives the form its day, and the steps added move to it', () => {
    const event: FormEvent = {
      id: 'e',
      title: '베리타스',
      description: '',
      startsAt: '2026-12-05T10:00:00+09:00',
      endsAt: null,
      place: null,
      latitude: 0,
      longitude: 0,
      sourceUrl: null,
      source: null,
    };
    const form = {
      ...emptyForm(),
      steps: [
        {
          content: { title: '점심', startsAt: '2026-12-02T12:00:00+09:00', endsAt: null },
          shown: step('s', '2026-12-02T12:00:00+09:00'),
        },
      ],
    };
    const chosen = withEvent(form, event);
    expect(chosen.day).toBe(event.startsAt);
    expect(chosen.steps[0]?.content.startsAt).toBe(new Date('2026-12-05T12:00:00+09:00').toISOString());
  });
});

// The review of PR 987: the events list keeps an event until it ends, so one that started days ago, such as an
// exhibition, can be chosen. Its Quest is today, not on the event's first day, which has passed.
describe('withEvent for an event already going on', () => {
  it('gives the form today, and the steps added move to today', () => {
    const running: FormEvent = {
      id: 'e',
      title: '전시',
      description: '',
      startsAt: '2026-11-28T10:00:00+09:00',
      endsAt: '2026-12-10T18:00:00+09:00',
      place: null,
      latitude: 0,
      longitude: 0,
      sourceUrl: null,
      source: null,
    };
    const form = {
      ...emptyForm(),
      steps: [
        {
          content: { title: '점심', startsAt: '2026-12-03T12:00:00+09:00', endsAt: null },
          shown: step('s', '2026-12-03T12:00:00+09:00'),
        },
      ],
    };
    const chosen = withEvent(form, running, false, NOW);
    expect(questDayWords(chosen.day ?? '', NOW)).toBe('오늘 · 12월 1일 (화)');
    expect(chosen.steps[0]?.content.startsAt).toBe(new Date('2026-12-01T12:00:00+09:00').toISOString());
  });
});

describe('an edit moved to another 날짜 (stepChangesOf)', () => {
  const quest: Pick<Quest, 'subQuests'> = {
    subQuests: [
      step('event', '2026-12-02T10:00:00+09:00', { attending: true }),
      step('lunch', '2026-12-02T12:00:00+09:00', {
        endsAt: '2026-12-02T13:00:00+09:00',
        place: { placeId: 'p63', label: '학생회관', latitude: 37.4, longitude: 126.9 },
      }),
      step('later', null),
    ],
  };

  const moved = (dayAt: string): ReturnType<typeof stepChangesOf> =>
    stepChangesOf(quest, withDay({ ...emptyForm(), steps: storedStepsOf(quest) }, dayAt).steps);

  it('moves each timed step but the event’s, its place sent back as it was', () => {
    expect(moved('2026-12-04T12:00:00+09:00')).toEqual([
      {
        subQuestId: 'lunch',
        content: {
          title: 'lunch',
          startsAt: new Date('2026-12-04T12:00:00+09:00').toISOString(),
          endsAt: new Date('2026-12-04T13:00:00+09:00').toISOString(),
          place: { placeId: 'p63' },
        },
      },
    ]);
  });

  it('the same day moves nothing', () => {
    expect(moved('2026-12-02T20:00:00+09:00')).toEqual([]);
  });
});
