/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { describe, expect, it } from 'vitest';
import { type DayItem, freeTimeOf, onDay } from '../src/assistant/free-time/free-time.js';
import { dayItemsAnswer, gapAnswer } from '../src/assistant/free-time/free-time-tools.js';
import { neededOf } from '../src/assistant/free-time/tool-parts.js';
import { othersText } from '../src/assistant/others-text.js';
import { slotsOf } from '../src/assistant/library/find-library-free-slots.js';

// Every tool result that names an item of the User's day says whether it is a Class or a Quest (P05 ticket 97): a
// Quest's title reads like a course name, and the model wrote "13:00 140동 수업" for a 파티 at 13:00.

const DATE = '2098-03-02';
const NOW = onDay(DATE, '09:00');
const named = (name: string): string => othersText('item.name', name);

const item = (name: string, start: string, end: string, isClass: boolean, placeId: string | null): DayItem => ({
  id: `${name}-id`,
  name,
  start: onDay(DATE, start),
  end: onDay(DATE, end),
  placeId,
  isClass,
});

const CLASS = item('자료구조', '10:00', '11:15', true, 'place-301');
const PARTY = item('축제 부스', '13:00', '14:00', false, 'place-140');
const NO_PLACE = item('스터디', '16:00', '17:00', false, null);

describe('a day item in a tool result', () => {
  it("getMyDay gives each item's kind", () => {
    expect(dayItemsAnswer([PARTY, CLASS])).toMatchObject([
      { name: named('자료구조'), kind: 'class' },
      { name: named('축제 부스'), kind: 'quest' },
    ]);
  });

  it('a gap gives the kinds of the items before and after it', () => {
    const [, gap] = freeTimeOf([CLASS, PARTY], DATE, NOW);
    if (gap === undefined) {
      throw new Error('No gap between the Class and the 파티');
    }
    expect(gapAnswer({ ...gap, askedStart: gap.start, askedEnd: gap.end }, DATE)).toMatchObject({
      before: named('자료구조'),
      beforeKind: 'class',
      after: named('축제 부스'),
      afterKind: 'quest',
    });
  });

  it('asking where the User goes after an item without a Place names its kind', () => {
    const parts = freeTimeOf([PARTY, NO_PLACE], DATE, NOW);
    expect(neededOf(parts, {})).toEqual({
      result: 'needs',
      needs: { side: 'after', item: named('스터디'), kind: 'quest' },
    });
  });

  it('a library slot gives the kinds of the items around it', () => {
    const space = { stepMinutes: 30, maxMinutes: 240 };
    const free = freeTimeOf([CLASS, PARTY], DATE, NOW);
    const slots = slotsOf(free, { space, hours: { open: '09:00', close: '22:00' }, date: DATE, now: NOW, minutes: 30 });
    expect(slots).toContainEqual(
      expect.objectContaining({
        before: named('자료구조'),
        beforeKind: 'class',
        after: named('축제 부스'),
        afterKind: 'quest',
      }),
    );
  });
});
