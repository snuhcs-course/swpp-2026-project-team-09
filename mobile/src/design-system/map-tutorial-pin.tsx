/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { RoundGlyph } from './round-number';
import { color, font, radius, shadow } from './tokens';

// How a place of a Tutorial Quest's guide stands on the map (the canvas's `MainTut*` boards): the step shown (`now`),
// large, with a ring; another step (`step`); one of a step's several places (`spot`), or a place of a kind not chosen
// yet (`dot`), small; the spot shown (`spotNow`), with a ring.
export type TutorialStepShape = 'now' | 'step' | 'dot' | 'spot' | 'spotNow';

const STEP_SIZE = { now: 36, step: 28, dot: 18, spot: 18, spotNow: 30 } as const;
const STEP_RING = 3;

interface MapTutorialStepProps {
  shape: TutorialStepShape;
  // The category's colour.
  ink: string;
  // The step's number; none on a dot.
  words?: string;
  // Drawn pale, as an answer's faded mark: the step shown has no place (P06 ticket 122).
  faded?: boolean;
}

export function MapTutorialStep({ shape, ink, words, faded = false }: MapTutorialStepProps): ReactElement {
  const width = STEP_SIZE[shape];
  const ringed = shape === 'now' || shape === 'spotNow';
  const ring = width + (shape === 'now' ? 18 : 16);
  const face = (
    <View style={[stepStyles.face, { width, height: width, backgroundColor: ink }, faded && stepStyles.faded]}>
      {words === undefined ? null : (
        <RoundGlyph height={width - 2 * STEP_RING} style={[stepStyles.words, { fontSize: shape === 'now' ? 16 : 13 }]}>
          {words}
        </RoundGlyph>
      )}
    </View>
  );
  return ringed ? (
    <View style={[stepStyles.centre, { width: ring, height: ring }]}>
      <View style={[stepStyles.ring, { width: ring, height: ring, backgroundColor: `${ink}33` }]} />
      {face}
    </View>
  ) : (
    face
  );
}

const stepStyles = StyleSheet.create({
  centre: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderRadius: radius.full },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: STEP_RING,
    borderColor: color.surface,
    borderRadius: radius.full,
    boxShadow: shadow.dot,
  },
  words: { fontFamily: font.bold, color: color.onPrimary },
  faded: { opacity: 0.45 },
});
