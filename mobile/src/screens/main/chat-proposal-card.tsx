/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { openBrowserAsync } from 'expo-web-browser';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { FacilityBooking, QuestProposal } from '@/api/assistant-types';
import { Button, cardStyles, color, font, Icon, type IconName, kindTone, space, text } from '@/design-system';
import { boardName } from '@/features/party/boards';
import { type PartyForm, proposalForm } from '@/features/party/making';
import { whenOf } from '@/features/party/posts';
import { makingWordsOf } from '@/features/quests/room-words';

// Where a Proposal's making stands: not yet, on its way, or done, after which the card makes nothing more; `stale`, a
// change of a made 파티 whose step changed since it came (P04 ticket 27), which sends nothing more either.
export type ProposalMaking = 'ready' | 'making' | 'made' | 'stale';

interface ChatProposalCardProps {
  proposal: QuestProposal;
  making: ProposalMaking;
  // 만들기: makes the Quest as the party form does.
  onMake: () => void;
  // 수정: opens the party form filled with it.
  onEdit: () => void;
  // The rows a change of a made 파티 moves, whose values stand out (P04 ticket 28).
  moved?: readonly string[];
  // Its actions stand in the row over the input (P05 ticket 116): the card draws them no more.
  docked?: boolean;
}

const EMPTY = '없음';

interface Row {
  icon: IconName;
  label: string;
  value: string;
}

// Where it meets: the Proposal's Place by name, else the event's place the form takes.
function whereOf({ place }: QuestProposal, form: PartyForm): string {
  if (place !== null) {
    return place.name;
  }
  return form.place !== undefined && 'label' in form.place ? form.place.label : EMPTY;
}

// The party form's fields, as the form the Proposal fills holds them, empty where it gives none. A 비공개 파티 has no
// Board, so no 게시판 row; the photo and the tags are not shown.
function rowsOf(proposal: QuestProposal, form: PartyForm): Row[] {
  const policy = form.policy === 'open' ? '바로 참여' : '승인 후 참여';
  const shared = form.visibility === 'public';
  const invitees = proposal.invitees.map(({ name }) => name).join(', ');
  const board: Row[] = shared
    ? [{ icon: 'layers', label: '게시판', value: form.board === null ? EMPTY : boardName(form.board) }]
    : [];
  return [
    { icon: 'edit', label: '제목', value: form.title },
    { icon: 'lock', label: '공개 범위', value: shared ? `공개 · ${policy}` : '비공개' },
    ...board,
    { icon: 'clock', label: '언제', value: form.startsAt === null ? EMPTY : whenOf(form.startsAt) },
    { icon: 'pin', label: '어디서', value: whereOf(proposal, form) },
    { icon: 'calendar', label: '관련 행사', value: form.event?.title ?? EMPTY },
    { icon: 'user', label: '친구 초대', value: invitees === '' ? EMPTY : invitees },
    { icon: 'users', label: '인원', value: `${String(form.capacity)}명` },
  ];
}

// What a change of a made 파티 can move, and the title that names it: its other rows and its text stay as made, and
// leaving them out keeps 파티 보기 and 바꾸기 in view (from the screens of P04 ticket 25).
const CHANGED_ROWS = new Set(['제목', '언제', '어디서']);

function changedRows(rows: readonly Row[]): Row[] {
  return rows.filter(({ label }) => CHANGED_ROWS.has(label));
}

// What making a Proposal says: 퀘스트 만들기 for one the User takes alone (비공개, for one, nobody invited), else 파티
// 모집하기, and the same words while it is on its way and once made (P06 ticket 195).
export function makeWordsOf(
  proposal: Pick<QuestProposal, 'joinPolicy' | 'capacity' | 'invitees'>,
): Record<ProposalMaking, string> {
  const alone = proposal.joinPolicy === 'closed' && proposal.capacity <= 1 && proposal.invitees.length === 0;
  const { ready, making, made } = makingWordsOf(alone);
  return { ready, making, made, stale: ready };
}

