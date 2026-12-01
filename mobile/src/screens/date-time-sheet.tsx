/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-07  Fable 5.1  prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type RefObject, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import {
  BottomSheet,
  color,
  DayTile,
  FloorButtons,
  FooterFloor,
  font,
  radius,
  SheetTitle,
  space,
} from '@/design-system';
import { now } from '@/clock';
import {
  canChoose,
  canChooseHour,
  clockWords,
  HOUR_MINUTES,
  type RangeChoice,
  rangeOf,
  rangeWords,
  STEP_MINUTES,
  type Side,
  type StoredTime,
  type TimeRange,
  choiceOf as openingChoice,
  withEnd,
  withStart,
} from '@/features/party/time-range';
import { koreaDayOfMonth, koreaInstant, koreaWeekday, koreaWeekdayName } from '@/korea-time';

interface DateTimeSheetProps {
  open: boolean;
  // `언제` when left out.
  title?: string;
  // The step's time when it opens, or null for the next whole hour to an hour later.
  value: StoredTime | null;
  onClose: () => void;
  onPick: (range: TimeRange) => void;
}

const DAYS = 21;
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const MINUTES = Array.from({ length: HOUR_MINUTES / STEP_MINUTES }, (_, step) => step * STEP_MINUTES);

function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

// "오늘 15:00–16:00", "내일 15:00–16:00", "10월 8일 (목) 15:00–16:00": what a form's time row shows for a step.
export function whenWords(range: TimeRange): string {
  return rangeWords(range, now());
}

function dayTop(day: number, date: Date): string {
  if (day === 0) {
    return '오늘';
  }
  return day === 1 ? '내일' : koreaWeekdayName(date);
}

interface CellProps {
  label: string;
  selected: boolean;
  // An end at or before the start: faint, and no press.
  disabled: boolean;
  onPress: () => void;
}

function Cell({ label, selected, disabled, onPress }: CellProps): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.cell, styles.cellLine, selected && styles.selected]}
    >
      <Text style={[styles.cellWords, selected && styles.selectedWords, disabled && styles.faint]}>{label}</Text>
    </Pressable>
  );
}

// The 21 days from today, in a row that scrolls, as 메뉴's day strip draws them.
function Days({ today, day, onDay }: { today: Date; day: number; onDay: (day: number) => void }): ReactElement {
  return (
    <ScrollView contentContainerStyle={styles.days} horizontal showsHorizontalScrollIndicator={false}>
      {Array.from({ length: DAYS }, (_, each) => {
        const date = koreaInstant(today, each, 12, 0);
        const top = dayTop(each, date);
        return (
          <DayTile
            date={koreaDayOfMonth(date)}
            key={each}
            label={`${top} ${String(koreaDayOfMonth(date))}`}
            onPress={() => {
              onDay(each);
            }}
            selected={each === day}
            top={top}
            weekday={koreaWeekday(date)}
          />
        );
      })}
    </ScrollView>
  );
}

interface SidesProps {
  choice: RangeChoice;
  side: Side;
  onSide: (side: Side) => void;
}

// "15:00 → 16:00": the side the lists set is the pale pill, and a press on the other moves it there.
function Sides({ choice, side, onSide }: SidesProps): ReactElement {
  const pill = (which: Side, minutes: number): ReactElement => (
    <Pressable
      accessibilityLabel={`${which === 'start' ? '시작' : '끝'} ${clockWords(minutes)}`}
      accessibilityRole="button"
      accessibilityState={{ selected: side === which }}
      hitSlop={space[2]}
      onPress={() => {
        onSide(which);
      }}
      style={[styles.side, side === which && styles.sideOn]}
      testID={`when-${which}`}
    >
      <Text style={[styles.sideWords, side === which && styles.sideWordsOn]}>{clockWords(minutes)}</Text>
    </Pressable>
  );
  return (
    <View style={styles.sides}>
      {pill('start', choice.start)}
      <Text style={styles.arrow}>→</Text>
      {pill('end', choice.end)}
    </View>
  );
}

// Where a list stands: its selected cell in the middle, as near as the list's ends allow.
function offsetAt(index: number): { x: number; y: number } {
  return { x: 0, y: Math.max(0, index * CELL_HEIGHT - (LIST_HEIGHT - CELL_HEIGHT) / 2) };
}

interface TimesProps {
  choice: RangeChoice;
  side: Side;
  onSet: (minutes: number) => void;
}

// The two lists, which scroll smoothly to the other side's value when the pill moves.
function useListsFollowSide(
  side: Side,
  hour: number,
  minute: number,
): { hours: RefObject<ScrollView | null>; minutes: RefObject<ScrollView | null> } {
  const hours = useRef<ScrollView>(null);
  const minutes = useRef<ScrollView>(null);
  const shownSide = useRef(side);
  useEffect(() => {
    if (shownSide.current === side) {
      return;
    }
    shownSide.current = side;
    hours.current?.scrollTo({ ...offsetAt(hour), animated: true });
    minutes.current?.scrollTo({ ...offsetAt(MINUTES.indexOf(minute)), animated: true });
  }, [side, hour, minute]);
  return { hours, minutes };
}

