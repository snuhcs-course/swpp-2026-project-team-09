/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useLocalSearchParams } from 'expo-router';
import { notePartyForm, useOpened } from '@/telemetry';
import type { ReactElement } from 'react';
import { PartyFormScreen } from '@/screens/party/form/party-form-screen';

// 파티 만들기, above the tabs: `/party-form`, `/party-form?eventId=<id>` with a Global Event chosen,
// `/party-form?friendId=<id>` as 비공개 with a Friend invited, `/party-form?questId=<id>` for its edit mode, and
// `/party-form?fromProposal=1` filled with the chat's Proposal, which `holdProposal` holds, and `/party-form?alone=1`
// from the Quest list, which starts as a Quest taken alone and goes back to the list (P06 ticket 190).
export default function PartyFormRoute(): ReactElement {
  const { questId, eventId, friendId, fromProposal, alone } = useLocalSearchParams<{
    questId?: string;
    eventId?: string;
    friendId?: string;
    fromProposal?: string;
    alone?: string;
  }>();
  // The form opened, once (P08 ticket 21): to change a 파티, for a Global Event's, or for a new one.
  useOpened(true, () => {
    const made = eventId === undefined ? 'new' : 'event';
    notePartyForm(questId === undefined ? made : 'edit');
  });
  return (
    <PartyFormScreen
      alone={alone === '1'}
      eventId={eventId ?? null}
      friendId={friendId ?? null}
      fromProposal={fromProposal === '1'}
      questId={questId ?? null}
    />
  );
}
