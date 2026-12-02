/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { questsQuery } from '@/api/queries';
import type { OfficialRecruiting } from '@/api/quest-parts-types';
import type { JoinPolicy, SubQuest } from '@/api/types';
import { now } from '@/clock';
import { BottomSheet, color, FloorButtons, FooterFloor, font, Icon, SheetTitle, space, text } from '@/design-system';
import { partyHeldAloneFor } from '@/features/events/adapter';
import { stepsAhead } from '@/features/quests/plan-steps';
import { stepWhen } from '@/korea-time';
import { topicParticle } from '@/features/map/short-name';
import { joinLabel } from './post-card';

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
  // A post's steps, of which 일정 lists those ahead; without them, the one `time` and `place`.
  steps?: readonly SubQuest[];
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

function Row({ label, children }: { label: string; children: ReactNode }): ReactElement {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowWords}>{children}</View>
    </View>
  );
}

const SHOWN_STEPS = 3;

// 일정's lines: every step ahead in time order, "내일 12:00–12:25 · 학생회관", the first three and "외 N개" for the
// rest (P06-201: the event's step alone was shown, ahead of an earlier step).
export function scheduleLines(subject: Pick<JoinSubject, 'steps' | 'time' | 'place'>, at: Date): string[] {
  if (subject.steps === undefined) {
    return [`${subject.time} · ${subject.place}`];
  }
  const lines = stepsAhead(subject.steps, at).map(
    ({ startsAt, endsAt, place }) => `${stepWhen(startsAt, endsAt, at)} · ${place?.label ?? '장소 미정'}`,
  );
  const rest = lines.length - SHOWN_STEPS;
  return rest > 0 ? [...lines.slice(0, SHOWN_STEPS), `외 ${String(rest)}개`] : lines;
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

function questionOf(joinPolicy: JoinPolicy): string {
  return joinPolicy === 'approval' ? '이 파티에 참여를 신청할까요?' : '이 파티에 참여할까요?';
}

// The join confirm sheet, in the frame of the app's confirm sheets: the question, then 파티, 일정 and 멤버, and for an
// Approval 파티 that the Leader lets the User in (P06-201, the owner's points 16, 17 and 23).
export function JoinSheet<Subject extends JoinSubject>({
  post,
  onClose,
  onJoin,
}: JoinSheetProps<Subject>): ReactElement {
  return (
    <BottomSheet
      head={post === null ? undefined : <SheetTitle>{questionOf(post.joinPolicy)}</SheetTitle>}
      label="참여 확인"
      onClose={onClose}
      open={post !== null}
    >
      {post === null ? null : (
        <>
          <View style={styles.body}>
            <View style={styles.rows}>
              <Row label="파티">
                <Text style={[styles.rowWords, styles.title]}>{post.title}</Text>
              </Row>
              <Row label="일정">
                {scheduleLines(post, now()).map((line) => (
                  <Text key={line} style={styles.rowWords} testID="join-step">
                    {line}
                  </Text>
                ))}
              </Row>
              <Row label="멤버">
                <Text style={styles.rowWords}>{`${post.members} (${post.fill})`}</Text>
              </Row>
            </View>
            {post.joinPolicy === 'approval' ? <Text style={styles.noteWords}>파티장이 수락하면 들어가요.</Text> : null}
            <GoneNote eventId={post.eventId} />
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
  body: { gap: space[3], paddingHorizontal: space[5] },
  rows: { gap: space[2], padding: space[3], borderRadius: 12, backgroundColor: color.surfaceSubtle },
  row: { flexDirection: 'row', gap: space[3] },
  rowLabel: { width: 36, fontFamily: font.semiBold, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  rowWords: { flex: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.ink },
  title: { fontFamily: font.semiBold },
  note: { flexDirection: 'row', gap: 6 },
  noteWords: { flex: 1, ...text.caption, color: color.inkMuted },
  goneWords: { flex: 1, ...text.caption, fontFamily: font.semiBold, color: color.danger },
});
