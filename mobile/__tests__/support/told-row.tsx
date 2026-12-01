/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useCallback, useRef, useState } from 'react';
import { ButtonRow } from '@/design-system';
import type { ActTold, TellAct } from '@/screens/main/library/act-stage';

// Where a card tells the actions that stand in the answer's row over the input (P05 ticket 116), for a test that
// draws the card alone: the last one told, null once it tells none.
export function toldRow(): { act: TellAct; told: () => ActTold | null } {
  let last: ActTold | null = null;
  const act: TellAct = (_teller, _bubbleId, told) => {
    last = told;
  };
  return { act, told: () => last };
}

// A card drawn with the row it tells, as the answer frame draws it over the input.
export function WithToldRow({ card }: { card: (act: TellAct) => ReactElement }): ReactElement {
  const told = useRef<ActTold | null>(null);
  const [seen, setSeen] = useState('');
  const act = useCallback<TellAct>((_teller, _bubbleId, next) => {
    told.current = next;
    const key = next === null ? '' : JSON.stringify([next.words, next.disabled, next.busy, next.secondary?.words]);
    setSeen((last) => (last === key ? last : key));
  }, []);
  const now = seen === '' ? null : told.current;
  return (
    <>
      {card(act)}
      {now === null ? null : (
        <ButtonRow
          main={{
            label: now.words,
            disabled: now.disabled,
            busy: now.busy,
            onPress: () => {
              told.current?.onPress();
            },
          }}
          size="bar"
        />
      )}
    </>
  );
}
