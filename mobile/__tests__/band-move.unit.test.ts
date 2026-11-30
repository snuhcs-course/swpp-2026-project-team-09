/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerLine, ConditionChip, TimeBand } from '@/api/assistant-types';
import { MEET_ANSWER } from '@/api/mock/data/meet-answer';
import {
  absentNames,
  bandMoved,
  bandStepped,
  chipsWhileMoved,
  clashesAt,
  movingWords,
} from '@/features/assistant/band-move';
import type { Stretch } from '@/features/assistant/time-band';

// The band of the first Plan of the stored reply to 민수's meet (board a5): the range 12:00 to 22:00 (P01 ticket 43), the
// band 12:15 to 12:43, 나 busy 13:00–13:50 ("24동 수업") and 17:00–18:15 ("58동 수업"), 민수 12:00–12:15 and 15:30–16:45
// ("302동 수업"). Board a12 drags the band to 15:20–15:48. The expected times are worked by hand from the rule: the
// width kept, the start where it is dragged to put on the clock's five minutes (P01 ticket 44; P06 ticket 88), nothing for less
// than two and a half minutes, inside the range.

type Lanes = TimeBand['lanes'];

function storedBand(): TimeBand {
  const [plan] = MEET_ANSWER.plans;
  if (plan === undefined) {
    throw new Error('The stored answer has no Plan');
  }
  return plan.band;
}

const band = storedBand();
const { lanes } = band;
// The stored reply's ids of the User and of 민수.
const ME = '11ca538e-e4ef-48d9-9a1f-b7160c553bee';
const MINSU = '35976b5c-4daf-454f-b10e-c8b09a33ca37';

const at = (clock: string): string => `2026-11-17T${clock}:00+09:00`;
const stretch = (from: string, until: string): Stretch => ({ startAt: at(from), endAt: at(until) });
// A drag of `minutes` as the screen passes it: a share of the range's 600 minutes.
const dragged = (minutes: number): number => minutes / 600;

const MINSU_CLASS = { startAt: at('15:30'), endAt: at('16:45'), label: '302동 수업' };

function withMinsu(change: (lane: Lanes[number]) => Lanes[number]): Lanes {
  return lanes.map((lane) => (lane.userId === MINSU ? change(lane) : lane));
}

function words(text: string, name: string, reason: string): { text: string; lines: AnswerLine[] } {
  return {
    text,
    lines: [
      [
        { text: name, strong: true },
        { text: reason, strong: false },
      ],
      [{ text: '이때는 만날 수 없어요', strong: false }],
    ],
  };
}

describe('bandMoved', () => {
  // Partitions: a drag inside the range (board a12); a step each way, onto the five minutes on either side; less
  // than half a step each way; a drag that ends off the five minutes, put on the nearest, and one halfway between two;
  // to the range's start exactly and past it; just short of the range's end and past it.
  it.each([
    ['board a12', 185, '15:20', '15:48'],
    ['a step later', 5, '12:20', '12:48'],
    ['a step earlier', -5, '12:10', '12:38'],
    ['less than half a step later', 2, '12:15', '12:43'],
    ['less than half a step earlier', -2, '12:15', '12:43'],
    ['to 14:43, off the five minutes', 148, '14:45', '15:13'],
    ['to 12:22:30, halfway: the nearer its own place', 7.5, '12:20', '12:48'],
    ['to 12:07:30, halfway: the nearer its own place', -7.5, '12:10', '12:38'],
    ["to the range's start exactly", -15, '12:00', '12:28'],
    ["past the range's start", -20, '12:00', '12:28'],
    ["to the five minutes short of the range's end", 545, '21:20', '21:48'],
    ["past the range's end", 600, '21:32', '22:00'],
  ])('moves the band whole for a drag %s (%d minutes) to %s–%s', (_, minutes, from, until) => {
    expect(bandMoved(band, dragged(minutes))).toEqual(stretch(from, until));
  });
});

