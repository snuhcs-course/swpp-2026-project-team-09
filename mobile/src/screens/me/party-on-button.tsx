/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, useState } from 'react';
import { myPartyQuery, questsQuery } from '@/api/queries';
import { myUserId } from '@/auth/sign-in';
import { Button, type RowAction } from '@/design-system';
import { heldAlone } from '@/features/quests/adapter';
import { otherPartyOf } from '@/features/quests/room-adapter';
import { type Ask, ConfirmSheet } from '../room/confirm-sheet';
import { usePartyEntry } from '../room/use-party-entry';

// `파티 켜기` on the time to leave: opens the Quest's Party as the room's `파티 활성화` does (`usePartyEntry`): at once,
// after the room's question when the User must leave another Party for it, or after '전체 위치 공유를 켤까요?' while the
// Master Switch is off. None while the User is in the Quest's Party, while that is not known, or for a Quest taken
// alone, whose Party would show it to Friends. `sheets` are its questions, drawn wherever the action is.
export function usePartyOn(questId: string, label: string): { action: RowAction | null; sheets: ReactElement } {
  const myParty = useQuery(myPartyQuery).data;
  const quest = useQuery(questsQuery).data?.find(({ id }) => id === questId);
  const [ask, setAsk] = useState<Ask | null>(null);
  const entry = usePartyEntry(setAsk);
  const shown = !(myParty === undefined || quest === undefined || heldAlone(quest) || myParty?.quest?.id === questId);
  const action =
    !shown || quest === undefined || myParty === undefined
      ? null
      : {
          label,
          onPress: (): void => {
            entry.open(quest, otherPartyOf(myParty, false, myUserId()), false);
          },
        };
  const sheets = (
    <>
      {entry.explanation}
      <ConfirmSheet
        ask={ask}
        label="확인"
        onClose={() => {
          setAsk(null);
        }}
      />
    </>
  );
  return { action, sheets };
}

// 파티 켜기 on a notice, an outlined button as wide as its words.
export function PartyOnButton({ questId }: { questId: string }): ReactElement | null {
  const { action, sheets } = usePartyOn(questId, '파티 켜기');
  if (action === null) {
    return null;
  }
  return (
    <>
      <Button onPress={action.onPress} variant="secondary">
        {action.label}
      </Button>
      {sheets}
    </>
  );
}
