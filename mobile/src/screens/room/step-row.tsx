/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, font, Icon, type IconName, radius, space } from '@/design-system';
import type { PointOnMap } from '@/features/places/point-on-map';
import { PlaceWords } from '../place-map/place-on-map-sheet';

// A step of 일정 as the room and 파티 만들기 list it (P06 ticket 83): its clock, its time or 시간 미정, its 내용, its place
// or 장소 미정, and the Leader's edit and remove.

interface SmallButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
}

function SmallButton({ icon, label, onPress }: SmallButtonProps): ReactElement {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={space[2]}
      onPress={onPress}
      style={styles.small}
    >
      <Icon color={color.inkFaint} name={icon} size={15} />
    </Pressable>
  );
}

const NO_TIME = '시간 미정';
const NO_PLACE = '장소 미정';

export interface StepRowProps {
  // "17:40", "18:00–20:00", or "" for none.
  time: string;
  title: string;
  // The place's words, or "" for none.
  place: string;
  // Orange, the step now or next.
  next?: boolean;
  // Grey, a step behind.
  over?: boolean;
  // A place picked on the map, which opens it on a small map (P06 ticket 27).
  link?: { point: PointOnMap | null; onOpen: (point: PointOnMap) => void };
  // Edit and remove, or neither.
  controls?: { onEdit: () => void; onRemove: () => void } | null;
}

function PlaceLine({ place, link }: Pick<StepRowProps, 'place' | 'link'>): ReactElement {
  if (place === '') {
    return <Text style={[styles.place, styles.unset]}>{NO_PLACE}</Text>;
  }
  if (link === undefined) {
    return <Text style={styles.place}>{place}</Text>;
  }
  return (
    <PlaceWords onOpen={link.onOpen} point={link.point}>
      {(linked) => <Text style={[styles.place, linked && styles.link]}>{place}</Text>}
    </PlaceWords>
  );
}

export function StepRow({
  time,
  title,
  place,
  next = false,
  over = false,
  link,
  controls = null,
}: StepRowProps): ReactElement {
  return (
    <View style={[styles.step, over && styles.over]} testID="plan-step">
      <Icon color={next ? color.party : color.inkFaint} name="clock" size={18} />
      <View style={styles.words}>
        <Text style={[styles.time, next && styles.nextTime, time === '' && styles.unset]}>
          {time === '' ? NO_TIME : time}
        </Text>
        <Text style={styles.what}>{title}</Text>
        <PlaceLine link={link} place={place} />
      </View>
      {controls === null ? null : (
        <>
          <SmallButton icon="edit" label="일정 수정" onPress={controls.onEdit} />
          <SmallButton icon="x" label="일정 삭제" onPress={controls.onRemove} />
        </>
      )}
    </View>
  );
}

// The steps one under the other, or 일정 없음 on a grey box.
export function StepList({ empty, children }: { empty: boolean; children: ReactNode }): ReactElement {
  return (
    <View style={styles.steps}>
      {empty ? <Text style={styles.empty}>일정 없음</Text> : null}
      {children}
    </View>
  );
}

// `+ 추가` at the end of 일정's title.
export function AddButton({ onPress }: { onPress: () => void }): ReactElement {
  return (
    <Pressable accessibilityLabel="일정 추가" accessibilityRole="button" onPress={onPress} style={styles.add}>
      <Icon color={color.snuBlue} name="plus" size={14} />
      <Text style={styles.addWords}>추가</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  unset: { color: color.inkSubtle },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    height: 36,
    paddingHorizontal: space[3],
    borderRadius: radius.full,
    backgroundColor: color.blue50,
  },
  addWords: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 18, color: color.snuBlue },
  empty: {
    padding: space[4],
    borderRadius: radius.md,
    backgroundColor: color.surfaceSubtle,
    fontFamily: font.medium,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: color.inkFaint,
  },
  steps: { gap: space[4] },
  step: { flexDirection: 'row', gap: space[3] },
  over: { opacity: 0.45 },
  words: { flex: 1 },
  time: { fontFamily: font.bold, fontSize: 12, lineHeight: 16, color: color.inkMuted },
  nextTime: { color: color.party },
  what: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  place: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.inkMuted },
  // A place picked on the map, which opens it, in the 행사 line's blue (P06 ticket 27).
  link: { color: color.blue600 },
  small: { alignItems: 'center', justifyContent: 'center', width: 32, height: 32 },
});
