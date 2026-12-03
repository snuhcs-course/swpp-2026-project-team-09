# 134: Where the text gives no time or place, the posters are read

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: 128.

Native files: none. Releases: the main server (with its migration) first, then the worker, which sends `images`. A new dependency in the main server: `sharp` 0.35.5, already in the admin site's lockfile, with its prebuilt binaries (no build: `allowBuilds: sharp: false`).

## What happens now

A post whose time or place is only on its poster stays a Draft: the text-only Judgement has nothing to quote. Set C's c-004 (the place only on the poster) and c-011 (the time only on the poster). The user, 2026-12-03: "포스터를 읽으면 되잖아. 포스터가 올바르다면 올라가야지".

## Design

| Part | Choice | Why |
| --- | --- | --- |
| Who records the images | The worker: `images` on each collected post, at most 5 (SNU Now: image attachments `md=down` whose file name is an image's, and `<img>` in the body; extra.snu: `/comm/cmfile/download.do` images). Stored as `source_posts.images` (migration `20261203140000_source_post_images`, additive) | The worker already reads the page |
| Who fetches | The main server, only when needed. A plain request with the post's address as referer gets both Sources' images (checked once on an extra.snu image: 200, image/png) | Most posts never need their posters; no image travels in the Collection's message or sits in the database |
| Politeness, size | One at a time, at most 3 a post, 20 s each, none over 8 MB, each made a JPEG of at most 1568 px on its longer side (`sharp`) | The provider refused a 5.6 MB image in the experiments (c-004, which now passes) |
| When | Only where the text's answer says the post is an event and no session has both a time of day and a place (`needsPosters`) | The cost |
| The check | Two readings asked apart, each with the text and the images; `postersAgree` passes a session the second reading gives at the same start, end and Place, and answers for the checks of a quoted line, which a picture has none of. The other checks stay: both readings call it an event, start before end, a time of day, within one day, one of our Places (not elsewhere), a new session. A period read from a poster is refused | Agreement of two readings is the nearest a picture gets to a quote; the place must still name one of our Places, so code, not the model, says it is on campus |
| What it replaces | A passing poster session takes the place of the text's failing session on its day (which lacked the time or the place) | One event, one title |
| The prompt | The Judgement's instructions, and: read from the posters what the text lacks, quote nothing for it, and a running order of one gathering on one day is one session | A first try read c-011's four talks as four sittings (3 counted wrong) |
| Failure | An image that cannot be fetched or read, or a reading that fails, adds nothing; the text's sessions stand | Fails closed |

## Measured: set C, development part, policy time-and-place, both Sources (second-revision answers of 128)

`SET_C_POSTERS=1 SET_C_ANSWERS=period-and-names-2 pnpm eval:collection:c-today`, with the saved posters under `eval/collection/posters/`, read through the same downscaling and the same call. Readings in `eval/results/collection-c-experiments/poster-readings.json`.

| Run | ② title right | ③ published right | ③ found | ③ wrong | Poster cost |
| --- | --- | --- | --- | --- | --- |
| Text only | 62/89 | 50/54 | 50/62 | 4 | — |
| With posters, first try (the agenda as sittings; an incomplete text session blocking the poster's) | 61/89 | 51/58 | 51/62 | 7 | USD 0.0078, 3 posts |
| With posters | 62/89 | 52/56 | 52/62 | 4 | USD 0.0068 for 3 posts (USD 0.0023 a post, two calls each) |

Both c-004 and c-011 are found. Of the development posts, 3 needed their posters (c-004, c-011, and c-111, whose placeholder row the posters read as weekly days alone: refused, no time of day). Total model spend of this branch: USD 0.077 of USD 5 (128: 0.031 + 0.029, 133: 0.003, posters: 0.008 + 0.007).

Not run: the service's own call (`JudgementsService.fromPosters`) against a scripted model and a served image; the evaluation runs the same functions with the saved posters.

## Acceptance

- [x] `worker-server/test/post-images.unit.test.ts`: an SNU Now image attachment and not the banners; no non-image attachment; extra.snu's images, at most five, once each. Failed before (no `images`). The collectors' integration files: 30 passed.
- [x] `main-server/test/poster-images.unit.test.ts`: the referer, a JPEG of 1568 px from a 3000 px PNG; no HTML page, failed request or image over 8 MB; at most 3.
- [x] `main-server/test/poster-reading.unit.test.ts`: agreement passes with `fromPoster` and the Place; another start, end or place fails `postersAgree` and the quoted-line checks; a place off the campus and a day alone fail though both agree; a start the rules read is not new; `needsPosters` by the text's answer; a poster session replaces the text's failing one of its day.
- [x] `main-server/README.md`, `worker-server/README.md`.

## Comments

### Agent usage (2026-12-03)

- Agent time: tickets 131 to 134, the second revision of 128 and the amendment of 130 were done together in one session, about 1 h 40 min of agent work in all (22:00–23:40 KST, an estimate that includes waiting on test runs), no subagents.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. Estimate for this group: about 35M input, nearly all cache reads, about 1.5M cache writes, and about 200,000 output.
- Model calls of the evaluation for this group: USD 0.046 (128's second revision 0.029, 133 0.003, posters 0.015).
