/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  BottomSheet,
  color,
  DayTile,
  FloorButtons,
  font,
  FooterFloor,
  Icon,
  type IconName,
  SheetTitle,
  space,
} from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { now } from '@/clock';
import { koreaDayOfMonth, koreaInstant, koreaWeekday, koreaWeekdayName, WEEKDAYS } from '@/korea-time';
import { dayIndex } from '@/features/party/time-range';
import {
  type Month,
  type MonthDay,
  monthAfter,
  monthDays,
  monthOf,
  monthWords,
  sameMonth,
} from '@/features/quests/month-days';

// The days offered, as `언제`'s strip has them.
const DAYS = 21;

function dayTop(day: number, date: Date): string {
  if (day === 0) {
    return '오늘';
  }
  return day === 1 ? '내일' : koreaWeekdayName(date);
}

// A tile and the gap after it.
const TILE_STEP = 52 + space[2];

// The 21 days from today, in a row that scrolls, as 메뉴's day strip draws them. It opens with the chosen day in
// sight, the day before it at the left (the user's phone, 2026-12-02); a sheet draws it anew at each opening.
export function Days({ today, day, onDay }: { today: Date; day: number; onDay: (day: number) => void }): ReactElement {
  const [opened] = useState(day);
  return (
    <ScrollView
      contentContainerStyle={styles.days}
      contentOffset={{ x: Math.max(opened - 1, 0) * TILE_STEP, y: 0 }}
      horizontal
      showsHorizontalScrollIndicator={false}
      testID="day-strip"
    >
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

interface DaySheetProps {
  open: boolean;
  // The day chosen when it opens, or null for today.
  value: string | null;
  onClose: () => void;
  // Noon of the day chosen.
  onPick: (dayAt: string) => void;
}

// One of the seven days of a week row.
const CELL = '14.2857%';

function dayInk(weekday: number): string {
  if (weekday === 0) {
    return color.danger;
  }
  return weekday === 6 ? color.blue600 : color.ink;
}

interface DayCellProps {
  cell: MonthDay;
  month: number;
  chosen: boolean;
  onDay: (day: number) => void;
}

// A day of the month: dimmed and not pressed when past, outlined today, filled navy when chosen.
function DayCell({ cell, month, chosen, onDay }: DayCellProps): ReactElement {
  const past = cell.day < 0;
  return (
    <Pressable
      accessibilityLabel={`${String(month)}월 ${String(cell.date)}일 (${WEEKDAYS[cell.weekday] ?? ''})`}
      accessibilityRole="button"
      accessibilityState={{ disabled: past, selected: chosen }}
      disabled={past}
      onPress={() => {
        onDay(cell.day);
      }}
      style={[styles.cell, past && styles.past]}
    >
      <View
        style={[styles.circle, cell.day === 0 && styles.today, chosen && styles.chosen]}
        testID={`day-circle-${cell.key}`}
      >
        <Text style={[styles.date, { color: chosen ? color.onPrimary : dayInk(cell.weekday) }]}>{cell.date}</Text>
      </View>
    </Pressable>
  );
}

interface ArrowProps {
  label: string;
  icon: IconName;
  off: boolean;
  onPress: () => void;
}

function Arrow({ label, icon, off, onPress }: ArrowProps): ReactElement {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: off }}
      disabled={off}
      hitSlop={space[2]}
      onPress={onPress}
      style={[styles.arrow, off && styles.past]}
    >
      <Icon color={color.ink} name={icon} size={20} />
    </Pressable>
  );
}

interface CalendarProps {
  today: Date;
  month: Month;
  day: number;
  onMonth: (month: Month) => void;
  onDay: (day: number) => void;
}

