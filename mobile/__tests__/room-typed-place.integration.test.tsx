/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type { SubQuest } from '@/api/types';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerRoom, openRoom, PICNIC } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// The place of a Sub Quest in the room's 일정, to read since P06 ticket 198: a point picked on the map opens a small
// map, words alone and a Place of the list take no press. Against the fake main server.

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

function step(index: number): SubQuest {
  const found = PICNIC.subQuests[index];
  if (found === undefined) {
    throw new Error(`No Sub Quest ${String(index)}`);
  }
  return found;
}

const MEET = step(0);
const PICNIC_STEP = step(1);
const STEPS = `/quests/${PICNIC.id}/sub-quests`;
const ENGINEERING = { id: 'p301', number: '301', name: '제1공학관', latitude: 37.45016, longitude: 126.95259 };
const ENGINEERING2 = { id: 'p302', number: '302', name: '제2공학관', latitude: 37.44887, longitude: 126.95265 };

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerRoom(server);
  server.on('GET /places', { status: 200, body: [ENGINEERING, ENGINEERING2] });
  server.on(`POST ${STEPS}`, { status: 201, body: MEET });
  server.on(`PUT ${STEPS}/${MEET.id}`, { status: 200, body: MEET });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('the place of a Sub Quest in 일정', () => {
  const station = { placeId: null, label: '서울대입구역', latitude: null, longitude: null };
  const typed = { ...PICNIC, subQuests: [{ ...MEET, place: station }, PICNIC_STEP] };

  it('opens a small map with its pin when it was picked on the map', async () => {
    answerRoom(server, PICNIC);
    const user = await openRoom(PICNIC);
    // Only the picked point shows the ›: 자하연 is a Place of the list.
    expect(
      within(screen.getByLabelText('일정')).getAllByTestId('place-chevron', { includeHiddenElements: true }),
    ).toHaveLength(1);

    await user.press(within(screen.getByLabelText('일정')).getByRole('button', { name: '301동 앞' }));
    await pass(500);

    expect(within(screen.getByLabelText('장소')).getByLabelText('장소 · 301동 앞')).toBeVisible();
  });

  it('takes no press for words typed alone, nor for a Place of the list', async () => {
    answerRoom(server, typed);
    await openRoom(typed);

    const plan = within(screen.getByLabelText('일정'));
    expect(plan.getByText(/ · 서울대입구역$/u)).toBeVisible();
    expect(plan.queryByRole('button', { name: '서울대입구역' })).toBeNull();
    expect(plan.getByText(/ · 자하연$/u)).toBeVisible();
    expect(plan.queryByRole('button', { name: '자하연' })).toBeNull();
    expect(plan.queryByTestId('place-chevron', { includeHiddenElements: true })).toBeNull();
  });
});
