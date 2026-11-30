/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { TutorialAction } from '@/api/tutorial-types';
import { color, font, Icon, type IconName, radius, space, type TutorialCategoryTone } from '@/design-system';
import { ROUTE_BUTTON } from '@/features/map/route-words';
import { openSite } from './web-links';

const ACTION_ICON: Record<TutorialAction['kind'], IconName> = { route: 'route', link: 'globe', ask: 'spark' };

// The one filled cell among a step's buttons: 퀘스트에 넣기 (P06 ticket 94).
export interface PrimaryAction {
  words: string;
  disabled: boolean;
  onPress: () => void;
}

interface ActionsProps {
  actions: readonly TutorialAction[];
  tone: TutorialCategoryTone;
  onRoute: () => void;
  onAsk: (words: string) => void;
  primary?: PrimaryAction;
}

function ActionCell({
  action,
  filled,
  tone,
  onRoute,
  onAsk,
}: Omit<ActionsProps, 'actions' | 'primary'> & { action: TutorialAction; filled: boolean }): ReactElement {
  const site = action.kind === 'link';
  const ink = filled ? color.onPrimary : tone.ink;
  // A route's button says the app's one word for directions, whatever the content calls it.
  const words = action.kind === 'route' ? ROUTE_BUTTON : action.words;
  return (
    <Pressable
      accessibilityLabel={site ? `${words} (외부 사이트)` : words}
      accessibilityRole="button"
      onPress={() => {
        if (action.kind === 'link') {
          openSite(action.url);
        } else if (action.kind === 'ask') {
          onAsk(action.ask);
        } else {
          onRoute();
        }
      }}
      style={[styles.action, filled ? styles.actionSite : styles.actionOther]}
    >
      <Icon color={ink} name={ACTION_ICON[action.kind]} size={18} />
      <Text style={[styles.actionWords, { color: ink }]}>{words}</Text>
    </Pressable>
  );
}

function PrimaryCell({ primary }: { primary: PrimaryAction }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={primary.words}
      accessibilityRole="button"
      accessibilityState={{ disabled: primary.disabled }}
      disabled={primary.disabled}
      onPress={primary.onPress}
      style={[styles.action, styles.actionSite, primary.disabled && styles.actionDone]}
    >
      <Text style={[styles.actionWords, { color: color.onPrimary }]}>{primary.words}</Text>
    </Pressable>
  );
}

// The step's buttons as equal cells, two to a row and an odd last one across its row: 길찾기, the AI's and a site's
// white with a grey line, and 퀘스트에 넣기 after them the one filled in navy (the user's phone check, P06 ticket 94).
// Without 퀘스트에 넣기 a site's is the filled one.
export function Actions({ actions, primary, ...rest }: ActionsProps): ReactElement {
  const cells = actions.map((action) => (
    <ActionCell
      action={action}
      filled={primary === undefined && action.kind === 'link'}
      key={`${action.kind}-${action.words}`}
      {...rest}
    />
  ));
  if (primary !== undefined) {
    cells.push(<PrimaryCell key="primary" primary={primary} />);
  }
  const rows = Array.from({ length: Math.ceil(cells.length / 2) }, (_, at) => cells.slice(at * 2, at * 2 + 2));
  return (
    <View style={styles.actionRows}>
      {rows.map((cellsOfRow, at) => (
        <View key={String(at)} style={styles.actions} testID={`guide-actions-row-${String(at)}`}>
          {cellsOfRow}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  actionRows: { gap: space[2] },
  actions: { flexDirection: 'row', gap: space[2] },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingVertical: space[1],
    paddingHorizontal: space[2],
    borderRadius: radius.md,
  },
  actionSite: { backgroundColor: color.snuBlue },
  actionDone: { opacity: 0.5 },
  actionOther: { borderWidth: 1, borderColor: color.borderStrong, backgroundColor: color.surface },
  actionWords: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 15, lineHeight: 20 },
});
