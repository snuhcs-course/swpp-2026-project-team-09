/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Tutorial } from '@/api/tutorial-types';
import { color, font, Icon, space, tutorialTone } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { CategoryTabs, QuestRow } from './tutorial-list-rows';
import type { ShownList, TutorialFlow } from './use-tutorial-flow';

// The shown category's key: the list's, or the first.
export function shownCategory(tutorial: Tutorial | undefined, list: ShownList | null): string {
  return list?.category ?? tutorial?.categories[0]?.key ?? '';
}

// The list's head in the sheet's head row, left of ✕ (P06 ticket 94): its flag and its title.
export function ListHead(): ReactElement {
  return (
    <View style={styles.head}>
      <Icon color={tutorialTone.ink} name="flag" size={18} />
      <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
        새내기 가이드
      </Text>
    </View>
  );
}

// The list in the sheet: the categories' chips, one row that scrolls, then the shown category's quests, a card each,
// with nothing that counts or ends (P06 ticket 76); a press opens a quest's guide. Pulled low, the chips stay in sight.
// The row of the item chosen on the map is highlighted (P06 ticket 119).
export function ListBody({
  flow,
  tutorial,
  list,
}: {
  flow: TutorialFlow;
  tutorial: Tutorial;
  list: ShownList | null;
}): ReactElement {
  const shown = shownCategory(tutorial, list);
  return (
    <View style={styles.rows}>
      <CategoryTabs flow={flow} shown={shown} tutorial={tutorial} />
      <View style={styles.rows} testID="tutorial-list-rows">
        {tutorial.quests
          .filter(({ category }) => category === shown)
          .map((quest) => (
            <QuestRow
              chosen={list?.chosen === quest.key}
              key={quest.key}
              onPress={() => {
                flow.openQuest(quest.key);
              }}
              quest={quest}
            />
          ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[2], minWidth: 0 },
  title: { flexShrink: 1, fontFamily: font.bold, fontSize: 18, lineHeight: 26, color: color.ink },
  rows: { gap: space[2] },
});
