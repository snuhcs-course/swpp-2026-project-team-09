/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The one line under the time card's bar for a time set by hand into the User's own items (P01 ticket 50). Partitions:
// an overlap the main server sent; none; the band being moved. Expected values: the server's own words, see-through.

import { render, screen } from '@testing-library/react-native';
import { color } from '@/design-system';
import { OverlapLine } from '@/screens/main/answer/overlap-line';

const OVERLAP = { text: '수업에 10분 늦어요', minutes: 10, side: 'late' as const, itemId: 'c13' };

describe('OverlapLine', () => {
  it('says the main server’s words in one see-through line of the warning colour', async () => {
    await render(<OverlapLine moving={false} overlap={OVERLAP} />);

    const line = screen.getByTestId('time-card-overlap');
    expect(line).toHaveTextContent('수업에 10분 늦어요');
    expect(line).toHaveProp('numberOfLines', 1);
    expect(line).toHaveStyle({ color: color.warning, opacity: 0.85 });
  });

  it('is nothing with no overlap, and while the band is moved', async () => {
    const { rerender } = await render(<OverlapLine moving={false} overlap={undefined} />);
    expect(screen.queryByTestId('time-card-overlap')).toBeNull();

    await rerender(<OverlapLine moving overlap={OVERLAP} />);
    expect(screen.queryByTestId('time-card-overlap')).toBeNull();
  });
});
