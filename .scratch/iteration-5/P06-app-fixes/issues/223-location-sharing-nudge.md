# 223: A new User is led to turn 전체 위치 공유 on, by their own press

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review and an app update)

Native files: none. Releases: an app OTA update. No server change, no change to the default, the legal texts or the consent version.

## What happens now

The app's idea is that Friends see where each other are on campus, but 전체 위치 공유 (the Master Switch) starts off and nothing leads a new User to it.

### Where the Master Switch can be turned on

| Place                                                                                                                      | What is there                                                                    | How it turns on                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 내 정보, the 위치 공유 card (`me/sharing-card.tsx`)                                                                        | the switch "위치 공유"                                                           | `useSharingSwitch().change(true)`: the explanation "내 위치를 지도에 표시할까요?" and the system's prompt first where the location is not allowed |
| 내 정보 › 위치 공유 (`me/location-sharing-screen.tsx`, `master-off-line.tsx`)                                              | the line "전체 위치 공유가 꺼져 있어요 · 켜기", a text link                      | the same                                                                                                                                          |
| The new Friend's sheet (`friends/friend-sheet.tsx`)                                                                        | "지금은 전체 위치 공유가 꺼져 있어 시간표만 보여요. 켜기 ›", a text link         | the same                                                                                                                                          |
| A 파티's room, 알림's and 내 파티's 파티 켜기 (`room/use-party-entry.tsx`, `room/party-asks.ts`, `me/party-on-button.tsx`) | the confirm sheet "전체 위치 공유를 켤까요?" before an activation or a join      | the same, then the activation                                                                                                                     |
| A 파티's room, a member nobody sees (`room/activation-box.tsx`)                                                            | "전체 위치 공유가 꺼져 있어서 참여하지 않은 상태예요" with `위치 공유 켜고 참여` | the same, then the 파티's own switch                                                                                                              |

Nothing else turns it on. The map's own "내 위치를 지도에 표시할까요?" (`main/location-explanation.tsx`) asks only for the phone's permission, for the User's own Avatar; it leaves the Master Switch as it is.

### Where a User is told it is off

The two lines and the two 파티 places above, and the levels on 위치 공유 and in the Friend's sheet, which are dimmed. The map, the map's friend list and the friend panel say nothing about the User's own switch. The Tour says "위치는 네가 켤 때만 나가" in 내 정보's own tour (`features/tour/tab-tours.ts`, the `me.sharing` step) and "만날 때가 되면 켜. 켠 동안만 멤버끼리 위치가 보여." of a 파티 (`features/tour/script.ts`); neither offers the switch.

### A first run today, in order

1. Sign-in, then the consent screen (three required rows and the usage row), then Onboarding's form. Its save keeps the first run's cards and the Tour's offer on the phone.
2. The map opens. Two things come up at once: the dialog "내 위치를 지도에 표시할까요?" (once a phone, while the system was never asked: `use-location-explanation.ts`), which is a `Modal`, and under it the Tour's start sheet "1분만 같이 둘러볼래?" in the overlay. "계속" in the dialog brings the system's permission prompt over the Tour's start sheet. This is the known overlap.
3. After the Tour's sheet (건너뛰기) or the Tour, the first run's cards: the Timetable, the interests, a Friend.

The Master Switch is never mentioned on this path.

### What a User with sharing off sees of Friends

The main server answers every Friend as `visible: false` and `seen: 'timetable'` while either Master Switch is off, and no position. So the map draws no Friend; each row of the map's friend list says "위치 꺼짐"; the friend panel puts every Friend under the chip "위치 꺼짐" with a grey dot on the face; a Friend's card says "시간표만 보여요". All of these read as if the Friend had turned their location off. The app cannot tell whether the Friend's own switch is off too: the answer is the same.

## What changes

A. **A one-time ask** (`screens/sharing-ask.tsx`, `features/sharing/ask-rules.ts`, `storage/sharing-ask.ts`). A sheet in the app's bottom sheet, shown once an account on a phone to a User whose Master Switch is off: after Onboarding, and to a User who had the app before this update.

