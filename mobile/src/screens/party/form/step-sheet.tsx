/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import {
  BottomSheet,
  color,
  FloorButtons,
  font,
  FooterFloor,
  SheetScroll,
  SheetTitle,
  space,
  useMoreBelow,
} from '@/design-system';
import type { TimeRange } from '@/features/party/time-range';
import type { PickedPlace } from '@/features/places/picked-place';
import { StepTitleField, titled, WhenField } from '../../room/plan-form';
import { WhereField } from '../../place-sheet/where-field';

// What an 일정's sheet holds: its 내용, 언제 and 어디서.
export interface StepFields {
  title: string;
  time: TimeRange | null;
  words: string;
  picked: PickedPlace | null;
}

export const REMOVE_STEP = '삭제';

interface StepSheetProps {
  // Null while the sheet is shut; else what it opens with.
  start: StepFields | null;
  adding: boolean;
  // The Quest's day, which the step's time stays on; null lets the time sheet choose it.
  dayAt: string | null;
  // The red 삭제 at the head's right, for a step that may go; null for one that stays.
  onRemove: (() => void) | null;
  onSave: (fields: StepFields) => void;
  onClose: () => void;
}

function Head({ name, onRemove }: { name: string; onRemove: (() => void) | null }): ReactElement {
  return (
    <View style={styles.head}>
      <SheetTitle>{name}</SheetTitle>
      {onRemove === null ? null : (
        <Pressable
          accessibilityLabel="일정 삭제"
          accessibilityRole="button"
          hitSlop={space[3]}
          onPress={onRemove}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.remove}>{REMOVE_STEP}</Text>
        </Pressable>
      )}
    </View>
  );
}

function Fields({
  start,
  adding,
  dayAt,
  onSave,
  onClose,
}: Omit<StepSheetProps, 'start' | 'onRemove'> & {
  start: StepFields;
}): ReactElement {
  const [title, setTitle] = useState(start.title);
  const [time, setTime] = useState(start.time);
  const [where, setWhere] = useState({ words: start.words, picked: start.picked });
  const [marked, setMarked] = useState(false);
  const floor = useMoreBelow();
  return (
    <>
      <SheetScroll {...floor.scrollProps} keyboardShouldPersistTaps="handled" style={styles.scroll}>
        <View style={styles.sheet}>
          <StepTitleField marked={marked} onChange={setTitle} value={title} />
          <WhenField dayAt={dayAt} onPick={setTime} time={time} />
          <WhereField
            onSet={(words, picked) => {
              setWhere({ words, picked });
            }}
            picked={where.picked}
            words={where.words}
          />
        </View>
      </SheetScroll>
      <FooterFloor more={floor.more}>
        <FloorButtons
          main={{
            label: adding ? '추가' : '수정',
            onPress: () => {
              if (!titled(title, setMarked)) {
                return;
              }
              onSave({ title: title.trim(), time, ...where });
              onClose();
            },
          }}
          other={{ label: '취소', onPress: onClose }}
        />
      </FooterFloor>
    </>
  );
}

// 일정 추가 or 일정 수정 of the form (P06 ticket 199): 내용, 언제 and 어디서, then 취소 and 추가 or 수정; a step that may
// go has a red 삭제 at the head's right, which takes it away at once.
export function StepSheet({ start, adding, dayAt, onRemove, onSave, onClose }: StepSheetProps): ReactElement {
  const name = adding ? '일정 추가' : '일정 수정';
  return (
    <BottomSheet
      head={
        <Head
          name={name}
          onRemove={
            onRemove === null
              ? null
              : () => {
                  onClose();
                  onRemove();
                }
          }
        />
      }
      label={name}
      onClose={onClose}
      open={start !== null}
      testID="step-sheet"
    >
      {start === null ? null : <Fields adding={adding} dayAt={dayAt} onClose={onClose} onSave={onSave} start={start} />}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] },
  remove: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.danger },
  pressed: { opacity: 0.6 },
  sheet: { gap: 14, paddingHorizontal: space[5] },
  scroll: { flexShrink: 1 },
});
