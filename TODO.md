# What is not built yet

What a session needs to resume, and nothing more. The open questions are
[`docs/open.md`](docs/open.md), with
[`docs/open-recorded.md`](docs/open-recorded.md) and
[`docs/open-errands.md`](docs/open-errands.md). Each cut of these four is
archived whole in `docs/history/`, the last as
`docs/history/roadmap-2026-12-24-phase109.md`.

## Resuming cold

**Nothing is in progress**, and no reading is owed a write-up. Start at item 1
below unless the user says otherwise. Read a section of a file, not the file.

- **A build**: the `new-feature` skill; surface work starts from
  `docs/architecture.md` § "A board the page can point into". Put a new
  parameter's or a lens's shape to the user first, with every fact that bears
  on it, a rule it breaks included.
- **A reading**: the file's row in `texts/README.md` (grep the filename), the
  work's section in `docs/sources.md` (grep its title), `docs/scans.md`, and
  the `shushu` skill's `common/development.md`.
- **Before proposing** a value, a default or a refusal: `docs/open.md` § "Held
  on the user's word".
- **Checks, version, release**: `docs/architecture.md` § "Running the checks",
  § "Which term moves" and § "Releasing". Tag, push and deploy only on the
  user's word.
- **Do not open** `docs/sources.md` or `texts/README.md` whole,
  `docs/sources.tsv` (grep a row through `cut -c1-300`, edit in place),
  `docs/history/`, `texts/rules/`, `texts/crosswalk.tsv`,
  `texts/manifest.json`.
- **Before ending**, sweep the register, the shelf's README, the art's file in
  the `shushu` skill, the open-question files and this one for sentences the
  session outlived.

## Where it stands, 2026-12-24

**0.58.1** (phase 116) is on `main`, tagged `v0.58.1`, and is what
https://shipan.it reads. The tags before it are `v0.57.0` and `v0.56.1`; the
versions between went out untagged.

## What to do next, in the user's order

0. **What phase 117 read, put to the user**: `yuejiang: true` can be built,
   `epoch: taojin` lays the default's board, `dayBoundary: midnight` has a
   second holder, `ji: riji` has its anchor. `docs/open.md`.
1. **The rest of the review**: `docs/open-errands.md`. kintaiyi has been run
   against the 太乙 board (`docs/sources.md` § "kintaiyi, run against the
   engine").
2. **The shelf** names no section today, and wants files it does not hold:
   `docs/open.md` § "The shelf", then `docs/open-errands.md` § "Left open by
   the readings".
3. **The lens elsewhere**: `docs/open-errands.md`; 八字 last, and only if the
   user wants it.

## 1. Parameters that are declared and refused

Each throws `OPTION_NOT_IMPLEMENTED` or `METHOD_NOT_IMPLEMENTED`;
`apps/web/test/docs.test.ts` holds this table to `parameters.ts` both ways.
What each waits on: `docs/open.md` § "What each refused value waits on".

| Board | Refused today |
|---|---|
| 奇門 | `monthYuan: yuejian`, `strengths: star` |
| 六壬 | `yuejiang: jieqi`, `yuejiang: true`, `zhouye: solar` |
| 七政四餘 | `xiudu: shixian`, `minggong: ascendant` |
| 太乙 | `geChong: chong`, `epoch: taojin`, `ji: yueji`, `ji: riji`, `ji: shiji`, `yearBoundary: chunjie` |
| 紫微斗數 | `leapMonth: current`, `leapMonth: split` |

## 2. What stays out

Spanish waits until the engine stops moving (`docs/i18n.md`). The 用神 and
everything beside it stay refused (`docs/refusals.md`).
