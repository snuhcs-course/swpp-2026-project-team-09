# 09: First run asks for the Timetable, interests, and one Friend (app)

Parent: [P05 spec](../spec.md) ("Part 2", "First run")
Status: ready-for-agent
Blocked by: 08 (a chosen chip is a watched interest)
Native files: no

## What to build

A User who has just finished Onboarding lands on the map and is asked three things, one card at a time, each with a way to skip: the Timetable first, then interests, then one Friend. A User who skips everything has the same app with nothing asked again.

## Behaviour

- **The Timetable card**: "시간표부터 넣어 주세요", with "수업 사이의 빈 시간에 맞춰 짜요" and "친구에게는 수업 건물과 끝나는 시각만 보여요". Its button opens the Timetable's screen; the card is answered when the User comes back with at least one Class.
- **The interests card**: chips of topics; each chosen chip is kept as a watched interest. "나중에" skips.
- **The Friend card**: "친구 한 명을 불러 보세요", whose button makes an Invite Link and opens the share sheet, as 친구 추가 does. The card says what the Friend will see first: the building the User is in.
- The phone remembers each card as answered or skipped, for the signed-in User. A card is shown only to a User who finished Onboarding on this phone after this version, has no Class (for the first), no interest (for the second), and no Friend (for the third).
- Each card is one bottom card of the main screen, drawn with the design system's parts, and gives way to an answer.
- A User with no interest sees one line over the input, "관심을 맡기면 맞는 행사를 알려 드려요", that opens the interests card again. The design's line, "관심을 맡기면 맞는 것만 또렷하게 떠요", comes with the map's pin rule.

## Acceptance criteria

- [x] Integration tests over the main screen with the fake main server: the three cards in order for a new User, each skipped and each answered; nothing shown to a User who has a Class, an interest, and a Friend; nothing shown again after a restart.
- [x] The interests card keeps the chosen chips through the interests route.
- [x] The Friend card makes a link and opens the share sheet.
- [ ] The whole mobile suite passes; CI's `app-fingerprint` passes without a native change.

## Comments

### Decisions (2026-11-15)

Details the ticket left to the implementation, listed so that any of them can be vetoed.

1. **Who is asked.** The phone keeps, for the signed-in User, the list of cards still waiting, written right after the
   Onboarding succeeds on this phone; no list means no first run, so a User who onboarded before this version is never
   asked. A waiting card whose thing the User already has (a Class, an interest, a Friend) counts as answered.
2. **When a card is answered**: the Timetable card when the User comes back with a Class, the interests card once the
   chosen chips are kept, the Friend card once the Invite Link is made and the share sheet opens.
3. **The chips**: 채용, 공연, 동아리 모집, 배드민턴, 스터디, 전시, 축제, 러닝, from the wireframe.
4. **The words**: the interests card says "고른 것에 맞는 행사와 모집이 새로 뜨면 알려 드려요", since the map's pins do not
   change yet; the Friend card says "친구에게는 먼저 내가 있는 건물이 보여요".
5. **Where the cards sit**: at the bottom card's place, taking the bottom as a selected thing's card does, and only
   while nothing is selected and neither the chat nor the answer frame is shown.
6. **The line over the input**, "관심을 맡기면 맞는 행사를 알려 드려요", is shown only to a User in the first run with no
   interest, so that no other User's screen changes.
7. **친구 추가** sends its Invite Link through a hook that the Friend card shares.

### Changed after the final submission (2026-12-17)

The Timetable card no longer opens the Timetable's screen. It says where a Timetable is put in ("내 정보 탭에서 넣을 수 있어요") and has one button, "다음", which passes on to the interests card and counts as skipping. Typing every class in, or waiting some twenty seconds for a picture to be read, does not belong to a User's first minute, and 내 정보's own tour points at both ways. The three cards, their order, and the rule that a Class answers the card stay.

### Agent usage (2026-11-15)

Counted with ticket 08's app part, whose subagent built this ticket too.
