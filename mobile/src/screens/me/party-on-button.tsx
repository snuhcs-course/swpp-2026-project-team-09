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
import { type StyleProp, View, type ViewStyle } from 'react-native';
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
// alone, whose Party would show it to Friends.
interface PartyOnButtonProps {
  questId: string;
  // Left out, "파티 켜기"; the party scene says "파티 활성화", as the room does.
  label?: string;
  // In the party scene: the button fills a place of this style, which is left out with it, and is the main one.
  place?: StyleProp<ViewStyle>;
}

// The Party's opening as an action of a row (the party scene's, P05 ticket 116), and the sheets it asks with, which the
// screen draws; no action while there is none to take.
export function usePartyOn(questId: string): { action: RowAction | null; sheets: ReactElement } {
  const myParty = useQuery(myPartyQuery).data;
  const quest = useQuery(questsQuery).data?.find(({ id }) => id === questId);
  const [ask, setAsk] = useState<Ask | null>(null);
  const entry = usePartyEntry(setAsk);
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
  if (myParty === undefined || quest === undefined || heldAlone(quest) || myParty?.quest?.id === questId) {
    return { action: null, sheets };
  }
  const otherParty = otherPartyOf(myParty, false, myUserId());
  return {
    action: {
      label: '파티 켜기',
      onPress: () => {
        entry.open(quest, otherParty, false);
      },
    },
    sheets,
  };
}

export function PartyOnButton({ questId, label = '파티 켜기', place }: PartyOnButtonProps): ReactElement | null {
  const { action, sheets } = usePartyOn(questId);
  if (action === null) {
    return null;
  }
  const button = (
    <Button full={place !== undefined} onPress={action.onPress} variant={place === undefined ? 'secondary' : 'primary'}>
      {label}
    </Button>
  );
  return (
    <>
      {place === undefined ? button : <View style={place}>{button}</View>}
      {sheets}
    </>
  );
}
