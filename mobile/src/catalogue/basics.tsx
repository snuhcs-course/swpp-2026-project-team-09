/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import {
  ActionRow,
  Avatar,
  Badge,
  Button,
  ButtonRow,
  Chip,
  color,
  Icon,
  ICON_NAMES,
  MapAnswerMark,
  MapRestaurant,
  MapPerson,
  MapPin,
  MapStop,
  space,
  text,
  useNotReadyToast,
} from '@/design-system';
import samplePhoto from '../../assets/images/icon.png';
import { Row, Section } from './layout';

// The sections show what the design system's own previews show, in the same order, so that the two can be laid side
// by side. A variant the previews lack follows theirs.

export function Icons(): ReactElement {
  return (
    <Section name="Icon">
      <Row>
        {ICON_NAMES.map((name) => (
          <View key={name} style={styles.icon}>
            <Icon name={name} size={24} />
            <Text style={styles.iconName}>{name}</Text>
          </View>
        ))}
      </Row>
    </Section>
  );
}

export function Buttons(): ReactElement {
  return (
    <Section name="Button">
      <Row gap={space[2]}>
        <Button>파티 참여</Button>
        <Button variant="secondary">자세히</Button>
        <Button variant="ghost">건너뛰기</Button>
        <Button variant="danger">파티 나가기</Button>
        <Button disabled>마감</Button>
      </Row>
      <Row gap={space[2]}>
        <Button icon="usersPlus" label="친구 추가" variant="secondary" />
        <Button icon="crown" label="파티장 넘기기" variant="secondary" />
        <Button icon="userMinus" label="내보내기" variant="danger" />
        <Button disabled icon="usersPlus" label="친구 요청됨" variant="secondary" />
      </Row>
      <Button full icon="users" size="lg">
        함께 갈 사람 찾기
      </Button>
    </Section>
  );
}

// The button row of the cards and the answer (the card button rules of 2026-12-01).
export function ButtonRows(): ReactElement {
  const showNotReady = useNotReadyToast();
  return (
    <Section name="ButtonRow · ActionRow">
      <ButtonRow
        main={{ label: '같이 갈 사람 찾기', onPress: showNotReady }}
        other={{ label: '자세히 보기', onPress: showNotReady }}
      />
      <ButtonRow main={{ label: '메뉴 보기', onPress: showNotReady }} />
      <ButtonRow other={{ label: '바꾸기', onPress: showNotReady }} />
      <ButtonRow other={{ label: '철회', onPress: showNotReady, danger: true }} />
      <ButtonRow main={{ label: '참여하기', onPress: showNotReady, busy: true }} />
      <ActionRow action={{ label: '같이 갈 파티', onPress: showNotReady }} />
      <ButtonRow
        main={{ label: '수락', onPress: showNotReady }}
        other={{ label: '거절', onPress: showNotReady }}
        size="bar"
      />
      <ButtonRow
        back={{ label: '취소하지 않기', onPress: showNotReady }}
        main={{ label: '예약 취소', onPress: showNotReady, danger: true }}
        size="bar"
      />
      <ButtonRow
        main={{ label: '김민수 초대하고 바꾸기', onPress: showNotReady }}
        other={{ label: '다른 시간 보기', onPress: showNotReady }}
        size="bar"
        stackWhenLong
      />
    </Section>
  );
}

export function Chips(): ReactElement {
  const [selected, setSelected] = useState(true);
  const [tags, setTags] = useState(['#러닝']);
  const [chosen, setChosen] = useState(['#재즈']);
  return (
    <Section name="Chip">
      <Row>
        <Chip>#AI커리어</Chip>
        <Chip
          onPress={() => {
            setSelected(!selected);
          }}
          selected={selected}
        >
          #보드게임
        </Chip>
        {tags.map((tag) => (
          <Chip
            key={tag}
            onRemove={() => {
              setTags(tags.filter((other) => other !== tag));
            }}
          >
            {tag}
          </Chip>
        ))}
        {chosen.map((tag) => (
          <Chip
            key={tag}
            onRemove={() => {
              setChosen(chosen.filter((other) => other !== tag));
            }}
            selected
          >
            {tag}
          </Chip>
        ))}
        <Chip size="sm">#작은칩</Chip>
      </Row>
    </Section>
  );
}

