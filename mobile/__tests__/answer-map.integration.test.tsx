/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { screen, within } from '@testing-library/react-native';
import { Dimensions, StyleSheet, type ViewStyle } from 'react-native';
import type { MapScene } from '@/api/assistant-types';
import { MEAL_ANSWER_REPLY } from '@/api/mock/data/meal-answer';
import { color, space, text } from '@/design-system';
import * as answerCamera from '@/features/assistant/answer-camera';
import * as projection from '@/map/projection';
import { HEADER_HEIGHT } from '@/screens/main/answer/card-header';
import { OPEN_EDGE } from '@/screens/main/answer/frame-card-parts';
import { AI_INPUT as INPUT } from '@/screens/main/layout';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass } from './support/app';
import { askOnMap, distinct, FIRST_PLAN_MARKS, layAnswerCard, mapLines, mapThings } from './support/answer-map';
import { answerDining, ENGINEERING } from './support/dining';
import { answerEvents, BOOK_TALK, CAREER, MAJOR } from './support/events';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { LAYERS, layStage } from './support/lists';
import { givePhone, ME, ON_CAMPUS, type openMain } from './support/main';
import { press } from './support/markers';
import { startFresh } from './support/mocks';
import { askMainServer, LIBRARY_POSITION, MIN_JUN, PHONE_NOW } from './support/server';
import { answerShuttle, GATE, stopMarker, vehicleMarker } from './support/shuttle';

// The answer drawn on the map (P02 ticket 02, "The answer on the map"): the marks and the lines of the Plan on screen,
// what gives way to them, and the camera, over the stored answer to "배고파, 민수랑 같이".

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

