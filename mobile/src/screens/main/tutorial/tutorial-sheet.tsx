/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, Icon, iconOrFlag, radius, space, text, tutorialCategoryTone } from '@/design-system';
import { kickerOf } from '@/features/tutorial/rules';
import { PanelHead, TutorialPanel } from './tutorial-panel';
import { Places } from './tutorial-places';
import type { TutorialFlow } from './use-tutorial-flow';

const TILE = 44;

// A quest's window, for a quest without a guide or with one this app cannot read: information only, in the list's
// panel (P06 ticket 76). Its category, its icon and title, its paragraphs, its places and links, and no button but ✕.
export function TutorialSheet({ flow }: { flow: TutorialFlow }): ReactElement {
  const { sheet, tutorial, closeSheet } = flow;
  const quest = sheet === null ? undefined : tutorial?.quests.find(({ key }) => key === sheet);
  return (
    <TutorialPanel label="새내기 가이드 안내" onClose={closeSheet} onScrimPress={closeSheet} open={quest !== undefined}>
      {quest === undefined || tutorial === undefined ? null : (
        <>
          <PanelHead onClose={closeSheet} title="새내기 가이드" />
          <ScrollView contentContainerStyle={styles.body} style={styles.scroll}>
            <View style={styles.titleLine}>
              <View style={styles.tile}>
                <Icon color={tutorialCategoryTone.ink} name={iconOrFlag(quest.icon)} size={22} />
              </View>
              <View style={styles.words}>
                <Text style={styles.kicker}>{kickerOf(tutorial, quest)}</Text>
                <Text accessibilityRole="header" style={styles.title}>
                  {quest.title}
                </Text>
              </View>
            </View>
            {quest.body.map((paragraph) => (
              <Text key={paragraph} style={styles.paragraph}>
                {paragraph}
              </Text>
            ))}
            <Places quest={quest} />
          </ScrollView>
        </>
      )}
    </TutorialPanel>
  );
}

const styles = StyleSheet.create({
  scroll: { flexShrink: 1 },
  body: { gap: 14, padding: space[4] },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    width: TILE,
    height: TILE,
    borderRadius: radius.md,
    backgroundColor: tutorialCategoryTone.soft,
  },
  words: { flex: 1 },
  kicker: { fontFamily: font.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.1, color: color.inkMuted },
  title: { ...text.titleLg, color: color.ink },
  paragraph: { ...text.body, lineHeight: 24, color: color.inkMuted },
});
