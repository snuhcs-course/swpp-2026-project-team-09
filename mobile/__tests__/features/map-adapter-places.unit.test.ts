/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-23  Opus 5.5   prompted by TaeHyun79
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: a Global Event alone and at a shared point; a Quest alone, with a Friend, with others' Party, with the
// User's and with no card. Expected values: P06-09's and P13-03's criteria (iteration 1) and P20-04's, in Korea's time.

import { event, GATE, HALL, ME, MIN_JUN, myParty, quest, recruitingFor, sources } from '../support/map-sources';
import type { Party } from '@/api/types';
import { toCards } from '@/features/map/adapter';

describe('toCards of a Global Event', () => {
  it('an Event with its announcer, place and two recruiting Quests → all of them on its card', () => {
    const [card] = toCards(
      sources({
        globalEvents: [event('e1', { endsAt: '2026-10-06T20:00:00+09:00', place: '301동 대강당', favorite: true })],
        globalEventAnnouncers: [{ eventId: 'e1', announcer: '컴퓨터공학부 공지' }],
        recruiting: [recruitingFor('e1', 'r1'), recruitingFor('e1', 'r2')],
      }),
    );
    expect(card).toEqual({
      id: 'event:e1',
      kind: 'global-event',
      mark: { type: 'place', place: 'official', starred: true },
      marker: { name: '공식 행사 · AI 커리어 설명회', short: 'AI 커리어', count: 2, minutesOld: null },
      subLabel: '공식 행사 · 컴퓨터공학부 공지',
      title: 'AI 커리어 설명회',
      lines: [
        { icon: 'clock', text: '오늘 18:00–20:00' },
        { icon: 'pin', text: '301동 대강당' },
        { icon: 'users', text: '같이 갈 파티 2개 모집 중' },
      ],
      primary: { label: '같이 갈 사람 찾기', action: 'recruit', eventId: 'e1', recruiting: 2 },
      secondary: null,
      position: HALL,
      event: { id: 'e1', favorite: true },
      // P06 ticket 106: 자세히 보기 opens the event's own detail.
      detail: { action: 'event', eventId: 'e1' },
    });
  });

  it('an Event with one recruiting Quest and no announcer or place → no count on its pin, the plain kicker', () => {
    const [card] = toCards(
      sources({ globalEvents: [event('e1', { favorite: true })], recruiting: [recruitingFor('e1', 'r1')] }),
    );
    expect(card).toMatchObject({ subLabel: '공식 행사', marker: { count: 0 } });
    expect(card?.lines).toEqual([
      { icon: 'clock', text: '오늘 18:00' },
      { icon: 'users', text: '같이 갈 파티 1개 모집 중' },
    ]);
  });
});

// The marker that Global Events at one place share is `place-groups.ts`' (P20-04), not the adapter's.
describe('toCards of an Event not starred', () => {
  it('→ no card, and its plain card while the interest marks choose the events', () => {
    const events = [event('e1')];

    expect(toCards(sources({ globalEvents: events }))).toEqual([]);
    expect(toCards(sources({ globalEvents: events, forInterestMarks: true }))[0]).toMatchObject({
      id: 'event:e1',
      mark: { type: 'place', place: 'official' },
      event: { id: 'e1', favorite: false },
    });
  });
});

describe('toCards of Global Events at one point', () => {
  it("two Events at one point and one elsewhere → a card each, in their order, none within another's", () => {
    const elsewhere = { latitude: 37.46, longitude: 126.95 };
    const starred = { favorite: true };
    const events = [
      event('a', starred),
      event('b', { place: '대강당', ...starred }),
      event('c', { ...elsewhere, ...starred }),
    ];
    const cards = toCards(sources({ globalEvents: events }));
    expect(cards.map(({ id, within }) => [id, within])).toEqual([
      ['event:a', undefined],
      ['event:b', undefined],
      ['event:c', undefined],
    ]);
  });
});

