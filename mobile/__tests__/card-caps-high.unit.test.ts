/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { space } from '@/design-system';
import { MAIN_FOOTER } from '@/screens/main/answer/card-caps';
import { OPEN_EDGE } from '@/screens/main/answer/frame-card-parts';
import { AI_INPUT } from '@/screens/main/layout';

// #986's review (P06-187): AnswerFrame keeps OPEN_EDGE (16) over the footer (`barRoom = inputTop + OPEN_EDGE`), and the
// caps counted 12 there, so low lost its second line of words and the band over the main button doubled.
describe("the caps' footer", () => {
  it('counts the same room over the main button as the frame keeps, OPEN_EDGE', () => {
    expect(MAIN_FOOTER).toBe(AI_INPUT.bottom + AI_INPUT.height + space[2] + 50 + OPEN_EDGE);
  });
});
