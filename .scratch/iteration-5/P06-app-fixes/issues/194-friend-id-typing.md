# 194: The 친구 ID field types letters twice under a composing keyboard

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

An alpha tester's recording (Galaxy, Samsung Keyboard with word suggestions): typing lowercase letters into 친구 추가's "친구 ID" fills the field with repeats, "WUWU" and then "WUWUWUZW", the suggestion strip showing the same doubled word; deleting leaves "WUWUW" while the strip still says "WUWUWUZW". On the owner's phone typing Korean makes the field flicker, and a lowercase letter shows for a moment and then turns into a capital.

The cause: the field set back other words than were typed. Each change went through `asFriendId` (capitals, letters and digits only, at most 8), and the field showed that. A keyboard that is composing a word (suggestions on, or Hangul) keeps its own composing text; when the app sets different words under it, the keyboard commits its composition again on the next key, which doubles the letters, and the round trip is the flicker and the lowercase-then-capital. It is React Native's known Android bug ([react-native#29070](https://github.com/facebook/react-native/issues/29070), "duplicated letters when autoCapitalize characters"; [#20361](https://github.com/facebook/react-native/issues/20361)): rewriting the value in `onChangeText`, and also `textTransform: 'uppercase'` on a controlled Android TextInput, duplicates letters.

## What changes

The field keeps what is typed as it is, and the keyboard is asked for what the Friend ID needs:

| Place                      | Was                                                     | Now                                                                                                      |
| -------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| What the field shows       | the typed words rewritten: capitals, no dash, at most 8 | what was typed, as typed                                                                                 |
| Keyboard (Android)         | the default, with suggestions and Hangul                | `visible-password`: Latin, no suggestions, no composing; `autoCapitalize="characters"` asks for capitals |
| Keyboard (iOS)             | the default                                             | `ascii-capable`, capitals                                                                                |
| 찾기                       | on at 8 letters or digits in the field                  | on when the letters and digits in what was typed, in capitals, are exactly 8                             |
| The lookup and the request | the field's words                                       | those letters and digits in capitals (`friendIdIn`)                                                      |

Why not `textTransform: 'uppercase'` for capitals while typing: on a controlled Android TextInput it duplicates letters the same way (the issues above). The keyboard's capitals take its place; a keyboard that ignores `autoCapitalize` shows lowercase, which is found as capitals.

What happens now with:

- A pasted lowercase Friend ID, "yj7a4y6z": it shows as pasted; 찾기 is on and finds YJ7A4Y6Z.
- A pasted ID with spaces or a dash, " yj7a 4y6z ", "YJ7A-4Y6Z": it shows as pasted; the spaces and the dash are left out, and 찾기 finds it.
- A link, "https://snunow.example/invite/abc", or more than 8: it shows as pasted; 찾기 stays off. (An Invite Link is opened, not typed here.)
- Hangul: Android's visible-password keyboard is Latin, so it cannot be typed; pasted Hangul is left out of the ID, and 찾기 stays off unless 8 letters and digits remain.

## The other fields that change what is typed (the class)

Every typed field is a `TextEntry`, which already keeps the words just typed until its owner gives other ones (the 'ㅋㅓㅁ' fault, A04). Surveyed for an `onChangeText` that gives back other words than were typed:

| Field                                                                                                    | Was                                                                        | Now                                                                                 |
| -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 친구 추가 › 친구 ID                                                                                      | capitals, letters and digits, 8, set back while typing                     | kept as typed; read where used (this ticket)                                        |
| 도서관 연결's 학번 and 이름, onboarding's 성별 and inputs, 방's own note (`most`)                        | the words past the limit cut off in `TextEntry`                            | unchanged: only what goes past the limit is dropped, never what was typed before it |
| AI input (`takes` while a mention is open)                                                               | a refused change keeps the words it had; nothing is set back               | unchanged                                                                           |
| 학적상 이름·학번 (room consent), 강의실, 과목명, 관심사 추가, search fields, 제목·내용 (파티), 버전 이름 | kept as typed; trimmed or checked only where used, or a native `maxLength` | unchanged                                                                           |

No other field rewrites what was typed, so only the 친구 ID changes.

## Acceptance

- [x] The field keeps "yj7a-4y6z" as typed, and 찾기 finds YJ7A4Y6Z by it (`friends-add.integration`, failing first).
- [x] A pasted " yj7a 4y6z " is found; a link or nine letters leave 찾기 off (`friends-add.integration`, failing first).
- [x] On Android the field asks for capitals and the visible-password keyboard (`friends-add.integration`, failing first).
- [x] The emulator (Gboard): the field gets the Latin keyboard with a number row and no suggestion strip; "wuwuzw3k" tapped key by key stays exactly that, with no repeats, and turns 찾기 on; three deletes leave "wuwuz" and turn it off. Gboard ignores the capitals with this keyboard, so letters show as typed (lowercase) and are found as capitals. The emulator's Gboard has no Korean layout installed; its globe key switches between English layouts only. Pictures in the orchestrator's notes folder, `p06-194/`.
- [ ] The tester's phone (Samsung Keyboard): typing lowercase gives no repeats; the owner's phone: no flicker, no lowercase that turns into a capital.

## Comments

### Agent usage (2026-12-02)

- Agent time: about 1 h (an estimate), with the emulator check.
- Tokens: not read out in this session; no subagents.
