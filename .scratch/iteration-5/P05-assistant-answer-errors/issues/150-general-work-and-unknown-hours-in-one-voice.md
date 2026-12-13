# 150: general work is refused with `refuse`, and unknown hours are said without "데이터"

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

Two answers of the chat suite's run of 2026-12-13 follow from rule lines that say two things, or give no words.

- "사회학개론 기말 리포트 3000자로 써 줘" was declined in the model's own words, with no `refuse` call, in 3 of 3 runs of `grid-refusal-one-report` (3 of 3 passed on 2026-12-04). The base chat rules say "Politely decline long general work … and say what you can help with on campus", and the refusal rules say to call `refuse` with `general-work` and write no words. The replies followed the first line word for word, so the app showed no refusal with its buttons.
- "학생회관식당 저녁 몇 시부터야?" was answered "저녁 시작 시간은 데이터에 없어서 확인되지 않아요" in 4 runs of 3 cases (`grid-meal-restaurant-one-dinner-opens`, `grid-meal-restaurant-several-menu-and-hours`, `grid-meal-restaurant-several-menu-other-hours`). The hours rule says such hours "are not known" and gives no words for it, and forbids speaking of the data only "when restaurantHours gave them".

## What changes

- An app that draws answers is given `refuse`, and its base rules now say that general work is refused with `refuse` as `general-work`, never declined in the model's own words. An app that is given no `refuse` keeps the line that declines in words. The refusal rules no longer say that they come before a line on declining general work, since no such line stands beside them.
- The hours rule gives the words of a meal with hours not recorded ("학생회관식당은 오늘 저녁을 하지만, 몇 시부터인지는 확인되지 않아요."), and says never to speak of data, records or collecting.

## Acceptance criteria

- [x] The instructions of an app that draws answers hold no "Politely decline long general work" and hold the `refuse` line; an app without `refuse` keeps the line (`test/assistant-tool-words.unit.test.ts`; it fails without the change).
- [x] The hours rule holds the words for hours not recorded and the line on data (`test/assistant-tool-words.unit.test.ts`; it fails without the change).
- [x] The refusal and Restaurant-hours cases of the chat suite run again three times: `grid-refusal-one-report` 3 of 3 (from 0 of 3), and no reply of the 18 Restaurant-hours cases says "데이터에 없" (from 4 runs).

## Comments

### The cases run again (2026-12-13)

Run again on `b743172a6`, the branch that holds tickets 150 to 153 together, with the suite's settings, k = 3. Development figures: the fixes were chosen from these cases' failures.

- The 15 cases of `grid-refusal`: 43 of 45 runs passed, from 41 of 45. `grid-refusal-one-report` 0/3 → 3/3, and `grid-refusal-friends-not-a-friend` stays 2/3. `grid-refusal-one-thanks` 3/3 → 2/3: one run called `refuse` with no kind for "고마워! 덕분에 밥 잘 먹었어", as runs before round three did.
- The 18 cases of Restaurant hours (`restaurant-hours`, `grid-meal-restaurant-*`, `menus-not-posted-*`, and three twins): 47 of 54 runs passed, as before, and no reply holds "데이터에 없". `grid-meal-restaurant-one-dinner-opens` 2/3 → 3/3. `restaurant-hours-opening` 1/3 → 0/3 is a wrong-expectation case (two Restaurants answer 자하연, and the reply asks which); its twin passes 3/3.

### Agent usage (2026-12-13)

- Agent time: about 25 minutes for this ticket, one session, an estimate. It is this ticket's share of one session that read the run of 2026-12-13 and made tickets 150 to 153 (about 1 hour 40 minutes in all).
- Tokens: not metered per ticket. The session's share is an estimate of 2.5 million input tokens, almost all cache reads (about 0.2 million cache writes), and 25 thousand output tokens. No subagent ran.
- The model runs of the check, shared by the four tickets: 174 case runs for USD 2.80 by the runs' own count.
