/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { SlideInLeft, SlideInRight } from 'react-native-reanimated';
import { color, font, Icon, type IconName, space } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { useMotionAllowed } from '@/hooks/use-reduce-motion';
import { WEEKDAYS } from '@/korea-time';
import {
  type Month,
  type MonthDay,
  monthAfter,
  monthDays,
  monthOf,
  monthWords,
  sameMonth,
} from '@/features/quests/month-days';

// The month calendar of 퀘스트 만들기's 날짜 (P06 ticket 192).

// One of the seven days of a week row, and the cells of six weeks.
const CELL = '14.2857%';
const CELLS = 42;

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
      testID="day-calendar-cell"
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

// An arrow's touch box and its icon. The › glyph ends at x 16 of the icon's grid of 24 (x 15 and half the 2 stroke),
// so the box's right edge lies this far past it.
export const ARROW_BOX = 32;
export const ARROW_ICON = 20;
const GLYPH_INSET = (ARROW_BOX - ARROW_ICON) / 2 + (ARROW_ICON * (24 - 16)) / 24;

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
      <Icon color={color.ink} name={icon} size={ARROW_ICON} />
    </Pressable>
  );
}

export interface CalendarProps {
  today: Date;
  month: Month;
  day: number;
  onMonth: (month: Month) => void;
  onDay: (day: number) => void;
}

// The month with its arrows, the week from 일 to 토 and the days (P06 ticket 192). The previous arrow is off in the
// current month; there is no limit forward.
export function Calendar({ today, month, day, onMonth, onDay }: CalendarProps): ReactElement {
  const first = sameMonth(month, monthOf(today, 0));
  // Which way the last turn went, for the grid's slide.
  const [step, setStep] = useState(1);
  const turn = (by: number): void => {
    if (by < 0 && first) {
      return;
    }
    setStep(by);
    onMonth(monthAfter(month, by));
  };
  return (
    <View testID="day-calendar">
      <View style={styles.monthRow}>
        <Text style={styles.month} testID="day-calendar-month">
          {monthWords(month)}
        </Text>
        <View style={styles.arrows} testID="day-calendar-arrows">
          <Arrow
            icon="chevronLeft"
            label="이전 달"
            off={first}
            onPress={() => {
              turn(-1);
            }}
          />
          <Arrow
            icon="chevronRight"
            label="다음 달"
            off={false}
            onPress={() => {
              turn(1);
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
      <MonthGrid day={day} month={month} onDay={onDay} onTurn={turn} step={step} today={today} />
    </View>
  );
}

// A drag across the grid shorter than this, or more down than across, turns nothing.
const SWIPE = 48;

interface MonthGridProps {
  today: Date;
  month: Month;
  day: number;
  step: number;
  onDay: (day: number) => void;
  onTurn: (by: number) => void;
}

// The month's days in six week rows whatever the month, so that nothing above or below moves as the months turn (the
// owner's phone, 2026-12-02). A swipe left turns to the next month and one right to the one before. The pan starts
// only once a drag goes 16 across and fails once it goes 12 up or down, so the sheet's own drag, on its handle and its
// head, never meets it; the 날짜 sheet's body takes no pull either (`pullBody={false}`). The new month slides in from
// the side it comes from, unless the phone asks for less motion.
function MonthGrid({ today, month, day, step, onDay, onTurn }: MonthGridProps): ReactElement {
  const { lead, days } = monthDays(month, today);
  const motion = useMotionAllowed();
  const swipe = Gesture.Pan()
    .withTestId('day-calendar-swipe')
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12])
    .runOnJS(true)
    .onEnd(({ translationX, translationY }) => {
      if (Math.abs(translationX) >= SWIPE && Math.abs(translationX) > Math.abs(translationY)) {
        onTurn(translationX < 0 ? 1 : -1);
      }
    });
  const slide = step > 0 ? SlideInRight : SlideInLeft;
  return (
    <GestureDetector gesture={swipe}>
      <View style={styles.window}>
        <Animated.View entering={motion ? slide.duration(200) : undefined} key={monthWords(month)} style={styles.grid}>
          {Array.from({ length: lead }, (_, index) => (
            <View key={`lead-${String(index)}`} style={styles.cell} testID="day-calendar-cell" />
          ))}
          {days.map((cell) => (
            <DayCell cell={cell} chosen={cell.day === day} key={cell.key} month={month.month} onDay={onDay} />
          ))}
          {Array.from({ length: CELLS - lead - days.length }, (_, index) => (
            <View key={`trail-${String(index)}`} style={styles.cell} testID="day-calendar-cell" />
          ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

// A day's circle, in a row of seven.
const CIRCLE = 36;

const styles = StyleSheet.create({
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: space[2] },
  month: { fontFamily: font.bold, fontSize: 17, lineHeight: 24, color: color.ink },
  // Past the side margin by the glyph's inset, so that the › glyph ends on the margin as 오늘's words do.
  arrows: { flexDirection: 'row', gap: space[4], marginRight: -GLYPH_INSET },
  arrow: { alignItems: 'center', justifyContent: 'center', width: ARROW_BOX, height: ARROW_BOX },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  window: { overflow: 'hidden' },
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
