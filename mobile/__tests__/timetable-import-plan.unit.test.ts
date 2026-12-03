/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { lesson, read } from './support/timetable-import';
import { importPlan } from '@/features/timetable-ocr/import-plan';
import type { ReadClass } from '@/features/timetable-ocr/classes';

// What an import makes of a reading: the main server's rules, the cut to 15 and the version's name (P13-04).

describe('the import plan', () => {
  it('sorts by day and start before cutting to 15, and keeps a room without a building', () => {
    const classes = [
      lesson('late', 'friday', '09:00', '10:00'),
      ...Array.from({ length: 15 }, (_, index) => lesson(`m${index}`, 'monday', `${10 + (index % 9)}:00`, '19:00')),
      {
        name: 'room',
        times: [{ weekday: 'monday' as const, start: '08:00', end: '09:00', room: '311', placeId: null }],
      },
    ];
    const plan = importPlan(read(' 아주 긴 시간표 이름이 스무 글자를 넘어가요 ', classes, 1), []);

    expect(plan?.cut).toBe(true);
    expect(plan?.found).toBe(17);
    expect(plan?.leftOut).toBe(1);
    expect(plan?.classes).toHaveLength(15);
    expect(plan?.classes[0]).toEqual({
      courseName: 'room',
      times: [{ weekday: 'monday', startTime: '08:00', endTime: '09:00', placeId: null, room: '311' }],
    });
    expect(plan?.classes.map(({ courseName }) => courseName)).not.toContain('late');
    expect(plan?.name).toBe('아주 긴 시간표 이름이 스무 글자를 넘어가요'.slice(0, 20));
  });

  it('checks the main server’s rules before the cut, so that a later valid class fills in', () => {
    const broken = Array.from({ length: 3 }, (_, index) => lesson('', 'monday', `0${index + 7}:00`, '09:00'));
    const valid = Array.from({ length: 15 }, (_, index) =>
      lesson(`v${index}`, 'tuesday', `${String(index + 8).padStart(2, '0')}:00`, '23:00'),
    );
    const plan = importPlan(read(null, [...broken, ...valid]), []);

    expect(plan?.classes).toHaveLength(15);
    expect(plan?.cut).toBe(false);
    expect(plan?.leftOut).toBe(3);
  });

  it('names 새 시간표 N without a title, and plans nothing without classes', () => {
    expect(importPlan(read('   ', [lesson('a', 'monday', '09:00', '10:00')]), ['2026-2학기'])?.name).toBe(
      '새 시간표 1',
    );
    expect(
      importPlan(read(null, [lesson('a', 'monday', '09:00', '10:00')]), ['새 시간표 1', '새 시간표 3'])?.name,
    ).toBe('새 시간표 2');
    expect(importPlan(read('x', []), [])).toBeNull();
    expect(importPlan({ kind: 'none', reason: 'no-hours' }, [])).toBeNull();
  });
});

// P05 ticket 92: what a real timetable can print is kept, cut or merged rather than left out.
describe('a class the main server would refuse as read', () => {
  it('keeps a time whose room is past 20 characters, without its room', () => {
    const room = '301-118, 302-106, 302-311-1';
    const plan = importPlan(
      read(null, [
        { name: '공학수학 2', times: [{ weekday: 'monday', start: '11:00', end: '12:15', room, placeId: null }] },
      ]),
      [],
    );

    expect(plan?.leftOut).toBe(0);
    expect(plan?.classes[0]?.times[0]?.room).toBeNull();
  });

  it('keeps a name of up to 100 characters whole and cuts a longer one to 100 (P06 ticket 211)', () => {
    const name = '인공지능특강 (멀티모달 인공지능을 위한 파운데이션 모델과 피지컬 월';
    const longer = `${name} ${'가'.repeat(70)}`;
    const plan = importPlan(
      read(null, [lesson(name, 'friday', '13:00', '15:50'), lesson(longer, 'monday', '13:00', '15:50')]),
      [],
    );

    expect(plan?.leftOut).toBe(0);
    expect(plan?.classes.map(({ courseName }) => courseName)).toEqual([
      Array.from(longer).slice(0, 100).join('').trim(),
      name,
    ]);
  });

  it('merges two crossing times of one class into one', () => {
    const plan = importPlan(
      read(null, [
        {
          name: '공학수학 2',
          times: [
            { weekday: 'thursday', start: '11:00', end: '12:15', room: '301-118', placeId: null },
            { weekday: 'thursday', start: '11:30', end: '12:30', room: null, placeId: null },
          ],
        },
      ]),
      [],
    );

    expect(plan?.leftOut).toBe(0);
    expect(plan?.classes[0]?.times).toEqual([
      { weekday: 'thursday', startTime: '11:00', endTime: '12:30', placeId: null, room: '301-118' },
    ]);
  });
});

const at = (start: string, end: string): ReadClass['times'][number] => ({
  weekday: 'monday',
  start,
  end,
  room: null,
  placeId: null,
});

// PR 811's review: the times are merged in order of the week, and two in other rooms are two meetings.
describe('crossing times of one class', () => {
  it('merges in order of start, whatever order the times come in', () => {
    const plan = importPlan(
      read(null, [{ name: '자료구조', times: [at('09:00', '10:00'), at('10:30', '11:30'), at('09:30', '11:00')] }]),
      [],
    );

    expect(plan?.leftOut).toBe(0);
    expect(plan?.classes[0]?.times.map(({ startTime, endTime }) => `${startTime}–${endTime}`)).toEqual(['09:00–11:30']);
  });

  it('leaves out a time crossing one in another room, counted, rather than merging two meetings', () => {
    const plan = importPlan(
      read(null, [
        {
          name: '인공지능',
          times: [
            { weekday: 'thursday', start: '15:00', end: '16:30', room: '301-118', placeId: null },
            { weekday: 'thursday', start: '15:00', end: '16:30', room: '302-106', placeId: null },
          ],
        },
      ]),
      [],
    );

    expect(plan?.leftOut).toBe(1);
    expect(plan?.classes[0]?.times.map(({ room }) => room)).toEqual(['301-118']);
  });
});
