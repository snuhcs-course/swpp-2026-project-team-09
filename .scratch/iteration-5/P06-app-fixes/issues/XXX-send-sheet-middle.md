# XXX: The sheet goes to low in one move when a question is sent with the keyboard up

Parent: [P06 spec](../spec.md)
Status: ready-for-human

Native files: none. Releases: an app OTA update only.

## What happens now

A send puts the keyboard down (`Keyboard.dismiss()`), but Android tells of it (`keyboardDidHide`) only once the keyboard is down, about a quarter of a second later. Until then the app holds the keyboard as up: the answer's sheet keeps the keyboard's room under it (`barRoom`), stays in the typing state (`fit`, low as tall as the middle cap), and stands over the place the keyboard leaves, at about the middle of the screen. Then it drops to low.

Traced by rendering the main screen against the fake server, with the keyboard's going down told after the send and after the waiting content is laid out, as Android tells it (stage 760, keyboard 336; the sheet's top over the stage's bottom = `barRoom` + header + the step's height):

| Step                      | Follow-up, keyboard up                | First question, keyboard up           |
| ------------------------- | ------------------------------------- | ------------------------------------- |
| Typing, before the send   | barRoom 410, fit, low 90: top 500     | (no frame)                            |
| Sent, keyboard still "up" | barRoom 410, fit, low 90: top 500     | barRoom 410, fit, header only: 410    |
| Waiting content laid out  | barRoom 410, fit, low 90: top 500     | barRoom 410, fit, low 90: top 500     |
| `keyboardDidHide` arrives | barRoom 74, stepped, low 130: top 204 | barRoom 74, stepped, low 130: top 204 |
| Reply laid out            | top 204                               | top 204                               |

The middle step on this stage is at 456: the sheet stood at 410 to 500 between the send and the late event.

## What changes

`dismissKeyboard()` in `use-keyboard-height.ts` puts the keyboard down and every keyboard height in the app (`useKeyboardHeight`) to 0 at once, as iOS's `keyboardWillHide` does. Every `Keyboard.dismiss()` in the app calls it: the send, a follow-up chip, the scrim, ✕, the past-chats chip, a card's chip, the party form, the room's plan form, the place sheet, and the tab bar.

| Case                                   | Was                                                         | Now                         |
| -------------------------------------- | ----------------------------------------------------------- | --------------------------- |
| Follow-up sent, keyboard up            | top 500 until `keyboardDidHide`, then 204                   | 204 from the send on        |
| First question sent, keyboard up       | 410, then 500, until `keyboardDidHide`, then 204            | 204 from the send on        |
| Sent with the keyboard down            | 204 throughout                                              | unchanged                   |
| Other sheets over a dismissed keyboard | kept the keyboard's room until `keyboardDidHide` on Android | give it back at the dismiss |

Sequence after (both keyboard-up cases): send → top 204 → waiting laid out 204 → `keyboardDidHide` 204 → reply 204.

## Acceptance

- [x] `answer-send-sheet-one-move.integration`: the sheet's top after each step from the send is low's, for a first question and a follow-up, keyboard up and down. Fails before the change (the two keyboard-up cases: `[500, 500, 204, 204]` and `[410, 500, 204, 204]`), passes after (4/4).
- [ ] Checked on the phone.

Not covered: the screen recording of 2026-11-30 where the low sheet of an events answer stands about 49 dp higher for one frame with the same content. Rendering that answer's arrival against the fake server changes none of the sheet's numbers (`barRoom` 74, low 130, target 428 in every render), so that frame comes from something only the phone does, such as a layout told there or the sheet's place on the UI thread arriving before its layout; it needs a trace on the phone.

## Comments
