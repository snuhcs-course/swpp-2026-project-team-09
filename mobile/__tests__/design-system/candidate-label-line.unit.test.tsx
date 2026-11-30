/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { MapAnswerLabel } from '@/design-system/map-answer-label';

// A candidate's tag with a long name (the user's phone, 2026-11-30: "② [Alpha] 배드민턴 같이 …" with "18:" showing past
// the tag's right edge): the name gives way and is cut, its time keeps its whole width inside the tag.

// Partitions: the name and the time of one tag. Expected values: the picture's words.
describe("a candidate's tag with a long name", () => {
  it('cuts the name and keeps the time whole inside the tag', async () => {
    await render(
      <MapAnswerLabel
        label={{
          side: 'right',
          tone: 'candidate',
          title: '[Alpha] 배드민턴 같이 쳐요 초보 환영',
          line: '18:00',
          number: null,
        }}
      />,
    );

    expect(StyleSheet.flatten(screen.getByText('[Alpha] 배드민턴 같이 쳐요 초보 환영').props.style)).toMatchObject({
      flexShrink: 1,
    });
    expect(StyleSheet.flatten(screen.getByText('18:00').props.style)).toMatchObject({ flexShrink: 0 });
  });
});
