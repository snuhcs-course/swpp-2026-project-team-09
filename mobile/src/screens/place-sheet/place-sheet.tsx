/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { Place } from '@/api/types';
import {
  BottomSheet,
  color,
  FloorButtons,
  FooterFloor,
  font,
  Icon,
  radius,
  SearchField,
  SheetScroll,
  SheetTitle,
  space,
  TextField,
  useMoreBelow,
} from '@/design-system';
import type { PickedPlace } from '@/features/places/picked-place';
import { usePlaceSearch } from '@/features/places/use-place-search';
import { SmallMap, usePlaceLine } from './place-line';
import type { PlaceSheetState } from './use-place-sheet';

export const PLACE_NAME = '장소 이름';
export const PLACE_WAYS = '학교 건물은 검색으로, 그 밖의 곳은 지도에서 골라요.';
export const PLACE_NAME_HINT = '정문 앞 벤치';
// The most a place's name holds (the main server's `labelSchema`).
const NAME_MOST = 50;
const MAP_HEIGHT = 120;

// "제1공학관 301동", as the map view names a Place.
export function placeWords({ name, number }: Place): string {
  return number === null ? name : `${name} ${number}동`;
}

// The buildings found for the words, none before anything is typed.
function useFound(words: string): Place[] {
  const { asked, found } = usePlaceSearch(words);
  return asked === '' ? [] : (found.data ?? []);
}

// The name with the typed words in bold, where it holds them.
function Named({ name, words }: { name: string; words: string }): ReactElement {
  const at = words === '' ? -1 : name.indexOf(words);
  if (at < 0) {
    return <Text style={styles.name}>{name}</Text>;
  }
  return (
    <Text numberOfLines={1} style={styles.name}>
      {name.slice(0, at)}
      <Text style={styles.matched}>{words}</Text>
      {name.slice(at + words.length)}
    </Text>
  );
}

interface RowProps {
  label: string;
  onPress: () => void;
  // Before the words: the building's number, or an icon.
  lead: ReactNode;
  children: ReactNode;
  end?: ReactNode;
}

function Row({ label, onPress, lead, children, end }: RowProps): ReactElement {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }): StyleProp<ViewStyle> => [styles.row, pressed && styles.pressed]}
    >
      {lead}
      <View style={styles.rowWords}>{children}</View>
      {end}
    </Pressable>
  );
}

// The buildings found, each with its number; a press chooses one.
function BuildingRows({ sheet, found }: { sheet: PlaceSheetState; found: readonly Place[] }): ReactElement {
  const typed = sheet.search.trim();
  return (
    <View accessibilityLabel="장소 목록" style={styles.list}>
      {found.map((place) => (
        <Row
          key={place.id}
          label={placeWords(place)}
          lead={
            place.number === null ? null : (
              <View style={styles.number}>
                <Text style={styles.numberWords}>{place.number}</Text>
              </View>
            )
          }
          onPress={() => {
            const position = { latitude: place.latitude, longitude: place.longitude };
            sheet.onChoose({ placeId: place.id, position, words: placeWords(place) });
          }}
        >
          <Named name={place.name} words={typed} />
        </Row>
      ))}
    </View>
  );
}

function MapRow({ onMap }: { onMap: () => void }): ReactElement {
  return (
    <View style={styles.list}>
      <Row
        end={<Icon color={color.inkSubtle} name="chevronRight" size={16} />}
        label="지도에서 고르기"
        lead={
          <View style={styles.lead}>
            <Icon color={color.snuBlue} name="map" size={18} />
          </View>
        }
        onPress={onMap}
      >
        <Text style={styles.mapWords}>지도에서 고르기</Text>
      </Row>
    </View>
  );
}

// The place chosen: the small map with its pin, and where it is, "지도에서 고른 곳 · 301동 근처", with 다시 고르기.
function Chosen({ picked, name, onAgain }: { picked: PickedPlace; name: string; onAgain: () => void }): ReactElement {
  const line = usePlaceLine(picked);
  return (
    <View style={styles.chosen} testID="place-chosen">
      <SmallMap height={MAP_HEIGHT} label={name === '' ? picked.words : name} picked={picked} />
      <View style={styles.lineRow}>
        <Text numberOfLines={1} style={styles.line}>
          {line}
        </Text>
        <Pressable accessibilityRole="button" hitSlop={space[2]} onPress={onAgain}>
          <Text style={styles.again}>다시 고르기</Text>
        </Pressable>
      </View>
    </View>
  );
}