- Title "친구와 서로 어디 있는지 볼까요?"; lines "위치 공유를 켜면 친구에게는 친구마다 정한 만큼만 보여요. 처음에는 지금 있는 건물까지예요.", "활성 파티에서는 그 파티의 위치 공유를 켠 멤버끼리 정확한 위치가 보여요. 친구가 아니어도요.", "친구가 있는 곳은 나와 친구가 둘 다 켜 두었을 때만 보여요.", "내 정보에서 언제든 끌 수 있어요."; where the system will ask, the small line "켜면 휴대폰이 위치 권한을 물어봐요."
- "위치 공유 켜기" (primary) does what 내 정보's switch does, with the system's prompt right after it and no "내 위치를 지도에 표시할까요?" between: the sheet says what that dialog says. A refused prompt leaves the switch off with the toast "위치 권한을 허용해야 공유할 수 있어요". Where only the phone's settings can allow the location, the dialog that leads there. Once on: the toast "위치 공유를 켰어요".
- "나중에" (a button of the same size), the scrim and Android's back leave the switch off. Nothing is chosen beforehand.
- Order: the ask, then the system's prompt only after "위치 공유 켜기", then the Tour's start sheet. The Tour's start sheet waits while the ask is not settled. The map's own "내 위치를 지도에 표시할까요?" no longer comes by itself to a User who answered the ask, and for a User who is not asked (the switch already on, on a new phone) it waits until the Tour's sheets and steps are down. So one thing is on screen at a time.
- The phone keeps, for each account, `answered` once the sheet was answered and `on` for a User whose switch was already on, who is never asked, also after they turn it off themselves. A sign-out leaves it. A User who turned the switch off after the question before it (`masterOffAsked`) is not asked either. The ask waits while a screen outside the tabs or a new Friend's sheet is in front, and nothing is asked in the Tour's Practice.

B. **A standing line where being off costs something.** The friend panel, while the User's own switch is off: one line at the top, "전체 위치 공유가 꺼져 있어 친구가 있는 곳이 보이지 않아요", with the button 켜기 (`MasterOffNote` of `master-off-line.tsx`, which 위치 공유's line now uses too). While no Friend can be seen, the chips "위치 켜짐"/"위치 꺼짐" are left out and a hidden Friend's face has no grey dot. The map's friend list says "내 위치 공유 꺼짐" on a hidden Friend's row in place of "위치 꺼짐".

C. **The new Friend's sheet.** The text link is a button "위치 공유 켜기", under what it gives: "지금은 전체 위치 공유가 꺼져 있어 서로 시간표만 보여요. 켜면 ○○님도 켜 둔 동안 서로 지금 있는 건물까지 볼 수 있어요." ("정확한 위치까지" for that level; no promise for "시간표만").

No new usage event. In the Tour's files only `screens/tour/tour-layer.tsx` changed: the start sheet's `waits` also reads the ask's `holds`.

## Known limits

- The mock build's Friends stay visible while the mock's Master Switch is off, unlike the main server's, so in the mock build the friend panel's line stands over Friends who still show a place, and the chips and dots stay.
- A User who answers "나중에" is no longer shown "내 위치를 지도에 표시할까요?" by itself, so their own Avatar is on the map only after they ask for it (내 위치로 이동, or any 켜기).
- Another open change (P06 ticket 222, item 5) restyles the 켜기 links of `master-off-line.tsx` and `friend-sheet.tsx` as buttons. The two overlap; whichever merges second takes the other's button look, and this ticket's words and placement stay.

## Acceptance

- [x] The ask shows once: after Onboarding before the Tour's start sheet, and to a User who had the app (`sharing-ask.integration`, `sharing-ask-rules.unit`).
- [x] "위치 공유 켜기": the system's prompt with no explanation before it, then the switch on, then the Tour's start sheet; a refusal leaves it off (`sharing-ask.integration`).
- [x] "나중에": no prompt, no change, no explanation by itself, and nothing again at the next start (`sharing-ask.integration`).
- [x] The friend panel's line and 켜기 while off, none while on; the map's friend list's words (`friend-panel-master-off.integration`).
- [x] The new Friend's sheet's button and words (`friend-moment.integration`, updated).
- [ ] On a phone: a first run from the sign-in, with a real account.

## Comments

### Agent usage (2026-12-06)

- Agent time: about 1 hour 50 minutes in one session, most of it waiting on a loaded machine (an estimate).
- Tokens (an estimate from the length of the session, not a meter; no subagents): input about 12 M, of which cache reads about 11.5 M and cache writes about 350 k; output about 75 k.
