/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { requestsShown } from '@/features/friends/requests-shown';

// How many received requests the friend panel lists (P06 ticket 191): up to three all, more than three two and the rest
// behind "N개 더 보기".

const request = (id: number): { id: string } => ({ id: `r${String(id)}` });
const many = (count: number): { id: string }[] => Array.from({ length: count }, (_, index) => request(index + 1));

describe('the received requests the friend panel lists', () => {
  it.each([0, 1, 2, 3])('lists all of %i, with nothing more', (count) => {
    expect(requestsShown(many(count))).toEqual({ rows: many(count), more: 0 });
  });

  it.each([
    [4, 2],
    [7, 5],
  ])('lists two of %i and counts the other %i', (count, more) => {
    expect(requestsShown(many(count))).toEqual({ rows: many(2), more });
  });
});
