# 113: "누구 돼?" shows the time card beside its words

Parent: [P05 spec](../spec.md)
Status: ready-for-human (merges after the user has seen it in the phone build)

Blocked by: none.

Native files: none. Releases: the main server only.

## What happens now

"오늘 저녁에 누구 돼?" (findFreeFriends) answers in words alone, while every other answer has a time card. The user, 2026-11-30: "이미 다 만들어져 있어서 있는 거를 쓰면 될텐데? 현재 텍스트는 유지하고 시간 카드만 띄우면 되잖아."

## What changes

For an app that draws answers, findFreeFriends shows the time card of a meal with no plan, when it found someone for a meal:

- the meal's window, his lane, and his Friends to add by "+ 같이", none chosen;
- no plan, no Restaurant and no map mark;
- the words stay the model's.

A Friend chosen asks the meal with them, as on a meal answer. The initial selection is one value, `people` in `freeFriendsInput`.

## Acceptance

- [x] `free-friends-card.unit`: the card, the words kept, presented only when found for a meal, and a meal answer with no plan of its own unchanged.
- [x] The card is presented once every tool has run, beside nothing else drawn: a plan presented by another tool of the same step stays (`free-friends-card.unit`, PR 897's review).
- [ ] Seen by the user in the phone build.

## Comments
