/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useMemo } from 'react';
import { awayPlaceOf } from '@/features/assistant/study-area';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import type { ShownLookup } from '@/features/assistant/use-shown-lookup';
import type { CardView } from '@/features/map/adapter';
import { useMarkPresses } from '@/features/map/use-interest-marks';
import type { MapAvatar, MapLine, MapMarker } from '@/map';
import { useMarkOpening } from './answer/opened-mark';
import { withMealMenu } from './answer-presses';
import type { ChatSheetControl } from './chat-sheet';
import type { Room } from './layout';
import { useAwaySeats } from './library/use-away-seats';
import { EVERYDAY_LIMITS, type AnswerMap, type EverydayAvatars, ignorePress, useAnswerMap } from './use-answer-map';
import { useWalksHeldWhile } from './use-answer-walks';
import { useLookupMap } from './use-lookup-map';
import { useMadeSceneMap } from './use-made-scene-map';
import { pressOnMap } from './use-main-layers';
import { useInvitationMap } from './use-invitation-map';
import type { QuestScene } from './use-quest-scene';
import type { RecruitingScene } from './use-recruiting-scene';
import type { MainMap } from './use-main-map';
import type { MadeQuestCard } from './use-made-quest-card';
import { type Me, pressableMe } from './use-me';
import type { ReceivedInvitation } from './use-received-invitation';
import { type MapTouches, usePressedPlace } from './use-pressed-place';
import type { Selection } from './use-selection';
import { useLooksAhead } from './use-looks-ahead';
import { withoutFaceGroups } from '@/features/map/face-groups';
import { type Things, useThings } from './use-things';
import { useViewport } from './use-viewport';
import type { GuideMap } from './tutorial/use-guide-map';

// A press on the map's things, where merged study pins zoom in, which keeps a tap on the ground from being a press on a
// building.
function keepingTap(onThing: (id: string) => void, keep: () => void): (id: string) => void {
  return (id) => {
    keep();
    onThing(id);
  };
}

// The everyday map's Avatars but those of people, Friends and the other people of the User's Party: under a received
// invitation's card nobody else is drawn, also when its way has nothing to draw.
function withoutPeople(avatars: readonly MapAvatar[], cards: readonly CardView[]): MapAvatar[] {
  const people = new Set(cards.flatMap(({ id, mark }) => (mark.type === 'person' ? [id] : [])));
  return avatars.filter(({ id }) => !people.has(id));
}

// What the everyday map draws. From the question sent until the answer is closed (`framed`), whatever the answer draws,
// no everyday layer is drawn: not the marks of places, events and 파티 (the 식당, 공부공간 and shuttle stop layers
// included), their halos, a pressed building's round, nor the lines (the shuttle's route, a walking route); the flags
// and the shuttle's vehicles are left out of `people` already. Only Friends and the User stay (the user's phone,
// 2026-11-30, P06 ticket 112).
function everydayLayers(
  framed: boolean,
  {
    things,
    pressed,
    lines,
    people,
  }: { things: Things; pressed: readonly MapMarker[]; lines: readonly MapLine[]; people: MapAvatar[] },
): MapView['contents'] {
  if (framed) {
    return { markers: [], avatars: people, lines: [], asking: [] };
  }
  return { markers: [...things.markers, ...pressed], avatars: people, lines, asking: things.asking };
}

// The everyday Avatars the map draws: none of people under a received invitation's card; only people, Friends and the
// other people of the User's Party, while a question is open (`framed`), the flags and the shuttle's vehicles going
// with the everyday marks.
function everydayAvatars(
  avatars: readonly MapAvatar[],
  cards: readonly CardView[],
  { unasked, framed }: { unasked: boolean; framed: boolean },
): readonly MapAvatar[] {
  if (unasked) {
    return withoutPeople(avatars, cards);
  }
  if (framed) {
    const people = new Set(cards.flatMap(({ id, mark }) => (mark.type === 'person' ? [id] : [])));
    return avatars.filter(({ id }) => people.has(id));
  }
  return avatars;
}

