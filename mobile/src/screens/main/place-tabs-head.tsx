/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SegmentedTabs, space } from '@/design-system';
import type { PlaceTabs } from '@/features/map/place-tabs';
import { shortTitle } from '@/features/map/short-name';
import { FavoriteToggle } from '../events/favorite-toggle';
import { PLACE } from './place-looks';

// Up to three tabs share the row; from four the tabs scroll and the ✕ stays.
const FIT = 3;

// The head of a place's card where several things stand (P06 ticket 92): a tab for each thing, its kind's icon and
// its name cut as the map's labels are, and the ✕ at the row's end, outside what scrolls.
export function PlaceTabsHead({
  tabs,
  onChoose,
  close,
  event,
}: {
  tabs: PlaceTabs;
  onChoose: (id: string) => void;
  close: ReactNode;
  // The chosen thing's event, whose ☆ stands before the ✕ as on a Global Event's own card.
  event?: { id: string } | undefined;
}): ReactElement {
  return (
    <View style={styles.head}>
      <View style={styles.tabs}>
        <SegmentedTabs
          fit={FIT}
          onSelect={onChoose}
          segments={tabs.choices.map(({ id, kind, title }) => ({
            key: id,
            label: shortTitle(title),
            accessibilityLabel: title,
            icon: { name: PLACE[kind].icon, tint: PLACE[kind].tint },
          }))}
          selected={tabs.chosen}
        />
      </View>
      {event === undefined ? null : <FavoriteToggle eventId={event.id} style={styles.favorite} />}
      {close}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', marginTop: -space[2], marginLeft: -space[3] },
  tabs: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  favorite: { marginRight: -space[3] },
});
