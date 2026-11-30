/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-11-14  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router, useIsFocused } from 'expo-router';
import { type ReactElement, type ReactNode, useMemo } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LatLng } from '@/api/types';
import { color, useNotReadyToast } from '@/design-system';
import type { ShuttleLayer } from '@/features/shuttle/use-shuttle';
import { LIVE_SEATS_WORDS } from '@/features/study/adapter';
import { showsPill } from '@/features/tutorial/rules';
import { type PickedEvent, useEventSheetsOver } from '@/screens/events/event-sheets';
import { useOpenPartyCreate } from '@/screens/events/use-party-create';
import { FriendList } from './friend-list';
import { OffMapFriendCard, useOffMapFriends } from './friend-profile';
import { ROUTE_PADDING, type Room } from './layout';
import { LocationExplanation } from './location-explanation';
import { MainMapView } from './main-map-view';
import { type Away, LoweredSlide, useLoweredAway } from './lowered-away';
import { type CardAsk, useCardAsk } from './use-card-ask';
import { MapBottom, openMenus, type Taken } from './map-bottom';
import { withMeet } from './meet-button';
import { withSceneLead } from './answer/quest-scene-frame';
import type { QuestScene } from './use-quest-scene';
import { MyCard } from './my-card';
import { PlaceCard } from './place-card';
import { QuestList } from './quest-list';
import { RoomRequestInbox } from './room-consent';
import { CardOrSeen } from './seen-card';
import type { ChatSheetControl } from './chat-sheet';
import { askAssistant, type MainLayers, useMainLayers } from './use-main-layers';
import { type MainMap, useMainMap } from './use-main-map';
import { type Me, useMe } from './use-me';
import { useActivePartyRoom } from './use-active-party-room';
import { useMapCovered } from './map-cover';
import { useAskedByAddress } from './use-asked-card';
import type { MainRoute } from './use-route';
import { type Everyday, type MapView, useMapView } from './use-map-view';
import { useReturnedCamera } from './use-camera-back';
import { useFramedRoom } from './use-room';
import { type Selection, useSelection } from './use-selection';
import { useGuideRoute } from './tutorial/use-guide-route';
import { type TutorialFlow, useTutorialFlow } from './tutorial/use-tutorial-flow';
import { useGuideGivesWay } from './tutorial/use-guide-flow';
import { useGuideMap } from './tutorial/use-guide-map';
import { useAskedList } from './tutorial/use-asked-list';
import { useAskedGuide } from './tutorial/use-asked-guide';
import { ZoomControl } from './zoom-control';

interface ListProps {
  map: MainMap;
  room: Room;
  selection: Selection;
  tutorial: TutorialFlow;
}

interface OverMapProps {
  children: ReactNode;
  onStage: (stage: NonNullable<Room['stage']>) => void;
}

interface SelectedCardProps {
  selection: Selection;
  map: MainMap;
  route: MainRoute;
  // The shuttle's line, which "노선 보기" brings into view.
  shuttleLine: readonly LatLng[];
  onActiveParty: () => void;
  // "같이 갈 사람 찾기" of an event that 파티 gather for: their sheet, as the 행사 tab opens it.
  onEventParties: (event: PickedEvent) => void;
  // 좌석 현황 of 관정관's card asks the Assistant in the chat. No card is shown while the answer frame is.
  chat: ChatSheetControl;
  onHeight: (height: number) => void;
  // The scene of a Quest of the User's own, which its card's "일정 보기" opens in the card's place.
  scene: QuestScene;
}

// What floats over the map, between the phone's status bar and the navigation: each child places itself there, by
// the offsets of `layout.ts`. A press beside the children reaches the map. It tells its size, the stage's, by which
// the lists and the row of buttons fit themselves to a low or narrow screen. It gives way while the friend panel is
// open, and while the Quest list lies on glass over the map.
function OverMap({ children, onStage }: OverMapProps): ReactElement {
  const { top } = useSafeAreaInsets();
  const panelShown = useMapCovered();
  return (
    <View
      onLayout={({ nativeEvent }: LayoutChangeEvent) => {
        const { width, height } = nativeEvent.layout;
        onStage({ width, height });
      }}
      style={[styles.overMap, { top }, panelShown && styles.underPanel]}
      testID="over-map"
    >
      {children}
    </View>
  );
}