export interface Everyday {
  me: Me;
  lines: readonly MapLine[];
  // The open and filled rounds at the ends of the way drawn (P06-189).
  routeEnds: readonly MapMarker[];
  // Clears the walking route: a tap on empty map of the everyday map calls it.
  clearRoute: () => void;
  cards: readonly CardView[];
  selection: Selection;
  // A 새내기 가이드 quest's guide, drawn in place of the everyday map while it is open.
  guide: GuideMap | null;
}

// The cards nobody asked for: a received invitation's, a made Quest's card after inviting, and the scene of a Quest of
// the User's own, which its card's "일정 보기" opens.
export interface UnaskedCards {
  invitation: ReceivedInvitation;
  made: MadeQuestCard;
  scene: QuestScene;
}

// The party scene on screen, an invitation's, a Quest's of the User's own, or a recruiting 파티's, if one is.
function shownParty(
  ...scenes: readonly (ReceivedInvitation | QuestScene | RecruitingScene)[]
): ReceivedInvitation | QuestScene | RecruitingScene | null {
  return scenes.find(({ shown }) => shown) ?? null;
}

// What the map draws, what a press on it does, and what watches the touches around it.
export type MapView = AnswerMap & { around: MapTouches };

// The answer and the Lookup the map draws: those on screen while the frame is, none while it is hidden, so that the
// map is the everyday map. They come back, with their camera, when it shows again.
function onMap({ framed, answer, lookup }: ChatSheetControl): { answer: ShownAnswer; lookup: ShownLookup } {
  return framed
    ? { answer, lookup }
    : { answer: { ...answer, answer: null, plan: null }, lookup: { ...lookup, lookup: null, reply: null } };
}

// A 새내기 가이드 quest's guide: its pins and its lines in place of everything else, and the User's own Avatar.
function guidedView(guide: GuideMap, me: Me, around: MapTouches): MapView {
  return {
    contents: { markers: guide.markers, lines: guide.lines, avatars: me.avatars },
    onPress: guide.onPress,
    around,
    // As far out as the everyday map, so that opening a guide never pulls a camera in (P06 ticket 110).
    ...EVERYDAY_LIMITS,
  };
}

type Target = Pick<Selection, 'place' | 'selectPlace'>;

// While a reply asks for a Place picked on the map, a tap on a building sends it (P04 ticket 26).
function pressTarget(
  chat: ChatSheetControl,
  unasked: boolean,
  otherwise: Target,
): { target: Target; picking: boolean } {
  const picking = chat.pick.place !== null && chat.framed && !unasked;
  return { target: picking ? { place: null, selectPlace: chat.pick.choosePlace } : otherwise, picking };
}

// The answer the map draws: a scene the app made over the Plan, and the Plan over the Lookup. Only the one drawn is
// framed (`Frame`, P10 ticket 30). The step of several requests shown as its answer is that answer's Plan, drawn as
// alone, with the other steps' marks beside it (P03 ticket 26).
function useDrawnAnswer(
  chat: ChatSheetControl,
  map: MainMap,
  room: Room,
  people: EverydayAvatars,
  me: Me,
): AnswerMap | null {
  const drawn = onMap(chat);
  const seats = useAwaySeats(awayPlaceOf(drawn.lookup.lookup));
  const openMark = useMarkOpening(chat.openMark, map.camera, room.stage);
  const { map: scene, beside } = useMadeSceneMap(chat, map, room, people, me, openMark);
  const menu = withMealMenu(chat, openMark);
  const plan = useAnswerMap(drawn.answer, map, room, people, chat.invitation, menu, scene === null, beside);
  const shownLookup = scene === null && plan === null;
  const lookup = useLookupMap(drawn.lookup, map, room, people, me.avatars, seats, chat.card.raise, shownLookup);
  return scene ?? plan ?? lookup;
}

// A pill of faces is the everyday map's: with a question, an answer, a Lookup or a scene on it, each Friend is drawn,
// picked and found as their own face (#975's review).
function useApartFaces(cards: readonly CardView[], apart: boolean): readonly CardView[] {
  return useMemo(() => (apart ? withoutFaceGroups(cards) : cards), [apart, cards]);
}

