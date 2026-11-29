/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { TabPanes } from '@/design-system/tab-panes';

// P06 ticket 72: the panes of a card's tabs keep the tallest pane's height, so that what stands above them stays in its
// place whichever tab is chosen.

const PANES = [
  { key: 'long', content: <Text>네 줄</Text> },
  { key: 'short', content: <Text>한 줄</Text> },
];

async function lay(key: string, height: number): Promise<void> {
  await fireEvent(screen.getByTestId(`tab-pane-${key}`, { includeHiddenElements: true }), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 360, height } },
  });
}

describe('TabPanes', () => {
  it('shows the chosen pane alone, the others hidden from the screen reader and from touches', async () => {
    await render(<TabPanes panes={PANES} shown="short" testID="panes" />);

    expect(screen.getByText('한 줄')).toBeVisible();
    expect(screen.queryByText('네 줄')).toBeNull();
    expect(screen.getByTestId('tab-pane-long', { includeHiddenElements: true })).toHaveStyle({
      position: 'absolute',
      opacity: 0,
    });
  });

  it('keeps the tallest pane’s height whichever is shown', async () => {
    const view = await render(<TabPanes panes={PANES} shown="long" testID="panes" />);
    await lay('long', 300);
    await lay('short', 80);
    expect(screen.getByTestId('panes')).toHaveStyle({ minHeight: 300 });

    await view.rerender(<TabPanes panes={PANES} shown="short" testID="panes" />);
    await lay('short', 80);

    expect(screen.getByTestId('panes')).toHaveStyle({ minHeight: 300 });
  });
});
