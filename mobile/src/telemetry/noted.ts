/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import {
  type Entry,
  type EventPartyPress,
  type EventsFilter,
  type MapThing,
  type NoticeWord,
  type PostViewer,
  type TodayPress,
  uuidOrNull,
} from './events';
import { entryHere } from './flows';
import { released, track } from './usage';

// What the tabs send that is no request (P08 ticket 21): a press or an opening, told in a fixed word, never which
// Friend, which 파티, which event or where. Each sends nothing while the privacy policy does not name it (its `POLICY`
// gate), and nothing PostHog throws reaches the screen.

function safely(send: () => void): void {
  try {
    send();
  } catch {
    // The screen goes on whatever PostHog does.
  }
}

// --- The 행사 tab ---

// A Global Event's ☆ pressed, to on or off.
export function noteEventStarred(on: boolean): void {
  if (released('tabs')) {
    safely(() => {
      track('event_starred', { on });
    });
  }
}

// A filter of the 행사 tab chosen, or its ☆ (별표한 행사만 보기) turned on or off.
export function noteEventsFilter(filter: EventsFilter): void {
  if (released('tabs')) {
    safely(() => {
      track('events_filter_chosen', { filter });
    });
  }
}

// An event's party button pressed: 파티 찾기, 파티 만들기, or the User's own 파티 of it. The press that opens the
// User's own 파티 says the User holds one for the event, which the privacy policy does not name: it sends nothing
// while `partyStanding` does not release it, so that no event tells it from a press that was not made.
export function noteEventParty(what: EventPartyPress): void {
  if (released('tabs') && (what !== 'own' || released('partyStanding'))) {
    safely(() => {
      track('event_party_pressed', { what });
    });
  }
}

// --- The 파티 board ---

// How a 모집글 reads to its viewer (`PostRole` of `features/party/posts.ts`), in the usage data's words.
export function postViewer(
  role: { kind: 'leader' | 'holder' | 'open' } | { kind: 'approval'; requestId: string | null },
): PostViewer {
  if (role.kind === 'leader') {
    return 'leader';
  }
  if (role.kind === 'holder') {
    return 'member';
  }
  return role.kind === 'approval' && role.requestId !== null ? 'asked' : 'none';
}

// A 모집글 shown with its content, once per opening: a join after it is a `party_join_*` of the same session. What
// its viewer is to the 파티 is left out while `partyStanding` does not release it: the privacy policy names a 모집글
// opened, and not how the User stands to its 파티.
export function notePostViewed(how: 'sheet' | 'screen', viewer: PostViewer, entry: Entry = entryHere()): void {
  if (released('tabs')) {
    safely(() => {
      track('party_post_viewed', { how, entry, ...(released('partyStanding') ? { viewer } : {}) });
    });
  }
}

// The 파티 form opened: for a new 파티, for one of a Global Event, or to change one.
export function notePartyForm(mode: 'new' | 'edit' | 'event', entry: Entry = entryHere()): void {
  if (released('tabs')) {
    safely(() => {
      track('party_form_opened', { mode, entry });
    });
  }
}

// --- 알림, the 오늘 tab and the map ---

// A row of 알림 by its kind (`NoticeKind` of `features/notifications/adapter.ts`), in the words of a tapped push.
export function noticeWord(kind: string): NoticeWord {
  if (kind === 'invitation') {
    return 'invitation';
  }
  if (kind === 'friend-request') {
    return 'friend_request';
  }
  if (kind === 'join-asked' || kind === 'join-requests') {
    return 'join_request';
  }
  if (kind === 'holder-note') {
    return 'holder_note';
  }
  return kind === 'party' || kind.startsWith('party-') ? 'party_news' : 'other';
}

// A row of 알림 pressed, on the 오늘 tab or in the list: the envelope's `screen` says which.
export function noteNoticePressed(kind: string): void {
  if (released('tabs')) {
    safely(() => {
      track('notice_pressed', { kind: noticeWord(kind) });
    });
  }
}

export function noteTodayPressed(what: TodayPress): void {
  if (released('tabs')) {
    safely(() => {
      track('today_pressed', { what });
    });
  }
}

const MAP_THINGS: Readonly<Record<string, MapThing>> = {
  'global-event': 'global_event',
  'place-group': 'place_group',
  party: 'party',
  'shared-quest': 'shared_quest',
  friend: 'friend',
  'party-member': 'party_member',
  dining: 'dining',
  'shuttle-stop': 'shuttle_stop',
  'shuttle-vehicle': 'shuttle_vehicle',
  study: 'study',
  invitation: 'invitation',
  'made-quest': 'made_quest',
  class: 'class',
  me: 'me',
  building: 'building',
};

// A thing pressed on the map, by its card's kind (`CardView['kind']`), `me` or `building`. A kind this list does not
// know sends nothing.
export function noteMapPressed(kind: string): void {
  const what = MAP_THINGS[kind];
  if (released('tabs') && what !== undefined) {
    safely(() => {
      track('map_marker_pressed', { what });
    });
  }
}

// --- A tapped push ---

// The random id the main server put in a push's data, as `push_opened` echoes it: nothing while the policy does not
// name it, and nothing for a value that is not a UUID.
export function pushIdOf(value: unknown): { push_id?: string } {
  const id = released('pushSent') ? uuidOrNull(value) : null;
  return id === null ? {} : { push_id: id };
}

// --- Performance ---

// The main screen's map became ready, `ms` after the screen's first draw. Once per start of the app.
let mapReadySent = false;

export function noteMapReady(ms: number): void {
  if (!released('performance') || mapReadySent || !Number.isFinite(ms)) {
    return;
  }
  mapReadySent = true;
  safely(() => {
    track('map_ready_measured', { ms: Math.max(0, Math.round(ms)) });
  });
}