// The hours and the minutes of the side set, side by side. A move to the other side scrolls them to its value.
function Times({ choice, side, onSet }: TimesProps): ReactElement {
  const value = side === 'start' ? choice.start : choice.end;
  const hour = Math.floor(value / HOUR_MINUTES);
  const minute = value % HOUR_MINUTES;
  const { hours, minutes } = useListsFollowSide(side, hour, minute);
  return (
    <View style={styles.lists}>
      <ScrollView accessibilityLabel="시" contentOffset={offsetAt(hour)} ref={hours} style={styles.list}>
        {HOURS.map((each) => (
          <Cell
            disabled={!canChooseHour(choice, side, each)}
            key={each}
            label={`${twoDigits(each)}시`}
            onPress={() => {
              onSet(each * HOUR_MINUTES + minute);
            }}
            selected={each === hour}
          />
        ))}
      </ScrollView>
      <ScrollView
        accessibilityLabel="분"
        contentOffset={offsetAt(MINUTES.indexOf(minute))}
        ref={minutes}
        style={styles.list}
      >
        {MINUTES.map((each) => (
          <Cell
            disabled={!canChoose(choice, side, hour * HOUR_MINUTES + each)}
            key={each}
            label={`${twoDigits(each)}분`}
            onPress={() => {
              onSet(hour * HOUR_MINUTES + each);
            }}
            selected={each === minute}
          />
        ))}
      </ScrollView>
    </View>
  );
}

interface Choosing {
  choice: RangeChoice;
  side: Side;
  setDay: (day: number) => void;
  setSide: (side: Side) => void;
  set: (minutes: number) => void;
}

// The choice, from `value` each time the sheet opens, with the start being set.
function useChoosing(open: boolean, value: StoredTime | null, today: Date): Choosing {
  const [choice, setChoice] = useState(() => openingChoice(value, today, DAYS));
  const [side, setSide] = useState<Side>('start');
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setChoice(openingChoice(value, today, DAYS));
      setSide('start');
    }
  }
  return {
    choice,
    side,
    setDay: (day) => {
      setChoice({ ...choice, day });
    },
    setSide,
    set: (minutes) => {
      setChoice(side === 'start' ? withStart(choice, minutes) : withEnd(choice, minutes));
    },
  };
}

// When something happens, in Korea's time (P06 ticket 88): `언제` with the range in words, 21 days from today, the
// start and the end with the side being set, its hour and its minute by fives, and `확인`. Changing the start keeps the
// length, an hour until the User sets the end, and never past 23:55 of the day. Shared by the forms that ask for a
// time.
export function DateTimeSheet({ open, title = '언제', value, onClose, onPick }: DateTimeSheetProps): ReactElement {
  const today = now();
  const { choice, side, setDay, setSide, set } = useChoosing(open, value, today);
  const picked = rangeOf(choice, today);
  const pick = (): void => {
    onPick(picked);
    onClose();
  };
  return (
    <BottomSheet
      head={
        <View style={styles.head}>
          <SheetTitle>{title}</SheetTitle>
          <Text style={styles.preview}>{rangeWords(picked, today, true)}</Text>
        </View>
      }
      label="날짜·시간"
      onClose={onClose}
      open={open}
      pullBody={false}
    >
      <View style={styles.body}>
        <Days day={choice.day} onDay={setDay} today={today} />
        <Sides choice={choice} onSide={setSide} side={side} />
        <Times choice={choice} onSet={set} side={side} />
      </View>
      <FooterFloor more={false}>
        <FloorButtons main={{ label: '확인', onPress: pick }} />
      </FooterFloor>
    </BottomSheet>
  );
}

const LIST_HEIGHT = 200;
const CELL_HEIGHT = 44;

const styles = StyleSheet.create({
  body: { gap: 14, paddingHorizontal: space[5] },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  preview: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 20, color: color.snuBlue },
  days: { gap: space[2] },
  sides: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[3] },
  side: { paddingHorizontal: 14, paddingVertical: space[1], borderRadius: radius.full },
  sideOn: { backgroundColor: color.chosenSoft },
  sideWords: { fontFamily: font.semiBold, fontSize: 19, lineHeight: 26, color: color.ink },
  sideWordsOn: { fontFamily: font.bold, color: color.snuBlue },
  arrow: { fontFamily: font.medium, fontSize: 18, lineHeight: 26, color: color.inkSubtle },
  lists: { flexDirection: 'row', gap: 10, height: LIST_HEIGHT },
  list: { flex: 1, borderWidth: 1, borderColor: color.border, borderRadius: radius.md },
  cell: { alignItems: 'center', justifyContent: 'center', minHeight: CELL_HEIGHT, borderBottomWidth: 1 },
  cellLine: { borderColor: color.surfaceSunken },
  cellWords: { fontFamily: font.medium, fontSize: 16, lineHeight: 22, color: color.ink },
  selected: { backgroundColor: color.chosenSoft },
  selectedWords: { fontFamily: font.bold, color: color.snuBlue },
  faint: { color: color.inkSubtle, opacity: 0.5 },
});
