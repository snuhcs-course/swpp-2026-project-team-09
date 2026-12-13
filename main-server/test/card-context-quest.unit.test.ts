/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { CARD_CONTEXT_RULE } from '../src/assistant/card-context-rules.js';

// Demo backlog row 12 (the user's phone, 2026-12-04): a question asked from the card of a Quest the User holds came as
// a 파티's, and the rule sent the Assistant to searchRecruitingQuests, which never finds a Quest the User holds. The app
// now names such a card 퀘스트, and one made from the 새내기 가이드 가이드. Not checked with a model: this reads the
// rule only.
describe('The rule for a question asked from a card', () => {
  it("sends a 퀘스트's question to the User's own day, never to the recruiting search", () => {
    expect(CARD_CONTEXT_RULE).toContain(
      '퀘스트: a Quest the User holds, alone or as a 파티 they are in, which searchRecruitingQuests never finds: findDay for its day',
    );
  });

  it('keeps 가이드 for an item of the 새내기 가이드, a Quest made from one included', () => {
    expect(CARD_CONTEXT_RULE).toContain('가이드: getTutorial, also for a Quest made from a 새내기 가이드 item');
  });
});
