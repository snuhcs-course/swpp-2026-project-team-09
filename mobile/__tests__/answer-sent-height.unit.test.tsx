/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { renderHook } from '@testing-library/react-native';
import { useTopOnHold } from '@/screens/main/answer/held-height';

// The user's phone (2026-11-30): right after a question is sent, the answer's sheet stood for a moment at the height of
// the answer before, then dropped to the reply's. The content's height belongs to what it shows: while a reply is on its
// way, the content is as tall as the waiting line, and it goes back to its top, where the new question stands.

describe('the answer sheet’s content while a reply is on its way', () => {
  it('keeps no height of the answer before, and goes back to its top', async () => {
    const scrollTo = jest.fn<void, [{ y: number; animated: boolean }]>();
    const scroll = { current: { scrollTo } };
    const { rerender } = await renderHook(
      ({ hold }: { hold: boolean }) => {
        useTopOnHold(hold, scroll);
      },
      { initialProps: { hold: false } },
    );

    await rerender({ hold: true });

    expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: false });
  });
});
