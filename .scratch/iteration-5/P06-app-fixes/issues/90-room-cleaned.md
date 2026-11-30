# 90: The party room, cleaned

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app only (EAS Update).

## What was wrong

The user looked at the party room on the phone (2026-11-30) and found it weak: the same step shown twice (the grey box and the 일정 row, and with one step its name was the title again), a heavy 파티 활성화 that looked the same when it could not be turned on (the reason came only after a press), five kinds of shape (icon tiles, round "?", the "+ 추가" pill, a red outlined button, a form card), an orange clock nobody was told the meaning of, a small pencil and ✕ side by side, a maker row that read like a board post ("· 방금"), the step form as a card nested in the page, "?" help that covered what was under it, and "수정, 친구 초대, 파티 없애기가 좀 숨어있다", with 파티 없애기 the one button always pinned to the bottom.

The approved redraw: `.scratch/iteration-5/notes-ko/handoff/room-critique/index.html` ("방의 자세한 모습"). The room stays the one place that edits a 파티; looking at a 파티 on the map is the Party scene (P06 ticket 89), not built here.

## What changes

- Head: the room's kind word (혼자, 비공개 파티 or 공개 파티) over the title; the maker's row with the department only; the text. The grey box goes. With two or more steps one summary line says the next: its round, its name unless it is the title, and "다음 · 오늘 15:00–16:00 · 제2공학관". With one step or none there is no summary line: the 일정 row alone says it (the owner's phone, second look).
- No 수정 in the app bar, and the room opens no edit screen (the owner: "연필을 눌러서 수정을 하려 할 때, 그 화면에서 바로 될줄 알았는데"). For whoever may edit, the title and the text are 파티 만들기's own in-place fields (`TitleInPlace`, `TextInPlace`) with their pencil: a press puts the caret there, leaving the field saves what changed by `PATCH /quests/:id` (title or description alone), a refusal toasts and shows the stored words again, and an emptied title comes back. "파티 설정 ›", a row with its values in grey ("비공개 · 4명"), opens a bottom sheet of the settings alone (공개 범위, 참여 방식, 게시판, 인원 as the form draws them), saved by its one button as a partial PATCH. Someone who may not edit sees plain words, no pencil and no "›". The app bar's right end is kept for "지도에서 보기" once the Party scene is merged.
- Words, by the owner's rule of 2026-11-30 (퀘스트 = the thing to do, 파티 = the people doing it together; a word names what its action is about, never the kind), all in `features/quests/room-words.ts`: no noun in the room's app bar; the kind as one chip over the title (공개 파티 / 비공개 파티 / 혼자); 파티 설정 and 파티 나가기 keep their noun; 없애기 for every kind with a confirm that says the result ("멤버 N명의 일정에서도 사라져요"); the edit screen's title 수정; toasts 만들었어요 / 올렸어요 / 수정했어요 / 없앴어요. The 모집글 words left are about the post itself.
- 일정: numbered rows in the shared round (`StepRound`, also the invitation card's), navy ahead, orange next, grey behind. Name, then one grey line. A name that only repeats the title is left out. The whole row opens the sheet; "+ 일정 추가" is a text row at the list's end.
- Adding and editing a step happen in the shared bottom sheet: the form's 취소 and 추가/저장 of one width, "저장하면 다른 멤버에게 알림이 가요" when others hold the Quest, and a quiet "일정 삭제" at its foot.
- 파티 활성화 is the room's one pinned action, at the bottom where 파티 없애기 was (the user's 가안, `.scratch/iteration-5/notes-ko/handoff/activate-button/index.html`), one part the Party scene will take too (`ActivationBar`). None running: the button and one grey line of what it does, or, with no step ahead, faint with "남은 일정이 없어서 켤 수 없어요" before any press. The User in: "위치 공유 중" with 끄기 and who is in. In but unseen: "위치 공유 켜고 참여" with why. Running without the User: "나도 참여" and who is in. A short fade between states, none with reduced motion.
- Members: compact rows, another member's 한마디 one line under the name with how long ago; the User's "한마디 남기기" stays under their row. "+ 친구 초대" ends the members for the Leader (alone, it stands under 일정), with the 파티 form's sheet of Friends; full, it says "자리가 다 찼어요 · 수정에서 인원을 늘릴 수 있어요".
- 파티 없애기, 퀘스트 없애기 or 나가기 is the last row of the scroll, and the sheet's 일정 삭제 the last of the sheet: one shared danger row (`TextRow` tone danger) with a trash (or a person leaving) icon, the danger colour, the height and left edge of "+ 일정 추가", a hairline above. Not a filled button and not pinned; its confirm is as before. No "⋯" menu.
- List titles are their words alone, without the icon tile.

## Where each "?" sentence went

| Help | Sentence | Now |
|---|---|---|
| 파티 활성화 | 참여한 멤버끼리만 지도에서 서로의 위치를 봐요 | the caption under the button ("켜면 …") |
| 파티 활성화 | 참여하려면 전체 위치 공유가 켜져 있어야 해요 | dropped: a press asks "전체 위치 공유를 켤까요?" at that moment |
| 파티 활성화 | 한 번에 한 파티만 참여할 수 있어요 | dropped: a press beside another 파티 asks to leave it first |
| 파티 활성화 | 남은 일정이 있어야 켤 수 있어요 | the reason under the unavailable button |
| 일정 | 일정을 추가·수정·삭제하면 다른 멤버에게 알림이 가요 | the sheet's caption "저장하면 다른 멤버에게 알림이 가요" |
| 일정 | 행사를 골라 만든 일정은 행사를 따라가서 고칠 수 없어요 | a caption under that step, "행사 일정이라 행사를 따라가요" |
| 활성화 중 card | (the same help) | dropped: the bar says "위치 공유 중" and who is in |

## Acceptance criteria

- [x] `room-cleaned.integration` (new): one summary line and the name once; several steps say the next with its number and the maker no time; rows with one grey line; a press on a row opens the sheet whose foot deletes; "+ 일정 추가" opens the same sheet; the activation's caption and no "?"; faint with its reason when no step is ahead; "+ 친구 초대" invites a Friend not yet in; the title's pencil opens the edit with the caret in the title and no 수정 in the app bar; 파티 활성화 pinned outside the scroll; 파티 없애기 inside it. Fails before.
- [x] `room-adapter.unit`: the summary line, the maker without a time, `stepAhead`.
- [x] Tests swept for what moved: the pencil and ✕ (`room-plan`, `room-place-sheet`), the "?" (`room-done`, `room-activation`), the pinned footer (`room-keyboard`), 수정 (`room-activation`, `taken-alone-counts`, `room-wireframe`), the activation card (`room-activation`, `room-wireframe`), the box's time (`room-wireframe`, `room-plan`, `booked-room-place`), the title icons (`room-people`).
- [x] `room-cleaned`: a Quest taken alone and a 파티 show the same action words.
- [ ] Checked on the phone after the Release.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 2 h 05 min (an estimate), one session from 02:48 to 04:53 KST, much of it waiting on checks on a loaded machine; no subagents, no other worktrees.
- Tokens: input 618 (cache reads 94,310,853; cache writes 445,036), output 179,356.
