/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, userEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { color } from '@/design-system/tokens';
import { type GridToggle, ToggleGrid } from '@/design-system/toggle-grid';

// Partitions: a cell on and one off, and a busy cell.

function toggle(name: string, on = false, busy = false): GridToggle {
  return { key: name, name, on, busy };
}

describe('ToggleGrid', () => {
  it('says which cells are on, with a check on each, and toggles by key', async () => {
    const onToggle = jest.fn<void, [string]>();
    await render(<ToggleGrid onToggle={onToggle} toggles={[toggle('AI·코딩', true), toggle('운동')]} />);

    await userEvent.press(screen.getByRole('button', { name: '운동' }));

    expect(onToggle).toHaveBeenCalledWith('운동');
    expect(screen.getByRole('button', { name: 'AI·코딩' })).toBeSelected();
    expect(screen.getByRole('button', { name: '운동' })).not.toBeSelected();
    expect(screen.getAllByTestId('toggle-grid-check', { includeHiddenElements: true })).toHaveLength(1);
    expect(StyleSheet.flatten(screen.getByRole('button', { name: 'AI·코딩' }).props.style)).toMatchObject({
      height: 40,
      backgroundColor: color.blue100,
      borderColor: color.snuBlue,
    });
  });

  it('takes no press on a busy cell', async () => {
    const onToggle = jest.fn<void, [string]>();
    await render(<ToggleGrid onToggle={onToggle} toggles={[toggle('게임', false, true)]} />);

    await userEvent.press(screen.getByRole('button', { name: '게임' }));

    expect(onToggle).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '게임' })).toBeDisabled();
  });
});
