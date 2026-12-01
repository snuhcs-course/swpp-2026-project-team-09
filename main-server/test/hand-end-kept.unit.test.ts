/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { cutByWindow } from '../src/assistant/free-time/hand-overlap.js';
import { DATE, me, meetOf, minsu, myDay, readMeetWorld, time } from './meet-example.js';
import { asked, readStudySeed } from './study-plan-example.js';
import { classAt, TUESDAY } from './way-example.js';

// An end set on the time card by hand is when the User leaves, kept, for a meet and a study as
// for a meal (the user's check, 2026-11-30, picture 211: the end let go at 13:10 past his 13:00 item came back earlier).
// Partitions: a meet with both ends set by hand into the asker's 13:00 Class; a study with its end alone set by hand
// into the same. Expected values: the end set, 13:10.

const HAND = { from: '12:20', until: '13:10', byHand: true as const };

describe('A meet set by hand into the asker’s 13:00 Class', () => {
  beforeAll(() => readMeetWorld());

  it('ends at the end set, not a walk before it', () => {
    const items = [...cutByWindow(myDay(), HAND, DATE).items];
    const [first] = meetOf([me(items), minsu()], { window: HAND }).plans;

    expect(first?.endAt).toBe(time('13:10'));
  });
});

describe('A study whose end alone was set by hand into the asker’s 13:00 Class', () => {
  beforeAll(() => readStudySeed());

  it('stays to the end set, the leave-by for the Class giving way', () => {
    const window = { from: null, until: '13:10', byHand: true as const };
    const items = [...cutByWindow([classAt(TUESDAY, '13:00', '13:50', '자연과학관6')], window, TUESDAY).items];
    const [first] = asked({ clock: '12:00', items, window }).plans;

    expect(first?.endAt).toBe(`${TUESDAY}T13:10:00+09:00`);
  });
});

// PR 884's review: the asker's leave-by gave way to any next item, also one the end set never reached, and nothing said
// they would be late for it. It gives way only to the item the window cut, whose start is the end set.
describe('A next item the end set did not reach', () => {
  beforeAll(() => readStudySeed());

  it('still ends a study a walk before it', () => {
    const window = { from: null, until: '13:10', byHand: true as const };
    const items = [classAt(TUESDAY, '13:15', '14:30', '자연과학관6')];
    const [first] = asked({ clock: '12:00', items, window }).plans;

    expect(Date.parse(first?.endAt ?? '')).toBeLessThan(Date.parse(`${TUESDAY}T13:10:00+09:00`));
  });
});
