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
  primary: PrimaryAction;
}

const ACTION_HEIGHT = 44;
// The room the row takes over the sheet's bottom, which the sheet keeps under its content.
export const ACTIONS_ROOM = ACTION_HEIGHT + space[2];

function ActionCell({
  action,
  tone,
  onRoute,
  onAsk,
}: Omit<ActionsProps, 'actions' | 'primary'> & { action: TutorialAction }): ReactElement {
  const site = action.kind === 'link';
  const ink = tone.ink;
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
      style={[styles.action, styles.actionOther]}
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
      style={[styles.action, styles.actionPrimary, primary.disabled && styles.actionDone]}
    >
      <Text style={[styles.actionWords, { color: color.onPrimary }]}>{primary.words}</Text>
    </Pressable>
  );
}

// The step's buttons and 퀘스트에 넣기, one row of equal cells over the sheet's bottom (the user's choice of 2026-11-30,
// 가안): 길찾기, the AI's and a site's white with a grey line, and 퀘스트에 넣기 after them the one filled in navy.
export function Actions({ actions, primary, ...rest }: ActionsProps): ReactElement {
  return (
    <View style={styles.actions} testID="guide-actions">
      {actions.map((action) => (
        <ActionCell action={action} key={`${action.kind}-${action.words}`} {...rest} />
      ))}
      <PrimaryCell primary={primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: space[2] },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: ACTION_HEIGHT,
    paddingVertical: space[1],
    paddingHorizontal: space[2],
    borderRadius: radius.md,
  },
  actionPrimary: { backgroundColor: color.snuBlue },
  actionDone: { opacity: 0.5 },
  actionOther: { borderWidth: 1, borderColor: color.borderStrong, backgroundColor: color.surface },
  actionWords: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 15, lineHeight: 20 },
});
