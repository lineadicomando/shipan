# What is not built yet

What a session needs to resume, and nothing more. The open questions are
[`docs/open.md`](docs/open.md), with
[`docs/open-recorded.md`](docs/open-recorded.md) and
[`docs/open-errands.md`](docs/open-errands.md); their earlier states are the
`roadmap-*` files of `docs/history/`.

## Resuming cold

**Nothing is in progress**, and no reading is owed a write-up. The user chooses
the direction from § "What to do next". Read a section of a file, not the file.

- **A build**: the `new-feature` skill. For the lens, `docs/architecture.md` §
  "What the lens does", § "Where the lens lives" and § "What a new relation
  reaches", and `docs/sources.md` § "What a lens relates". Put a new
  parameter's or a lens's shape to the user first, with every fact that bears
  on it, a rule it breaks included.
- **A reading**: the file's row in `texts/README.md` (grep the filename), the
  work's section in `docs/sources.md` (grep its title), `docs/scans.md`, and
  the `shushu` skill's `common/development.md`.
- **Before proposing** a value, a default or a refusal: `docs/open.md` § "Held
  on the user's word".
- **Checks, version, release**: `docs/architecture.md` § "What the dev server is
  looking at" (a page or a print by hand), § "Running the checks",
  § "Which term moves" and § "Releasing". Tag, push and deploy only on the
  user's word.
- **Do not open whole** `docs/sources.md`, `texts/README.md`,
  `docs/sources.tsv` (grep a row through `cut -c1-300`, edit in place),
  `docs/history/`, `texts/rules/`, `texts/crosswalk.tsv`,
  `texts/manifest.json`.
- **Before ending**, sweep the register, the shelf's README, the art's file in
  the `shushu` skill, the open-question files and this one for sentences the
  session outlived.

## Where it stands, 2026-12-29

**0.83.0** is what https://shipan.it reads, tagged `v0.83.0`. It carries 0.81.0
(phase 156, 太乙's board of an hour) and 0.82.0 (phase 157, 人元司令 on the 八字
board), which have no tag of their own, and phase 158, four names of the 干論 read
again. 0.84.0 (phase 160, two 返吟 boards of 六壬) and 0.85.0 (phase 161, `fanyin`
and `fuyin`) are not deployed.

## What to do next, in the user's order

**The next direction is not chosen.** Ask. What is left of the lens's leads
(`docs/open-errands.md` § "The lens elsewhere") waits on a text. The review by
levels was made on 2026-12-25. A second pass the same day read the rung of every
row and closed all five levels.

## 1. Parameters that are declared and refused

Each throws `OPTION_NOT_IMPLEMENTED` or `METHOD_NOT_IMPLEMENTED`;
`apps/web/test/docs.test.ts` holds this table to `parameters.ts` both ways.
What each waits on: `docs/open.md` § "What each refused value waits on".

| Board | Refused today |
|---|---|
| 奇門 | `monthYuan: yuejian`, `strengths: star` |
| 六壬 | `yuejiang: jieqi`, `zhouye: solar` |
| 七政四餘 | `xiudu: shixian`, `minggong: ascendant` |
| 太乙 | `geChong: chong`, `ji: yueji`, `yearBoundary: chunjie` |
| 紫微斗數 | `leapMonth: current`, `leapMonth: split` |

## 2. What stays out

Spanish waits until the engine stops moving (`docs/i18n.md`). The 用神 and
everything beside it stay refused (`docs/refusals.md`).