const CLOSE = '답 닫기';
// 김민준's Avatar, as the fake server's Friend without a status.
const FRIEND = '김민준';
const EVENT = '공식 행사 · AI 커리어 설명회';
// The dinner Quest and 학생회관식당 at one Place.
const QUEST_AND_RESTAURANT = '파티 1개 · 식당 1개 · 63동 학생회관';

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  // The career talk is a Favorite Event, which the everyday map keeps.
  answerEvents(server, { events: [{ ...CAREER, favorite: true }, MAJOR, BOOK_TALK] });
  answerDining(server);
  answerShuttle(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

// Turns the 식당 and 셔틀버스 layers on, so that their markers are on the map before the User asks.
async function turnLayersOn(user: User): Promise<void> {
  await press(user, LAYERS);
  await user.press(screen.getByRole('togglebutton', { name: /^식당/u }));
  await user.press(screen.getByRole('togglebutton', { name: /^셔틀버스/u }));
  await press(user, '편의기능 레이어 닫기');
  await pass(500);
}

// The style of each stroke of a line on the plain ground.
function strokesOf(id: string): ViewStyle[] {
  return within(screen.getByTestId(`line:${id}`))
    .getAllByTestId('route-stroke')
    .map((stroke) => {
      const style: unknown = stroke.props.style;
      return StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
    });
}

type Person = MapScene['people'][number];

// The stored reply with one field changed for a boundary: the two people of its first Plan's scene.
function replyWith(change: (me: Person, minsu: Person) => Person[]): object {
  const [first, ...rest] = MEAL_ANSWER_REPLY.answer.plans;
  const [me, minsu] = first?.scene.people ?? [];
  if (first === undefined || me === undefined || minsu === undefined) {
    throw new Error('The stored answer has no Plan of two people');
  }
  const plans = [{ ...first, scene: { ...first.scene, people: change(me, minsu) } }, ...rest];
  return { ...MEAL_ANSWER_REPLY, answer: { ...MEAL_ANSWER_REPLY.answer, plans } };
}

// Partitions: the first Plan's marks, which take a press or not; its lines.
describe('the Plan on screen', () => {
  it('draws the marks of the first Plan, by the names a screen reader says', async () => {
    await askOnMap(server, MEAL_ANSWER_REPLY);

    for (const name of FIRST_PLAN_MARKS) {
      expect(screen.getByLabelText(name)).toBeOnTheScreen();
    }
  });

  it('lets the candidates, the pick, and the people take a press, and not the next Class', async () => {
    await askOnMap(server, MEAL_ANSWER_REPLY);

    expect(screen.getByRole('button', { name: '후보 3 · 학생회관식당 · 12:33' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '302동식당 · 12:15 점심' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '나 · 3분' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '민수' })).toBeOnTheScreen();
    expect(screen.getByRole('image', { name: '13:00 수업 · 24동' })).toBeOnTheScreen();
  });

  it("draws one solid line for each route: the User's navy, 5 wide, and the way to the next Class fainter", async () => {
    await askOnMap(server, MEAL_ANSWER_REPLY);

    expect(mapLines()).toEqual(['answer:route:0', 'answer:route:1']);
    expect(strokesOf('answer:route:0')).toEqual([
      expect.objectContaining({ height: 5, backgroundColor: color.snuBlue }),
    ]);
    expect(strokesOf('answer:route:1')).toEqual([
      expect.objectContaining({ height: 3, backgroundColor: color.borderStrong }),
    ]);
  });
});

// Partitions: before the answer, while the Plan is drawn, and after ✕; a Friend not in the Plan, one in it, and one
// who stands by a mark of it.
describe('what gives way to the Plan', () => {
  it("leaves only the Plan's marks and the Friend who is not in it, and no line of the shuttle", async () => {
    await askOnMap(server, MEAL_ANSWER_REPLY, turnLayersOn);

    expect(mapThings()).toEqual([...FIRST_PLAN_MARKS, FRIEND].toSorted());
    expect(mapLines()).toEqual(['answer:route:0', 'answer:route:1']);
  });

  it('brings back the events, the Quests, the Restaurants, the shuttle, and the User after ✕', async () => {
    const before: string[] = [];
    const user = await askOnMap(server, MEAL_ANSWER_REPLY, async (opened) => {
      await turnLayersOn(opened);
      before.push(...mapThings());
    });
    expect(before).toEqual(
      expect.arrayContaining([EVENT, QUEST_AND_RESTAURANT, ENGINEERING, stopMarker(GATE), vehicleMarker(GATE), ME]),
    );

    await user.press(screen.getByRole('button', { name: CLOSE }));

    expect(mapThings()).toEqual(before);
    expect(mapLines()).toContain('shuttle');
  });

  it("hides the Avatar of a Friend whom the Plan draws, by the Friend's user id", async () => {
    // 민수's user id is 김민준's, a Friend of the fake server.
    await askOnMap(
      server,
      replyWith((me, minsu) => [me, { ...minsu, userId: MIN_JUN.id }]),
    );

    expect(mapThings()).not.toContain(FRIEND);
    expect(screen.getByLabelText('민수')).toBeOnTheScreen();
  });

  it("hides the Avatar of a Friend who stands by one of the Plan's own marks, which it would lie over", async () => {
    // The User sets out from where 김민준 stands.
    const { latitude, longitude } = LIBRARY_POSITION;
    await askOnMap(
      server,
      replyWith((me, minsu) => [{ ...me, at: { latitude, longitude } }, minsu]),
    );

    expect(mapThings()).not.toContain(FRIEND);
    expect(screen.getByLabelText('나 · 3분')).toBeOnTheScreen();
  });
});

// Partitions: an answer without a Plan.
describe('an answer that draws nothing', () => {
  it("keeps the User's dot but no everyday layer while it is open, and brings them back on ✕ (P06 ticket 112)", async () => {
    // The stored answer with this one field changed: no Plan, and the lines of a day without a menu.
    const answer = {
      ...MEAL_ANSWER_REPLY.answer,
      plans: [],
      noPlan: { reason: 'no-menu', lines: [[{ text: '오늘은 여는 식당이 없어요', strong: false }]] },
    };

    const user = await askOnMap(server, { ...MEAL_ANSWER_REPLY, answer }, turnLayersOn);

    expect(screen.queryByLabelText('나 · 3분')).toBeNull();
    expect(mapThings()).toContain(ME);
    // Every everyday layer goes: the marks, the shuttle's stops and vehicle, and its line (the user's phone on #891).
    expect(mapThings()).not.toEqual(expect.arrayContaining([EVENT]));
    expect(mapThings()).not.toContain(stopMarker(GATE));
    expect(mapThings()).not.toContain(vehicleMarker(GATE));
    expect(mapLines()).not.toContain('shuttle');

    await user.press(screen.getByRole('button', { name: CLOSE }));

    expect(mapThings()).toEqual(expect.arrayContaining([EVENT, stopMarker(GATE), vehicleMarker(GATE)]));
    expect(mapLines()).toContain('shuttle');
  });
});

// The points of the first Plan: its marks and the ends of its routes, from the stored answer.
const FIRST_PLAN_POINTS = distinct([
  { latitude: 37.45016, longitude: 126.95259 },
  { latitude: 37.44887, longitude: 126.95265 },
  { latitude: 37.45932, longitude: 126.95058 },
  { latitude: 37.45647, longitude: 126.94851 },
  { latitude: 37.46098, longitude: 126.95252 },
  { latitude: 37.45942, longitude: 126.94989 },
]);

// The test's phone has no status bar, and nothing stands over the map's top: the plain ground lays out no time bar, and
// the way back is in the card (P04 ticket 52). So the top is the 8 of ticket 08's area and the room the marks need
// above the top-most point, 22, half the symbol box of 32 and 6 (자하연식당 2층's label is at its left); below, the card, the 8 of ticket
// 08's area, and the room the marks need under the bottom-most point: for the first Plan 64, half the symbol box and
// the gap and the two lines of the pick's label under 302동, 16 + 2 + 46 (P06-163); 64 at each side.
// A Plan's card at rest is docked (P04 ticket 04), the bottom sheet on the screen's bottom edge (P04 ticket 52): it covers
// its own height.

// The low card with no content measured (P04 tickets 61 and 63): one top edge for every answer, the meal answer's, its
// header with the room under its row (P06 ticket 134), its footer with the main button's row (50, over a gap of 8), and
// two lines over the fade.
const LOW_CARD =
  HEADER_HEIGHT +
  space[2] +
  INPUT.bottom +
  INPUT.height +
  space[2] +
  50 +
  // The room over the main button, OPEN_EDGE (16) since P06 ticket 187, which raises low's edge by 4.
  OPEN_EDGE +
  (space[3] + 2 * text.bodyLg.lineHeight + space[3]);

function padding(cardHeight: number): object {
  return { top: 8 + 22, right: 64, bottom: cardHeight + 8 + 64, left: 64 };
}

// The bottom of a fit's padding, its other sides checked to be those of `padding`.
function bottomBeside(given: Parameters<typeof projection.fit>[1]['padding']): number {
  if (typeof given !== 'object') {
    throw new TypeError('The fit was given no padding of each side');
  }
  // 8 + 64: the 8 of ticket 08's area.
  expect({ ...given, bottom: 8 + 64 }).toEqual(padding(0));
  return given.bottom;
}

// Partitions: the answer comes before the card is laid out, and the card is laid out.
describe('the camera', () => {
  it("fits the first Plan's points into what the top leaves, when the answer comes", async () => {
    const fit = jest.spyOn(projection, 'fit');

    await askOnMap(server, MEAL_ANSWER_REPLY);

    const [points, options] = fit.mock.lastCall ?? [];
    expect(distinct(points ?? [])).toEqual(FIRST_PLAN_POINTS);
    expect(options).toEqual(expect.objectContaining({ padding: padding(0) }));
  });

  it('fits again into what the card leaves once the card is laid out', async () => {
    const fit = jest.spyOn(projection, 'fit');
    await askOnMap(server, MEAL_ANSWER_REPLY);

    await layAnswerCard(240);

    expect(fit.mock.lastCall?.[1]).toEqual(expect.objectContaining({ padding: padding(240) }));
  });
});

// Partitions: the Plan on screen changes, the card grows, and the stage is laid out.
describe('the camera after the answer came', () => {
  it("fits again after candidate 2's flag into what the card then leaves, and moves nothing when the answer is closed", async () => {
    const fit = jest.spyOn(projection, 'fit');
    const user = await askOnMap(server, MEAL_ANSWER_REPLY);
    await layAnswerCard(240);
    const before = fit.mock.calls.length;

    await press(user, '후보 2 · 301동식당 · 12:18');
    // The Plans of the stored answer stand at the same points (their people at 301동 and 302동, and the same
    // Restaurants), so what can differ is that a fit is asked again, and with the card as it then is. The second
    // Plan's pick 301동식당 has its two lines under 301동, 0.00129° = 143.6 metres north of 302동: 64 - 143.6 / 4.5 = 32.1.
    // The 8 is ticket 08's area.
    expect(fit.mock.calls).toHaveLength(before + 1);
    expect(bottomBeside(fit.mock.lastCall?.[1].padding)).toBeCloseTo(240 + 8 + 64 - (0.00129 * 111_320) / 4.5, 6);

    await user.press(screen.getByRole('button', { name: CLOSE }));

    expect(fit.mock.calls).toHaveLength(before + 1);
  });

  it('fits again when the card is laid out taller, by what the card grew', async () => {
    const fit = jest.spyOn(projection, 'fit');
    await askOnMap(server, MEAL_ANSWER_REPLY);
    await layAnswerCard(240);

    // The plain ground lays nothing out: the card is laid out 96 taller, as the phone lays it out when it grows.
    await layAnswerCard(336);

    expect(fit.mock.lastCall?.[1]).toEqual(expect.objectContaining({ padding: padding(336) }));
  });

  it('goes in one move to the camera worked out, once the stage is laid out', async () => {
    const fit = jest.spyOn(projection, 'fit');
    const worked = jest.spyOn(answerCamera, 'answerCamera');
    const { width, height } = Dimensions.get('window');

    await askOnMap(server, MEAL_ANSWER_REPLY, async () => {
      await layStage(width, height);
    });

    // The map is asked for no fit of its own: every fit is the worked-out camera's, which fits all the points and, when
    // that is too far out, the Plan's own (`answerCamera`). With the stage laid out, the low card's height is known from
    // its steps (P04 tickets 52 and 61): the footer's room and, with no content measured, two lines over the fade.
    expect(worked).toHaveBeenCalled();
    expect(fit.mock.calls.length).toBeLessThanOrEqual(2 * worked.mock.calls.length);
    expect(worked.mock.lastCall?.[2]).toEqual(padding(LOW_CARD));
  });
});
