/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { makeQuestSchema, subQuestContentSchema } from '../src/quests/dto/quest-requests.dto.js';
import { defaultEndOf, endOnStartsDay } from '../src/quests/step-end.js';

// A Sub Quest with a start always has an end on the start's day in Korea (P06 ticket 86). The app before it sends a
// start alone, which is never refused.

const at = (clock: string, date = '2026-12-01'): string => new Date(`${date}T${clock}:00+09:00`).toISOString();

const step = (content: object): unknown => subQuestContentSchema.safeParse({ title: '스터디', ...content });

describe('The end a step written with a start alone gets', () => {
  it.each([
    ['14:00', '15:00'],
    ['23:00', '23:55'],
    ['23:30', '23:55'],
  ])('starting at %s, it ends at %s', (start, end) => {
    expect(step({ startsAt: at(start) })).toMatchObject({ success: true, data: { endsAt: at(end) } });
    expect(step({ startsAt: at(start), endsAt: null })).toMatchObject({ success: true, data: { endsAt: at(end) } });
  });

  it('starting at 23:55 or later, it ends at 24:00 of the same day, after its start', () => {
    expect(step({ startsAt: at('23:57') })).toMatchObject({ data: { endsAt: at('00:00', '2026-12-02') } });
  });

  it('keeps the end it was given on the start’s day, 24:00 included', () => {
    expect(step({ startsAt: at('14:00'), endsAt: at('14:20') })).toMatchObject({ data: { endsAt: at('14:20') } });
    expect(step({ startsAt: at('22:00'), endsAt: at('00:00', '2026-12-02') })).toMatchObject({ success: true });
  });

  it('keeps no time for a step with neither', () => {
    expect(step({})).toMatchObject({ success: true, data: { startsAt: null, endsAt: null } });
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

describe('A Quest made with steps that have a start alone', () => {
  it('gets the end on each, as POST /quests/own and the Assistant’s Proposal make it', () => {
    const one = makeQuestSchema.parse({ title: '스터디', subQuest: { title: '스터디', startsAt: at('19:00') } });
    const many = makeQuestSchema.parse({
      title: '스터디',
      subQuests: [
        { title: '저녁', startsAt: at('18:00') },
        { title: '스터디', startsAt: at('19:00'), endsAt: at('21:00') },
      ],
    });

    expect(one.subQuest?.endsAt).toBe(at('20:00'));
    expect(many.subQuests?.map(({ endsAt }) => endsAt)).toEqual([at('19:00'), at('21:00')]);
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
