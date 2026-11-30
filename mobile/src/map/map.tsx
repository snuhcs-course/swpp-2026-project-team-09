/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ComponentType, type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, space, text } from '@/design-system';
import { hasNativeMap } from './native-module';
import { PlainMap } from './plain-map';
import type { MapProps } from './types';

function holdsMap(file: unknown): file is { default: ComponentType<MapProps> } {
  return typeof file === 'object' && file !== null && 'default' in file && typeof file.default === 'function';
}

// Chosen while the app runs. The native map's file is asked for here and not imported at the top, so that it is
// loaded only in a build that holds the native map module.
function chooseMap(): ComponentType<MapProps> {
  if (!hasNativeMap()) {
    return PlainMap;
  }
  const file: unknown = require('./native-map');
  return holdsMap(file) ? file.default : PlainMap;
}

// The one component a screen uses to show a map. It chooses while the app runs: the native map in a build that
// holds the module, the plain ground anywhere else. The credit for the map data is on every one, at the bottom left
// of what the screen's controls leave of the map (`inset`), drawn by the app over the map. With `onCreditPress` it is
// a button that opens the sources.
export function Map({ style, onCreditPress, ...props }: MapProps): ReactElement {
  const [Chosen] = useState(chooseMap);
  const { left = 0, bottom = 0 } = props.inset ?? {};
  const place = { left: CREDIT_MARGIN + left, bottom: CREDIT_BOTTOM + bottom };
  const credit = <Text style={[styles.credit, onCreditPress === undefined && [styles.placed, place]]}>{CREDIT}</Text>;
  return (
    <View style={[styles.map, style]}>
      <Chosen {...props} />
      {onCreditPress === undefined ? (
        credit
      ) : (
        <Pressable
          accessibilityLabel="지도 데이터 출처 보기"
          accessibilityRole="button"
          hitSlop={CREDIT_REACH}
          onPress={onCreditPress}
          style={[styles.placed, place]}
        >
          {credit}
        </Pressable>
      )}
    </View>
  );
}

const CREDIT = '© OpenStreetMap · 국토지리정보원';

// Between the credit and the edges of what is left of the map.
const CREDIT_MARGIN = space[2];

// Kakao's logo, 8 above the same bottom, reads 3.5 lower than this line on the phone; 4.5 puts the two on one line.
const CREDIT_BOTTOM = CREDIT_MARGIN - 3.5;

// The credit's press reaches as far round it as its margin, and never below what is left of the map.
const CREDIT_REACH = { top: CREDIT_MARGIN, left: CREDIT_MARGIN, right: CREDIT_MARGIN, bottom: CREDIT_BOTTOM };

// What the credit takes above the bottom of what is left of the map: its margin and its one line, which ends 3.5 inside
// it. A screen keeps that strip free at the left.
export const CREDIT_ROOM = CREDIT_MARGIN + text.micro.lineHeight;

const styles = StyleSheet.create({
  map: { flex: 1, backgroundColor: color.surfaceSubtle },
  credit: { ...text.micro, color: color.inkMuted, pointerEvents: 'none' },
  placed: { position: 'absolute' },
});
