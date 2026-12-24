# Roadmap snapshot, 2026-12-24, end of phase 107

`TODO.md`, `docs/open.md`, `docs/open-recorded.md` and `docs/open-errands.md` whole as they stood at 0.55.0, before `TODO.md` was cut a thirteenth time; and `CLAUDE.md` whole, before its rules were cut to the imperative and its pointer. Never normative.

---

## TODO.md

## What is not built yet

What a session needs to resume, and nothing more. What holds is
[`docs/`](docs/README.md); the open questions are [`docs/open.md`](docs/open.md),
[`docs/open-recorded.md`](docs/open-recorded.md) and
[`docs/open-errands.md`](docs/open-errands.md). Each cut of this file is
archived whole in [`docs/history/`](docs/history/README.md), never normative,
the last in `docs/history/roadmap-2026-11-10-phase106.md`.

### Resuming cold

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

### Where it stands, 2026-12-24

**0.55.0** in the manifests, committed and **not tagged, pushed or deployed**:
https://shipan.it still reads an earlier number. Build, typecheck and every
suite pass.

### What to do next, in the user's order

1. **What the year and month boards left**:
   - a canonical board of each in `packages/core/test/canonical/` (the
     fascicle holds the hour board only);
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

### Held on the user's word

What is held open and what is answered once are `docs/open.md` § "Held on the
user's word": read it before proposing a value, a default or a refusal.

### 1. Parameters that are declared and refused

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

### 2. What stays out

Spanish waits until the engine stops moving (`docs/i18n.md`). The 用神 and
everything beside it stay refused (`docs/refusals.md`).

## docs/open.md

## What stands open

The questions a reading or a build would answer; a commit that settles a line
removes it. The order is `TODO.md`; what is established is `docs/sources.md`;
each file on the shelf is `texts/README.md`. `docs/open-recorded.md` holds the
divergences the register carries with no parameter, `docs/open-errands.md` the
small errands. `node texts/todo-check.mjs` holds the backticked names of all
three to the code. What was dropped is in the roadmaps under `docs/history/`.

### What each refused value waits on

The values are listed in `TODO.md` § 1, which a test holds to the engine. The
row is the query to put to an arriving text; the argument is in
`docs/sources.md` § "Whose each value of a … board is", one section an art.
What a value must show is attribution and transcription, and another copy of
a work already held is not a witness.

| | waits on |
|---|---|
| `monthYuan: yuejian` | the 局 of each 元 under the 統宗's second month rule, 「甲己加四仲月為上元…亦冬至用陽遁，夏至用陰遁」, which names none; a text working a month board by it |
| `strengths: star` | which of two arrangements from the star it is — 《金鏡寶鑑》卷之四's, or the 《三元經》's that the 符應經, 紀大奎 and the 探索錄 carry — and whether it reaches past the nine stars |
| `yuejiang: jieqi`, `yuejiang: true` | a text stating either as its own. None found, on the plate or in the extracts |
| `zhouye: solar` | which rising, and how. One sentence of 《大六壬精解》 and the 協紀's 日出入, neither with a procedure |
| `xiudu: shixian` | a table with an epoch that can be cited |
| `minggong: ascendant` | a holder. A second method and not a second reading |
| `epoch: taojin` | 《太乙淘金歌》, not held; known through 盧央, who sets evidence against it |
| `ji: yueji` | the user's word, «wait» (§ "Held on the user's word"); read as a procedure. A board that takes an instant |
| `ji: riji` | which anchor: the 《統宗》's count puts 25 February 1510 on 局 25 and its dated note on 局 1, a 盈差 of 120 or 240 apart. A dated 日計 board, in any work. `docs/sources.md` § "《太乙數統宗大全》卷二 again" |
| `ji: shiji` | the user's word, «wait» (§ "Held on the user's word"). The hours run from the epoch and the 盈差 does not reach them; whether a day's hours open at 子初 or 子正 is asked first |
| `yearBoundary: chunjie` | a holder. The default has none either |
| `geChong: chong` | the rule as a sentence. 盧央's board for 940 shows it of 始擊; the 《統宗》卷七 states 格 by the facing palace alone, and on its 589 board adds a 格 of the 太歲, p. 69 |
| `leapMonth: current`, `leapMonth: split` | a manual stating either. A program computes one |

### Held on the user's word

**The decisions the readings of 2026-12-24 raised and the user put off to
another session** (the same day), each to be put again with a reasoned proposal:
the three-month gate below; the 大限 opened at sixteen for everybody, 七政四餘;
the 喜神 hour as every hour of 丙 or 丁; 太陰 as water among the eight spirits;
a day board with a plate of stems. All but the fourth are in
`docs/open-recorded.md`; the fourth is `docs/sources.md`, on `spiritPhase`.

**Waiting, and not to be proposed again until the user moves them**:
- **六壬's lessons and transmissions in the bare drawing** (2026-10-25): kept,
  being 7 of the 19 seats `liurenLens` presses.
- **太乙's 月計 · 日計 · 時計: wait, all three** (2026-10-11).
- **囚 and 格 on the dated boards of 卷七: rung 5** (2026-10-14).
- **The test of a count by its digits: not built** (2026-10-15).
- **截路空亡 on a 戊 or 癸 day: wait** (2026-10-26).
- **奇門's 休門 three months to a palace: wait until the readings are done**
  (2026-12-24), then ask again: `docs/open-recorded.md`, 奇門.

**Answered once, and applied rather than asked again**:
- A run of worked cases unanimous on a question makes a holder (2026-10-30);
  a study describing a count does not (2026-10-31).
- A compiler's note disowning a layer his own juan states does not block a
  value whose text is attributed and transcribed (2026-11-02).
- A parameter has one default for every board it reads on, and a form may
  fill a field from a value (`fills`, 2026-11-05); a parameter about a thing
  reads wherever that thing is laid (`spiritPhase` on the year and month
  boards, 2026-11-08).