// The card of the selected thing, if any, with what its buttons do. "길찾기" closes the card once the route is asked for.
// "메뉴 보기" opens the menu panel at the restaurant. 관정관's "좌석 현황" closes the card and asks the Assistant for
// its seats in the chat. "노선 보기" brings the shuttle's whole line into view and closes
// the card. "파티 열기" and "참여하기" open a Quest's room, "같이 갈 사람 찾기" the sheet of the 파티 gathering for the Global
// Event, or 파티 만들기 for it when none does, and a
// Friend's "파티 만들기" 파티 만들기 as 비공개 with the Friend invited. Every other button belongs to another task and says that it is not ready. A
// choice, such as an event at a place, opens its own card.
function ThingCard(props: SelectedCardProps): ReactElement | null {
  const { selection, map, route, shuttleLine, onActiveParty, onEventParties, chat, onHeight } = props;
  const showNotReady = useNotReadyToast();
  const openPartyCreate = useOpenPartyCreate();
  const { shown: card, close: onClose } = selection;
  if (card === null || chat.framed || card.kind === 'invitation' || card.kind === 'made-quest') {
    return null;
  }
  const { primary } = card;
  return (
    <CardOrSeen
      {...withSceneLead(withMeet(card, chat), props.scene)}
      onChoose={selection.select}
      onHeight={onHeight}
      tabs={selection.tabs}
      onPrimary={() => {
        if (primary === null) {
          return;
        }
        if (primary.action === 'menu') {
          openMenus(primary.restaurant);
        } else if (primary.action === 'library-seats') {
          onClose();
          askAssistant(chat)(LIVE_SEATS_WORDS);
        } else if (primary.action === 'shuttle-line') {
          map.fitTo(shuttleLine, ROUTE_PADDING);
          onClose();
        } else if (primary.action === 'room' || primary.action === 'post') {
          router.push(primary.action === 'room' ? `/room/${primary.questId}` : `/post/${primary.questId}`);
        } else if (primary.action === 'active-party') {
          onActiveParty();
        } else if (primary.action === 'recruit' && primary.recruiting > 0) {
          onEventParties({ id: primary.eventId, title: card.title });
        } else if (primary.action === 'recruit') {
          openPartyCreate(primary.eventId);
        } else if (primary.action === 'private-party') {
          router.push({ pathname: '/party-form', params: { friendId: primary.userId } });
        } else if (primary.action !== 'route') {
          showNotReady();
        } else if (route.routeTo(card)) {
          onClose();
        }
      }}
      selection={selection}
    />
  );
}

// The open card: the User's own, a pressed building's, or that of a Friend whom the map does not show, each giving way
// to the answer frame as a thing's does, or the selected thing's. None while a 새내기 가이드 quest's guide is open.
function SelectedCard(props: SelectedCardProps & { hidden: boolean }): ReactElement | null {
  const { selection, chat, onHeight, hidden } = props;
  if (hidden) {
    return null;
  }
  if (selection.mine) {
    return chat.framed ? null : <MyCard onClose={selection.close} onHeight={onHeight} />;
  }
  if (selection.place !== null) {
    return chat.framed ? null : <PlaceCard {...props} key={selection.place.id} place={selection.place} />;
  }
  if (selection.friend !== null) {
    return chat.framed ? null : (
      <OffMapFriendCard chat={chat} onHeight={onHeight} selection={selection} userId={selection.friend} />
    );
  }
  // A Quest's scene stands in its card's place.
  return props.scene.shown ? null : <ThingCard {...props} />;
}

// The zoom control gives way to a card at the bottom, the open 편의기능 stack and the answer frame.
function zoomShown({ bottomCard }: Taken, stackOpen: boolean, framed: boolean): boolean {
  return !bottomCard && !stackOpen && !framed;
}

// The lists give way to the answer frame or a received invitation's card.
function listsHidden(framed: boolean): boolean {
  return framed;
}

