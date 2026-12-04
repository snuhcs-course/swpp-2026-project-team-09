/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { interestsQuery, interestTopicsQuery, lobbyQuery } from '@/api/queries';
import {
  Button,
  cardStyles,
  Chip,
  color,
  EmptyState,
  ErrorState,
  font,
  FullScreenPanel,
  ListRow,
  LoadingState,
  RoundIcon,
  SectionHeader,
  space,
  text,
  ToggleGrid,
  useToast,
} from '@/design-system';
import { chosenTopics, hashtagChips, type InterestRow, interestRow, isChosenTopic } from '@/features/interests/adapter';
import { useInterestChanges } from '@/features/interests/use-interests';

export const TOPICS_NOTE = '맞는 행사와 모집을 지도에 표시하고, 새로 뜨면 알려 드려요';
export const SPOKEN_NOTE = 'AI에게 말로 맡긴 관심이에요. 행사와 모집만 지켜봐요';
export const HASHTAGS_NOTE = '프로필에만 보여요. 프로필 편집에서 바꿀 수 있어요';

const NO_NAMES: readonly string[] = [];

// The names of the main server's topics: undefined while they come, null from a main server without them.
function useTopicNames(): readonly string[] | null | undefined {
  return useQuery(interestTopicsQuery).data;
}

// Chooses or drops a topic at once. Its cell shows the change and takes no press until the list comes again; a
// failed change goes back.
function useTopicToggles(chosen: ReadonlyMap<string, string>): {
  pending: ReadonlyMap<string, boolean>;
  toggle: (name: string) => void;
} {
  const changes = useInterestChanges();
  const showToast = useToast();
  const [pending, setPending] = useState<ReadonlyMap<string, boolean>>(new Map());
  const settle = (name: string): void => {
    setPending((now) => new Map([...now].filter(([each]) => each !== name)));
  };
  const toggle = (name: string): void => {
    const id = chosen.get(name);
    setPending((now) => new Map(now).set(name, id === undefined));
    const change = id === undefined ? changes.watch(name) : changes.remove(id);
    change.then(
      () => {
        settle(name);
      },
      () => {
        settle(name);
        showToast(id === undefined ? '주제를 고르지 못했어요' : '주제를 빼지 못했어요', { icon: 'failure' });
      },
    );
  };
  return { pending, toggle };
}

function Topics({ names }: { names: readonly string[] }): ReactElement {
  const interests = useQuery(interestsQuery).data;
  const chosen = chosenTopics(interests ?? [], names);
  const { pending, toggle } = useTopicToggles(chosen);
  const toggles = names.map((name) => ({
    key: name,
    name,
    on: pending.get(name) ?? chosen.has(name),
    busy: pending.has(name) || interests === undefined,
  }));
  const count = toggles.filter(({ on }) => on).length;
  return (
    <View style={[cardStyles.card, styles.card]} testID="interest-topics">
      <View style={styles.head}>
        <SectionHeader>관심 주제</SectionHeader>
        <Text style={styles.count}>{`${String(count)}개 고름`}</Text>
      </View>
      <Text style={styles.note}>{TOPICS_NOTE}</Text>
      <ToggleGrid onToggle={toggle} toggles={toggles} />
    </View>
  );
}

// 관심 주제 while its names come, or when they cannot: nothing from a main server without them.
function TopicsCard(): ReactElement | null {
  const { data, isPending, refetch } = useQuery(interestTopicsQuery);
  if (data === null) {
    return null;
  }
  if (data === undefined) {
    return (
      <View style={[cardStyles.card, styles.card]}>
        <SectionHeader>관심 주제</SectionHeader>
        {isPending ? (
          <LoadingState />
        ) : (
          <ErrorState
            onRetry={() => {
              void refetch();
            }}
          />
        )}
      </View>
    );
  }
  return <Topics names={data} />;
}

