/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { POSITIONS_KEY, questInvitationsQuery } from '@/api/queries';
import { type MadeQuestView, useMadeQuests } from '@/features/assistant/use-made-quests';
import { useDiningCards } from '@/features/dining/use-dining';
import type { CardView } from '@/features/map/adapter';
import type { ZoomDetail } from '@/map';
import { ZOOM_OFFSET } from '@/map/campus';
import { invitationCards } from '@/features/map/invitation-cards';
import { besideFlags, madeQuestCards } from '@/features/map/made-quest-cards';
import { groupsKey, markGroups, partingZoom, partsAt } from '@/features/map/mark-groups';
import { middleOf } from '@/features/map/overlap';
import { withFaceGroups } from '@/features/map/face-groups';
import { groupedCards } from '@/features/map/place-groups';
import { useMapCards } from '@/features/map/use-map-cards';
import { type ShuttleLayer, useShuttle } from '@/features/shuttle/use-shuttle';
import { useStudyCards } from '@/features/study/use-study';
import { useGuideCards } from './tutorial/use-guide-cards';
import { type ChatSheetControl, useChatSheet } from './chat-sheet';
import { type LayerStack, useLayerStack } from './layers';
import type { MainMap, ZoomLevel } from './use-main-map';
import type { Me } from './use-me';
import { type MainRoute, useRoute } from './use-route';
import type { Selection } from './use-selection';
import { useTourToMap } from '@/features/tour/to-map';

const NO_CARDS: readonly CardView[] = [];

// The zoom at which overlapping marks merge: where the camera rests, at every level of detail (P06-132). Until the map
// is ready, none, and only things at the same coordinates merge.
function restingZoom(map: MainMap): number | null {
  return map.camera?.zoom ?? map.fitZoom;
}

// The cards of the invitations the User received, and whether they are known.
export function useInvitationCards(): { cards: readonly CardView[]; known: boolean } {
  const { data, isPending } = useQuery(questInvitationsQuery);
  const cards = useMemo(() => (data === undefined ? NO_CARDS : invitationCards(data)), [data]);
  return { cards, known: !isPending };
}

// The map's cards, and the 식당, shuttle and 공부공간 layers' while they are on, with the marks that overlap at the
// resting camera's zoom merged by the one rule (`mark-groups.ts`): a layer turned off takes its things out of the
// groups. The received invitations with no place, the flags of the Quests made from a Plan, and those Quests' own
// cards within their flags stand apart from the groups. `ready` once the map's own cards and the invitations are known.
function useCards(
  layers: { dining: boolean; study: boolean },
  shuttle: ShuttleLayer,
  zoom: number | null,
  made: readonly MadeQuestView[],
): { cards: readonly CardView[]; ready: boolean } {
  const { data } = useMapCards();
  const flags = useMemo(() => madeQuestCards(made), [made]);
  const { rest, flagged } = useMemo(() => besideFlags(data ?? NO_CARDS, made), [data, made]);
  const diningCards = useDiningCards(layers.dining);
  const studyCards = useStudyCards(layers.study);
  const guideCards = useGuideCards();
  const invitations = useInvitationCards();
  // A received invitation marked at a place is one of that place's things (P06 ticket 92); one with no place stays apart.
  const placed = useMemo(
    () => invitations.cards.filter(({ mark }) => mark.type === 'place' && mark.asks === true),
    [invitations.cards],
  );
  const unplaced = useMemo(
    () => invitations.cards.filter((card) => !placed.includes(card)),
    [invitations.cards, placed],
  );
  const all = useMemo(
    () => [...rest, ...diningCards, ...studyCards, ...guideCards, ...shuttle.cards, ...placed],
    [rest, diningCards, studyCards, guideCards, shuttle.cards, placed],
  );
  // The groups are counted again when the camera comes to rest, and the cards are keyed by them, not by the zoom: a
  // move that merges nothing new keeps the same cards. A selection waiting for the cards (`selectOrWait`) waits for
  // new cards.
  const groups = markGroups(all, zoom);
  const key = groupsKey(groups);
  // `key` stands for `groups`, which are new each render.
  const clustered = useMemo(() => groupedCards(all, groups), [all, key]);
  // Friends at one point are one pill of faces (P06-176).
  const cards = useMemo(
    () => withFaceGroups([...clustered, ...flags, ...flagged, ...unplaced]),
    [clustered, flags, flagged, unplaced],
  );
  return { cards, ready: data !== undefined && invitations.known };
}

