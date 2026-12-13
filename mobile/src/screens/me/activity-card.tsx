/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { WatchedInterest } from '@/api/interest-types';
import { friendsQuery, interestsQuery } from '@/api/queries';
import type { Friend } from '@/api/types';
import { color, font, Icon, type IconName, ListRow, RowCard, space, text } from '@/design-system';
import { TourAnchor } from '@/features/tour/anchors';

interface ActivityRowProps {
  icon: IconName;
  label: string;
  value: string;
  onPress: () => void;
}

function ActivityRow({ icon, label, value, onPress }: ActivityRowProps): ReactElement {
  return (
    <ListRow
      label={value === '' ? label : `${label} ${value}`}
      leading={<Icon color={color.inkMuted} name={icon} size={20} />}
      onPress={onPress}
      title={label}
      trailing={
        <View style={styles.value}>
          {value === '' ? null : <Text style={styles.valueWords}>{value}</Text>}
          <Icon color={color.inkMuted} name="chevronRight" size={16} />
        </View>
      }
    />
  );
}

function friendCountOf(friends: Friend[]): string {
  return String(friends.length);
}

// None from a main server that keeps no watched interests yet.
function interestCountOf(interests: WatchedInterest[] | null): string {
  return interests === null ? '' : String(interests.length);
}

// The ways from 내 정보 to the User's Friends and interests; their Parties are the 파티 tab's 내 파티 and their Quests the
// map's Quest list (P06 ticket 151).
export function ActivityCard(): ReactElement {
  const friends = useQuery({ ...friendsQuery, select: friendCountOf }).data ?? '';
  const interests = useQuery({ ...interestsQuery, select: interestCountOf }).data ?? '';
  return (
    <RowCard>
      <TourAnchor name="me.friends">
        <ActivityRow
          icon="user"
          label="친구 관리"
          onPress={() => {
            router.push('/me/friends');
          }}
          value={friends}
        />
      </TourAnchor>
      <ActivityRow
        icon="bell"
        label="관심사"
        onPress={() => {
          router.push('/me/interests');
        }}
        value={interests}
      />
    </RowCard>
  );
}

const styles = StyleSheet.create({
  value: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  valueWords: { ...text.caption, fontSize: 13, lineHeight: 18, fontFamily: font.semiBold, color: color.inkMuted },
});
