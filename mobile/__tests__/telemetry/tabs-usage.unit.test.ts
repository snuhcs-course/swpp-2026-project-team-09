/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import {
  forgetUser,
  noteEventParty,
  noteEventsFilter,
  noteEventStarred,
  noteMapPressed,
  noteNoticePressed,
  notePartyForm,
  notePostViewed,
  noteTodayPressed,
  POLICY,
} from '@/telemetry';
import { tabSeen } from '@/telemetry/flows';
import type { FakeClient } from '../support/posthog';
import { outsideRegistry, recorded, sentOf, startUsage } from '../support/usage-actions';

// The tabs' presses in the usage data (P08 ticket 21), once the privacy policy names them (`POLICY.tabs`): each in a
// fixed word, with the tab it was sent from where it has one. What the gate holds back is in
// feature-gates.unit.test.ts.

const TAB_EVENTS = [
  'event_starred',
  'events_filter_chosen',
  'event_party_pressed',
  'party_post_viewed',
  'party_form_opened',
  'notice_pressed',
  'today_pressed',
  'map_marker_pressed',
];

let client: FakeClient;

beforeEach(() => {
  client = startUsage();
  POLICY.tabs = true;
});

afterEach(() => {
  expect(outsideRegistry(recorded(client))).toEqual([]);
  POLICY.tabs = false;
  POLICY.partyStanding = false;
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
});

describe('the tabs gate turned on', () => {
  it("sends each tab's press in its fixed word", () => {
    tabSeen('/events');
    noteEventStarred(false);
    noteEventsFilter('starred_on');
    noteEventParty('make');
    notePostViewed('screen', 'asked');
    notePartyForm('event');
    noteNoticePressed('party-activated');
    noteTodayPressed('booking');
    noteMapPressed('shuttle-stop');
    noteMapPressed('a kind the list does not know');

    expect(TAB_EVENTS.map((event) => [event, sentOf(client, event)])).toEqual([
      ['event_starred', [{ on: false }]],
      ['events_filter_chosen', [{ filter: 'starred_on' }]],
      ['event_party_pressed', [{ what: 'make' }]],
      ['party_post_viewed', [{ how: 'screen', entry: 'events' }]],
      ['party_form_opened', [{ mode: 'event', entry: 'events' }]],
      ['notice_pressed', [{ kind: 'party_news' }]],
      ['today_pressed', [{ what: 'booking' }]],
      ['map_marker_pressed', [{ what: 'shuttle_stop' }]],
    ]);
    expect(client.events()).toEqual(TAB_EVENTS);
  });

  // Pull request 1049's review: the privacy policy names a 모집글 opened and 같이 갈 사람 찾기 pressed, and not how
  // the User stands to a 파티.
  it("sends nothing for the User's own 파티 of an event opened, and no viewer of a 모집글", () => {
    tabSeen('/events');
    noteEventParty('own');
    notePostViewed('sheet', 'leader');

    expect(sentOf(client, 'event_party_pressed')).toEqual([]);
    expect(sentOf(client, 'party_post_viewed')).toEqual([{ how: 'sheet', entry: 'events' }]);
  });

  it("with partyStanding on too → the User's own 파티 opened, and the viewer of a 모집글", () => {
    POLICY.partyStanding = true;
    tabSeen('/events');
    noteEventParty('own');
    notePostViewed('sheet', 'leader');

    expect(sentOf(client, 'event_party_pressed')).toEqual([{ what: 'own' }]);
    expect(sentOf(client, 'party_post_viewed')).toEqual([{ how: 'sheet', entry: 'events', viewer: 'leader' }]);
  });
});

describe('partyStanding on without the tabs gate', () => {
  it('sends nothing', () => {
    POLICY.tabs = false;
    POLICY.partyStanding = true;
    noteEventParty('own');
    notePostViewed('sheet', 'leader');

    expect(recorded(client)).toEqual([]);
  });
});
