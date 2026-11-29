/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { minutesOf } from '../src/timetable-reading/labels.js';
import { checkedReading } from '../src/timetable-reading/reading-checks.js';
import { blockList, gridList, type ModelAnswer } from '../src/timetable-reading/reading-model.js';

// P05 ticket 92: what a real timetable can show is kept, cut, merged or snapped rather than left out. A drop stays only
// where keeping would store something wrong.

type Block = ModelAnswer['blocks'][number];

const AXIS = ['9', '10', '11', '12', '13', '14', '15', '16', '17', '18'];
const TWELVE = ['9', '10', '11', '12', '1', '2', '3', '4', '5', '6'];

function block(day: string, start: string, end: string, name: string, nameLines: string[] = [name]): Block {
  return { day, start, end, nameLines, name, room: null, cut: false };
}

function read(blocks: Block[], axis = AXIS): { classes: string[]; leftOut: string[] } {
  const reading = checkedReading({ title: null, axis, blocks });
  return reading.kind === 'read'
    ? {
        classes: reading.classes.map(
          ({ name, times }) =>
            `${name} ${times.map(({ weekday, start, end }) => `${weekday} ${start}–${end}`).join(', ')}`,
        ),
        leftOut: reading.leftOut.map(({ reason }) => reason),
      }
    : { classes: [], leftOut: ['none'] };
}

describe('a time off the hour labels', () => {
  it('is kept when it is a 24-hour clock: before the first label, or past the last', () => {
    expect(read([block('월', '08:00', '09:15', '아침수업'), block('화', '20:00', '21:50', '저녁수업')])).toEqual({
      classes: ['아침수업 monday 08:00–09:15', '저녁수업 tuesday 20:00–21:50'],
      leftOut: [],
    });
    expect(minutesOf('8:00', AXIS, [9, 10, 11, 12, 13, 14, 15, 16, 17, 18])).toEqual([480]);
  });

  it('is still unreadable when it could be two hours: 8:00 on a 12-hour axis', () => {
    expect(minutesOf('8:00', TWELVE, [9, 10, 11, 12, 13, 14, 15, 16, 17, 18])).toEqual([]);
    expect(read([block('월', '8:00', '9:15', '아침수업')], TWELVE).leftOut).toEqual(['time-unreadable']);
  });
});

describe('a name that is not its lines joined', () => {
  it('is the model’s name when only its spaces differ', () => {
    expect(
      read([block('월', '10:00', '11:15', '한국정치의분석과이해', ['한국정치의', '분석과 이해'])]).classes,
    ).toEqual(['한국정치의분석과이해 monday 10:00–11:15']);
  });

  it('is its lines joined with spaces when the model changed a letter', () => {
    expect(read([block('월', '10:00', '11:15', '공학수학 II', ['공학수학', '2'])])).toEqual({
      classes: ['공학수학 2 monday 10:00–11:15'],
      leftOut: [],
    });
  });
});

describe('one class read twice at one time', () => {
  it('is one time, the two merged, and nothing is left out', () => {
    expect(
      read([
        block('목', '11:00', '12:15', '공학수학 2'),
        block('목', '11:00', '11:45', '공학수학 2'),
        block('화', '11:00', '12:15', '공학수학 2'),
        block('화', '11:00', '12:15', '공학수학 2'),
      ]),
    ).toEqual({ classes: ['공학수학 2 tuesday 11:00–12:15, thursday 11:00–12:15'], leftOut: [] });
  });

  it('still leaves out an eleventh time a week, which the server refuses', () => {
    const days = ['월', '화', '수', '목', '금', '토'];
    const blocks = Array.from({ length: 11 }, (_, index) =>
      block(days[index % 6] ?? '월', index < 6 ? '09:00' : '11:00', index < 6 ? '10:00' : '12:00', '체육'),
    );
    expect(read(blocks).leftOut).toEqual(['too-many-times']);
  });
});

describe('two classes side by side', () => {
  it('are listed to the model each with its side', () => {
    const blocks = [
      { column: 3, top: 900, side: 'left' as const },
      { column: 3, top: 900, side: 'right' as const },
    ];
    expect(gridList(blocks)).toBe('1. column 4, block 1, left\n2. column 4, block 1, right');
    expect(
      blockList([
        { day: '목', start: '15:00', end: '16:30', side: 'left' },
        { day: '목', start: '15:00', end: '16:30', side: 'right' },
      ]),
    ).toBe('1. 목 15:00–16:30, left\n2. 목 15:00–16:30, right');
  });
});