// The levels a press on a group can go to, from the furthest out.
const LEVELS: readonly ZoomLevel[] = ['pins', 'names', 'close'];

// The level a press on a group over several places goes to (P06-169, the owner): the first level closer than the
// camera at which its things come apart by the map's own piling, so that one press parts them; null when no level
// does. Without the fit zoom yet, one level in.
export function partingLevel(
  things: readonly CardView[],
  detail: ZoomDetail,
  fitZoom: number | null,
  zoomNow: number | null = null,
): ZoomLevel | null {
  const further = LEVELS.slice(detail === 'overview' ? 0 : detail === 'pins' ? 1 : 2);
  if (fitZoom === null) {
    return further[0] ?? null;
  }
  return (
    further.find((level) => {
      const zoom = fitZoom + ZOOM_OFFSET[level];
      return (zoomNow === null || zoom > zoomNow) && partsAt(things, zoom);
    }) ?? null
  );
}

// The things within a group, in the map's order.
function thingsOf(cards: readonly CardView[], group: CardView): CardView[] {
  return cards.filter(({ within }) => within === group.id);
}

// A press on the map: a group over several places goes to the first level that parts it, on its place; when no level
// does, to the closest zoom past the camera's that does, on the middle of its things; never further out. A group at
// one place opens its card. A booking party's flag opens its answer again by the party's address (P10 ticket 13), and
// anything else is selected.
export function pressOnMap(
  cards: readonly CardView[],
  map: Pick<MainMap, 'camera' | 'detail' | 'fitZoom' | 'goTo' | 'moveTo'>,
  selection: Pick<Selection, 'select'>,
): (id: string) => void {
  return (id) => {
    const pressed = cards.find((card) => card.id === id);
    if (pressed?.request !== undefined) {
      router.setParams({ card: id });
      return;
    }
    if (pressed === undefined || pressed.cluster === undefined) {
      selection.select(id, 'map');
      return;
    }
    const things = thingsOf(cards, pressed);
    const zoomNow = map.camera?.zoom ?? null;
    const level = partingLevel(things, map.detail, map.fitZoom, zoomNow);
    if (level !== null) {
      map.goTo(pressed.position, level, true);
      return;
    }
    const from = map.fitZoom === null ? null : Math.max(map.fitZoom + ZOOM_OFFSET.close, (zoomNow ?? 0) + PAST);
    const zoom = from === null ? null : partingZoom(things, from);
    if (zoom === null) {
      selection.select(id, 'map');
    } else {
      map.moveTo({ centre: middleOf(things.map(({ position }) => position)), zoom });
    }
  };
}

// How far past the camera's zoom a press looks, so that it always moves.
const PAST = 0.05;

export interface MainLayers {
  stack: LayerStack;
  shuttle: ShuttleLayer;
  cards: readonly CardView[];
  ready: boolean;
  chat: ChatSheetControl;
  // The Quests made from a Plan.
  made: readonly MadeQuestView[];
  // The main screen's one route, whose guidance a Lookup's "길찾기" starts too.
  route: MainRoute;
}

// The Tour's last step back on the map (P09): the answer it framed is left, the campus shows, and the positions are read
// again, those of the Party the User turned on among them.
function useTourBack(chat: ChatSheetControl, map: MainMap): void {
  const queryClient = useQueryClient();
  useTourToMap(() => {
    chat.leaveFrame();
    map.showCampus();
    void queryClient.invalidateQueries({ queryKey: POSITIONS_KEY });
  });
}

// The 편의기능 stack and what its layers put on the map, with the map's own cards, and the conversation, which turns a
// layer on from a map button and which a card's button may ask, and the main screen's route. The Assistant is told
// where the User is (`me`), and a Lookup's "길찾기" starts the route's guidance.
export function useMainLayers(inFront: boolean, map: MainMap, me: Me): MainLayers {
  const stack = useLayerStack(inFront);
  const shuttle = useShuttle(stack.layers.shuttle);
  const made = useMadeQuests();
  const { cards, ready } = useCards(stack.layers, shuttle, restingZoom(map), made);
  const route = useRoute(map, me);
  const chat = useChatSheet(stack.turnOn, me, route.routeTo);
  useTourBack(chat, map);
  return { stack, shuttle, cards, ready, chat, made, route };
}
