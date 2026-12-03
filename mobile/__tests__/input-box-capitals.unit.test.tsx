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

// A cell of the even font, as the field lays it out here, and the words' padding.
const CELL = 10;
const PAD = 16;

async function focused(takes?: (text: string) => boolean): Promise<void> {
  await render(<InputBox accessibilityLabel="ID" capitals onChangeText={ignore} takes={takes} value="" />);
  await fireEvent(screen.getByLabelText('ID'), 'focus');
  await fireEvent(screen.getByTestId('input-cell'), 'layout', { nativeEvent: { layout: { width: CELL * 10 } } });
}

async function select(start: number, end = start): Promise<void> {
  await fireEvent(screen.getByLabelText('ID'), 'selectionChange', { nativeEvent: { selection: { start, end } } });
}

// P06-205: on the owner's phone the phone's own caret ran a cell ahead of the drawn capitals for a frame on every key,
// and out and back on every key the field refused. The caret is drawn with the letters now.
describe("a field drawn in capitals' caret", () => {
  it("hides the phone's own caret", async () => {
    await focused();

    expect(screen.getByLabelText('ID')).toHaveProp('caretHidden', true);
  });

  it('stands after the letters after each of several quick keys', async () => {
    await focused();

    await fireEvent.changeText(screen.getByLabelText('ID'), 'y');
    expect(screen.getByTestId('input-caret')).toHaveStyle({ left: PAD + CELL });
    await fireEvent.changeText(screen.getByLabelText('ID'), 'yj');
    expect(screen.getByTestId('input-caret')).toHaveStyle({ left: PAD + 2 * CELL });
    await fireEvent.changeText(screen.getByLabelText('ID'), 'yj7');
    expect(screen.getByTestId('input-caret')).toHaveStyle({ left: PAD + 3 * CELL });
  });

  it('moves with neither the letters nor its place on a refused key', async () => {
    await focused((text) => !text.includes('ㅁ'));
    await fireEvent.changeText(screen.getByLabelText('ID'), 'yj');
    await select(2);

    await fireEvent.changeText(screen.getByLabelText('ID'), 'yjㅁ');
    await select(3);

    expect(within(screen.getByTestId('input-capitals')).getByText('YJ')).toBeVisible();
    expect(screen.getByTestId('input-caret')).toHaveStyle({ left: PAD + 2 * CELL });
  });

  it('stands at the selection after an edit in the middle', async () => {
    await focused();
    await fireEvent.changeText(screen.getByLabelText('ID'), 'yj7a');
    await select(2);

    await fireEvent.changeText(screen.getByLabelText('ID'), 'yjk7a');

    expect(screen.getByTestId('input-caret')).toHaveStyle({ left: PAD + 3 * CELL });
    await select(3);
    expect(screen.getByTestId('input-caret')).toHaveStyle({ left: PAD + 3 * CELL });
  });
});
