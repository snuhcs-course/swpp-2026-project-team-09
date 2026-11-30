# 115: Short words over an answer of several plans

Parent: [P05 spec](../spec.md)
Status: in-progress
Blocked by: None.

Native files: none. Releases: the main server only. No migration.

## What happens now

The alpha test's scenario S4 on Production (2026-11-30), "내일 저녁 배드민턴 파티 있어?": the words over the 파티 answer are a bulleted retelling of both 파티 (title, time, leave-by, approval) that ends with "참여하고 싶은 파티가 있으면 말씀해 주세요", and push the answer's buttons below the sheet's fold.

## What to build

One rule for the words over an answer of a meal, of events, or of 파티 in the framed app, said once in the prompt (`LISTED_ANSWER_RULE`): one or two short sentences, the count when there are several, then the first with its time and place and why it comes first; never a retelling of the plans, markdown bullets or bold, nor a closing invitation to pick. The testers' app shows the 파티 with a pager, so the count and the first one's name tell that a second exists. The app's list of plans is P06 ticket 107's (#883); this is its server rule alone, as its own PR.

## Acceptance

- [ ] The rule's words, once in the framed prompt, none in a card app's (`listed-answer-words-rule.unit`).

Not checked with the real model (no evals).

## Comments
