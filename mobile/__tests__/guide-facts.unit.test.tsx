/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import type { TutorialChip } from '@/api/tutorial-types';
import { Chips, factRows } from '@/screens/main/tutorial/guide-facts';

// #842's review: a place's facts were cells of one line, so a phone number or a shuttle's times ended in "…" with no
// other place on the card to read them (P06 ticket 91).

const RIGHTS: TutorialChip[] = [
  { icon: 'phone', words: '성희롱·성폭력 02-880-2424' },
  { icon: 'phone', words: '인권침해 02-880-2422' },
  { icon: 'clock', words: '평일 10–17 · 전화 예약' },
];
const SHUTTLE: TutorialChip[] = [
  { icon: 'pin', words: '중앙도서관 앞' },
  { icon: 'clock', words: '21:10 · 21:40 · 22:10 · 22:40 · 23:10' },
];
const SHORT: TutorialChip[] = [
  { icon: 'pin', words: '63동' },
  { icon: 'clock', words: '24시간' },
  { icon: 'spark', words: 'AI' },
];

function words(rows: TutorialChip[][]): string[][] {
  return rows.map((row) => row.map((chip) => chip.words));
}

describe("a place's facts", () => {
  it('give a long fact a row of its own, and keep short ones in a row of equal cells', () => {
    expect(words(factRows(RIGHTS).rows)).toEqual([[RIGHTS[0]?.words], [RIGHTS[1]?.words], [RIGHTS[2]?.words]]);
    expect(words(factRows(SHUTTLE).rows)).toEqual([['중앙도서관 앞'], ['21:10 · 21:40 · 22:10 · 22:40 · 23:10']]);
    expect(factRows(SHORT)).toEqual({ columns: 3, rows: [SHORT] });
  });

  it('wrap their words rather than cut them', async () => {
    await render(<Chips chips={[...RIGHTS, ...SHUTTLE]} />);

    for (const { words: fact } of [...RIGHTS, ...SHUTTLE]) {
      expect(screen.getByText(fact)).not.toHaveProp('numberOfLines');
    }
  });
});
