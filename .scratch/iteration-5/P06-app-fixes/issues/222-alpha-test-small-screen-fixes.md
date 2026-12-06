# 222: Five small screen fixes from the alpha test

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review and an app update)

Native files: none. Releases: an app OTA update. No server change.

## Where they came from

The alpha test of 2026-11-30, in which testers of another team used the app. Each item is something a tester missed or did not understand on a screen.

## The five

### 1. 파티 만들기: what is required shows before the button is pressed

Three testers pressed the button with required fields left empty. A required field showed a red " \*" inside its placeholder only, which goes once something is typed, and the form named what was missing only after a press.

- [x] A grey line over the form's button names the required fields still empty, in the page's order: "제목, 본문, 게시판이 필요해요". It lists only the missing ones and goes when none is missing.
- [x] The title, the text (under 공개) and 게시판 carry a red "필수" that stays while something is typed.
- [x] "필수" is the form's one mark of a required field: the placeholders carry no asterisk.
- [x] The line is at least 16 high and grows with the phone's font size, and the toast over the form follows its drawn height.
- [x] The room's 설정 sheet draws the same 게시판 row: there "필수" shows only for a 비공개 Quest being turned 공개, the one case in which the sheet asks for a board.
- [x] The button stays pressable, and a press still outlines each empty required field in red, with its line, and scrolls to the first.

### 2. 모집 중인 파티: a row says when joining needs approval

A row of a 행사's 모집 중인 파티 list did not show whether the 파티 lets one in at once or after the Leader's approval.

- [x] A row of a 파티 the User is not in, whose Join Policy is Approval, carries the mark "승인 후 참여", the form's own words for that policy.
- [x] The User's own rows and Open ones carry none.
- [x] No server field is added: the list's answer already carries `joinPolicy`.

### 3. The notice over the map has an outline

"대화 내용은 AI 제공자에게 전송돼요" stood on a white pill without an outline over the map, under the example chips, which have one.

- [x] The notice's pill has the example chips' outline.

### 4. 내 정보 shows the User's Friend ID

A tester looked for their Friend ID on 내 정보; it was only on 친구 추가.

- [x] 내 정보's profile card shows "내 친구 ID", the ID and a copy button, in one compact line.
- [x] It is 친구 추가's own component: the same copy, the same toast "친구 ID를 복사했어요".

### 5. 켜기 looks like a button

"전체 위치 공유가 꺼져 있어요 · 켜기" and the friend sheet's "… 켜기 ›" ended in a blue word, which a tester did not take for something to press.

- [x] 켜기 is a button in both places. It is PR #1052's (P06 ticket 223), which merged first: the design system's secondary `Button`, with #1052's words and placement. This ticket's own small button and its unit test were dropped in the merge of `main`, so this PR changes neither screen.
- [x] What a press does and the accessible name "전체 위치 공유 켜기" are unchanged.

## Comments

### Not checked on a device (2026-12-06)

No before or after pictures were taken. The emulator's app loaded the branch's bundle after about 35 minutes on a heavily loaded machine and then took no press (the system UI itself stopped answering), so the five changes were not seen on a screen. The looks are covered by the tests' style checks only.

### Agent usage (2026-12-06)

- Agent time: about 2 hours 30 minutes in one session, most of it waiting for the loaded machine (the bundle, `tsc`, jest); an estimate.
- Tokens (an estimate; no subagents): input about 9 M, of which cache reads about 8.6 M and cache writes about 300 k; output about 60 k.

### The review's three threads (2026-12-06)

The line over the button had a fixed height of 16 and a margin that, with the footer floor's gap, made 32 where the footer's height counted 24. It is now at least 16 high with no margin, and the footer's height follows the line as drawn. `BoardRow` takes `required`, which the room's 설정 sheet gives only when it asks for a board. The title and the text carried both an asterisk and "필수"; the asterisk is gone. The picture of the form in the PR shows the earlier marks.

### Merged with `main` after PR #1052 (2026-12-07)

PR #1052 turned the same two 켜기 links into buttons and merged first. In the merge, `master-off-line.tsx`, `friends/friend-sheet.tsx` and their three integration tests are `main`'s, and `master-on-button.tsx` and its unit test are gone: one button look, #1052's. Item 5 is therefore done by #1052, not by this PR.
