/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  interestsHintBottom,
  listRows,
  madeLineBottom,
  mapInset,
  type Room,
  tutorialStartBottom,
} from '@/screens/main/layout';
import { noticePlace } from '@/screens/notice-place';

// Where the main screen puts the map's credit and Kakao's logo, and what stands at the left above the AI input (P15
// ticket 07). Heights are counted from the navigation's top. The AI input's top is 62 while it holds one line; the
// row of buttons, drawn only in a Party, takes 78 to 126. The map draws the credit and the logo 8 above the inset's
// bottom.

const NO_PARTY: Room = {
  stage: null,
  cardHeight: null,
  answerHeight: null,
  tutorialStart: false,
  interestsHint: false,
};
const IN_PARTY: Room = { ...NO_PARTY, buttonRow: true };

type Left = Pick<Room, 'tutorialStart' | 'interestsHint' | 'madeLine'>;
const START: Left = { tutorialStart: true, interestsHint: false, madeLine: false };
const HINT: Left = { tutorialStart: false, interestsHint: true, madeLine: false };
const MADE: Left = { tutorialStart: false, interestsHint: false, madeLine: true };

// Partitions: in no Party, nothing at the left, each of the three alone, and two or three of them.
describe('what stands at the left above the AI input in no Party', () => {
  it('leaves the credit and the logo 8 above the AI input with nothing there', () => {
    expect(mapInset(NO_PARTY)).toEqual({ bottom: 62, left: 8, right: 62 });
  });

  it.each([
    ['the start button', START, tutorialStartBottom, 112],
    ['the line that asks for interests', HINT, interestsHintBottom, 112],
    ['the line of a made Quest', MADE, madeLineBottom, 112],
  ] as const)(
    "stands %s alone in the row's place, 16 above the AI input, under the credit",
    (_shown, left, bottom, top) => {
      const room = { ...NO_PARTY, ...left };

      expect(bottom(room)).toBe(78);
      // Its height (a map chip's 34) and the map's own 8 put the credit 8 above it.
      expect(mapInset(room).bottom).toBe(top);
    },
  );

  it.each([
    ['the start button and the line that asks for interests', { ...START, interestsHint: true }, [78, 116, null], 150],
    ['the start button and the line of a made Quest', { ...START, madeLine: true }, [78, null, 116], 150],
    ['both lines', { ...HINT, madeLine: true }, [null, 78, 116], 150],
    ['all three', { tutorialStart: true, interestsHint: true, madeLine: true }, [78, 116, 154], 188],
  ] as const)('stacks %s in that order, 4 apart from the lowest up', (_shown, left, [start, hint, made], top) => {
    const room = { ...NO_PARTY, ...left };

    expect([
      room.tutorialStart ? tutorialStartBottom(room) : null,
      room.interestsHint ? interestsHintBottom(room) : null,
      room.madeLine === true ? madeLineBottom(room) : null,
    ]).toEqual([start, hint, made]);
    expect(mapInset(room).bottom).toBe(top);
  });
});

// Partitions: in a Party, nothing over the row, one thing over it, and all three.
describe('what stands at the left above the AI input in a Party', () => {
  it('puts the credit and the logo over the row of buttons', () => {
    expect(mapInset(IN_PARTY)).toEqual({ bottom: 126, left: 8, right: 62 });
  });

  it('stands the start button 4 above the 활성 파티 chip, and the credit over it', () => {
    const room = { ...IN_PARTY, ...START };

    expect(tutorialStartBottom(room)).toBe(123);
    expect(mapInset(room).bottom).toBe(157);
  });

  it('stacks all three over the 활성 파티 chip, 4 apart', () => {
    const room = { ...IN_PARTY, tutorialStart: true, interestsHint: true, madeLine: true };

    expect([tutorialStartBottom(room), interestsHintBottom(room), madeLineBottom(room)]).toEqual([123, 161, 199]);
    expect(mapInset(room).bottom).toBe(233);
  });
});

// Partitions: a taller input above nothing, under what stands at the left, above it, in a Party, and back at one line.
describe('the credit and the logo over a taller AI input', () => {
  it.each([
    ['above nothing in no Party', NO_PARTY, 90, 102],
    ['lower than the start button', { ...NO_PARTY, ...START }, 90, 112],
    ['higher than the start button', { ...NO_PARTY, ...START }, 130, 142],
    ['lower than the row of buttons', IN_PARTY, 90, 126],
    ['higher than the row of buttons', IN_PARTY, 130, 142],
    ['back at one line', NO_PARTY, 50, 62],
  ] as const)('stand 8 above whichever is higher: an input %s', (_case, room, inputHeight, bottom) => {
    expect(mapInset({ ...room, inputHeight }).bottom).toBe(bottom);
  });

  it('leaves the start button where it is under a taller input', () => {
    expect(tutorialStartBottom({ ...NO_PARTY, ...START, inputHeight: 130 })).toBe(78);
  });
});

