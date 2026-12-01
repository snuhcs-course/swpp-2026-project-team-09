/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { TimeBand } from '@/api/assistant-types';
import { shownWordsOf } from '@/features/assistant/band-words';
import { bandNotesOf, clockOf, droppedAt } from '@/features/assistant/time-band';
import { space, text as type } from '@/design-system';
import { ANSWER_TOP } from '@/screens/main/layout';
import { redOf, wordsOf } from '@/screens/main/answer/band-body';
import { wordsWidthIn } from '../support/font-advance';

// The time card's bar is the time the User keeps free (P01 ticket 57, the user's "1 가", 2026-12-01): the start handle
// is when they leave, the end when they leave the place; a handle stops while dragged where it may not go, and the notes
// say what a span set into an item costs. Partitions: each handle at its least, with a walk alone and with a wait; the
// notes with a start inside an item, an end past the next, and neither; the words while dragging. Expected values: picture 286's lunch, leaving the 13:00–14:00 Class at 13:30, 10 minutes' walk,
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

// PR 939's review: with a start set by hand the meal may wait for a Friend, and the gap to the arrival is not all walk.
describe('A handle with a wait before the meal', () => {
  const waiting = { ...BAND, startAt: at('12:00'), arriveAt: at('12:50'), walkMinutes: 5, endAt: at('13:20') };

  it('stops the start a walk, not the wait, and 15 minutes before the end', () => {
    expect(droppedAt('from', 1, waiting)).toBe('13:00');
  });

  it('still stops the end 15 minutes after the arrival', () => {
    expect(droppedAt('until', 0, waiting)).toBe('13:05');
  });

  it('says the meal from its arrival while the start is dragged', () => {
    const words = shownWordsOf(waiting, { startAt: at('12:30'), endAt: at('13:20') }, 'from')
      .map(({ text }) => text)
      .join('');

    expect(words).toBe('12:30–13:20 · 식사 30분');
  });
});

