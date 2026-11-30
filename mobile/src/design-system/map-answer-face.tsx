/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { initials } from './avatar';
import { ANSWER_SYMBOL_BOX, RING } from './map-answer-box';
import { RoundGlyph } from './round-number';
import { color, mapText, radius, shadow, text } from './tokens';

export type FaceBadge = 'waiting' | 'accepted';

function partOf(testID: string | undefined, part: string): string | undefined {
  return testID === undefined ? undefined : `${testID}:${part}`;
}

// A person's face in an answer mark's symbol box: initials in a ring, dashed when the position comes from the
// Timetable, a green dot at the lower right when measured exactly, and a "?" or "✓" badge at the upper right.
export function FaceSymbol({
  name,
  dashed,
  badge,
  exact,
  testID,
}: {
  name: string;
  dashed: boolean;
  badge?: FaceBadge;
  exact?: boolean;
  testID?: string;
}): ReactElement {
  return (
    <>
      <View style={[styles.face, { borderStyle: dashed ? 'dashed' : 'solid' }]} testID={partOf(testID, 'face')}>
        <RoundGlyph height={FACE_INSIDE} style={styles.letters}>
          {initials(name)}
        </RoundGlyph>
      </View>
      {exact === true ? <View style={styles.exact} testID={partOf(testID, 'exact')} /> : null}
      {badge === undefined ? null : (
        <View style={[styles.badge, styles[badge]]} testID={partOf(testID, 'badge')}>
          <RoundGlyph height={FACE_BADGE} style={styles.mark}>
            {badge === 'waiting' ? '?' : '✓'}
          </RoundGlyph>
        </View>
      )}
    </>
  );
}

const FACE_BADGE = 14;
const FACE_INSIDE = ANSWER_SYMBOL_BOX - 2 * RING;
const EXACT_DOT = 11;

const styles = StyleSheet.create({
  face: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ANSWER_SYMBOL_BOX,
    height: ANSWER_SYMBOL_BOX,
    borderRadius: radius.full,
    borderWidth: RING,
    borderColor: color.friend,
    backgroundColor: color.friendSoft,
    boxShadow: shadow.dot,
  },
  letters: { ...mapText.smallTitle, color: color.ink },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    width: FACE_BADGE,
    height: FACE_BADGE,
    borderRadius: radius.full,
  },
  exact: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: EXACT_DOT,
    height: EXACT_DOT,
    borderRadius: radius.full,
    borderWidth: RING,
    borderColor: color.surface,
    backgroundColor: color.live,
  },
  waiting: { backgroundColor: color.inkMuted },
  accepted: { backgroundColor: color.friend },
  mark: { ...text.micro, fontFamily: mapText.smallTitle.fontFamily, letterSpacing: 0, color: color.onPrimary },
});
