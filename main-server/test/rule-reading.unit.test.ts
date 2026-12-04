/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: a session's place by a bare building number, by a name alone, or marked elsewhere, on each Source whose
// posts the rules read. Set C's development posts write "21동 113호" (c-063) and "906동 3층 세미나실".

import { postChoosesParticipants, ruleReading } from '../src/global-events/collected-posts.service.js';
import { type CollectedSession } from '../src/global-events/dto/events-collected.dto.js';
import { type PlaceDto } from '../src/places/dto/place.dto.js';

const places: PlaceDto[] = [
  { id: 'p21', number: '21', name: '음악관', latitude: 37.46, longitude: 126.95 },
  { id: 'p71', number: '71', name: '체육관', latitude: 37.46, longitude: 126.95 },
  { id: 'p906', number: '906', name: '관악학생생활관', latitude: 37.46, longitude: 126.95 },
];

function session(place: string, changes: Partial<CollectedSession> = {}): CollectedSession {
  return {
    number: 1,
    start: { at: new Date('2026-09-16T05:00:00Z'), hasTimeOfDay: true },
    end: null,
    readFrom: 'body',
    place,
    ...changes,
  };
}

describe('ruleReading, of a place that writes a building number alone', () => {
  it.each(['snu_events', 'extra_snu'] as const)('on %s → the Gwanak building, read by the rules', (source) => {
    expect(ruleReading(source, session('21동 113호'), places, false)).toEqual({ named: places[0], readByRules: true });
  });

  it('with a floor and a room → that building', () => {
    expect(ruleReading('extra_snu', session('906동 3층 세미나실'), places, false).named?.id).toBe('p906');
  });

  it('on another campus → no Place, not read by the rules', () => {
    expect(ruleReading('snu_events', session('연건캠퍼스 21동 113호'), places, false)).toEqual({
      named: null,
      readByRules: false,
    });
  });

  it('with no time of day → its Place, still not read by the rules', () => {
    const dayAlone = session('21동 113호', { start: { at: new Date('2026-09-15T15:00:00Z'), hasTimeOfDay: false } });

    expect(ruleReading('snu_events', dayAlone, places, false)).toEqual({ named: places[0], readByRules: false });
  });
});

describe('ruleReading, of a generic name alone', () => {
  it('with a floor → the Gwanak building of that name', () => {
    expect(ruleReading('snu_events', session('체육관 2층'), places, false).named?.id).toBe('p71');
  });

  it('after another facility → no Place', () => {
    expect(ruleReading('snu_events', session('한빛고등학교 체육관'), places, false).named).toBeNull();
  });
});

// A Global Event is one sitting within one day: the rules cannot tell on which days of a span the event is held.
describe('ruleReading, of a session over several days', () => {
  it('is not read by the rules, and waits for the Judgement, which splits it by day', () => {
    const span = session('21동 113호', { end: { at: new Date('2026-09-30T09:00:00Z'), hasTimeOfDay: true } });

    expect(ruleReading('snu_events', span, places, false)).toEqual({ named: places[0], readByRules: false });
  });

  it('is read within 24 hours', () => {
    const evening = session('21동 113호', { end: { at: new Date('2026-09-16T08:00:00Z'), hasTimeOfDay: true } });

    expect(ruleReading('snu_events', evening, places, false).readByRules).toBe(true);
  });
});

describe('ruleReading, of a post that says its participants are chosen', () => {
  it('leaves even a timed session at a named Place to the Judgement', () => {
    const chosen = { title: 'Group Counseling Program', description: 'A brief phone screening will be conducted.' };
    expect(ruleReading('snu_events', session('21동 113호'), places, postChoosesParticipants(chosen))).toEqual({
      named: places[0],
      readByRules: false,
    });
  });

  it('reads a first-come programme as before', () => {
    const firstCome = { title: '강좌', description: '선발 방법: 선착순 선발 (정원 20명)' };
    expect(
      ruleReading('snu_events', session('21동 113호'), places, postChoosesParticipants(firstCome)).readByRules,
    ).toBe(true);
  });
});
