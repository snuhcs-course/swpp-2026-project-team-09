/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isListed } from '../src/quests/listed-quest.js';

// A Quest whose last step ended stays in GET /quests while its Party is on (P06 ticket 95): 19:00–20:00 with the
// Party still on at 20:30.

const quest = (...ended: boolean[]): { subQuests: { ended: boolean }[] } => ({
  subQuests: ended.map((each) => ({ ended: each })),
});

describe('A Quest in GET /quests', () => {
  it('is listed while a step has not ended, Party or not', () => {
    expect(isListed(quest(true, false), false)).toBe(true);
  });

  it('past its last end, is listed while its Party is on, and not once the Party is off', () => {
    expect(isListed(quest(true), true)).toBe(true);
    expect(isListed(quest(true), false)).toBe(false);
  });
});
