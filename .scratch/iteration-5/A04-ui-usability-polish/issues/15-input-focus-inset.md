# 15: A text field keeps its inset when it takes the focus, and every field shares one box

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none.

Native files: none. Releases: an app OTA update only.

## What happens now

Asked by the user on 2026-11-29 from his phone (Samsung, system font above the default): "text 칸에서 커서를 대면 텍스트 앞쪽 마진이 사라져버리는데, 이 부분 수정해줘. text input은 공용화 리팩토링과 함께 진행하여 다른 곳에도 이런 것이 없도록 해줘."

- Quest room → 일정 row's pencil → the inline form's "내용": unfocused, the words start about 16dp inside the border. Focused, the border turns blue and the words jump left almost to the border.
- Cause: `TextField` drew its border on the native field itself and changed it on focus (border colour and a ring). On Android a change of a text field's own border or background replaces its background, and its side padding goes back to the platform's. The onboarding's `Input` already drew the focus on a box around the field for this reason; `TextField` and the 친구 ID field did not.

## What changes

- One box for typed fields in the design system, `InputBox`. The border, the focus ring, the error and the disabled looks are the box's; the field inside keeps one style whatever the focus. It takes a label-less field of one line or several, a placeholder, an icon or a button before and after the words, an error state, a fixed height, and two looks: the forms' and the onboarding's.
- `TextField`, the 친구 ID field and the onboarding's `Input` are drawn with it, each in the look it had.
- The other typed fields keep their own code, and a test checks that none changes its own style on focus:
  - `SearchField`: the app's one search box, a filled pill or the header's bare line, with no focus state.
  - `ChatInput`: its focus is already marked on the bar around the field.
  - `AiInput`: the field holds the highlighted @mentions and sits in the bar with the send button; no focus state of its own.
  - The timetable name's `Rename`: a 32-high field in its row with a fixed key-colour border, no focus state.
  - `FixedField`: not typed in; the SNU account's name and department with a lock.
  - The 파티 preview's `TitleInPlace` and `TextInPlace`: typed in place, with no box by design.

## Acceptance criteria

- [x] Every typed field keeps its own style as it takes the focus and as it is left: 14 kinds. (`text-input-focus`, new; the three `TextField` cases fail on Main.)
- [x] The box marks the focus in both looks, and the mark goes when the field is left. (New.)
- [x] Heights, radii, colours and the placeholders' colours as before: the box carries the border and the field the same padding.
- [x] The reported field focused, before and after, on the emulator; the 친구 ID and an onboarding field after.
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments

### Agent usage (2026-11-29)

- Agent time: about 55 min in this session (an estimate: 30 min of active turns, gaps over 5 minutes left out, and about 25 min waiting on test runs and the emulator), from the survey of every text field through the tests, the box, the PR and the four pictures.
- Tokens: input 230 uncached, with 517,000 cache writes and 57,300,000 cache reads; output 67,000. No subagents.
