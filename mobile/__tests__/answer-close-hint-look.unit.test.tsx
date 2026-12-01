/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import { makeMutable } from 'react-native-reanimated';
import { color, radius } from '@/design-system';
import { seeThrough } from '@/design-system/see-through';
import { CLOSE_HINT, PastHint } from '@/screens/main/answer/raise-handle';

// "놓으면 지도 화면으로 돌아가요" is drawn with the app's one line of a notice, as every hint is, not a solid pill of its own
// (P06 ticket 175).
describe("the answer's close hint", () => {
  it('is the notice line: ink at 62%, fully rounded, one line', async () => {
    await render(<PastHint barRoom={0} cardHeight={300} drop={makeMutable(0)} past={makeMutable(1)} />);

    const line = screen.getByTestId('answer-close-line', { includeHiddenElements: true });
    expect(line).toHaveStyle({ backgroundColor: seeThrough(color.ink, 0.62), borderRadius: radius.full });
    expect(screen.getByText(CLOSE_HINT, { includeHiddenElements: true }).props.numberOfLines).toBe(1);
  });
});
