# 104: A sheet that fits its content does not stand at its caps before the content is measured

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-11-30: a 파티 scene opened from a row of the Quest list stands tall for a moment, then drops to its content's height. The party-scene session traced it to the shared sheet.

A sheet that fits its content (no fixed steps: a 파티 scene, an invitation's card, the answer while typing) takes each step's height as `min(cap, natural + under)`. On its first frame its content is not measured yet (`natural` is null), and `heightsOf` gave it every step's cap: about 60% of the screen at low. One layout later it dropped to the content.

## What changes

| Place                                          | Was                                 | Now                                                                   |
| ---------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------- |
| A fitting sheet before its content is measured | each step's cap (tall), then a drop | its header alone, as an empty content, then the content's height once |
| A fitting sheet once measured                  | the content's height up to each cap | unchanged                                                             |
| A stepped sheet (the answer, not typing)       | its caps                            | unchanged                                                             |

The same family as P06 ticket 102 (the answer's held height after a question): no sheet shows a height that belongs to no content it shows.

## Acceptance

- [x] A fitting sheet stands at no cap before its content is measured, and takes the content's height once it is (`fit-sheet-first-frame.unit`, failing before); a stepped one keeps its caps.

## Comments
