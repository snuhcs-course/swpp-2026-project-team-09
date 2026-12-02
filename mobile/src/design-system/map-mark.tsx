/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { Image, type ImageSourcePropType, StyleSheet, View, type ViewStyle } from 'react-native';
import { initials } from './avatar';
import { Icon, type IconName } from './icon';
import { MarkBadges, type MarkSignals } from './map-mark-badges';
import { RoundGlyph, RoundNumber } from './round-number';
import { seeThrough } from './see-through';
import { color, font, mapMark } from './tokens';

export type MarkSize = keyof typeof mapMark.size;

// A round is a thing at a place, a face a person, a rounded square the shuttle.
export type MarkShape = 'round' | 'face' | 'square';

// `chosen`: chosen or pressed. `candidate`: a numbered mark not chosen, drawn pale.
export type MarkState = 'resting' | 'chosen' | 'dimmed' | 'candidate';

export interface MapMarkProps {
  size: MarkSize;
  // Chosen without the halo: an activated 파티's, around which its green breathing halo lies (P06-209).
  haloless?: boolean;
  // The kind's colour: the fill, or the rim of a face, of an outlined mark and of a candidate; the halo's tone.
  ink: string;
  shape?: MarkShape;
  state?: MarkState;
  // The pale ground of a candidate and of a face.
  soft?: string;
  // White inside a ring of the ink, the glyph in the ink: a 행사.
  outline?: boolean;
  glyph?: IconName;
  // The glyph filled, as a Favorite Event's star.
  filled?: boolean;
  number?: number;
  // A person: the photo, else the letters of the name; the rim dashed where the position is guessed from the timetable.
  face?: { name: string; source?: ImageSourcePropType; dashed?: boolean; onPhotoSettled?: () => void };
  signals?: MarkSignals;
  label?: string;
  // The drawn shape's test id after the mark's: `<testID>:mark`, or `<testID>:<part>`.
  part?: string;
  // The glyph's test id after the mark's, where a test looks for it: `<testID>:<glyphPart>`.
  glyphPart?: string;
  testID?: string;
}

// The side a mark is drawn at: a chosen one grows one step up to `chosen`, a dot stays a dot.
export function markSide(size: MarkSize, state: MarkState = 'resting'): number {
  return mapMark.size[state === 'chosen' && size !== 'dot' ? 'chosen' : size];
}

// The size step a mark is drawn at, as `markSide`.
export function drawnSize(size: MarkSize, state: MarkState = 'resting'): MarkSize {
  return state === 'chosen' && size !== 'dot' ? 'chosen' : size;
}

// The chosen halo in a kind's ink, outside the white ring.
export function markHalo(ink: string): string {
  return `0 0 0 ${mapMark.halo.width}px ${seeThrough(ink, mapMark.halo.alpha)}`;
}

function frameOf(
  { shape = 'round', state = 'resting', ink, soft, outline = false, haloless = false }: MapMarkProps,
  side: number,
): ViewStyle {
  const rounding = shape === 'square' ? side * mapMark.squareRound : side / 2;
  const base: ViewStyle = { width: side, height: side, borderRadius: rounding };
  if (state === 'candidate') {
    return { ...base, borderWidth: mapMark.candidateRim, borderColor: ink, backgroundColor: soft ?? color.surface };
  }
  const chosen = haloless ? mapMark.chosenShadow : `${markHalo(ink)}, ${mapMark.chosenShadow}`;
  const shadowed = state === 'chosen' ? chosen : mapMark.shadow;
  const face = shape === 'face';
  return {
    ...base,
    borderWidth: mapMark.ring,
    borderColor: face || outline ? ink : color.surface,
    backgroundColor: face ? (soft ?? color.surface) : outline ? color.surface : ink,
    boxShadow: shadowed,
  };
}

// What a mark holds: a photo or a person's letters, a number, or a glyph; a dot holds none.
function Inside(props: MapMarkProps & { step: MarkSize; inside: number }): ReactNode {
  const { face, number, glyph, filled, step, inside, ink, state, outline = false, shape, glyphPart, testID } = props;
  const words = state === 'candidate' || outline || shape === 'face' ? ink : color.onPrimary;
  if (face?.source !== undefined) {
    return (
      <Image
        onError={face.onPhotoSettled}
        onLoad={face.onPhotoSettled}
        source={face.source}
        style={{ width: inside, height: inside, borderRadius: inside / 2 }}
      />
    );
  }
  const numberStyle = { fontFamily: font.bold, fontSize: mapMark.number[step], color: words };
  if (face !== undefined) {
    return (
      <RoundGlyph height={inside} style={numberStyle}>
        {initials(face.name)}
      </RoundGlyph>
    );
  }
  if (number !== undefined) {
    return <RoundNumber inside={inside} number={number} style={numberStyle} />;
  }
  if (glyph === undefined || step === 'dot') {
    return null;
  }
  const icon = <Icon color={words} filled={filled} name={glyph} size={mapMark.glyph[step]} />;
  return glyphPart === undefined || testID === undefined ? icon : <View testID={`${testID}:${glyphPart}`}>{icon}</View>;
}

// Every mark on the map (P06-128): a round, a face round or a rounded square at one of four sizes, in its kind's ink
// with a white ring of 2, chosen with a halo in that ink, dimmed at 45%, or a pale candidate. It sits on its centre.
export function MapMark(props: MapMarkProps): ReactElement {
  const { size, state = 'resting', face, signals, label, part = 'mark', testID } = props;
  const step = drawnSize(size, state);
  const side = markSide(size, state);
  const rim = state === 'candidate' ? mapMark.candidateRim : mapMark.ring;
  return (
    <View
      accessibilityLabel={label}
      accessibilityRole={label === undefined ? undefined : 'image'}
      accessibilityState={{ selected: state === 'chosen' }}
      accessible={label !== undefined}
      style={styles.box}
    >
      <View
        style={[
          styles.frame,
          frameOf(props, side),
          face !== undefined && { borderStyle: face.dashed === true ? 'dashed' : 'solid' },
          state === 'dimmed' && styles.dimmed,
        ]}
        testID={testID === undefined ? undefined : `${testID}:${part}`}
      >
        <Inside {...props} inside={side - 2 * rim} step={step} />
        {signals === undefined ? null : <MarkBadges {...signals} testID={testID} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: 'flex-start' },
  frame: { alignItems: 'center', justifyContent: 'center' },
  dimmed: { opacity: mapMark.dimmed },
});
