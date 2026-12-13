/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { questsQuery } from '@/api/queries';
import type { OfficialRecruiting } from '@/api/quest-parts-types';
import type { JoinPolicy } from '@/api/types';
import {
  BottomSheet,
  color,
  FloorButtons,
  FooterFloor,
  font,
  Icon,
  RoundIcon,
  SheetTitle,
  space,
  text,
} from '@/design-system';
import { partyHeldAloneFor } from '@/features/events/adapter';
import { topicParticle } from '@/features/map/short-name';
import { joinLabel } from './post-card';
import { noteSheet, useOpened } from '@/telemetry';

// What the sheet asks the User to join: a post, or official recruiting.
export interface JoinSubject {
  title: string;
  time: string;
  place: string;
  members: string;
  fill: string;
  joinPolicy: JoinPolicy;
  // The Global Event it goes to, or null.
  eventId: string | null;
}

// Official recruiting as the sheet asks about it: its host in place of its members.
export function officialSubject(recruiting: OfficialRecruiting): JoinSubject {
  return {
    title: recruiting.title.replaceAll('\n', ' '),
    time: recruiting.time,
    place: recruiting.place,
    members: recruiting.host,
    fill: recruiting.fill,
    joinPolicy: 'open',
    eventId: null,
  };
}

interface JoinSheetProps<Subject extends JoinSubject> {
  post: Subject | null;
  onClose: () => void;
  onJoin: (post: Subject) => void;
}

function Row({ label, words }: { label: string; words: string }): ReactElement {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowWords}>{words}</Text>
    </View>
  );
}

// "이 행사로 올린 내 파티 ‘AI 커리어 설명회’는 없어져요": joining another Quest of an event ends the one the User holds
// alone for it.
function goneWords(title: string): string {
  return `이 행사로 올린 내 파티 ‘${title}’${topicParticle(title)} 없어져요`;
}

// The warning over the note when joining ends the User's own Quest of the event, or nothing.
function GoneNote({ eventId }: { eventId: string | null }): ReactElement | null {
  const quests = useQuery(questsQuery).data ?? [];
  const gone = partyHeldAloneFor(quests, eventId);
  if (gone === null) {
    return null;
  }
  return (
    <View style={styles.note}>
      <Icon color={color.danger} name="alert" size={16} />
      <Text style={styles.goneWords}>{goneWords(gone.title)}</Text>
    </View>
  );
}

// The sheet's head: the party icon and the question.
function JoinHead({ title }: { title: string }): ReactElement {
  return (
    <View style={styles.head}>
      <RoundIcon fill={color.partySoft} icon="users" ink={color.party} />
      <SheetTitle>{`‘${title}’에 참여할까요?`}</SheetTitle>
    </View>
  );
}

// The join confirm sheet, the frame's `PartyJoin`. Its note says that any member may switch the Party on, as the
// app has it (P06 spec, Rules), where the frame says the 파티장.
export function JoinSheet<Subject extends JoinSubject>({
  post,
  onClose,
  onJoin,
}: JoinSheetProps<Subject>): ReactElement {
  useOpened(post !== null, () => {
    noteSheet('/party/join-sheet');
  });
  return (
    <BottomSheet
      head={post === null ? undefined : <JoinHead title={post.title} />}
      label="참여 확인"
      onClose={onClose}
      open={post !== null}
    >
      {post === null ? null : (
        <>
          <View style={styles.body}>
            <View style={styles.rows}>
              <Row label="일정" words={post.time} />
              <Row label="장소" words={post.place} />
              <Row label="멤버" words={`${post.members} (${post.fill})`} />
            </View>
            <GoneNote eventId={post.eventId} />
            <View style={styles.note}>
              <Icon color={color.inkMuted} name="info" size={16} />
              <Text style={styles.noteWords}>멤버가 파티를 활성화하면, 수락한 멤버끼리 위치를 공유해요.</Text>
            </View>
          </View>
          <FooterFloor more={false}>
            <FloorButtons
              main={{
                label: joinLabel(post),
                onPress: () => {
                  onClose();
                  onJoin(post);
                },
              }}
              other={{ label: '취소', onPress: onClose }}
            />
          </FooterFloor>
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
  body: { gap: space[3], paddingHorizontal: space[5] },
  rows: { gap: space[2], padding: space[3], borderRadius: 12, backgroundColor: color.surfaceSubtle },
  row: { flexDirection: 'row', gap: space[3] },
  rowLabel: { width: 36, fontFamily: font.semiBold, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  rowWords: { flex: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.ink },
  note: { flexDirection: 'row', gap: 6 },
  noteWords: { flex: 1, ...text.caption, color: color.inkMuted },
  goneWords: { flex: 1, ...text.caption, fontFamily: font.semiBold, color: color.danger },
});
