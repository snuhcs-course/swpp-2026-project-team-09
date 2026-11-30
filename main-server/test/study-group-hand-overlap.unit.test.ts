/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { OVERLAP_RULE } from '../src/assistant/free-time/hand-overlap.js';
import { STUDY_GROUP_RULES } from '../src/assistant/lookup/study-group-tools.js';

// Studying together reads the asker's day through its own path; a window set on the card by hand cuts it there too, and
// its rules say the overlap as the other planners' do (P01 ticket 50). Expected value: the shared rule line.

describe('Studying together', () => {
  it('has the one rule line of an overlap', () => {
    expect(STUDY_GROUP_RULES).toContain(OVERLAP_RULE);
  });
});
