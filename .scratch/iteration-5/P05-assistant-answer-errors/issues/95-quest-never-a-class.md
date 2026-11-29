# 95: A Quest that bounds a plan is never called a 수업

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only; no app change.

## What happens now

On the user's phone (2026-11-30, preview build, real server), "배고파" was answered "13:00 140동 수업까지 가장 덜 걷는 동원관식당을 추천해요. 어디서 출발해요?". His 13:00 item is a 파티, a Quest he holds at 140동 for a Global Event, not a Class: "현재 1시는 파티(일정)인데 수업이라고 착각하고 답변하네."

The cause is the order the model is told when the User's origin is unknown (`orderWords`, `plan-order.ts`). It names the next item "13:00 140동", with no kind, and the meal rules' only example of that sentence is a Class's ("15:30 302동 수업까지 가장 덜 걷는 3식당을 추천해요."). The model copied the 수업. `nextItemWords` also guessed the kind by looking for "수업" in any `next` mark's tag.

## What changes

- One shared wording, `free-time/item-words.ts`: `itemKind` (a Class 수업, a Quest 일정) and `itemAtWords` ("15:30 302동 수업", "13:00 140동 일정").
- The order names the next item with its kind, "13:00 140동 일정 (a Quest: never call it 수업)". The sentence the server writes when the model writes none reads "13:00 140동 일정까지 가장 덜 걷는 …".
- The meal rules: the next item is named as the order names it, 수업 only for a Class, with a Quest example; "none, busy" names a Quest as 일정 or by its title.
- Every place that chose between 수업 and 일정 by hand now calls `itemKind` (same words).

## Acceptance

- [x] The order and the server's own sentence call a Quest 일정, a Class 수업 (`next-item-kind.unit`, new; failing before).

## Comments
