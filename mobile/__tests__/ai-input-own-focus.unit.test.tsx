/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen } from '@testing-library/react-native';
import { AiInput } from '@/screens/main/ai-input';

// P06 ticket 85, PR 836's review: the map's open card folds into the chat's context when the AI input itself takes the
// focus, and when the keyboard comes up while the focus stayed in it (Android's back button puts the keyboard down and
// keeps the focus, so the next tap tells no focus). The keyboard of any other field, a form's or a search's, folds
// nothing. Partitions: the keyboard up with the focus elsewhere; the field's own focus; the keyboard down and up again
// with the focus kept; the focus gone to another field. Expected value: how many times the input asks to fold.

const noop = (): void => undefined;
const KEYBOARD = 300;

async function inputWith(onFocus: () => string | null): Promise<(lift: number) => Promise<void>> {
  await render(<AiInput lift={0} onFocus={onFocus} onHeight={noop} onSend={noop} />);
  return async (lift) => {
    await screen.rerender(<AiInput lift={lift} onFocus={onFocus} onHeight={noop} onSend={noop} />);
  };
}

describe("The map's AI input asking to fold the open card", () => {
  it('does not ask for the keyboard of another field', async () => {
    const onFocus = jest.fn<string | null, []>(() => null);
    const keyboard = await inputWith(onFocus);

    await keyboard(KEYBOARD);

    expect(onFocus).not.toHaveBeenCalled();
  });

  it('asks when it takes the focus', async () => {
    const onFocus = jest.fn<string | null, []>(() => null);
    await inputWith(onFocus);

    await fireEvent(screen.getByLabelText('AI에게 메시지'), 'focus');

    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('asks again when the keyboard comes up with the focus kept in it', async () => {
    const onFocus = jest.fn<string | null, []>(() => null);
    const keyboard = await inputWith(onFocus);
    await fireEvent(screen.getByLabelText('AI에게 메시지'), 'focus');
    await keyboard(KEYBOARD);
    await keyboard(0);
    onFocus.mockClear();

    await keyboard(KEYBOARD);

    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('does not ask once the focus went to another field', async () => {
    const onFocus = jest.fn<string | null, []>(() => null);
    const keyboard = await inputWith(onFocus);
    await fireEvent(screen.getByLabelText('AI에게 메시지'), 'focus');
    await fireEvent(screen.getByLabelText('AI에게 메시지'), 'blur');
    onFocus.mockClear();

    await keyboard(KEYBOARD);

    expect(onFocus).not.toHaveBeenCalled();
  });
});
