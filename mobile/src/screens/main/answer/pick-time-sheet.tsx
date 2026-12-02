/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { PickTimeOffer } from '@/api/pick-types';
import { now } from '@/clock';
import { BottomSheet, color, FloorButtons, FooterFloor, font, radius, SheetTitle, space, text } from '@/design-system';
import { isFreeAt, wheelTimes } from '@/features/assistant/use-picking';
import { koreaClock, koreaDateKey, koreaDayWord, koreaWeekdayName } from '@/korea-time';

const ROW = 44;
// Rows above and below the middle one, so that the first and the last time can stand in the middle.
const PAD = 2;
// The speed under which a let-go drag counts as stopped.
const STILL = 0.05;

// "오늘(일)", "내일(월)": the day of the wheel, from its date at noon in Korea.
function dayWords(date: string): string {
  const noon = `${date}T12:00:00+09:00`;
  const day = koreaDayWord(noon, now());
  return day === '' ? `오늘(${koreaWeekdayName(new Date(noon))})` : day;
}

interface WheelProps {
  times: readonly string[];
  free: PickTimeOffer['free'];
  first: number;
  index: number;
  onIndex: (index: number) => void;
  // While the wheel moves: the button waits until it stops on a row, so that a fling sends no time unseen.
  onMoving: () => void;
}

// The rows, which stop with one in the middle band.
function Wheel({ times, free, first, index, onIndex, onMoving }: WheelProps): ReactElement {
  const settle = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>): void => {
    onIndex(Math.min(Math.max(Math.round(nativeEvent.contentOffset.y / ROW), 0), times.length - 1));
  };
  return (
    <View style={styles.wheel}>
      <View pointerEvents="none" style={styles.middle} />
      <ScrollView
        contentContainerStyle={styles.rows}
        contentOffset={{ x: 0, y: first * ROW }}
        decelerationRate="fast"
        onMomentumScrollEnd={settle}
        onScrollBeginDrag={onMoving}
        onScrollEndDrag={(event) => {
          // A drag let go with no fling stops where it is; a fling settles when its momentum ends.
          if (Math.abs(event.nativeEvent.velocity?.y ?? 0) < STILL) {
            settle(event);
          }
        }}
        showsVerticalScrollIndicator={false}
        snapToInterval={ROW}
      >
        {times.map((clock, row) => {
          const open = isFreeAt(clock, free);
          return (
            <View
              accessibilityLabel={open ? `${clock} 빈 시간` : clock}
              accessibilityState={{ selected: row === index }}
              key={clock}
              style={styles.row}
            >
              <Text style={[styles.clock, open ? styles.free : styles.busy, row === index && styles.chosen]}>
                {clock}
              </Text>
              {open ? <Text style={styles.freeTag}>빈 시간</Text> : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

interface PickTimeSheetProps {
  // The time asked back, null while the wheel is closed.
  offer: PickTimeOffer | null;
  onPick: (clock: string) => void;
  onClose: () => void;
}

function PickTime({
  offer,
  onPick,
}: Omit<PickTimeSheetProps, 'offer' | 'onClose'> & { offer: PickTimeOffer }): ReactElement {
  const at = now();
  const times = wheelTimes(offer.date, koreaDateKey(at), koreaClock(at.toISOString()));
  const first = Math.max(
    times.findIndex((clock) => isFreeAt(clock, offer.free)),
    0,
  );
  const [index, setIndex] = useState(first);
  const [moving, setMoving] = useState(false);
  const settled = (row: number): void => {
    setIndex(row);
    setMoving(false);
  };
  const chosen = times[index] ?? null;
  return (
    <>
      <View style={styles.sheet}>
        <Wheel
          first={first}
          free={offer.free}
          index={index}
          onIndex={settled}
          onMoving={() => {
            setMoving(true);
          }}
          times={times}
        />
      </View>
      <FooterFloor more={false}>
        <FloorButtons
          main={{
            label: chosen === null ? '고를 시간이 없어요' : `${chosen}에`,
            disabled: chosen === null || moving,
            onPress: () => {
              if (chosen !== null) {
                onPick(chosen);
              }
            },
          }}
        />
      </FooterFloor>
    </>
  );
}

// 시간 고르기 (P04 ticket 26): a wheel of the day's times every 10 minutes, which stops on a row; the asker's Free Time is
// in the Quest blue with "빈 시간", the rest grey and still pickable. It opens on the first free time, and its button
// sends the time in the middle as "HH:MM에". It stays mounted, so that it slides down when it closes (P06 ticket 35).
export function PickTimeSheet({ offer, onPick, onClose }: PickTimeSheetProps): ReactElement {
  return (
    <BottomSheet
      head={offer === null ? undefined : <SheetTitle>{`${dayWords(offer.date)} 몇 시에?`}</SheetTitle>}
      label="시간 고르기"
      onClose={onClose}
      open={offer !== null}
      pullBody={false}
      testID="pick-time-sheet"
    >
      {offer === null ? null : <PickTime offer={offer} onPick={onPick} />}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: { paddingHorizontal: space[5] },
  wheel: { height: ROW * (PAD * 2 + 1) },
  middle: {
    position: 'absolute',
    top: ROW * PAD,
    left: 0,
    right: 0,
    height: ROW,
    borderRadius: radius.md,
    backgroundColor: color.blue50,
  },
  rows: { paddingVertical: ROW * PAD },
  row: { height: ROW, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[2] },
  clock: { ...text.bodyLg },
  free: { color: color.snuBlue },
  busy: { color: color.inkMuted },
  chosen: { fontFamily: font.semiBold },
  freeTag: { ...text.caption, color: color.snuBlue },
});
