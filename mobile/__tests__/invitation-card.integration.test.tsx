/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, within } from '@testing-library/react-native';
import { INVITATION_CARD } from '@/api/mock/data/invitation-card';
import { color } from '@/design-system';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { mapLines, mapThings } from './support/answer-map';
import { screen } from './support/app';
import { holdBackButton } from './support/back';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { answerInvitation, CARD_ROUTE, invitationCard, openInvitation, PARTY_STEP_MARKS } from './support/invitation';
import { AI_INPUT, FRIEND_PILL, layStage } from './support/lists';
import { givePhone, ME, OFF_CAMPUS, ON_CAMPUS, openMain, placeOf } from './support/main';
import { pressMarker } from './support/made-quest';
import { DINNER } from './support/markers';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, LIBRARY_POSITION, PHONE_NOW } from './support/server';

// The Avatar of the fake main server's Friend 김민준, and the stored card's last step on the map.
const FRIEND = '김민준';
const LAST_STEP = '12:33 학생회관식당에서 식사';

// The stored card's first step as its row reads it.
const FIRST_ROW = '1유상, 민수: 301동 앞에서 만나기 · 12:18–12:33 · 제1공학관';

// The stored card with no step at a Place: nothing to draw or fit.
const NO_PLACES = {
  ...INVITATION_CARD,
  steps: INVITATION_CARD.steps.map(({ id, title, startsAt, endsAt }) => ({ id, title, startsAt, endsAt, place: null })),
};

// A received invitation opened by its address on the main screen (P02 ticket 06), against the fake main server: the
// list of received invitations holds the stored card's invitation, and GET /quest-invitations/:id answers with the
// stored card of 민수, whose two steps are at 제1공학관 and 학생회관. The card is the 파티's scene (the 파티 decisions of
// 2026-11-29): its steps on the map, numbered, and no way of 민수's own.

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

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerInvitation(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// Partitions: the card's words, the map's marks and lines, and what gives way.
describe('the address of a received invitation', () => {
  it('opens with whose, when and where, the steps, who comes, and the buttons under them', async () => {
    await openMain();

    await openInvitation();

    expect(invitationCard().getByText('유상의 파티 초대')).toBeVisible();
    expect(invitationCard().getByTestId('invitation-title')).toHaveTextContent('학생회관식당에서 식사', {
      exact: true,
    });
    expect(invitationCard().getByTestId('party-step-1')).toHaveTextContent(FIRST_ROW, { exact: true });
    expect(within(invitationCard().getByTestId('invitation-together')).getByText('1 / 4명')).toBeVisible();
    expect(invitationCard().queryByText('12:15에 수업이 끝나면 바로 나서면 돼요.')).toBeNull();
    expect(
      within(invitationCard().getByTestId('invitation-footer')).getByRole('button', { name: '수락' }),
    ).toBeEnabled();
    expect(invitationCard().getByRole('button', { name: '수락' })).toBeEnabled();
    expect(invitationCard().getByRole('button', { name: '거절' })).toBeEnabled();
  });

  it("draws the 파티's steps in place of the everyday map's markers, with no way and no position of mine", async () => {
    await openMain();
    expect(mapThings()).toContain(DINNER);

    await openInvitation();

    expect(mapThings()).toEqual(PARTY_STEP_MARKS);
    expect(mapThings()).not.toContain(DINNER);
    expect(mapThings()).not.toContain('내 위치');
    expect(mapLines()).toEqual([]);
  });

  it('hides the lists, the AI input, and the tab bar', async () => {
    await openMain();

    await openInvitation();

    expect(screen.queryByRole('button', { name: FRIEND_PILL })).toBeNull();
    expect(screen.queryByLabelText(AI_INPUT)).toBeNull();
    expect(screen.queryByRole('tab', { name: '지도' })).toBeNull();
    expect(screen.queryByTestId('map-card')).toBeNull();
  });
});

// The user's phone on 2026-11-30 ("시트 형식도 아니네?", the buttons cut by the screen's edge). Partitions: the sheet's
// head, and its footer.
// The sheet's column, which tells the sheet its height.
const PARTS = 'invitation-frame-parts';

describe("the sheet of an invitation's scene", () => {
  it('is the answer frame’s stepped sheet, with its grip and its head saying whose invitation it is', async () => {
    await openMain();
    await layStage(390, 760);

    await openInvitation();
    // A short column, as the invitation's is on a phone: the sheet takes no more than it.
    await fireEvent(invitationCard().getByTestId(PARTS), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 200 } },
    });

    const handle = invitationCard().getByTestId('answer-card-handle');
    expect(handle).toHaveAccessibilityValue({ text: '작게' });
    // One height: the short column takes no more, so there is no step up into blank room.
    expect(handle.props.accessibilityActions).toEqual([{ name: 'close', label: '답 닫기' }]);
    expect(within(invitationCard().getByTestId('answer-card-header')).getByText('유상의 파티 초대')).toBeVisible();
    expect(
      within(invitationCard().getByTestId('answer-card-header')).getByRole('button', { name: '초대 닫기' }),
    ).toBeEnabled();
  });

  // The owner's phone on 2026-11-30: the room between the sheet's content and the buttons is the sheet's side margin,
  // 16, as under them (P06 ticket XXX).
  it('stands 거절 · 수락 in a footer above the screen’s bottom, the side margin over it', async () => {
    await openMain();
    await layStage(390, 760);
    await openInvitation();
    await fireEvent(invitationCard().getByTestId('invitation-footer'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 358, height: 52 } },
    });

    // 16 over the navigation's inset, which the tests' safe area gives as 0.
    expect(invitationCard().getByTestId('invitation-footer')).toHaveStyle({ bottom: 16 });
    expect(within(invitationCard().getByTestId('invitation-card')).queryByRole('button', { name: '수락' })).toBeNull();
    const floor = invitationCard().getByTestId('invitation-frame').children[0];
    expect(typeof floor === 'object' ? floor : null).toHaveStyle({ paddingBottom: 16 + 52 + 16 });
    expect(invitationCard().getByTestId('invitation-frame-fade')).toHaveStyle({ bottom: 16 + 52 + 16 });
  });
});

