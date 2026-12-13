/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import {
  DayTile,
  AppBar,
  Avatar,
  BottomSheet,
  Button,
  ChipRow,
  ChoiceGrid,
  color,
  EmptyState,
  ErrorState,
  FloorButtons,
  FullScreenPanel,
  IconButton,
  ListRow,
  LoadingState,
  QuestRound,
  questTone,
  radius,
  SearchField,
  SectionHeader,
  SegmentedTabs,
  SidePanel,
  space,
  SwitchRow,
  text,
  useNotReadyToast,
} from '@/design-system';
import { Section } from './layout';

// The parts that the screens around the map repeat: bars, panels, sheets, lists and their states.

export function AppBars(): ReactElement {
  const showNotReady = useNotReadyToast();
  return (
    <Section name="AppBar">
      <AppBar actions={<Button icon="plus">만들기</Button>} title="파티" />
      <AppBar leave={{ kind: 'back', onPress: showNotReady }} title="프로필 편집" />
      <AppBar count={12} leave={{ kind: 'close', onPress: showNotReady }} title="퀘스트" />
    </Section>
  );
}

export function FullScreenPanels(): ReactElement {
  const showNotReady = useNotReadyToast();
  return (
    <Section name="FullScreenPanel">
      <View style={styles.frame}>
        <FullScreenPanel
          footer={<FloorButtons main={{ label: '저장', onPress: showNotReady }} />}
          leave={{ kind: 'back', onPress: showNotReady }}
          title="프로필 편집"
        >
          <Text style={styles.body}>기본 정보</Text>
        </FullScreenPanel>
      </View>
    </Section>
  );
}

export function Panels(): ReactElement {
  const [open, setOpen] = useState<'side' | 'sheet' | null>(null);
  const close = (): void => {
    setOpen(null);
  };
  return (
    <Section name="SidePanel · BottomSheet">
      <View style={styles.row}>
        <Button
          onPress={() => {
            setOpen('side');
          }}
          variant="secondary"
        >
          패널 열기
        </Button>
        <Button
          onPress={() => {
            setOpen('sheet');
          }}
          variant="secondary"
        >
          시트 열기
        </Button>
      </View>
      <SidePanel label="친구" onClose={close} open={open === 'side'}>
        <AppBar actions={<IconButton icon="x" label="닫기" onPress={close} />} count={12} line={false} title="친구" />
      </SidePanel>
      <BottomSheet label="파티 찾기" onClose={close} open={open === 'sheet'}>
        <Text style={styles.body}>같이 갈 파티</Text>
      </BottomSheet>
    </Section>
  );
}

// A weekday, Saturday and Sunday: the day, the top line and the weekday.
const DAYS: readonly (readonly [number, string, number])[] = [
  [6, '오늘', 2],
  [10, '토', 6],
  [11, '일', 0],
];

export function Filters(): ReactElement {
  const [tab, setTab] = useState<'find' | 'mine' | 'invites'>('find');
  const [chip, setChip] = useState<'all' | 'on' | 'off'>('all');
  const [query, setQuery] = useState('');
  const [day, setDay] = useState(6);
  return (
    <Section name="SegmentedTabs · ChipRow · SearchField · DayTile">
      <SegmentedTabs
        onSelect={setTab}
        segments={[
          { key: 'find', label: '찾기' },
          { key: 'mine', label: '내 파티', count: 2 },
          { key: 'invites', label: '초대', count: 1, alert: true },
        ]}
        selected={tab}
      />
      <ChipRow
        chips={[
          { key: 'all', label: '전체', count: 12 },
          { key: 'on', label: '위치 켜짐', count: 10 },
          { key: 'off', label: '위치 꺼짐', count: 0 },
        ]}
        hideEmpty
        onSelect={setChip}
        selected={chip}
      />
      <SearchField label="친구 검색" onChangeText={setQuery} placeholder="친구 검색" value={query} />
      <View style={styles.row}>
        {DAYS.map(([date, top, weekday]) => (
          <DayTile
            date={date}
            key={date}
            label={`10월 ${date}일`}
            onPress={() => {
              setDay(date);
            }}
            selected={date === day}
            top={top}
            weekday={weekday}
          />
        ))}
      </View>
    </Section>
  );
}

export function ListRows(): ReactElement {
  const showNotReady = useNotReadyToast();
  const [sharing, setSharing] = useState(true);
  return (
    <Section name="ListRow · SectionHeader · SwitchRow">
      <View style={styles.list}>
        <SectionHeader>위치 켜짐 · 10</SectionHeader>
        <ListRow
          aside="컴퓨터공학부"
          leading={<Avatar name="김민준" status="on" />}
          lines={['중앙도서관']}
          title="김민준"
          trailing={<IconButton icon="calendar" label="김민준님과 파티 만들기" onPress={showNotReady} />}
        />
        <SectionHeader>오늘 · 10월 1일 (목)</SectionHeader>
        <ListRow
          kicker={{ words: '강의', color: questTone.class.kicker }}
          label="강의 · 자료구조 · 301동 118호 · 14:00"
          large
          leading={<QuestRound tone="class" />}
          lines={['301동 118호']}
          onPress={showNotReady}
          title="자료구조"
          trailing={<Text style={styles.time}>14:00</Text>}
        />
        <SwitchRow
          description="화면이 꺼져도 30초마다 위치를 보내요"
          label="백그라운드에서도 공유"
          onValueChange={setSharing}
          value={sharing}
        />
      </View>
    </Section>
  );
}

export function ChoiceGrids(): ReactElement {
  const showNotReady = useNotReadyToast();
  return (
    <Section name="ChoiceGrid">
      <ChoiceGrid
        choices={[
          { key: 'f5', name: '하은', value: '160m', faint: false, label: '하은, 160m, 추가' },
          { key: 'f6', name: '도윤', value: '720m', faint: false, label: '도윤, 720m, 추가' },
          { key: 'f1', name: '민준', value: '3분 전', faint: false, label: '민준, 3분 전, 추가' },
          { key: 'f11', name: '지우', value: '위치 모름', faint: true, label: '지우, 위치 모름, 추가' },
          { key: 'f12', name: '예린', value: '위치 모름', faint: true, label: '예린, 위치 모름, 추가' },
        ]}
        disabled={false}
        onChoose={showNotReady}
      />
    </Section>
  );
}

export function States(): ReactElement {
  const showNotReady = useNotReadyToast();
  return (
    <Section name="EmptyState · LoadingState · ErrorState">
      <View style={styles.list}>
        <EmptyState words="결과 없음" />
        <LoadingState />
        <ErrorState onRetry={showNotReady} />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[3] },
  frame: { height: 320, overflow: 'hidden', borderRadius: radius.lg, borderWidth: 1, borderColor: color.border },
  list: { paddingHorizontal: space[4], borderRadius: radius.lg, backgroundColor: color.surface },
  body: { ...text.body, padding: space[4], color: color.ink },
  time: { ...text.label, color: color.ink },
});
