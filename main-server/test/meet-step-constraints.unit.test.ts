/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type MeetInput, NO_CONTEXT } from '../src/assistant/dto/answer.dto.js';
import { meetConstraintsOf } from '../src/assistant/gathering/meet-tools.js';

// planMeet keeps each person's constraints of the meet on screen, but none the steps set (PR 828's review): a step's
// leave-by of a concert at 18:30 made "민수랑 8시에 보자" answer none, then the steps planned the meet again at 20:0x
// with no sentence. A meal drops them the same way before it plans (`withoutChain`); the steps set them again after.

const ASKER = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const MINSU = '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed';
const HALL = '3f333df6-90a4-4fda-8dd3-9485d27cee36';

const meet: MeetInput = {
  kind: 'meet',
  date: '2026-11-04',
  people: [
    {
      userId: ASKER,
      constraints: [
        { kind: 'notBefore', time: '17:00', source: 'asker' },
        { kind: 'from', placeId: HALL, source: 'step' },
        { kind: 'leaveBy', time: '18:30', placeId: HALL, source: 'step' },
      ],
    },
    { userId: MINSU, constraints: [{ kind: 'leaveBy', time: '21:00', source: 'person' }] },
  ],
  window: { from: '17:40', until: null },
  placeId: null,
};

describe('The constraints planMeet keeps of the meet on screen', () => {
  it('are those the User and the people set, never those of the steps', () => {
    const kept = meetConstraintsOf({ ...NO_CONTEXT, conditions: meet }, '2026-11-04');

    expect(kept.get(ASKER)).toEqual([{ kind: 'notBefore', time: '17:00', source: 'asker' }]);
    expect(kept.get(MINSU)).toEqual([{ kind: 'leaveBy', time: '21:00', source: 'person' }]);
  });

  it('are none on another day', () => {
    expect(meetConstraintsOf({ ...NO_CONTEXT, conditions: meet }, '2026-11-05').size).toBe(0);
  });
});