export function Badges(): ReactElement {
  return (
    <Section name="Badge">
      <Row>
        <Badge tone="official">공식 행사</Badge>
        <Badge tone="private">내 일정</Badge>
        <Badge tone="party">파티 3/5</Badge>
        <Badge tone="friend">친구</Badge>
        <Badge tone="quest">퀘스트</Badge>
        <Badge tone="live">위치 공유 중</Badge>
        <Badge tone="warning">샘플 데이터</Badge>
        <Badge tone="danger">마감</Badge>
        <Badge>정원 30명</Badge>
        <Badge icon={false} tone="official">
          아이콘 없음
        </Badge>
      </Row>
    </Section>
  );
}

export function Avatars(): ReactElement {
  return (
    <Section name="Avatar">
      <Row gap={space[5]}>
        <Avatar name="김민준" size="sm" />
        <Avatar name="이서연" status="free" />
        <Avatar name="박지호" status="class" />
        <Avatar name="정하은" ring="friend" status="moving" />
        <Avatar name="Alex Kim" size="lg" status="off" />
        <Avatar name="사진" source={samplePhoto} />
      </Row>
    </Section>
  );
}

// The marks of an answer on the map, as the stored answer to "배고파, 민수랑 같이" draws them.
function AnswerMarks(): ReactElement {
  return (
    <>
      <MapAnswerMark
        label={{ side: 'right', tone: 'person', title: '나 · 15분', line: null, number: null }}
        symbol={{ type: 'me' }}
      />
      <MapAnswerMark
        label={{ side: 'right', tone: 'person', title: '민수 · 18분', line: null, number: null }}
        symbol={{ type: 'face', name: '민수', dashed: true }}
      />
      <MapAnswerMark
        label={{ side: 'left', tone: 'person', title: '민수 · 아직 안 봄', line: null, number: null }}
        symbol={{ type: 'face', name: '민수', dashed: true, badge: 'waiting' }}
      />
      <MapAnswerMark
        label={{ side: 'right', tone: 'person', title: '지은 · 수락', line: null, number: null }}
        symbol={{ type: 'face', name: '지은', dashed: true, badge: 'accepted' }}
      />
      <MapAnswerMark
        label={{ side: 'below', tone: 'pick', title: '학생회관식당', line: '12:33 점심', number: null }}
        symbol={{ type: 'dot', role: 'pick', number: 1 }}
      />
      <MapAnswerMark
        label={{ side: 'left', tone: 'candidate', title: '301동식당', line: null, number: 2 }}
        symbol={null}
      />
      <MapAnswerMark
        label={{ side: 'left', tone: 'candidate', title: '3식당', line: null, number: null }}
        symbol={{ type: 'dot', role: 'candidate', number: 3 }}
      />
      <MapAnswerMark
        label={{ side: 'left', tone: 'dropped', title: '3식당 · 14분밖에 못 있어요', line: null, number: null }}
        symbol={{ type: 'dot', role: 'dropped', number: null }}
      />
      <MapAnswerMark
        label={{ side: 'left', tone: 'next', title: '13:00 수업 · 24동', line: null, number: null }}
        symbol={{ type: 'dot', role: 'next', number: null }}
      />
      <MapAnswerMark
        label={{ side: 'above', tone: 'meeting', title: '12:18 민수와 만남', line: null, number: null }}
        symbol={null}
      />
    </>
  );
}

export function MapPins(): ReactElement {
  return (
    <Section name="MapPin">
      <View style={styles.pins}>
        <MapPin kind="me" />
        <MapPin kind="me" small />
        <MapPin count={3} kind="official" label="채용설명회" />
        <MapPin kind="official" label="선택됨" selected />
        <MapPin kind="private" label="스터디" />
        <MapPin kind="party" label="AI 파티" />
        <MapPin kind="quest" label="점심 퀘스트" />
        <MapPin kind="friend" label="서연" name="이서연" status="free" />
        <MapPin kind="dining" label="학생회관" />
        <MapPin kind="shuttle" />
        <MapPin kind="library" label="관정관" />
        <MapPin icon="book" kind="official" label="다른 아이콘" />
        <MapPin kind="friend" label="사진" name="사진" source={samplePhoto} />
        <MapPin far kind="official" />
        <MapPin far kind="party" selected />
        <MapStop />
        <MapRestaurant />
        <MapRestaurant selected />
        <MapPerson name="김민준" small tone="free" />
        <MapPerson name="정하은" tone="class" />
        <MapPerson name="임채원" selected tone="moving" />
        <MapPerson name="오현우" tone="member" />
        <AnswerMarks />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  icon: {
    alignItems: 'center',
    gap: space[1],
    width: 56,
  },
  iconName: { ...text.micro, color: color.inkMuted },
  pins: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: space[6],
    padding: space[4],
    backgroundColor: color.surfaceSubtle,
  },
});
