/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { describe, expect, it } from 'vitest';
import { onDay } from '../src/assistant/free-time/free-time.js';
import { stepItemsOn } from '../src/assistant/free-time/user-day.service.js';
import { type SubQuestContent } from '../src/quests/dto/quest.dto.js';

// The timed Sub Quests of a User's day as every planner reads them (P05 ticket 102): a step of the User's own is busy
// for its whole time, however long, and one that started the day before and runs into the day is on it, from the day's
// start. The attending step of a Global Event keeps its rule: over 3 hours, or with no end, busy for 30 minutes.

const DATE = '2098-03-03';
const PLACE = 'place-140';

function step(startsAt: string | null, endsAt: string | null, attending = false): SubQuestContent {
  return {
    id: `step-${startsAt ?? 'none'}`,
    questTitle: '동아리 MT 준비',
    startsAt,
    endsAt,
    place: null,
    cancelled: false,
    attending,
  };
}

const at = (date: string, clock: string): string => onDay(date, clock).toISOString();
const items = (steps: SubQuestContent[]): { start: string; end: string }[] =>
  stepItemsOn(steps, DATE, () => PLACE).map(({ start, end }) => ({
    start: start.toISOString(),
    end: end.toISOString(),
  }));

describe('A step of the User’s own', () => {
  it('is busy for its whole time when it is longer than 3 hours', () => {
    expect(items([step(at(DATE, '13:00'), at(DATE, '17:00'))])).toEqual([
      { start: at(DATE, '13:00'), end: at(DATE, '17:00') },
    ]);
  });

  it('that started the day before and runs into the day is on it, from the day’s start to its end', () => {
    expect(items([step(at('2098-03-02', '20:00'), at(DATE, '10:00'))])).toEqual([
      { start: at(DATE, '00:00'), end: at(DATE, '10:00') },
    ]);
  });

  it('that ended before the day, or starts after it, is not on it', () => {
    expect(items([step(at('2098-03-02', '20:00'), at('2098-03-02', '23:00'))])).toEqual([]);
    expect(items([step(at('2098-03-04', '09:00'), at('2098-03-04', '10:00'))])).toEqual([]);
  });
});

describe('The attending step of a Global Event', () => {
  it('keeps 30 minutes when it is longer than 3 hours or has no end', () => {
    expect(items([step(at(DATE, '13:00'), at(DATE, '17:00'), true)])).toEqual([
      { start: at(DATE, '13:00'), end: at(DATE, '13:30') },
    ]);
    expect(items([step(at(DATE, '13:00'), null, true)])).toEqual([
      { start: at(DATE, '13:00'), end: at(DATE, '13:30') },
    ]);
  });

  it('that started the day before is not on the day, as before', () => {
    expect(items([step(at('2098-03-02', '20:00'), at(DATE, '10:00'), true)])).toEqual([]);
  });
});
