/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import type { ReactElement } from 'react';
import type { LatLng } from '@/api/types';
import type { CardView } from '@/features/map/adapter';
import { useNotReadyToast } from '@/design-system';
import type { PickedEvent } from '@/screens/events/event-sheets';
import { useOpenPartyCreate } from '@/screens/events/use-party-create';
import { useSetQuestDone } from '@/features/quests/use-quest-done';
import { type KeptWay, useCardWay, useKeptWay } from './use-card-way';
import { withSceneAction } from './answer/quest-scene-frame';
import type { ChatSheetControl } from './chat-sheet';
import { ROUTE_PADDING } from './layout';
import { openMenus } from './map-bottom';
import { type MapJoin, useMapJoin } from './map-join';
import { seatStatusTurn } from './library/own-bubbles';
import { useMeet } from './meet-button';
import { CardOrSeen } from './seen-card';
import type { MainMap } from './use-main-map';
import type { QuestScene } from './use-quest-scene';
import type { MainRoute } from './use-route';
import type { Selection } from './use-selection';
import { type GuideCard, useGuideCard } from './tutorial/use-guide-card';
import type { TutorialFlow } from './tutorial/use-tutorial-flow';
import { openCardDetail } from './card-detail';

export interface SelectedCardProps {
  selection: Selection;
  map: MainMap;
  route: MainRoute;
  // The shuttle's line, which "노선 보기" brings into view.
  shuttleLine: readonly LatLng[];
  onActiveParty: () => void;
  // "같이 갈 사람 찾기" of an event that 파티 gather for: their sheet, as the 행사 tab opens it.
  onEventParties: (event: PickedEvent) => void;
  // 좌석 현황 of 관정관's card opens the chat on the app's own turn. No card is shown while the answer frame is.
  chat: ChatSheetControl;
  onHeight: (height: number) => void;
  // The scene of a Quest of the User's own, which its card's "일정 보기" opens in the card's place.
  scene: QuestScene;
  // The 새내기 가이드, whose items' cards add their quests and open their scenes (P06 ticket 172).
  tutorial: TutorialFlow;
}

// What the buttons of the selected thing's card do. "길찾기" draws the way above the card, which stays (P06-189).
// "메뉴 보기" opens the menu panel at the restaurant. 관정관's "좌석 현황" closes the card and opens the chat on the app's
// own turn with its first room's seats card, sending nothing to the Assistant. "노선 보기" brings the shuttle's whole line into view and closes
// the card. "파티 열기" opens a Quest's room, a recruiting 파티's "참여하기" asks to join it in place (`useMapJoin`),
// "같이 갈 사람 찾기" the sheet of the 파티 gathering for the Global
// Event, or 파티 만들기 for it when none does, and a
// Friend's "파티 만들기" 파티 만들기 as 비공개 with the Friend invited. Every other button belongs to another task and says that it is not ready. A
// choice, such as an event at a place, opens its own card.
function usePrimaryPress(
  props: SelectedCardProps,
  join: MapJoin,
  guide: GuideCard,
  routeTo: (card: CardView) => void,
): (card: CardView) => void {
  const { selection, map, shuttleLine, onActiveParty, onEventParties, chat } = props;
  const showNotReady = useNotReadyToast();
  const openPartyCreate = useOpenPartyCreate({ readsAgain: false });
  const onClose = selection.close;
  return (card) => {
    const { primary } = card;
    if (primary === null) {
      return;
    }
    if (primary.action === 'guide-add') {
      guide.add(primary.key);
    } else if (primary.action === 'guide-open') {
      guide.open(primary.key);
    } else if (primary.action === 'menu') {
      openMenus(primary.restaurant);
    } else if (primary.action === 'library-seats') {
      const turn = seatStatusTurn(card.title, card.study?.sectors ?? []);
      onClose();
      if (turn !== null) {
        chat.chat.askOwn(turn.asked, turn.bubble);
      }
    } else if (primary.action === 'shuttle-line') {
      map.fitTo(shuttleLine, ROUTE_PADDING);
      onClose();
    } else if (primary.action === 'room') {
      router.push(`/room/${primary.questId}`);
    } else if (primary.action === 'join') {
      join.ask(primary.questId);
    } else if (primary.action === 'active-party') {
      onActiveParty();
    } else if (primary.action === 'recruit' && primary.recruiting > 0) {
      onEventParties({ id: primary.eventId, title: card.title });
    } else if (primary.action === 'recruit') {
      openPartyCreate(primary.eventId);
    } else if (primary.action === 'private-party') {
      router.push({ pathname: '/party-form', params: { friendId: primary.userId } });
    } else if (primary.action === 'route') {
      // The card stays: the way is drawn above it, and goes with it (P06-189).
      routeTo(card);
    } else {
      showNotReady();
    }
  };
}

// The card of the selected thing, if any, and the join confirmation its 참여하기 opens.
export function ThingCard(props: SelectedCardProps): ReactElement | null {
  const { selection, chat } = props;
  const join = useMapJoin();
  const { shown: card } = selection;
  // Kept here, where the card's hiding under the answer frame does not end it.
  const keptWay = useKeptWay(card?.id ?? null);
  if (card === null || chat.framed || card.kind === 'invitation' || card.kind === 'made-quest') {
    return join.sheet;
  }
  // One per card: the meet asked from a card is dropped with it, as `usePlanAsk` drops an answer by its unmount.
  return <ShownCard {...props} card={card} join={join} keptWay={keptWay} key={card.id} />;
}

// The kinds whose card has a place and a way there, which "길찾기 ›" on its place line starts (P06 ticket 144).
export const ROUTED: ReadonlySet<CardView['kind']> = new Set([
  'global-event',
  'party',
  'shared-quest',
  'dining',
  'study',
  'guide',
  'class',
]);

function ShownCard(props: SelectedCardProps & { card: CardView; join: MapJoin; keptWay: KeptWay }): ReactElement {
  const { selection, chat, onHeight, join, route } = props;
  const guide = useGuideCard(props.tutorial, selection);
  const card = guide.cardOf(props.card);
  const routeTo = useCardWay(route, props.keptWay);
  const press = usePrimaryPress(props, join, guide, routeTo);
  const meet = useMeet(join.cardOf(card), chat);
  const setDone = useSetQuestDone();
  // "완료" closes the card, and the Quest's mark and way leave the map (P06 ticket 190).
  const markDone = (questId: string): void => {
    selection.close();
    setDone({ questId, done: true });
  };
  return (
    <>
      <CardOrSeen
        {...withSceneAction(meet, props.scene, markDone)}
        onDetail={(detail) => {
          if (!guide.onDetail(detail)) {
            openCardDetail(detail);
          }
        }}
        onChoose={selection.select}
        onHeight={onHeight}
        onPrimary={() => {
          press(card);
        }}
        {...(ROUTED.has(card.kind)
          ? {
              onRoute: (): void => {
                routeTo(card);
              },
            }
          : {})}
        selection={selection}
        tabs={selection.tabs}
      />
      {join.sheet}
    </>
  );
}
