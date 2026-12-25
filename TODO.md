# What is not built yet

What a session needs to resume, and nothing more. The open questions are
[`docs/open.md`](docs/open.md), with
[`docs/open-recorded.md`](docs/open-recorded.md) and
[`docs/open-errands.md`](docs/open-errands.md); their earlier states are the
`roadmap-*` files of `docs/history/`.

## Resuming cold

**Nothing is in progress**, and no reading is owed a write-up. Start at item 1
below unless the user says otherwise. Read a section of a file, not the file.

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
- **Checks, version, release**: `docs/architecture.md` § "Running the checks",
  § "Which term moves" and § "Releasing". Tag, push and deploy only on the
  user's word.
- **Do not open whole** `docs/sources.md`, `texts/README.md`,
  `docs/sources.tsv` (grep a row through `cut -c1-300`, edit in place),
  `docs/history/`, `texts/rules/`, `texts/crosswalk.tsv`,
  `texts/manifest.json`.
- **Before ending**, sweep the register, the shelf's README, the art's file in
  the `shushu` skill, the open-question files and this one for sentences the
  session outlived.

## Where it stands, 2026-12-25

**0.61.1** (phase 125) is on `main`, not tagged and not deployed. **0.61.0**
(phase 124) is tagged `v0.61.0` and is what https://shipan.it reads.

## What to do next, in the user's order

1. **A note that a chosen school makes false**, on 紫微斗數:
   `docs/open-errands.md` § "A note that is true of the defaults alone". Its
   shape is the user's.
2. **The lens elsewhere**: the leads are in `docs/open-errands.md` § "The lens
   elsewhere". Offered to the user on 2026-12-25 and not answered: a star against
   its palace on 紫微斗數, which wants a parameter and its default first.

## 1. Parameters that are declared and refused

Each throws `OPTION_NOT_IMPLEMENTED` or `METHOD_NOT_IMPLEMENTED`;
`apps/web/test/docs.test.ts` holds this table to `parameters.ts` both ways.
What each waits on: `docs/open.md` § "What each refused value waits on".

| Board | Refused today |
|---|---|
| 奇門 | `monthYuan: yuejian`, `strengths: star` |
| 六壬 | `yuejiang: jieqi`, `zhouye: solar` |
| 七政四餘 | `xiudu: shixian`, `minggong: ascendant` |
| 太乙 | `geChong: chong`, `ji: yueji`, `ji: shiji`, `yearBoundary: chunjie` |
| 紫微斗數 | `leapMonth: current`, `leapMonth: split` |

## 2. What stays out

Spanish waits until the engine stops moving (`docs/i18n.md`). The 用神 and
everything beside it stay refused (`docs/refusals.md`).
