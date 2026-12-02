/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BottomSheet, color, DayTile, FloorButtons, font, FooterFloor, SheetTitle, space } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { now } from '@/clock';
import { koreaDayOfMonth, koreaInstant, koreaWeekday, koreaWeekdayName } from '@/korea-time';
import { dayIndex } from '@/features/party/time-range';
import { type Month, monthOf } from '@/features/quests/month-days';
import { Calendar } from './month-calendar';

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
  // Takes the day away: `지우기`, while one is held. Left out where a day cannot be taken away.
  onClear?: () => void;
}

// A word in the head that does something, as a link: `오늘`, `지우기`.
function HeadWord({ words, onPress }: { words: string; onPress: () => void }): ReactElement {
  return (
    <Pressable accessibilityRole="button" hitSlop={space[3]} onPress={onPress}>
      <Text style={styles.quick}>{words}</Text>
    </Pressable>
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

// 퀘스트 만들기's `날짜` (P06 tickets 180 and 192): a month calendar from today on, `오늘` at the head's right and
// `지우기` beside it while a day is held, and `확인`. A Quest is on one day.
export function DaySheet({ open, value, onClose, onPick, onClear }: DaySheetProps): ReactElement {
  const today = now();
  const { day, setDay, month, setMonth } = useChoice(open, value === null ? 0 : dayIndex(value, today), today);
  return (
    <BottomSheet
      head={
        <View style={styles.head}>
          <SheetTitle>날짜</SheetTitle>
          <View style={styles.headWords}>
            {value === null || onClear === undefined ? null : (
              <HeadWord
                onPress={() => {
                  onClear();
                  onClose();
                }}
                words="지우기"
              />
            )}
            <HeadWord
              onPress={() => {
                setDay(0);
                setMonth(monthOf(today, 0));
              }}
              words="오늘"
            />
          </View>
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

const styles = StyleSheet.create({
  body: { gap: 14, paddingHorizontal: space[5] },
  days: { gap: space[2] },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headWords: { flexDirection: 'row', gap: space[4] },
  quick: { fontFamily: font.bold, fontSize: 15, lineHeight: 22, color: color.snuBlue },
});
