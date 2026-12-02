/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { dismissKeyboard } from '@/hooks/use-keyboard-height';
import { Text } from '@/design-system/scaled-text';
import type { SubQuestContent } from '@/api/room-types';
import type { SubQuest } from '@/api/types';
import { color, FloorButtons, font, Icon, radius, space, TextField } from '@/design-system';
import { rangeWithEnd, type TimeRange } from '@/features/party/time-range';
import { storedEnd } from '@/features/party/making';
import type { PickedPlace } from '@/features/places/picked-place';
import { usePlaceToSend } from '@/features/places/typed-place';
import { pointOf } from '@/features/quests/adapter';
import { DateTimeSheet, whenWords } from '../date-time-sheet';
import { KindTag, usePlaceKind } from '../place-sheet/place-kind';
import { PlaceSheet } from '../place-sheet/place-sheet';
import { usePlaceSheet } from '../place-sheet/use-place-sheet';

interface PlanFormProps {
  // The Sub Quest edited, or null for a new one.
  editing: SubQuest | null;
  // The Quest's day, which the step's time stays on (P06 ticket 180); null lets the time sheet choose it.
  dayAt?: string | null;
  onCancel: () => void;
  // True once it was taken, which closes the form. `where` is the place as the form shows it, for a step not yet sent.
  onSave: (content: SubQuestContent, where: { words: string; picked: PickedPlace | null }) => Promise<boolean>;
}

// The Sub Quest's place as if picked on the map. Words alone were typed, and are named again when sent.
export function pickedOf(subQuest: SubQuest | null): PickedPlace | null {
  const place = subQuest?.place ?? null;
  const position = pointOf(place);
  return place === null || position === null ? null : { placeId: place.placeId, position, words: place.label };
}

// The step's time the form opens on: an old step with a start and no end gets one an hour later, which 수정 saves
// (P06 ticket 88).
export function timeOf(subQuest: SubQuest | null): TimeRange | null {
  const startsAt = subQuest?.startsAt ?? null;
  return startsAt === null ? null : rangeWithEnd(startsAt, subQuest?.endsAt ?? null);
}

// The time 추가 or 수정 sends: the one set, or the step's own as stored when 언제 was left as it was, so that an edit of
// the title alone makes up no end (PR 841's review).
function timeToSave(
  editing: SubQuest | null,
  opened: TimeRange | null,
  time: TimeRange | null,
): Pick<SubQuestContent, 'startsAt' | 'endsAt'> {
  if (time !== opened || editing === null) {
    return { startsAt: time?.startsAt ?? null, endsAt: time?.endsAt ?? null };
  }
  return { startsAt: editing.startsAt, endsAt: storedEnd(editing.startsAt, editing.endsAt) };
}

function contentOf(
  title: string,
  time: Pick<SubQuestContent, 'startsAt' | 'endsAt'>,
  place: SubQuestContent['place'],
): SubQuestContent {
  return { title: title.trim(), ...time, ...(place === undefined ? {} : { place }) };
}

// `언제`: a button with the range chosen, "오늘 15:00–16:00", which closes the keyboard and opens the date·time sheet.
// `icon` goes before the label, as the 파티 form marks its fields.
export function WhenField({
  time,
  onPick,
  icon,
  dayAt = null,
}: {
  time: TimeRange | null;
  onPick: (range: TimeRange) => void;
  icon?: ReactNode;
  dayAt?: string | null;
}): ReactElement {
  const [picking, setPicking] = useState(false);
  const words = time === null ? (dayAt === null ? '날짜·시간 선택' : '시간 선택') : whenWords(time);
  return (
    <View style={styles.field}>
      {icon === undefined ? (
        <Text style={styles.label}>언제</Text>
      ) : (
        <View style={styles.labelRow}>
          {icon}
          <Text style={styles.label}>언제</Text>
        </View>
      )}
      <Pressable
        accessibilityLabel={`언제 ${words}`}
        accessibilityRole="button"
        onPress={() => {
          // The keyboard goes first, so that the sheet is never behind it.
          dismissKeyboard();
          setPicking(true);
        }}
        style={styles.when}
      >
        <Text style={[styles.whenWords, time === null && styles.unset]}>{words}</Text>
        <Icon color={color.inkMuted} name="calendar" size={18} />
      </Pressable>
      <DateTimeSheet
        dayAt={dayAt}
        onClose={() => {
          setPicking(false);
        }}
        onPick={onPick}
        open={picking}
        value={time}
      />
    </View>
  );
}

interface PlaceFieldProps {
  words: string;
  picked: PickedPlace | null;
  onSet: (words: string, picked: PickedPlace | null) => void;
}

