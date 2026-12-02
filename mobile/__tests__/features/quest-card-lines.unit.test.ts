/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Party, Person } from '@/api/types';
import { toCards } from '@/features/map/adapter';
import { invitationCards } from '@/features/map/invitation-cards';
import { CAMPUS_BOUNDS, centreOf } from '@/map';
import { lookName } from '@/map/marker-looks';
import { RECEIVED } from '../support/invitation-cards';
import { GATE, HALL, ME, MIN_JUN, myParty, quest, SEO_YEON, sources } from '../support/map-sources';

// The user's decisions of 2026-11-29 (A04 ticket 22, "파티 화면 결정 정리", 3 가 and 4 가): a press on a 파티's or a
// Quest's mark on the everyday map opens the shared card with the Quest's name, when (the next step's day and time, or
// 시간 미정), where (or nothing) and who (the others' names, up to three, then the count of its capacity), for the User's
// own and for another's; its buttons stay. A received invitation is marked on the map too, at its next step's place,
// as a 파티's mark with a red dot, and opens the invitation. Partitions: a 파티 others run, the User's own with a Friend,
// a step without a time or a place, more than three others, a Quest taken alone; an invitation with and without a place.

const YU_NA: Person = { id: 'f3', name: '최유나', department: '디자인학부' };
const TAE_O: Person = { id: 'f4', name: '윤태오', department: '물리학과' };
const HA_EUN: Person = { id: 'f5', name: '정하은', department: '수학과' };

describe("the card of a 파티's or a Quest's mark", () => {
  it('says when, where and who of a 파티 others run, and 퀘스트 보기, which opens its room', () => {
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
    const plain = quest('q1', { joinPolicy: 'open', holders: [ME, MIN_JUN, YU_NA], capacity: 6 });
    // A04 ticket 24: the step's end after its start, "오늘 17:40–18:40"; with no end, the start alone (the cases below).
    const subQuests = plain.subQuests.map((step) => ({ ...step, endsAt: '2026-10-06T18:40:00+09:00' }));
    const [card] = toCards(sources({ quests: [{ ...plain, subQuests }], parties: [party] }));

    expect(card).toMatchObject({
      title: 'AI 커리어 설명회 같이 가요',
      lines: [
        { icon: 'clock', text: '오늘 17:40–18:40' },
        { icon: 'pin', text: '301동 앞' },
        { icon: 'users', text: '김민준, 최유나 · 3/6명' },
      ],
      primary: { label: '퀘스트 보기', action: 'room', questId: 'q1' },
    });
  });

  it("says when, where and who of the User's own 비공개 파티 with a Friend", () => {
    const [card] = toCards(sources({ quests: [quest('q1', { holders: [ME, MIN_JUN] })] }));

    expect(card?.lines.slice(0, 3)).toEqual([
      { icon: 'clock', text: '오늘 17:40' },
      { icon: 'pin', text: '301동 앞' },
      { icon: 'users', text: '김민준 · 2/4명' },
    ]);
  });

  it('says 시간 미정 for a step without a time, and nothing of a place it has not', () => {
    const plain = quest('q1', { holders: [ME, MIN_JUN] });
    const subQuests = plain.subQuests.map((step) => ({ ...step, startsAt: null, place: { ...GATE, label: '' } }));
    const [card] = toCards(sources({ quests: [{ ...plain, subQuests }] }));

    expect(card?.lines.slice(0, 2)).toEqual([
      { icon: 'clock', text: '시간 미정' },
      { icon: 'users', text: '김민준 · 2/4명' },
    ]);
  });
});

describe("the card's line of who", () => {
  it('names three others and counts the rest', () => {
    const holders = [ME, MIN_JUN, SEO_YEON, YU_NA, TAE_O, HA_EUN];
    const [card] = toCards(sources({ quests: [quest('q1', { holders, capacity: 8 })] }));

    expect(card?.lines).toContainEqual({ icon: 'users', text: '김민준, 이서연, 최유나 외 2명 · 6/8명' });
  });

  it('has no line of who for a Quest taken alone', () => {
    const [card] = toCards(sources({ quests: [quest('q1', { takenAlone: true, capacity: 1 })] }));

    expect(card?.lines.map(({ icon }) => icon)).toEqual(['clock', 'pin']);
  });

  it("keeps 퀘스트 보기 on the User's own open 파티", () => {
    const mine = myParty('q1', [{ ...ME, leader: true, visible: true }]);
    const open = quest('q1', { joinPolicy: 'open', holders: [ME, MIN_JUN], capacity: 6 });
    const [card] = toCards(sources({ quests: [open], myParty: mine }));

    expect(card).toMatchObject({ primary: { label: '퀘스트 보기', action: 'room' } });
    expect(card?.lines).toContainEqual({ icon: 'users', text: '김민준 · 2/6명' });
  });
});

describe('a received invitation on the everyday map', () => {
  it("stands at its next step's place, as a 파티's mark that asks for an answer", () => {
    const nextSubQuest = { id: 's1', title: '저녁', startsAt: '2026-10-06T17:40:00+09:00', endsAt: null, place: GATE };
    const [card] = invitationCards([{ ...RECEIVED, nextSubQuest }]);

    expect(card).toMatchObject({ position: HALL, mark: { type: 'place', place: 'party', asks: true } });
  });

  it('is not marked when its next step has no place', () => {
    const [card] = invitationCards([RECEIVED]);

    expect(card).toMatchObject({ position: centreOf(CAMPUS_BOUNDS), mark: { type: 'place', place: 'party' } });
    expect(card?.mark).not.toHaveProperty('asks');
  });

  it('draws the red “!” in a picture of its own', () => {
    expect(lookName({ kind: 'party', form: 'pin', asks: true })).not.toBe(lookName({ kind: 'party', form: 'pin' }));
  });
});