// What the sheet's body shows above 장소 이름: the buildings found while words are searched, with 지도에서 고르기 under
// them, else the place chosen, else 지도에서 고르기.
function Choosing({ sheet }: { sheet: PlaceSheetState }): ReactElement {
  const found = useFound(sheet.search);
  if (sheet.search.trim() !== '' && found.length > 0) {
    return (
      <>
        <BuildingRows found={found} sheet={sheet} />
        <MapRow onMap={sheet.onMap} />
      </>
    );
  }
  if (sheet.choice !== null) {
    return <Chosen name={sheet.name} onAgain={sheet.onAgain} picked={sheet.choice} />;
  }
  return <MapRow onMap={sheet.onMap} />;
}

// 장소 (P06 ticket 199), the place sheet of an 일정's 어디서: the search of the buildings, or a point of the map, with
// where it is on a small map; then 장소 이름, a building's own name, which the User may change, or the User's words for
// a point or for a place with no choice at all; then 이 장소로 정하기, which waits for a name.
export function PlaceSheet({ sheet }: { sheet: PlaceSheetState }): ReactElement {
  const floor = useMoreBelow(sheet.open);
  return (
    <BottomSheet
      head={
        <View style={styles.headBlock}>
          <SheetTitle>장소</SheetTitle>
          <SearchField
            clearLabel="검색어 지우기"
            label="장소 검색"
            onChangeText={sheet.onSearch}
            placeholder="건물이나 장소 이름"
            value={sheet.search}
          />
        </View>
      }
      label="장소"
      onClose={sheet.onClose}
      open={sheet.open}
    >
      <View style={styles.body}>
        <SheetScroll
          {...floor.scrollProps}
          contentContainerStyle={styles.side}
          keyboardShouldPersistTaps="handled"
          style={styles.scroll}
        >
          <View style={styles.parts}>
            <Choosing sheet={sheet} />
            <TextField
              label={PLACE_NAME}
              maxLength={NAME_MOST}
              onChangeText={sheet.onName}
              placeholder={PLACE_NAME_HINT}
              value={sheet.name}
            />
            <Text style={styles.ways}>{PLACE_WAYS}</Text>
          </View>
        </SheetScroll>
        <FooterFloor more={floor.more}>
          <FloorButtons
            main={{ label: '이 장소로 정하기', onPress: sheet.onConfirm, disabled: sheet.name.trim() === '' }}
          />
        </FooterFloor>
      </View>
    </BottomSheet>
  );
}

const LEAD = 34;

const styles = StyleSheet.create({
  body: { flexShrink: 1 },
  side: { paddingHorizontal: space[5] },
  headBlock: { gap: space[3] },
  scroll: { flexShrink: 1 },
  parts: { gap: space[3] },
  list: { overflow: 'hidden', borderWidth: 1, borderColor: color.border, borderRadius: radius.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 48,
    paddingVertical: space[2],
    paddingHorizontal: space[3],
    borderBottomWidth: 1,
    borderBottomColor: color.border,
    marginBottom: -1,
  },
  pressed: { backgroundColor: color.blue50 },
  lead: { width: LEAD, alignItems: 'center' },
  number: {
    minWidth: LEAD,
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: color.blue50,
  },
  numberWords: { fontFamily: font.bold, fontSize: 12, lineHeight: 16, color: color.snuBlue },
  rowWords: { flex: 1, minWidth: 0 },
  name: { flexShrink: 1, fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink },
  matched: { fontFamily: font.bold, color: color.snuBlue },
  mapWords: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.snuBlue },
  chosen: { gap: space[2] },
  lineRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  line: { flex: 1, minWidth: 0, fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: color.inkMuted },
  again: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 18, color: color.blue600 },
  ways: { fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: color.inkMuted },
});
