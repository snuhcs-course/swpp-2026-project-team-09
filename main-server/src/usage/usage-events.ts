/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { JoinPolicy } from '../generated/prisma/client.js';

// The main server's usage events (README.md: Usage data), each with the only properties it may carry: a count, a
// yes/no, whole minutes, or a word of a closed list. Never an id, a name, a title, a Place or any text. The service
// adds `source: 'server'` to every one; nothing else is sent.
export interface UsageEvents {
  // The Assistant answered POST /assistant/messages with 200.
  assistant_reply_completed: Record<string, never>;
  // A 파티 was stored: the form's Quest, a Global Event's new Quest, or a Plan's Quest that is not taken alone.
  // `invited_count`: the Friends the same request invited.
  party_creation_completed: { visibility: PartyVisibility; invited_count: number; global_event: boolean };
  // The User was stored as a Holder; for an accepted join request, the User who asked. The counts are of the other
  // Holders, read after the commit: those who were and were not the joiner's Friends.
  party_join_completed: {
    how: JoinHow;
    friends_in_party: number;
    strangers_in_party: number;
    leader_was_friend: boolean;
  };
  // A join request was stored, for the User who asked (P08 ticket 18). The app's first stage of a join has the same
  // name: every insight on it filters on `source`.
  party_join_requested: { leader_was_friend: boolean };
  // The Leader answered a join request, for the Leader, with whole minutes from the request to the answer.
  party_join_answered: { answer: 'approved' | 'declined'; minutes: number };
  // A 파티 closed, once, for one of its Holders who chose usage data: its time ended or it was deleted. The three
  // `joined_*` counts are left out when a Holder's way in is not known (added by an older pod during the rollout).
  party_closed: {
    members: number;
    pairs_not_friends: number;
    visibility: PartyVisibility;
    joined_directly?: number;
    joined_by_request?: number;
    joined_by_invitation?: number;
    ended: 'time_over' | 'deleted';
  };
  // A friendship was stored; sent once for each of the two Users. `same_party`: the two held one Quest.
  friendship_creation_completed: { how: FriendshipHow; same_party: boolean };
  // The User changed Location Sharing to another value: the Master Switch, a Friend's level, or the Party's switch.
  location_sharing_changed:
    | { what: 'master' | 'party'; on: boolean }
    | { what: 'friend'; on: boolean; level: 'timetable' | 'building' | 'exact' };
  // A Party (활성 파티) was opened, for its opener: the Holders of its Quest, the opener among them (0 for a Party
  // without a Quest), and whether any two of them are not Friends.
  party_activated: { holders: number; strangers: boolean };
  // A User entered a Party after its opener, by any way in: whether they are not Friends with at least one other
  // member.
  party_entered: { stranger_to_members: boolean };
  // A Holder saved a 한마디 (a cleared one sends nothing): the Quest's visibility and whether any other Holder is not
  // the writer's Friend. Never the note.
  holder_note_saved: { visibility: PartyVisibility; strangers_in_party: boolean };
}

export type JoinHow = 'joined_directly' | 'invitation_accepted' | 'request_accepted';

export type FriendshipHow = 'request_accepted' | 'invite_link_accepted' | 'requests_crossed';

export type UsageEvent = keyof UsageEvents;

// A property's value as PostHog is handed it.
export type UsageValue = string | number | boolean;

// `public` for an Open or Approval Quest, `private` for a Closed one.
export type PartyVisibility = 'public' | 'private';

export function visibilityOf(joinPolicy: JoinPolicy): PartyVisibility {
  return joinPolicy === JoinPolicy.closed ? 'private' : 'public';
}