- Two schools parting on two things are two axes, and a name follows the
  print that carries it (2026-11-06); a value is named for its rule and not
  for a label a holder swaps (`monthYuan`, 2026-11-08).
- A quantity derivable under one value and not under another is built where
  it can be and left null where it cannot, saying why (the 大限 under
  `gong: ci` with `qixian: ri`, 2026-11-08).
- The 八字 section's plate stands whole over the 奇門 board, at the width of
  its frame, and the column beside the board is held until the frame reaches
  it (2026-11-10): `docs/architecture.md` § "The bench".

### The shelf

**In order.** Each is a named section of a held file; nothing here is a
sweep of a book. A file's offsets and map are its row in `texts/README.md`.
No line stands today: the last two were read on 2026-11-08 (phase 103).

**Wanted and not held**: the 《元史·曆志》; the Ming manuscript 《三垣列舍入宿去極集》 in the 《天文匯鈔》, 北京圖書館, which 潘鼐 reports opens on the 黃道十二次宿度 as the 授時曆經 gives it (a third copy of the table `gong: ci` stands on, which would settle cells and move no rung); 《太乙淘金歌》; 沈義方's
《星平大成》, a lead for the day turned at midnight; a second dated chart with
炁 on it. Judged worth having on guoxueziyuan.com and not bought: 《宮藏奇門
大全》, 《遁甲奇門秘傳要旨》, 《明抄奇門陰遁書》 and 《李衛公奇門心法》, the last
with a Tang attribution. None of that platform's files states a provenance.

**What is left to read**: the errands in
`docs/open-errands.md`. No page is owed a reading; the tools are in the
`shushu` skill's `common/development.md`.

**Where the state is kept**: `docs/sources.md` what is read,
`docs/provenance.tsv` what is held, `texts/README.md` what each file is.

### Leads from the `shushu` skill

