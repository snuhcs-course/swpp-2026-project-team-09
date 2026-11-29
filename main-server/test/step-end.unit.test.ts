/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { shownSubQuestSchema, subQuestContentSchema } from '../src/quests/dto/quest-requests.dto.js';
import { defaultEndOf, endOnStartsDay, writtenEnd } from '../src/quests/step-end.js';

// A Sub Quest with a start always has an end on the start's day in Korea (P06 ticket 86). The app before it sends a
// start alone, which is never refused.

const at = (clock: string, date = '2026-12-01'): string => new Date(`${date}T${clock}:00+09:00`).toISOString();

const step = (content: object): unknown => subQuestContentSchema.safeParse({ title: '스터디', ...content });

// The end `columnsOf` writes, from the times given and, for an edit, those the step had.
const written = (start: string | null, end?: string | null, stored?: [string, string]): string | null =>
  writtenEnd(
    start === null ? null : new Date(at(start)),
    end === undefined || end === null ? end : new Date(at(end)),
    stored === undefined ? undefined : { startsAt: new Date(at(stored[0])), endsAt: new Date(at(stored[1])) },
  )?.toISOString() ?? null;

describe('The end a step written with a start alone gets', () => {
  it.each([
    ['14:00', '15:00'],
    ['23:00', '23:55'],
    ['23:30', '23:55'],
  ])('starting at %s, it ends at %s', (start, end) => {
    expect(written(start)).toBe(at(end));
  });

  it('starting at 23:55 or later, it ends at 24:00 of the same day, after its start', () => {
    expect(written('23:57')).toBe(at('00:00', '2026-12-02'));
  });

  it('keeps the end it was given, and none for a step with no start', () => {
    expect(written('14:00', '14:20')).toBe(at('14:20'));
    expect(written(null)).toBeNull();
  });

  // #841's 모이기 at an event's own time sends a null end on purpose: only an end left out is filled (PR 838 review).
  it('keeps no end when null was sent, in an edit too', () => {
    expect(written('14:00', null)).toBeNull();
    expect(written('14:00', null, ['14:00', '18:00'])).toBeNull();
  });

  // The released app's 일정 수정 sends a start alone whatever was changed (PR 838 review).
  it('in an edit, keeps the stored end when the start stays, and the stored length on the day when it moves', () => {
    expect(written('14:00', undefined, ['14:00', '18:00'])).toBe(at('18:00'));
    expect(written('15:00', undefined, ['14:00', '18:00'])).toBe(at('19:00'));
    expect(written('21:00', undefined, ['14:00', '18:00'])).toBe(at('23:55'));
  });
});

describe('The schema of a step', () => {
  it('takes a start alone, an end on the start’s day, 24:00 included, and neither', () => {
    // An end left out stays out, for `writtenEnd` to fill; one sent as null stays null.
    expect(subQuestContentSchema.parse({ title: '스터디', startsAt: at('14:00') })).not.toHaveProperty('endsAt');
    expect(step({ startsAt: at('14:00'), endsAt: null })).toMatchObject({ success: true, data: { endsAt: null } });
    expect(step({ startsAt: at('22:00'), endsAt: at('00:00', '2026-12-02') })).toMatchObject({ success: true });
    expect(step({})).toMatchObject({ success: true, data: { startsAt: null } });
  });
});

describe('A step whose end breaks the rule', () => {
  it('is refused with an end on a later day than its start', () => {
    const result = step({ startsAt: at('22:00'), endsAt: at('00:05', '2026-12-02') });

    expect(result).toMatchObject({ success: false, error: { issues: [{ path: ['endsAt'] }] } });
  });

  it('is refused with an end and no start', () => {
    expect(step({ endsAt: at('15:00') })).toMatchObject({ success: false, error: { issues: [{ path: ['endsAt'] }] } });
  });
});

describe('A step that is no time beside an end', () => {
  it('is refused, not thrown (PR 838 review)', () => {
    expect(step({ startsAt: 'x', endsAt: at('15:00') })).toMatchObject({ success: false });
  });
});

describe('A change shown before the rule', () => {
  it('is read with an end on a later day, as a Proposal sent back may carry one', () => {
    const shown = { title: '저녁', startsAt: at('22:00'), endsAt: at('00:30', '2026-12-02') };

    expect(shownSubQuestSchema.safeParse(shown)).toMatchObject({ success: true });
    expect(step(shown)).toMatchObject({ success: false });
  });
});

describe('An end copied from a Global Event', () => {
  it('stays when it is on the start’s day, and stops at 23:55 when the event runs on for days', () => {
    const start = new Date(at('14:00'));

    expect(endOnStartsDay(start, new Date(at('17:00')))).toEqual(new Date(at('17:00')));
    expect(endOnStartsDay(start, new Date(at('18:00', '2026-12-05')))).toEqual(new Date(at('23:55')));
    expect(defaultEndOf(start)).toEqual(new Date(at('15:00')));
  });
});
