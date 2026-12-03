/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// One rule merges every mark of the everyday map (P06-132): marks whose rounds overlap on the screen at the camera's
// zoom merge, whatever their coordinates and kinds, first the same kind into that kind's mark with a count, then what
// still overlaps into one pill. Partitions: one kind or several; overlapping, apart, or at the same coordinates;
// far out or close in; a Favorite Event among them; marks that are never merged (people, vehicles, flags); members
// still overlapping at the closest zoom. Expected values: the owner's design of 2026-11-30 (map-marks-system § 6),
// with the overlap of 36 points the study and event pins used.

import { HALL, LIBRARY_POINT } from '../support/map-sources';
import type { CardView, PlaceKind } from '@/features/map/adapter';
import { markGroups } from '@/features/map/mark-groups';
import { mergedMarks } from '@/features/map/place-groups';

// About 22 m north and 18 m east of the hall: 6 and 5 points apart at zoom 15, 47 and 38 at zoom 18.
const NORTH = { latitude: HALL.latitude + 0.0002, longitude: HALL.longitude };
const EAST = { latitude: HALL.latitude, longitude: HALL.longitude + 0.0002 };
// About a metre from the hall: still overlapping at the closest zoom.
const TOUCHING = { latitude: HALL.latitude + 0.00001, longitude: HALL.longitude };
const FAR_OUT = 15;
const CLOSE_IN = 18;

function card(id: string, place: PlaceKind, position = HALL, more: Partial<CardView> = {}): CardView {
  return {
    id,
    kind: place === 'dining' ? 'dining' : place === 'official' ? 'global-event' : 'party',
    mark: { type: 'place', place },
    marker: { name: id, short: id, count: 0, minutesOld: null },
    subLabel: '',
    title: id,
    lines: [{ icon: 'pin', text: '301동' }],
    primary: null,
    secondary: null,
    position,
    ...more,
  };
}

// A stop of the shuttle's route.
const stop = (id: string, position = HALL): CardView => ({ ...card(id, 'shuttle', position), kind: 'shuttle-stop' });

const ids = (groups: ReturnType<typeof markGroups>): string[][] =>
  groups.map(({ members }) => members.map(({ id }) => id));

describe('marks of one kind that overlap on the screen', () => {
  it("become that kind's mark with their count: three restaurants are one restaurant with 3", () => {
    const cards = [
      card('dining:a', 'dining', HALL),
      card('dining:b', 'dining', NORTH),
      card('dining:c', 'dining', EAST),
    ];

    const [group, ...rest] = mergedMarks(cards, FAR_OUT);

    expect(group).toMatchObject({
      kind: 'place-group',
      mark: { type: 'place', place: 'dining' },
      marker: { count: 3 },
    });
    expect(rest.map(({ id, within }) => [id, within])).toEqual(cards.map(({ id }) => [id, group?.id]));
  });
});

describe('marks of several kinds that overlap on the screen at different coordinates', () => {
  const cards = [card('event:e', 'official', HALL), card('party:p', 'party', NORTH), card('dining:d', 'dining', EAST)];

  it('become one pill whose cells say the kinds, in the fixed order', () => {
    const [group] = markGroups(cards, FAR_OUT);

    expect(group).toMatchObject({ kinds: ['official', 'party', 'dining'], total: 3 });
    expect(mergedMarks(cards, FAR_OUT)[0]?.mark).toEqual({ type: 'group', kinds: ['official', 'party', 'dining'] });
  });

  it('stay apart when they are far enough apart', () => {
    const apart = [card('event:e', 'official', HALL), card('party:p', 'party', LIBRARY_POINT)];

    expect(markGroups(apart, FAR_OUT)).toEqual([]);
    expect(mergedMarks(apart, FAR_OUT)).toEqual(apart);
  });

  it('come apart when the camera zooms in', () => {
    expect(ids(markGroups(cards, FAR_OUT))).toEqual([['event:e', 'party:p', 'dining:d']]);
    expect(markGroups(cards, CLOSE_IN)).toEqual([]);
  });

  it('merge the same kind first, then what still overlaps, and count every thing in the pill', () => {
    const more = [...cards, card('dining:d2', 'dining', NORTH), card('dining:d3', 'dining', EAST)];

    const [group] = mergedMarks(more, FAR_OUT);

    expect(group?.mark).toEqual({ type: 'group', kinds: ['official', 'party', 'dining'] });
    expect(group?.marker.count).toBe(5);
  });

  it('stand at the middle of their members', () => {
    const [group] = markGroups(cards, FAR_OUT);

    expect(group?.position.latitude).toBeCloseTo((HALL.latitude * 2 + NORTH.latitude) / 3, 9);
    expect(group?.position.longitude).toBeCloseTo((HALL.longitude * 2 + EAST.longitude) / 3, 9);
  });
});