Each art's file in `.claude/skills/shushu/disciplines/` ends on «Leads against
the register», none read on a plate. Those touching a standing question: 截路空亡 at two
hours in 《星曆考原》卷五, beside 寶鏡圖's (`almanac.md`, file not held); the
楊公忌 check, which the 協紀 says is not the 值日 count (`almanac.md`, in the
華齡 協紀's 下 volume).

### Surfaces and code

- **The scan form has silent criteria.** `gongpo` is offered always
  (`PATTERN_IDS` in `apps/web/src/lib/vocabulary.ts`) and occurs only under
  `menpo: gongzhimen`; the filter `layableUnder` applies for `stemPairs`
  (`STEM_PAIR_TABLES`), and the same keyed on `qimen.menpo` would fix it. 太常
  (`SPIRIT_IDS`) is offered and found only under `spiritRing: nine`. The gate
  中 the other way about: `GATE_IDS` mirrors the engine's eight `GATES`, and
  `CENTRE_GATE` stands outside them, so a scan under `gateSeats: nine` cannot
  ask for it.
- **Three lists are written by hand** and held to the declaration by tests:
  the MCP schemas in `packages/mcp/src/`, `apps/web/src/lib/parameters.ts`, and
  `PATTERN_IDS` with `STEM_PAIR_TABLES` (held to `stemPairIds`). A value added
  to the engine fails those suites until it is added there.
- **A configuration may carry no fortune**, since `stemPairs: jinhan`:
  `Pattern.valence` and `valenceOf` are optional, and every surface prints the
  mark without one. A surface added later has to do the same.
- **`lodged` and `heavenLodged` are not on the drawing**, which shows one
  stem to a plate in each palace. The transcript prints both as a line under
  the plates and the table of palaces in its cell; a reader of the drawing
  alone does not see that 坤 hosts the centre, or that under
  `centreStem: host` the centre's stem rides to a second palace.
- **`accord` and `ding` are not on the drawing.** The transcript and the
  section print both; `packages/plate` was left as it was, its
  `PlateTaiyiSide` without `accord` and its `PlateTaiyi` without `ding`. 杜
  is drawn, among the conditions, with no fortune beside it.
- **No seat of the eye of 太乙's 大遊 is dated**, in either work. `dayouEye`
  computes both counts; `tongzong` is held by a printed count and `jinjing`
  by nothing past its transcription.
- **`taiyiYearOf` is exported and no surface calls it.** Every surface asks
  `taiyiYearAt`. Under `dongzhi` it reads a pillar that must have been cut
  at the solstice too, which nothing checks.
- **A rasterised board sets its Latin in resvg's fallback face** on any line
  that also holds a hanzi, so two registers of one drawing are set unalike.
  It wants a text engine, or a resvg resolving a font stack a character at a
  time. No surface asks for a PNG. `familiesByScript` in `png.ts`.
- **The 奇門 section's bar** wraps the moment's steps to a second line at
  1920 wide with the family selector in it; not looked at narrower, nor
  choosing another hour with the scan's dialog open.
- **太乙's answer is cached `public` for a week**, so a change to its shape
  reaches a returning reader late.

## docs/open-recorded.md

## Recorded, with no parameter

A divergence the register carries and nothing exposes, only those with
something to wait on; then what was asked of a work and not found there. Part
of [`docs/open.md`](open.md), and held to the code with it by
`node texts/todo-check.mjs`. A commit that settles a line removes it.

- **奇門.**
  - **The centre lodged at the corner its season begins in**: 立春 艮, 立夏 巽,
    立秋 坤, 立冬 乾, 《奇門法竅》's 論寄宮, which its 例言 says it did not print.
    Not `centreLodging: siyu`, whose corners are 《三才發秘》's a season off.
    One statement and no board; a value wants the user's word.
  - **A day board laid with a plate of stems**, sixty days to a 局, 陽遁 一 · 七
    · 四 and 陰遁 九 · 三 · 六, 「法亦同於年奇」: the 統宗's 又法日奇門起例 (each 局
    on a 甲子, 超接 and a leap past thirty-odd days) against the 大全's 奇門古本
    (a 甲 or 己 day by the terms), which the day tables of 遁甲集成 第三冊, pp.
    1205–1217, lay with four days worked. 《奇門法竅》's 論日奇法 is another,
    flown, 「或超或接，或拆或補」, with two days worked, and puts its gates in a
    《選擇金鏡》 not held. A family of its own; waits on the user's wish
    and on where the 統宗's leap goes (`docs/sources.md` § "The 統宗's sixty-day
    局, read on the plate, which lays another board").
  - **The yin flight of `xingfei`**: `flownPlates` reverses the stars under 陰,
    and the 法竅 draws them carried as one, as do the 鳴法's 陰遁二局 丙午 and
    the 旨歸's 540 yin boards
    (「八門九星無分陰陽皆要須順去」); the 折衷 works no yin hour, so its sheet 67
    「陰遁逆飛」 wants re-reading, or a yin hour worked in a text of its line.
  - **擊刑 by the clock** stands on one witness, the 符應經's case at 遁甲集成
    第一冊 p. 430; a second text striking by the hour moves the row.
  - **十干克應 beyond the sixteen**: 火入勾陳, 朱雀入獄, 人遁 and 奇入太陰, named
    alike by J and the block of 《元靈經》 read as the 丁 row, wait on a print
    giving that block's heading; 奇儀順遂 and 日奇被刑, a word or a character
    apart, on a third line (`texts/qimen/daquan-juan14-16-stems/compare.tsv`).
    日奇入霧 is 奇入墓 in J's own line as the 仙機 versifies it.
  - **The 干論 under `xianji`**: its fortunes, unread cell by cell; 庚 over 丁 and
    丁 over 乙, which a second copy could name; 庚入太白 and 地戶理光, as printed.
  - **The 置閏 pin at ten days**: the 大全's 遁甲通明鈐 卷十二 states 「凡過超十日則
    閏」 and works a case (1265–66) letting nine pass, where its 卷十三, 奇門秘訣
    卷四十六 and `MAX_CHAOSHEN` intercalate at nine. Waits on a text stating ten
    as its own rule.
  - **Which of the two stems in 坤 a stem coming to it stands over**: the
    符應經 marks a 格 by the centre's, and 景祐秘纂 卷二's 伏干格 陽五局 壬申 (38L)
    is the same line of copies; a second witness names it.
  - **Recorded and not computed**: the 演義's condition 「如遇本旬直符同臨其上，
    方可用之而吉也」; 宮迫 without 門迫 in 景祐秘纂 卷之二下 (the default's cells of
    `menpo` under the other value's name) and its 奇墓 giving 乙 both 二 and 六.
  - **休門 three months to a palace**, a second layer of the 演義's 月家, beside
    the board `system: yuejia` lays: eight palaces from 坎 at a 甲子 month, in
    the 日家's order by 徐昂's 按. Waits on the user's word, and on a text saying
    whether the round restarts at each 甲子 month (`docs/sources.md` § "The gate
    of three months, which 徐昂 works out").
  - **The board of a day** wants a prompt of its own, the scan and the 年命.
- **六壬.** A general related to the day by its own phase, the 家's that
  《六壬大全》卷二 gives it, read on 2026-10-30: the same juan's 總論 takes the
  生剋 from the branch a general rides, which the lens computes, and no text
  read relates by the general's own. A text doing so names a value beside it.
- **七政四餘.** The 身 as the Moon or as the degree facing the 命; the 大限 under
  `gong: ci` with `qixian: ri`, which no text counts across the 次; the 大限 past 夫妻, where 《張果星宗》 gives 奴僕, 男女 and 田宅
  four and a half years each in words and in its calendar, and five and four
  for the first two in its table of ages, and 《御定五星精義》 five, four and
  four; the 大限 opened at sixteen for everybody, the 命宮 holding its fifteen
  years whole, as 《星學大成》卷七 states for the 洞微百六限; the 小限, 月限 and
  童限; the 飛限, whose list and diagram in 《星學大成》卷七 part over which
  palace of the triad comes first; the 竹羅三限 of the same 卷; the 距星 of 觜 and 參. Which node 羅睺 is:
  《星學大成》 names 天首 and 天尾 and does not say.
- **太乙.** Two of the three tests of 陰陽和不和: 太乙's palace against a
  count, where no count is named, and 王希明's lists, which three prints give
  three ways. The eye's test is computed. The 太歲 as a body of 格, on the
  《統宗》's 589 board. A fortune or a sentence for 杜, which is computed
  since 2026-10-15 on the word of the 立成 of 卷三十一 and carries neither.
  Whether the 計大將 of the 定算 is read off the tens, as 卷四's one case
  reads 三十二, or off the units, as 133 of the 144 boards draw it: the
  engine follows the boards. 陰局 after 夏至 as the hour's alone or the
  day's as well: the 《統宗》 prints both.
- **紫微斗數.** The stars 卷二 does not place, 解神 off the month among them;
  王亭之's table at 戊, 庚 and 壬, named and unread.
- **曆注.** 截路空亡 on a 戊 or 癸 day: the 歷例 the 協紀 quotes gives every
  壬 and 癸 hour, 子 丑 戌 亥, which the engine marks; 寶鏡圖 gives 子 and 丑 on
  all twelve such leaves, read 2026-10-26. A parameter on the user's word;
  《星曆考原》卷五, reported to read 子 and 丑 too, would be a second holder and
  is not held.
  The 喜神 hour as every hour of 丙 or 丁, the 神煞起例's rule.
  `docs/sources.md`, under each name.
- **Not yet attributed.** The default of `earth`; who turns the year at
  正月初一 and the day at the 子 hour (盧央 describes it and holds nothing); the 大運 to the minute; the years
  lived by turns; a second value of `shensha`; the noble of 庚 seated with
  辛's.

**Asked and not found, so not asked of the same works again**: a 日計 or
時計 board with a date on it, of 《太乙金鏡式經》卷六 and 卷九 and of the
《統宗》卷四, 卷十八, 卷三十六 and the 144 boards of 卷三十二–三十五, whose only
part left unread, the 命法 of 卷三十七–四十, takes a birth; the lists of 上和 ·
次和 · 下和 and the count read against 太乙's palace, of 金鏡 卷二, 《統宗》卷六
and 卷三十一 and 盧央 pp. 477–479, which want a 金鏡 not the 四庫's or a work
quoting 王希明's lists; a 起例 variant, of 《御定奇門大全》卷一–六十四, which
found `spiritSeat: yinshi`; the holders of
the day and year boundaries, of 《三命通會》卷二 and 《命理新論》, of
《淵海子平》卷一's 起例, and the day's of 洪丕謨's 第三章; the five phases
of the 十二天將 and a general turned at the 節, of 《御定六壬直指》卷上 and
《六壬經緯》卷一–三; a rule for which node 羅睺 is and an epoch for the 積日, of
《星學大成》. The extracts returned nothing for a leap month split at its
middle or for 羅睺 as the ascending node, which is a date and not a negative.

## docs/open-errands.md

## Errands

Small doubts the readings left, cells and characters to look at again, the
review of 2026-10-23, the lens's leads, and strings for the user to read. None
blocks anything. Part of [`docs/open.md`](open.md), held to the code with it.

### Left open by the readings

Each reading's errands, newest first; older ones are in the roadmaps under
`docs/history/`. What the year and month boards left is `TODO.md`, item 1.

- **Phase 103**, the shelf's last two lines. Where a 日家 count running at a
  solstice ends, finished at its 癸亥 or dropped on the solstice day as
  `dayDun: solstice` drops it: the 金函玉鏡's 卷二十 p. 413 states the anchor
  and not the boundary, and no other held text has been named for it. 潘鼐's
  report that the Ming 《三垣列舍入宿去極集》 opens on the 授時曆經's
  黃道十二次宿度, in a manuscript not held.

- **Phases 98–100**: 定限度法's 「以量天尺九難」 in the 集成's 《張果星宗》, as
  printed; and the thirteen at which 《星學大成》卷三 起大限's case opens, where the
  rule gives fourteen.

### Small, inside works already read

In the 符應經, 玉女守門 as two tables in two copies; in the 集成's 度數所在過宮圖, 井's 分 and 畢's 秒, at the limit of
the scan. In the 《統宗》: one damaged constant of 卷二 for the moon; the board
under 釋擊, p. 68, which is another 局's; and whether that work and the
《太乙統宗寶鑑》 the engine names its witness for are one recension —
`taiyitongzong` in `packages/core/src/witnesses.ts`, and the catalogs with
it, carry the second title and the file on the shelf the first.

### The review of 2026-10-23

Each wants a plate or the user's word; rechecked against the code and the
register 2026-10-31, 2026-11-05 and 2026-11-06.

- 六壬: 無親, which the 精解 names, closed as unnamed; no row for the
  direction of the generals, the 遁干, or 無依, 自任, 自信, 虎視, 冬蛇掩目.
- 曆注: 十二神 at rung 4 on a
  7 300-day check; the 神煞 row still says seven; 宜忌 refused with no
  entry in `docs/refusals.md`.
- 八字: yin-stem 長生 is a school (任鐵樵) the prompt does not sign;
  `dongzhi` turns the 大運 for six weeks with no witness; no row for
  `dayBoundary: midnight`.
- 奇門: no row for `spirits: fixed`, `spirits: baihu`,
  `centreTravel: travel`; the 入墓 row (rung 4 since 2026-11-05) carrying
  two axes that each part; the 日家 refusal row, and the 飛盤 one in
  `docs/sources.md`'s table, which `plate: fei`, `gateSeats` and `spiritRing`
  now compute; the 十干克應 row (a second witness asked for, 70 for
  67).
- 七政: the 三辰通載 described two ways; `minggong: yuejiang`'s 三命通會 lays on the month's
  palace and would part from the Sun's under `gong: ci`.
- 太乙: no row for 陽宮/陰宮; 《齊書》 likely 《南齊書》; kintaiyi (MIT)
  exists against `docs/agent-prompt.md`'s «nothing open computes this
  board».
- 紫微: no row for `yearBoundary: lichun`; the five phases row's rung;
  「辨生剋制化以定窮通」 is 斗數準繩's and not the 太微賦's; 第五冊 of the
  絕學 holds three works; the `sihua` refusal row unmarked.

### The lens elsewhere

Every board but 八字 has one; 八字 last and only if the user wants it, its
relations (合, 沖, the ten gods) being a different lens. Leads, none decided:
論星辰生尅制化 (全書 卷之三, PDF 162–163) gives a 紫微 palace's ground its
branch's phase, rung 4, its last clause odd on the plate (「土入金鄉」, the
transcription 木鄉); a pair on 太乙's palaces, in 太乙's numbering; 六壬's
六沖 and 六合, a general by its own phase (`docs/open-recorded.md`), the
日家's nine stars and the 紫微 四化 flights, each once it has its row (寶鏡圖,
the one work here printing an element by a day star, prints its gate's:
`docs/sources.md` § "《御定奇門大全》卷六十–六十四").

