/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { createHash } from 'node:crypto';
import { MERGED } from '../eval/collection/c-lab-prompts.ts';

// The lab's "before" prompt is the product's prompt as merged before the fixes, character for character: its hash is
// the one the held-out reads recorded.

describe("The lab's prompt before the fixes", () => {
  it('has the merged prompt hash 240535135647', () => {
    expect(createHash('sha256').update(MERGED).digest('hex').slice(0, 12)).toBe('240535135647');
  });
});
