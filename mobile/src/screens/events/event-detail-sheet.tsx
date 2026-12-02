/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Fable 5.2  prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import {
  BottomSheet,
  color,
  eventText,
  eventTone,
  FloorButtons,
  FooterFloor,
  InfoBox,
  InfoLine,
  type MoreBelowProps,
  type RowAction,
  SheetScroll,
  space,
  useMoreBelow,
} from '@/design-system';
import type { EventView } from '@/features/events/adapter';
import { OnMapRow } from '../place-map/on-map-row';
import { PlaceWords, usePlaceOnMap } from '../place-map/place-on-map-sheet';
import { type DescriptionLine, descriptionLines } from './description-lines';
import { FavoriteToggle } from './favorite-toggle';

// "파티 찾기/모집", or "모집 중인 파티 {n}" when recruiting Quests the User can join are there for the event, as the row
// counts them: short enough to stand beside "원문 보기" (P06 ticket 59), the sheet it opens offering both.
export function detailPartyWords(recruiting: number): string {
  return recruiting === 0 ? '파티 찾기/모집' : `모집 중인 파티 ${recruiting}`;
}

// A block per line of the text, each run of blank lines one wider gap.
function Description({ lines }: { lines: DescriptionLine[] }): ReactElement {
  return (
    <View testID="event-description">
      {lines.map(({ words, afterBlank }, index) => (
        <Text
          key={index}
          lineBreakStrategyIOS="hangul-word"
          style={[styles.description, { marginTop: index === 0 ? 0 : afterBlank ? PARAGRAPH_GAP : LINE_GAP }]}
        >
          {words}
        </Text>
      ))}
    </View>
  );
}

// The sheet's head: the title and ☆, which stay on top while the rest scrolls.
function Head({ event }: { event: EventView }): ReactElement {
  return (
    <View style={styles.head}>
      <Text accessibilityRole="header" lineBreakStrategyIOS="hangul-word" style={styles.title}>
        {event.title}
      </Text>
      <FavoriteToggle besideLine={eventText.sheetTitle.lineHeight} eventId={event.id} style={styles.favorite} />
    </View>
  );
}

// The time, the place, whose words open it on a small map as a 파티's place does, "지도에서 보기 ›" to the event's card
// on the map for an event with a place (P06-206), and the description.
function Details({
  event,
  scrollProps,
  onMap,
}: {
  event: EventView;
  scrollProps: MoreBelowProps;
  onMap: ((event: EventView) => void) | undefined;
}): ReactElement {
  const lines = descriptionLines(event.description);
  const placeOnMap = usePlaceOnMap();
  return (
    <SheetScroll {...scrollProps} contentContainerStyle={styles.details} style={styles.scroll}>
      <InfoBox>
        <InfoLine icon="clock" name="언제">
          {event.time}
        </InfoLine>
        {event.place === null ? null : (
          <PlaceWords onOpen={placeOnMap.open} point={event.point}>
            {(link) => (
              <InfoLine icon="pin" link={link} name="어디">
                {event.place ?? ''}
              </InfoLine>
            )}
          </PlaceWords>
        )}
      </InfoBox>
      {onMap === undefined || event.place === null ? null : (
        <OnMapRow
          onPress={() => {
            onMap(event);
          }}
        />
      )}
      {lines.length === 0 ? null : <Description lines={lines} />}
      {placeOnMap.sheet}
    </SheetScroll>
  );
}

// The foot's button beside "원문 보기": the 행사 tab's party button, or the Quest form's "이 행사 선택", "이 행사로 바꾸기"
// when another event is chosen, and "행사 빼기" for the event chosen already (P06 ticket 199).
export type SheetAction =
  | { kind: 'party'; onPress: (event: EventView) => void }
  // `chosen`: this event is the form's (행사 빼기), another one is (이 행사로 바꾸기), or none is (이 행사 선택).
  | { kind: 'add'; chosen: 'this' | 'other' | 'none'; onPress: (event: EventView) => void; onRemove: () => void }
  // The event's 파티 the User already holds, which the button opens: "내 파티 열기", "참여 중 열기" (P06 ticket 180).
  | { kind: 'own'; words: string; onPress: (event: EventView) => void };

