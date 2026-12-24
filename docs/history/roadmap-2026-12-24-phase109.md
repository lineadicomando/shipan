# Roadmap snapshot, 2026-12-24, end of phase 109

`TODO.md`, `docs/open.md`, `docs/open-recorded.md` and `docs/open-errands.md` whole as they stood at 0.56.1, before `TODO.md` was cut a fifteenth time. Never normative.

---

## TODO.md

## What is not built yet

What a session needs to resume, and nothing more. The open questions are
[`docs/open.md`](docs/open.md), with
[`docs/open-recorded.md`](docs/open-recorded.md) and
[`docs/open-errands.md`](docs/open-errands.md). Each cut of these four is
archived whole in `docs/history/`, the last in
`docs/history/roadmap-2026-12-24-phase108.md`.

### Resuming cold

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

### Where it stands, 2026-12-24

**0.56.1** (phase 109) is the working version: the register's missing rows and
wrong attributions, and no board moved. https://shipan.it reads 0.56.0, and the
last tag is `v0.56.0`. No reading is owed a write-up.

### What to do next, in the user's order

1. **Release 0.56.1**: tag, push and deploy, on the user's word.
2. **What is left of the review of 2026-10-23**: `docs/open-errands.md`. The
   weightiest line is running kintaiyi against the 太乙 board.
3. **The shelf** names no section today: `docs/open.md` § "The shelf", then
   `docs/open-errands.md` § "Left open by the readings".
4. **Two leads**, neither file held: `docs/open.md` § "The shelf".
5. **The lens elsewhere**: `docs/open-errands.md`; 八字 last, and only if the
   user wants it.

Before proposing a value, a default or a refusal, read `docs/open.md` § "Held
on the user's word".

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

---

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

**Waiting, and not to be proposed again until the user moves them**:
- **六壬's lessons and transmissions in the bare drawing** (2026-10-25): kept,
  being 7 of the 19 seats `liurenLens` presses.
- **太乙's 月計 · 日計 · 時計: wait, all three** (2026-10-11).
- **囚 and 格 on the dated boards of 卷七: rung 5** (2026-10-14).
- **The test of a count by its digits: not built** (2026-10-15).
- **截路空亡 on a 戊 or 癸 day: wait** (2026-10-26).
- **奇門's day board with a plate of stems: wait for a text** (2026-12-24)
  saying which 符頭 opens a 局 when one stands before the term and one after.
  The four worked days are each the head of an 上元 and settle no rule.
- **奇門's 休門 three months to a palace: wait for a text** (2026-12-24) saying
  whether the round restarts at each 甲子 month. Both boards are lines of
  `docs/open-recorded.md`.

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
- **A variant of a copy names no value, with one exception**:
  `spiritPhase: taiyinshui`, asked for with that said (2026-12-24). It is no
  precedent.
- The 八字 section's plate stands whole over the 奇門 board, at the width of
  its frame, and the column beside the board is held until the frame reaches
  it (2026-11-10): `docs/architecture.md` § "The bench".

### The shelf

A line here is a named section of a held file, never a sweep of a book. **None
stands today.** `docs/sources.md` says what is read, `docs/provenance.tsv` what
is held, `texts/README.md` what each file is.

**Wanted and not held**:
- the 《元史·曆志》, and 《太乙淘金歌》;
- the Ming manuscript 《三垣列舍入宿去極集》 in the 《天文匯鈔》, 北京圖書館, which
  潘鼐 reports opens on the 授時曆經's 黃道十二次宿度: a third copy of the table
  `gong: ci` stands on, which would settle cells and move no rung;
- 沈義方's 《星平大成》, a lead for the day turned at midnight;
- a second dated chart with 炁 on it.

On guoxueziyuan.com, judged worth having and not bought: 《宮藏奇門大全》,
《遁甲奇門秘傳要旨》, 《明抄奇門陰遁書》 and 《李衛公奇門心法》, the last with a Tang
attribution. None of that platform's files states a provenance.

**Leads that touch a standing question**, from the `shushu` skill, whose art
files each end on «Leads against the register», none read on a plate:
截路空亡 at two hours in 《星曆考原》卷五, beside 寶鏡圖's (not held); and the
楊公忌, which the 協紀 says is not the 值日 count (`almanac.md`, in the 華齡
協紀's 下 volume).

### Surfaces and code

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

---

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
    1205–1217, lay with four days worked, each from the
    head of an 上元. 《奇門法竅》's 論日奇法 is another,
    flown, 「或超或接，或拆或補」, with two days worked, and puts its gates in a
    《選擇金鏡》 not held. A family of its own; waits, on the user's
    word of 2026-12-24, for a text saying which 符頭 opens a 局, or where the
    統宗's leap goes (`docs/sources.md` § "The 統宗's sixty-day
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
    the 日家's order by 徐昂's 按. Waits, on the user's word of 2026-12-24, for a
    text saying whether the round restarts at each 甲子 month (`docs/sources.md` § "The gate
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
  four; the 小限, 月限 and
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


---

## docs/open-errands.md

## Errands

Small doubts the readings left, cells and characters to look at again, the
review of 2026-10-23, the lens's leads, and strings for the user to read. None
blocks anything. Part of [`docs/open.md`](open.md), held to the code with it.

### Left open by the readings

Each reading's errands, newest first; older ones are in the roadmaps under
`docs/history/`.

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
register 2026-10-31, 2026-11-05 and 2026-11-06, and cut to what is left on
2026-12-24 (`docs/history/109-the-review-taken-up.md`).

- 六壬: no row for the direction of the generals or the 遁干.
- 八字: yin-stem 長生 is a school (任鐵樵) the prompt does not sign;
  `dongzhi` turns the 大運 for six weeks with no witness.
- 奇門: the 入墓 row (rung 4 since 2026-11-05) carrying two axes that each
  part.
- 七政: `minggong: yuejiang`'s 三命通會 lays on the month's palace and would
  part from the Sun's under `gong: ci`.
- 太乙: kintaiyi (MIT), the one open program that computes the board, has not
  been run against the engine. It carries four bases, and a run on the 金鏡's
  would be the board's first independent check.
- 紫微: the five phases row's rung; 第五冊 of the 絕學 holds three works.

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

Read by nobody but their writer, in both catalogs, none blocking, each with its
values and note:

- 0.56.0: `form.qimen.xishenHour`, `form.qizheng.qixian.ming`,
  `form.qimen.spiritPhase.taiyinshui`;
- 0.55.0: `form.qimen.dayRest`, `form.qimen.monthTurn`,
  `form.qimen.monthYuan.yiqisi`, `form.qimen.dayDun.note`,
  `label.shensha.linri`.

Earlier ones are in the roadmaps under `docs/history/`, those of phases 102 and
104 in `docs/history/roadmap-2026-12-24-phase107.md`.
