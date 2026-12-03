/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { InputBox } from '@/design-system/input-box';

// P06-205: typing fast on the emulator, the caret ran far right and back. The field took the even font only once its
// owner's value arrived, a commit or more behind the keys, so the caret moved with the font; and the capitals drawn
// over it followed that late value, so they stood short of the caret.
function ignore(): void {
  // The owner's value is set by each test.
}

const EVEN = Platform.select({ ios: 'Menlo', default: 'monospace' });

describe('a field drawn in capitals', () => {
  it('keeps one font and hidden words from the start, empty or not', async () => {
    await render(<InputBox accessibilityLabel="ID" capitals onChangeText={ignore} value="" />);

    expect(screen.getByLabelText('ID')).toHaveStyle({ fontFamily: EVEN, color: 'rgba(255, 255, 255, 0)' });
  });

  it('draws the capitals of each key at once, before its owner gives the words back', async () => {
    await render(<InputBox accessibilityLabel="ID" capitals onChangeText={ignore} value="" />);

    await fireEvent.changeText(screen.getByLabelText('ID'), 'yj7a');

    expect(within(screen.getByTestId('input-capitals')).getByText('YJ7A')).toBeVisible();
  });

  it('does not step back as the owner gives the earlier keys back late', async () => {
    await render(<InputBox accessibilityLabel="ID" capitals onChangeText={ignore} value="" />);
    await fireEvent.changeText(screen.getByLabelText('ID'), 'y');
    await fireEvent.changeText(screen.getByLabelText('ID'), 'yj');

    await screen.rerender(<InputBox accessibilityLabel="ID" capitals onChangeText={ignore} value="y" />);

    expect(within(screen.getByTestId('input-capitals')).getByText('YJ')).toBeVisible();
  });

  // The owner found the placeholder spread out in the even font, which the field keeps from the start.
  it("draws its placeholder in the app's own font over the field, whose own is hidden", async () => {
    await render(
      <InputBox accessibilityLabel="ID" capitals onChangeText={ignore} placeholder="친구 ID 8자리" value="" />,
    );

    expect(screen.getByText('친구 ID 8자리')).not.toHaveStyle({ fontFamily: EVEN });
    expect(screen.getByLabelText('ID')).toHaveProp('placeholderTextColor', 'rgba(255, 255, 255, 0)');
  });
});
