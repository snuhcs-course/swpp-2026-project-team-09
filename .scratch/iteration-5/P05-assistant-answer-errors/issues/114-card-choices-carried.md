# 114: What the User set on the time card goes with the next message

Parent: [P05 spec](../spec.md)
Status: ready-for-human (merges after the alpha test)

Blocked by: none.

Native files: none. Releases: the main server only.

## What happens now

The user, 2026-11-30: "같이를 선택한 후에 저녁이라고 이어서 말하면 내가 선택한게 이어지려나?"

The next message carries `[Plan on screen: {…, friendIds, from, until}]`, but the rules only keep those conditions "to change it". For a new request ("저녁 먹자") nothing tells the model to keep the Friends chosen on the card. A window set on the card by hand also comes back as words, without its mark.

## What changes

- One rule line, `CARRIED_RULE`, in the meal, meet and study rules: a new request of the same kind and day keeps `friendIds` and `from`/`until` unless the message says otherwise (혼자, a name, a time).
- `carriedWindow` keeps the window's `byHand` mark when the model gives the window again as the plan on screen has it.
- A new conversation has no plan on screen, so it starts clean.

## Acceptance

- [x] `carried-conditions.unit`.
- [ ] Not run (no evals today): the model's following of the rule for "저녁", "혼자 먹을래", and another name.

## Comments
