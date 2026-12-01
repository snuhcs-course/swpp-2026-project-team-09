/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The other end of picture 240 (PR 901's review): dinner dragged to 18:20–19:20 over the User's Class at 18:40, with
// another item at 20:00. The map's next chip took the 20:00 item's time beside the Class's place ("20:00 303동"): the
// fixed thing after the meal is the one its end runs into. Whether a candidate fits keeps its own rule, the first thing
// starting after the meal's end, so that a meal set by hand over the Class fades nothing for it. Partitions: the end run
// into a Class with another item after it; the end clear of every item.

import type { Plan } from '@/api/assistant-types';
import { fitsBand, fixedAfter } from '@/features/assistant/answer-walks';

const at = (clock: string): string => `2026-11-30T${clock}:00+09:00`;

function dinner(startAt: string, endAt: string): Pick<Plan, 'band' | 'parts' | 'scene' | 'startAt' | 'endAt'> {
  return {
    band: {
      range: { startAt: at('17:00'), endAt: at('21:00') },
      now: at('16:00'),
      lanes: [
        {
          userId: 'me',
          name: '나',
          busy: [
            { startAt: at('18:40'), endAt: at('19:40'), label: '수업' },
            { startAt: at('20:00'), endAt: at('20:30'), label: '일정' },
          ],
        },
      ],
      startAt: at(startAt),
      endAt: at(endAt),
      text: '',
    },
    parts: [],
    scene: { people: [], places: [], routes: [], flags: [] },
    startAt: at(startAt),
    endAt: at(endAt),
  };
}

describe('the fixed thing after a meal', () => {
  it('is the Class its end runs into, not the item after that', () => {
    expect(fixedAfter(dinner('18:20', '19:20'))).toEqual({ at: at('18:40'), label: '수업' });
  });

  it('is the first item after its end when the end runs into none', () => {
    expect(fixedAfter(dinner('17:20', '18:20'))).toEqual({ at: at('18:40'), label: '수업' });
  });
});

describe('a meal set by hand over the Class', () => {
  it('still fits its band, as the main server planned it there', () => {
    expect(fitsBand(dinner('18:20', '19:20'))).toBe(true);
  });
});