// Partitions: a card at the bottom and the answer frame's card, each in no Party and in a Party.
describe('the credit and the logo while a card is shown', () => {
  it.each([
    ['in no Party', NO_PARTY],
    ['in a Party', IN_PARTY],
  ] as const)('sit on an open card %s, its bottom 72 above the navigation', (_case, room) => {
    expect(mapInset({ ...room, ...START, cardHeight: 180, inputHeight: 130 })).toEqual({
      bottom: 252,
      left: 8,
      right: 8,
    });
  });

  it.each([
    ['in no Party', NO_PARTY],
    ['in a Party', IN_PARTY],
  ] as const)("sit on the answer frame's card %s", (_case, room) => {
    expect(mapInset({ ...room, answerHeight: 300 })).toEqual({ bottom: 300, left: 8, right: 8 });
  });
});

// A window's top is 100 under the stage's with no status bar: 52, the header's 40 and 8. Three rows take 172, and the
// window ends 8 above the credit's line of 14 and its margin of 8.
// Partitions: each case above on the least stage that fits three rows, and one less.
describe("the friend list's window on a low screen", () => {
  it.each([
    ['in no Party with nothing at the left', NO_PARTY, 364],
    ['in no Party with the start button', { ...NO_PARTY, ...START }, 414],
    ['in no Party with all three', { ...NO_PARTY, tutorialStart: true, interestsHint: true, madeLine: true }, 490],
    ['in a Party', IN_PARTY, 428],
    ['over a taller input', { ...NO_PARTY, inputHeight: 130 }, 444],
    ['over an open card', { ...NO_PARTY, cardHeight: 180 }, 554],
  ] as const)('ends 8 above the credit %s', (_case, room, height) => {
    expect(listRows({ ...room, stage: { width: 360, height } }, 0).friends).toBe(3);
    expect(listRows({ ...room, stage: { width: 360, height: height - 1 } }, 0).friends).toBe(2);
  });
});

// A04 ticket 14 (asked by the user on 2026-11-29): while the bar's middle has lowered the AI, its input and the lines
// over it are out of sight, so the credit and the logo come down to 8 above the navigation.
describe('the credit with the AI lowered', () => {
  it('stands 8 above the navigation, whatever stood at the left', () => {
    const room = { ...NO_PARTY, tutorialStart: true, interestsHint: true, madeLine: true, pastChats: true };

    expect(mapInset({ ...room, lowered: true })).toEqual({ bottom: 0, left: 8, right: 62 });
  });

  // P06 ticket 81: an open card comes down with the input, from 72 to 10 above the navigation.
  it('stays on an open card, which comes down with the lowered AI', () => {
    expect(mapInset({ ...NO_PARTY, cardHeight: 200 }).bottom).toBe(272);
    expect(mapInset({ ...NO_PARTY, cardHeight: 200, lowered: true }).bottom).toBe(210);
  });
});

// P06 ticket 81: what stands over an open card comes down with it while the AI is lowered: the lists end 62 lower, and
// the notice stands 62 lower.
describe('an open card with the AI lowered', () => {
  it('leaves the lists the room of a stage 62 higher, a row more on a low stage', () => {
    const card = { ...NO_PARTY, cardHeight: 200 };
    const rows = (height: number, lowered: boolean): number =>
      listRows({ ...card, lowered, stage: { width: 360, height } }, 0).friends;
    const heights = Array.from({ length: 40 }, (_, step) => 500 + 10 * step);

    for (const height of heights) {
      expect(rows(height, true)).toBe(rows(height + 62, false));
    }
    expect(heights.filter((height) => rows(height, true) > rows(height, false)).length).toBeGreaterThan(0);
  });

  it('has the notice stand 62 lower over it', () => {
    const card = { ...NO_PARTY, cardHeight: 200 };
    const over = (lowered: boolean): number => noticePlace({ kind: 'map', room: { ...card, lowered } }, 24).bottom;
    expect(over(false) - over(true)).toBe(62);
  });
});
