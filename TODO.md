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
  the `shushu` skill's `common/development.md` and `leads/<art>.md`.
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
- **Before ending**, sweep the register, the shelf's README, the art's two files in
  the `shushu` skill, the open-question files and this one for sentences the
  session outlived.

## Where it stands, 2026-12-29

**0.91.1** is what https://shipan.it reads, tagged `v0.91.1`: phase 174, a star of 紫微斗數 or a
body of 七政四餘 pressed once to start the lens.

**0.92.0 is on `main`, neither tagged nor deployed**: phase 175, the 曆注 held to their
printed texts, and the god of 未 renamed 寶光.

## What to do next, in the user's order

**The next direction is not chosen.** Ask, and put these forward:

- the daily planets of the four state almanacs, on the shelf and unread, which would weigh
  `xiudu: shoushi` in 1531 and say what a 時憲 frame was (`leads/qizheng.md` of the `shushu` skill);
- the choices the 曆注 leave open, which are the user's more than a text's: 截路空亡 at two
  hours or four, the hour entries of 卷七 not carried, a scan that reads the page
  (`leads/almanac.md`).

**Every part is held to its printed texts**, 奇門, 六壬, 太乙, 紫微斗數, 七政四餘 and 八字 in
phases 158 to 173 and the 曆注 in 175. The review by levels closed on
2026-12-25. The lens's leads (`docs/open-errands.md` § "The lens elsewhere") wait on a text.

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
