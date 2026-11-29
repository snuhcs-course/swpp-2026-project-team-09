# 24: Every place that shows a step's time agrees, with its end where there is room

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none.

Native files: none. Releases: an app OTA update only.

## What happens now

The user's decision of 2026-11-30: a step with a start always has an end, by default an hour after it on the same day. Two other changes carry that rule:

- the form's time sheet;
- the main server's default end and the backfill of old rows.

The app's screens disagree with each other:

- **No end shown:** most places show the start alone.
- **Three ways of writing another day:**
  - "12/3(목)";
  - "12월 3일 (목)";
  - "내일(화)".
- **Three handlings of a step with no end:**
  - over at its start;
  - never over;
  - left out of the booking day.

## What changes

- **One formatter, `stepWhen(start, end, now)`** (`korea-time.ts`):
  - It writes "오늘 15:00–16:00", "내일 09:30–10:30" and "12/3(목) 15:00–16:00".
  - A step with no end shows its start alone: "오늘 15:00", with no "–" and no "부터". So does an end that breaks the rule, being on a later day or not after the start.
  - With no start it writes "시간 미정".
  - Every other day is written "12/3(목)" (`stepDay`).
- **Wide lines get the range:**
  - 파티 찾기 card, post screen and sheet, 참여 확인 sheet, and the Assistant's recruiting cards (`planWords`);
  - 초대 card;
  - the map's card of another's recruiting 파티 from an interest mark;
  - the room's head and its 일정 list;
  - the map's Quest card;
  - the 내 파티 card, by the user's word on his phone ("깔끔하게 범위로 해"): "오늘 11:00–12:00", without its "· 7시간 후".
- **The start alone, as now; the day writes "12/3(목)":**
  - **No room at font scale 1.3 on a 360 dp phone, with no words to drop:**
    - the event sheet's 파티 rows ("17:40 · 버들골 풍산마당", the leader's name before it on one's own);
    - the Assistant's made-Quest card's line ("오늘 14:00 학생회관식당 · 수락하면 알려 드려요", which now writes 오늘). Its tail says what comes next.
  - **The data has no end:** the Assistant's 나가기/취소 button ("오늘 18:00", was "오늘(일) 18:00") and the Proposal card's 언제 row.
  - **Narrow columns, flags and sentences:**
    - the map's 퀘스트 list;
    - 퀘스트 full screen;
    - 오늘's 오늘 일정;
    - the step lists of the invitation and made-Quest cards;
    - the made-Quest, booking request and Proposal flags ("내일 14:00 · 공개", was "내일(수)");
    - the request lines ("12/3(목) 15:00 · 동의 1/3", was "12월 3일 (목)").
  - **The received invitation card's title** stays "12:15 점심".
- **One end rule, `stepEnd`** (`features/quests/step-end.ts`): a step ends at its end, or an hour after its start when it has none, as it will once the backfill is out. It is used by:
  - 오늘's folding of rows that are over (`over`, which never ended a step with no end);
  - the map's next Quest (`aheadToday`, which ended it at its start);
  - the made-Quest card's end;
  - the booking day (`booking-day.ts`), which left such steps out against the main server's rule. This is a fault, fixed here.

## Acceptance criteria

- [x] `stepWhen`: no start, a range today, tomorrow and on another day, no end, an end on a later day, an end at the start. (`step-when`, new.)
- [x] A step with no end ends an hour after its start in 오늘's rows, the next Quest and the booking day. (`quest-rows`, `next-quest`, `booking-day`; fail before.) The room's steps keep Main's rule: a last step with no end stays orange until the main server ends it. An attending step's event may have no end, and the main server never ends one (#844's review).
- [x] The 내 파티 card says the range with no wait words. (`mine-card-line`; fails before.)
- [x] The tests that read the old words are changed to the new ones.
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 50 minutes, an estimate from turn timestamps between 02:40 and 04:40 KST. It covers this session and its survey subagent. The helper session's integration test updates are not included.
- Tokens: input 61.6 M, of which cache reads 61.49 M and cache writes 0.13 M (uncached 264); output 0.07 M. Subagent included.
