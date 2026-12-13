/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Whether the Tour's Practice is on (P09, ADR 0016), apart from its client so that modules the mock client itself
// needs can ask without importing it.

let on = false;

export function setPracticeOn(value: boolean): void {
  on = value;
}

export function practiceOn(): boolean {
  return on;
}
