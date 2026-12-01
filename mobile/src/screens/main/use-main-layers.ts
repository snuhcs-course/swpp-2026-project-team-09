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
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { questInvitationsQuery } from '@/api/queries';
import { type MadeQuestView, useMadeQuests } from '@/features/assistant/use-made-quests';
import { useDiningCards } from '@/features/dining/use-dining';
import type { CardView } from '@/features/map/adapter';
import type { ZoomDetail } from '@/map';
import { invitationCards } from '@/features/map/invitation-cards';
import { besideFlags, madeQuestCards } from '@/features/map/made-quest-cards';
import { groupsKey, markGroups } from '@/features/map/mark-groups';
import { groupedCards } from '@/features/map/place-groups';
import { useMapCards } from '@/features/map/use-map-cards';
import { type ShuttleLayer, useShuttle } from '@/features/shuttle/use-shuttle';
import { useStudyCards } from '@/features/study/use-study';
import { type ChatSheetControl, useChatSheet } from './chat-sheet';
import { type CameraBack, useCameraBack } from './use-camera-back';
import { type LayerStack, useLayerStack } from './layers';
import type { MainMap, ZoomLevel } from './use-main-map';
import type { Me } from './use-me';
import { type MainRoute, useRoute } from './use-route';
import type { Selection } from './use-selection';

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
    () => [...rest, ...diningCards, ...studyCards, ...shuttle.cards, ...placed],
    [rest, diningCards, studyCards, shuttle.cards, placed],
  );
  // The groups are counted again when the camera comes to rest, and the cards are keyed by them, not by the zoom: a
  // move that merges nothing new keeps the same cards. A selection waiting for the cards (`selectOrWait`) waits for
  // new cards.
  const groups = markGroups(all, zoom);
  const key = groupsKey(groups);
  // `key` stands for `groups`, which are new each render.
  const clustered = useMemo(() => groupedCards(all, groups), [all, key]);
  const cards = useMemo(() => [...clustered, ...flags, ...flagged, ...unplaced], [clustered, flags, flagged, unplaced]);
  return { cards, ready: data !== undefined && invitations.known };
}

// The level a press on a group over several places goes to (P06-169, the owner): one level in, the whole campus to
// pins and pins to names; from names, none, and the group's card opens.
export function nextLevel(detail: ZoomDetail): ZoomLevel | null {
  return detail === 'overview' ? 'pins' : detail === 'pins' ? 'names' : null;
}

// A press on the map: a group over several places goes one level in on its place, or opens its card from the names
// level; a booking party's flag opens its answer again by the party's address (P10 ticket 13), and anything else is
// selected.
export function pressOnMap(cards: readonly CardView[], map: MainMap, selection: Selection): (id: string) => void {
  return (id) => {
    const pressed = cards.find((card) => card.id === id);
    const level = pressed?.cluster === undefined ? null : nextLevel(map.detail);
    if (pressed?.request !== undefined) {
      router.setParams({ card: id });
    } else if (pressed === undefined || level === null) {
      selection.select(id);
    } else {
      map.goTo(pressed.position, level);
    }
  };
}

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
  // The everyday camera the answer frame's own way out goes back to (`useReturnedCamera`).
  back: CameraBack;
}

// The 편의기능 stack and what its layers put on the map, with the map's own cards, and the conversation, which turns a
// layer on from a map button and which a card's button may ask, and the main screen's route. The Assistant is told
// where the User is (`me`), and a Lookup's "길찾기" starts the route's guidance. The frame's own way out brings the
// camera back (`useCameraBack`).
export function useMainLayers(inFront: boolean, map: MainMap, me: Me): MainLayers {
  const stack = useLayerStack(inFront);
  const shuttle = useShuttle(stack.layers.shuttle);
  const made = useMadeQuests();
  const { cards, ready } = useCards(stack.layers, shuttle, restingZoom(map), made);
  const route = useRoute(map, me);
  const { chat, back } = useCameraBack(useChatSheet(stack.turnOn, me, route.routeTo), map.camera);
  return { stack, shuttle, cards, ready, chat, made, route, back };
}
