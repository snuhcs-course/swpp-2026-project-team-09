# 205: Friend polish after the owner's look at the friend pictures

Parent: [P06 spec](../spec.md)
Status: done (merged in #998 on 2026-12-03, with P06-182)

Native files: none. Releases: an app OTA update and a main-server deploy (no migration).

Built on `5.0/P06-182-friend-moment` (the friend sheet at the moment of acceptance, no PR yet), with `5.0/Main` merged after P06-191, 194 and 196 landed (#992, #993, #994). It carries 182 whole, so a PR for this branch is 182's PR too, or 182 goes first.

## What happens now

The owner's words on the friend pictures of 2026-12-03, in order:

1. "받은 요청 뒷부분은 파랗던데 이거는 불투명한 건가?" — the received-requests band in the friend panel is an opaque `blue50` block inside a glass panel.
2. "친구 탭의 레드닷 위치가 조금 애매한 것 같기도 하네." — the red dot on the map's 친구 button sits on the pill's outer top-right corner, half outside, beside "›".
3. "친구 맺기 시트에서 나는 초록 원이 없고 도경은 초록원이 있으니까 어색해보이네." — the friend sheet's moment draws the new Friend's face in the Friend's green ring and "나" without one.
4. "친구가 됐어요는 레드닷을 표현해 줘야 할 이유가 있나?" — the record "○○님과 친구가 됐어요" in 오늘 › 지난 알림 is unread also for the one who accepted, who saw the sheet at that moment.
5. "링이 퍼지는건 좋은데 시트 바깥까지 넘어가는 건 아쉽네." — he chose animation A (the ring); its ring spreads past the sheet's top over the map.
6. "친구 ID 입력은 왜 대문자가 아닌거지?" — the 친구 ID field shows small letters as typed, while the User's own ID above is in capitals.

## What changes

| #   | Place                                   | Was                                                                     | Now                                                                                                                                                                                                                   |
| --- | --------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Friend panel, "받은 요청 · N" band      | opaque `color.blue50`                                                   | the glass layer's tint inside a panel, `Glass level="field"` (the key colour at 5%): the map shows through it as through the rest of the panel                                                                        |
| 2   | The map's 친구 button, red dot          | at the pill's outer top-right corner, half outside, white rim, by "›"   | on the people icon's upper right inside the pill (the map marks' dot badge inset, −3), its rim in the pill's navy                                                                                                     |
| 3   | Friend sheet's moment, the two faces    | the Friend's face in the Friend ring, "나" without                      | both in the Friend ring (`Avatar ring="friend"`), the pair they now are                                                                                                                                               |
| 4   | `friends-made` record of the accepter   | unread: a red dot in 오늘 › 지난 알림                                   | kept read at its time (`NotificationsService.schedule(…, { read: true })`, `readAt = at`); the other's stays unread and rings. The mock keeps its records read, since the User accepted every one the mock makes      |
| 5   | Friend sheet's moment, the motion       | the faces slide together (RN Animated); A and B on a scratch branch     | A only (`moment-motion.tsx`): the faces meet with a small overshoot, a ring spreads once and fades, the words rise in; the ring is drawn in a box whose top is the sheet's rounded top, so it never reaches the map  |
| 6   | 친구 ID field                           | small letters as typed                                                  | the letters drawn as capitals over the field (`InputBox capitals`), which keeps what was typed; the field's own letters are hidden and both are in a font of even widths, so the caret and the selection line up      |

Choices made here:

- 1: the shared glass tint was used rather than a new translucent blue, so the band follows the panel's glass by the same token.
- 2: the dot after the count ("친구 12 •") was pictured as the other place; the build has the icon's shoulder.
- 5: no env switch, B removed. Reduce-motion: the faces stand together, the words shown, no ring.
- 6, Hangul and length (the owner's addition, 2026-12-03): the field takes no change that adds Hangul or more than eight letters and digits, and keeps the words it had: a ninth typed letter and a pasted 'ㅛㅓ7ㅁ4ㅛ6ㅋ' never show, while a pasted 'YJ7A-4Y6Z' or ' yj7a 4y6z ' is taken and read as eight. No native `maxLength`, which would cut such a paste. A refused change puts the old words back in the native field; the visible-password keyboard does not compose, so this does not bring back P06-194's doubling (to be shown on the emulator by typing fast past eight). Gboard on this keyboard offers no Hangul: its language key gives "QWERTY" only. iOS asks for `ascii-capable`, the ASCII keyboard with no Hangul either; a paste there meets the same rule.
- 6: the font of even widths is the phone's own monospace (Android `monospace`, iOS Menlo), so the typed ID no longer has Pretendard's letter shapes while letters show; the placeholder stays Pretendard. Rewriting the value or `textTransform` on a controlled Android field types letters twice while a keyboard composes (P06-194), so neither was used. A pasted text longer than the field scrolls the field's hidden letters but not the capitals; 찾기 is off for anything that long.

## Acceptance

- [x] The band's ground is the glass field tint (`friend-panel-requests.integration`, failing first).
- [x] The dot sits inside the people icon's box with the pill's navy rim (`friend-panel-requests.integration`, failing first).
- [x] Both faces wear the Friend ring (`friend-moment-faces.unit`, failing first).
- [x] The accepter's record is read and the other's unread, by a request, a link and crossed requests (`main-server friends-made-notifications.integration`, failing first); the mock's record is read (`friend-moment-mock.integration`, failing first).
- [x] Reduce-motion end state: faces together, words shown, no ring; the ring's box is cut at the sheet's top (`friend-moment-faces.unit`).
- [x] The field shows capitals over a transparent field that keeps the small letters (`friends-add.integration`, failing first).
- [x] Typing stops at eight letters and digits; a pasted ID with separators is taken; Hangul, typed or pasted, never shows (`friends-add.integration`; not run against the old code, by the owner's word to skip tests that CI runs).
- [x] The sessions emulator on the mock: before and after for each, the ring video and three stills, Gboard typing fast past eight, a delete in the middle, a Hangul paste and the language key on the 친구 ID field. Pictures in the orchestrator's notes folder, `queue/p06-205/` (README in Korean).
- [ ] The owner's look at the pictures.

Found on the emulator, fixed before the pictures:

- The field's own small letters showed under the capitals: Android draws a field whose colour is `'transparent'` in its default ink. The hidden words are white at no alpha. The test checks that colour; no Jest test can show Android's drawing.
- The capitals stood near the top of the box: the overlay's text took the words' `flexGrow` and filled the box. It is now as tall as its line, centred.
- With both faces ringed, "나" covered the end of the Friend's initials ("도경"). The two faces now overlap by 4 instead of 12, so the rings touch and both initials show whole.

Not verified:

- The ring itself is in no picture: under the Mac's load (25–36) the emulator's screen recording keeps a few frames a second and skipped the ring's half second. No frame of the video has any of the ring's green above the sheet's top. The clip is covered by `friend-moment-faces.unit`.
- Selecting with the handles was not driven on the emulator. The caret stands where a typed letter goes (pictured after a delete in the middle).
- The 14-file Jest sweep was stopped on the owner's word ("테스트는 최대한 하지 말아줘"); GitHub Actions runs it. Run under that load, many integration files had timed out before it was stopped.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 2 h 30 min in one session (an estimate), of which about 1 h on the emulator under heavy load; no subagents.
- Tokens, read afterwards from the session's transcript (02:27–05:42 KST): input 514, output 113,257; cache reads 60,700,290, cache writes 348,179.

### Agent usage, later rounds (2026-12-03)

The owner's and reviewers' rounds from 11:40 to 14:33 KST, up to the merge of #998: the dot on the shared part, the caret (fixed font from the start, no 9th key, then the field's own drawn caret), the panel's requests on its own ground, the group heads, the own ID's font and copy button, the label kept "공유 설정", the review fixes in tests and the Maestro flow, and the pictures.

- Agent time: about 2 h 30 min in one session (an estimate), with one Explore subagent of about 1 min.
- Tokens, from the session's transcript with the subagent's: input 496, output 142,136; cache reads 56,807,349, cache writes 406,411.