// Partitions: a press on a step's numbered mark.
describe("the marks of an invitation's scene", () => {
  it('brings out the row of the step whose numbered mark is pressed', async () => {
    const user = await openMain();
    await openInvitation();
    expect(invitationCard().getByTestId('party-step-2')).not.toHaveStyle({ backgroundColor: color.blue50 });

    await pressMarker(user, '12:33 학생회관식당에서 식사');

    expect(invitationCard().getByTestId('party-step-2')).toHaveStyle({ backgroundColor: color.blue50 });
    expect(invitationCard().getByTestId('party-step-1')).not.toHaveStyle({ backgroundColor: color.blue50 });
  });
});

// Partitions: a 파티 with steps at a time, and one with none.
describe("the time bar of an invitation's scene", () => {
  it("puts the 파티's time on a read-only bar on top, my own lane with no handle to move", async () => {
    await openMain();

    await openInvitation();

    expect(screen.getByTestId('time-bar')).toBeVisible();
    expect(screen.getByTestId('time-band-lane-me')).toBeOnTheScreen();
    expect(screen.queryByTestId('time-band-handle-start')).toBeNull();
  });

  it('puts no bar on top when no step has a time', async () => {
    // Changed for the boundary: no step at a time.
    const untimed = INVITATION_CARD.steps.map(({ id, title, place }) => ({
      id,
      title,
      place,
      startsAt: null,
      endsAt: null,
    }));
    answerInvitation(server, { status: 200, body: { ...INVITATION_CARD, steps: untimed } });
    await openMain();

    await openInvitation();

    expect(invitationCard().getByTestId('party-step-1')).toHaveTextContent(
      '1유상, 민수: 301동 앞에서 만나기 · 시간 미정 · 제1공학관',
      { exact: true },
    );
    expect(screen.queryByTestId('time-bar')).toBeNull();
  });
});

