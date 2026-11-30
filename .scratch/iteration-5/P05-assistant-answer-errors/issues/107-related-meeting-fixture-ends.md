# 107: The related-meeting test's meeting has an end of its own

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: nothing; a test change only.

## What happens now

Since P05 ticket 102 (PR 864), a step of the User's own is busy for its whole time. `assistant-related-quests.integration`'s "A meeting's answer" made its meeting from a meet Plan with no end the User set. Such a Plan ends when either person is next busy, so the stored step ran from 14:00 into the evening. A second meeting asked from 16:00 then found no time (`result: 'none'`), and Main's push CI went red.

## What changes

- The fixture's meeting is planned 14:00–15:00, so the case still tests what it names: the meeting with the Friend is related, and no Quest is set aside.

## Left

- A meeting or meal made from a Plan with no end the User set is stored with the Plan's end, until someone is next busy. Under ticket 102 it now blocks the rest of that stretch. Whether such a Quest should get a shorter end when it's made is the user's decision.

## Acceptance

- [x] `assistant-related-quests.integration.test.ts` passes 3 of 3 locally.

## Comments