describe("toCards of the User's Quests without a Party", () => {
  it('a Quest held alone → worded and drawn as a Quest, with the way there', () => {
    const [card] = toCards(sources({ quests: [quest('q1', { title: '혼자 공부' })] }));
    expect(card).toMatchObject({
      id: 'party:q1',
      kind: 'shared-quest',
      mark: { type: 'place', place: 'quest' },
      marker: { name: '퀘스트 · 혼자 공부' },
      subLabel: '비공개 파티',
      lines: [
        { icon: 'clock', text: '오늘 17:40' },
        { icon: 'pin', text: '301동 앞' },
        { icon: 'users', text: '1/4명' },
      ],
      primary: { label: '길찾기', action: 'route' },
      position: HALL,
    });
  });

  it('a Closed Quest held with a Friend → a 비공개 파티 with the Friend, and the line about 활성화', () => {
    const [card] = toCards(sources({ quests: [quest('q1', { holders: [ME, MIN_JUN] })] }));
    expect(card).toMatchObject({ kind: 'shared-quest', mark: { place: 'party' }, subLabel: '비공개 파티 · 김민준과' });
    expect(card?.lines.at(-1)).toEqual({ icon: 'info', text: '활성화에 참여하면 서로 위치가 공유돼요' });
  });

  it('an Open Quest no Party names → 공개 파티 with its Holders', () => {
    const [card] = toCards(sources({ quests: [quest('q1', { joinPolicy: 'open', holders: [ME, MIN_JUN] })] }));
    expect(card).toMatchObject({ kind: 'shared-quest', subLabel: '공개 파티 · 2명' });
  });

  const [step] = quest('q2').subQuests;
  const words = step === undefined ? [] : [{ ...step, place: { ...GATE, latitude: null, longitude: null } }];

  // A class with a place stands on the map since P06-177 (`class-marks.unit`).
  it('a Quest whose place is words alone → no card', () => {
    expect(toCards(sources({ quests: [quest('q2', { subQuests: words })] }))).toEqual([]);
  });
});

// A 파티's size is its Holders over the Quest's capacity, as the room shows it, not the Party's members over the
// Party's own capacity (P06 ticket 30).
const YU_NA = { id: 'f3', name: '최유나', department: '디자인학부' };

describe("toCards of the User's Quests with a Party", () => {
  it("an Open Quest whose Party others run → the 파티's Holders over its capacity, the Party's start, and joining in the room", () => {
    const party: Party = {
      id: 'p1',
      title: 'AI 커리어 설명회 같이 가요',
      memberCount: 2,
      capacity: 4,
      joinPolicy: 'open',
      quest: { id: 'q1', title: '저녁', globalEvent: null },
      holdsQuest: true,
      friends: [],
    };
    const quests = [quest('q1', { joinPolicy: 'open', holders: [ME, MIN_JUN, YU_NA], capacity: 6 })];
    const [card] = toCards(sources({ quests, parties: [party] }));
    expect(card).toMatchObject({
      kind: 'party',
      // P06-209: a live 파티's mark carries no count; its card says the size.
      marker: { name: '파티 · AI 커리어 설명회 같이 가요', short: 'AI 커리어', count: 0 },
      subLabel: '파티 · 3/6명',
      lines: [
        { icon: 'clock', text: '오늘 17:40' },
        { icon: 'pin', text: '301동 앞' },
        { icon: 'users', text: '김민준, 최유나 · 3/6명' },
      ],
      primary: { label: '파티 열기', action: 'room', questId: 'q1' },
    });
  });

  it('a Party that meets on another day says its day: 10/8(목)', () => {
    const mine = myParty('q1', [{ ...ME, leader: true, visible: true }]);
    const later = quest('q1', { joinPolicy: 'open' });
    const subQuests = later.subQuests.map((step) => ({ ...step, startsAt: '2026-10-08T08:40:00.000Z' }));
    const [card] = toCards(sources({ quests: [{ ...later, subQuests }], myParty: mine }));
    expect(card?.lines[0]).toEqual({ icon: 'clock', text: '10/8(목) 17:40' });
  });

  it('an Open Quest whose Party the User is in → the 파티’s size, not the Party’s, and 파티 열기', () => {
    const mine = myParty('q1', [{ ...ME, leader: true, visible: true }]);
    const open = quest('q1', { joinPolicy: 'open', holders: [ME, MIN_JUN], capacity: 6 });
    const [card] = toCards(sources({ quests: [open], myParty: mine }));
    expect(card).toMatchObject({ subLabel: '파티 · 2/6명', primary: { label: '파티 열기', action: 'room' } });
  });
});