### Catalog strings owed a look by the user

Read by nobody but their writer, both catalogs, none blocking; older ones and
the glosses are in `docs/history/roadmap-2026-11-08-phase105.md` and the
roadmaps before it. Phase 107 (2026-12-24): `form.qimen.dayRest`,
`form.qimen.monthTurn` and `form.qimen.monthYuan.yiqisi` with their values and
notes, `form.qimen.dayDun.note`, `label.shensha.linri`. Phase 104 (2026-11-08): `form.qimen.system.yuejia`,
`form.qimen.system.bar.yuejia`, the month's sentence in
`form.qimen.system.note`, `form.qimen.monthYuan` and its values and note,
`notes.parameter.monthYuan`, `cli.heading.qimenMonth`, `cli.field.monthPillar`,
`cli.field.monthPeriod`, `cli.value.monthPeriod`. Phase 102:
`form.qizheng.qixian.note` and `prompt.qizheng.limits`, rewritten.

## CLAUDE.md

## shipan 式盤

`shipan` is the identifier, 式盤 is the name, shìpán is the reading — the same
three-part shape every named thing in the engine has. A **pure engine**
(`packages/core`) and **adapters** that expose it on different surfaces.

**This file is the rules, one line each.** Where a rule has an argument behind
it, the argument is in `docs/` and the line points there. Read the pointer
before changing anything the rule covers — the reasoning is what stops a
correct-looking fix from being wrong.

