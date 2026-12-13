/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { answerFacts, answerKind, answerTopics, replyShape } from '@/features/assistant/answer-kind';
import { pushKind } from '@/push/push-kind';

// The usage data's words for a reply and a tapped push (P08 ticket 18): read from their shape alone.

type Shaped = Parameters<typeof answerKind>[0];

const NOTHING: Shaped = { cards: [], proposal: null };

// A reply of only the fields `answerKind` reads.
function shaped(fields: Record<string, unknown>): Shaped {
  return { ...NOTHING, ...fields };
}

function withAnswer(kind: string, plans = 1): Shaped {
  return shaped({ answer: { input: { kind }, plans: Array.from({ length: plans }, () => ({})), noPlan: null } });
}

describe('answerKind', () => {
  it.each<[string, Shaped, string]>([
    ['a reply of words alone', NOTHING, 'text'],
    ['a refusal', shaped({ refusal: { reason: 'x' } }), 'text'],
    ['a meal', withAnswer('meal'), 'plan'],
    ['a meeting', withAnswer('meet'), 'plan'],
    ['an events answer', withAnswer('events'), 'event'],
    ['a 파티 answer', withAnswer('quests'), 'party'],
    ['a new 파티', withAnswer('new-quest'), 'party'],
    ['a study answer', withAnswer('study'), 'study'],
    ['a Proposal', shaped({ proposal: {} }), 'party'],
    ['a Lookup', shaped({ lookup: { actions: [] } }), 'lookup'],
    ['a library card', shaped({ cards: [{ kind: 'library' }] }), 'library'],
    ['the 새내기 가이드', { ...NOTHING, guide: { questKey: null } }, 'fresh_guide'],
    [
      "several requests, by the first one's",
      shaped({ ...withAnswer('meal'), steps: [{ kind: 'seat' }, { kind: 'meal' }] }),
      'library',
    ],
  ])('names %s', (_what, reply, kind) => {
    expect(answerKind(reply)).toBe(kind);
  });

  it('tells whether the bubble has a button, and how many steps it has', () => {
    expect(replyShape(withAnswer('meal'))).toMatchObject({ answer_kind: 'plan', has_action: true, steps: 0 });
    expect(replyShape(withAnswer('meal', 0))).toMatchObject({ answer_kind: 'plan', has_action: false, steps: 0 });
    expect(replyShape(NOTHING)).toMatchObject({ answer_kind: 'text', has_action: false, steps: 0 });
  });
});

// What an answer was about and what it held (P08 ticket 21), from its shape alone.
describe('answerTopics', () => {
  const seat = { kind: 'library', library: { action: 'book', space: { unit: 'seat' } } };
  const room = { kind: 'library', library: { action: 'seats', space: { unit: 'room' } } };
  const mine = { kind: 'library', library: { action: 'bookings', space: null } };

  it.each<[string, Shaped, string[]]>([
    ['words alone', NOTHING, ['other']],
    ['a meal', withAnswer('meal'), ['meal']],
    ['a meeting', withAnswer('meet'), ['meet']],
    ['a study spot', withAnswer('study'), ['study']],
    ['events', withAnswer('events'), ['event']],
    ['파티 found', withAnswer('quests'), ['party_find']],
    ['a 파티 proposed', withAnswer('new-quest'), ['party_new']],
    ['a Proposal', shaped({ proposal: {} }), ['party_new']],
    ['a way looked up', shaped({ lookup: { kind: 'way', actions: [] } }), ['lookup_way']],
    ['a menu looked up', shaped({ lookup: { kind: 'menu', actions: [] } }), ['lookup_menu']],
    ['a seat', shaped({ cards: [seat] }), ['library_seat']],
    ['a room', shaped({ cards: [room] }), ['library_room']],
    ['내 예약', shaped({ cards: [mine] }), ['library_bookings']],
    ['the 새내기 가이드', { ...NOTHING, guide: { questKey: null } }, ['guide']],
    ['a refusal', shaped({ refusal: { kind: 'off-campus' } }), ['refusal']],
    [
      'several requests, each once and in order',
      shaped({ ...withAnswer('meal'), steps: [{ kind: 'seat' }, { kind: 'meal' }, { kind: 'seat' }] }),
      ['library_seat', 'meal'],
    ],
  ])('names %s', (_what, reply, topics) => {
    expect(answerTopics(reply)).toEqual({ topic: topics[0], topics });
  });
});

// A meal's answer for two, with three Plans.
const answer = (fields: Record<string, unknown>): Shaped =>
  shaped({ answer: { input: { kind: 'meal', people: [{}, {}] }, plans: [{}, {}, {}], noPlan: null, ...fields } });

describe('answerFacts', () => {
  it('counts the Plans and the people, the asker among them', () => {
    expect(answerFacts(answer({}))).toEqual({ plans_offered: 3, people: 2, with_friends: true });
    expect(answerFacts(answer({ input: { kind: 'meal', people: [{}] } }))).toEqual({
      plans_offered: 3,
      people: 1,
      with_friends: false,
    });
  });

  it('tells why an answer has no Plan, in a fixed word', () => {
    expect(answerFacts(answer({ plans: [], noPlan: { reason: 'no-shared-time' } }))).toEqual({
      plans_offered: 0,
      people: 2,
      with_friends: true,
      no_plan: 'no_shared_time',
    });
  });

  it("tells a refusal's kind, and nothing of an answer with neither", () => {
    expect(answerFacts(shaped({ refusal: { kind: 'vague', message: '오늘 점심 뭐 먹지' } }))).toEqual({
      refusal_kind: 'vague',
    });
    expect(answerFacts(NOTHING)).toEqual({});
  });

  it('holds no word of the answer', () => {
    const reply = answer({ input: { kind: 'meal', people: [{ name: '김철수' }], note: '학생회관' } });

    expect(JSON.stringify(replyShape(reply))).not.toMatch(/김철수|학생회관/u);
  });
});

describe('pushKind', () => {
  it.each<[unknown, string]>([
    ['invitation', 'invitation'],
    ['join-asked', 'join_request'],
    ['holder-note', 'holder_note'],
    ['party-activated', 'party_news'],
    ['friends-made', 'other'],
    [undefined, 'other'],
    [42, 'other'],
  ])('maps %p to %s', (kind, word) => {
    expect(pushKind(kind)).toBe(word);
  });
});