// The month with its arrows, the week from 일 to 토 and the days (P06 ticket 192). The previous arrow is off in the
// current month; there is no limit forward.
function Calendar({ today, month, day, onMonth, onDay }: CalendarProps): ReactElement {
  const { lead, days } = monthDays(month, today);
  const first = sameMonth(month, monthOf(today, 0));
  return (
    <View testID="day-calendar">
      <View style={styles.monthRow}>
        <Text style={styles.month} testID="day-calendar-month">
          {monthWords(month)}
        </Text>
        <View style={styles.arrows}>
          <Arrow
            icon="chevronLeft"
            label="이전 달"
            off={first}
            onPress={() => {
              onMonth(monthAfter(month, -1));
            }}
          />
          <Arrow
            icon="chevronRight"
            label="다음 달"
            off={false}
            onPress={() => {
              onMonth(monthAfter(month, 1));
            }}
          />
        </View>
      </View>
      <View style={styles.grid} testID="day-calendar-week">
        {WEEKDAYS.map((name) => (
          <Text key={name} style={[styles.cell, styles.weekday]}>
            {name}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {Array.from({ length: lead }, (_, index) => (
          <View key={`lead-${String(index)}`} style={styles.cell} />
        ))}
        {days.map((cell) => (
          <DayCell cell={cell} chosen={cell.day === day} key={cell.key} month={month.month} onDay={onDay} />
        ))}
      </View>
    </View>
  );
}

// The day and the month in sight, both set anew at each opening: the month of the day chosen before.
interface Choice {
  day: number;
  setDay: (day: number) => void;
  month: Month;
  setMonth: (month: Month) => void;
}

function useChoice(open: boolean, opened: number, today: Date): Choice {
  const [day, setDay] = useState(opened);
  const [month, setMonth] = useState(() => monthOf(today, opened));
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDay(opened);
      setMonth(monthOf(today, opened));
    }
  }
  return { day, setDay, month, setMonth };
}

// 퀘스트 만들기's `날짜` (P06 tickets 180 and 192): a month calendar from today on, `오늘` at the head's right, and
// `확인`. A Quest is on one day.
export function DaySheet({ open, value, onClose, onPick }: DaySheetProps): ReactElement {
  const today = now();
  const { day, setDay, month, setMonth } = useChoice(open, value === null ? 0 : dayIndex(value, today), today);
  return (
    <BottomSheet
      head={
        <View style={styles.head}>
          <SheetTitle>날짜</SheetTitle>
          <Pressable
            accessibilityRole="button"
            hitSlop={space[3]}
            onPress={() => {
              setDay(0);
              setMonth(monthOf(today, 0));
            }}
          >
            <Text style={styles.quick}>오늘</Text>
          </Pressable>
        </View>
      }
      label="날짜"
      onClose={onClose}
      open={open}
      pullBody={false}
    >
      <View style={styles.body}>
        <Calendar day={day} month={month} onDay={setDay} onMonth={setMonth} today={today} />
      </View>
      <FooterFloor more={false}>
        <FloorButtons
          main={{
            label: '확인',
            onPress: () => {
              onPick(koreaInstant(today, day, 12, 0).toISOString());
              onClose();
            },
          }}
        />
      </FooterFloor>
    </BottomSheet>
  );
}

// A day's circle, in a row of seven.
const CIRCLE = 36;

const styles = StyleSheet.create({
  body: { gap: 14, paddingHorizontal: space[5] },
  days: { gap: space[2] },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  quick: { fontFamily: font.bold, fontSize: 15, lineHeight: 22, color: color.snuBlue },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: space[2] },
  month: { fontFamily: font.bold, fontSize: 17, lineHeight: 24, color: color.ink },
  arrows: { flexDirection: 'row', gap: space[4] },
  arrow: { alignItems: 'center', justifyContent: 'center', width: 32, height: 32 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: CELL, height: 44, alignItems: 'center', justifyContent: 'center' },
  weekday: {
    height: 24,
    textAlign: 'center',
    fontFamily: font.medium,
    fontSize: 12,
    lineHeight: 24,
    color: color.inkSubtle,
  },
  past: { opacity: 0.3 },
  circle: { alignItems: 'center', justifyContent: 'center', width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2 },
  today: { borderWidth: 1.5, borderColor: color.snuBlue },
  chosen: { borderWidth: 0, backgroundColor: color.snuBlue },
  date: { fontFamily: font.semiBold, fontSize: 16, lineHeight: 22 },
});