| | |
|---|---|
| `CLAUDE.md` | the rules that bind any change. Here |
| [`docs/`](docs/README.md) | **the project as it is now**: architecture, parameters, sources, refusals, readings, i18n, what is claimed |
| [`docs/history/`](docs/history/README.md) | **how it got here.** Never normative. Never rewritten to match the present |
| [`TODO.md`](TODO.md) | what to do next, and how to resume; every open question is [`docs/open.md`](docs/open.md) |
| [`README.md`](README.md) | what this is, for somebody arriving |
| [`design/logo/`](design/logo/README.md) | the name, why it was cut, and the marks that carry it |

### Map

| | |
|---|---|
| `packages/i18n` | message catalogs and locale negotiation. A leaf: depends on nothing |
| `packages/geo` | location lookup over a local GeoNames dataset (SQLite) |
| `packages/core` | the engine and the `shipan` CLI: solar terms, lunar calendar, sexagenary cycles, 八字, 奇門, 六壬, 紫微斗數, 太乙, 曆注, scanning an interval |
| `packages/plate` | the drawings: SVG, and PNG at a separate entry point |
| `packages/mcp` | MCP server, stdio transport |
| `apps/web` | SvelteKit: the interface at `/en` and `/it`, and the REST API under `/api` |

npm workspaces monorepo, Node ≥ 22, ESM, TypeScript. Details, and the three
package boundaries that are load-bearing, in [`docs/architecture.md`](docs/architecture.md).

### Commands

```sh
npm test                                # every workspace (vitest)
npm run test:watch -w @shipan/geo
npm run typecheck
npm run build
npm run cli -w @shipan/core -- qimen   # or `shipan qimen` once built
npm run dev -w @shipan/web             # http://localhost:5173
npm start -w @shipan/web               # http://localhost:3000, after build
```

`npm run geo:import -w @shipan/geo` downloads **~215 MB**: run it once,
when location search does not work. Not something to run out of habit.
`npm run geo:fixture -w @shipan/geo` writes a four-place stand-in
instead — enough for every test suite, refused if a database already exists.
`npm run ephe:download -w @shipan/core` (~2 MB) is optional — without it
the engine falls back to Moshier, which needs no files.

### The rules

#### The engine

- **English is the language of the source, and a catalog argues a wording in
  the language of that wording.** Code, comments, identifiers, error codes,
  documentation and commit messages are English; a vernacular exists in the
  catalogs and nowhere else. The one exception is a comment defending the word
  it sits above — an argument about an Italian word conducted in English
  quotes its own subject at every mention. Anything else a catalog comment
  says is English. → [`docs/i18n.md`](docs/i18n.md)
- **The engine does not localise, and rendering is not localising.** A
  calculation in `core` returns identifiers, hanzi, pinyin and numbers; the
  printers beside it — `labels.ts`, `format.ts`, `prompt.ts` — are handed a
  `Translator` and never choose one. A function in `core` that picks a
  language is the design error; the CLI may, being a surface that happens to
  live there. → [`docs/i18n.md`](docs/i18n.md)
- **Hanzi are not a locale, and a name carries its reading.** 休門 is the name
  of the gate, not its Chinese rendering, and it is xiūmén to every reader.
  Both travel in the engine's output at all times bar one — a `prompt.`
  message, whose reader is a model; the catalog supplies only the gloss.
  Identifiers are toneless pinyin, tone-numbered only where they would collide
  (`jing1men`, `jing3men`). → [`docs/i18n.md`](docs/i18n.md)
- **The engine answers no question, which is not the same as saying nothing.**
  It carries an attribute the sources hand down concordantly when it belongs
  to the configuration rather than to somebody's situation — which is why
  `Pattern` has a `valence`. It stops at the 用神, ranking, ordering hours,
  dating an outcome, advising. Such an attribute travels as an identifier and
  a glyph, **never as prose**. → [`docs/refusals.md`](docs/refusals.md)
- **A transmitted quantity says who carries it, never what the art's rule
  is.** These arts are branched as far back as their texts reach: two sources
  agreeing is a check on a transcription and not a threshold, a line with one
  witness is the ordinary case, two works parting are two readings, and «the
  answer» is only what was measured or derived. → [`docs/sources.md`](docs/sources.md)
- **No school is implicit, and a chart carries the options that produced it.**
  Every divergence *between practitioners* is an explicit parameter with a
  declared default, present in the input type from the start; an unimplemented
  value is refused, never substituted. **A disagreement between witnesses to
  one text is not one of those** — which reading the engine follows is settled
  once in the register, and no value is ever named for a recension. **A school
  can be followed; an edition can only be preferred.** No function in `core`
  reads a global default. → [`docs/parameters.md`](docs/parameters.md)
- **A school is axes and never a bundle, and a declared default is not a hidden
  school.** Where a parameter has more than one implemented value, what is in
  force is stated wherever the board is — moved or not. A default is a
  convention and claims no priority for its line. A preset may fill a form's
  fields and never travel. → [`docs/parameters.md`](docs/parameters.md)
- **How many schools there are is a state and not a design**, as with the
  vernaculars. What a school value must show is **attribution and
  transcription**, not two agreeing witnesses, and attribution is not a rung.
  A line's manual is its witness at any age; a summary without the procedure,
  an extract and a program that runs are not. A value is named for its rule.
  → [`docs/parameters.md`](docs/parameters.md), [`docs/notes.md`](docs/notes.md)
