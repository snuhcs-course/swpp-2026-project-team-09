/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type DayItem } from '../src/assistant/free-time/free-time.js';
import { skippedFor, skipParameters } from '../src/assistant/free-time/left-out-classes.js';

// "오늘 오후 수업 다 휴강이래" left out only the next Class in every run of the chat suite on 2026-12-13: the model knows
// the Classes ahead of now, not the day's, so it could name one start. A part of the day is now a word the server
// reads against the asker's Classes of that day.

const at = (clock: string): Date => new Date(`2026-11-02T${clock}:00+09:00`);

const classOf = (id: string, name: string, start: string, end: string): DayItem => ({
  id,
  name,
  start: at(start),
  end: at(end),
  placeId: null,
  isClass: true,
});

const DAY = [
  classOf('a', '자료구조', '09:30', '10:45'),
  classOf('b', '선형대수', '11:00', '12:15'),
  classOf('c', '현대암호학개론', '14:00', '15:15'),
  classOf('d', '운영체제', '16:00', '17:15'),
  classOf('e', '교양 합창', '18:30', '19:45'),
];

describe('Classes left out by a part of the day', () => {
  it.each([
    ['오후', ['c', 'd', 'e']],
    ['오전', ['a', 'b']],
    ['저녁', ['e']],
    ['전부', ['a', 'b', 'c', 'd', 'e']],
  ])('%s leaves out every Class of it', (word, ids) => {
    expect(skippedFor(DAY, { skipClasses: [word] }, [])).toEqual({ ids });
  });

  it('joins a part with a Class named by its start or name, and with those already left out', () => {
    expect(skippedFor(DAY, { skipClasses: ['오후', '09:30'] }, ['b'])).toEqual({ ids: ['b', 'c', 'd', 'e', 'a'] });
  });

  it('puts a part back with attendClasses', () => {
    expect(skippedFor(DAY, { attendClasses: ['오후'] }, ['a', 'c', 'd'])).toEqual({ ids: ['a'] });
  });

  // "오늘 수업 다 휴강이래, 점심 뭐 먹지" on a day without Classes answered unknownClass with no Class to choose from, and
  // no lunch was planned.
  it('leaves nothing out for a part that holds no Class, on a day with Classes or with none', () => {
    const morning = DAY.slice(0, 2);

    expect(skippedFor(morning, { skipClasses: ['오후'] }, [])).toEqual({ ids: [] });
    expect(skippedFor([], { skipClasses: ['전부'] }, [])).toEqual({ ids: [] });
    expect(skippedFor(morning, { skipClasses: ['오후', '09:30'] }, [])).toEqual({ ids: ['a'] });
  });

  it('still asks which Class for a start or a name that no Class has', () => {
    expect(skippedFor(DAY.slice(0, 2), { skipClasses: ['오후', '14:00'] }, [])).toEqual({
      result: 'unknownClass',
      unknown: ['14:00'],
      classes: ['09:30 자료구조', '11:00 선형대수'],
    });
  });

  it('still reads a Class whose name holds a part word by its name', () => {
    const named = [...DAY, classOf('f', '오후의 철학', '13:00', '13:50')];

    expect(skippedFor(named, { skipClasses: ['오후의 철학'] }, [])).toEqual({ ids: ['f'] });
  });

  it('tells the model to pass the part, never the starts it happens to know', () => {
    expect(skipParameters.skipClasses.description).toContain('a part of the day as 오전, 오후 or 저녁, or 전부');
    expect(skipParameters.skipClasses.description).toContain('오후 수업 다 → 오후');
  });
});