describe('bandStepped', () => {
  // Partitions: one step each way inside the range; a step past the range's start and past its end.
  it('moves the band one step later', () => {
    expect(bandStepped(band, 1)).toEqual(stretch('12:20', '12:48'));
  });

  it('moves the band one step earlier', () => {
    expect(bandStepped(band, -1)).toEqual(stretch('12:10', '12:38'));
  });

  it("keeps a band at the range's start where it is for a step earlier", () => {
    // The band moved to the range's start, as a drag past it leaves it.
    const atStart = { ...band, ...stretch('12:00', '12:28') };

    expect(bandStepped(atStart, -1)).toEqual(stretch('12:00', '12:28'));
  });

  it("keeps a band at the range's end where it is for a step later", () => {
    // The band moved to the range's end, as a drag past it leaves it.
    const atEnd = { ...band, ...stretch('21:32', '22:00') };

    expect(bandStepped(atEnd, 1)).toEqual(stretch('21:32', '22:00'));
  });
});

describe("clashesAt over a Friend's lane", () => {
  // Partitions: a band overlapping one Friend's stretch (board a12); overlapping nobody, touching the end of a stretch
  // (board a5) and the start of one; an overlap of one minute.
  it("gives 민수's class cut to the band, and his name, for board a12", () => {
    const clashes = clashesAt(lanes, stretch('15:20', '15:48'));

    expect(clashes).toEqual([
      { userId: MINSU, name: '민수', startAt: at('15:30'), endAt: at('15:48'), busy: MINSU_CLASS },
    ]);
    expect(absentNames(clashes)).toEqual(['민수']);
  });

  it("gives nothing for board a5's band, which touches the end of 민수's class at 12:15", () => {
    expect(clashesAt(lanes, stretch('12:15', '12:43'))).toEqual([]);
  });

  it("gives nothing for a band that ends as 민수's class starts", () => {
    expect(clashesAt(lanes, stretch('15:02', '15:30'))).toEqual([]);
  });

  it('counts an overlap of one minute', () => {
    expect(clashesAt(lanes, stretch('15:03', '15:31'))).toEqual([
      { userId: MINSU, name: '민수', startAt: at('15:30'), endAt: at('15:31'), busy: MINSU_CLASS },
    ]);
  });
});

describe("clashesAt over the User's lane", () => {
  // Partitions: the User's own lane alone; the User's and a Friend's lanes, in lane order before time.
  it("counts the User's own lane", () => {
    const clashes = clashesAt(lanes, stretch('13:20', '13:48'));

    expect(clashes).toEqual([
      {
        userId: ME,
        name: '나',
        startAt: at('13:20'),
        endAt: at('13:48'),
        busy: { startAt: at('13:00'), endAt: at('13:50'), label: '24동 수업' },
      },
    ]);
    expect(absentNames(clashes)).toEqual(['나']);
  });

  it("gives the User's class before 민수's earlier one, and both names in lane order", () => {
    const clashes = clashesAt(lanes, stretch('16:40', '17:08'));

    expect(clashes.map(({ name, startAt, endAt }) => [name, startAt, endAt])).toEqual([
      ['나', at('17:00'), at('17:08')],
      ['민수', at('16:40'), at('16:45')],
    ]);
    expect(absentNames(clashes)).toEqual(['나', '민수']);
  });
});

describe('movingWords of one name', () => {
  // Partitions: one Friend whose name ends without a final consonant (board a12) and one whose name ends with one;
  // the User alone, in a band that starts inside the class.
  it("says who cannot come and why for board a12's band", () => {
    expect(movingWords(lanes, stretch('15:20', '15:48'))).toEqual(
      words('15:20–15:48 · 민수가 안 돼요', '민수', '는 15:30부터 302동 수업이라'),
    );
  });

  it('takes 이 and 은 after a name that ends with a final consonant', () => {
    // 민수 renamed 지은, whose last syllable ends with a final consonant.
    const renamed = withMinsu((lane) => ({ ...lane, name: '지은' }));

    expect(movingWords(renamed, stretch('15:20', '15:48'))).toEqual(
      words('15:20–15:48 · 지은이 안 돼요', '지은', '은 15:30부터 302동 수업이라'),
    );
  });

  // The User's own Class is no stop: a time set by hand may run into it, and the bar alone shows it (P01 ticket 50; the
  // user, 2026-11-30: "텍스트 자체가 필요없고").
  it("gives no words over the User's own Class alone", () => {
    expect(movingWords(lanes, stretch('13:20', '13:48'))).toBeNull();
  });
});

