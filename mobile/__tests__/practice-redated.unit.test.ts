/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { redated, shifted } from '@/api/practice';

// Practice's data dated to the phone's day (P09, ADR 0016): every date and instant moved by whole days.

describe('Practice dated to the phone', () => {
  it('moves days and instants by whole days and keeps the times of day', () => {
    expect(redated('2026-10-01', 3)).toBe('2026-10-04');
    expect(redated('2026-10-01T04:37:00.000Z', 3)).toBe('2026-10-04T04:37:00.000Z');
    expect(redated('2026-10-30', 3)).toBe('2026-11-02');
    expect(redated('2026-10-01', -1)).toBe('2026-09-30');
  });

  it('walks plain objects and lists and leaves other words alone', () => {
    const held = { day: '2026-10-01', names: ['민수', '2026-10-02T00:00:00.000Z'], room: '301동 118호', count: 2 };
    expect(redated(held, 1)).toEqual({
      day: '2026-10-02',
      names: ['민수', '2026-10-03T00:00:00.000Z'],
      room: '301동 118호',
      count: 2,
    });
  });

  it('changes nothing on the frame’s own day', () => {
    const held = { day: '2026-10-01' };
    expect(redated(held, 0)).toBe(held);
  });

  it('puts the signed-in User in place of the mock’s own User in id fields only', () => {
    const held = {
      holders: [{ id: 'me', name: '안진영' }, { id: 'f4' }],
      leaderId: 'me',
      words: 'me',
      day: '2026-10-01',
    };
    expect(shifted(held, { days: 1, from: 'me', to: 'u-42' })).toEqual({
      holders: [{ id: 'u-42', name: '안진영' }, { id: 'f4' }],
      leaderId: 'u-42',
      words: 'me',
      day: '2026-10-02',
    });
    expect(shifted(held, { days: 0, from: 'me', to: 'me' })).toBe(held);
  });
});
