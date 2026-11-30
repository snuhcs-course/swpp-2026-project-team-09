/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { RoundGlyph } from '@/design-system/round-number';
import type { TutorialGuide, TutorialQuest } from '@/api/tutorial-types';
import { color, font, Glass, radius, space, type TutorialCategoryTone } from '@/design-system';
import { stepAt, stepsOf } from '@/features/tutorial/guide';
import type { GuideView } from './use-guide-flow';
import type { TutorialFlow } from './use-tutorial-flow';

const TAB = 40;
const NUMBER = 20;

// The guide on screen, with the quest it is of and its category's colours.
export interface GuideShown {
  flow: TutorialFlow;
  quest: TutorialQuest;
  guide: TutorialGuide;
  view: GuideView;
  tone: TutorialCategoryTone;
}

// The panel at the bottom of a quest's guide: the steps' tabs alone, the shown one on light blue and every other one
// alike (P06 ticket 76), with no numbers in a guide of places side by side. A tab's name takes a second line rather than
// being cut. Nothing for a guide of one step, or while a kind is chosen.
export function GuidePanel({ flow, guide, view, tone }: GuideShown): ReactElement | null {
  const steps = stepsOf(guide, view.kind);
  const now = stepAt(guide, view)?.index ?? 0;
  if (steps.length < 2) {
    return null;
  }
  return (
    <Glass level="panel" style={styles.panel}>
      <View accessibilityLabel="단계" accessibilityRole="tablist" style={styles.tabs}>
        {steps.map((step, at) => {
          const on = at === now;
          return (
            <Pressable
              accessibilityLabel={step.tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              key={`${step.tab}-${String(at)}`}
              onPress={() => {
                flow.goToStep(at);
              }}
              style={[styles.tab, on ? styles.tabOn : styles.tabOff]}
            >
              {guide.together === true ? null : (
                <RoundGlyph
                  height={NUMBER}
                  style={[
                    styles.tabNumber,
                    on ? { backgroundColor: tone.ink, color: color.onPrimary } : styles.numberOff,
                  ]}
                  width={NUMBER}
                >
                  {String(at + 1)}
                </RoundGlyph>
              )}
              <Text style={[styles.tabWords, on ? [styles.tabWordsOn, { color: tone.ink }] : styles.tabWordsOff]}>
                {step.tab}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  panel: { padding: 14, borderRadius: radius.xl },
  tabs: { flexDirection: 'row', gap: 6 },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: TAB,
    paddingVertical: space[1],
    paddingHorizontal: space[1],
    borderRadius: radius.md,
  },
  tabOn: { backgroundColor: color.blue100 },
  tabOff: { borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  tabNumber: { overflow: 'hidden', borderRadius: radius.full, fontFamily: font.bold, fontSize: 11 },
  numberOff: { backgroundColor: color.border, color: color.inkMuted },
  tabWords: { flexShrink: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  tabWordsOn: { fontFamily: font.bold },
  tabWordsOff: { color: color.inkMuted },
});