// PR 939's review: the span starts with the User's own walk, which a Friend's time does not bound (P01 ticket 57).
describe('movingWords over a span that starts with the walk', () => {
  it('gives no words for a Friend busy during the walk alone', () => {
    expect(movingWords(lanes, stretch('16:40', '17:20'), 10 * 60_000)).toBeNull();
  });

  it('still names a Friend busy once the meal has begun', () => {
    expect(movingWords(lanes, stretch('16:30', '17:20'), 10 * 60_000)?.text).toBe('16:30–17:20 · 민수가 안 돼요');
  });
});

describe('movingWords of two names, of none, and without a label', () => {
  // Partitions: the User's own and a Friend's; a stretch without its label; a band that overlaps nobody.
  // Over the User's own Class and 민수's, only 민수 is a stop (P01 ticket 50).
  it("names only the Friends over both, and says why from the first Friend's stretch", () => {
    expect(movingWords(lanes, stretch('16:40', '17:08'))).toEqual(
      words('16:40–17:08 · 민수가 안 돼요', '민수', '는 15:30부터 302동 수업이라'),
    );
  });

  // PR 873's review: since #882 a label may be 파티, which takes 라, not 이라.
  it('says 파티라 for a Friend’s 파티', () => {
    const party = lanes.map((lane) =>
      lane.userId === MINSU ? { ...lane, busy: lane.busy.map((busy) => ({ ...busy, label: '파티' })) } : lane,
    );

    expect(movingWords(party, stretch('15:20', '15:48'))?.lines[0]?.[1]?.text).toBe('는 15:30부터 파티라');
  });

  it('calls a stretch without its label 일정', () => {
    // 민수's stretches without their labels, as the stored meal answer's bands give them.
    const unlabelled = withMinsu((lane) => ({
      ...lane,
      busy: lane.busy.map(({ startAt, endAt }) => ({ startAt, endAt })),
    }));

    expect(movingWords(unlabelled, stretch('15:20', '15:48'))).toEqual(
      words('15:20–15:48 · 민수가 안 돼요', '민수', '는 15:30부터 일정이라'),
    );
  });

  it('gives no words for a band that overlaps nobody', () => {
    expect(movingWords(lanes, stretch('12:15', '12:43'))).toBeNull();
  });
});

describe('chipsWhileMoved', () => {
  // Partitions: no band moved; a meet's chips with the end the answer used (board a12); chips with a start the User
  // fixed and an end; chips without a time chip.
  const { chips } = MEET_ANSWER;
  const [origin, until, person] = chips;
  const FROM_CHIP: ConditionChip = { kind: 'from', text: '14:00부터', userId: null };

  it('keeps the chips as they are while no band is moved', () => {
    expect(chipsWhileMoved(chips, null)).toEqual({ chips, changed: null });
  });

  it("writes the band's start in the end's chip, and keeps the origin and the person (board a12)", () => {
    const moved = chipsWhileMoved(chips, stretch('15:20', '15:48'));

    expect(moved.chips).toEqual([origin, { ...until, text: '15:20' }, person]);
    expect(moved.changed).toBe(moved.chips[1]);
  });

  it("writes it in the chip of the start the User fixed rather than the end's", () => {
    // a5's chips with a start chip after the origin, as board a6 draws "14:00부터".
    const both = chips.toSpliced(1, 0, FROM_CHIP);

    const moved = chipsWhileMoved(both, stretch('15:20', '15:48'));

    expect(moved.chips.map(({ text }) => text)).toEqual(['301동에서', '15:20', '13:00 수업까지', '민수']);
    expect(moved.changed).toBe(moved.chips[1]);
  });

  it('changes nothing without a time chip', () => {
    const untimed = chips.filter(({ kind }) => kind !== 'until');

    expect(chipsWhileMoved(untimed, stretch('15:20', '15:48'))).toEqual({ chips: untimed, changed: null });
  });
});
