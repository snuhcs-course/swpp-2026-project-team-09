/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useMemo, useRef } from 'react';
import { type DimensionValue, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { Gesture, GestureDetector, type PanGesture } from 'react-native-gesture-handler';
import type { MealInput, TimeBand } from '@/api/assistant-types';
import { color, radius, space, text } from '@/design-system';
import { bandMoved, bandStepped, movingWords } from '@/features/assistant/band-move';
import { type BandWordsPart, shownWordsOf } from '@/features/assistant/band-words';
import {
  type BandBound,
  bandNotesOf,
  bandTimeAt,
  clashes,
  clockOf,
  shareOf,
  stayGapMsOf,
  stayStartMsOf,
  type Stretch,
} from '@/features/assistant/time-band';

// The time band on its track, which a drag on its lanes moves whole (P02 ticket 25).

const PAN_STARTS = 10;

type Lane = TimeBand['lanes'][number];
type OnMove = (at: Stretch, letGo: boolean) => void;

export function percent(share: number): DimensionValue {
  return `${share * 100}%`;
}

const onTrack = (share: number): number => Math.min(1, Math.max(0, share));

// The part of the track a stretch covers, as its left and its width; a part outside the range, as on a folded track
// (P04 ticket 14), is not drawn.
export function placeOf(stretch: Stretch, range: Stretch): { left: DimensionValue; width: DimensionValue } {
  const start = onTrack(shareOf(stretch.startAt, range));
  return { left: percent(start), width: percent(onTrack(shareOf(stretch.endAt, range)) - start) };
}

// What a lane draws red under the band: the parts of its busy stretches inside the window the User fixed, and none
// while the band is moved whole, when the parts it covers are drawn over it.
// Only where the span itself lies over a busy stretch: a window the User set that the plan did not reach draws nothing
// past the span's ends (the user's check, 2026-11-30, picture 211: a piece left at 13:00–13:10 beside a stretch that
// ended at 13:00).
export function redOf(lane: Lane, fixed: MealInput['window'], band: TimeBand, moving: Stretch | null): Stretch[] {
  if (moving !== null) {
    return [];
  }
  // A Friend's lane from the stay's start: the User's walk before it is no time together (P01 ticket 57).
  const own = lane.userId === band.lanes[0]?.userId;
  const start = own ? msOfTime(band.startAt) : stayStartMsOf(band, band);
  const end = msOfTime(band.endAt);
  const startAt = own ? band.startAt : bandTimeAt(start);
  return clashes(lane.busy, fixed, band).flatMap((stretch) => {
    const from = Math.max(msOfTime(stretch.startAt), start);
    const until = Math.min(msOfTime(stretch.endAt), end);
    return from < until
      ? [
          {
            startAt: from === start ? startAt : stretch.startAt,
            endAt: until === end ? band.endAt : stretch.endAt,
          },
        ]
      : [];
  });
}

const msOfTime = (time: string): number => Date.parse(time);

// The band where a handle has it, while dragged or held after it is let go, and that handle; the Plan's band and none
// otherwise.
export interface HeldBand {
  shown: Stretch;
  bound: BandBound | null;
}

// The span the red follows: the band moved whole, else the band where a handle has it, so that the part over the User's
// own items follows the finger while the words wait for the new answer (P01 ticket 50); none when nothing is moved.
export function followed(moving: Stretch | null | undefined, held: HeldBand): Stretch | null {
  return moving ?? (held.bound === null ? null : held.shown);
}

// The words over the band: while it is moved whole, who cannot come over someone's busy stretch (P02 ticket 25), else
// its words where it is (P01 ticket 44), so that the time reached shows while it is dragged; else its words where a
// handle has it (P04 ticket 30).
export function wordsOf(band: TimeBand, moving: Stretch | null, held: HeldBand): BandWordsPart[] {
  if (moving === null) {
    return shownWordsOf(band, held.shown, held.bound);
  }
  const clash = movingWords(band.lanes, moving, stayGapMsOf(band));
  return clash === null ? shownWordsOf(band, moving, null) : [{ text: clash.text, strong: false }];
}

// The track's drag, which moves the band whole by the finger's distance onto the clock's five minutes and says where the
// band is while it is dragged, and where it is let go. It starts anywhere on the lanes, the body included, outside the
// handles' touch areas, which block it: a band narrower than the two touch areas is moved from beside it. Without
// `onMove` it takes nothing, as for a Lookup's band.
export function useWholeMove(
  band: TimeBand,
  trackWidth: number,
  disabled: boolean,
  onMove: OnMove | undefined,
): PanGesture {
  // Read when the finger moves, so that a range widened by a handle neither makes the drag again nor is missed by it.
  const latest = useRef(band);
  latest.current = band;
  return useMemo(() => {
    const at = (translationX: number): Stretch => bandMoved(latest.current, translationX / trackWidth);
    return Gesture.Pan()
      .withTestId('time-band-lanes')
      .runOnJS(true)
      .enabled(onMove !== undefined && !disabled && trackWidth > 0)
      .activeOffsetX([-PAN_STARTS, PAN_STARTS])
      .failOffsetY([-PAN_STARTS, PAN_STARTS])
      .onUpdate(({ translationX }) => {
        onMove?.(at(translationX), false);
      })
      .onEnd(({ translationX }) => {
        onMove?.(at(translationX), true);
      });
  }, [trackWidth, disabled, onMove]);
}

interface TrackProps {
  whole: PanGesture;
  onWidth: (width: number) => void;
  children: ReactNode;
}

// The track the lanes, the band, and its handles lie on, which takes the drag that moves the band whole.
export function Track({ whole, onWidth, children }: TrackProps): ReactElement {
  return (
    <GestureDetector gesture={whole}>
      <View
        collapsable={false}
        onLayout={({ nativeEvent: { layout } }) => {
          onWidth(layout.width);
        }}
        style={styles.track}
        testID="time-band-track"
      >
        {children}
      </View>
    </GestureDetector>
  );
}

interface BandProps {
  band: TimeBand;
  // Where the band is drawn.
  shown: Stretch;
  // The band's place while it is moved whole, or null.
  moving: Stretch | null;
  disabled: boolean;
  // Without it the body takes no step, as for a Lookup's band.
  onMove?: OnMove;
}

// The body between the handles, which a screen reader's step moves whole by five minutes and lets go there.
function Body({ band, shown, disabled, onMove }: BandProps & { onMove: OnMove }): ReactElement {
  return (
    <View
      accessible
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityLabel="시간 띠"
      accessibilityRole="adjustable"
      accessibilityState={{ disabled }}
      accessibilityValue={{ text: `${clockOf(shown.startAt)}–${clockOf(shown.endAt)}` }}
      onAccessibilityAction={({ nativeEvent: { actionName } }) => {
        if (!disabled && (actionName === 'increment' || actionName === 'decrement')) {
          onMove(bandStepped(band, actionName === 'increment' ? 1 : -1), true);
        }
      }}
      style={[styles.band, placeOf(shown, band.range)]}
    />
  );
}

// The band where it is drawn, and while it is moved whole the dashed outline of its own place. Once let go nothing of
// the place before stays: a drag is undone by dragging back (P04 ticket 86).
export function BandOnTrack(props: BandProps): ReactElement {
  const { band, moving, shown, onMove } = props;
  const outline = moving === null ? null : { startAt: band.startAt, endAt: band.endAt };
  return (
    <>
      {outline === null ? null : <View style={[styles.ghost, placeOf(outline, band.range)]} testID="time-band-ghost" />}
      {onMove === undefined ? (
        <View style={[styles.band, placeOf(shown, band.range)]} />
      ) : (
        <Body {...props} onMove={onMove} />
      )}
    </>
  );
}

interface EndsProps {
  band: TimeBand;
  folded: boolean;
}

// Under the track (P04 ticket 82, the user's 나안): its start at the left end and its end at the right end, and folded,
// between them what bounds the span on each side (`bandNotesOf`): after the start time what ends before it, before the
// end time what starts after it, each cut short in its half.
export function Ends({ band, folded }: EndsProps): ReactElement {
  const notes = folded ? bandNotesOf(band) : { left: null, right: null };
  return (
    <View style={styles.ends}>
      <Text style={styles.end} testID="time-band-start">
        {clockOf(band.range.startAt)}
      </Text>
      {notes.left === null ? null : (
        <Text numberOfLines={1} style={[styles.end, styles.note]} testID="time-band-note">
          {'· '}
          <Text>{notes.left}</Text>
        </Text>
      )}
      {notes.right === null ? null : (
        <Text numberOfLines={1} style={[styles.end, styles.note, styles.noteRight]} testID="time-band-note-right">
          <Text>{notes.right}</Text>
          {' ·'}
        </Text>
      )}
      <Text style={styles.end} testID="time-band-end">
        {clockOf(band.range.endAt)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ends: { flexDirection: 'row', justifyContent: 'space-between', gap: space[2] },
  end: { ...text.caption, color: color.inkSubtle },
  note: { flex: 1, textAlign: 'left' },
  noteRight: { textAlign: 'right' },
  track: { flex: 1 },
  ghost: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: color.quest,
    borderRadius: radius.sm,
  },
  band: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderWidth: 2,
    borderColor: color.quest,
    borderRadius: radius.sm,
    backgroundColor: color.questSoft,
  },
});
