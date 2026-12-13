/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { View } from 'react-native';
import type { TutorialAction } from '@/api/tutorial-types';
import { ButtonRow } from '@/design-system';
import { openSite } from './web-links';

// The one filled button of a step's row: 퀘스트에 넣기 (P06 ticket 94).
export interface PrimaryAction {
  words: string;
  disabled: boolean;
  onPress: () => void;
}

interface ActionsProps {
  // The step's other button, beside 퀘스트에 넣기: a site's or the AI's. 길찾기 is not one: it stands at the end of
  // the place line (P06 ticket 146).
  action: TutorialAction | null;
  onAsk: (words: string) => void;
  primary: PrimaryAction;
}

// The row's height, the shared button row's on a card, over which the sheet keeps its side margin (`guide-frame.tsx`).
export const ACTION_HEIGHT = 40;

// The step's buttons over the sheet's bottom: the shared button row (the card button rules of 2026-12-01, P06 ticket
// 146), 퀘스트에 넣기 its one main button in navy on the right, the step's other button outlined on the left.
export function Actions({ action, onAsk, primary }: ActionsProps): ReactElement {
  const site = action?.kind === 'link';
  const other =
    action === null || action.kind === 'route'
      ? null
      : {
          label: action.words,
          accessibilityLabel: site ? `${action.words} (외부 사이트)` : action.words,
          icon: site ? ('globe' as const) : ('spark' as const),
          onPress: (): void => {
            if (action.kind === 'link') {
              openSite(action.url);
            } else {
              onAsk(action.ask);
            }
          },
        };
  return (
    <View testID="guide-actions">
      <ButtonRow
        main={{ label: primary.words, onPress: primary.onPress, disabled: primary.disabled }}
        other={other}
        size="card"
      />
    </View>
  );
}
