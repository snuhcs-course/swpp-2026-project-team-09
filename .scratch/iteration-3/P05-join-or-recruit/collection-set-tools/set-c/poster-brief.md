# Reading set C's posters (brief)

You complete labels of an event-post evaluation set with what the posts' poster images say. Work alone: do not read any
other labeller's output (other `poster-input-*`, `poster-out-*`, `pass1/`, `pass2/`, `labels/c.*.yaml` in the repo).
No network, no model API calls, no repository edits.

Read first: the labelling brief `SCRATCH/brief.md` (shape and rules) and the guide section "Set C: 에이전트 라벨" at the end
of `REPO/main-server/eval/collection/labels/GUIDE.md`, and `REPO/main-server/eval/collection/labels/places.tsv`.

Your input: `INPUT` holds 18 items as one labeller left them, each with `poster: unread` (c-105 aside). For each item:
1. Read its text packet `SCRATCH/packets/<id>.txt`.
2. Look at its poster images: reading copies `SCRATCH/posters-read/<post>-<k>.jpg` (scaled to 2000 px), where `<post>`
   is the packet's `post:` (e.g. `snu-179411`, `extra-PGM012002430`). The originals are under
   `REPO/main-server/eval/collection/posters/`. When text is too small, make a crop into your own folder `OWN/` with
   `sips` (e.g. `sips -c <height> <width> --cropOffset <y> <x> <original> --out OWN/crop.png`) and read that. Never write
   anywhere else.
3. Correct the item by the whole post, text and poster together, under the same rules: fill times and places the text
   lacked, add or split sessions/periods the poster shows, fix `irregular`. Keep what the poster does not change.
   Add each line you read from a poster to `evidence`, starting it with `poster: ` and quoting it. Replace the note's
   leading `poster: unread` with `poster: read` and say in a sentence what the poster added (or that it adds nothing).
   If a poster cannot be read even cropped, keep `poster: unread` and say why.

Output: write `OUTPUT` with top level `items:` holding the 18 items in the input's order, in the full item shape. Check
it from `REPO`: `source ~/.nvm/nvm.sh >/dev/null && nvm use 24 >/dev/null; node --no-warnings
.scratch/iteration-3/P05-join-or-recruit/collection-set-tools/set-c/check-batch.ts OUTPUT c-001 c-018` — the only
complaint allowed is that the ids are not c-001…c-018 in order. Final message: one line per id saying what the poster
changed, at most 18 lines.
