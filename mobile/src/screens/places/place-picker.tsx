/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, useState } from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { placesQuery } from '@/api/queries';
import type { Place } from '@/api/types';
import {
  color,
  ErrorState,
  font,
  FullScreenPanel,
  Icon,
  LoadingState,
  radius,
  SearchField,
  space,
  text,
} from '@/design-system';
import { usePlaceSearch } from '@/features/places/use-place-search';

interface PlacePickerProps {
  // The id of the Place chosen before, which the list checks.
  picked: string | null;
  // A press on a row: the caller closes the picker.
  onPick: (place: Place) => void;
  onClose: () => void;
}

const NO_MATCH_HINT = '건물 이름이나 동 번호로 다시 찾아 보세요';

// The list of Places, or the search's once the User stopped typing. The previous list stays while the next is asked.
function usePlaces(words: string): { places: Place[] | undefined; asked: string; isError: boolean; retry: () => void } {
  const { asked, found } = usePlaceSearch(words);
  const all = useQuery(placesQuery);
  const shown = asked === '' ? all : found;
  return {
    places: shown.data,
    asked,
    isError: shown.isError,
    retry: (): void => {
      void shown.refetch();
    },
  };
}

function PlaceRow({ place, chosen, onPress }: { place: Place; chosen: boolean; onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={place.number === null ? place.name : `${place.name} ${place.number}동`}
      accessibilityRole="button"
      accessibilityState={{ selected: chosen }}
      onPress={onPress}
      style={({ pressed }): StyleProp<ViewStyle> => [styles.row, pressed && styles.pressed]}
    >
      <Icon color={color.inkFaint} name="pin" size={20} />
      <View style={styles.words}>
        <Text numberOfLines={1} style={styles.name}>
          {place.name}
        </Text>
        {place.number === null ? null : <Text style={styles.number}>{`${place.number}동`}</Text>}
      </View>
      {chosen ? <Icon color={color.snuBlue} name="check" size={18} /> : null}
    </Pressable>
  );
}

function NoMatch({ words }: { words: string }): ReactElement {
  return (
    <View style={styles.none}>
      <View style={styles.noneIcon}>
        <Icon color={color.inkFaint} name="search" size={26} />
      </View>
      <Text style={styles.noneTitle}>{`‘${words}’에 맞는 장소가 없어요`}</Text>
      <Text style={styles.noneHint}>{NO_MATCH_HINT}</Text>
    </View>
  );
}

// 장소 선택, the `PlacePickerClass` frame: a screen over the timetable's class form, with the Places of the campus and a
// search. Android's back closes it.
export function PlacePicker({ picked, onPick, onClose }: PlacePickerProps): ReactElement {
  const [words, setWords] = useState('');
  const { places, asked, isError, retry } = usePlaces(words);
  let body: ReactElement;
  if (places === undefined) {
    body = isError ? <ErrorState onRetry={retry} /> : <LoadingState />;
  } else if (places.length === 0 && asked !== '') {
    body = <NoMatch words={asked} />;
  } else {
    body = (
      <View accessibilityLabel="장소 목록" style={styles.list}>
        {places.map((place) => (
          <PlaceRow
            chosen={place.id === picked}
            key={place.id}
            onPress={() => {
              onPick(place);
            }}
            place={place}
          />
        ))}
      </View>
    );
  }
  return (
    <View style={StyleSheet.absoluteFill}>
      <FullScreenPanel
        inner
        leave={{ kind: 'back', onPress: onClose }}
        title="장소 선택"
        under={
          <View style={styles.search}>
            <SearchField
              clearLabel="검색어 지우기"
              label="장소 검색"
              onChangeText={setWords}
              placeholder="건물 이름, 동 번호"
              value={words}
            />
          </View>
        }
      >
        {body}
      </FullScreenPanel>
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    paddingTop: space[1],
    paddingBottom: space[3],
    paddingHorizontal: space[4],
    borderBottomWidth: 1,
    borderBottomColor: color.border,
    backgroundColor: color.surface,
  },
  list: { paddingHorizontal: space[4] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 56,
    borderBottomWidth: 1,
    borderBottomColor: color.border,
  },
  pressed: { backgroundColor: color.blue50 },
  words: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'baseline', gap: space[2] },
  name: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 16, lineHeight: 22, color: color.ink },
  number: { fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  none: { alignItems: 'center', gap: space[3], paddingTop: 72, paddingHorizontal: space[8] },
  noneIcon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: color.surfaceSubtle,
  },
  noneTitle: { fontFamily: font.semiBold, fontSize: 17, lineHeight: 24, textAlign: 'center', color: color.ink },
  noneHint: { ...text.label, fontFamily: font.regular, textAlign: 'center', color: color.inkMuted },
});
