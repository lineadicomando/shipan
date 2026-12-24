# What is not built yet

What a session needs to resume, and nothing more. What holds is
[`docs/`](docs/README.md); the open questions are [`docs/open.md`](docs/open.md),
[`docs/open-recorded.md`](docs/open-recorded.md) and
[`docs/open-errands.md`](docs/open-errands.md). Each cut of this file is
archived whole in [`docs/history/`](docs/history/README.md), never normative,
the last in `docs/history/roadmap-2026-11-10-phase106.md`.

## Resuming cold

**Nothing is in progress.** Start at item 1 below unless the user says
otherwise. Read a section of a file, not the file.

- **A build**: the `new-feature` skill; surface work starts from
  `docs/architecture.md` § "A board the page can point into". Put a new
  parameter's or a lens's shape to the user first.
- **A reading**: the file's row in `texts/README.md` (grep the filename), the
  work's section in `docs/sources.md` (grep its title), `docs/scans.md`, and
  the `shushu` skill's `common/development.md`.
- **Version and release**: `docs/architecture.md` § "Which term moves" and §
  "Releasing". Tag, push and deploy only on the user's word.
- **Do not open** `docs/sources.tsv` (grep a row, edit in place),
  `docs/history/`, `texts/rules/`, `texts/crosswalk.tsv`, `texts/manifest.json`.
- **Checks**: `npm ci` if there is no `node_modules`; `npm run build` first
  (the MCP and web suites and the shelf's scripts import `dist`); then
  `npm test`, `npm run typecheck` and `node texts/todo-check.mjs`, which holds
  every backticked name here and in the three open-question files to the
  code. Before ending, sweep `docs/sources.md`, `texts/README.md`, the
  open-question files and this file for sentences the session outlived.

## Where it stands, 2026-11-10

**0.54.0**, tagged `v0.54.0`, pushed and deployed: https://shipan.it reads
`shipan 0.54.0 (alpha)`. Build, typecheck and every suite pass.

## What to do next, in the user's order

1. **What the year and month boards left**:
   - a canonical board of each in `packages/core/test/canonical/` (the
     fascicle holds the hour board only);
   - what the 遁甲集成 第三冊's month tables brought, both the user's to
     decide: a third order of `monthYuan`, and the 局 turning at the 甲子 month
     (`docs/open-recorded.md`, 奇門; read 2026-12-24);
   - the 演義's month layer, 休門 three months to a palace: read on
     2026-12-24, not laid, and the user's to decide
     (`docs/open-recorded.md`, 奇門);
   - the month laid flown, as 《奇門法竅》's 論月奇法 lays it, only if `plate`
     is ever offered on a board on a pillar.
2. **The scan form's silent criteria**: `docs/open.md` § "Surfaces and code",
   first line.
3. **The shelf** names no section today: `docs/open.md` § "The shelf", and
   `docs/open-errands.md` § "Left open by the readings".
4. **Two leads**, neither file held: `docs/open.md` § "Leads from the
   `shushu` skill".
5. **The review of 2026-10-23**: `docs/open-errands.md` § "The review of
   2026-10-23"; several lines are a missing row in `docs/sources.tsv`.
6. **The lens elsewhere**: `docs/open-errands.md` § "The lens elsewhere";
   八字 last, and only if the user wants it.

## Held on the user's word

What is held open and what is answered once are `docs/open.md` § "Held on the
user's word": read it before proposing a value, a default or a refusal.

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