// A tap on empty map of the everyday map closes the open card and its way with it (P06-189), and clears a way no card
// drew; elsewhere it does nothing.
function useTapClears(everyday: boolean, close: () => void, clearRoute: () => void): (() => void) | undefined {
  return useMemo(
    () =>
      everyday
        ? (): void => {
            close();
            clearRoute();
          }
        : undefined,
    [everyday, close, clearRoute],
  );
}

// What the map draws and what a press on it does. The everyday map: the things of the cards, the selected one drawn
// selected, the User's own Avatar, which takes a press, and the lines. A tap on a
// building opens its card and the Place is marked, and a press on an interest mark opens its answer instead of a card.
// While a Plan of an answer is shown, the Plan is drawn in their place, and a press on a candidate shows its Plan;
// while a received invitation's card is, its own way is; while a made Quest's card is, its Places and the User are. A
// Lookup on screen is drawn as a Plan is, and a press on one of its marks raises its card (`useLookupMap`); so is a
// Proposal or a 관정도서관 seat card, the turn's reply alone, which wins over an answer kept from a turn before, and a
// press on its flag opens its card (`useMadeSceneMap`). Once any of them closes, a camera left further out than the
// everyday map allows glides back in. With an answer on screen, a meal's Plan included, a press on a building that is
// none of its marks does nothing (P04 ticket 66). On the everyday map, a tap on empty map, one that no mark keeps
// and where no Place is found, clears the walking route with `clearRoute` (P15 ticket 55). Every request carries the
// map's visible area at rest (`useViewport`).
export function useMapView(
  chat: ChatSheetControl,
  map: MainMap,
  room: Room,
  { me, lines, routeEnds, cards: everydayCards, selection, clearRoute, guide }: Everyday,
  { invitation, made, scene }: UnaskedCards,
): MapView {
  const unasked = invitation.shown || made.shown !== null || scene.shown || chat.recruiting.shown;
  const cards = useApartFaces(everydayCards, chat.framed || unasked);
  const marks = useMarkPresses(chat.chat, me, cards);
  const things = useThings(cards, map.detail, selection.selected?.id ?? null, marks.byId);
  useViewport(chat, map, room);
  const people = useMemo(() => ({ avatars: things.avatars, cards }), [things.avatars, cards]);
  const answer = useDrawnAnswer(chat, map, room, people, me);
  const party = shownParty(invitation, scene, chat.recruiting);
  const cardScene = party?.scene ?? made.scene;
  const way = useInvitationMap(cardScene, map, room, party?.showStep ?? null);
  useWalksHeldWhile(chat.framed ? (chat.answer.source ?? chat.lookup.reply) : null, cardScene);
  const everyday = answer === null && way === null && !chat.framed && !unasked && guide === null;
  useLooksAhead(everyday);
  const { target, picking } = pressTarget(chat, unasked, selection);
  const tapClears = useTapClears(everyday, selection.close, clearRoute);
  const pressed = usePressedPlace(map.camera, target, chat.setTapped, everyday || picking, things.markers, tapClears);
  const around = pressed.touches;
  if (guide !== null && !chat.framed) {
    return guidedView(guide, me, around);
  }
  const drawn = answer ?? way;
  if (drawn !== null) {
    return { ...drawn, around };
  }
  const avatars = everydayAvatars(things.avatars, cards, { unasked, framed: chat.framed });
  const mine = pressableMe(me.avatars, avatars, map.camera, room.stage);
  return {
    contents: everydayLayers(chat.framed, {
      things,
      pressed: [...pressed.markers, ...routeEnds],
      lines,
      people: [...avatars, ...mine],
    }),
    onPress:
      chat.framed || unasked
        ? ignorePress
        : keepingTap(marks.pressing(pressOnMap(cards, map, selection)), pressed.keep),
    around,
    // The everyday map goes out further than an answer may (P06 ticket 110), so whatever camera an answer, a way or a
    // guide left stays where it is once they close (P06 ticket 179).
    ...EVERYDAY_LIMITS,
  };
}
