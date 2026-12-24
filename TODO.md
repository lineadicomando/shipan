# What is not built yet

What a session needs to resume, and nothing more. The open questions are
[`docs/open.md`](docs/open.md), with
[`docs/open-recorded.md`](docs/open-recorded.md) and
[`docs/open-errands.md`](docs/open-errands.md). Each cut of these four is
archived whole in `docs/history/`, the last in
`docs/history/roadmap-2026-12-24-phase108.md`.

## Resuming cold

**Nothing is in progress.** Start at item 1 below unless the user says
otherwise. Read a section of a file, not the file.

- **A build**: the `new-feature` skill; surface work starts from
  `docs/architecture.md` § "A board the page can point into". Put a new
  parameter's or a lens's shape to the user first, with every fact that bears
  on it, a rule it breaks included.
- **A reading**: the file's row in `texts/README.md` (grep the filename), the
  work's section in `docs/sources.md` (grep its title), `docs/scans.md`, and
  the `shushu` skill's `common/development.md`.
- **Checks, version, release**: `docs/architecture.md` § "Running the checks",
  § "Which term moves" and § "Releasing". Tag, push and deploy only on the
  user's word.
- **Do not open** `docs/sources.md` or `texts/README.md` whole,
  `docs/sources.tsv` (grep a row, edit in place), `docs/history/`,
  `texts/rules/`, `texts/crosswalk.tsv`, `texts/manifest.json`.
- **Before ending**, sweep the register, the shelf's README, the art's file in
  the `shushu` skill, the open-question files and this one for sentences the
  session outlived.

## Where it stands, 2026-12-24

**0.56.0** (phase 108) is on `main` and is what https://shipan.it reads. It is
**not tagged**: the last tag is `v0.55.0`. Every check passes. No reading is
owed a write-up.

## What to do next, in the user's order

1. **Tag `v0.56.0`** on the commit that carries phase 108, on the user's word.
2. **Two 奇門 boards the user asked for**, the day's with a plate of stems and
   the month's gate of three months. Each waits on one answer about its shape:
   `docs/open.md` § "Two boards waiting on an answer". Ask, then build.
3. **The shelf** names no section today: `docs/open.md` § "The shelf", then
   `docs/open-errands.md` § "Left open by the readings".
4. **Two leads**, neither file held: `docs/open.md` § "The shelf".
5. **The review of 2026-10-23**: `docs/open-errands.md`; several lines are a
   missing row in `docs/sources.tsv`.
6. **The lens elsewhere**: `docs/open-errands.md`; 八字 last, and only if the
   user wants it.

Before proposing a value, a default or a refusal, read `docs/open.md` § "Held
on the user's word".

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
