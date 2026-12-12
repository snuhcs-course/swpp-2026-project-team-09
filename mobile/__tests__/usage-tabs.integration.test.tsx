/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerEvents, card, CAREER, MAJOR } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { type FakeClient, fakePostHog } from './support/posthog';
import { answerParty, cardName, RUN } from './support/party';
import { askMainServer, PHONE_NOW } from './support/server';
import { outsideRegistry, recorded, sentOf } from './support/usage-actions';
import { openWithUsage } from './support/usage-app';
import { FAVORITE_LABEL } from '@/screens/events/favorite-toggle';
import { CONSENT_VERSION } from '@/consent/kept-consent';
import { POLICY } from '@/telemetry';
import { POLICY_VERSION, policyNamedFrom } from './support/policy-gates';

// The tabs' presses in the usage data (P08 ticket 21), on the 행사 tab and 찾기 over the fake main server with the
// PostHog stand-in: a filter chosen, the header's ☆ turned, an event's ☆ pressed, 파티 찾기 pressed, and a 모집글
// opened. Sent only once the privacy policy names them (`POLICY.tabs`), and never for a User who chose no. Only fixed
// words: no event's title and no 파티's.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));
jest.mock('@/auth/google', () => ({
  googleAvailable: jest.fn<boolean, []>(),
  askGoogle: jest.fn(),
  forgetGoogle: jest.fn(),
}));
jest.mock('expo-secure-store', () => jest.requireActual<typeof SecureStoreFake>('./support/secure-store'));
jest.mock('socket.io-client', () => jest.requireActual<typeof FakeSocketModule>('./support/fake-socket'));

const TABS = new Set([
  'events_filter_chosen',
  'event_starred',
  'event_party_pressed',
  'party_post_viewed',
  'party_form_opened',
  'today_pressed',
  'notice_pressed',
  'map_marker_pressed',
]);

let server: FakeServer;

beforeEach(async () => {
  // The User agrees on the consent screen to the app's own version of the documents: the gates release their values
  // from that version here, whether it is 2 or 3 (P08 ticket 22).
  policyNamedFrom(CONSENT_VERSION);
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  policyNamedFrom(POLICY_VERSION);
  for (const client of fakePostHog().clients) {
    expect(outsideRegistry(recorded(client))).toEqual([]);
  }
  POLICY.tabs = false;
  POLICY.partyStanding = false;
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openWithUsage>>['user'];

// The 행사 tab used: 이번 주 chosen, the header's ☆ turned on and off, CAREER's ☆ pressed, and its 파티 찾기.
async function useEvents(user: User): Promise<void> {
  await user.press(screen.getByRole('button', { name: '이번 주' }));
  await user.press(screen.getByRole('button', { name: '별표한 행사만 보기' }));
  await user.press(screen.getByRole('button', { name: '별표한 행사만 보기' }));
  await user.press(card(CAREER).getByRole('button', { name: FAVORITE_LABEL }));
  await pass(500);
}

// The events of the tabs a client recorded, by name.
function tabEvents(client: FakeClient | null): string[] {
  return client === null ? [] : client.events().filter((event) => TABS.has(event));
}

function openEventsTab(usage = true): Promise<{ user: User; client: FakeClient | null }> {
  answerEvents(server, { events: [CAREER, MAJOR] });
  server.on(`PUT /global-events/${CAREER.id}/favorite`, { status: 204 });
  return openWithUsage(server, '/events', usage);
}

it('sends nothing of the tabs for a User who chose no, with the gate on', async () => {
  POLICY.tabs = true;
  const { user, client } = await openEventsTab(false);

  await useEvents(user);

  expect(client === null ? [] : recorded(client)).toEqual([]);
});

it('sends nothing of the tabs while the policy does not name them', async () => {
  const { user, client } = await openEventsTab();

  await useEvents(user);

  expect(POLICY.tabs).toBe(false);
  expect(tabEvents(client)).toEqual([]);
});

it("sends the 행사 tab's filter, its ☆ and an event's ☆ in fixed words once the policy names them", async () => {
  POLICY.tabs = true;
  const { user, client } = await openEventsTab();

  await useEvents(user);

  expect(sentOf(client, 'events_filter_chosen')).toEqual([
    { filter: 'week' },
    { filter: 'starred_on' },
    { filter: 'starred_off' },
  ]);
  expect(sentOf(client, 'event_starred')).toEqual([{ on: true }]);
  expect(JSON.stringify(client === null ? [] : recorded(client))).not.toContain(CAREER.title);
});

it("sends a 모집글 opened from 찾기 with the viewer's part in it, and never its title", async () => {
  POLICY.tabs = true;
  POLICY.partyStanding = true;
  answerParty(server);
  const { user, client } = await openWithUsage(server, '/party');

  await user.press(screen.getByLabelText(cardName(RUN.title)));
  await pass(500);

  expect(within(screen.getByLabelText('파티 모집글')).getByRole('button', { name: '참여하기' })).toBeVisible();
  // This render tells the layer no change of screen (`RouteBreadcrumb`), so the tab it began on is not known here:
  // entries.unit.test.ts and feature-gates.unit.test.ts hold the entry.
  expect(sentOf(client, 'party_post_viewed')).toEqual([{ how: 'sheet', entry: 'unknown', viewer: 'none' }]);
  expect(JSON.stringify(client === null ? [] : recorded(client))).not.toContain(RUN.title);
});
