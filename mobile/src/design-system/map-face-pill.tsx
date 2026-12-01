/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { MapPerson, type PersonTone } from './map-person';
import { markHalo, markSide } from './map-mark';
import { RoundGlyph } from './round-number';
import { color, font, mapMark } from './tokens';

export interface PillFace {
  name: string;
  photo: string | null;
  tone: PersonTone;
  stale: boolean;
}

// The faces of Friends at exactly one point (P06-176), as the pill of several kinds holds its kinds: the faces side by
// side inside one white ring, three at most, and a white end part with "+N" for the rest. A face is the map's own face
// round, 32 from close and 24 with the whole campus in view (`small`), so the pill's height is a mark's. Chosen, it
// takes the navy halo, as a pill does. A screen reader says who is there.
export function MapFacePill({
  faces,
  more,
  small = false,
  selected = false,
}: {
  faces: readonly PillFace[];
  more: number;
  small?: boolean;
  selected?: boolean;
}): ReactElement {
  const side = markSide(small ? 'small' : 'normal', 'resting');
  const names = faces.map(({ name }) => name).join(', ');
  return (
    <View
      accessibilityLabel={more > 0 ? `${names} 외 ${String(more)}명` : names}
      accessibilityRole="image"
      accessibilityState={{ selected }}
      accessible
      style={styles.pin}
      testID="face-pill"
    >
      <View
        style={[
          styles.pill,
          {
            borderRadius: side,
            boxShadow: selected ? `${markHalo(color.snuBlue)}, ${mapMark.chosenShadow}` : mapMark.shadow,
          },
        ]}
      >
        {faces.map(({ name, photo, tone, stale }) => (
          <MapPerson
            key={name}
            name={name}
            small={small}
            source={photo === null ? undefined : { uri: photo }}
            spoken={false}
            stale={stale}
            tone={tone}
          />
        ))}
        {more > 0 ? <More count={more} side={side} small={small} /> : null}
      </View>
    </View>
  );
}

// The end part: how many more there are.
function More({ count, side, small }: { count: number; side: number; small: boolean }): ReactElement {
  return (
    <RoundGlyph
      height={side}
      style={[styles.more, { fontSize: mapMark.number[small ? 'small' : 'normal'] }]}
      width={side}
    >
      {`+${String(count)}`}
    </RoundGlyph>
  );
}

const styles = StyleSheet.create({
  pin: { alignItems: 'center', alignSelf: 'flex-start' },
  pill: { flexDirection: 'row', gap: 1, backgroundColor: color.surface, padding: mapMark.ring },
  more: { fontFamily: font.semiBold, color: color.snuBlue, textAlign: 'center' },
});
