/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { FRAME_SEARCH_RULES } from '../src/assistant/chat/chat-searches.js';
import { recruitingRules } from '../src/assistant/recruiting/recruiting-tools.js';

// "갈 파티가 있어?" named no activity, no day and no event; the model searched today alone and the answer showed one 파티
// of the three the 찾기 tab lists. It is a 파티 with no condition, which one rule covers: the search goes with no window
// and no words, and the few that meet soonest, of any day, are planned.

describe('The rule for 파티 with no condition', () => {
  it('names "갈 파티 있어?" as one, and never narrows it to today', () => {
    expect(FRAME_SEARCH_RULES).toContain('"갈 파티 있어?"');
    expect(FRAME_SEARCH_RULES).toContain('no window and no words');
    expect(FRAME_SEARCH_RULES).toContain('Never narrow it to today');
    expect(FRAME_SEARCH_RULES).toContain("tomorrow's included");
  });

  it('keeps the few that meet soonest and the line that invites narrowing', () => {
    expect(FRAME_SEARCH_RULES).toContain('(at most 3)');
    expect(FRAME_SEARCH_RULES).toContain('좁혀 드릴게요');
  });

  it('is the only rule for it: the recruiting rules give no other count', () => {
    for (const rules of [recruitingRules(true), recruitingRules(false)]) {
      expect(rules).not.toContain('갈 파티 있어?');
      expect(rules).not.toContain('every candidate');
    }
  });
});
