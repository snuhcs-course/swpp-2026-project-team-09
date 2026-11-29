/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Tutorial } from '@/api/tutorial-types';
import { color, font, Icon, size, space, tutorialTone } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { CategoryTabs, QuestRow } from './tutorial-list-rows';
import type { ShownList, TutorialFlow } from './use-tutorial-flow';

const CLOSE = 40;

// The shown category's key: the list's, or the first.
function shownOf(tutorial: Tutorial | undefined, list: ShownList | null): string {
  return list?.category ?? tutorial?.categories[0]?.key ?? '';
}

// The list's top card (P06 ticket 87): its flag, its title and ✕, then the categories' tabs; folded, one line,
// "새내기 가이드 · 생활", and ✕.
export function ListTop({
  flow,
  tutorial,
  folded,
}: {
  flow: TutorialFlow;
  tutorial: Tutorial | undefined;
  folded: boolean;
}): ReactElement {
  const shown = shownOf(tutorial, flow.list);
  const label = tutorial?.categories.find(({ key }) => key === shown)?.label;
  return (
    <>
      <View style={styles.head}>
        <Icon color={tutorialTone.ink} name="flag" size={18} />
        <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {folded && label !== undefined ? `새내기 가이드 · ${label}` : '새내기 가이드'}
        </Text>
        <Pressable
          accessibilityLabel="닫기"
          accessibilityRole="button"
          hitSlop={(size.touchMin - CLOSE) / 2}
          onPress={flow.closeList}
          style={styles.close}
        >
          <Icon color={color.inkMuted} name="x" size={22} />
        </Pressable>
      </View>
      {folded || tutorial === undefined ? null : <CategoryTabs flow={flow} shown={shown} tutorial={tutorial} />}
    </>
  );
}

// The list's quests in the frame's card: the shown category's, a card each, with nothing that counts or ends (P06
// ticket 76); a press opens a quest's guide.
export function ListBody({
  flow,
  tutorial,
  list,
}: {
  flow: TutorialFlow;
  tutorial: Tutorial;
  list: ShownList | null;
}): ReactElement {
  const shown = shownOf(tutorial, list);
  return (
    <View style={styles.rows} testID="tutorial-list-rows">
      {tutorial.quests
        .filter(({ category }) => category === shown)
        .map((quest) => (
          <QuestRow
            key={quest.key}
            onPress={() => {
              flow.openQuest(quest.key);
            }}
            quest={quest}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingLeft: space[2] },
  title: { flex: 1, fontFamily: font.bold, fontSize: 18, lineHeight: 26, color: color.ink },
  close: { alignItems: 'center', justifyContent: 'center', width: CLOSE, height: CLOSE },
  rows: { gap: space[2] },
});
