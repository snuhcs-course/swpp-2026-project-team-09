/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { type TextStyle } from 'react-native';
import { Text } from './scaled-text';

// A number or one glyph in a round or a pill of a fixed height (P04 ticket 88, P06 ticket 93): the count of a tab or of
// the bottom bar, a step's number, a person's initials. The round keeps its size at any font size, so the glyph does
// too: grown with the font, its line grew taller than the round, and on a phone at 1.3 it sat about 2 points low. Its
// line is as high as the round's inside, centred both ways without Android's font padding. `width` for a round of a
// fixed width; a pill sets its own minimum width and padding in `style`.
export function RoundGlyph({
  children,
  height,
  width,
  style,
  testID,
}: {
  children: ReactNode;
  height: number;
  width?: number;
  style: TextStyle | readonly (TextStyle | false | undefined)[];
  testID?: string;
}): ReactElement {
  return (
    <Text
      allowFontScaling={false}
      numberOfLines={1}
      style={[
        style,
        {
          ...(width === undefined ? {} : { width }),
          height,
          lineHeight: height,
          textAlign: 'center',
          textAlignVertical: 'center',
          includeFontPadding: false,
        },
      ]}
      testID={testID}
    >
      {children}
    </Text>
  );
}

// A number in a round of a fixed size, `inside` the round's inside, its size less its rings.
export function RoundNumber({
  number,
  inside,
  style,
  testID,
}: {
  number: number;
  inside: number;
  style: TextStyle | readonly (TextStyle | false)[];
  testID?: string;
}): ReactElement {
  return (
    <RoundGlyph height={inside} style={style} testID={testID} width={inside}>
      {number}
    </RoundGlyph>
  );
}
