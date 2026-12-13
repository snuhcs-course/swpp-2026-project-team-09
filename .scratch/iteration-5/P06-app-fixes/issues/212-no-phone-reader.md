# 212: The phone no longer reads a timetable picture itself

Parent: [P06 spec](../spec.md)
Status: in-progress (built; pictures wait for the owner's look before a PR)

Native files: none. The native OCR module and its ML Kit text recognition stay, because the server path needs the pixel copy the module gives. Releases: an app OTA update only.

## What happens now

`이미지로 불러오기` has two readers. The main server's AI reads the picture once the User agrees ([ADR 0015](../../../../docs/adr/0015-a-timetable-screenshot-is-read-by-the-ai-with-the-phones-blocks.md)). The phone reads it itself with ML Kit's text and P13's rules in four cases:

- the User presses "휴대폰에서 읽기" on the notice before the first send;
- the main server gives no reading (no answer within 25 s, a refusal, a server without the route);
- the server's reading has no class;
- the build does not ask the main server.

That reader misses photos of a screen, a professor's name printed inside a block, and two classes drawn side by side. The owner decided on 2026-12-03 to remove it.

## What changes

| Place                                                                                                                                                                                                                                          | Was                                         | Now                                                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The notice before the first send                                                                                                                                                                                                               | "보내기" and "휴대폰에서 읽기", in a dialog | "취소" and "보내기", in the confirm sheets' look; 취소 ends the import with nothing read; the body still says the picture goes through the server to an outside AI service and is not stored; a yes is remembered as before |
| No answer within 25 s, no answer at all, 503, 404 (also the mock build)                                                                                                                                                                        | The phone reads the picture                 | "지금은 시간표를 읽을 수 없어요. 잠시 후 다시 시도하거나 직접 입력해 주세요"                                                                                                                                                |
| The daily limit (429)                                                                                                                                                                                                                          | The phone reads the picture                 | "오늘은 사진으로 더 읽을 수 없어요. 내일 다시 시도하거나 직접 입력해 주세요"                                                                                                                                                |
| A picture the model cannot take (422), or too large for the route (400, 413; PR 1001's review)                                                                                                                                                 | The phone reads the picture                 | "이 사진은 읽을 수 없어요. 다른 사진으로 시도하거나 직접 입력해 주세요"                                                                                                                                                     |
| The server's reading has no class                                                                                                                                                                                                              | The phone reads the picture                 | "시간표를 찾지 못했어요"                                                                                                                                                                                                    |
| A build without the native module                                                                                                                                                                                                              | "준비 중이에요"                             | The picture is sent with no grid, and the server's AI reads the whole picture                                                                                                                                               |
| The phone's reading pipeline (`read-timetable.ts`, `hours.ts`, `title.ts`, `block-text.ts`, `words.ts`, the pipeline-only parts of `grid.ts`, `blocks.ts`, `classes.ts`, `building.ts`, `chosenReading`) and the developer screen `/ocr-check` | In the app                                  | Removed, with the tests that only they had                                                                                                                                                                                  |

Kept, because the server path needs it: `native-ocr.ts` (the pixel copy), `pixels.ts`, `mask.ts`, `parts.ts`, `blocks.ts`, `grid.ts`, `grid-geometry.ts`, `building.ts` (`buildingOf`), `classes.ts`, `server-reading.ts`, and `import-plan.ts`.

The frozen evaluation set is unchanged: every screenshot, `.json`, `.pixels.json`, and `.truth.json` under `mobile/__tests__/fixtures/timetable-ocr/`, and everything in `main-server/eval/timetable-reading/`. The `<name>.json` files hold ML Kit's text and the pixel copy that the grid tests read, so they stay whole.

Left for a later native ticket: the module still runs ML Kit's text recognition, whose text nothing reads. A module that only decodes the pixels would drop the ML Kit dependency and its bundled Korean model.

ADR 0015 still names the phone's reader. Changing it is raised with the owner, not made here.

## Acceptance

- [x] `mobile/__tests__/timetable-import-no-reading.integration.test.tsx` (with `timetable-import.integration.test.tsx`): the notice has 취소 and 보내기 and no 휴대폰에서 읽기; 취소 reads nothing and asks again; each case without a reading (timeout, no answer, 503, 404, 429, 422) shows its words and makes no version; a build without the native module sends the picture with no grid.
- [x] The kept grid, import-plan, and server-reading tests pass. On the code before this ticket, 17 of the two files' 21 tests fail, among them every case without a reading and the notice.
- [x] Pictures of the notice and the could-not-read message, for the owner's look (emulator, mock data).

## Comments

### Agent usage (2026-12-03)

- Agent time: about 1 h 10 min (an estimate): this session and one subagent that removed the phone's reading modules and their tests, much of it waiting on test runs and the emulator.
- Tokens: the app does not report the split for this session. Estimate: about 8M input in total, nearly all of it cache reads, about 0.3M cache writes, and about 60,000 output; the subagent about 170,000 tokens.
