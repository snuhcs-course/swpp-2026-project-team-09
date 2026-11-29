# 90: The party room, cleaned

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app only (EAS Update).

## What was wrong

The user looked at the party room on the phone (2026-11-30) and found it weak: the same step shown twice (the grey box and the 일정 row, and with one step its name was the title again), a heavy 파티 활성화 that looked the same when it could not be turned on (the reason came only after a press), five kinds of shape (icon tiles, round "?", the "+ 추가" pill, a red outlined button, a form card), an orange clock nobody was told the meaning of, a small pencil and ✕ side by side, a maker row that read like a board post ("· 방금"), the step form as a card nested in the page, "?" help that covered what was under it, and "수정, 친구 초대, 파티 없애기가 좀 숨어있다", with 파티 없애기 the one button always pinned to the bottom.

The approved redraw: `.scratch/iteration-5/notes-ko/handoff/room-critique/index.html` ("방의 자세한 모습"). The room stays the one place that edits a 파티; looking at a 파티 on the map is the Party scene (P06 ticket 89), not built here.

## What changes

- Head: the room's kind word (혼자, 비공개 파티 or 공개 파티) over the title; the maker's row with the department only; the text; one summary line in place of the grey box. One step or none: its time and place ("오늘 15:00–16:00 · 제2공학관", "시간 미정 · 장소 미정"). Several: the next step's round, its name unless it is the title, and "다음 · …". The app bar keeps 수정 at its right; "지도에서 보기" will stand beside it once the scene is merged.
- 일정: numbered rows in the shared round (`StepRound`, also the invitation card's), navy ahead, orange next, grey behind. Name, then one grey line. A name that only repeats the title is left out. The whole row opens the sheet; "+ 일정 추가" is a text row at the list's end.
- Adding and editing a step happen in the shared bottom sheet: the form's 취소 and 추가/저장 of one width, "저장하면 다른 멤버에게 알림이 가요" when others hold the Quest, and a quiet "일정 삭제" at its foot.
- 파티 활성화: a normal-height main button with one grey line under it, what it does, or, with no step ahead, "남은 일정이 없어서 켤 수 없어요" with the button unavailable.
- Members: compact rows, another member's 한마디 one line under the name with how long ago; the User's "한마디 남기기" stays under their row. "+ 친구 초대" ends the members for the Leader (alone, it stands under 일정), with the 파티 form's sheet of Friends; full, it says "자리가 다 찼어요 · 수정에서 인원을 늘릴 수 있어요".
- 파티 없애기, 나가기 or 퀘스트 없애기 is the last row of the scroll, quiet and red, after a line; its confirm is as before. Nothing is pinned to the bottom. No "⋯" menu.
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
| 활성화 중 card | (the same help) | dropped from the running card |

## Acceptance criteria

- [x] `room-cleaned.integration` (new): one summary line and the name once; several steps say the next with its number and the maker no time; rows with one grey line; a press on a row opens the sheet whose foot deletes; "+ 일정 추가" opens the same sheet; the activation's caption and no "?"; unavailable with its reason when no step is ahead; "+ 친구 초대" invites a Friend not yet in; 파티 없애기 is inside the scroll. Fails before.
- [x] `room-adapter.unit`: the summary line, the maker without a time, `stepAhead`.
- [x] Tests swept for what moved: the pencil and ✕ (`room-plan`, `room-place-sheet`), the "?" (`room-done`, `room-activation`), the pinned footer (`room-keyboard`), the box's time (`room-wireframe`, `room-plan`, `booked-room-place`), the title icons (`room-people`).
- [ ] Checked on the phone after the Release.
