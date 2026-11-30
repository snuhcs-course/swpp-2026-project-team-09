/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { MealInput, TimeBand } from '@/api/assistant-types';
import { MEAL_ANSWER_ALONE } from '@/api/mock/data/meal-answers';
import { shownWordsOf } from '@/features/assistant/band-words';
import { withDropped } from '@/features/assistant/plan-input';
import { bandNotesOf, droppedAt } from '@/features/assistant/time-band';

// The time card's bar is the time the User keeps free (P01 ticket 57, the user's "1 가", 2026-12-01): the start handle
// is when they leave, the end when they leave the place; a handle moves itself alone, stops while dragged where it may
// not go, and the notes say what a span set into an item costs. Partitions: each handle at its least; a drop of each
// end with the other set or not; the notes with a start inside an item, an end past the next, and neither; the words
// while dragging. Expected values: picture 286's lunch, leaving the 13:00–14:00 Class at 13:30, 10 minutes' walk,
// 수의대식당 13:40–14:40, worked by hand.

const at = (clock: string): string => `2026-12-01T${clock}:00+09:00`;

const BAND: TimeBand = {
  range: { startAt: at('11:00'), endAt: at('15:00') },
  now: at('10:00'),
  lanes: [
    {
      userId: 'me',
      name: '나',
      busy: [
        { startAt: at('13:00'), endAt: at('14:00'), label: '83동 수업' },
        { startAt: at('14:50'), endAt: at('15:50'), label: '301동 수업' },
      ],
    },
  ],
  arriveAt: at('13:40'),
  startAt: at('13:30'),
  endAt: at('14:40'),
  text: '13:30–14:40 · 식사 60분',
};

describe('A handle dragged to its least', () => {
  it('stops the end 15 minutes after the arrival, not after the leave', () => {
    expect(droppedAt('until', 0, BAND)).toBe('13:55');
  });

  it('stops the start a walk and 15 minutes before the end', () => {
    expect(droppedAt('from', 1, BAND)).toBe('14:15');
  });
});

const MEAL_ANSWER_ALONE_INPUT = MEAL_ANSWER_ALONE.input;

describe('A drop of one end', () => {
  const meal: MealInput = { ...MEAL_ANSWER_ALONE_INPUT, date: '2026-12-01', window: { from: null, until: null } };

  it('sends the other end where the bar has it, so that a handle moves itself alone', () => {
    expect(withDropped(meal, 'until', at('14:20'), at('13:30'))).toMatchObject({
      window: { from: '13:30', until: '14:20', byHand: true },
    });
    const set: MealInput = { ...meal, window: { from: '13:30', until: null, byHand: true } };

    expect(withDropped(set, 'from', at('13:20'), at('14:40'))).toMatchObject({
      window: { from: '13:20', until: '14:40', byHand: true },
    });
  });
});

describe('The notes under the bar', () => {
  it('say the User leaves the item the start was set inside, with the walk', () => {
    const band = { ...BAND, sides: { leaving: { walkMinutes: 10 } } };

    expect(bandNotesOf(band).left).toBe('13:30 83동 수업에서 나옴 · 걷기 10분');
  });

  it('say how late the end reaches the next item', () => {
    const band = { ...BAND, endAt: at('15:00'), sides: { late: { minutes: 20 } } };

    expect(bandNotesOf(band).right).toBe('14:50 301동 수업에 20분 늦음');
  });

  it('stay as they were with no overlap', () => {
    const clear = { ...BAND, startAt: at('14:00'), arriveAt: at('14:10') };

    expect(bandNotesOf(clear)).toEqual({ left: '14:00 83동 수업 끝', right: '14:50 301동 수업' });
  });
});

describe('The words while a handle is dragged', () => {
  it('say the meal’s own length, the walk left out', () => {
    const words = shownWordsOf(BAND, { startAt: at('13:30'), endAt: at('14:30') }, 'until')
      .map(({ text }) => text)
      .join('');

    expect(words).toBe('13:30–14:30 · 식사 50분');
  });
});
