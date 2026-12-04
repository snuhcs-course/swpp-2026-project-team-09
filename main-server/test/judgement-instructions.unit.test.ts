/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INSTRUCTIONS } from '../src/global-events/judgement-model.js';

// The Judgement's instructions agree with themselves: every case the place rule leaves null, an event only online or
// one whose place is not settled, is still an event, as set C's gold counts it.

describe('The Judgement instructions', () => {
  it('keep an online-only or not-yet-placed event an event, with place null', () => {
    const placeRule = INSTRUCTIONS.split('\n').find((line) => line.startsWith('- place:')) ?? '';
    expect(placeRule).toMatch(/not settled/u);
    expect(placeRule).toMatch(/only online/u);
    expect(INSTRUCTIONS).toMatch(/An event held only online, or whose place is not settled yet, is still one/u);
  });

  it('count a programme whose participants are picked from applicants as no event, and first come as open', () => {
    expect(INSTRUCTIONS).toMatch(
      /A programme whose participants are picked from those who apply is only for those chosen/u,
    );
    expect(INSTRUCTIONS).toMatch(/says how applicants are picked/u);
    expect(INSTRUCTIONS).toMatch(/only says the link or the details go to those who signed up/u);
    expect(INSTRUCTIONS).toMatch(/priority when too many apply/u);
    expect(INSTRUCTIONS).toMatch(
      /First come \(선착순\), a capacity, priority when too many apply, or a draw still leaves it open/u,
    );
  });
});
