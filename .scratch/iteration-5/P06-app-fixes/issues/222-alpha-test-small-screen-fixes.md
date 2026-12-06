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

- [x] 켜기 is a small outlined button after the sentence, in both places.
- [x] The sentence, what a press does, and the accessible name "전체 위치 공유 켜기" are unchanged.

## Comments

### Not checked on a device (2026-12-06)

No before or after pictures were taken. The emulator's app loaded the branch's bundle after about 35 minutes on a heavily loaded machine and then took no press (the system UI itself stopped answering), so the five changes were not seen on a screen. The looks are covered by the tests' style checks only.

### Agent usage (2026-12-06)

- Agent time: about 2 hours 30 minutes in one session, most of it waiting for the loaded machine (the bundle, `tsc`, jest); an estimate.
- Tokens (an estimate; no subagents): input about 9 M, of which cache reads about 8.6 M and cache writes about 300 k; output about 60 k.
