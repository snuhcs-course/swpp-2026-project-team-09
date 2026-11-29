/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import type { ReactElement } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { Tutorial } from '@/api/tutorial-types';
import { ErrorState, LoadingState, space } from '@/design-system';
import { CategoryTabs, QuestRow } from './tutorial-list-rows';
import { PanelHead, TutorialPanel } from './tutorial-panel';
import type { ShownList, TutorialFlow } from './use-tutorial-flow';

function Page({ tutorial, list, flow }: { tutorial: Tutorial; list: ShownList; flow: TutorialFlow }): ReactElement {
  const shown = list.category ?? tutorial.categories[0]?.key ?? '';
  return (
    <>
      <CategoryTabs flow={flow} shown={shown} tutorial={tutorial} />
      <ScrollView contentContainerStyle={styles.rows} style={styles.scroll} testID="tutorial-list-scroll">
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
      </ScrollView>
    </>
  );
}

// The 새내기 가이드's list, a glass panel at the top of the map: the shown category's quests under its tabs, and
// nothing that counts or ends (P06 ticket 76); a press on a quest opens its guide. Android's back button closes it. While
// the content is not there, as when 내 정보's 보기 opens it without a connection, it says so.
export function TutorialList({ flow }: { flow: TutorialFlow }): ReactElement | null {
  const { list, tutorial, failed, retry, closeList } = flow;
  return (
    <TutorialPanel label="새내기 가이드" onClose={closeList} open={list !== null}>
      <PanelHead onClose={closeList} title="새내기 가이드" />
      {list === null || tutorial === undefined ? (
        failed ? (
          <ErrorState onRetry={retry} />
        ) : (
          <LoadingState />
        )
      ) : (
        <Page flow={flow} list={list} tutorial={tutorial} />
      )}
    </TutorialPanel>
  );
}

const styles = StyleSheet.create({
  rows: { gap: space[2], paddingHorizontal: space[4], paddingBottom: space[4] },
  scroll: { flexShrink: 1 },
});
