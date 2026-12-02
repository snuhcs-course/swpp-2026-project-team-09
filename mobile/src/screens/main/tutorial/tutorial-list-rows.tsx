/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { Tutorial, TutorialQuest } from '@/api/tutorial-types';
import {
  ChipRow,
  color,
  font,
  Glass,
  Icon,
  iconOrFlag,
  radius,
  space,
  tutorialCategoryTone as tone,
  tutorialTone,
} from '@/design-system';
import type { TutorialFlow } from './use-tutorial-flow';

// The tabs and the rows of the 새내기 가이드's list (P06 ticket 60): the 행사 tab's word tabs, and a card for each quest.

const TILE = 44;

// The Tutorial Categories' tabs, words as the 행사 tab's filters: the shown one bold in the guide's rose on its soft
// ground, as the chosen step tab is (the user's phone, 2026-12-02). They scroll
// sideways when they do not fit, so that none is squeezed.
export function CategoryTabs({
  tutorial,
  shown,
  flow,
}: {
  tutorial: Tutorial;
  // The shown category's key.
  shown: string;
  flow: TutorialFlow;
}): ReactElement {
  return (
    <View style={styles.tabs}>
      <ChipRow
        chips={tutorial.categories.map(({ key, label }) => ({ key, label }))}
        onSelect={flow.showCategory}
        selected={shown}
        tone={tone}
      />
    </View>
  );
}

// A quest's card: its icon on the light blue tile, its title, its brief, and the chevron.
export function QuestRow({ quest, onPress }: { quest: TutorialQuest; onPress: () => void }): ReactElement {
  return (
    <Pressable accessibilityLabel={quest.title} accessibilityRole="button" onPress={onPress}>
      <Glass level="inner" style={styles.row}>
        <View style={styles.tile}>
          <Icon color={tone.ink} name={iconOrFlag(quest.icon)} size={22} />
        </View>
        <View style={styles.rowWords}>
          <Text style={styles.rowTitle}>{quest.title}</Text>
          <Text style={styles.brief}>{quest.brief}</Text>
        </View>
        <Icon color={tutorialTone.faint} name="chevronRight" size={20} />
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The row's own padding of 20, less 10: the first tab is 10 from the panel's side.
  tabs: { marginHorizontal: -10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[3],
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.lg,
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    width: TILE,
    height: TILE,
    borderRadius: radius.md,
    backgroundColor: tone.soft,
  },
  rowWords: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: font.bold, fontSize: 15, lineHeight: 20, color: color.ink },
  brief: { fontFamily: font.medium, fontSize: 12, lineHeight: 17, color: color.inkMuted },
});
