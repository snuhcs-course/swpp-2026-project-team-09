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
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useIsFocused } from 'expo-router';
import { type ReactElement, type ReactNode, useMemo } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, SurfaceBehind } from '@/design-system';
import type { ShuttleLayer } from '@/features/shuttle/use-shuttle';
import { useEventSheetsOver } from '@/screens/events/event-sheets';
import { FriendList } from './friend-list';
import { OffMapFriendCard, useOffMapFriends } from './friend-profile';
import type { Room } from './layout';
import { LocationExplanation } from './location-explanation';
import { MainMapView } from './main-map-view';
import { type Away, LoweredSlide, useLoweredAway } from './lowered-away';
import { type CardAsk, useCardAsk } from './use-card-ask';
import { MapBottom, type Taken } from './map-bottom';
import { MyCard } from './my-card';
import { PlaceCard } from './place-card';
import { QuestList } from './quest-list';
import { RoomRequestInbox } from './room-consent';
import { type MainLayers, useMainLayers } from './use-main-layers';
import { type MainMap, useMainMap } from './use-main-map';
import { type Me, useMe } from './use-me';
import { useCardRoute } from './route-with-card';
import { useActivePartyRoom } from './use-active-party-room';
import { useMapCovered } from './map-cover';
import { useAskedByAddress } from './use-asked-card';
import type { MainRoute } from './use-route';
import { type Everyday, type MapView, useMapView } from './use-map-view';
import { useFramedRoom } from './use-room';
import { type Selection, useSelection } from './use-selection';
import { useGuideRoute } from './tutorial/use-guide-route';
import type { TutorialFlow } from './tutorial/use-tutorial-flow';
import { useMainTutorial } from './tutorial/use-main-tutorial';
import { useGuideGivesWay } from './tutorial/use-guide-flow';
import { guideRoutePadding, useGuideMap } from './tutorial/use-guide-map';
import { type SelectedCardProps, ThingCard } from './thing-card';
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
  return props.scene.shown || props.chat.recruiting.shown ? null : <ThingCard {...props} />;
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
  const lines = useMemo(() => [...shuttle.lines, ...route.lines], [shuttle.lines, route.lines]);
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
  // The route as the open card asks for it: kept with the card and fitted above it (P06-189).
  cardRoute: MainRoute;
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
  const { tutorial, start } = useMainTutorial(selection, chat, cards, map);
  // The 새내기 가이드's list or a quest's guide takes the whole map, in the answer frame's two cards (P06 ticket 94).
  const guided = tutorial.guide !== null || tutorial.list !== null;
  const framedRoom = useFramedRoom(selection, layers, me, {
    tutorialStart: start,
    guided,
    tutorialOpen: tutorial.list !== null || tutorial.sheet !== null,
  });
  const overMap = selection.open || framedRoom.framed;
  const { room, unasked } = framedRoom;
  useGuideGivesWay(guided, overMap, tutorial.closeAll);
  const routeLines = useRouteLines(shuttle, route);
  const guide = useGuideMap({ flow: tutorial, map, room, me: me.position, route: route.line, overMap });
  const view = useMapView(chat, map, room, { me, ...routeLines, cards, selection, guide }, unasked);
  const away = useLoweredAway(framedRoom.room);
  const cardAsk = useCardAsk(selection, layers.chat.said, layers.chat.framed, tutorial.tutorial?.quests);
  const cardRoute = useCardRoute(layers.route, selection, room);
  return {
    map,
    me,
    layers,
    selection,
    party,
    tutorial,
    guided,
    view,
    atBottom: { away, cardAsk },
    cardRoute,
    ...framedRoom,
  };
}

// What stands over the whole screen: the explanation before the location is asked for, and a room request that came.
function OverStage({ me }: { me: ReturnType<typeof useMainParts>['me'] }): ReactElement {
  return (
    <>
      <LocationExplanation blocked={me.blocked} onAllow={me.allow} onLater={me.later} visible={me.explaining} />
      <RoomRequestInbox />
    </>
  );
}

// `eventSheets`: the sheet of the 파티 gathering for an event, which its card's "같이 갈 사람 찾기" opens over the map.
function MainStage(): ReactElement {
  const { map, me, layers, selection, party, tutorial, guided, view, atBottom, cardRoute, ...framedRoom } =
    useMainParts();
  const { stack, shuttle, chat, route } = layers;
  const { unasked, framed, taken, firstRun, room, ...bottom } = framedRoom;
  const eventSheets = useEventSheetsOver();
  const guideRoute = useGuideRoute(tutorial.guide !== null, route, guideRoutePadding(useSafeAreaInsets().bottom));
  return (
    <View style={styles.screen}>
      <View style={styles.stage}>
        <MainMapView {...view} map={map} room={room} />
        <OverMap onStage={bottom.setStage}>
          <Lists hidden={listsHidden(framed || guided)} map={map} room={room} selection={selection} />
          <LoweredSlide value={atBottom.away.down}>
            {zoomShown(taken, stack.open, framed || guided) ? <MainZoomControl map={map} me={me} /> : null}
            <SelectedCard
              chat={chat}
              hidden={guided}
              map={map}
              onActiveParty={party.open}
              onEventParties={eventSheets.open}
              onHeight={bottom.setCardHeight}
              route={cardRoute}
              scene={unasked.scene}
              tutorial={tutorial}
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
      <OverStage me={me} />
    </View>
  );
}

// The main screen: every sheet it opens, the event's, a time's or the Party's, is drawn on glass over the map (P06-183).
export function MainScreen(): ReactElement {
  return (
    <SurfaceBehind value="map">
      <MainStage />
    </SurfaceBehind>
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
