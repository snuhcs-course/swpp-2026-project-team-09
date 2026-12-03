# 213: The main server finds a timetable picture's class blocks

Parent: [P06 spec](../spec.md)
Status: in-progress (built; waits for the owner's word before a PR)

Blocked by: [212](212-no-phone-reader.md) (PR 1001). This branch stacks on it.

Native files: none. The native OCR module stays installed and unused; dropping it is a native ticket. Releases: the main server first, then an app OTA update. A server before this ticket reads a picture sent without blocks as a whole picture, which still works but without the grid.

## What happens now

The app's native module decodes the picked picture into a 330-pixel-wide copy. The app's JavaScript finds the day columns and the coloured class blocks on it, and the app sends the picture and the blocks to `POST /timetable/readings`. Two things follow from that:

- the evaluation (`main-server/eval/timetable-reading`) depends on grid files made from the device's copy;
- the phone's step is left out of every measured time.

## What changes

| Place                                                                   | Was                                                                                            | Now                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Where the blocks are found                                              | The app (`mobile/src/features/timetable-ocr/{pixels,mask,parts,blocks,grid,grid-geometry}.ts`) | The main server (`main-server/src/timetable-reading/grid-finding/`): the same code, moved, with one implementation                                                                                                                                                                                                                                        |
| The picture's copy                                                      | The native module (`Bitmap.createScaledBitmap`, 330 wide)                                      | `sharp` decodes the picture upright, and `smallCopy` makes the same bilinear 330-wide copy (`picture-grid.ts`)                                                                                                                                                                                                                                            |
| The app's request                                                       | `{ image, grid }`                                                                              | `{ image }`                                                                                                                                                                                                                                                                                                                                               |
| A request without blocks                                                | Read as a whole picture                                                                        | The server finds the blocks; with none found, or more than 80, the picture is read whole                                                                                                                                                                                                                                                                  |
| A request with blocks (an app before this ticket)                       | Read on them                                                                                   | Read on them, unchanged                                                                                                                                                                                                                                                                                                                                   |
| `findOnServer: true`                                                    | —                                                                                              | The server finds its own blocks even when blocks are sent, for the evaluation's paired comparison                                                                                                                                                                                                                                                         |
| Blocks found and not read (cut at the top, two side by side unreadable) | The app counted them                                                                           | The server adds them to `leftOut` with the reasons `start-uncertain` and `too-narrow`                                                                                                                                                                                                                                                                     |
| The log line of a reading                                               | Its counts                                                                                     | Also the time of the decoding and finding, the model calls, and the checks                                                                                                                                                                                                                                                                                |
| The evaluation                                                          | Grids saved from the device (`grids/`)                                                         | Also `READ_MODE=picture`, finding the grid from the picture alone; each saved reading records `times`                                                                                                                                                                                                                                                     |
| The route's answer                                                      | The reading                                                                                    | Also `times`: `findingMs`, `modelMs`, `checksMs`; an older app ignores it                                                                                                                                                                                                                                                                                 |
| The app's timing                                                        | —                                                                                              | A development build, the phone-preview build among them, prints `[timetable reading] … picked to shown N ms · grid … · server finding … model … checks …` for each reading; a released app prints nothing                                                                                                                                                 |
| The evaluation's methods                                                | `grid`, `blocks`, `whole`                                                                      | Also `picture` (the new method: the picture alone) and `phone` (the method before: the same finding run in the evaluation, its blocks sent as a client sends them); the scorecard prints each stage's median and 95th percentile: (a) decoding and finding, measured on the computer and not on a phone, (b) the model calls, (c) the checks and grouping |

The limits stay: 7 MB of body, 80 blocks, the 24 s deadline, now counted from before the decoding, and the daily limit.

The saved grids in `main-server/eval/timetable-reading/grids/` and the fixtures in `mobile/__tests__/fixtures/timetable-ocr/` are unchanged.

## Acceptance

- [x] `main-server/test/timetable-reading-server-grid.integration.test.ts`. On the server code before this ticket, its two tests of the server's own blocks fail and its three guards pass:
  - a picture sent alone is read on the blocks the server finds, as many as the phone found;
  - a picture with no grid is read whole;
  - an older app's blocks are read as sent;
  - `findOnServer` uses the server's own blocks.
- [x] `main-server/test/timetable-grid-from-pictures.unit.test.ts`: on the ten fixtures, the blocks the server finds through its own decoder equal the saved phone grids (same columns, each top and bottom within 1 px). The four copies saved from an Android device differ from the server's copy by at most 1 (`everytime-1`) or 2 (`snutt-1`, `snutt-2`, `snutt-3`) in a colour channel, at 2 to 29 % of their pixels, and the grids still match.
- [x] The moved grid tests pass on the server, their assertions unchanged.
- [x] `mobile/__tests__/timetable-import.integration.test.tsx`: the app sends the picture alone; `timetable-server-reading.unit.test.ts`: `times` is three numbers or absent.
- [ ] The owner's phone check in the preview: one of his timetables read the old way and the new way, still right, and not slower.
- [ ] Not read with a model: no model-calling run was made.

## Comments

### Decoding and finding time

The decoding, the small copy, and the finding on this Mac, median of 5, with sharp under a load average of 7.5: 69 to 133 ms a picture. The 1320 × 2868 16-bit SNUTT pictures decode in about 65 ms, the others in 9 to 19 ms. The copy takes 8 to 15 ms and the finding 44 to 70 ms.

### Agent usage (2026-12-04)

- Agent time: about 1 h 10 min (an estimate): this session and one subagent that moved the grid code and its tests, much of it waiting on test runs.
- Tokens: the app does not report the split for this session. Estimate: about 9M input in total, nearly all of it cache reads, about 0.3M cache writes, and about 50,000 output; the subagent about 160,000 tokens.