// `어디서`: the place's words, or 장소 검색 in grey, with the grey tag of its kind, in a box like `언제`'s. A press
// opens the 파티 form's place sheet, which replaces the place but never removes it.
export function PlaceField({ words, picked, onSet }: PlaceFieldProps): ReactElement {
  const kind = usePlaceKind(words, picked);
  const { open, sheet } = usePlaceSheet(words, onSet);
  const unset = words.trim() === '';
  const shown = unset ? '장소 검색' : words;
  return (
    <View style={styles.field} testID="place-row">
      <Text style={styles.label}>어디서</Text>
      <Pressable
        accessibilityLabel={`어디서 ${shown}`}
        accessibilityRole="button"
        onPress={() => {
          // The keyboard goes first, so that the sheet is never behind it.
          dismissKeyboard();
          open();
        }}
        style={[styles.when, styles.where]}
      >
        <Icon color={unset ? color.inkSubtle : color.inkMuted} name="pin" size={18} />
        <Text numberOfLines={1} style={[styles.whenWords, styles.whereWords, unset && styles.unset]}>
          {shown}
        </Text>
        {kind === null ? null : <KindTag kind={kind} />}
        <Icon color={color.inkSubtle} name="chevronRight" size={16} />
      </Pressable>
      <PlaceSheet sheet={sheet} />
    </View>
  );
}

export const STEP_TITLE_MISSING = '내용을 입력해 주세요';

// The 일정's title field, marked when it was left empty (the owner's phone, 2026-12-02, P06 ticket 197).
export function StepTitleField({
  value,
  marked,
  onChange,
}: {
  value: string;
  marked: boolean;
  onChange: (title: string) => void;
}): ReactElement {
  return (
    <TextField
      error={marked && value.trim() === '' ? STEP_TITLE_MISSING : undefined}
      label="내용"
      maxLength={30}
      onChangeText={onChange}
      placeholder="301동 앞에서 만나기"
      value={value}
    />
  );
}

// Whether an 일정's title is given; an empty one is marked (P06 ticket 197).
export function titled(title: string, mark: (marked: boolean) => void): boolean {
  mark(title.trim() === '');
  return title.trim() !== '';
}

// The room's inline form for a Sub Quest, on a grey box: `내용`, `언제`, `어디서` with the place sheet, `취소` and `추가`
// or `수정`, which waits for the content alone: 언제 and 어디서 may be left out (P06 ticket 83).
export function PlanForm({ editing, dayAt = null, onCancel, onSave }: PlanFormProps): ReactElement {
  const [title, setTitle] = useState(editing?.title ?? '');
  const [opened] = useState(() => timeOf(editing));
  const [time, setTime] = useState(opened);
  const [words, setWords] = useState(editing?.place?.label ?? '');
  const [picked, setPicked] = useState(() => pickedOf(editing));
  const [saving, setSaving] = useState(false);
  const [marked, setMarked] = useState(false);
  const placeToSend = usePlaceToSend();
  const save = (): void => {
    // An 일정 needs its title (the owner's phone, 2026-12-02, P06 ticket 197): 추가 marks it and saves nothing.
    if (!titled(title, setMarked)) {
      return;
    }
    setSaving(true);
    void placeToSend(words, picked)
      .then((place) =>
        onSave(contentOf(title, timeToSave(editing, opened, time), place), { words: words.trim(), picked }),
      )
      .finally(() => {
        setSaving(false);
      });
  };
  return (
    <View style={styles.form}>
      <StepTitleField marked={marked} onChange={setTitle} value={title} />
      <WhenField dayAt={dayAt} onPick={setTime} time={time} />
      <PlaceField
        onSet={(set, place) => {
          setWords(set);
          setPicked(place);
        }}
        picked={picked}
        words={words}
      />
      <View style={styles.buttons}>
        <FloorButtons
          main={{ label: editing === null ? '추가' : '수정', onPress: save, disabled: saving }}
          other={{ label: '취소', onPress: onCancel }}
        />
      </View>
    </View>
  );
}

const FIELD = 50;

const styles = StyleSheet.create({
  form: { gap: 14 },
  field: { gap: space[1] },
  label: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 20, color: color.ink },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  when: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: FIELD,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.md,
    backgroundColor: color.surface,
  },
  whenWords: { fontFamily: font.regular, fontSize: 16, lineHeight: 24, color: color.ink },
  unset: { color: color.inkSubtle },
  // `언제`'s box, with the pin before the words and the tag and the chevron after them.
  where: { justifyContent: 'flex-start', gap: 10 },
  whereWords: { flex: 1, minWidth: 0 },
  buttons: { marginTop: space[1] },
});
