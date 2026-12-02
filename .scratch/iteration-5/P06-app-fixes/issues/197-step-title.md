# 197: An 일정 has its title again, and it is required

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-197-step-title`, from `5.0/P06-190-quest-done`; a preview branch, no PR yet)
Blocked by: 190 (built on it).

Native files: none. Releases: an app OTA update only. No main server change: the main server already stores a Sub
Quest's title.

## What happens now

The owner's phone check on 2026-12-02: "일정 추가에서 제목을 못 쓰네? … 다시 넣었으면 해. 그리고 선택이 아니라 필수여야
하지 않나?"

## What changes

- The step sheet of the room and of 퀘스트 만들기's "+ 일정 추가" kept its 내용 field. It is now required by a mark:
  추가/수정 with it empty shows "내용을 입력해 주세요" and saves nothing (it was a disabled button).
- 퀘스트 만들기's first row, whose sheet ("일정 추가") asked only 언제 and 어디서, now has the same 내용 field.
  - It starts with the Quest's title, so nothing is asked twice; the User may change it, and it may not be left empty.
  - Before an event the first row is 모이기, with "모이기" as its title, which can be changed too.
  - The first step is sent with that title (`PartyForm.firstTitle`; left out, the Quest's title or 모이기).
- A step's row is named by its title, also when it is the Quest's own title, with "시간 · 장소" under it. A title that
  only repeats the step's place words shows once (`ownTitle`).
- An event's step keeps the event's title and takes no change, as before.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 1 hour, this session alone. It is an estimate.
- Tokens: the session's own totals are not readable from here.
