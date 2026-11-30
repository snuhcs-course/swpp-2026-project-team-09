/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { cutByWindow } from '../src/assistant/free-time/hand-overlap.js';
import { DATE, me, meetOf, minsu, myDay, readMeetWorld, time } from './meet-example.js';
import { asked, readStudySeed } from './study-plan-example.js';
import { classAt, TUESDAY } from './way-example.js';

// An end set on the time card by hand is when the User leaves, kept, the start following it, for a meet and a study as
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
