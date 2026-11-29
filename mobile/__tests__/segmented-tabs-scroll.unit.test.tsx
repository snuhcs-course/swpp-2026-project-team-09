/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import { SegmentedTabs } from '@/design-system';

// P06-92: a place's card has a tab for each thing there; up to three share the row (`fit`), and from four on the row scrolls
// sideways with a fade at its end. Partitions: three tabs, four tabs; a tab with a kind's icon.

const NAMES = ['예술계식당', '74동 라운지', '저녁 같이', '팀플 회의'];

function tabs(count: number): { key: string; label: string }[] {
  return NAMES.slice(0, count).map((label) => ({ key: label, label }));
}

describe("a place's tabs", () => {
  it('share the row while they are three', async () => {
    await render(
      <SegmentedTabs onSelect={jest.fn<void, [string]>()} fit={3} segments={tabs(3)} selected="예술계식당" />,
    );

    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.queryByTestId('tabs-scroll')).toBeNull();
    expect(screen.queryByTestId('tabs-fade')).toBeNull();
  });

  it('scroll sideways with a fade at their end from four on', async () => {
    await render(
      <SegmentedTabs onSelect={jest.fn<void, [string]>()} fit={3} segments={tabs(4)} selected="예술계식당" />,
    );

    expect(screen.getAllByRole('tab')).toHaveLength(4);
    expect(screen.getByTestId('tabs-scroll')).toBeOnTheScreen();
    expect(screen.getByTestId('tabs-fade')).toBeOnTheScreen();
  });

  it('show the chosen one selected', async () => {
    await render(
      <SegmentedTabs onSelect={jest.fn<void, [string]>()} fit={3} segments={tabs(2)} selected="74동 라운지" />,
    );

    expect(screen.getByRole('tab', { name: '74동 라운지' })).toBeSelected();
    expect(screen.getByRole('tab', { name: '예술계식당' })).not.toBeSelected();
  });
});