- **A board's parameter travels under the board's name** — `qimen.method`,
  `ziwei.yearBoundary` — and only a layer's is bare. A name is unique inside a
  type and not on a wire. → [`docs/parameters.md`](docs/parameters.md)
- **A school's doctrine travels quoted or not at all**: the source's own words,
  a clause, glossed, attached to something computed.
  → [`docs/refusals.md`](docs/refusals.md)
- **An art natively about a life gets a board of its own, never dunjia's**, and
  **a birth enters a chart, never the other way about.** Both are the same
  refusal: the natal-Qimen graft. Each board arrives with its own input type,
  output and sources. → [`docs/refusals.md`](docs/refusals.md)
- **The five elements arrive counted, and the count is not a verdict.** Zeroes
  included: an absence weighs as much as an abundance. Strong or weak, and
  what compensates, are method steps that travel signed in a prompt.
- **Errors carry a `code` and `params`, never a sentence.** `message` is an
  English rendering for logs; a surface translates `messageKey` with `params`.
  See `GeoError`. → [`docs/i18n.md`](docs/i18n.md)
- **The lunar calendar is reckoned on 120°E, never on the chart's zone.** It is
  a published artefact: the same instant carries the same lunar date in Rome
  and in Beijing, and Chinese wartime clocks do not move it. The *civil* day,
  which the day pillar reads, does follow the chart's zone.
- **Verify against an independent implementation, not against memory.** Every
  pillar in the tests was checked against `lunar-javascript` over two
  centuries. Recalled almanac values were wrong more often than not. →
  [`docs/sources.md`](docs/sources.md)
- **An extract locates a passage and never quotes one, and a search returning
  nothing is not a negative.** Text recovered from a photograph is a finding
  aid: it fails hardest on the characters a rule is made of, and it can lose a
  clause whole, so a negative is established on the plate or not at all. What a
  file *is* — how many juan, what the pixels are — is settled before anything
  is planned around it. → [`docs/scans.md`](docs/scans.md)
- **A quantity added without an entry in `docs/sources.md` is a quantity
  nobody can weigh, and a row in `docs/sources.tsv` is the other half of the
  entry.** The prose argues it; the row says which rung it stands on, so that
  a surface can weigh it against its neighbours without reading the argument.
  That register is not optional bookkeeping. → [`docs/notes.md`](docs/notes.md)
- **A source arriving later is an ordinary change, and it moves four things at
  once**: the argument, the row and its rung — which may fall as well as rise
  — the `implemented` flag where it unlocks a refused value, and the date a
  written entry shows. Confirming counts as much as contradicting, and nothing
  is quietly rewritten. → [`docs/sources.md`](docs/sources.md)
- **A negative is a negative about the shelf that was asked, so a file arriving
  reopens more than its own entry.** What the register closed for want of a text
  was closed against the files held that day: an arrival is put to the questions
  already standing, and the negatives already closed are put back to the
  arrival. Bounded to those two, never a re-reading of everything. →
  [`docs/sources.md`](docs/sources.md)
- **A second copy of one text settles the text and never the doctrine.** A
  collation retires one risk — the copy is corrupt, the character misread — and
  no other: it moves three things instead of four, never the rung. What an
  edited edition must show to count as that witness, and when a lone reading of
  one may be followed, is settled once. → [`docs/sources.md`](docs/sources.md)
- **A transcribed corpus is a finding aid, and a rung moves only when the
  register moves.** Passages filed by the question they answer say where to
  look and how firmly each was established; a divergence they record is not yet
  a parameter, and a witness located is not a witness weighed. Nothing in
  `docs/` leans on a shelf a reader may not hold. →
  [`docs/notes.md`](docs/notes.md)
- **What changes when a board lands is not written, it is derived.** Wanting to
  hand-write a paragraph about a new board is the signal that a descriptor is
  missing a field, and the fix is upstream of the page. Where a paragraph is
  unavoidable it carries, shown, the date it was last checked against the
  engine. → [`docs/notes.md`](docs/notes.md)

#### The surfaces

- **The interface is read by someone who does not read Chinese, in a
  vernacular of their own**, and must be usable without a glossary. Hanzi
  accompany the output, always beside a gloss and always beside the reading;
  everything the reader *operates* or *decides from* leads in their language.
  A `title` attribute does not rescue a control whose face is a glyph, or an
  option that reads `zishi`. **The harm is a name printed as a shape, and a
  face that names nothing is not one** — an arrow, a printer, a circle carry
  their word as an accessible name and no more. → [`docs/i18n.md`](docs/i18n.md)
- **Copy a reader reads is read once**, and the compressed register this file
  is written in is not that. A headless list, a dropped verb, an unnamed
  «l'altro» or a point delivered as a closing reversal all make the reader
  start the sentence again. The diagnosis and the fix for each are in the
  `reader-copy` skill; it governs the catalogs, `lib/meta.ts` and `README.md`,
  and nothing in `docs/`.
- **A vernacular is written in its own conventions, not translated through
  another's.** The em dash is English punctuation: Italian makes the same turn
  with a comma, a colon, a semicolon or parentheses, so `—` belongs in `en.ts`
  and not in `it.ts`, and neither does `–`. It is a rule about the register a sentence is written in
  and is not the rule that keeps a dash away from a glyph, which binds both.
  → [`docs/i18n.md`](docs/i18n.md)
- **A limit is a property of the instrument, and copy names it as one.** What
  the engine stops short of is stated plainly — it is half of what this project
  claims — but the subject of the sentence is what the engine has, does or
  hands over, and a negation follows as evidence rather than leading. «What is
  missing», «what is not computed», «what you failed to enter»: each is read as
  an apology for a fault the reader had not suspected, which is a
  metacommunicative effect and survives every hedge. **It is a rule about a
  sentence a person reads**, so a `prompt.` message keeps its prohibitions —
  its reader is a model, being given directives — and what carries over there
  is only that the reading a model writes must not recite them. The two
  exceptions on a page are the privacy inventory and a legal notice. The
  diagnosis and the fix are in the `reader-copy` skill, and this binds what
  that skill binds.