function Hashtags(): ReactElement {
  const hashtags = useQuery(lobbyQuery).data?.profile.hashtags ?? [];
  return (
    <View style={[cardStyles.card, styles.card]}>
      <SectionHeader>프로필 관심사</SectionHeader>
      {hashtags.length === 0 ? (
        <Text style={styles.note}>프로필에 넣은 관심사가 없어요</Text>
      ) : (
        <View style={styles.chips}>
          {hashtagChips(hashtags).map((hashtag) => (
            <Chip key={hashtag} size="sm">
              {hashtag}
            </Chip>
          ))}
        </View>
      )}
      <Text style={styles.note}>{HASHTAGS_NOTE}</Text>
    </View>
  );
}

interface WatchedRowProps {
  row: InterestRow;
  // The card's last row, which ends it with no line under it.
  last: boolean;
  removing: boolean;
  onRemove: () => void;
}

function WatchedRow({ row, last, removing, onRemove }: WatchedRowProps): ReactElement {
  return (
    <ListRow
      last={last}
      leading={<RoundIcon fill={color.blue50} icon="bell" ink={color.snuBlue} />}
      lines={row.topics === null ? [] : [row.topics]}
      title={row.title}
      trailing={
        <Button disabled={removing} label={`${row.title} 지우기`} onPress={onRemove} variant="secondary">
          지우기
        </Button>
      }
    />
  );
}

// Removes an interest, its row disabled until the list comes again without it.
function useRemoving(): [ReadonlySet<string>, (id: string) => void] {
  const changes = useInterestChanges();
  const showToast = useToast();
  const [removing, setRemoving] = useState<ReadonlySet<string>>(new Set());
  const settle = (id: string): void => {
    setRemoving((now) => new Set([...now].filter((each) => each !== id)));
  };
  const remove = (id: string): void => {
    setRemoving((now) => new Set(now).add(id));
    changes.remove(id).then(
      () => {
        settle(id);
        showToast('관심을 지웠어요', { icon: 'success' });
      },
      () => {
        settle(id);
        showToast('지우지 못했어요', { icon: 'failure' });
      },
    );
  };
  return [removing, remove];
}

// The interests said to the Assistant: the watched interests that are not a chosen topic. A main server that keeps no
// watched interests yet is a list without any.
function Watched(): ReactElement {
  const { data, isPending, refetch } = useQuery(interestsQuery);
  const names = useTopicNames() ?? NO_NAMES;
  const [removing, remove] = useRemoving();
  const rows =
    data === undefined
      ? undefined
      : (data ?? []).filter((interest) => !isChosenTopic(interest, names)).map((each) => interestRow(each, names));
  return (
    <View style={[cardStyles.card, styles.card]}>
      <SectionHeader>맡겨 둔 관심</SectionHeader>
      <Text style={styles.note}>{SPOKEN_NOTE}</Text>
      {rows === undefined && isPending ? <LoadingState /> : null}
      {rows === undefined && !isPending ? (
        <ErrorState
          onRetry={() => {
            void refetch();
          }}
        />
      ) : null}
      {rows?.length === 0 ? <EmptyState words="맡겨 둔 관심이 없어요" /> : null}
      {rows?.map((row, index) => (
        <WatchedRow
          key={row.id}
          last={index === rows.length - 1}
          onRemove={() => {
            remove(row.id);
          }}
          removing={removing.has(row.id)}
          row={row}
        />
      ))}
    </View>
  );
}

// 관심사, from 내 정보 (P05 ticket 08): the topics of the main server's list, chosen and dropped with a tap, the
// interests said to the Assistant, each with a way to stop it, and the profile's hashtags, which match nothing.
export function InterestsScreen(): ReactElement {
  return (
    <FullScreenPanel leave={{ kind: 'back', onPress: router.back }} subtle title="관심사">
      <View style={styles.body}>
        <TopicsCard />
        <Watched />
        <Hashtags />
      </View>
    </FullScreenPanel>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[3], padding: space[4] },
  card: { gap: space[2] },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  count: {
    paddingTop: space[3],
    paddingBottom: space[1],
    fontFamily: font.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: color.snuBlue,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  note: { ...text.caption, color: color.inkMuted },
});
