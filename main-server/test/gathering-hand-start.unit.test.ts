/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { gather } from '../src/assistant/gathering/gathering.js';
import { at, free, item, person, place, walks, window } from './gathering-fixtures.js';

// PR 939's review: a start set by hand no longer narrows the gathering's window (P01 ticket 57), so a stretch that ends
// before it was still planned and, with nothing fitting, gave the answer its words. Now 10:00, the User's Class
// 11:30–12:30, a Friend's from 13:00, the start let go at 12:50: the stretches 11:00–11:30 and 12:30–13:00.

const travel = walks(['A', 'P', 300], ['B', 'P', 300], ['A', 'B', 300]);
const when = { window, now: at('10:00') };
const asker = {
  ...person('me', [
    free('11:00', '11:30', null, item('11:30', '12:30', 'A')),
    free('12:30', '14:30', item('11:30', '12:30', 'A'), null),
  ]),
  notBefore: at('12:50'),
};
const friend = person('friend', [free('11:00', '13:00', null, item('13:00', '14:30', 'B'))]);

describe('A gathering with a start set by hand where nothing fits', () => {
  it('answers from the stretch that holds the start, not one over before it', () => {
    const { fits, shared } = gather([asker, friend], [place('cafe', 'P')], when, travel);

    expect(fits).toEqual([]);
    expect(shared).toEqual({ start: at('12:30'), end: at('13:00') });
  });

  it('still answers from the first stretch when every one is over before the start', () => {
    const late = { ...asker, notBefore: at('14:00') };

    expect(gather([late, friend], [place('cafe', 'P')], when, travel).shared).toEqual({
      start: at('11:00'),
      end: at('11:30'),
    });
  });
});