export const CHOOSE_EVENT = '이 행사 선택';
export const CHANGE_EVENT = '이 행사로 바꾸기';

function actionOf(event: EventView, action: SheetAction): RowAction {
  const press = (): void => {
    action.onPress(event);
  };
  if (action.kind === 'party') {
    return { label: detailPartyWords(event.recruiting), icon: 'users', onPress: press };
  }
  if (action.kind === 'own') {
    return { label: action.words, icon: 'users', onPress: press };
  }
  if (action.chosen === 'this') {
    return { label: '행사 빼기', icon: 'x', onPress: action.onRemove };
  }
  return { label: action.chosen === 'other' ? CHANGE_EVENT : CHOOSE_EVENT, onPress: press };
}

interface ActionsProps {
  event: EventView;
  action?: SheetAction;
  more: boolean;
}

// "원문 보기", which opens the event's page in the browser and is left out without one, and the sheet's action, left
// out where it is given none, on the footer floor. Without either the sheet has no foot.
function Actions({ event, action, more }: ActionsProps): ReactElement | null {
  const { sourceUrl } = event;
  if (sourceUrl === null && action === undefined) {
    return null;
  }
  const page: RowAction | null =
    sourceUrl === null
      ? null
      : {
          label: '원문 보기',
          icon: 'globe',
          onPress: () => {
            void Linking.openURL(sourceUrl);
          },
        };
  return (
    <FooterFloor more={more}>
      <FloorButtons main={action === undefined ? null : actionOf(event, action)} other={page} />
    </FooterFloor>
  );
}

interface EventDetailSheetProps {
  event: EventView | null;
  onClose: () => void;
  // Left out in a Quest's room, whose User is in a 파티 for the event already: the sheet then has only "원문 보기".
  action?: SheetAction;
  // "지도에서 보기 ›", where the screen that opened the sheet can show the event on the map.
  onMap?: (event: EventView) => void;
}

function Body({
  event,
  action,
  onMap,
}: {
  event: EventView;
  action?: SheetAction;
  onMap?: (event: EventView) => void;
}): ReactElement {
  const floor = useMoreBelow();
  return (
    <View style={styles.body}>
      <Details event={event} onMap={onMap} scrollProps={floor.scrollProps} />
      <Actions action={action} event={event} more={floor.more} />
    </View>
  );
}

// The `EventsDetail` frame: an event in a sheet, with its time and place, its description, "원문 보기" and the button
// of the screen that opened it. The title stays on top; the time, the place and the description scroll when the
// description is long, the buttons staying under them.
export function EventDetailSheet({ event, onClose, action, onMap }: EventDetailSheetProps): ReactElement {
  return (
    <BottomSheet
      head={event === null ? undefined : <Head event={event} />}
      label={event?.title ?? '행사'}
      onClose={onClose}
      open={event !== null}
      testID="event-detail"
    >
      {event === null ? null : <Body action={action} event={event} onMap={onMap} />}
    </BottomSheet>
  );
}

// The `EventsDetail` frame's measures that the design system's 4-point steps do not hold: the gaps and padding of the
// time and place box, how far the ☆'s touch area reaches past the title's corner, and the description's gaps between
// lines and across blank lines (ticket 14).
const LINE_GAP = 7;
const PARAGRAPH_GAP = 14;

const styles = StyleSheet.create({
  body: { flexShrink: 1 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  details: { gap: space[4], paddingHorizontal: space[5] },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2] },
  title: { ...eventText.sheetTitle, flex: 1, minWidth: 0, color: color.ink },
  favorite: { marginRight: -10 },
  description: { ...eventText.description, color: eventTone.words },
});
