/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { space } from './tokens';

// What a row offers at its end, standing on the row's middle (P06 ticket 79). A word button hugs its words with
// `alignSelf: 'flex-start'`, which right under a row would put it at the row's top; held here it stands in the middle,
// beside the next control.
export function Trailing({ children }: { children: ReactNode }): ReactElement {
  return <View style={styles.trailing}>{children}</View>;
}

const styles = StyleSheet.create({
  trailing: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: space[2] },
});
