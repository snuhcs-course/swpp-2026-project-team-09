/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { ShownQuest } from '@/api/quest-parts-types';
import { BottomSheet, color, FloorButtons, FooterFloor, font, SheetTitle, space } from '@/design-system';
import { changeOf, formOf, leastCapacity, missingOf, type PartyForm, staysAlone } from '@/features/party/making';
import { ROOM_WORDS } from '@/features/quests/room-words';
import { BoardRow, CapacityRow, VisibilityRows } from '../party/form/party-form-fields';
import { floorOf } from '../party/form/use-form-state';
import { useQuestChange } from './use-quest-change';

export const NEEDS_TEXT = '공개 파티는 소개 글이 있어야 해요';

interface SettingsSheetProps {
  quest: ShownQuest;
  open: boolean;
  onClose: () => void;
}

// What the sheet waits for: a text and a board only when it turns a 비공개 Quest 공개, as 파티 만들기 asks of a new
// 공개 파티. One already 공개 without them, which the main server keeps, still changes its 인원 or 참여 방식 (PR 843's
// review).
export function settingsMissing(quest: ShownQuest, shown: PartyForm): ('description' | 'board')[] {
  if (quest.joinPolicy !== 'closed' || shown.visibility !== 'public') {
    return [];
  }
  return missingOf(shown).filter((one): one is 'description' | 'board' => one === 'description' || one === 'board');
}

// The form as shown and sent: its 인원 raised to the least the 공개 범위 and the Holders allow.
function shownOf(form: PartyForm, holders: number): { shown: PartyForm; least: number } {
  const least = leastCapacity(holders, 0, form.visibility);
  return { shown: { ...form, capacity: Math.max(form.capacity, least) }, least };
}

// The sheet's body, which starts from the Quest as stored each time it opens.
function SettingsBody({ quest, onClose }: Omit<SettingsSheetProps, 'open'>): ReactElement {
  const [form, setForm] = useState(() => formOf(quest, null));
  const [saving, setSaving] = useState(false);
  const changeQuest = useQuestChange();
  const holders = quest.holders.length;
  const { shown, least } = shownOf(form, holders);
  const change = changeOf(quest, shown, staysAlone(shown, 0, quest));
  const missing = settingsMissing(quest, shown);
  const onChange = (next: Partial<PartyForm>): void => {
    setForm((now) => ({ ...now, ...next }));
  };
  return (
    <>
      <View style={styles.body}>
        <VisibilityRows form={shown} onChange={onChange} />
        {shown.visibility === 'public' ? (
          <BoardRow
            board={shown.board}
            frameRef={null}
            marked={missing.includes('board')}
            onChange={onChange}
            // 필수 only where the sheet asks for a board: a 비공개 Quest turned 공개 (`settingsMissing`).
            required={quest.joinPolicy === 'closed'}
          />
        ) : null}
        <CapacityRow floor={floorOf(holders, 0, shown, true)} form={shown} least={least} onChange={onChange} />
        {missing.includes('description') ? <Text style={styles.caption}>{NEEDS_TEXT}</Text> : null}
      </View>
      <FooterFloor more={false}>
        <FloorButtons
          main={{
            label: '저장',
            busy: saving,
            disabled: missing.length > 0 || Object.keys(change).length === 0,
            onPress: () => {
              setSaving(true);
              void changeQuest(quest.id, change).then((saved) => {
                setSaving(false);
                if (saved) {
                  onClose();
                }
              });
            },
          }}
        />
      </FooterFloor>
    </>
  );
}

// '파티 설정' in the shared bottom sheet (P06 ticket 90): 공개 범위, 참여 방식, 게시판 and 인원 as 파티 만들기 draws them,
// saved by its one button, without the whole edit screen.
export function SettingsSheet({ quest, open, onClose }: SettingsSheetProps): ReactElement {
  return (
    <BottomSheet
      head={<SheetTitle>{ROOM_WORDS.settings}</SheetTitle>}
      label={ROOM_WORDS.settings}
      onClose={onClose}
      open={open}
      testID="settings-sheet"
    >
      {open ? <SettingsBody onClose={onClose} quest={quest} /> : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[3], paddingHorizontal: space[5] },
  caption: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.inkMuted },
});
