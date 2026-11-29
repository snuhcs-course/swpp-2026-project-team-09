/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { gather, originOf } from '../src/assistant/gathering/gathering.js';
import { at, free, item, person, place, walks, window } from './gathering-fixtures.js';

// A Friend who shares no location is never placed by a step of their own Quest: its place is theirs, not shared with
// the asker. "민수 · 83동에서 7분" for 민수's own 과외 at 83동 told the asker where he was. A Class still places a Friend,
// as before (README: a picked person's lane), and the asker's own Quest steps still place the asker.

const NOW = at('12:00');
const questStep = { ...item('11:00', '12:00', 'A'), name: '과외', isClass: false };
const afterStep = free('12:00', '14:30', questStep, null);

describe('Where a Friend sets out from after a step of their own Quest', () => {
  it('is nowhere known, not the step’s place', () => {
    expect(originOf({ locationPlaceId: null }, afterStep, NOW)).toBeNull();
  });

  it('is the Place of a Class that just ended, as before', () => {
    const afterClass = free('12:00', '14:30', item('11:00', '12:00', 'A'), null);

    expect(originOf({ locationPlaceId: null }, afterClass, NOW)).toEqual({ placeId: 'A', basis: 'timetable' });
  });

  it('is its own step for the asker, whose Quest it is', () => {
    expect(originOf({ locationPlaceId: null, ownQuests: true }, afterStep, NOW)).toEqual({
      placeId: 'A',
      basis: 'timetable',
    });
  });

  it('is not drawn at the step’s place in a meal’s plan', () => {
    const me = { ...person('me', [free('12:00', '14:30', null, null)], 'B'), ownQuests: true as const };
    const friend = person('friend', [afterStep]);

    const fit = gather(
      [me, friend],
      [place('cafe', 'P')],
      { window, now: NOW },
      walks(['A', 'P', 300], ['B', 'P', 240]),
    ).fits[0];

    expect(fit?.parts[1]?.origin).toBeNull();
  });
});