describe('a group with a Favorite Event among its things', () => {
  const starred = card('event:s', 'official', NORTH, {
    mark: { type: 'place', place: 'official', starred: true },
    event: { id: 's', favorite: true },
  });

  it('keeps the star, in a pill and in one kind', () => {
    const pill = mergedMarks([card('party:p', 'party', HALL), starred], FAR_OUT)[0];
    const events = mergedMarks([card('event:e', 'official', HALL), starred], FAR_OUT)[0];

    expect(pill?.mark).toEqual({ type: 'group', kinds: ['official', 'party'], starred: true });
    expect(events?.mark).toEqual({ type: 'place', place: 'official', starred: true });
  });
});

describe('the marks that are never merged', () => {
  const friend: CardView = {
    ...card('friend:f', 'party', HALL),
    kind: 'friend',
    mark: { type: 'person', id: 'f', name: '김민준', photo: null, presence: 'on', stale: false },
  };
  const bus: CardView = { ...card('shuttle-vehicle:c', 'shuttle', HALL), kind: 'shuttle-vehicle', glideMs: 0 };
  const flag: CardView = {
    ...card('made-quest:q', 'party', HALL),
    kind: 'made-quest',
    flag: { title: '12:15', line: '점심' },
  };
  const requested: CardView = {
    ...card('party:b', 'party', NORTH),
    request: { title: '관정 그룹스터디룸', time: '15:00', day: '오늘', state: '동의 1/3', fact: '동의 1/3' },
  };

  it('are people, vehicles and flags with their numbered or written words, at any zoom', () => {
    const cards = [card('event:e', 'official', HALL), friend, bus, flag, requested];

    expect(markGroups(cards, FAR_OUT)).toEqual([]);
    expect(markGroups(cards, null)).toEqual([]);
  });
});

describe('a shuttle stop (the owner, 2026-12-01: "정류장은 합치지 마")', () => {
  it('overlapping a restaurant, gives no group and no shuttle part in a pill, at any zoom', () => {
    const cards = [stop('shuttle-stop:a'), card('dining:d', 'dining', TOUCHING)];

    expect(markGroups(cards, FAR_OUT)).toEqual([]);
    expect(markGroups(cards, CLOSE_IN)).toEqual([]);
    expect(markGroups(cards, null)).toEqual([]);
  });

  it('overlapping another stop, stays its own square', () => {
    expect(markGroups([stop('shuttle-stop:a'), stop('shuttle-stop:b', NORTH)], FAR_OUT)).toEqual([]);
  });

  it('stays out of a group of other marks around it, which keeps no shuttle part', () => {
    const cards = [
      card('event:e', 'official', HALL),
      stop('shuttle-stop:a', TOUCHING),
      card('dining:d', 'dining', EAST),
    ];
    const groups = markGroups(cards, FAR_OUT);

    expect(ids(groups)).toEqual([['event:e', 'dining:d']]);
    expect(groups[0]?.kinds).toEqual(['official', 'dining']);
  });
});

describe('without a zoom', () => {
  it('merges only the things at the same coordinates', () => {
    const cards = [card('event:e', 'official', HALL), card('party:p', 'party', HALL), card('dining:d', 'dining', EAST)];

    expect(ids(markGroups(cards, null))).toEqual([['event:e', 'party:p']]);
  });
});

describe('a press on a group', () => {
  it('of things at one place opens the one card with tabs', () => {
    const [group] = mergedMarks([card('event:e', 'official', HALL), card('party:p', 'party', HALL)], CLOSE_IN);

    expect(group?.id).toBe('place:37.45016,126.95259');
    expect(group?.cluster).toBeUndefined();
    expect(group?.choices?.map(({ id }) => id)).toEqual(['event:e', 'party:p']);
  });

  it('of things at several places brings them into view', () => {
    const [group] = mergedMarks([card('event:e', 'official', HALL), card('party:p', 'party', NORTH)], FAR_OUT);

    expect(group?.cluster).toEqual([HALL, NORTH]);
    expect(group?.choices?.map(({ id }) => id)).toEqual(['event:e', 'party:p']);
  });

  it('of things that still overlap at the closest zoom opens the card with tabs, at any zoom', () => {
    const cards = [card('event:e', 'official', HALL), card('party:p', 'party', TOUCHING)];

    expect(markGroups(cards, FAR_OUT)[0]?.opens).toBe('card');
    expect(mergedMarks(cards, FAR_OUT)[0]?.cluster).toBeUndefined();
  });
});

const live = (id: string, position = HALL): CardView => ({
  ...card(id, 'party', position),
  mark: { type: 'place', place: 'party', live: true },
});

// P06-209, the owner's phone (2026-12-03): zoomed out, the activated 파티 merged with its neighbours and its green halo
// was lost. A User is in one activated 파티 at a time, so it is at most one mark.
describe('the mark of an activated 파티', () => {
  it('stays its own mark beside two others far out, which still merge', () => {
    const cards = [card('party:a', 'party', NORTH), live('party:live'), card('dining:a', 'dining', EAST)];

    const shown = mergedMarks(cards, FAR_OUT);

    expect(shown.find(({ id }) => id === 'party:live')).not.toHaveProperty('within');
    expect(ids(markGroups(cards, FAR_OUT))).toEqual([['party:a', 'dining:a']]);
  });

  it('stays its own mark at the same coordinates as another', () => {
    expect(markGroups([live('party:live'), card('dining:a', 'dining')], null)).toEqual([]);
  });
});
