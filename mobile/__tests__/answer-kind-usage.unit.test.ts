/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { answerKind, replyShape } from '@/features/assistant/answer-kind';
import { pushKind } from '@/push/push-kind';

// The usage data's words for a reply and a tapped push (P08 ticket 18): read from their shape alone.

type Shaped = Parameters<typeof answerKind>[0];

const NOTHING: Shaped = { cards: [], proposal: null };

// A reply of only the fields `answerKind` reads.
function shaped(fields: Record<string, unknown>): Shaped {
  return { ...NOTHING, ...fields };
}

function withAnswer(kind: string, plans = 1): Shaped {
  return shaped({ answer: { input: { kind }, plans: Array.from({ length: plans }, () => ({})) } });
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
    expect(replyShape(withAnswer('meal'))).toEqual({ answer_kind: 'plan', has_action: true, steps: 0 });
    expect(replyShape(withAnswer('meal', 0))).toEqual({ answer_kind: 'plan', has_action: false, steps: 0 });
    expect(replyShape(NOTHING)).toEqual({
      answer_kind: 'text',
      has_action: false,
      steps: 0,
    });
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