// Partitions: the everyday map, the invitation's card, and the everyday map after ✕. The fake main server gives the
// position of the Friend 김민준.
describe('the Avatars of others under an invitation', () => {
  it("draws a Friend's Avatar on the everyday map, none under the invitation, and again after ✕", async () => {
    // Changed for the boundary: 김민준 stands halfway between 301동 and 63동, out of the reach of the way's marks, by
    // which an Avatar gives way under any drawing.
    server.on('GET /positions', {
      status: 200,
      body: [{ ...LIBRARY_POSITION, latitude: 37.4547, longitude: 126.9516 }],
    });
    const user = await openMain();
    expect(mapThings()).toContain(FRIEND);

    await openInvitation();
    expect(mapThings()).not.toContain(FRIEND);
    await user.press(invitationCard().getByRole('button', { name: '초대 닫기' }));

    expect(mapThings()).toContain(FRIEND);
  });
});

// Partitions: the phone on campus, and off campus.
describe("the phone's position in the read", () => {
  it('goes with the read while the User is on campus', async () => {
    await openMain();

    await openInvitation();

    expect(server.received(CARD_ROUTE).map(({ query }) => query)).toEqual([
      { latitude: String(ON_CAMPUS.latitude), longitude: String(ON_CAMPUS.longitude) },
    ]);
  });

  it('does not go with it off campus', async () => {
    givePhone({ permission: 'granted', position: OFF_CAMPUS });
    await openMain();

    await openInvitation();

    expect(server.received(CARD_ROUTE).map(({ query }) => query)).toEqual([{}]);
  });
});

// Partitions: ✕, and Android's back button.
describe('closing the card', () => {
  it('✕ brings the everyday map back', async () => {
    const user = await openMain();
    await openInvitation();

    await user.press(invitationCard().getByRole('button', { name: '초대 닫기' }));

    expect(screen.queryByTestId('invitation-card')).toBeNull();
    expect(mapThings()).toContain(DINNER);
    expect(mapThings()).not.toContain(LAST_STEP);
    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
  });

  it("Android's back button closes it as ✕ does", async () => {
    const back = holdBackButton();
    await openMain();
    await openInvitation();

    await expect(back()).resolves.toBe(true);

    expect(screen.queryByTestId('invitation-card')).toBeNull();
    expect(mapThings()).toContain(DINNER);
  });
});

// Partitions: the phone off campus, whose card the server gives with no way; and no step at a Place.
describe('a 파티 with nothing of my own way', () => {
  it('draws the steps off campus as on campus, and says nothing of a way', async () => {
    givePhone({ permission: 'granted', position: OFF_CAMPUS });
    await openMain();

    await openInvitation();

    expect(invitationCard().queryByText('캠퍼스 밖이라 길은 그리지 못해요.')).toBeNull();
    expect(mapThings()).toEqual(PARTY_STEP_MARKS);
  });

  it("leaves the everyday map, but for others' Avatars, when no step is at a Place, and says 장소 미정", async () => {
    // Changed for the boundary: no step at a Place.
    answerInvitation(server, { status: 200, body: NO_PLACES });
    await openMain();

    await openInvitation();

    expect(invitationCard().getByTestId('party-step-1')).toHaveTextContent(
      '1유상, 민수: 301동 앞에서 만나기 · 12:18–12:33 · 장소 미정',
      { exact: true },
    );
    expect(mapThings()).toContain(DINNER);
    expect(mapThings()).toContain(ME);
    expect(mapThings()).not.toContain(FRIEND);
  });
});

// Partitions: an address with no step to fit, and the same address opened again while its card is shown.
describe("the camera of an invitation's address", () => {
  it('stays where it was when there is no step to fit', async () => {
    // Changed for the boundary: no step at a Place.
    answerInvitation(server, { status: 200, body: NO_PLACES });
    await openMain();
    const before = placeOf(ME);

    await openInvitation();

    expect(placeOf(ME)).toEqual(before);
  });

  it('moves nothing when the same address is opened again', async () => {
    await openMain();
    await openInvitation();
    const before = placeOf(LAST_STEP);

    await openInvitation();

    expect(placeOf(LAST_STEP)).toEqual(before);
  });
});