// A 파티 already made, changed in place (P04 ticket 25).
export const CHANGE_WORDS: Record<ProposalMaking, string> = {
  ready: '바꾸기',
  making: '바꾸는 중',
  made: '바꿨어요',
  stale: '바꾸기',
};

// 시설 예약하기 under a made Proposal at a Place booked online: it opens the Place's booking page, since the Assistant
// cannot book the facility itself. Its label names the page, such as 체육시설 예약 목록.
function BookingButton({ booking }: { booking: FacilityBooking }): ReactElement {
  return (
    <View style={styles.booking}>
      <Button
        full
        label={`시설 예약하기, ${booking.label}`}
        onPress={() => {
          void openBrowserAsync(booking.url).catch(() => null);
        }}
        variant="secondary"
      >
        시설 예약하기
      </Button>
      <Text style={styles.bookingLabel}>{booking.label}</Text>
    </View>
  );
}

// The Proposal of an answer: the 파티 the Assistant filled in, as rows of the form's fields and its recruiting text
// under them, which the Assistant may have written, with 수정 and 만들기. Nothing is made until 만들기 is pressed, or
// until the form 수정 opens is sent. Once on its way or made, neither does anything more. Made, a Proposal whose
// Place is booked online shows 시설 예약하기 under them.
// With a change of a 파티 already made (P04 ticket 25), it is that 파티 with the new time or place, and its buttons
// are 파티 보기, which opens its room, and 바꾸기.
export function ChatProposalCard({
  proposal,
  making,
  onMake,
  onEdit,
  moved = [],
  docked = false,
}: ChatProposalCardProps): ReactElement {
  const form = proposalForm(proposal);
  const changes = proposal.change !== undefined;
  return (
    <View style={[cardStyles.card, styles.card]} testID="proposal-card">
      <Text accessibilityRole="header" style={styles.kicker}>
        {changes ? '파티 바꾸기' : '새 파티'}
      </Text>
      <View>
        {(changes ? changedRows(rowsOf(proposal, form)) : rowsOf(proposal, form)).map(({ icon, label, value }) => (
          <View accessibilityLabel={`${label} ${value}`} accessible key={label} style={styles.row}>
            <Icon color={color.inkMuted} name={icon} size={16} />
            <Text style={styles.label}>{label}</Text>
            <Text style={[styles.value, value === EMPTY && styles.empty, moved.includes(label) && styles.moved]}>
              {value}
            </Text>
          </View>
        ))}
      </View>
      {form.description === '' || changes ? null : <Text style={styles.description}>{form.description}</Text>}
      {docked ? null : (
        <View style={styles.buttons}>
          <View style={styles.button}>
            <Button disabled={making !== 'ready' && !changes} full onPress={onEdit} variant="secondary">
              {changes ? '파티 보기' : '수정'}
            </Button>
          </View>
          <View style={styles.button}>
            <Button disabled={making !== 'ready'} full onPress={onMake} variant="primary">
              {(changes ? CHANGE_WORDS : makeWordsOf(proposal))[making]}
            </Button>
          </View>
        </View>
      )}
      {making === 'made' && proposal.place?.booking ? <BookingButton booking={proposal.place.booking} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space[1], marginTop: space[2] },
  // A Proposal is a Quest's: its head and its moved values in the party's colour (`kindTone`).
  kicker: { ...text.caption, fontFamily: font.semiBold, color: kindTone.party.ink },
  description: { ...text.body, marginTop: space[2], color: color.ink },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 36,
    borderBottomWidth: 1,
    borderBottomColor: color.border,
  },
  label: { ...text.body, width: 72, color: color.inkMuted },
  value: { ...text.body, flex: 1, textAlign: 'right', color: color.ink },
  empty: { color: color.inkMuted },
  moved: { fontFamily: font.semiBold, color: kindTone.party.ink },
  buttons: { flexDirection: 'row', gap: space[2], marginTop: space[3] },
  button: { flex: 1 },
  booking: { gap: space[1], marginTop: space[2] },
  bookingLabel: { ...text.caption, textAlign: 'center', color: color.inkMuted },
});