describe('The notes under the bar', () => {
  it('say the User leaves the item the start was set inside, without the clock or the walk', () => {
    const band = { ...BAND, sides: { leaving: { walkMinutes: 10 } } };

    expect(bandNotesOf(band).left).toBe('83동 수업 중 나옴');
  });

  it('say how late the end reaches the next item', () => {
    const band = { ...BAND, endAt: at('15:00'), sides: { late: { minutes: 20, startAt: at('14:50') } } };

    expect(bandNotesOf(band).right).toBe('301동 수업 20분 늦음');
  });

  // PR 939's review: the first item after the span's start is not always the one reached late.
  it('name the item the main server says is reached late, one starting with the span too', () => {
    const lanes = [
      {
        userId: 'me',
        name: '나',
        busy: [
          { startAt: at('12:30'), endAt: at('13:45'), label: '83동 수업' },
          { startAt: at('15:30'), endAt: at('16:45'), label: '301동 수업' },
        ],
      },
    ];
    const band = {
      ...BAND,
      lanes,
      startAt: at('12:30'),
      arriveAt: at('12:40'),
      endAt: at('13:10'),
      sides: { late: { minutes: 50, startAt: at('12:30') } },
    };

    expect(bandNotesOf(band).right).toBe('83동 수업 50분 늦음');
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

// PR 939's review: a Friend's lane is read from the stay, not from the User's walk before it.
describe('A Friend busy during the User’s walk alone', () => {
  it('is drawn red nowhere, though the span starts inside their Class', () => {
    const minsu = {
      userId: 'minsu',
      name: '민수',
      busy: [{ startAt: at('11:00'), endAt: at('12:15'), label: '수업' }],
    };
    const band = {
      ...BAND,
      lanes: [{ userId: 'me', name: '나', busy: [] }, minsu],
      startAt: at('12:12'),
      arriveAt: at('12:15'),
      walkMinutes: 3,
      endAt: at('13:00'),
    };

    expect(redOf(minsu, { from: '12:12', until: null }, band, null)).toEqual([]);
  });
});

const words = (band: TimeBand, shown: { startAt: string; endAt: string }, bound: 'from' | null): string =>
  shownWordsOf(band, shown, bound)
    .map(({ text }) => text)
    .join('');

// PR 939's review: the bar moved whole carried its walk and wait along, but the words measured the meal from the Plan's
// own arrival, which the move left behind ("11:00–12:10 · 식사 -30분"); a start dragged earlier with no wait did too.
describe('The words of a bar moved, with a walk', () => {
  it('keep the meal’s own length when the bar is moved whole to an earlier time', () => {
    expect(words(BAND, { startAt: at('12:00'), endAt: at('13:10') }, null)).toBe('12:00–13:10 · 식사 60분');
    expect(words(BAND, { startAt: at('11:00'), endAt: at('12:10') }, null)).toBe('11:00–12:10 · 식사 60분');
  });

  it('move the arrival with a start dragged earlier where nothing waits', () => {
    expect(words(BAND, { startAt: at('13:00'), endAt: at('14:40') }, 'from')).toBe('13:00–14:40 · 식사 90분');
  });

  it('keep a wait’s arrival with a start dragged earlier', () => {
    const waiting = { ...BAND, startAt: at('12:00'), arriveAt: at('12:50'), walkMinutes: 5, endAt: at('13:20') };

    expect(words(waiting, { startAt: at('11:30'), endAt: at('13:20') }, 'from')).toBe('11:30–13:20 · 식사 30분');
  });
});

// PR 939's review, the same class: a bar that waits for a Friend, moved whole, read that Friend's lane from the walk's
// end, inside the wait, so the Plan's own place said "민수가 안 돼요".
describe('A bar that waits for a Friend, moved whole', () => {
  it('reads the Friend from the stay, so a move past the wait’s end is no clash', () => {
    const minsu = {
      userId: 'minsu',
      name: '민수',
      busy: [{ startAt: at('11:00'), endAt: at('12:50'), label: '수업' }],
    };
    const waiting = {
      ...BAND,
      lanes: [{ userId: 'me', name: '나', busy: [] }, minsu],
      startAt: at('12:00'),
      arriveAt: at('12:50'),
      walkMinutes: 5,
      endAt: at('13:20'),
      text: '12:00–13:20 · 식사 30분',
    };
    // Five minutes later: the meal 12:55–13:25, after 민수's Class.
    const moving = { startAt: at('12:05'), endAt: at('13:25') };
    const said = wordsOf(waiting, moving, { shown: moving, bound: null })
      .map(({ text }) => text)
      .join('');

    expect(said).toBe('12:05–13:25 · 식사 30분');
  });
});

// The emulator's pictures of PR 939: the notes were cut at a phone's width ("· 11:40 301동 수…", "13:00 24동 수업…"), so
// what a span costs could not be read. Each note now fits its half of the row under the bar on a phone 360 wide at the
// usual font size: the card stands 16 in from each side with 16 inside, and the row holds the range's two end times
// and the two notes, 8 apart, the notes sharing what is left. Widths are Pretendard-Medium's own, as the row draws it.
const caption = (line: string): number => wordsWidthIn('Pretendard-Medium', line, type.caption.fontSize);

const half = (band: TimeBand): number => {
  const row = 360 - 2 * ANSWER_TOP.side - 2 * space[4];
  const ends = caption(clockOf(band.range.startAt)) + caption(clockOf(band.range.endAt));
  return (row - ends - 3 * space[2]) / 2;
};

describe('The notes on a phone 360 wide', () => {
  // Picture 02's lunch: 11:40–13:05 from 301동식당, the start inside 301동 수업 11:30–11:50, the end at 13:05 before
  // 24동 수업 at 13:00, reached 10 minutes late with the walk to it.
  const lunch: TimeBand = {
    range: { startAt: at('11:30'), endAt: at('13:30') },
    now: at('11:00'),
    lanes: [
      {
        userId: 'me',
        name: '나',
        busy: [
          { startAt: at('11:30'), endAt: at('11:50'), label: '301동 수업' },
          { startAt: at('13:00'), endAt: at('13:30'), label: '24동 수업' },
        ],
      },
    ],
    startAt: at('11:40'),
    arriveAt: at('11:50'),
    walkMinutes: 10,
    endAt: at('13:05'),
    text: '11:40–13:05 · 식사 75분',
    sides: { leaving: { walkMinutes: 10 }, late: { minutes: 10, startAt: at('13:00') } },
  };

  it('say leaving and lateness each in its half', () => {
    const { left, right } = bandNotesOf(lunch);

    expect([left, right]).toEqual(['301동 수업 중 나옴', '24동 수업 10분 늦음']);
    expect(caption(`· ${left ?? ''}`)).toBeLessThanOrEqual(half(lunch));
    expect(caption(`${right ?? ''} ·`)).toBeLessThanOrEqual(half(lunch));
  });
});
