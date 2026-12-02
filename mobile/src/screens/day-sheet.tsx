/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BottomSheet, DayTile, FloorButtons, FooterFloor, SheetTitle, space } from '@/design-system';
import { now } from '@/clock';
import { koreaDayOfMonth, koreaInstant, koreaWeekday, koreaWeekdayName } from '@/korea-time';
import { dayIndex } from '@/features/party/time-range';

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

// 파티 만들기's `날짜` (P06 ticket 180): the 21 days of `언제`'s strip, and `확인`. A Quest is on one day.
export function DaySheet({ open, value, onClose, onPick }: DaySheetProps): ReactElement {
  const today = now();
  const opened = value === null ? 0 : dayIndex(value, today);
  const [day, setDay] = useState(opened);
  const [wasOpen, setWasOpen] = useState(open);
  const [openings, setOpenings] = useState(0);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDay(opened);
      setOpenings((count) => count + 1);
    }
  }
  return (
    <BottomSheet head={<SheetTitle>날짜</SheetTitle>} label="날짜" onClose={onClose} open={open} pullBody={false}>
      <View style={styles.body}>
        <Days day={day} key={openings} onDay={setDay} today={today} />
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

const styles = StyleSheet.create({
  body: { gap: 14, paddingHorizontal: space[5] },
  days: { gap: space[2] },
});