- **A reading arises in the person looking, and the surface never chooses
  where they look.** A board opens whole and alike; emphasis follows an act of
  the reader's — a pointer, a press, a lens — and recedes the rest rather than
  weighting one thing; a relation shown is one `core` computed, named and never
  glossed into a consequence; where somebody looked travels nowhere. A starting
  point suggested is a 用神 chosen by layout. →
  [`docs/refusals.md`](docs/refusals.md)
- **How many vernaculars there are is a state and not a design.** English and
  Italian today, Spanish when the engine has stopped moving; nothing may be
  written as though the set were closed at two, and what a third would cost is
  the measure of anything added to the catalogs. →
  [`docs/i18n.md`](docs/i18n.md)
- **A place is an identifier, or coordinates, or an identifier refined by
  coordinates — and never a name.** Half a pair is refused rather than
  half-read, and the answer says both halves. In the forms, what travels is
  what *departs* from the chosen place (`refines` in `lib/moment.ts`). One
  rule on every surface: `readPlace`, `resolvePlace`, `LocationSearch.svelte`.
  → [`docs/refusals.md`](docs/refusals.md)
- **The longitude moves a board; the latitude enters no calculation.** It is
  carried and printed. 七政四餘's `minggong: ascendant` — the 命宮 taken at the
  degree actually rising — is the one method that would read it, and
  `qizheng.ts` declares and refuses that value. Say so in the documentation and
  **not in the form**.
- **Errors cross HTTP as `code` + `messageKey` + `params`.** The surface
  translates; nobody parses prose. See `lib/server/errors.ts`.
- **A chart is cacheable `private`, never `public`.** Its URL holds somebody's
  date, time and place of birth. The solar terms are `public`, and so is a
  太乙 歲計 board and its prompt — they are about the sky and a year, and hold
  nobody's data. → [`docs/readings.md`](docs/readings.md)
- **The site installs, and an installed copy keeps the site and nothing that
  was asked of it.** No board can be laid without a network — the engine is on
  the server and the offline page says so, in the reader's language. The
  service worker never touches `/api` and never writes a page back: both are
  somebody's date, time and place of birth. The rule is
  `lib/cacheable.ts`, where a test reads it, and there is no notification of
  any kind. → [`docs/architecture.md`](docs/architecture.md)
- **An address that carries somebody's board is refused an index, and the
  refusal has to be readable to be obeyed.** A section address is the page and
  carries the canonical, the alternates and a card; the same address with a
  question on it carries `noindex` and nothing else, since a canonical over a
  `noindex` is a contradiction resolved by guessing. `robots.txt` therefore
  forbids `/api` and *not* the chart addresses: a crawler told not to fetch one
  never reads the refusal. The rule is `lib/cacheable.ts`'s twin,
  `lib/indexable.ts`, and a test reads it. → [`docs/architecture.md`](docs/architecture.md)
- **A page says what it is, and `lib/meta.ts` is the one place it is said.**
  The title, the description and the two paragraphs a section opens with — in
  two columns, above the form, where the heading is spoken and not seen. It is
  the written half and stays short for the reason that half always does: every
  line doubles with every vernacular. Held to the addresses in both directions
  by a test. → [`docs/architecture.md`](docs/architecture.md)
- **A section page has two measures: the board's and the page's.** The drawing
  is centred at `--board`, and its caption with it; everything read off it —
  the tables, the notes, the line naming the schools — runs wall to wall at the
  page's own, which is `.reading` in `app.css` and carries the dressing of
  those tables with it. A reading that invents a measure of its own is a fourth
  left margin nobody can line anything up against. Slack in a table goes to one
  column and is never shared out among them. →
  [`docs/architecture.md`](docs/architecture.md)