function MainZoomControl({ map, me }: { map: MainMap; me: Me }): ReactElement {
  return (
    <ZoomControl
      onMyPosition={me.goToMe}
      onZoomIn={() => {
        map.zoomBy(1);
      }}
      onZoomOut={() => {
        map.zoomBy(-1);
      }}
    />
  );
}

// The walking route, and the shuttle's line under it; and the route's clearing, for a tap on empty map (P15 ticket
// 55).
function useRouteLines(shuttle: ShuttleLayer, route: MainRoute): Pick<Everyday, 'lines' | 'clearRoute'> {
  const lines = useMemo(
    () => [...shuttle.lines, ...(route.line === null ? [] : [route.line])],
    [shuttle.lines, route.line],
  );
  return { lines, clearRoute: route.clear };
}

// The friend list and the Quest list, which give way to a card at the top.
function Lists({ hidden, map, room, selection }: { hidden: boolean } & Omit<ListProps, 'tutorial'>): ReactElement {
  return (
    <View style={[styles.lists, hidden && styles.hidden]}>
      <FriendList map={map} room={room} selection={selection} />
      <QuestList map={map} room={room} selection={selection} />
    </View>
  );
}

// The 새내기 가이드 over the main screen, and whether its pill shows (not while a card is open). 내 정보's 보기 opens its
// list.
function useMainTutorial(selection: Selection, chat: ChatSheetControl): { tutorial: TutorialFlow; start: boolean } {
  const tutorial = useTutorialFlow();
  useAskedList(tutorial, selection, chat);
  useAskedGuide(tutorial, chat);
  return { tutorial, start: showsPill(tutorial.tutorial) && !selection.open && tutorial.guide === null };
}

// The main screen, the `Main` frame: the map with the User's own Avatar, the people and places of the map's cards
// and the route; over it the friend list, the Quest list, the zoom control or the selected thing's card, and the
// controls above the navigation. It is the first tab: the bottom navigation under it is the tabs', and it stays
// mounted while another tab is shown, so that the map, the selection, the route and the lists are kept.
//
// How it grows: `useMainMap` owns the map's handle, its camera and the moves; `useSelection` holds what is selected,
// which is the card that is open. A part of the screen takes `map`, `me` for the User's position and `selection`,
// and gives what it shows. What floats over the map is a child of `OverMap`, in the frame's order, the later above
// the earlier; a part that a card hides asks `selection.open`. A row of a list selects a thing with
// `selection.select(cardId.friend(id))` and moves the map with `map.goTo`. Any part reads the User's position with
// `usePosition()`: the signed-in place's layout holds the one watch of the phone. The map is told what the controls
// cover of its edges (`mapInset`), so that its credit and the provider's logo stay clear of them. A part that fits
// itself to the screen takes `room`: the stage's size and the open card's height. While the answer frame is shown,
// the lists, the zoom control and the selected thing's card give way, and a press on a marker does nothing; while
// its answer has a Plan or a Lookup, the map draws it in place of its usual things (`useMapView`). A received
// invitation's card is shown the same way, with the invitee's own way on the map, and so is the card after inviting of
// a Quest made from a Plan, opened by its flag or its line, with its Places; the tab bar gives way to each. After
// Onboarding on this phone the first run asks its three things, one card at a time, while nothing else takes the
// bottom (`useFirstRun`).
type MainParts = {
  map: MainMap;
  me: Me;
  layers: MainLayers;
  selection: Selection;
  party: ReturnType<typeof useActivePartyRoom>;
  tutorial: TutorialFlow;
  // The 새내기 가이드's list or a quest's guide is open: it takes the whole map.
  guided: boolean;
  // What the bottom of the map shares with the card at the bottom: the AI's input sliding away while the bar's middle
  // lowers it, which an open card's or the first run's comes down with (P06 ticket 81), and the open card and the one
  // attached as the chat's context (P06 ticket 85).
  atBottom: { away: Away; cardAsk: CardAsk };
  view: MapView;
} & ReturnType<typeof useFramedRoom>;

