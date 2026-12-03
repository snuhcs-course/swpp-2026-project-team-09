/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { onDay } from '../src/assistant/free-time/free-time.js';
import { facts, plain, pressed } from './place-card.js';
import { id, readCampus, seedTravel } from './way-example.js';

// P04 ticket 99: the shuttle is offered only when it is in service. 58동 pressed from inside 301동: 25 minutes on
// foot, or 14 by the shuttle with the average wait. These fail on the code of 2026-12-03, which offers the shuttle with
// the average wait whenever no car is reported, and on any weekday, holidays included.

beforeAll(() => readCampus());

describe('A way that sets out now', () => {
  it('walks when no shuttle is reported, since no car is known to be in service', () => {
    expect(facts(pressed('SK경영관', { clock: '10:00', items: [] }))).toEqual([
      plain('route', '걸어서 25분 · 10:25 도착'),
    ]);
  });
});

describe('A way at a later time', () => {
  // 2026-12-25 is a Friday and 성탄절: the operator's page says no service on weekends, holidays and 개교기념일.
  it('walks on a public holiday', () => {
    expect(seedTravel().travel(id('제1공학관'), id('SK경영관'), onDay('2026-12-25', '10:00')).mode).toBe('walk');
  });

  // 10-15, 개교기념일, is a Thursday in 2026.
  it('walks on the university’s founding day', () => {
    expect(seedTravel().travel(id('제1공학관'), id('SK경영관'), onDay('2026-10-15', '10:00')).mode).toBe('walk');
  });

  it('still takes the shuttle on a term weekday, by the average wait', () => {
    expect(seedTravel().travel(id('제1공학관'), id('SK경영관'), onDay('2026-11-17', '10:00')).mode).toBe('shuttle');
  });
});