- **A board is bounded by the window's height, so the width beside it is the
  reader's.** A section lays its board on a bench: the whole board in the
  window under the bar (on 奇門, under the Four Pillars' plate set over it),
  and beside it, in a column at `--side`, what is used
  on it — a lens and its controls. The column scrolls with the board and goes
  under it on a narrow screen, never over it; nothing pressed there may move
  the board or anything under it, and what chooses the board — the date and
  its steps — stays in the bar above. A drawing whose key would make it taller
  than a window is drawn `bare` and its key set in type under the board,
  outside the column, read off the drawing's own numbering; the key recedes
  with the board when a lens is laid. → [`docs/architecture.md`](docs/architecture.md)
- **A chart prints, and paper is the fourth appearance** — not light, which is
  a paper-*coloured* screen. Each component says whether it belongs on a
  sheet, and the drawn board is the exception CSS cannot reach. →
  [`docs/architecture.md`](docs/architecture.md)
- **Licence AGPL-3.0-or-later**, imposed by Swiss Ephemeris. Every new
  dependency must be compatible with it.
- **A licence that obliges an offer obliges an address, and the footer carries
  it.** §13 owes a reader the source of the copy they are talking to, so the
  line naming AGPL-3.0 links to it; the address is written once, in
  `lib/source.ts`, read from `PUBLIC_SOURCE_URL` so a fork points at itself,
  and set after the anchor on paper, where an anchor offers nothing. →
  [`docs/architecture.md`](docs/architecture.md)
- **The repository is one version, and the tag repeats it rather than defining
  it.** The number lives in the `version` field of every manifest, is read from
  there by `lib/version.ts` and `packages/mcp/src/version.ts`, and a release is
  that number with a `v` in front — tagged, and triggering no build. Whether a
  copy is an alpha is `PRERELEASE`, derived from the leading zero and declared
  nowhere; the footer carries the byline and the version on one line —
  `lineadicomando · shipan 0.1.0 (alpha)` — and the version half links to
  `#release` on the notes, which is where what an alpha may change is said. →
  [`docs/architecture.md`](docs/architecture.md)
- **Which term moves is decided by what an existing answer stopped being, never
  by how much work a session was.** An address that answers differently moves
  the second, something shipping that no address answered for moves the third,
  and a session that ships nothing moves neither; the first is the end of the
  alpha and not a size. The three questions are in `docs/architecture.md`, the
  fascicle of six canonical boards in `packages/core/test/canonical/` answers
  the first of them, and the bump rides in the commit that earned it. →
  [`docs/architecture.md`](docs/architecture.md)
- **A link that leaves opens beside the page and carries no referrer.**
  `lib/external.ts` is the whole rule, spread onto the anchor: the page a
  reader is on is a board they are reading, and the address of it is
  frequently somebody's birth. A test derives the links rather than listing
  them. → [`docs/architecture.md`](docs/architecture.md)

#### Handing a board over

Every line here has its argument in [`docs/readings.md`](docs/readings.md);
read it before changing a prompt.

- **A board handed to a model travels computed, and never as a date.** A model
  given a date and a place casts the chart from memory and gets it wrong, and
  a wrong chart read well is unfalsifiable.
- **One board goes into a prompt, never two of one instant.** Where two boards
  agree it is frequently one fact printed twice, and a model reads that as
  corroboration. The instrument is chosen before the press and at no point
  after it.
- **And one school, which is the sharper form of the same rule.** Two schools of
  one art share nearly everything they are made of, so their agreement is the
  part neither disputed. A board is read as the school's that cast it, and the
  transcript says which — derived from the declaration, never written per
  board. Comparing two is done by laying each.
- **The question never reaches the server.** A prompt endpoint is told
  `asked=true` and nothing more; the browser appends the text. A matter
  (`about=true`, 太乙's alone) travels the same way.
- **A consultation is where a board is handed over, and it is the only surface
  that builds a prompt.** `/[lang]` is that section — the one place here where
  the answer is not in the address. Three kinds of instrument, and the kind
  decides what the reader is asked for: 卜 a question, 命 a birth, 天 a year
  and a matter. `needs` in `instruments.ts` settles it.
- **A section is addressed by the art it lays out, and so is its endpoint.**
  `/api/qimen` answers a `qimen`. The consultation is the exception, having no
  art of its own; `/[lang]/consult` is its *name*, not a second address.
- **What is handed over says where the board is, and that address is the
  section of its own art — with what the board is a function of written into
  it.** «The board is at {url}» is a claim: a section lays the board again from
  the query string, the consultation lays nothing until somebody presses, and
  an address that leaves the instant unsaid means whenever it is followed.
  `pageAddress` builds it on the server, `pageLink` in the browser where a
  section offers its own, and neither reads the address bar. What leaves it is
  **a birth put inside somebody else's board** — never a parameter the board is
  a function of, and `gender` is both depending on the art
  (`genderBelongsToBoard`, read by the nav in the same words). →
  [`docs/readings.md`](docs/readings.md)
- **A 命 prompt asks for a reading of the person, and every choice travels
  signed.** The themes are commissioned in it, titled for a theme and never a
  factor; a school's method arrives named as that school's; the 用神 stays
  uncomputed and is chosen aloud.
- **Nobody is on a 太乙 board.** Its subject is a year — no question, no
  person, and `--ask` refused with a message of its own. Its nine palaces are
  numbered **one seat off the 洛書**, and every surface printing it says so.
- **How sure the numbers are stays in `docs/agent-prompt.md`**, not in a
  pasted prompt — unless it is a bound on a quantity that prompt is already
  telling a model how to read.

### Style

Commit messages in English, third person present, saying what the code does
rather than what was done. No conventional prefixes. Examples:
«Finds the twenty-four solar terms», «Exposes the chart over HTTP»,
«Determines the dun and the ju number».

**On `main`, one commit a session is enough, however many surfaces it
crossed** — unless the session says otherwise. What a session produces there
is a change to an interface that already works, and splitting it three ways
buys a history nobody reads at the cost of commits that do not stand up alone.
The subject says what the change does; what used to be three subjects becomes
the body, one paragraph a movement.

**On any other branch, one commit a step** — unless the session says
otherwise. A branch is where work is staged, and a step there is a thing that
was decided, done and checked before the next one began: keeping them apart is
what lets one be read, questioned or dropped without the others. The same
subject rule holds, so each still stands alone. What becomes of the series
when the branch lands is the branch's business and not the step's.

Domain identifiers are toneless pinyin where the domain is Chinese (`ganzhi`,
`jieqi`, `zhifu`, `xiumen`); everything else is English.

### Writing documentation

- **One fact, one home.** A rule stated in three places drifts in two of them.
  `docs/` owns the subject; this file carries the imperative and a pointer.
- **`docs/` is the present, `docs/history/` is the past.** A phase file is
  never edited to match what the code does now — a later phase says it revises
  an earlier one, and `docs/` changes. Nothing in `history/` is normative.
- **Do not write counts by hand.** `apps/web/test/docs.test.ts` asserts the
  ones that exist against the code, because the last hand-written count drifted.
- **Say what holds, not what changed.** «It used to be X and now is Y» belongs
  in a phase file, not in `README.md` or in `docs/`.
- **Where a rule points at the code, it names the code.** `minggong: ascendant`
  and not «the 命宮 by the rising degree»: a paraphrase is unambiguous until a
  parameter arrives whose name it fits better, and then it points at the wrong
  one. The paraphrase stands beside the name, never instead of it.

### Adding a feature

A feature crosses several surfaces and has a procedure of its own — see the
`new-feature` skill.

### Consulting, and judging as a practitioner

Reading a board for somebody, teaching an art to a learner, or deciding what
a source means for the engine with the knowledge of the arts themselves, has a
skill of its own: `shushu`.
It carries the arts and points here for the rules.

### Reviewing what is already there

Auditing is not changing, and the rules above are read while writing. Checking
one aspect of the project cold — or all of it — has a procedure of its own, in
five levels ordered by what each invalidates below it: see the `review` skill.