// Everything the main screen holds, and what its map draws: the everyday map, an answer, or a 새내기 가이드 quest's
// guide.
function useMainParts(): MainParts {
  const inFront = useIsFocused();
  const map = useMainMap();
  const me = useMe(map);
  const layers = useMainLayers(inFront, map, me);
  const { shuttle, cards, ready, chat, route } = layers;
  const selection = useSelection(cards, inFront, me.position !== null, useOffMapFriends());
  const party = useActivePartyRoom();
  useAskedByAddress(ready ? cards : null, map, selection, chat);
  const { tutorial, start } = useMainTutorial(selection, chat);
  // The 새내기 가이드's list or a quest's guide takes the whole map, in the answer frame's two cards (P06 ticket 94).
  const guided = tutorial.guide !== null || tutorial.list !== null;
  const framedRoom = useFramedRoom(selection, layers, me, {
    tutorialStart: start,
    guided,
    tutorialOpen: tutorial.list !== null || tutorial.sheet !== null,
  });
  const overMap = selection.open || framedRoom.framed;
  useGuideGivesWay(guided, overMap, () => {
    tutorial.closeGuide();
    tutorial.closeList();
  });
  const { room, unasked } = framedRoom;
  const routeLines = useRouteLines(shuttle, route);
  const guide = useGuideMap({ flow: tutorial, map, room, me: me.position, route: route.line, overMap });
  const view = useMapView(chat, map, room, { me, ...routeLines, cards, selection, guide }, unasked);
  useReturnedCamera(layers.back, chat.framed, map);
  const away = useLoweredAway(framedRoom.room);
  const cardAsk = useCardAsk(selection, layers.chat.said, layers.chat.framed);
  return { map, me, layers, selection, party, tutorial, guided, view, atBottom: { away, cardAsk }, ...framedRoom };
}

// `eventSheets`: the sheet of the 파티 gathering for an event, which its card's "같이 갈 사람 찾기" opens over the map.
export function MainScreen(): ReactElement {
  const { map, me, layers, selection, party, tutorial, guided, view, atBottom, ...framedRoom } = useMainParts();
  const { stack, shuttle, chat, route } = layers;
  const { unasked, framed, taken, firstRun, room, ...bottom } = framedRoom;
  const eventSheets = useEventSheetsOver();
  const guideRoute = useGuideRoute(tutorial.guide !== null, route);
  return (
    <View style={styles.screen}>
      <View style={styles.stage}>
        <MainMapView {...view} map={map} room={room} />
        <OverMap onStage={bottom.setStage}>
          <Lists hidden={listsHidden(framed || guided)} map={map} room={room} selection={selection} />
          {zoomShown(taken, stack.open, framed || guided) ? <MainZoomControl map={map} me={me} /> : null}
          <LoweredSlide value={atBottom.away.down}>
            <SelectedCard
              chat={chat}
              hidden={guided}
              map={map}
              onActiveParty={party.open}
              onEventParties={eventSheets.open}
              onHeight={bottom.setCardHeight}
              route={route}
              scene={unasked.scene}
              selection={selection}
              shuttleLine={shuttle.line}
            />
            <MapBottom
              {...bottom.heights}
              {...atBottom}
              chat={chat}
              firstRun={firstRun}
              onParty={party.open}
              onRoute={guideRoute}
              room={room}
              stack={stack}
              taken={taken}
              tutorial={tutorial}
              unasked={unasked}
            />
          </LoweredSlide>
        </OverMap>
      </View>
      {party.sheet}
      {eventSheets.sheet}
      <LocationExplanation blocked={me.blocked} onAllow={me.allow} onLater={me.later} visible={me.explaining} />
      <RoomRequestInbox />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.surface },
  // What floats over the map. It ends at the navigation's top.
  stage: { flex: 1 },
  overMap: { position: 'absolute', right: 0, bottom: 0, left: 0, pointerEvents: 'box-none' },
  lists: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  hidden: { display: 'none' },
  // Under the friend panel's glass, which is drawn in the overlay above: kept laid out, but not seen or pressed.
  underPanel: { opacity: 0, pointerEvents: 'none' },
});
