/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { recruitingRules } from '../src/assistant/recruiting/recruiting-tools.js';

// "갈 파티가 있어?" named no day and no activity; the rules said nothing of it, so the model searched today alone and the
// answer showed one 파티 of the three the 찾기 tab lists. Such a question searches every day and plans every candidate.

describe('The rule for 파티 to join with no activity and no day', () => {
  it('searches with no window and no words and plans every candidate, of any day', () => {
    for (const rules of [recruitingRules(true), recruitingRules(false)]) {
      expect(rules).toContain('갈 파티 있어?');
      expect(rules).toContain('call searchRecruitingQuests with no window and no words');
      expect(rules).toContain('every candidate');
    }
  });
});
