/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { color } from './tokens';

// The caret of a field drawn in capitals (P06 ticket 205). The phone's own caret moved a cell ahead of the drawn letters
// for a frame on every key, and out and back on a key the field refused; this one is drawn in the same render as the
// letters, at the place the field's words give it, so the two never part.
export interface Caret {
  // Where it stands, as a count of characters; -1 while a range is selected, which the phone highlights itself.
  at: number;
  typed: (words: string) => void;
  refused: () => void;
  selected: (selection: { start: number; end: number }) => void;
  given: (words: string) => void;
}

interface CaretState {
  at: number;
  // How many characters the words it stands in hold, kept here so that keys faster than a render each count.
  length: number;
  // Where a selected range ends: a key replaces the range, and the caret stands after it.
  to: number;
  // A key the field refused: the phone moves its selection out and back, which this caret does not follow.
  held: boolean;
}

export function useCaret(start: string): Caret {
  const [state, setState] = useState<CaretState>({ at: start.length, length: start.length, to: 0, held: false });
  return {
    at: state.at,
    typed: (words) => {
      setState(({ at, length, to }) => {
        const after = (at < 0 ? to : at) + words.length - length;
        return { at: Math.min(Math.max(after, 0), words.length), length: words.length, to: 0, held: false };
      });
    },
    refused: () => {
      setState((now) => ({ ...now, held: true }));
    },
    selected: ({ start: first, end }) => {
      setState((now) => {
        if (now.held) {
          return first === end && end === now.at ? { ...now, held: false } : now;
        }
        return { ...now, at: first === end ? Math.min(end, now.length) : -1, to: end };
      });
    },
    given: (words) => {
      setState({ at: words.length, length: words.length, to: 0, held: false });
    },
  };
}

const BLINK_MS = 500;
const WIDTH = 2;
const TEN = '0000000000';

// Blinks as the phone's caret does, shown again at once whenever it moves.
function useBlink(at: number): boolean {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(true);
    const timer = setInterval(() => {
      setOn((was) => !was);
    }, BLINK_MS);
    return (): void => {
      clearInterval(timer);
    };
  }, [at]);
  return on;
}

// The caret over the words, `left` points from the words' start plus `at` cells of the even font. `measure` is a line
// of ten cells in that font, laid out unseen, whose width gives the cell.
export function CaretMark({
  at,
  left,
  measure,
}: {
  at: number;
  left: number;
  measure: (onLayout: (event: LayoutChangeEvent) => void) => ReactElement;
}): ReactElement {
  const [cell, setCell] = useState(0);
  const on = useBlink(at);
  return (
    <>
      {measure((event) => {
        setCell(event.nativeEvent.layout.width / TEN.length);
      })}
      {at < 0 ? null : (
        <View style={[styles.caret, { left: left + at * cell }, !on && styles.off]} testID="input-caret" />
      )}
    </>
  );
}

export const CELLS = TEN;

const styles = StyleSheet.create({
  caret: { position: 'absolute', top: 0, bottom: 0, width: WIDTH, backgroundColor: color.ink },
  off: { opacity: 0 },
});
