# Where the numbers come from

Every quantity this engine reports was checked against something outside
itself, and not everything was checked against something equally good. This
document says which is which, names the sources, and records what the checks
found — including where they found disagreement.

It exists because the alternative is a codebase whose confidence is uniform
and whose accuracy is not. A solar term and a named configuration are not the
same kind of fact, and a reader who cannot tell them apart has been misled by
the presentation rather than by the data.

## The three tiers

| | What it means | Where it applies |
|---|---|---|
| **1 · Published fact** | An authority publishes the answer and anyone can check it | solar terms, lunar calendar, four pillars |
| **2 · Runnable reference** | No authority, but another implementation computes it and can be run against this one | the Qi Men layout, the zhirun ju, the 六壬 transmissions, the almanac's officer |
| **3 · Transmitted text** | Chinese-language sources only; agreement is between readings, not against a measurement | the configurations, the seasonal states, 十干克應 |

**Tier 2 is not tier 1 in disguise.** An almanac encodes published astronomy;
a Qi Men implementation encodes one author's reading of a contested tradition.
Agreement with it means *consistent with a common implementation*, never
*verified*.

---

## Tier 1 — the calendrical layer

**Swiss Ephemeris** (the `sweph` binding) — the one entry in this file that is
not a check but the computation itself: every astronomical instant is asked of
it, and the comparisons below are what weighed its answers. A solar term is
the instant the Sun's apparent longitude — aberration and nutation included,
which is what every published almanac tabulates — crosses a multiple of 15°,
found with its own crossing solver (`ephemeris.ts`); a new moon is the Moon's
elongation from the Sun driven to zero on the same longitudes (`lunar.ts`);
and the equation of time inside the true-solar correction is its `lmt_to_lat`
(`true-solar.ts`) — up to sixteen minutes either way, and the whole of the
correction for a place on its zone's meridian.

Without the `.se1` files (~2 MB, `npm run ephe:download -w @shipan/core`)
it falls back to its built-in Moshier mode: analytical, needing no files, and
accurate to about a tenth of an arc second for the Sun and the Moon. A tenth
of an arc second of solar longitude moves a solar term by well under a second
of time, and no pillar turns on that; the fallback still raises the
`MOSHIER_FALLBACK` warning rather than passing for the files it does not have.

**`lunar-javascript`** — 1 926 dates from 1902 to 2098. Year, month, day and
hour pillars and the lunar date agree on every one.

The same reference checked the reading layer of the pillars — the 納音 images,
the concealed stems, the ten gods, the twelve stages, the void branches, the
direction and start of the luck cycles — on 479 charts spread over the same
two centuries, agreeing on every one once it is given a zone whose offset
never moves; `docs/history/02-four-pillars.md` records the check and the eleven
disagreements that all fell inside China's moving clocks. These quantities are
transmitted tables and derivations from them, not published astronomy: the
agreement is tier 2, consistency with a runnable reference.

Working from memory was tried first and abandoned: recalled almanac values
were wrong more often than right. Nothing in this repository is anchored on
recollection, and this is the rule the rest of the document exists to keep.

### Whose each value of the calendrical layer is

Written 2026-10-07, under § "The standard, stated once". It attributes what
this register and `docs/parameters.md` established and establishes nothing.

**Most of this layer is the answer, and is not a line's.** The solar terms,
the lunar date and the true-solar correction are measured; the four pillars
were run against a published reference over two centuries. Those are rungs 0
and 1, and nobody's school.

**What is somebody's is how an instant is cut**, and there every reading is
computed and almost none is attributed. `yearBoundary`, `dayBoundary`,
`trueSolarTime`, 八字's `luckGranularity` and 年命's `count` each lay a
different result, each has a default, and no file names the text or the
practitioners holding either side of any of them, nor says why the default is
the default — with two exceptions. `docs/parameters.md` gives the year turned
at 立春 as «what every almanac printing four pillars does», which is a reason
and names a class of witness rather than one. And `count: sui` is held by
《遁甲演義》卷一, whose transmitted pairs are 一歲丙寅 and 十一歲丙子.

So the row of the four pillars now stands under the two readings that lay it,
and the rest is entered as what it is: computed by convention, and not yet
attributed.

**`luckGranularity: shichen` has a holder, read on the plate 2026-10-07.**
《三命通會》, 明 萬民英, in the 四庫 copy — 景印文淵閣四庫全書 vol. 810, printed
pp. 93–94, 卷二 leaves 六十七 and 六十八, 論大運. The chapter works the opening
of the cycles from a birth to the 節 and counts in days and double hours:

> 自二十四日巳時至二十五日巳時方是一日之實數，至二十九申時正得五日三時之節氣，
> 實歷過六十三時折除，計六百三十日，乃一歲奇九月之大運。

Five days and three 時 are sixty-three 時, a 時 is ten days, and the cycle
opens at a year and nine months: that is this value, with its own worked
example. The same leaf says what it is written against — 「今人行運多用約法…
便以二歲，殊不明折除實歷之數也」, rounding to whole years — and a second
example sets the birth and the 節 to the 刻 and still counts the difference in
時: 「若春在寅時則多一時，乃零一旬；若欠一時，乃借一旬」. The next leaf closes
on what to do without the 刻: 「若學者不知其生刻，獨知其生時，即以生時扣算…亦
差不遠」. So the work counts by the 時 and knows the 刻 is finer; it does not
state a count by the minute, and `luckGranularity: minute` stays unattributed.
The modern typesetting on the shelf located the passage and is not quoted.

**`trueSolarTime: true` and `dayBoundary: midnight` have a holder, read on
the plate 2026-10-07.** 《命理新論》, 福建晉江 吳俊民（若萍）著, 上冊, a modern
子平 treatise that was first a correspondence course by its own title leaf. The
file prints two pages to a sheet and lies on its side.

Its 第五章 sets the twelve 時辰 against 平均太陽時 in a table, 子 at 23—1, and
closes the table on a note: 「時間係指出生地點的平均太陽時，不是普通區域時間，
亦不是指夏令時間」. Its 第九章, laying the hour pillar, goes one step further
and gives the procedure:

> 定時應以出生地點的真正太陽時為準 … 第二、我們必須將區域時間折算成為地方平均
> 太陽時 … 每度差四分 … 第三 … 尚須參照「時差比較表」

with a worked case — a broadcast of eight in the morning in 臺北 on a day of
summer time, taken down an hour, moved six minutes for the longitude and five
for the equation of time, to 七時一分. That is this engine's correction in its
three parts and in its order.

The same chapter cuts the 子 hour in two:

> 早子應用本日子時的天干，夜子應用明日子時的天干 … 本日夜間廿三時至明日清早
> 一時的一段時間 … 以半夜正子（廿四時或零時）為前後兩日的交換點，日柱的天干
> 地支，當然是要在這個時候交換的

The day pillar turns at midnight, and the hour from 23:00 keeps the day that
is ending while its own stem is read from the day that is coming. That is
`dayBoundary: midnight` exactly, the hour's stem included, which
`packages/core/src/types.ts` already says is not in dispute between the two
values. `dayBoundary: zishi`, the default, is not this manual's: it argues
against it without naming who holds it (盧央 describes it, below, and holds
nothing).

**The four boards the chapter works, laid again.** 第三節 casts four births
and prints the eight characters of each. Three are the engine's under the
readings above, character for character: 辛酉 乙未 乙酉 壬午; a 夜子, 丁亥
甲辰 甲寅 丙子, 「夜子則應取用明日子時的天干」; and an 早子, 庚子 己卯 甲午
甲子. They are the first worked boards on the shelf for the day turned at
midnight, and the 夜子 is the one that tells the two readings apart: under
`dayBoundary: zishi` the same hour gives 乙卯 for the day.

**The fourth turns the year pillar at 冬至, which this engine did not
declare.**

> 又如民國十七年（戊辰）十一月二十日申時出生，因十一月二十日在冬至以後，故年柱
> 應為下一年的干支「己巳」，月柱仍為「甲子」，日柱為「乙巳」，時柱…「甲申」。

The year pillar is the next year's from the solstice and the month pillar is
left where 立春's year puts it. The section before agrees with it: the months
are counted 「以子正的冬至點為年之始」. So the pillars' year has a third
reading, held by this manual and worked by it, and it is declared and computed
as `yearBoundary: dongzhi`: one pillar moved for the six weeks between the
solstice and 立春, and nothing else. Laid again, the board is the book's.

**And the 大運 turn with it, by the same manual's rule**, read on the plate
2026-12-24. 第十三章 第一節 (sheets 76–78) takes the direction from the year
pillar's own stem:

> 凡是陽年（年柱天干為陽）生男命或陰年（年柱天干為陰）生女命，其大運的干支，係按
> 四柱中月柱干支的順序照列

and the year pillar is the one 第九章 turned at the solstice. So a man of the
戊辰 case above, whose year pillar is 己巳, runs backward from 甲子 where
`yearBoundary: lichun` runs him forward. The chapter works no birth between the
solstice and 立春: the rule is stated for the pillar, and the composition is
two statements of one author and not a drawn case. Nothing was found for
`chunjie`.

**Its four worked births count in whole 時辰**: 戊午 五月初三寅時, a man, to nine
years and twenty days; 乙亥 七月十七卯時, a woman, to eight years, two months and
twenty days; 癸丑 九月廿四亥時, a man, to four years, ten months and twenty days;
甲子 五月十一午時, a woman, to two years and twenty days. The engine gives the
four under `luckGranularity: shichen`, pillars, direction and first decades
included, and the manual is a second holder of that value. An hour over is ten days and nothing is rounded to a day. The
change is dated from the 節 (「芒種後廿五日交大運」) and never from the
lunar day. On a decade divided between its stem and its branch it prints both
customs and says 「依理大運干支不可截然分開」.

`yearBoundary: lichun`, the default, and `yearBoundary: chunjie` are not
this manual's (洪丕謨 holds `lichun`, below). This manual says of the *seasons* that 「命理學向來…均是以立春為
春首」 and then turns the year somewhere else, which is a caution about reading
a sentence on spring as a sentence on the year.

**The day turned at midnight, in a print older than this manual.** Its 第四節
quotes 沈義方's 《星平大成》, and the 懷德堂 print of the 康熙 years arrived on
2026-12-24 (`xingping-dacheng-huaidetang.pdf`, 例 leaves 五–六, sheets 18–19,
read on the plate). The heading is 子正夜子時辯:

> 初不明一夜字，詢諸監中一友，方知之。子正者，今日之蚤，昨日之晚也；夜子者，今日之
> 夜，非今日之蚤也…如康熙辛未十二月十七夜子時立春，十七亥時末刻尚未立春，若不知竟
> 差了一年。

差 is cut in a variant form. So the 子 hour is cut at
its middle, the late half staying with the day that ends, which is
`dayBoundary: midnight`; and he dates a case on it. What he does not say here is
which stem the late half's hour takes, which 《命理新論》 does. He is a second
holder and not a second copy, declared as one since 2026-12-24.

**Asked of the 三命通會 and not answered there.** Its 論年月日時, the chapter
before, says nothing of where the year turns or where the day does: it ends on
「時有八刻，有初正末，氣不同，須細察之」 in the modern copy, which was not taken
to the plate. Its 論坐命宮, the leaf before 論大運, was: 卷二 leaf 六十五, printed p. 92,
read on the plate.

> 先將所生之月從子上起正月，亥上二月，戌三酉四申五未六午七巳八辰九卯十寅十一丑
> 十二，逆行十二位；次將所生之時加於所生之月，順行十二位，逢卯即安命宮。經云：
> 天輪轉出地輪上，卯上分明是命宮是也。

with a worked case, 三月 at 戌 and a 戌 hour counted on to 卯. The hour is
laid on a palace and counted forward to 卯, as under `minggong: yuejiang`, and
this work is no holder of that value. **Where it parts from a 七政四餘 board is in whose
palace the hour is laid on.** Here it is the month's, 正月 on 子 and back a
palace a month; there it is the palace the Sun stands in, which changes at the
中氣 in the middle of a month. The two agree for the first half of every month
and part for the second. That is a divergence recorded with no parameter: it
belongs to how the Sun's palace is found and not to 加時.

Measured 2026-12-24 at noon of each day of 2015–2024, months cut at the 節: the
month's palace is the Sun's on 1830 days of 3652 under `gong: zhongqi`, and on
3281 under `gong: ci`, whose palaces are now entered within a week of the 節,
on either side of it. So this work holds the 加時 and not the palace it is counted from, and a
七政四餘 board is not what its chapter lays.

**The year turned at 立春 and the day at the 子 hour, read on the plate
2026-10-31.** Both defaults stood unattributed, and the two works that answer
were on the shelf and had never been asked: the `shushu` skill located them
and `texts/rules/CAL-03` and `CAL-06` transcribed them, which is a finding aid
and not a reading.

洪丕謨 and 姜玉珍, 《中國古代算命術》 (修訂本, 上海人民出版社 1991), 第三章
四柱算命的具體方法, 第一節 怎樣排八字, p. 59 (pdf 74; the PDF runs fifteen
pages ahead of the print), under 推年法:

> 推年不管用什么方法，都必须严格划定以农历的立春作为一年的界限。比如正月立春
> 后生的，用本年干支；虽然生在正月，可时间却在立春之前（还没到立春），那末就得
> 算到上年出生，而用上一年的干支作为年柱。同样道理，虽然同是出生在农历十二月
> 的，可是立春前生的用本年干支，立春后生的就要划到下一年去了。

That is `yearBoundary: lichun` stated as the chapter's rule, with both
directions worked, in a chapter that teaches the procedure of laying the
pillars from the year to the hour and closes on a whole board (p. 63). It says
the moment is 立春 and not whether it is the term's day or its instant, and
「时间却在立春之前」 leans to the instant without saying so; the engine's
instant is not contradicted. The page after sets the month by the 節 as
strictly, 「推月则严格以节作为界限」, with a 1986 case born on the day of 驚蟄
inside 正月. **The same chapter does not cut the day.** Its 推時法, p. 62,
gives the 子 hour as 「半夜23点—1点钟」 and starts a 甲 or 己 day's hours at
甲子, which is the hour's stem and is the same under `dayBoundary: zishi` and
`midnight` (`packages/core/src/types.ts`); which calendar day a birth at 23:30
belongs to, it does not say.

盧央, 《中國古代星占學》 (中國科學技術出版社 2007), 第一章 干支通說, p. 24
(pdf 42), after a table setting the twelve 辰 against the clock, 子 at 23—1:

> 以干支纪时的方法与干支纪月的方法相仿。由于一日是从子时起（23h～1h），到亥时
> 结束。所以从干支周的第一天甲子日起，子时就是甲子时……第二日乙丑日，接着乙亥
> 排就是丙子时。

and so through six days, 己巳 coming back to 甲子. That is the day itself
running from 23:00, which is `dayBoundary: zishi`: the 子 hour opens the day
and belongs to it whole. It is a modern study describing the count, not a
manual of a line teaching it, and the page before dates hours named by 干支
to 「唐代星命家之言」 without naming one.

**What the two make, decided 2026-10-31.** 洪丕謨's chapter is a procedure
with its own worked board, which is what a holder shows: on the user's word it
holds `yearBoundary: lichun`, declared as `suanmingshu`, a `modern` witness.
盧央 states the rule and works it as a historian describing the count and not
as a line teaching it, which is what CLAUDE.md calls a summary: he is recorded
and holds nothing, and `dayBoundary: zishi` stays the one value in force with
no text named. The pillars' block therefore closes on a convention, with no
text holding the other two together, 《命理新論》 casting by true solar time
and turning the day at midnight.

**Asked of 《淵海子平》 and not answered there.** Its 卷一 起例, leaves 10 and
11 (故宮 422 p. 7), were read on the plate for `texts/rules/CAL-04` and
`CAL-05`. A headnote three leaves on does cut the day, at midnight: § "The stems a branch
hides, and the days a stem governs". 論年上起月例 counts the months from 寅 under the year's stem and
names no term, and 論日上起時例, 「其法以甲己日從子上起甲子」, is the hour's
stem again. The rest of the work was not asked.

---

## Tier 2 — the layout, and the zhirun ju

**`qimen-dunjia`** (npm 2.1.0) — 160 charts from 2000 to 2023, all thirteen
quantities compared. The derived earth plate reproduces all eighteen published
arrangements without a cell out of place. **It covers 茅山, and this entry said
拆補 for a whole phase**; see "The method that was two methods" below.

*Two defects found in it, for whoever uses it next*: its 局數 table is keyed in
traditional characters while it reads term names from `lunar-javascript`, which
emits simplified, so it throws outright on five of the 24 terms; and its 八神
uses 勾陳/朱雀 in yang dun against 白虎/玄武 in yin, which is one convention
among several.

**`kinqimen`** (PyPI 0.0.6.6) — 3 652 days. The yuan agrees on every one; the
term agrees wherever that reference follows the classical bookkeeping, about
two days in three. Installs under Python 3.9 only. Re-verified 2026-08-08.

*It is not a different 拆補; it is the only one.* `kinqimen` assigns the yuan
from the day's 符頭 where `qimen-dunjia` — and this engine with it — split the
term into three five-day thirds from the instant it begins. For 2026-09-02
11:00 in Beijing the two return 陰遁一局上元 and 陰遁七局下元 from the same
instant, each internally consistent. That was filed as a school divergence
*inside* 拆補 and shipped as `yuan`. It is the boundary between 拆補 and 茅山;
see "The method that was two methods" below.

**fengshui-hacks.com** (`cgi-bin/plotChart.pl`) — 266 moments from 1935 to
2020, every cell of the nine palaces compared. Reads clock time on 120°E with
no true-solar correction and turns the day at 23:00. Checked 2026-08-13.

*It is the second source for 拆補*, which is what let that reading be shipped:
the standard below asks for two, and `kinqimen` was one. The rule
this reference follows — **the term in force at the instant, and the yuan from
the day's place in the fifteen-day 符頭 cycle** — reproduces its ju on 260 of
the 266, the six exceptions being 超神 windows around 寒露 and 小雪. It is not
置閏, which it superficially resembles: our 置閏 agrees with it only 56% of the
time and the disagreement alternates every five days, which is a yuan and not
a block.

*What it confirmed*: cast under `chaibu`, all 260 charts
whose ju agrees agree cell for cell — earth plate including the lodged stem,
the turn of the heaven plate, **the eight outer stars**, the eight gates,
值符, 值使, 旬首, 空亡 and 驛馬. That said «the nine stars» until
2026-08-28, which it could not have: the same entry records this reference as
leaving the centre starless, and a reference with no star there cannot have
agreed about the ninth. The disagreement about the ju had
been masking a complete agreement about everything else, which is the argument
for comparing a chart layer by layer rather than as a whole.

**It said «the eight spirits» too, and that was half true.** Re-checked
2026-09-01 over twelve charts fetched fresh and read cell by cell: the ring's
seats agree everywhere, and the *names* of the fifth and sixth agree on every
yin board and on no yang one. This reference seats 白虎 fifth and 玄武 sixth in
**both** dun, where `spirits: dun` — 陰陽異名, the value shipped — seats 勾陳 and
朱雀 while the yang half runs. So the earlier reading was taken from a sample
that cannot have been checked on this point in yang, and the entry is corrected
rather than the code. **It is a fourth arrangement and the engine has none like
it**: `fixed` stands 勾陳 and 朱雀 in both dun, `baihu` stands 白虎 fifth and 勾陳
sixth, and neither is this. A runnable reference is not a witness — what it
would take to declare a value is a text, and this names none — so what changes
here is one sentence and nothing in `parameters.ts`. **A text has since been
read that prints it**, on 2026-10-16: the 《御定奇門大全》's hour tables name
玄武 and 白虎 on five yang hours at the seats this reference gives them, with no
attribution beyond the compilation's, and `spirits: huwu` computes it since —
§ "《御定奇門大全》卷五–十, the eighteen 局 hour by hour".

**And the corrected `chaibu` is confirmed against it.** The same twelve charts:
the ju agrees on **12 of 12** under `chaibu`, on 1 under `maoshan` and on 6
under `zhirun`. The reference had no part in finding the fault
`docs/history/40-the-default-was-maoshan.md` records, which is what makes it
worth stating — it is the outside check on the correction. One further
divergence found and it is the reference's: at 1975-09-08 23:30 it prints no
驛馬, though its own hour pillar is 壬子 and it marks 艮 for the 子 hour on every
other chart tried. Its 驛馬 is the **hour's**, not the day's.

*What it corrected here*: this engine wrote the second spirit 滕蛇 in
`plates.ts` and 螣蛇夭矯 in `patterns.ts` — the same creature under two
glyphs, of which the table above had already settled 螣. The reference writes
螣蛇, and 滕 is a surname. Fixed to 螣蛇. It also showed 寄宮 as a reading and
not only as a rule: it prints the centre's stem in the host palace, where this
engine computed the lodging and reported only its consequence for the chief
gate. `PalaceContents.lodged` now says it. The two still part on the heaven
plate, where that reference turns the lodged stem with its host and this one
leaves the centre out of the turn — a divergence in the derivation of the
plate, not in the lodging.

### The method that was two methods

**茅山 was computed here by default, under the name 拆補, for a whole phase.**
The rule shipped as `yuan: 'term'` — cut the term into three fives from the
instant it began — declared a divergence *inside* 拆補 and made the default.
Over a tropical year of 時辰 that reading agrees with an outside 茅山
implementation on 100.00 % of them and with an outside 拆補 on 47.66 %. It was
never a wrong chart; it was a chart under the wrong school's name, which is the
thing `docs/parameters.md` says may not happen.

**What parts the two is one thing, and the sources say so in three voices.**
劉文元《奇門啟悟》 (Taipei: 滾石出版 / 天府書屋, October 2008, ISBN
978-986-84441-5-7) pp. 33–34 names the point and nothing else: 「其與拆補法不同
的是，茅山道士的方法是從交本節氣那一時刻起即開始用本節氣之上元局，而根本不去
考慮日支的子午卯酉為上元、寅申巳亥為中元、辰戌丑未為下元之說」. 唐頤《圖解中國
傳統決策學·奇門遁甲大全》 (西安: 陝西師範大學出版社, 2009.9, ISBN
978-7-5613-4832-1) p. 128 says it of the same method — 「這樣就打破了根據日干支
符頭確定三元的規律」. And 張志春《神奇之門》 p. 74 defines 拆補 by **both**
conditions at once, the three yuan inside each term *and* the 甲己 cycle:
「拆補法既把上、中、下三元放在每一個節氣之中，又遵循六十甲子循環中子、午、卯、
酉為上元…的規律」. Read the yuan anywhere but off the 符頭 and there is nothing
left to split and nothing to patch, so a 拆補 without the 符頭 is not a second
school of 拆補 — it is the other method.

**Both of the printed witnesses state the rule complete, with the two edge
cases, and they number them differently.** 劉文元 numbers them: the 下元 has run
its sixty 時辰 and the next term has not come, so it keeps running to the term's
end (case 1); the 下元 has not run its sixty and the next term arrives, so it is
dropped where it stands (case 2). 唐頤 gives the same two as 取 and 舍 — 「前一個
節氣下元已用完六十個時辰，下個節氣尚未到，仍需繼續用前一個節氣下元，這就叫做
取」 and 「前一個節氣下元尚未用完六十個時辰，節氣一到就停止不用，即要捨棄一部分
時間」. Both fall out of the one sentence and neither needs a branch in the code:
capping the block index at the third holds a long term's 下元 open, and the
count restarting at the next term cuts a short one's.

**The two are independent and the standard is met.** Different authors,
different jurisdictions — Taipei and Xi'an — different scripts, different
framings of the same two cases, a year apart, and neither cites the other; and
a runnable reference, `qimen-dunjia`, computes the same rule including the tail
behaviour. What none of it licenses is the *attribution*: the 歌訣 劉文元 quotes
is credited to the 茅山道士 with no edition, no manuscript and no teacher, and
no second witness to that verse is on this shelf. **The rule is attested from
2008; the attribution is not attested at all**, which is why `docs/sources.tsv`
files it on the runnable rung and not on the two-witness one.

**A negative belongs beside it.** 張志春 does not expound the rule in either of
his books. 《神奇之門》 p. 74 dismisses it in one line — 「茅山道人的方法必須按照
事先編制好的奇門曆書才能應用，比『置閏派』的方法還複雜，所以也不實用」 — and
《奇門遁甲開悟之門》 p. 70, which was acquired on the guess that the same author
would have said more, names it once and says only that he does not deny its
accuracy and that students of his have cast by it. 幺學聲《奇門遁甲現代應用
技術》 (2005) states the whole divergence and never names 茅山 at all. Those are
measured negatives about who expounds it, not about whether it is transmitted.

**That divergence now has a transmitted witness, and it turns out to be one
divergence and not two.** 《奇門遁甲元靈經》 works two examples out in full, and
they were run against this engine cell for cell:

- 芒種後癸亥日丙辰時, 陽遁九局. 「順布六儀（甲子戊在離…甲寅癸在中宮），逆布三奇
  （乙奇在艮，丙奇在兌，丁奇在乾），是為地盤」 — **the earth plate agrees
  palace for palace.** 「丙辰係甲寅符頭，故以中宮之癸加兌宮丙上為值符…又以天禽
  加兌…即借坤宮死門加於兌宮，為值使」.
- 霜降後甲寅日辛未時, 陰遁八局, earth plate again agreeing palace for palace.
  「故以艮宮戊加中宮辛為值符，依次逆布，又以天任加中…即以艮宮生門加於坎為值使」.

**Both agree with this engine on the 值符 star and on the 值使 gate and its
palace**, and the second agrees entirely: 「艮宮戊加中宮辛」 and 「天任加中」 is
this engine's 戊 and 天任 arriving at 坤二 with 辛 lodged there — the same board
said the other way, since the centre is read at its host.

The first parts, at one thing. Where the *符頭* stands in the centre, the text
carries the centre's 癸 and its 天禽 to 兌 with their host; this engine leaves
them at the centre and carries only 坤's own 庚 and 天芮. The outer eight
palaces agree either way, so what the two conventions dispute is whether the
lodged stem and star travel on the heaven plate — which is exactly what
`PalaceContents.lodged` already said schools dispute, now with somebody stating
the other side in a worked example rather than an implementation choosing it.

**And it subsumes the other candidate.** A reference that «merges 天芮 and 天禽
into one cell and leaves the centre starless» is what this convention looks like
from outside: if the centre's occupants travel with their host, the centre ends
empty and the host's destination carries two. The two things listed apart in
`TODO.md` are one parameter's worth of divergence.

**What the witness is worth, said plainly.** 元靈經 is held as a transcription
of unstated editorial provenance from an archive that no longer exists at the
address it was taken from, and this file already places it one degree below
print for that reason. What raises it here is the *kind* of passage: two
complete worked examples, each stating its 局, its whole earth plate, its 值符
and its 值使 — a text checking itself, which is the second of the two things the
standard accepts. A print would still be wanted before the value is
implemented. Run against the engine 2026-08-28.
**That print has since been read**, and it states the same side as a rule for
every hour of every 局 rather than as an assumption in two charts — see
"The imperial print that states the turn, and counts the centre in" below.
This paragraph is what the witness was worth when it was the only one.

**Two classical transcriptions were then asked, and they corroborate everything
around the divergence and not the divergence.** 《統宗》 states the lodging twice
— 「中宮，寄坤宮也，即易之坤為母也」 — and states what the centre's decade gets:
「甲辰在中宮，寄於坤二，**天禽為符，死門為使**」, which is what this engine
computes, 天禽 by the centre's own star and 死門 borrowed from the host. It works
a gate flight through the same lodging: 「則本日在中宮，兌宮驚門值事，即以驚門加
中五寄坤，便知開在兌，休在乾，生在坎也」. And 《秘笈大全》 says of the centre's
star what no other text on this shelf says outright — 「惟天禽則無定位，寄西南而
屬中宮」 — 天禽 has no fixed seat, lodges in the south-west, belongs to the
centre. Both engine positions, corroborated.

**What neither states is what the turn does with the centre's occupants**, which
is the one thing at issue. So the divergence is narrowed to a point and the
point still rests on one worked example.

**And the fused name settles nothing, which `docs/scans.md` predicts.** 芮禽
appears six times in 元靈經 and ten in the 圖解 extract and nowhere in the other
two. All six of 元靈經's are omen verses naming the pair as one — 「芮禽若也到休
門」, 「廟宇溪溝在芮禽」 — and all ten of 圖解's are chart cells rendered 天芮禽,
including in a 伏吟 board where every star is at home. Neither can decide whether
the centre is starless, because a board drawn without a separate centre cell
shows 芮禽 together under *either* convention: this engine reads the centre at
its host too. An extract locates and does not decide, and the plate is where
this one would be settled.

**The audit found a contradiction in this file, and it sits in the entry above.**
fengshui-hacks is recorded as agreeing with this engine «cell for cell — earth
plate including the lodged stem, the turn of the heaven plate, **the nine
stars**» over 260 charts, and, four paragraphs later, as a reference that
«merges 天芮 and 天禽 into one cell and **leaves the centre starless** where this
engine keeps 天禽 at the centre». Both cannot be true as written: a reference
with no star in the centre cannot have agreed about the ninth. **The nine is an
overstatement of the eight**, and it is corrected here rather than left for
somebody to trip over — what those 260 charts confirm is the eight outer
palaces.

### The palace-5 cases, run against the reference on the shelf

That correction says what one reference did not test. **`qimen-dunjia` was then
run to test it**, from the tarball `docs/provenance.tsv` records, over 666 charts
across 2024 at six hours a day every third day, cast on 120°E with no true-solar
correction and the day turned at 子時 to match how it reads a time.

| | charts | earth plate | heaven plate | nine stars |
|---|---|---|---|---|
| neither stem in the centre | 519 | 519 | 519 | 519 |
| hour stem in the centre | 64 | 64 | 64 | 64 |
| 符首 in the centre | 74 | 74 | 74 | 74 |
| both | 9 | 9 | 9 | 9 |

**Complete agreement, and the ju agreed on all 666.** So this engine's
convention — the centre out of the turn, 天禽 staying — has a runnable second,
tested on the 147 charts where the question arises rather than incidentally.

The same run measured the thing that had looked like a rule: whether the 值符
star lands on the hour stem's palace. In the reference it does in 519 of 519
where neither stem is in the centre, in 9 of 9 where both are, **and in none of
the 138 where exactly one is** — which is what this engine does, and is not a
defect in either. The reading that 值符隨時干 holds unconditionally is what the
worked example in 元靈經 assumes and what neither runnable reference does.

**So the verification narrows the divergence and weakens the case for it.**
Before it, one worked example stood against an engine whose evidence was in
doubt; after it, the same worked example stands against an engine and a
runnable reference agreeing over 147 charts of exactly this case. That does not
make 元靈經 wrong — it makes the other side better attested than the register
could previously say. Run 2026-08-28.

**And it measured the star plate, which is not what the divergence turns out to
be about.** 值符隨時干 holding unconditionally is a statement about where the
值符 is *read*, and this engine's star plate is a statement about where the
star is *carried*. The two prints part on the first and agree that the second
lodges — 其星寄 — so the run above says less against 元靈經 than it looked to
say, and the reference implementations were being asked a question neither side
of the divergence puts to a plate. The section below settles it on the leaf.

**A print has since arrived on 元靈經's side and the witness is no longer
single.** 《奇門遁甲金鏡寶鑑》 tabulates 值符隨時干 for every hour of every 局,
carrying the star into the centre and out of it; two sections below says what
that is worth. It does not undo the run above — an engine and a runnable
reference still agree over the 147 charts — and it does move the divergence from
one transcription against two implementations to a transcription and a Qing
imperial woodblock against them.

*Three conventions it does not share, none of them a defect in either*: it
merges 天芮 and 天禽 into one cell and leaves the centre starless where this
engine keeps 天禽 at the centre; it writes 白虎 and 玄武 in both dun where this
engine follows the 陰陽異名 convention and renames them 勾陳 and 朱雀 in a yang
chart, which the `qimen-dunjia` entry above already notes as one convention
among several; and it corrects no clock time to the Sun.

*Two defects found in it, for whoever uses it next*: its month pillar turns on
the **civil day** of the jie rather than at the jie, so a chart cast between
midnight and the term is a month out — 1984-05-05 12:00 comes back 己巳 where
立夏 does not begin until 15:50, and `lunar-javascript` says 戊辰. Its own ju
turns at the instant, so the two halves of its own output disagree. And its
year field stops at 2020 while it will cast any year it is handed.

**ktonko.com** (Japanese) — used to confirm the classical structure of 置閏
piecewise: the four 符頭 heads, the solstice anchor, the 195-day leap. An
independent tradition, which is what makes it valuable.


### The printed board, and the one seat it names differently

Every check above is against code. 《奇門遁甲全局》 — 故宮珍本叢刊 第429冊, from
its p. 129 — is the first **printed** board this file has collated cell by
cell: eighteen 局 at about eighteen pages each, four charts to the page, and
each chart a circular nine-palace plate with its nine palaces written out
beside it, palace by palace, as 宮 + 門 + 星 + 神 with the term-and-yuan heading
above and the 孤虛 below.

Four charts read on the plate — 陽遁一局 at 甲子, 乙丑 and 丙寅時, all 冬至上元,
and 陰遁一局 at 甲子時, 處暑中元. The 直符 falls in a different palace in each of
the four, which is what makes the reading a test of the flight rather than of
one arrangement.

**The yin board agrees with this engine on all eight spirits and their order.**
It gives 坎 直符天乙, 乾 螣蛇, 兌 太陰, 坤 六合, 離 白虎, 巽 玄武, 震 九地, 艮
九天 — the counterclockwise ring from the 直符's palace, and the names this
engine writes in a yin chart. That is a transmitted witness for a quantity that
had only runnable ones.

**The yang board parts, at one seat and in one direction.** This engine follows
the 陰陽異名 convention and renames both of the middle pair in a yang chart,
白虎 → 勾陳 and 玄武 → 朱雀. This print renames only the second: 白虎 stays 白虎
and 玄武 becomes **勾陳**.

| seat | this engine, yin | this engine, yang | 全局, yin | 全局, yang |
|---|---|---|---|---|
| 5 | 白虎 | 勾陳 | 白虎 | **白虎** |
| 6 | 玄武 | 朱雀 | 玄武 | **勾陳** |

The three yang charts put the 直符 in 坎, 離 and 艮 in turn, and in all three
the spirit after 六合 is 白虎 and the one after it 勾陳 — 「離景英伏吟白虎」 and
「坤死芮勾陳伏吟」 at 甲子, 「坎杜英白虎」 and 「艮景芮勾陳」 at 乙丑, 「坤杜英
白虎」 and 「兌景芮勾陳」 at 丙寅. Three palaces, one pair of seats: a system and
not a slip.

**Eight yang plates of 陽遁一局, 甲子 to 辛未, were read on 2026-12-29**, series
pp. 129–130. Under `spirits: baihu` the engine gives gate, star and spirit as
printed in sixty-three palaces of sixty-four. The odd one is 艮 at 己巳, which
prints 任 where 英 belongs, 任 standing in the same plate at 兌 as well.

**Nothing moved for as long as this said nothing moves, and then the rule
changed rather than the evidence.** What follows was written when the naming
was a convention weighed against implementations; on 2026-08-29 `spirits`
became a parameter with three computed values — this engine's 陰陽異名, the
board below, and 《御定奇門寶鑑》's eight standing in both dun — and what had
been «a choice with a Qing imperial print dissenting from half of it» became a
choice a reader makes. The collation is unchanged and is what the value stands
on.

**Nothing moves, and that is the point of writing it down.** One printed
witness against a convention this file already calls «one convention among
several» does not settle which convention to ship, and the six spirits either
side of the pair, the eight seats, the flight's direction and the whole yin
board are confirmed rather than contradicted. What changes is the evidence:
the naming was a choice weighed against two implementations, and it is now a
choice with a Qing imperial print dissenting from half of it, by name and in
one direction. **And a third reading is what turned this from a note into a
debt**: two conventions could be called one implementation's preference, three
cannot, and `CLAUDE.md`'s rule as narrowed on 2026-08-28 says a divergence
between practitioners owes a parameter. `TODO.md` § 1 carries it. It also names the 直符 **天乙** — 「直符天乙」 in the yin chart,
「艮開蓬天乙」 in the yang — which is the same spirit and the glyph the 四十格's
天乙伏宮 and 天乙飛宮 are built on.

**What was not collated is the rings.** The charts' concentric circles carry
the earth plate, and at 983 × 1530 pixels to a page holding four of them a
character in the outer rings gets perhaps fifteen — under half of what
`docs/scans.md` sets as the floor. One sector was legible and it agrees:
陽遁一局's 坎 reads 坎一 · 戊 · 甲子 · 休 · 直使, and this engine puts 戊 in
palace 1 of that ju. That is one cell of nine and it is reported as one cell of
nine. **The file cannot support the wholesale check `TODO.md` expected of
it**, and the prose beside each chart is what it can support instead. Read on
the plate 2026-08-28.

### The imperial print that states the turn, and counts the centre in

《奇門遁甲金鏡寶鑑》, 十六卷, 郁離子伯溫 輯 — 故宮珍本叢刊 第426冊, from that
volume's page 259, bound behind the photographic 統宗 read above. It was the
largest unopened dunjia work on the shelf, and what sent somebody to it was
`plate: fei`. **It does not carry a flying procedure.** 卷之三 states how a
board is laid, and states it as a turning:

> 奇門遁甲之法，依三元經，按七十二候，用九宮排山九宮掌訣。每以甲己為符頭，
> 陰陽分布，以求奇儀。以星為直符，加時干而轉天盤九星；以門為直使，加時支
> 而定八門。隨時轉運，變化無窮。

That is 轉 twice and 飛 nowhere, in the work a flight was likeliest to be in if
it were anywhere on this shelf. A documented negative for the value, and a
transmitted witness for the turn this engine performs. Series p. 293.

**The negative is stronger than «the word is absent», because the word is
not.** 卷一~卷三 were swept whole afterwards, and the work uses 飛 five ways,
none of them a way of laying this board: as a rhyme in the 撼龍訣 (「小寒二八五
局飛」); for the heaven plate's stem in 「天上飛干臨地墓」; as the name of two of
the 格, which 卷之三 defines — 飛干格 日干加庚, 飛宮格 直符加庚, each against its
伏 twin; for the direction the eight spirits circulate in (「八神陽順去」 against
「陰遁符頭合逆飛」); and, decisively, for the flying-palace operation itself —
「八宅弔星，如坎宅即弔一白入中，以次順飛；坤宅即弔二黑入中」, series p. 290,
read at 600 dpi. **The work knows the operation, names it 飛, and spends it on
八宅 rather than on the board.** A source that lacked the vocabulary would be a
weak negative; one that has it, uses it four sentences away, and still lays the
dunjia board by 轉 is the strongest form the negative can take short of the
work saying so.

**What the work is, corrected.** Its 目錄 and its own section headings put
卷之一 and 卷之二 under 奇門辯釋口訣 and 卷之三 and 卷之四 under 奇門撮要 — not
卷一~三 and 卷四~五, which is how the shelf had it and how the boundary was
first read off a contact sheet. The passage above is therefore 奇門撮要's
opening statement of method and not 奇門辯釋口訣's, which matters only in that
a reader looking for it under the wrong title will not find it. 卷之五~卷之八
carry the eighteen 局 and 卷之九~卷之十六 the eight spirits, both as recorded.

**The same leaf names all six decades, and the centre's is among them.** 「如甲
子時起坎一宮，即以天蓬為直符，休門為直使」 and so through 甲戌 坤二 天芮 死門,
甲申 四巽 天輔 杜門, 甲寅 六乾 天心 開門 — and, in the middle of the list with
no remark on it, 「甲辰時起中五宮，則以天禽為直符，死門為直使」. The centre's
decade takes 天禽 for its star and 坤's 死門 for its gate, which is this engine's
pair and the pair 《統宗》 and 《秘笈大全》 give. A third transmitted voice, and
the first to say it inside an enumeration of all six rather than as a remark
about the centre.

**And then it tabulates, which is what makes it collatable.** 卷之五 to 卷之八
give each of the eighteen 局 a 起星訣 and a 起門訣: for each of the six decades,
the 直符 star or the 直使 gate by name, then the ten hours of the decade each
with the palace it stands in. Sixty numbers to a table, two tables to a 局.
陽遁一局 was read whole off series pp. 317–319 and run against the engine.

| | agree | differ | of |
|---|---|---|---|
| 直符 star, by name | 6 | 0 | 6 |
| 直使 gate, by name | 6 | 0 | 6 |
| the 直符 star's palace | 47 | 13 | 60 |
| the 直使 gate's palace | 53 | 7 | 60 |

**Every one of the twenty disagreements is the same fact, and one of them is a
cutting error.** This print counts palace 5 as a place a moving plate can stand
in; this engine reads a palace named as the centre at its host 坤二 and never
lets the turn reach the ninth seat. So:

- Where the hour's stem is the one the ju puts in the centre — 壬 in 陽遁一局 —
  the text stands the 直符 star at **五** and this engine stands it at 二.
  Five hours of the sixty, once in each decade that is not the centre's.
- Where the count of the 直使 gate lands on the centre, the same: 戊辰五, 丁丑五,
  丙戌五, 乙未五, 壬戌五, and the centre decade opening on 甲辰五. Six hours,
  and this engine lodges all six into 二.
- **And the centre's decade empties.** 天禽 is the 直符 of the 甲辰壬 decade and
  stands at 五 at 甲辰時 — then 乙巳九, 丙午八, 丁未七, through the whole decade,
  travelling to the hour stem's palace like any other star. This engine holds
  天禽 at the centre for all ten hours. Eight of the thirteen star disagreements
  are that one decade.

That third bullet **is the 元靈經 reading, in print.** 《奇門遁甲元靈經》 states
it in two worked examples, and the register weighs that witness as what it is —
a transcription of unstated provenance which checks itself. `TODO.md` said a
print was wanted before the value was implemented. This is that print — a Qing
imperial woodblock, stating the same thing not once in a worked chart but as a
table covering every hour of every 局. The two halves of the divergence turn
out to be one rule stated at both ends: 值符隨時干 holding unconditionally
carries the star **into** the centre when the hour's stem is there and **out**
of it when the 符頭 is, and this engine's ring of eight does neither.

**And the tables are not the only place it is said. 卷之一 states it as a
rule**, which the sweep of the prose found and which is what a table cannot
supply: the tables show that the centre is occupied, the prose says why and
under what condition.

> 天符廉貞五黃，其星寄。二五同宮，其志不同。行活局，符使不必寄於二，徑排入
> 中宮。

Series p. 266, 卷之一 leaf 5, read at 600 dpi. It separates exactly the two
things this engine merges: **the star's lodging** — 其星寄, the 天禽/天符 of the
fifth palace hosted at 坤 — from **the moving 符 and 使**, which 「不必寄於二」
and go into the fifth palace itself. 「二五同宮，其志不同」 is the whole
divergence in six characters, and 「行活局」 is its condition: it is stated of
the *turning* board, which is the board this engine lays.

The next leaf says the same of the 直使 alone, in the middle of counting a
decade out: 「甲子時休一宮，乙丑時休二宮，丙寅時休三宮，只順宮不隨干行，**亦
入中五**，亦十時換一時。甲戌時則死二宮，乙亥死三宮，丙子死四宮」 — series
p. 267, read at 600 dpi. So the rule is stated for the 符 and the 使 together,
then for the 使 by itself, then applied across all eighteen 局 in the tables,
then met once more in 卷之三's enumeration of the six decades. Four statements,
three of them prose, and they do not disagree with each other.

**What the work adds that the engine could not carry anyway is a valence.**
Twice it judges the centre rather than placing it: 「使入中宮須避五遊三…直使加
中五宮為死，切須避之。加震三宮雖生焉」 (series p. 268) and 「符入中宮不可用」
(series p. 289). Both are read here as judgements of a placement and not as a
second lodging rule — the gloss puts 加中五宮 and 加震三宮 in the same
construction, so 三 is a comparison and not a destination — and either way they
presuppose what they judge: the 符 and the 使 are in the fifth palace to be
warned about. That half is the reading layer and stops at this file; see
`docs/refusals.md`.

**Both values are computed, and the sentence above says what the collation was
comparing.** The twenty disagreements were counted against the palace this
engine's *star plate* carries the named star to. That is a fair comparison and
it is not the parameter: the leaf quoted above separates the star from the
moving pair in one clause, so what parts between the two prints is where the
值符 and the 值使 are **read**, and no plate moves under either value. The
engine had a third answer as well — a `chief` field naming a palace its own
plates contradicted on 116 charts of 732 sampled — and reading the clause is
what settled which of the three the divergence was about.

So implementing it cost no field on `PalaceContents`, no cell in the drawing
and no change to the heaven plate, the star plate, the gates or the spirits:
`stay` lodges the pair out to 坤二 and `travel` stands it in the fifth palace,
and that is the whole of it. `docs/history/37-the-pair-and-the-plate.md` is the
record of expecting a larger shape and finding a smaller one.

**The 八神 chapters name eight, and the prose names ten.** 卷之九 to 卷之十六
give a juan each to a spirit — 直符, 螣蛇, 太陰, 六合, 勾陳, 朱雀, 九地, 九天 —
and the work's own 目錄 enumerates exactly those eight, with 白虎 and 玄武 in
neither the 目錄 nor any chapter heading. That was read first and it invited the
obvious conclusion: one set of eight, the 勾陳/朱雀 pair in both dun, and the
other two names absent from the work. **Sweeping 卷一~卷三 on the plate refutes
it**, which is why the negative was never allowed to stand on the 目錄. The
prose states the pair twice, once for each dun, as an *exchange*:

> 符、朱、陰、合、九天、地、蛇、勾，八神陽順去。如占病、占賊，則勾、雀二神
> 可換虎、武用。

> 陰遁符頭合逆飛，地、雀、蛇、陰、天、勾。雀、勾可換武、虎。

Series pp. 286 and 287, 卷之二 leaves 18 and 19, both read at 600 dpi.

**Three things follow, and the third is the one that matters.** The names are
in the work, so the negative § 1 wanted is closed the other way. The pairing is
**this engine's**: 勾陳 is the seat 白虎 also names and 朱雀 the seat 玄武 also
names, said twice in the two orders. And what the exchange turns on is not the
dun — it is **what is being asked**. 占病 and 占賊 take 虎 and 武; the roster
otherwise stands at 勾 and 朱, in a yang board and a yin one alike, which is
what the eight juan of 斷 material are written for and what 卷之三's 「凶符：
朱雀、勾陳、螣蛇」 repeats.

So the work is not a fourth roster. It is a fourth **rule for choosing between
two names of one seat**, and it is the only one of the four that keys the choice
to the question rather than to the board. That makes the conventions now held:
this engine's 陰陽異名, keyed to the dun; 《奇門遁甲全局》's yang board, which
keeps 白虎 at the fifth seat and puts 勾陳 at the sixth; this work's, keyed to
the matter; and the eight-juan roster that ignores the alternates entirely.
Four is well past what `CLAUDE.md`'s narrowed rule calls a divergence between
practitioners, and it sharpens what the missing parameter has to carry: not a
list of eight names, but **which fact decides the middle pair**.

**And the abbreviation is why a search for 玄武 would have missed it.** This is
a Qing imperial print and the 玄 taboo is in force in it — 卷之一 writes 「元女
以生門為一吉」 for 玄女, read at 600 dpi on series p. 275. A sweep looking for
玄武 in such a print is looking for a character the print does not set; what it
sets here is the one-character 武, and what it would set in full is 元武.

**And the eighteen 局 headings are the whole 三元定局, printed inside out.** Each
局's section opens by naming the four term-and-yuan slots that take it — 陽遁一局
is headed 冬至上 驚蟄上 清明中 立夏中, 陰遁一局 大暑中 處暑上 秋分中 大雪下 —
and eighteen 局 at four slots each is seventy-two, which is twenty-four terms at
three yuan. **All eighteen were read and all seventy-two cells agree** with the
table `ju.ts` ships, cell for cell, differing only in the order the four are
listed in. That table had implementations behind it and now has a Qing imperial
print as well, entire rather than sampled. Series pp. 316, 319, 322, 325, 328,
332, 335, 338, 341, 344, 347, 350, 353, 356, 360, 363, 366 and 369.

**The yin boards lodge the centre in 坤 too, which is what `centreLodging` was
missing.** 陰遁一局起門訣 runs 休門 甲子一, 景門 甲戌九, 生門 甲申八, 驚門 甲午七,
開門 甲辰六 — and then 「死門 甲寅五」, read at 600 dpi. In 陰遁一局 it is 癸 that
the ju puts in the centre, so 甲寅癸 is the centre's decade, and its 直使 is
坤二's 死門 where the refused `centreLodging: dun` would give it 艮八's 生門.
Every witness for `kun` before this one was either a rule stated without a
condition or a rule applied inside a quoted example; this is a yin board with
坤's gate printed in it, in a table that names the gate of all six decades.

**One thing was read that moves nothing and is written down because it does
not.** 卷之五 opens on a 三元訣, a four-line 七言 giving the yuan from the 符頭:
「甲己臨坤上元天。若是臨仲作中元。臨季下元為定局。此名遁甲混三元。」 The first
line's fourth character is cut **坤** — read at 400 dpi, 土 and 申, and not the
孟 the parallel with 仲 and 季 wants. On the only reading that parses, the verse
gives 孟 the upper yuan, 仲 the middle and 季 the lower.

**That is not the anchor this engine's 拆補 uses, and 遁甲演義 assigns
it to a different system.** 卷一 states the hour system's cut in prose and
states it completely — 「自甲子至戊辰五日六十時，足為上局；己巳至癸酉又五日
六十時，足為中局；甲戌至戊寅又五日六十時，足為下局」 — which puts 甲子, a 仲
branch, at the head of the upper, and is what `ju.ts` computes and what two
implementations were checked against over thousands of days. The 孟-first
anchor is the one 遁甲演義 gives its **月家** in the same juan: 「甲己遇四孟，
為上元…甲己遇四仲，為中元…甲己遇四季，為下元」. So a verse in an hour-system
book carries the month system's anchor, or carries a cut character, and this
file cannot tell which from one leaf. **Nothing moves**: the shipped rule has a
prose statement and two implementations behind it, and what this leaf produces
is a question with an address, not a divergence. Read on the plate 2026-08-28.

**What the print's own defects are worth saying.** The 陽遁一局 起門訣 closes its
甲辰 decade on 癸丑**八** where the run gives 五, read at 600 dpi and not a
rendering artefact: a cut number, and the one disagreement in the collation
above that is neither convention nor engine. The 起星訣 of the same 局 cuts
丙**子** for 丙午 and carries the 午 written in beside it by hand, so the copy
photographed had a reader. Two slips in a hundred and twenty cells is what a
wholesale collation of the other seventeen 局 would have to be read against.

**And the file supports that collation, which 第429冊 did not.** One book-page
to the block, two blocks to the sheet, 983 × 1530 at 300 dpi, and a table
character gets well over the forty pixels `docs/scans.md` sets as the floor —
every number quoted above was confirmed on a 600 dpi crop. The 版心 carries
**奇門大全** and the juan on every leaf, which is not the title on the title
page and is the running title the survey was navigated by. Read on the plate
2026-08-28.

**卷之四 was swept after the rest, and it is where the work states its own
五行 bookkeeping — transposed from the one this engine computes.** The 九星吉凶斷
gives every star its palace, its phase and its five seasonal states by month,
and then states the rule they come from:

> 九星休旺者，旺于同類月，相于我生月，休于生我月，囚于官鬼月，死于妻財月。
> 日時皆同。

Series pp. 307–308, read at 600 dpi. **「我」 is the star**, and that is the
whole difference. The classical formula `strength.ts` computes reads the five
relations *from the season*: what the season generates is 相, what generates the
season is 休, what controls the season is 囚, what the season controls is 死.
Read from the star instead, both pairs swap. The two agree on 旺 and part on the
other four.

**Its own table is the check, and the table is consistent with the rule.**
天蓬, water: 「亥子月旺，寅卯月相，申酉月休，辰戌丑未月囚，巳午月死」. 天芮,
earth: 「辰戌丑未月旺，申酉月相，巳午月休，寅卯月囚，亥子月死」. 天冲, wood:
寅卯 旺, 巳午 相, 亥子 休, 申酉 囚, 辰戌丑未 死. Three stars, three phases, and
each reproduces 我生 · 生我 · 官鬼 · 妻財 read outward from the star. Against
this engine that is water 相 in spring where the engine says 休, and earth 囚 in
spring where the engine says 死.

| | this engine, from the season | 金鏡寶鑑, from the star |
|---|---|---|
| 相 | what the season generates | what the star generates |
| 休 | what generates the season | what generates the star |
| 囚 | what controls the season | what controls the star |
| 死 | what the season controls | what the star controls |

**What this is worth, stated carefully.** It is one text, and its table
confirms its rule rather than confirming the rule's truth — internal
consistency is not a second witness, and a compiler who transposed the formula
once would have tabulated the transpose nine times without noticing. Against it
stands the season-centric reading, which is the ordinary 五行 statement and what
`strengthOf` calls «stateable in a sentence». **So nothing moves in the code**,
and what the register gains is that a shipped quantity now has a transmitted
text against it rather than nothing. `TODO.md` § 1 carries it: two
practitioners can hold opposite sides here, and no chart says which side drew
it.

**And it extends the reading past the month, which this engine does not.**
「日時皆同」 — the day's branch and the hour's are read the same way. `dunjia`
takes `moment.pillars.month.branch` and nothing else, so what a surface shows is
the monthly state alone. That is a narrower claim rather than a wrong one, and
it is written down here so the narrowing is visible.

**Two confirmations came off the same juan, and both are the plain kind.** The
六儀擊刑 palaces are printed for all six — 甲子加三, 甲戌加二, 甲申加八, 甲午加九,
甲辰加四, 甲寅加四 — which is `patterns.ts`'s `STRIKE` cell for cell, and it is a
second print beside 《統宗》's 四十格. And 五不遇時 is stated as a rule with its
condition, 「時干剋日干。陽忌陽，陰忌陰。如甲忌庚，乙忌辛之類」, where the
register had the ten pairings and a derivation that reproduced them: the
polarity clause the engine carries is now transmitted in so many words and not
only inferred from the list. Series pp. 309 and 310.

**A second work states the rule bare and picks the same two examples**, which is
the same evidence arriving without the clause on it. 《奇門探索錄》卷三 p. 52,
read on the plate: 「時干剋日干也，甲日庚時、乙日辛時之類」. It does not say
陽忌陽，陰忌陰 — and the two instances it reaches for are 甲庚 and 乙辛, both
same-polarity, where a bare reading of 剋 would have 甲日辛時 and 乙日庚時 as
available and as obvious. They are 《金鏡寶鑑》's two examples exactly. So the
pair is what the tradition carries, one work spells out the clause the pair
implies, and the other leaves it to the pair. The rung does not move — this is
a derived quantity checked against a transmitted list — and what it gains is
that the derivation and the two witnesses now agree about the same two cells.

**And the 格 are defined a second time inside the same work, 天盤 against 地盤**,
agreeing with 卷之三 throughout: 伏宮格 庚加直符, 飛宮格 直符加庚, 伏干格 庚加
日干, 飛干格 日干加庚, 大格 庚加癸, 刑格 庚加己, 龍逃走 乙加辛, 虎猖狂 辛加乙,
蛇夭矯 癸加丁, 悖格 丙加日干. A work agreeing with itself is not a second
witness; it is recorded because a reader collating either list against this one
will want to know the other exists. Series pp. 308–309.

**One worked case shows how the print holds its two centres together.** 「如陽五
遁，甲己日戊辰時，甲子帶戊在中，寄坤。此方出行舉事乃吉」 — series p. 314, read
at 600 dpi. 在中 and 寄坤 in five characters: the thing **stands** in the fifth
palace and **lodges** at 坤, and 坤 is the direction taken from it. That is
卷之一's 「二五同宮，其志不同」 applied to a case, and it is a third kind of
witness for `centreLodging: kun` — not a rule stated without a condition, and
not a gate printed in a table, but a worked hour naming the palace a reader is
sent to.

### The second imperial print, which lodges the centre and names both readings

《御定奇門寶鑑》, 六卷 — 故宮珍本叢刊 **第431冊 陰陽五行**, 第一冊（共二冊）, 故宮
博物院編, 海南出版社 2000. It was the largest unopened dunjia work left on the
shelf and it was left last for a reason that turns out to be a misreading of its
own record page: the shelf had it as «one 冊 of eight». **It is one of two, and
the half held is the whole of the prose.** Its 新編目錄, at series p. 368 where
the publisher says it puts them, divides the work 第一冊 = 卷一至卷六 附陰遁一局至
陰遁六局 and 第二冊 = 附陰遁七局至陽遁九局. All six juan are here; what is
elsewhere is twelve of the eighteen tables. The «全8冊» that misled is the price
line — 定價1290元（陰陽五行18種共8冊）— and describes the subject group of the
reprint series, not this work.

**卷二 opens on 起例, and its first entry states the centre's lodging for both
dun and then names the other reading.**

> 坎一天蓬。坤二天芮。震三天冲。巽四天輔。中五天禽。乾六天心。兌七天柱。艮八
> 天任。離九天英。**陽遁陰遁俱寄坤宮。一本陰遁寄艮。**

Series p. 40, read at 600 dpi. The first sentence is the plainest statement of
`centreLodging: kun` this shelf holds: no condition, both dun, in the enumeration
that assigns every star its palace. **The second is the first attestation
anywhere here of the value the parameter refuses.** `docs/parameters.md`'s 寄宮
`dun` — the centre lodging at 艮 in a yin board — was declared and refused with
the register saying, in as many words, that it is what nobody states. Somebody
states it.

**What it does not do is implement it, and the reason is a rule in
`CLAUDE.md`.** 「一本」 is the language of textual criticism: *one copy reads*. A
disagreement between witnesses to one text is not a divergence between
practitioners, no value is ever named for a recension, and an edition can only
be preferred. So what this line establishes is narrower than it first looks and
still worth the reading: the 艮 reading exists in transmission, the compiler of
an imperial edition knew it, and he printed 坤 for both dun and put the other in
a note. Two witnesses agreeing, or one text checking itself, is what would move
the value; a flagged variant is neither.

**And the same juan lodges the centre again where it matters — inside the
laying.** 「以旬首取符使法」 walks all six decades of 陽遁一局 and gives the
centre's this way:

> 甲辰在中宮，寄於坤二，天禽為本旬直符，死門為本旬直使。管至癸丑十時，又換
> 符使。

Series p. 42, read at 600 dpi. 在中宮 and 寄於坤二 in one clause, and then the
decade is worked from 坤: the 直符 and the 直使 are **lodged out** of the fifth
palace, not stood in it. **That is the counter-witness the palace-5 divergence
did not have.** 《奇門遁甲金鏡寶鑑》 tabulates the opposite for every hour of
every 局 — see above — and both are Qing imperial woodblocks in the same series.
A quantity with a print on each side is a divergence between practitioners in the
form `CLAUDE.md` describes, and this engine's behaviour is the one this print
states.

**Its 八神 are a fifth convention, and they pair the seats the way this engine
does.**

> 一直符。二螣蛇。三太陰。四六合。五勾陳。六朱雀。七九地。八九天。此陽遁也。
> 陰遁則一直符。二九天。三九地。四朱雀。五勾陳。六六合。七太陰。八螣蛇。
> **朱雀下有元武。勾陳下有白虎。**

Series p. 41, read at 600 dpi, the last sentence set as an interlinear note. The
eight names are the same in both dun; what the yin dun reverses is the **order
they are counted in**, which lands them on the seats this engine's
counterclockwise ring lands them on. And the note pairs 白虎 with 勾陳 and 元武
with 朱雀 — 元武 for 玄武, the reign taboo again, on the same shelf and in the
same decade. **Three prints now give this engine's pairing of the middle two
seats** — this one, 《金鏡寶鑑》 and, inverted, 《全局》 — and none of them
agrees with another about what makes the alternate name apply. That is the shape
of the missing parameter, stated once more: not which eight names, but which fact
selects the pair.

**And it closes an open question the last session left with nowhere to arrive.**
《金鏡寶鑑》's 卷之五 三元訣 has a cut 坤 where the parallel wants 孟, and on the
only reading that parses it gives the hour system the 孟-first anchor that
遁甲演義 assigns to its 月家. That was written down so a second witness would have
an address. This is it, in prose and worked:

> 定三元法。三元者，上中下三局也。一元五日。以甲己二干為一元之首，謂之符頭。
> 符頭所臨之支，如值子午卯酉，則為上元；值寅申巳亥，為中元；值辰戌丑未，為
> 下元。蓋甲子日起上元，越五日己巳起中元，又越五日甲戌起下元，三局已周。

Series p. 41, read at 600 dpi. 仲 first, which is `ju.ts` and 遁甲演義's 時家 in
prose, now in a second Qing imperial print with its own five-day count. The
金鏡寶鑑 leaf stands alone against three statements and two implementations, and
the question it opened is answered rather than merely unmoved.

**What else the two juan read confirm.** The 六儀 assignments 甲子遁於六戊 through
甲寅遁於六癸; 分順逆法 「冬至後用陽遁，夏至後用陰遁」; the 三元定局 as a verse for
both dun, 「冬至驚蟄一七四，小寒二八五為期」 and its yin twin; 直符加時干法 and
直使加時支法, which are 值符隨時干 and 值使隨時支 in the engine's words — 「若用
時之干臨於地盤何宮，即以天盤直符加於此宮」. None of it moves a rung on its own
and all of it is the ordinary business of a second witness.

**What has not been read.** 卷一 was read for its 奇門源流 and its 凡例十則 —
which are bibliography and 選擇 practice, not procedure — and 卷二 for the 起例 as
far as the 三元定局 verse. 卷三 to 卷六 are 斷 material by their headings
(門神提要部, 八門臨時斷訣, 十干剋應歌, 元機賦上下), which is the reading layer, and
the 局 tables from p. 187 are the same object 《金鏡寶鑑》's 卷五~八 supply and
were collated there. **卷二's 起例 has since been read to its end**, and it had a
飛 procedure after all — for the year, month and day families and not for the
hour, which is the § 年命 finding above and the second witness to the pairing of
`plate: fei` with `system`. **卷一 was less read than that paragraph took it
for**, which a second copy of the work found out: its 釋義四十四則 carries a
section headed at the centre's lodging, and nobody had opened it. See below.

### The second copy, which is the same work and settles two of its sentences

《遁甲集成》第四冊 — 增補四庫未收術數類古籍大全 第八集, 劉永明 主編, 江蘇廣陵古籍
刻印社, off a National University of Singapore copy stamped 1999 — carries a
《奇門寶鑑》 in 六卷 at its series pp. 1627–2329. **It is 《御定奇門寶鑑》**, and
the 目錄 is not what says so. Both prints open 卷一 on 奇門源流 and the two texts
run word for word: 「…所司各有時序，東方之卦不可以治西南方之卦，不可以治北方，乃
以八卦方位配明堂之九室。後漢張衡傳鄭元既註九宮之說，而南齊高帝本紀云：九宮者，
一蓬、二芮、三沖、四輔、五禽、六心、七柱、八任、九英，皆有太過不及之占。唐會要，
元宗載十月，術士蘇嘉慶上言，請于京師置九宮壇…武宗會昌二年正月，左僕射王起等奏，
按黃帝九宮經及蕭吉五行大義，所謂一宮天蓬卦坎行水方白者…」 Series p. 1648 here
and series p. 2 there, with a handful of variants of the kind a collation is for
— 集成 東方之卦不可以治西方，南方之卦 against 御定 西南方之卦, 請于京師 against
請於京城.

**So this is a collation and not a second witness**, which is the distinction
`docs/sources.md` § "What a second copy of one text buys" exists to keep: it
retires the risk that a character was misread and moves no rung. What it does
retire is worth having, because the two prints divide the work differently and
name its parts at different grain. 集成 puts 遁甲起例 and 奇門四十格 in 卷一 where
御定 puts 起例三十三則 and 奇門吉格 · 凶格 in 卷二; and 集成's 目錄 itemises what
御定's groups, printing the thirty-odd 釋X headings that 御定 lists as
釋義四十四則 and the two dozen 起例 items it lists as 起例三十三則. **A contents
leaf at that grain is a finding aid for the other copy**, and it is what located
the section below.

**釋虛中合宮 is the section, and both copies have it.** 集成 series pp. 1733–1734,
御定 series p. 7 — inside the 釋義四十四則 whose items 御定's 目錄 does not name,
which is why it stood unread on a volume the register had already leaned on
twice. It derives the lodging, and then it prints the other reading with a
derivation of its own:

> 五行分位，五方左旋相生…水惟中央無門，故虛而土寄合於西南，以續金火之氣，亦見
> 坤為萬物之母也。中五所以合於坤二也。**一本：陽局中五寄於二，陰局中五合於八。
> 先天巽以一陰生於西南，震以一陽生於東北。冬至一陽生於陰之極，故用陽局而以中五
> 寄坤以始其陰氣；夏至一陰生於陽之極，故用陰局而以中五寄震以復其陽氣。**

Read on both plates at 600 dpi. The variant names 震 where 卷二's note names 艮,
and the two agree: it is arguing in 先天 trigrams, where 震 stands at 東北 on the
seat 後天 gives 艮八. So the 艮 reading is not a bare marginal alternative on this
shelf any more — it has a doctrine under it, the two dun taking the centre to the
palace whose trigram carries the year's newborn line.

**And then the compiler says which he follows and why, which is the sentence the
second copy buys.** 御定's block writes it cursively enough to be read three
ways; 集成's is plain:

> 其說於理尤為周備，但本多從前說，故遵之。

「本多從前說」 — *the copies mostly follow the former account*. He judges the
two-board lodging the better-reasoned of the two and keeps 坤 for both dun on the
strength of manuscript majority. **That is edition language and not school
language**, which is exactly the line `CLAUDE.md` draws: a school can be
followed, an edition can only be preferred. `centreLodging: dun` stays refused,
and what has changed is the quality of the reason — not «nobody states it» and
not «a compiler chose against it», but «a compiler stated it, judged it sounder,
and followed the other because more copies read that way».

**And the sections 御定 does not carry are not 寶鑑's at all.** This is the
correction the reading owes itself, and it was caught by putting the 卷二
置閏法 to a transcription already on the shelf. 集成's 卷一 carries a 遁甲起例,
a 三奇趨神接氣秘訣 and an 奇門四十格 that the 故宮 copy's 卷一 does not, and its
卷二 carries a 置閏法 御定's 起例三十三則 does not. **All four are 《奇門遁甲
統宗》卷一, reprinted**, in 統宗's own order — 起例, 超接訣, 又訣, 置閏法,
奇門四十格 — and word for word:

| | 集成 第四冊 | 《統宗》卷一 |
|---|---|---|
| 起例 | 1662–1663 | 自冬至陽生起坎一宮…故順布六儀逆飛三奇…值儀隨時飛轉，以定方位，出奇無窮 |
| 超接 | 1671 | 其餘起法者，於逐年芒種節上，於大雪前尋之。蓋緣芒種節後是夏至，則儀逆奇順 |
| 超接 | 1671 | 假如庚寅大雪節，自己卯至庚寅已超十二日，是過旬也…是謂之接也 |
| 置閏法 | 1878–1880 | 置閏之法，在芒種、大雪二節之後…**去符頭甲午日共超七日**…宜先於芒種節上置閏 |

**So 遁甲集成 第四冊's 《奇門寶鑑》 is a composite and not a reprint**: 寶鑑's
frame — 奇門源流, 遁甲總論, 凡例十則, the 釋義四十四則, 卷三 to 卷六 — with
統宗 卷一's procedural block spliced into 卷一 and 卷二. Which is the reason its
目錄 is finer than 御定's and, less happily, the reason its extra sections are
worth nothing as witnesses. **A print can be the same work at its frame and
another work at its filling**, and the contents leaf says neither.

**What that costs and what it leaves.** It costs the reading its 置閏 finding,
which is withdrawn below. It leaves two things. 統宗 卷一's 起例 has now been
read on a plate rather than off ctext, and it lays the board by turning —
順佈六儀逆飛三奇 and its mirror — with 飛 in the two senses this file already
records 《金鏡寶鑑》 using, once of the marvels running the other way round a
turned ring and once in 飛轉 of the hour's revolution. And the 置閏法 passage is
collated: 集成 prints 統宗's Kangxi worked example verbatim **including
「去符頭甲午日共超七日」**, the arithmetic slip this file records, so the slip is
upstream of both prints and not either compiler's. Its variants are the ordinary
kind — 正受 for 正授, 局過九日 for 超遇九日.

**And it is why 釋虛中合宮 above is the reading that stands.** That section is
in the frame and in both copies, which is what makes it 寶鑑's own.

**The frame pays once more, on the sentence this file quotes.** 卷二's 九星
entry — 集成 series p. 1859, 御定 series p. 40 — carries the centre's annotation
longer here than there:

> 中五天禽〈陽遁陰遁俱寄坤宮。**一本陰遁寄艮，陽遁寄坤**〉

御定 stops at 一本陰遁寄艮 and leaves what the variant does with the *yang* board
unsaid, which is a gap a reader could fill either way. 集成 says: 陰遁 to 艮,
陽遁 to 坤. So the note and 釋虛中合宮's 「陽局中五寄於二，陰局中五合於八」 are one
doctrine stated twice in one work, and 一本 cannot be read as both dun going to
艮. **That is the whole of what a second copy is for**, and it is the only thing
in this reading that came from collating rather than from opening something
unread.

### 置閏 has a dated worked example, and it moves the pin by a day

《奇門遁甲統宗》卷一 置閏法 states the method and then works it, by name and
by date, over three years of the Kangxi reign — 康熙五十六年 to 五十八年, which
is 1717 to 1719. It is the only source in this file that says when its rule
fires and shows the days it fires on, and it was on the shelf unread while the
pin below was decided from a Python package.

The passage was read off the ctext transcription of 卷一 and then confirmed on
a photographic edition, 故宮珍本叢刊 第426冊 《奇門遁甲統宗大全》, 故宮博物院編,
海南出版社, at that volume's page 11 — the same characters, including the two
the argument turns on. (The 叢刊 numbers its own pages and prints two leaves of
the original to each; citations to it here are by that pagination.)

**Where that copy came from, and why the address is written down.** The scan is
one of thirteen files taken from **白雲深處人家**, an archive of Daoist and
術數 texts online since 2005 at `www.byscrj.com`, downloaded in 2012. That host
no longer exists; the library survives at `www.homeinmists.com` and at the
overseas site <https://homeinmists.ilotus.org/>. The archive distributed its
holdings inside RAR anthologies, so **no address ever pointed at this PDF** and
none can be given — `docs/provenance.tsv` carries the origin and the sha256 and
says outright that the per-file URL does not exist. This file's rule is that a
link is not the evidence and the extract is; here the link is gone and the
extract is what remains, which is the case the rule was written for.

**Every date in it is reproduced.** Twelve of its lunar dates carry a day
pillar, and all twelve come back with that pillar; a thirteenth pillar is the
error discussed below. The four terms the text dates fall on the civil days it
puts them on:

| the text | the engine |
|---|---|
| 康熙56 五月十一日甲子, 十三日丙寅 交夏至 | 1717-06-19 甲子, 1717-06-21 丙寅 |
| 康熙56 十一月二十日庚午 寅正 交冬至 | 1717-12-22 庚午, 冬至 at 04:47 |
| 康熙57 五月二十四日壬申 卯初二度 交夏至 | 1718-06-22 壬申, 夏至 at 06:32 |
| 康熙58 六月二十三日立秋, 甲子符頭恰當日 | 1719-08-08 甲子, 立秋 that day |
| 康熙58 七月初九日庚辰 處暑 | 1719-08-24 庚辰, 處暑 that day |

The two instants stated to the quarter-hour both come back about an hour late
here, in the same direction; a quarter of that is Beijing standing at 116.4°E
where this reckoning stands at 120°E, and the rest is what an eighteenth-century
computation was worth. Nothing in the method turns on it, because the method
reads the *day*.

**What the text counts in is inclusive, and that is what moves the pin.**
Three times it names a 符頭 and says how far the block has run ahead: 甲子
against a 夏至 two days later is 超三日, 甲子 against a 冬至 six days later is
超七日, and 甲子 against a 夏至 eight days later is 超九日 — which is the one
that triggers the intercalation, 「宜先於芒種節上置閏」. So 統宗's nine days is
a gap of eight, and its rule 「超遇九日十日或十一日則仍置閏」 intercalates when
the block head stands eight days or more before the solstice's day.

`MAX_CHAOSHEN` in `zhirun.ts` is 8, meaning the head may stand up to eight days
before and the intercalation waits for nine. It follows `kinqimen`, the one
runnable reference, and `zhirun.ts` calls this «the contested pin of the whole
method» — reading the classical 九日 as a gap of nine. **It is a gap of eight,
and the engine is one day loose.** The 1718 case is exactly the cell where the
two part: 夏至 falls on 壬申, whose position in the block is 8, so this engine
seats 五月十六日甲子 as 夏至上元 where the 統宗 makes it 芒種閏奇上元 and does
not reach 夏至上局 until 六月初二日己卯. Both the 1717 cases, at positions 2 and
6, agree.

This is **not** a change made in the code, and the reason is the standard: one
text against one runnable reference is one against one. What it does is name
the disagreement precisely — a single day, at a single position, in one
direction — where before there was a comment saying the pin was contested and
no witness that could say which way.

**One error in the text, caught by the engine.** For the 1717 winter solstice
it writes 「去符頭甲午日共超七日」, and 甲午 stands thirty-six days before 庚午,
not six. The head that fits its own 超七日 is 甲子, and the photographic edition
reads 甲午 too, so the slip is the compiler's and not a transcription's. It is
recorded because a reader collating this passage will meet it, and because a
worked example that survives its own arithmetic error is still worth more than
a rule stated without one.

**And one aside that does not fit.** After the 正授 of 康熙五十八年 the text
adds 「上元至七月初九日庚辰處暑即超一日矣」; the head there is 己卯, one day
before 庚辰, which is a gap of one and an inclusive count of two. Three
instances inside the worked computation count inclusively and this remark does
not. It is left standing rather than reconciled, because the three that decide
the rule agree with each other and this one decides nothing.

**And a second text contradicts it about where the 閏 goes at all**, which is a
larger disagreement than the pin and was found by sweeping 卷之一 of 《奇門遁甲
金鏡寶鑑》 for something else. It states its own rule, works it twice by date,
and then names the 統宗's placement and rejects it:

> 按是年閏月在何節氣下，即於其節氣中重用三局。如今戊午年閏三月，當重用穀雨
> 閏三局；辛未年閏七月，當重處暑閏三局也。閏法不可不講。蓋古法以後人難推閏
> 月，故至于二至陰陽交代之際置閏，然於理法都不是。至于拆局補局之說，更無
> 論矣。

Series p. 265, read at 600 dpi. The rule is: the intercalated block repeats
**whichever term the year's leap month falls under**, not 芒種 or 大雪. The
argument against the received placement is that it was adopted 「以後人難推閏
月」 — because the leap month was hard to reckon — which the text treats as a
convenience and not a reason, 「於理法都不是」. 拆補 is dismissed in the same
breath.

**Its two worked examples check out here, and they date it.** 戊午 with a
閏三月 and 辛未 with a 閏七月 are 1678 and 1691 — 康熙十七年 and 康熙三十年 — and
of the candidate 戊午 and 辛未 years within reach of one compiler's lifetime
they are the only pair that carries those leap months, this engine's own lunar
calendar being what says so and each year carrying exactly one leap month. So
「如今戊午年」 places the redaction at about 1678, which fits a 故宮 imperial
print and fits the 玄 taboo the work observes throughout.

**What this moves is the register and not `zhirun.ts`.** Where the leap block
goes is a divergence *between practitioners* and not a disagreement between
witnesses to one text, so by `CLAUDE.md`'s rule it owes a name — and it does
not have one: `method` carries 拆補, 置閏 and 茅山, and 置閏 means the 統宗's
placement here without saying so. The engine keeps that placement, which is
what the runnable reference and the worked example both do; `zhirun.ts` used to
call 芒種 and 大雪 「the only place the tradition allows it」 and that sentence is
now false and has been corrected. The name came as `leap`, and `runyue` is
computed since 2026-10-30: § "`leap: runyue`, built on 《金鏡寶鑑》 alone" below.

**The passage has a second print and not a second witness, which was
established the wrong way round first.** 遁甲集成 第四冊 prints this whole block
twice over — the 超接 rule at its series p. 1671 and the 置閏法 with the Kangxi
example at pp. 1878–1880 — inside a work catalogued as 《奇門寶鑑》, and it was
written up here as a second text stating the placement. **It is this text**, word
for word, 甲午 slip and all; see the 奇門寶鑑 section above for what that print
turned out to be. So the count is unchanged: one statement of the solstitial
placement, one of the leap-month placement, and 《金鏡寶鑑》 still alone on the
other side.

**What the second print does buy is the collation**, which is the thing a second
copy can buy and the only thing. 「去符頭甲午日共超七日」 stands in it too, so the
slip is upstream of both prints and neither compiler's; and the variants are the
ordinary kind, 正受 for 正授 and 局過九日 for 超遇九日. Nothing in the pin moves:
the engine is still one day loose against this passage, and it is still one
passage.

**And it does add the rule's own reason, which the register had not recorded.**
The 超接訣 leaf gives a ground for the placement — 「其餘起法者，於逐年芒種節上，
於大雪前尋之。蓋緣芒種節後是夏至，則儀逆奇順；大雪之後是冬至，則儀順而奇逆」 —
the leap sits at the two terms the polarity turns after, where the instruments
and the marvels change hands. That is an argument about the method rather than
the 「以後人難推閏月」 convenience 《金鏡寶鑑》 accuses the placement of being, and
it belongs beside the accusation.

#### A third text, which reports a third placement and follows the second

《金函玉鏡奇門遁甲秘笈全書》上冊 pp. 87–88, 超神接氣法 — 中州古籍出版社 1996,
reset from the 1914 lithograph the 序 of 洪葆榮 dates and signs. Read on the
plate at 400 dpi; the volume is modern movable type and the characters are not
in doubt.

> 若其年閏正、二、三、四月者，必閏大雪一氣之候；如閏五、六、七、八、九月者，
> 必閏芒種一氣之候。

**It reads as both placements at once, and measured it is neither.** The
repeated block is always one of the two terms the 統宗 names — 芒種 or 大雪 —
and the leap month chooses which, which is 《金鏡寶鑑》's criterion. This file
read that, on 2026-09-09, as one rule under which each of the shelf's two
positions is half right, with `solstice` the rule with the choice suppressed
and `runyue` the rule with the pair suppressed. **That was wrong, and the
engine shows it**, read 2026-10-30. Over 1600–2100 the leap month comes 184
times and `leap: solstice` repeats a block 175 times, so the two fire at
different rates and cannot be one series; and of the 179 leap months the
sentence covers (the five 閏十 and 閏十一 it says nothing about), the engine
repeats the term the sentence names within a year before the leap month 27
times, within a year after it 28 times, and in neither 124 times. 120 of the
175 blocks fall where no leap month calls them. That is the rate two
independent series give. As printed, the sentence repeats a block in every
year with a leap month, at a solstitial term: a third placement, beside the
statement of the drift the same work makes at p. 425 (below) and not a gloss
on it. The page opens on 「各有訣例」, and the sentence is one of those 訣例,
reported unattributed. **So it is a third reading with no holder**, the two
declared values are what they were, and `runyue` is 《金鏡寶鑑》's alone. The
page does not say whether 大雪 is the one before the leap month or after it;
the count above takes both. The scripts are `texts/qimen/jinhan-leap/`.

**The same page carries a threshold this file had not recorded.** Its opening
sentence is 「夫閏奇者，有過九日而後置閏者，有過十四日而置閏者，各有訣例」: nine
days, which is 《奇門探索錄》's 「置閏必以九日起數」 and this engine's
`MAX_CHAOSHEN` = 8, and fourteen, which is nobody else's here. It reports the two
as two 訣例 and follows neither in the sentence that states them — **and the
other volume says which of the two it follows.**

#### The same work's 超神接氣置閏訣, which derives the rule and names the pin

卷二十一 p. 425, 下冊 pdf 90, read on the plate. It is set as a 訣 with its own
gloss under each line:

> 閏奇自有玄妙訣　以時置閏。
> 神仙不肯分明說　**冬夏二至前起閏**。凡一月節氣，以三十日零五時二刻為率，以
> 三十日分六局，以餘五時二刻置閏，**遇芒種大雪超過九日便當置閏**。大概五日一
> 元，一日十二時也。

Three things at once, and the first two are what the register wanted from this
volume.

**The pin is nine days and the work says so plainly** — 遇芒種大雪超過九日便當
置閏 — which is 《奇門探索錄》's threshold and `MAX_CHAOSHEN` = 8 exactly. So the
fourteen-day variant reported on p. 87 is a 訣例 this work names and does not
use, and the shelf's count of statements about the pin is unchanged rather than
widened. **That is the second work to state the nine**, and the first to state
it without deriving it.

**And it derives the intercalation from the length of a solar month**, which is
the ground the 統宗 asserts and 《奇門探索錄》 argues from a different direction:
a term is 三十日零五時二刻, thirty days go into six 局 of five, and the leftover
五時二刻 is what accumulates until a block has to be repeated. That is the
arithmetic root of 置閏 stated as arithmetic, and this engine's rule is the same
quantity paid off at the same two terms.

**The placement here is the solstitial one**, 冬夏二至前起閏 and the block at
芒種 or 大雪, paid off when the drift passes nine days. So the work follows
`leap: solstice`, and the leap-month
sentence of p. 87 is a 訣例 it reports beside the one it uses, as it does the
fourteen-day pin. The two pages do not make one rule: the block falls where
the drift puts it, and the drift keeps no time with the leap month (above).

**And the page contradicts itself on which way 超 and 接 run**, which is worth a
line so that nobody quotes half of it. Its first paragraph has 「氣先到而節未到，
先用其氣為之接氣。節先到而氣未到，謂之超神」; its 又云 has 「中節之前見甲己
子午卯酉者，謂之過，過則接氣。中節之後見甲己子午卯酉者，謂之不及，不及則
超神」, which inverts the sense the first paragraph uses and the sense the rest
of this shelf uses. Read on the plate both times. Nothing is taken from either
clause; the passage is cited here for the placement and for the threshold, and
the 又云 is recorded so that a later reader does not find it and think it new.

#### `leap: runyue`, built on 《金鏡寶鑑》 alone

Built 2026-10-30 on the user's word, after the measurement above showed that
the 金函玉鏡's sentence is a third placement and not this one. **The text is
read for the procedure as well as for the placement**, series pp. 264–265 on
the plate: the blocks are counted from the 符頭 one after another, 「起元只從符頭，
不從節氣，局局挨來」, the drift ahead of the terms is the usual state, 「符頭自合超局
多，接局正授少」, and the verse puts the repeat wherever the leap month is,
「閏居何氣重三局，不拘芒種與大雪」. The term a leap month falls under is the 中氣
of the month it follows, which is what both worked years give: 閏三月 repeats
穀雨, 閏七月 處暑.

**What the engine adds is an anchor, and it says so.** A count 局局挨來 needs a
starting block and the text names none. `runyueAssignment` in
`packages/core/src/zhirun.ts` pins each leap month's term to the 符頭 at or
before its civil day, nought to fourteen days of 超神, which is the state the
text calls usual and the state both its years show — 1678's 穀雨 on a 甲午 head
six days ahead, 1691's 處暑 on a 己酉 head four days ahead — and runs the
blocks one a term between two pins, serving the first term twice. Both repeats
then fall inside the leap month itself, 閏三月初九 to 二十三 of 1678 and
閏七月十一 to 二十五 of 1691, which `packages/core/test/zhirun.test.ts` holds.

**And a case the text does not reach, laid on the user's word.** The leap
months come a little more often than the drift asks to be paid, 184 against 175
blocks over 1600–2100, so on 9 of the 183 stretches between two leap months the
pins leave no room for the repeat: 1645, 1702, 1756, 1808, 1862, 1914, 1968,
2017 and 2074, each the leap month opening the stretch. A running count from
one of the text's years would instead fall a block behind the Sun every half
century. Those stretches are laid without the repeat until a text says what a
practitioner did there; the type's comment and the form's note say so. The
scripts are `texts/qimen/jinjing-runyue/`.

### 《奇門探索錄》, which derives the pin the 統宗 only asserts

《奇門探索錄》, twelve 卷, printed in 《秘傳奇門十種》, 華齡出版社 2012. A
Republican compilation, modern movable type on a photographic reproduction —
so it is read rather than surveyed, and the characters an argument turns on are
not in doubt. It came off the same 白雲深處人家 fund as the 統宗 scan above,
inside a RAR anthology with no per-file address; `docs/provenance.tsv` carries
the origin and the sha256. Citations are by the book's own pagination with the
PDF sheet beside it, the offset being twenty-six. Read on the plate 2026-09-07.

**It was on the shelf and not in this file**, cited by the transcription
package for the 中宮 and for a worked example and never weighed here. What it
turns out to carry is the derivation of the one number `zhirun.ts` calls
contested.

**The eight-juan copy is not a second witness**, and saying so is the point of
looking. `qimen-tansuolu-bajuan` is one e-text in three containers — the PDF is
a LibreOffice render of the plain text, not a facsimile — and it divides the
work into eight 卷 rather than twelve. It carries the 卷三 material below and
**not** 卷十一: a search of it for 乘令 returns nothing, which on a typed text
is a negative worth having. So there is no collation here, and the hexagram
layer stands on the print alone.

**The pin, with the reason the 統宗 does not give.** 卷三 p. 21 (sheet 47),
under 超神接氣直指:

> 奇門之法，有正授，有超神，有閏奇，有接氣。正授之後，超神繼之；超神之後，
> 閏奇繼之；閏奇之後，接氣繼之；接氣之後，復為正授。符頭甲己正值節氣，謂之
> 正授。此後符頭漸漸過節，則為超神。超至九日十日，則當置閏…然必在芒種大雪
> 之後、二至之前，其餘節氣不可置閏。

> 凡二至超過九日十日十一日，即重布，芒種大雪三局為閏奇，超過九日置閏，則接
> 以六日；超過十日置閏，則接以五日；超過十一日置閏，則接以四日。超接循環，
> 久之自歸於正授，然置閏必以九日起數，何也？蓋一氣十五日，折半乃七日半，八
> 日以前得一氣之先，不必置閏。八日以後交九日，居一氣之末，故須置閏。

Continued on p. 22: 「超法自一日至十一日，接法自六日至一日，超漸加，接漸減，
而二十四氣始歸於一定。」

**That is `MAX_CHAOSHEN` stated as a bound and then derived.** Eight days or
fewer and the block still belongs to the term it is ahead of; nine and it has
crossed the half of a fifteen-day 氣 and belongs to the next, so the leap
fires. The engine's constant is 8 — the head may stand up to eight days before,
and the intercalation waits for nine — which is this text cell for cell, and
the arithmetic 超 + 接 = 15 holds across all three of its cases.

**The two texts count the same threshold differently, in the same words.** The
統宗 writes 超過九日 of 甲子 standing eight days before a 壬申 solstice, which
is an inclusive count; this text writes 超過九日 of 己酉 standing nine days
before a 戊午 solstice, and its 接以六日 fixes the convention as a gap, 15 − 9.
So the sentence the 統宗 section above reads as making the engine «one day
loose» is read here as making it exact. Nothing in `zhirun.ts` moves: what
changes is that the pin now has a witness on each side and a derivation on one
of them, where before it had a Python package and a comment.

**A second copy of this chapter has since been read, and it is a plate.**
《御定奇門大全》卷一, under the running title 景祐秘纂, opens the whole
sixty-four-juan compilation on a section headed **超神接氣直指** — the same
heading — and carries this text: 「奇門之法，有正授，有超神，有閏奇，有接氣。
正授之後超神繼之，超神之後閏奇繼之，閏奇之後接氣繼之，接氣之後復為正授」 on its
leaf 一, the 芒種大雪 placement with the 二至 derivation and the 超九日接六日
series on leaf 二, and the 萬曆己丑 examples on leaf 三. Until now the passage
stood on one Republican typesetting; it now stands on a woodblock as well, and
**the derivation of `MAX_CHAOSHEN` is not a twentieth-century addition.** Read
on the plate at 600 dpi 2026-09-10.

**The collation finds one divergence and the copy settles it against itself.**
Where the 探索錄 reads 符頭甲**己**, 《御定奇門大全》's leaf 一 reads 符頭甲**乙**
— a single stroke against three, read at 600 dpi with the cell cropped, and 甲己
is the doctrine, the block heads being the 甲 and 己 days. **Its own next leaf
prints 甲己符頭先到而節未到為超**, in the same section, so the work contradicts
itself within two leaves and the sound reading is the one it repeats. That is a
copyist's slip told from a text's damage, which is what a second copy is for.

**What it does not buy is a witness.** These are two copies of one chapter, so
nothing below moves a rung, and the count of texts standing behind
`leap: solstice` has to be looked at again rather than raised: what reads as two
works agreeing may be one work in two compilations. **Which carries which is not
established.** The 探索錄 is a Republican compilation and 景祐秘纂 is the name of
a Song commission, but 《御定奇門大全》's own preface is dated 永樂十二年 (1414)
while this section works a 萬曆己丑 (1589) year, so its title's date does not
date its text either. Settling it is a collation of the two chapters entire, and
it was not done.

**And the clause the file was bought against is answered in the negative.** It
was bought for a 起例 variant; 卷一's 起例 is the one this engine already
computes, argued in the words this file already had.

**And the placement, with the argument the 集成 leaf gives.** 「然置閏必在芒種、
大雪之後，何也？蓋奇以冬至、夏至分順逆，故于二至之前，以均勻其氣，而他節則無
也。」 The leap sits before the solstices because that is where the instruments
and the marvels change hands — the same ground the 超接訣 states and the same
one 《金鏡寶鑑》 denies. `leap: solstice` is what the engine computes, and it is
now two texts and two arguments against one.

**拆補 is rejected in a footnote**, and it is recorded because the engine's
default is 拆補: 「據此則世傳拆補之法不可信從。」 One more partisan of the leap
dismissing the split, which is what `method` exists to keep apart. It changes
no default: a school can be followed, and this one is.

**Two dated worked examples, and the engine reproduces both.** The 統宗's
Kangxi case above is the only other one in this file. These are 萬曆己丑, 1589,
and the lunar dates and day pillars all come back:

| the text | the engine | the ju |
|---|---|---|
| 正月初二日庚戌, 符頭己酉, 超神, 雨水節上局 | 1589-02-16 庚戌, 符頭 1589-02-15 己酉 | 陽遁 9 上元 雨水 |
| 十月二十日甲午 大雪超神上局 | 1589-11-27 甲午 | 陰遁 4 上元 大雪 |
| 二十五日己亥 大雪中局 | 1589-12-02 己亥 | 陰遁 7 中元 大雪 |
| 三十日甲辰 大雪下局, 三局已完 | 1589-12-07 甲辰 | 陰遁 1 下元 大雪 |
| 十一月初五日己酉至初九日癸丑 大雪閏奇上局 | 1589-12-12 己酉 to 12-16 癸丑 | 陰遁 4 上元 **閏** 大雪 |
| 初十日甲寅 中局 | 1589-12-17 甲寅 | 陰遁 7 中元 **閏** 大雪 |
| 十五日己未 下局 | 1589-12-22 己未 | 陰遁 1 下元 **閏** 大雪 |
| 二十日甲子 方作冬至上局 | 1589-12-27 甲子 | 陽遁 1 上元 冬至 |

Eleven dated blocks, the leap flag included, and the day the intercalation
stops is the day the text stops it. The first row is the one that separates the
methods: on 正月初二 this engine's `chaibu` gives 陽遁 8 上元 立春 and its
`zhirun` gives 陽遁 9 上元 雨水, which is the text's, and the footnote above is
the text explaining why it expects the other to be wrong.

**Its calendar runs a day off this engine's and the method does not care.** The
text puts 大雪 on 十月二十九日癸卯 and 冬至 on 十一月十四日戊午; the sky here
puts them on 甲辰 and 己未, a day later each, and 雨水 two days earlier than the
初六 the text gives. That is a sixteenth-century 大統曆 against a modern
ephemeris and nothing else. It moves nothing, because what the rule reads is
the 符頭's distance from the solstice in whole days, and 己酉 stands nine days
before either reading of it.

**The chart under the second example, cell for cell.** 卷三 p. 22 lays the
whole board for 庚戌日戊寅時 and reads it out. Against this engine at
陰遁 4 上元 閏大雪, `centreLodging: kun`:

| what the text places | how many | agreement |
|---|---|---|
| the earth plate, 戊 in 巽 round to 丁 in 兌 | 9 | all nine |
| 旬首 甲戌 in 震 3, 值符 天沖, 值使 傷門 | 3 | all three |
| the heaven plate's stars | 8 | six, and two below |
| the eight gates, 傷門 in 艮 round | 8 | all eight |
| the eight spirits, by palace | 8 | all eight |
| 生門 on 坎 called 迫 | 1 | the engine flags 門迫 there unprompted |

Its conclusion — 「坎宮有奇門，又逢六合，正北方大吉」 — is 丙 over 辛 under
生門 with 六合 beside it, which is what the palace holds here.

**Three partings, and only one of them is the text's mistake.** After naming
six stars in the order its own turn requires, it writes 「蓬加震。任加巽。」;
the ring it has just walked puts 天蓬 in 艮 and 天任 in 震, which is where this
engine puts them, and the last two clauses are shifted by one seat. It is a
slip and not a doctrine — nothing else in the passage moves with it.

The second is 勾陳 and 朱雀 seated in a yin chart, where this engine prints
白虎 and 玄武. **The text never renames**: its yang example, on the same page,
seats 勾陳 and 朱雀 too. That is the counter-witness 《御定奇門寶鑑》 already
gives, in a second work, and it is what `spirits` carries.

The third has no parameter and is written down as owed one. Under 中宮寄坤 the
palace of 坤 holds two stems — its own 庚 and the centre's lodged 乙 — and the
text has 天芮 carry 乙 out of it to 兌, where this engine has it carry 庚 and
leaves 乙 in the centre. One heaven-plate cell, and the text's own 夾注 quarrels
with the reading rather than settling it: 「中宮天禽帶乙奇，此云天芮帶到，於理
不合。」 `centreTravel` is not this — that decides where the 值符 and 值使 are
*reported* when the count lands them on the centre, and here the instrument is
in 震. `TODO.md` § 1 carried the debt until 2026-10-16, when the
《御定奇門大全》's hour tables were read making the text's reading and not its
夾注's in 37 claims of 41; `centreStem: host` computes it since — §
"《御定奇門大全》卷五–十, the eighteen 局 hour by hour".

**The centre, and four readings each with a name on it.** 凡例 p. 一二 lists
them: 中宮寄坤 leaves the centre empty and lodges its gate and star out to 坤,
《大全》 gives it a gate of its own, 傅先生 puts every spirit and star into the
fifth, and 趙先生 reads it together with the 值使門. The compiler takes half a
position — an empty centre is 「於理終覺不安」, so 「看中宮吉凶亦自有法」, but
「又不必如《大全》所云也」. **None of the four moves the 排盤**: the ju, the
值符 and the 值使 are the same under all of them, and what changes is what is
read in the fifth palace. `centreLodging` has one implemented value and this is
the first source in the file to name three others and attribute each.

**卷十一 八門宣明克應動靜占驗 — the board named in sixty-four hexagrams.** The
chapter takes each gate over each palace and gives it a hexagram: the gate's own
trigram above, the palace's below. 杜加坎 is 渙, 巽 over 坎; 杜加巽 is 巽;
杜加離 is 家人; 杜加坤 is 觀; 景加坤 is 晉; 死加巽 is 升; 死加坎 is 師; 死加兌
is 臨; 死加乾 is 泰; 開加休 is 訟; 開加艮 is 遯; 開加巽 is 姤. Eight gates over
eight palaces is sixty-four, the centre having no gate and no trigram, so the
chapter is the whole of the 六十四卦 laid on the board with nothing left over.

**And the chapter is that whole, not a sample of it.** It runs from sheet 189 to
sheet 216 in eight sections, one to a gate — 杜 189, 景 193, 死 196, 休 199,
生 203, 傷 206, 驚 210, 開 213 — and each runs its gate over every palace, so
every one of the sixty-four is printed. **The heading this file used to give is
the wrong one**: 八門三合 is the four-line 歌 that opens the juan on sheet 189,
「八門順轉吉凶星，用法全憑生旺尋… 用與門宮三合局，三元何地不康寧」, where the
三合 is the branch triad and no hexagram is named at all. The cells begin at the
next heading. **The entries name the lower seat two ways**, by its gate and by
its trigram — 開加休 and 開加艮 stand on one page — which is one thing said
twice, each gate owning a palace.

Each entry has a fixed shape: 「X卦秉令」, then the 《象》 and the 卦辭 quoted,
then one clause of the five relations between gate and palace — 乃門生宮,
乃宮生門, 宮門比和 — then what to do under a 凶格 and whether the day favours
主 or 客, then 類神, then 克應.

**The naming is derivable and the rest of it is not, and the board carries the
first.** The hexagram is a function of two things this engine already computes,
and the relation the entry states next is the same 門宮 relation it already
reports, so the name costs a table of sixty-four glosses and no doctrine at all.
What follows the name is a reading — what the palace signifies, what will be met
at two 里 and at ten — and the engine stops at the 用神 and does not rank
palaces. `docs/refusals.md` § "What 卷十一 reads in the hexagram of a palace"
carries the second half.

**What the register has to say is how firmly the *orientation* stands, because
nothing else here is in doubt.** The arrangement of the sixty-four is the
周易's, closed and checkable by anyone: sixty-four cells, each name once, the
eight doubled trigrams on the diagonal. What this chapter contributes is which
trigram goes above — and it contributes it sixty-four times, since every cell is
printed and each names its own hexagram. Twelve have been read on the plate and
all twelve obey the rule. **Rung 4 all the same**: it is one text, and a text
that repeats itself sixty-four times is redundant about the thing in question,
which is what rung 4 says. No second work on this shelf pairs the gates this way
at all, and that is what would move it. The engine asserts every cell in
`test/hexagram.test.ts`, so a wrong orientation fails rather than prints.

**And the identifier is the ordinal, which is a first for this engine.** The
house convention is toneless pinyin, tone-numbered where two names would
collide. Six of the sixty-four collide and five come apart under a tone number;
履 and 旅 do not, being both lǚ in the same tone. The tradition's own answer is
the King Wen number — every edition prints it and every commentary cites by it —
so `label.hexagram.44` is the catalog key and the name travels from the engine
beside it. → [`docs/i18n.md`](i18n.md)

**One layer located and not read.** The eight-juan e-text carries, under a
《大宗直指》敘 the print's 篇 divisions do not reach, a 卦氣 chapter that runs
the twenty-four terms over the six lines of the eight trigrams — 立春 at 艮之
初六、六二 with 丙辰丙午 as its 納甲, 雨水 at 艮之九三、六四, and a second
series in parallel for 天地之氣 — and hangs each term's three 局 on it. The 局
numbers are the ordinary ones: 立春 八五二, 雨水 九六三, 驚蟄 一七四, the table
the engine already computes. So the chapter is an argument about why the
eighteen 局 fall where they do and not a rule that would move one of them. It
is on a typed text of unknown descent and has not been found on any plate;
recorded here as located, which is not weighed.

### 《奇門遁甲折衷》, which names the school this engine follows

《奇門遁甲折衷》 一冊, [清] 甘國壁, a manuscript copy photographed as a
black-and-white stencil: 82 sheets, **two book-pages to each**, 2339 × 1653 rgb
at 96 dpi, no text layer. Sheet 1 carries one page and so does sheet 82, so the
work is 162 book-pages, and the sheets are numbered at the foot in a modern
hand. Bought from guoxueziyuan.com 2026-09-09, which is one of two watermarks
on it — sheets in the middle of the book carry a second, a reseller's WeChat
number — so the seller's file is itself a re-upload and no 叢刊, library or
edition is named by anybody. Read 2026-09-10; `docs/provenance.tsv` has the
addresses and the sha256s.

**Sold with it is a transcription, and it is a finding aid.** 67 pages, born
digital, a real text layer of about 2 000 characters to the page, and it runs
the whole work — its first page is sheet 1's 序 and its last is sheet 82's
closing lines, 32 566 CJK characters against 162 book-pages, which is the
201 characters a page these leaves hold. What it is not is a witness: it is
signed on its own first page by nine forum nicknames — 小笨蛋學奇門, 一隻熊貓,
段段 and six more — it is in simplified characters, and it prints □ where its
transcribers could not read. So it is what `docs/scans.md` calls an extract
arriving without the OCR: it locates, and every line quoted below was read on
the plate at the sheet named beside it.

**The attribution is what this file was bought for, and it checks itself.** The
序 is autobiographical: 「乃自髫齡痛先大夫總領滇黔，遇吳逆之變殉難封疆，故一言
一動必以忠孝自矢」 (sheet 2). The father who commanded 滇黔 and died at his post
in 吳三桂's revolt is 甘文焜, 雲貴總督, dead in 1673; 甘國壁 named on the title
page is his son, 巡撫 of 江蘇 and of 雲南. The work's latest dated worked example
is 康熙十九年 (1680) and it is cast 大清為主、吳逆為客 (sheet 29). Title page,
preface and standpoint are one person, and the work is Kangxi or later. **That
is attribution and transcription at once**, which is what `docs/parameters.md`
§ "What a school value must show" asks of a school value and what no dunjia
divergence on this shelf had yet been given.

**And the first thing it does with that name is put one on the reading this
engine computes.** 卷 of 八門旋轉引證, sheet 64:

> 又顧陵岡池本理，因趙普五為死之說，訂為旋轉之盤，將中五星儀天地兩盤總寄坤二，
> 旋遊八方，不分陰陽。不知星有九必當飛九宮，門有八只可行八面。況地盤星儀是飛，
> 天盤何得用旋？地盤八門用旋，天盤安可用飛？明理者當辨之，幸勿自誤以誤人也。

That sentence names `plate: zhuan` and `centreLodging: kun` **together, as one
party's doctrine, with a person attached to it and a genealogy behind it** —
趙普's 五為死 at the root, which the same work's 論遁甲第一義 blames for the
Song's fall. Whether 顧陵岡池本理 is one name or two is not settled here and does
not have to be: 池本理 is the name the 《奇門遁甲統宗大全》 transmission is
catalogued under, this shelf holds that work four times over, and every witness
the register has for either default sits in that line of descent. **This shelf
has not checked the identification against a title page**, so it is recorded as
what 折衷 says and not as a fact about the 統宗. It does not make the defaults
wrong and it moves no rung: what it does is let them be attributed, which until
now they could not be. The passage 折衷 is
quoting is 《極深研幾賦》, and it says where its copy came from — 「自鄒生恆峰訪
來，相傳為包氏平修先生傳本」 (sheet 64).

**What it holds instead is that the stars fly and the gates turn**, and it
spends two 論 on the two halves — 一論八門旋轉不用飛布 and 一論九星飛布不用旋轉.
The 序 states the pair (sheet 2):

> 彼硬局推轉勿論已，而矯枉者不惟星飛門亦飛，以八配九參差不齊，甚至增一黃字或
> 空字而并飛九宮。誰知星本參天應九而飛，門本兩地順八而轉。

**This is not `plate: fei`, and it is the first thing on this shelf that is not
`plate: zhuan` either.** The two declared values come from the modern pair
排宮法又稱轉盤 against 飛宮法又稱飛盤, and the refused one names the family
《遁甲演義》 flies whole — the 年家, 月家 and 日家, which is why `plate` and
`system` move together. 折衷 flies the 奇儀 and the nine stars on the **hour**
board and turns the eight gates on that same board. `TODO.md`'s clause under
`plate: fei` asks for a text that flies the hour board; this is a text that
flies half of it, on a named authority and at length, and one witness to a third
arrangement declares nothing. So the clause moves and the value does not. The
gate half is argued cell by cell against both ways of flying eight through nine:
飛入中五 leaves 坤二 with no gate and is patched 「或著一空字，或增一黃字」,
超越中五 puts 杜 opposite 生 where 「古人遁法重在背生擊死…背生擊杜者則未之聞
也」, and the party holding either is 「託號留侯，冒名姜維」 — which is to say
unattributed (sheets 60–61).

**The centre's lodging arrives as four positions, and two of them are this
engine's parameter.** 一論中五寄宮 quotes 《三才發秘》 whole, sheet 43:

> 中宮則杜塞無門，則順逆飛佈之奇儀，有外宮之寄，有宮寄則有門也…時人不識其義，
> 有獨寄於坤宮者，以取坤位為土位之義；有分陰陽而寄於坤艮兩宮者，以艮為陽土，
> 陽遁寄之，又取火土長生在寅之義；坤為陰土，陰遁寄之，又取水土長生在申之義。
> 殊不知中宮之分旺四季，歷書昭然，何世人不追窮理數，竟以坤艮為中五之宮寄，
> 豈其然乎？

`centreLodging: kun` and `centreLodging: dun` in one sentence, each with the
reason it stands on, and both refused. **`dun` gains a second statement and no
adherent**: 《御定奇門寶鑑》 knew it as 一本 and preferred the other on
manuscript majority, and this names it as a party's reading and argues it down.
What the clause asks for is a lineage holding 艮, and a hostile witness is not
one. The other two positions are the work's own quarrel and not parameter
values, one work holding them: 耕山陳氏 lodges the centre in the four corners,
six terms each — 春寄巽, 夏寄坤, 秋寄乾, 冬寄艮, each derived from where that
season's earth is 旺 — and 折衷 follows 赤霆經 and 南華道人 through all eight
palaces, three terms each, 「冬至三氣皆寄坎，立春三氣皆寄艮，春分三氣皆寄震，
立夏三氣皆寄巽，夏至三氣皆寄離，立秋三氣皆寄坤，秋分三氣皆寄兌，立冬三氣皆
寄乾」 (sheet 43). It is the same operation this parameter names — the lodging
carries the gate with it, 「有宮寄則有門也」 — and 折衷 rejects the borrowed
死門 the rest of this shelf assumes, on 南華道人's authority: 「世傳五禽寄於二宮，
重借死門以配之」 (sheet 42).

**The leap block gets a third placement, and the leap itself gets a party that
denies it.** 一論正超閏接, sheet 46:

> 諸書論正受者，只知有定局而不知有活局，故其閏法定以大雪芒種兩氣中為限，詎知
> 八卦司節序，每三氣而遞變，二至二分及四立之前，曆書謂之四絕四離，遇有積餘皆
> 可置閏。惟於八際置閏，而復以丙辛日甲午時合先後多寡而參較之。

`leap: solstice`, which this engine computes, is named there as 諸書's rule.
Beside `leap: runyue` there is now a third reading — the block goes wherever the
surplus falls, at any of the eight 節 — and inside the same 論 a fourth position
that would remove the parameter: 耕山陳氏, quoted at sheet 55, 「迨後不知何人置
閏於大雪、芒種，豈二十四氣中有大雪、兩芒種之氣者乎？故奇門遁甲惟有超接之機，
而無置閏之法」. Four readings, all of them inside one work quoting three others,
so nothing moves. What it adds to the row is that the solstitial placement is
attributed to nobody by the second work in a row to look for its author.

**And it argues against 折補 by name, describing something else.** Its 捷訣 has
「漫將折補亂其機」, and the 論 says what it means by the word: 「他如折補之說，誤
以五日之中分作兩候，不循甲子符頭，但遇何時交節，即以交節之時換局」 (sheet 47).
Not reading the 符頭 and changing the 局 at the instant the term begins is
`method: maoshan` as this engine computes it, not `method: chaibu` —
[`docs/history/40-the-default-was-maoshan.md`](history/40-the-default-was-maoshan.md)
is the argument that separated them. What 折衷 itself calls 折局補局 is a third
thing again, a reshuffle of which of 孟 · 仲 · 季 takes 上元: 「或先以甲己孟日起
上元，季日為中元，而後以仲日為下元補足三元局」 (sheet 46). On the 三元 proper it
is with this engine's default and against the method it is attacking — 「甲己加
四仲日為上元，甲己加四孟日為中元，甲己加四季日為下元，此三元定局也，謂之正
局」 (sheet 45). So the seam `yuan` used to sit on is old enough to have two
names in a Kangxi manuscript, and the text is a witness that the confusion
predates the modern expositions.

**One doctrine here has no parameter at all**: 一論遁甲布奇儀一旬換一地盤 lays a
new earth plate at the head of every decade rather than once an 元, on 六戊還原
— 「滿十時而一變局」 — where the six 儀 pinned to the six 甲 give one plate for
sixty hours. It attributes the reading to 豫章張氏 and the other to 新安戴熙宇's
copies. Fifty hours in sixty stand on a different earth plate under it, which is
the largest single divergence any text on this shelf has proposed, and it is one
work; recorded as located and weighed at nothing.

**The dated examples do not check, and the one that could is the work's own.**
Four battles are cast in the 例 of 一論遁甲用日時以歲月為經年命為緯 — 漢建安十三
年's 赤壁, 建安癸巳's 龐士元, 明太祖's 彭蠡, and 康熙十九年's campaign against
吳世璠 — and they are 五符斗將 and 九星合符 boards, layers this engine does not
compute. The last is dated finely enough to check and it fails on its own terms:
sheet 29 prints 「如康熙十九年庚申歲二月建己卯二十一日辛未，在春分中候」, and
this engine puts 康熙十九年二月二十一日 at 1680-03-21 with the day pillar 辛巳,
辛未 falling on 二月十一日 ten days earlier. Neither day is 春分中元 under either
reckoning: 春分 falls 1680-03-20 and the nearest 甲己仲 符頭 is 己卯 on 03-19, so
03-21 is 上元 under 拆補 and under the text's own 超接 alike. The month pillar it
states, 建己卯, the engine reproduces. Read on the plate, so the inconsistency is
the manuscript's and not the transcription's. **Two of its 局 declarations do
check**, being the ordinary table: 「驚蟄中侯七局」 is 驚蟄 一七四 and
「小寒下元五局」 is 小寒 二八五.

**Nothing here moves a rung.** One work, however well attributed, is one work,
and every divergence it carries it carries alone or quoting a text this shelf
does not hold. What it changes is what the register can say about the values it
already refuses: three of them now have a named opponent instead of silence, and
the two it computes by default have, for the first time, somebody to be
attributed to.

### Whose each value of a 奇門 board is

Written 2026-10-07, under § "The standard, stated once". It attributes what
the sections above established and establishes nothing: no plate was opened
for it. `packages/core/src/parameters.ts` carries the same attributions as
data.

**The hour board this engine lays by default is the 《奇門遁甲統宗》's.** That
work turns the plate — 「即以天盤直符加於此宮」 — lodges the centre in 坤 twice
over, and states the 置閏 this engine computes with its block at 芒種 or 大雪.
The 折衷 says as much from outside, naming 顧陵岡池本理 for the turn and the
lodging together. So `plate: zhuan`, `centreLodging: kun`, `system: shijia`,
`method: zhirun` and `leap: solstice` are attributed to it, and the row of the
heaven plate in `sources.tsv` now stands under the values that lay it and not
under the naming of the spirits alone.

| Value | Held by | What the attribution rests on |
|---|---|---|
| `method: chaibu` | 張志春《神奇之門》 | p. 74 defines 拆補 by the term and the 符頭 at once, and sets the other two methods aside as impractical |
| `method: maoshan` | 劉文元《奇門啟悟》 (2008), 唐頤《圖解奇門遁甲大全》 (2009) | each states the rule complete with its two edge cases; the credit to the 茅山道士 is theirs and travels as theirs |
| `spirits: fixed` | 《御定奇門寶鑑》 | the eight standing in both dun |
| `spirits: baihu` | 《奇門遁甲全局》 | yang plates of 陽遁一局 with 白虎 fifth and 勾陳 sixth: three read first, eight on 2026-12-29 |
| `method: zhirun`, `leap: solstice` | 《御定奇門大全》, beside the 統宗 | its 遁甲通明鈐 states 置閏 with the block before the solstices, refuses the leap month as what places it, and works 淳祐六年 through a 閏芒種 block for block; added 2026-10-16, on the user's word |
| `spirits: huwu`, `centreStem: host` | 《御定奇門大全》 | its 卷五–十 lay the eighteen 局 hour by hour, naming 白虎 and 玄武 on yang boards and setting the centre's stem where 坤's goes; added 2026-10-16, with the same tables beside the 統宗 for `plate: zhuan`, `centreLodging: kun` and `earthPlate: yuan` |
| `centreStem: host` | 《遁甲演義》, beside the 大全 | 卷二's 刑格 and 飛干格, each worked on a board that lays only with the centre's stem carried off with 坤's: 「即得天禽為六庚下臨六己於四宮」, 「即得日干六甲下臨六庚於七宮」, read on the 四庫 plate, pp. 950–951; the 大全's 景祐秘纂 卷二 copies both cases; added 2026-10-24. On the year and the month, the tables of 遁甲集成 第三冊, whose 四局 prints 乙奇 with 坤's stem; read 2026-12-24 |
| `centreTravel: stay` | 《御定奇門寶鑑》, 《奇門遁甲統宗》 | the 值符 and 值使 read at 坤; the second in 「甲辰在中宮，寄於坤二，天禽為符，死門為使」 |
| `centreTravel: travel` | 《奇門遁甲金鏡寶鑑》 | 「符使不必寄於二」 |
| `centreLodging: kun`, `centreTravel: stay` | 《遁甲符應經》, beside the 統宗 | 「六戊在五宮，寄坤二」 on a yang board and 「直使在五宮，寄坤二西南」 on a yin one, each worked |
| `dingTomb: gen` | 《奇門遁甲統宗》, 《吉凶格解》, 《奇門遁甲秘笈大全》, 《奇門秘訣》 | 「丁奇艮宮」, in its 奇門四十格; the verse of 《御定奇門大全》卷五十八, 「更忌丁奇居艮上」, and the same verse in the 秘笈大全, 「丁奇一位臨艮上」; and 三璋 in 奇門秘訣, 「六丁星奇下臨八宮」; added 2026-10-22 |
| `yiTomb: kun` | 《奇門遁甲統宗》, 《遁甲符應經》, 《吉凶格解》, 《奇門遁甲金鏡寶鑑》 | 「乙奇坤宮」; 「六乙日奇臨二宮」, under 璋曰; 「六乙臨坤請避之」; added 2026-10-22. The 金鏡寶鑑's 卷一, 「乙二」, added 2026-10-25 |
| `yiTomb: qian` | 《奇門遁甲秘笈大全》, 《奇門秘訣》 | 「乙丙臨乾請避之」, 卷十五's verse, read on the 省思堂 plate; and 三璋's 「六乙日奇下臨六宮」, with 乙 in 二 called 非; added 2026-10-22 |
| `dayGates: shun`, `dayDun: yang` | 《寶鏡圖》 | sixty day boards, 《御定奇門大全》卷六十一–六十四: the gates turned with the sun every day and the stars the yang count on every day of the cycle; added 2026-10-22 |
| `dayDun: yang` | 《奇門遁甲統宗》 | 卷二 附日奇門起例: 「其起九星八門之法，不必復分陰遁陽遁」, then the stars from 艮八 on 甲子 forward and 休門 from 坎一 three days to a palace; read on the 故宮 plate p. 20 and the 寶鑑's p. 43; added 2026-11-02 |
| `deshi: liuyi` | 《奇門遁甲統宗》, 《遁甲符應經》, 《遁甲演義》, 《吉凶格解》 | 「乙奇加甲午甲戌　丙奇加甲子甲申　丁奇加甲寅甲辰」, the 統宗's 四十格; 「甲戌甲午乙為使…」 under 葛洪, and in the 演義 with three cases that lay; added 2026-10-22 |
| `deshi: zhishi` | 《奇門遁甲開悟之門》 | 「只要門盤是值使門，就為三奇得使」, p. 120, the author's own 初步意見; added 2026-10-22 |
| `menpo: menzhigong` | 《奇門遁甲統宗》, 《遁甲符應經》, 《奇門遁甲秘笈大全》 | 卷一 迫, eleven cells; the 符應經's thirteen cells, under a sentence naming the relation the other way; 「驚開三四休臨九…吉門被迫吉不就」; added 2026-10-22 |
| `menpo: gongzhimen` | 《吉凶格解》 | 「門迫宮制門，宮迫門制宮」, and thirteen cells on each, 《御定奇門大全》卷五十九; added 2026-10-22 |
| `stemPairs: jinhan` | 《金函玉鏡奇門遁甲秘笈全書》 | 卷二 十干克應訣, the eighty-one set out as its own, read at pp. 30–32 of the 1996 print; added 2026-10-16 |
| `stemPairs: xianji` | 《奇門仙機》, in 《御定奇門大全》 | the 干論 of 卷十四 and 卷十六, seventy-seven cells read on the plate; added 2026-10-25 |
| `dingTomb: qian` | 《遁甲符應經》 | 「六丙月奇、六丁星奇在六宮」, under 璋曰, in both copies; and a third copy in the 大全's 景祐秘纂 卷二, 「六丙月奇臨六宮六丁星奇臨六宮」 with a case laying 丁 in 六, read 2026-10-24. 《奇門遁甲金鏡寶鑑》卷一, 「三奇入墓不可為乙二丙丁到六宮」, read on the plate 2026-10-25 |
| `leap: runyue` | 《奇門遁甲金鏡寶鑑》 | states the placement, works it twice by date, rejects the solstitial one. A work arguing its own reading is its own line; computed since 2026-10-30, the anchor the engine's (§ "`leap: runyue`, built on 《金鏡寶鑑》 alone") |
| `spiritSeat: tianpan` | 《奇門遁甲統宗》, 《御定奇門大全》 | 卷二's 小值符加大值符法, 「以最上盤之值符加於九星值符所臨之宮」, and 38 of the 39 spirit claims of the 大全's 卷五–十 that tell the seats apart; added 2026-10-20 |
| `spiritSeat: yinshi` | 《奇門秘訣》 | its commentary on the 煙波釣叟歌, 《御定奇門大全》卷四十七: 「如遇己庚辛壬癸五時為陰者，看地盤直符坐何宮，即於何宮起直符」; added 2026-10-20 |
| `centreLodging: dun` | 《漢陰居士歌》 | 「任生艮土寄陰禽…坤寄陽禽」, and a 陰遁三局 board worked on it, 《御定奇門大全》卷五十三; added 2026-10-20, with 《御定奇門寶鑑》 beside it as the reporter |
| `strengths: star` | 《奇門遁甲金鏡寶鑑》卷之四 | tabulates the five states outward from each of the nine stars |
| `system: rijia`, `yuejia`, `nianjia` | 《遁甲演義》, 《奇門遁甲統宗》 | each states the three families; they part on the 年家's three 元 and on the 月家's, which is two readings each and two values of `yearYuan` and of `monthYuan` |
| `system: yuejia` | 《奇門法竅》 | 論月奇法, the month's twenty years of each 元 enumerated and 「其飛布天地二盤之法與年奇同」; added 2026-11-08 |
| `monthYuan: ziwu` | 《奇門遁甲統宗》, 《奇門法竅》 | the 統宗's 附月奇門起例, 「甲子至戊辰…為上[元]二十年用陰遁一局　己巳至癸酉…為中元二十年用陰遁四局　甲戌至戊寅…為下元二十年用陰遁七局」, 故宮 p. 20; the 法竅's 論月奇法 enumerating the same spans; added 2026-11-08 |
| `monthYuan: yinshen` | 《遁甲演義》 | 「甲己遇四孟為上元。在一宮起甲子。甲己遇四仲為中元。在七宮起甲子。甲己遇四季為下元。在四宮起甲子」, on the 四庫 plate; added 2026-11-08 |
| `monthYuan: yiqisi`, `monthTurn: jiazi` | 《月家奇門定局》 | the month's tables of 遁甲集成 第三冊, pp. 1182–1203: the three 局 stated before each 元 and laid under it, and 「康熙二十七年戊辰十一月甲子交二十八年己巳中元符頭」, p. 1187; added 2026-12-24 |
| `dayRest: kan` | 《金函玉鏡奇門遁甲秘笈全書》, 《奇門遁甲統宗》, 《寶鏡圖》, 《日家奇門》 | the 定局's rows from 「甲子乙丑丙寅…休坎」; the 統宗's 「甲子日休門起坎一」; and both sets of tables; added 2026-12-24 |
| `dayRest: siqi` | 《金函玉鏡奇門遁甲秘笈全書》 | 大八門逐日出行訣, 卷十八 pp. 372–373, six verses, with a second copy in 遁甲集成 第三冊 pp. 1218–1221; added 2026-12-24 |
| `xishenHour: wuhu` | 《協紀辨方書》 | 卷七 leaves 二十一 and 二十二, 「甲己日艮方寅時」 and its reason, 「喜神者見丙也」; added 2026-12-24 |
| `xishenHour: wushu` | nobody read; reported by 《協紀辨方書》 | 卷七 leaves 四十七 and 四十八, from the 神煞起例: 「以五鼠遁取日干遁支…得丙丁則為喜神」; added 2026-12-24 |
| `spiritPhase: taiyinshui` | 《奇門旨歸》 | 卷一 leaf 五, 九神五行, 「太陰水」, in a list copied from the 秘笈大全's: an exception, § "The phases of the eight spirits"; added 2026-12-24 |
| `yearYuan: yisiqi` | 《遁甲演義》, 《奇門遁甲統宗》 | 「上元六十年以陰遁一局加之，中元六十年以陰遁四局加之，下元六十年以陰遁七局加之」, on the 四庫 plate; the 統宗's 附年奇門起例 in the same order, 故宮 p. 19; added 2026-11-05 |
| `plate: fei`, `centreLodging: dunni` | 《奇門法竅》 | the earth plate carried whole and the gates carried over the eight, stated in 卷二 and 卷五, drawn on 36 boards and tabulated over 1080 hours, every printed board lodging 「中五寄艮」 under 陽 and 「中五寄坤」 under 陰; § "《奇門法竅》: the hour board flown whole, stated, drawn and tabulated"; added 2026-11-05 |
| `gateSeats: eight`, `spiritRing: eight` | 《奇門法竅》 | 「陽遁休死傷杜開驚生景，順飛八宮，不入中五」 and 「八神不用飛宮」, 卷二 論直使 and 論八神, on every drawing of 卷五; added 2026-11-06 |
| `gateSeats: nine`, `spiritRing: nine` | 《奇門遁甲鳴法》, 《奇門旨歸》 | the 鳴法's 「八門休死傷與杜，五開驚生景俱足」, 「直使為五人罕知」 and 「九神…陽遁順飛，陰遁逆飛」, worked on two drawn hours; the 旨歸's 1080 drawn boards, 中 the ninth gate and 太常 the sixth spirit; § "《奇門旨歸》: the 鳴法's board, drawn for all 1080 hours"; added 2026-11-06 |
| `yearYuan: yiqisi` | 《年家奇門定局》, 《御定奇門大全》 | the tables of 遁甲集成 第三冊, 「以一七四為法」, pp. 1160–1179, which the engine lays (2026-12-24); the 大全's 奇門古本, 卷二十九 sheet 682, working 順治五年 on it; added 2026-11-05 |

**`centreLodging: dun` is reported, not held, and the two reports do not
describe one reading.** This paragraph said on 2026-10-07 that they agree on
what the reading is and that the value is computable on them. It was wrong,
and the quotations above are what show it.

| Reported by | Yang | Yin | In its own words |
|---|---|---|---|
| 《御定奇門寶鑑》, 卷一 釋虛中合宮 and 卷二's note in both copies | 坤二 | 艮八 | 「陽局中五寄於二，陰局中五合於八」; 「一本陰遁寄艮，陽遁寄坤」 |
| 《奇門遁甲折衷》, quoting 《三才發秘》 | 艮八 | 坤二 | 「以艮為陽土，陽遁寄之…坤為陰土，陰遁寄之」 |

Both divide the lodging by the dun between the same two palaces, each gives
its derivation, and they assign the palaces the opposite way round. The value
as `docs/parameters.md` declares it — 陽遁寄二 · 陰遁寄八 — is the imperial
print's, so that print alone is named as reporting it. What the 折衷 reports
is a different lodging by dun.

**So the value is not computable under the rule that admits a reported
reading**, which asks that the reports be enough to reconstruct it without
contradiction. Each report is whole and coherent taken alone. Taken together
they leave it open whether two practices existed or one was misreported by
one of the two texts that reject it, and nothing on the shelf decides that.
It stayed declared and refused on that day's reading, and the reverse
lodging recorded with no parameter. **Decided since**: each report is whole
taken alone, so each is a value of its own and both are computed — the
imperial print's as `centreLodging: dun`, the other as `centreLodging: dunni`.
**And `dun` is held since 2026-10-20**: 《漢陰居士歌》, printed in 《御定奇門大全》
卷五十三, states it as its own rule and works a board on it, so the holder takes
the reporter's place. See § "《御定奇門大全》卷四十九–五十七".
On the same day's first reading the transcription sold with the 折衷 has its 赤霆經 commentary put
it on a 《元經》 — 「元經又謂陽遁寄艮，陰遁寄坤」 — which is a lead until the
plate is read, and would be a holder if it reads so.

**One default is not yet attributed.** `earth: quarters` is computed by
default with no entry naming a text for it. **The other side of it has a
holder since 2026-10-07**: 《大六壬精解》, printed p. 214, in the section 雜狀課,
read on the plate — 「惟土守中宫，分旺四季，每季前各旺十八日，总七十二日，合而成
岁」. Earth is 旺 for the eighteen days before each season opens, seventy-two
in the year, which is `earth: eighteen`. It is a 六壬 text speaking of the
phases and not of a board, and by § "What a value named for a school must
show" that is a witness here. The value was refused that morning for want of the instant a season ends, which a
moment did not carry, and is computed since: the moment now finds the 節 that
closes its month when this reading asks for it, and earth takes the eighteen
days before it strikes, to the instant. `spirits: dun` and `strengths:
season` were the other two until the plate was read; see below. `earth: eighteen` is
unattributed as well, having no text; `plate: fei` on the hour board has one
since 2026-11-05, 《奇門法竅》, and is computed on it (§ "《奇門法竅》:
the hour board flown whole, stated, drawn and tabulated").

**Owed a declaration**, each on the 折衷, each waiting on its chapter being
read on the plate where only the passages quoted in the section above have
been:

- **the stars and the 儀 flown and the gates turned**, on the hour board: a
  third value of `plate`, argued from 《極深研幾賦》;
- **a new earth plate at every decade**, 六戊還原, which the 折衷 puts on
  豫章張氏: a parameter of its own, and the row of the earth plate reads
  `recorded` until it has one;
- **the centre lodged through all eight palaces**, three terms to each, and
  **through the four corners**, six terms to each: two further values of
  `centreLodging`, the first on 赤霆經's commentary and 南華道人, the second on
  耕山陳氏.

**Recorded, with no parameter.**

- **The 值使 taken from the earth plate or from the heaven plate.** The
  transcription of the 折衷 has it choose between the two by the matter asked,
  and a choice keyed to the matter is not one this engine makes.
- **The leap block at any of the eight 節**, which asks for a judgement
  between a surplus and a shortfall.

Two more stood here until 2026-10-16 and are computed since, on the
《御定奇門大全》's hour tables: which stem a star carries off 坤 when the centre
is lodged there, now `centreStem`, and 白虎 fifth and 玄武 sixth in both dun,
now `spirits: huwu`. § "《御定奇門大全》卷五–十, the eighteen 局 hour by hour".

### The 折衷 on the plate, chapter by chapter

Read 2026-10-07, on the sheets named, each sheet two book-pages with the right
one first. The transcription sold with the manuscript located every passage
and none is quoted from it. Five things were asked.

**Whose the naming of the middle pair by the dun is.** Sheet 79, left page, in
一論八神順逆. A question is put — 「或有去朱雀用玄武，去白虎用勾陳者，又安據
乎」 — and answered from 來子授書: 「玄武與朱雀同宮者，丁與壬合也；白虎與勾陳
同宮者，乙與庚合也。此為太極盤，故陰陽順逆從此分焉」. Then the two rosters, set
out as lists:

> 陽遁順行　前一螣蛇　前二太陰　前三六合　前四勾陳　前五朱雀　後一九天　後二九地
> 陰遁逆行　前一螣蛇　前二太陰　前三六合　前四白虎　前五玄武　後一九天

That is `spirits: dun` entire: 勾陳 and 朱雀 walking forward under yang, 白虎
and 玄武 walking back under yin. The 折衷 holds it and names its ground, so the
value has a holder for the first time and the declaration names this work. The
last seat of the yin roster runs off the foot of the page and was not read.

**Whose the lodging by dun is, the other way round.** Sheet 41, left page, the
opening of 一論中五寄宮, quoting a commentary on the 赤霆經:

> 赤霆經註釋曰：中五寄門，世傳專寄坤二，謂土長生於申也，謂坤為土德之厚也，似無
> 陰陽之別也。元經又謂陽遁寄艮，陰遁寄坤。

So the reading that sends a yang board's centre to 艮 and a yin board's to 坤
is put on a named work, a 《元經》, by that commentary, two sheets before the
《三才發秘》 passage reports the same assignment of a nameless «有…者». Two
reports inside one manuscript, agreeing with each other, and one of them
naming who says it. Against them stands the imperial print's 一本, the other
way round and on a derivation of its own. **This does not reconcile the two
readings; it makes them two.** The one the 折衷 reports has a holder named at
one remove. The one `centreLodging: dun` declares has a variant copy and no
name. Neither is computed here. **Both are computed since 2026-10-07, and `dun` has a name
since 2026-10-20**: 《漢陰居士歌》, § "《御定奇門大全》卷四十九–五十七".

**The lodging through eight palaces, as a table.** Sheet 44, right page:

> 善乎解赤霆者乎，曰：中五之寄隨時而轉，故冬至三氣皆寄坎，立春三氣皆寄艮，春分
> 三氣皆寄震，立夏三氣皆寄巽，夏至三氣皆寄離，立秋三氣皆寄坤，秋分三氣皆寄兌，
> 立冬三氣皆寄乾，立寄宮之定衡也。

Eight rows, none to supply. Sheet 42 says what the lodging carries with it:
「如在冬至、小寒、大寒三氣則寄休門，夏至、小暑、大暑三氣則寄景門之類，所為隨
局更使也」 — the centre takes the gate of the palace it lodges in, where the
rest of this shelf has it borrow 死門. The four-corner lodging is the same
sheet 43 the section above quotes.

**A new earth plate at every decade, stated twice and agreeing.** Sheet 18,
left page, in the chapter of that name, lays two decades out hour by hour:

> 如甲子連戊在坎一，則乙丑連己在坤二，丙寅連庚在震三，丁卯連辛在巽四，戊辰連壬
> 在中五，己巳連癸在乾六，庚午連丁在兌七，辛未連丙在艮八，壬申連乙在離九，癸酉
> 連戊復還本位，又與甲同在坎矣。如甲戌連戊在坤二，乙亥連己在震三，丙子連庚在巽
> 四，丁丑連辛在中五，戊寅連壬在乾六，己卯連癸在兌七，庚辰連丁在艮八，辛巳連丙
> 在離九，壬午連乙在坎…

and sheet 66, left page, in the chapter on the flying stars, states the second
of them as a plate: 「如陽遁一局第二旬首甲戌在坤二宮，即從坤二上起甲，逆宮而
佈：乙奇在坎一，丙奇在離九，丁奇在艮八，癸在兌七，壬在乾六，辛在中五，庚在巽
四，己在震三，戊又在坤二宮矣」. Palace for palace the two agree, which is a
text checking itself across forty-eight sheets. The plate of each decade is
the ordinary layout begun from the palace that decade's 甲 stands in.

**And whose it is, which the plate says more plainly than the survey did.**
Sheet 18, right page: the copies of 新安戴熙宇 「皆以後五甲復用前甲之地盤」, and
豫章張氏 alone doubted it. What 張氏 left is a phrase — 「滿十時而法變」 — and
the author says in as many words that he is building on it: 「即使書中並無此例，
猶當推詳古人立法之原而以義起」. The enumeration is 甘國壁's own, argued from a
hint. A work arguing its own reading is its own line, and that is what this
one is; it is not 張氏's table.

**What the engine computes from these sheets, since 2026-10-07.**

| Value | What it lays | Held or reported |
|---|---|---|
| `centreLodging: bajie` | the centre read in the palace of the 節 in force, taking its gate | held by the 折衷, on 赤霆經's commentary and 南華道人 |
| `centreLodging: siyu` | the centre read in the corner of the season | reported by the 折衷 from 《三才發秘》, as 耕山陳氏's, and found too narrow |
| `centreLodging: dunni` | 艮 under yang, 坤 under yin | held by 《奇門法竅》 since 2026-11-05, and reported by the 折衷 as a 《元經》's |
| `centreLodging: dun` | 坤 under yang, 艮 under yin | held by 《漢陰居士歌》 since 2026-10-20, and reported by 《御定奇門寶鑑》 as a variant copy's |
| `earthPlate: xun` | the ordinary layout begun from the palace the decade's 甲 stands in, 甲 concealed under 戊 | held by the 折衷, as its own |

The term a lodging is read off is the one the ju was taken from, so that the
two follow the same 氣; the text says «the three 氣 of 冬至» and no more. Under
`earthPlate: xun` everything else on the board is laid 「仍照常例」: the chief
star and the chief gate are the ones the 元's plate gives, and what moves is
the stems of the plate and so where the chief lands.

**The flight, `plate: xingfei`, since 2026-10-07.** Three sheets give it, and
between them they leave nothing to supply for a yang board.

- **Sheet 67 gives the direction**: 陽遁順飛, 陰遁逆飛.
- **Sheet 24 gives what flying is**, where it flies a 值符 both ways to find
  the 合符. Forward, 「一加五、二加六、三加七、四加八」; back, 「九加五、一加四、
  二加三、三加二」. Each star is named by its own palace and carries that
  palace's stem, and the nine are counted through all nine palaces, the centre
  one of them.
- **Sheet 22 works two hours of 陽遁一局**: 「如陽遁第一局甲子日丙寅時，直符加
  艮八宮為龍返首」 and 「又如乙丑時乾六宮丁加癸為雀投江」.

So the 值符 is set on the palace the hour's stem holds on the earth plate, as
it is on a turning plate, and the eight others follow it in the order of their
own palaces, each with the stem of its own. The engine reproduces both worked
hours — 天蓬 on 艮八 with 戊 over 丙 and 青龍返首 named; 丁 over 癸 in 乾六 and
朱雀投江 named — and `test/lodging.test.ts` asserts them. The second is the one
that tells the arrangements apart: a turning plate has no 丁 over that palace
at that hour.

**The yin flight, read again on 2026-12-24.** Two yin cases stand in the work,
and this section had said there was none.

- **Sheet 28 flies the stars back because the 遁 is yin.** The case of 彭蠡 is
  「秋分上局為陰遁，主將逆飛」, and its star is set in the centre and flown:
  「以震三移入中宮逆飛，三加五、四加四、五加三、六加二、七加一，尋得原主將艮八
  白臨離九宮」. `flownPlates` lays those six under yin. The earth plate carried
  whole, which is `plate: fei`, lays 四加六 and 五加七.
- **Sheet 37 works the 直使 of a yin hour**: 陰遁九局 丙午, 甲辰 in 中五 lodged in
  坤二, 「故以死門為直使，遁得丙午時落在震三宮」. The engine puts 死門 on 震三.
- **Sheets 67 and 68 say what decides it**: 「陽遁主順飛而儀順奇逆…陰遁主逆飛而儀
  逆奇順」, against those who turn the flight by the star's own yin or yang. The
  plate has that view as 「蓬任沖輔四陽星為直符，在陽遁中固順飛，在陰遁中亦順飛也」;
  the transcription sold with the facsimile prints 亦逆飛 there, and is wrong.

`test/lodging.test.ts` holds both cases. So the drawings of the 《奇門法竅》,
which carry the plate whole under yin, are another line's board and no longer a
lead against this one.

**What the sheets do not give, stated so that it is not read as given.** No
yin hour is worked with its stars: sheet 28 flies them for the 將星, where the
guest's flight goes the other way in the same case, and sheet 37 gives the gate
alone. The rung stays. And the spirits are not flown by anything read: the rosters
the work prints are of eight, so they are laid round the ring from where the
值符 lands, and from the centre's lodging when it lands on the centre. Nothing
that runs lays this board, so the agreement is with the text and with nothing
else.

**These are the 折衷's readings one at a time, and that work holds them
together.** It lodges the centre by the eight 節 *on* a board whose stars fly
and whose earth plate is the decade's. Laid one by one over a turning plate
they are combinations no text lays, and the line under the board says so.

**One character was not read**: the 坎 after 壬午連乙在, in the second decade,
is under a tear and is supplied by the sequence and by sheet 66.

**The states of the nine stars, as a table.** Sheets 72, left page, and 73,
right page, read the same day in a second sitting. Under the heading 校正九星
休旺圖 the columns are 春 · 夏 · 季 · 秋 · 冬 and there is a row to a star:

| | 春 | 夏 | 季 | 秋 | 冬 |
|---|---|---|---|---|---|
| 天蓬, 水 | 休 | 廢 | 沒 | 相 | 旺 |
| 天芮 · 天禽 · 天任, 土 | 沒 | 相 | 旺 | 休 | 廢 |
| 天衝 · 天輔, 木 | 旺 | 休 | 廢 | 沒 | 相 |
| 天心 · 天柱, 金 | 廢 | 沒 | 相 | 旺 | 休 |
| 天英, 火 | 相 | 旺 | 休 | 廢 | 沒 |

Each star is weighed by the season against its own phase: 旺 in its own
season, 相 where the season generates it, 休 where it generates the season,
廢 where it controls the season, 沒 where the season controls it. **That is
`strengths: season` cell for cell**, under two other names — 廢 where this
engine prints 囚, 沒 where it prints 死 — and a difference in a name is a
variant the register records and not an option. The chapter is written
against the other reading, which it puts on a 《三元經》 and its commentators:
「則其父為休，而又改作旺，亦已誤矣」. So the default has a holder, for the nine
stars; the declaration names the 折衷, and what it says of the gates is not
in this table. The last two cells of 天蓬's row are under a blot and are read
by the rule the other eight rows keep.

**The 值使 by the matter asked.** Sheet 63, right page, as the transcription
had it: 「凡國家舉動，如兩軍對壘、列陣交鋒、坐作進退等事，皆為出奇制變，當從天道
變化而推，合用天盤直符宮上門使一時一易者為是」, against the earth plate's gate
held for ten hours in ordinary undertakings. A board that turns on what is
being asked is one this engine does not lay, and the divergence stays recorded
with no parameter.

### 《遁甲符應經》 in three copies, and what its 卷上 says

**The volume attribution carried open above is closed, and both voices were
right.** 《遁甲集成》第一冊 pp. 385–490 is the work in 三卷 under its own 目錄,
as the series' 總目錄 says; 第三冊 p. 1136 is also headed 遁甲符應經 on the
plate, with a note in small characters under the title, 「此本式局其中用法自合
超宮異所」, read 2026-12-24 at the limit of the scan and not construed, and it opens on the same three sections — 遁甲總序, 造式法, 九星所直 —
before parting company at 八門, where 第三冊 goes to a 方位所屬五行歌 and a
diagram and 第一冊 to 推八節以主卦為初直第五. **So 第三冊's leaves are the
opening of the work set at the head of something else**, which is what the
總目錄's 《奇門遁甲》 is, and a citation of the clause at 第三冊 p. 1137 names a
copy of it and not the wrong book. A third copy arrived unlooked for:
《御定奇門大全》 gives the work its 卷二十五 to 卷二十七, on sheets 589 to about
657 by the 版心, which reads 遁甲符應經 and the leaf. The first eighteen
sections of 卷上 were read in 第一冊 (pp. 395–407, at the file's native 200 dpi)
and in the 大全 (卷二十五 leaves 1–11, sheets 589–598, with crops at 200) on
2026-10-08, and this section is about those. 卷上 runs on to p. 425; the rest
of it, 卷中 and 卷下 are the section after this one.

**The clause the 寄宮 row quotes collates across all three, and no copy puts a
condition on it.**

| | 九星所直 |
|---|---|
| 第三冊 p. 1137 | 五在中央者，土火之子、金之母，所寄理於西南坤之位也 |
| 第一冊 p. 396 | 凡五在中宮，中宮者土，火之子、金之母，所寄理於西南坤之位也 |
| 《大全》卷二十五 leaf 2 | 五在中央者土，乃火之子、金之母，寄於西南坤之位也 |

Three wordings of one sentence, which is a text settled and no rung moved.

**二遁直符合於中宮 is not a second reading of the centre.** It was listed as
one from the 目錄 alone. The section, in the 大全's wording, leaf 8:

> 合于中宮者，謂陽遁陽使，冬至上元甲己日夜半生甲子，初起一宮，順行歷五時至戊
> 辰，在五宮；陰遁陰使，夏至上元……初起九宮，逆歷五時至戊辰，亦在五宮，故合
> 於中宮也。

The 值使 of 陽遁一局 and of 陰遁九局 both stand on 五 at the fifth hour: an
observation about two counts meeting. 第一冊 p. 402 has it under 「洪曰」 with the two halves tangled. The
next section but one says what is done about it — 「凡直使在五宮，主客勝負難分，
是為凶時，故避五也」, both copies — which is an hour avoided and not a gate
borrowed. Nothing here lodges the 使 anywhere.

**九星休旺 is where the verse's arrangement comes from, and the work puts it on
a 《三元經》.** 第一冊 p. 404; the 大全 numbers it 第十七, leaves 9–10:

> 三元經曰：九星休旺者，謂九星各旺於我生月，相於同類月，死於生我月，囚於官鬼
> 月，休於才月。假令天蓬水星，旺於寅卯月，相於亥子月，死於申酉月，囚於四季
> 月，休於巳午月。日時同。

The 大全 writes 妻財月 for 才月, glosses 官鬼 and 妻財 in small characters and
repeats 四季月 across a line break; otherwise the two agree. **This is the
arrangement of the 煙波釣叟歌's couplet stated as a rule with its source
named**, and 《奇門探索錄》's 釋九星休旺 is this passage nearly word for word,
as its 釋陰陽二遁 is the section quoted above. So the section below, which
counts the verse's arrangement three times on this shelf, is counting one
doctrine with a name: the 《三元經》 the 折衷 argues against and 紀大奎 sets
beside the 通書. And 「日時同」 is the phrase 《金鏡寶鑑》 closes its own, other
rule on — 「日時皆同」 — so the 寶鑑's sentence has this one's frame and two of
its states changed, which is as far as a comparison of two sentences goes.

**超神接氣折局補局第九 states 拆補 with a case, in both copies.** 第一冊
p. 400:

> 假令甲己之日，季局第二十日乙庚遇立春，便使立春下局，只得四日，至十五日甲己，
> 却補足下局，共五日六十時足。其雨水氣准此。此拆補局超接之氣明矣。

The 大全, leaf 4 verso, reads 第二日 for 第二十日, which is the reading the
arithmetic wants, and 此折局補局超神之氣明矣. A term arriving on the second day
of a 下元 block takes that block's four remaining days as its own 下局, and a
fifth day is made up when the 下元 comes round again fifteen days on: the 局
follows the term in force and the 元 follows the 符頭, cut where the term
strikes. **That is `method: chaibu` as `ju.ts` computes it**, in a work with a
named author and an imperial preface, where the declaration names one modern
manual. It is one sentence and a case, read in two copies of one text; whether
it is put beside 張志春 in the declaration is a change to what a board says of
itself and is not made by this entry.

**And the 大全's copy of that section is longer by two centuries.** After the
sentence above it defines 超 and 接 by the 符頭 arriving before or after the
term, works both — 「如淳祐六年丙午，前四月十三日壬申交立夏節，而本月初五日甲
子已到」 and 「淳祐七年丁未二月二十三日雖交清明節……二十五日方是己酉」 — and
then states an intercalation: 「超神不過十日，遇芒種大雪超過九日必置閏也」,
worked for a 丙戌 year. 淳祐 is 1241 to 1252 and the 景祐 commission the
preface names is two hundred years before it, so this is matter added to the
work in the recension the 大全 prints, and 第一冊's copy does not have it. The
engine puts 己酉 on the twenty-fifth of the second month of 1247 and the 清明
two days before the text's, which is the gap between a term cut by the Sun's
longitude and one cut by equal division; for 1246 its lunar day is one off the
text's. Neither was checked against a table of the calendar then in force.
**So `leap: solstice`'s placement has a thirteenth-century statement on this
shelf**, in a copy of one work, beside the Ming and Republican ones already
weighed; the count behind that value is the count of works, and this is one.

Last checked 2026-10-08.

### 《遁甲符應經》 from 三甲 to its 後序: the rest of 卷上, 卷中 and 卷下

**The work is now read whole in 第一冊, and 卷上 is half again as long as the
entry above took it for.** The 目錄 (pp. 389–393) gives 卷上 thirty-odd
sections, and it closes on 「遁甲符應經卷上終」 at p. 425; 卷中 opens at p. 427
on 釋天遁第一 and 卷下 at p. 449 on 十干人君所利. Pp. 408–490 were read on
2026-10-08, every sheet at 110 dpi and the passages quoted below again at the
file's native 200. In the 大全 the same matter is sheets 599 to about 657; it
was located on contact sheets and read at 85 dpi where a passage is set
against it — sheets 607, 615–620, 631 and 637 — and nowhere else.

**The two copies are two recensions from 卷中 on, and the juan are cut in
different places.** 第一冊's 卷中 goes heading by heading — 三奇入墓, 六儀擊刑,
太白入熒惑, 青龍回首, the 格 of 六庚 one by one — each under a 洪曰, a 璋曰 or a
湯曰 and most with a board worked. The 大全 keeps 釋天遁第一 to 人遁第三 and
then sets a list in their place, 奇門四十格第四, on leaves 2 to 7 of its
卷二十六: one line an entry, the worked boards mostly gone, and entries
第一冊 has no heading for — 神遁 · 鬼遁 · 風遁 · 雲遁 · 龍遁 · 虎遁, 小格,
六儀受制, 尺寸高低. Its tail carries 三奇入墓, 六儀擊刑, 六儀受制, 天網四張 and
尺寸高低, which are entries of the 統宗's 四十格 as the sections on that work
record them. And the 大全 carries the work's 卷下 on
into its own 卷二十六 as far as 三勝宮第四, opening 卷二十七 on 五不可擊第五.
**So what the 大全 adds in 卷中 is matter added to the work**, as its 淳祐
passage in 卷上 is, and a line of that list is the list's and not the 景祐
text's.

**The work closes on a 後序 dated 永樂十二年**, in 第一冊 alone, pp. 489–490:
written 「永樂歲在甲午孟秋」 by a 欽天監五官司曆, on the occasion of the work
being cut again. The preface that opens the 大全 carries the same year. Whether
that preface is this one's sibling was not looked at; it is a lead on what the
大全 was compiled from and nothing rests on it.

**門迫 is printed with all thirteen cells, in both copies.** 第一冊
pp. 418–419:

> 經曰：宮制其門，是為門迫；門制其宮，是為宮迫。若吉門被迫則吉事不成，凶門
> 被迫凶災尤甚。假令開門臨三宮四宮，休門臨九宮，生門臨一宮，景門臨七宮六宮，
> 此為吉門被迫，吉事不成；若傷杜門臨八二宮，死門臨一宮，驚門臨三四宮，此為
> 凶門被迫，凶災尤甚。

The 大全, 門迫第三十, 卷二十五 leaf 19 on sheet 607, has the same cells —
景門臨六七宮, 傷門杜門臨二八宮 — and 凶禍 for 凶災. Two metal gates on two
wood palaces, water on fire, 生門 and 死門 on water, fire on two metal palaces,
two wood gates on two earth palaces: thirteen, which is what `menpo` derives
and two more than 《統宗》卷一 prints. The two lines that list was judged to
have dropped, 傷門臨二宮 and 景門臨七宮, are here. **The sentence above the
cases names the relation the other way round from the cases under it** — the
palace controlling the gate is 門迫 and the gate controlling the palace 宮迫 —
and both copies read so; every cell that follows is a gate controlling its
palace and is called 門被迫. The engine follows the cells. The 大全's list has
the same relation a second time as 六儀受制, leaf 7 on sheet 620, with the
phase written beside each — 休門加離 水克火, 傷門加坤艮 木克土 — and without
杜門, which makes eleven.

**三奇入墓 buries 丁 in 乾 with 丙, where `TOMB` follows the 統宗 and buries it
in 艮.** 第一冊 p. 429:

> 洪曰：三奇入墓者，謂乙未時為日奇入墓，乙為日奇，木墓在未，故為日奇入墓；
> 丙戌為月奇入墓，丙為月奇，火墓在戌，故為月奇入墓。璋曰：三奇墓者，謂六乙
> 日奇臨二宮，六丙月奇、六丁星奇在六宮，是三奇入墓也。

The 大全's list, leaf 5 on sheet 618: 「乙臨二宮，丙丁臨六宮」, and then the
two hours. So 乙 in 坤 and 丙 in 乾 stand in a second work, which is the half of
the table that parts from the twelve stages; and 丁 goes with the phase it
shares with 丙 and not to 丑. That is a second reading of one cell of four,
held by a named voice in a work with a title page, in two copies that agree:
attribution and transcription, which is what a value must show. It is
`dingTomb: qian`, declared and computed, and the 統宗's cell is `dingTomb:
gen`, the default. The value is named for the palace, since neither text
gives 丁 a reason of its own — the 符應經 argues 未 for wood and 戌 for fire
under 洪, about the hours, and under 璋 only says where. **And the
passage carries a second thing under the same name**: an hour that is the
tomb of its own stem, 乙未 and 丙戌, which the 統宗's list files apart as 時墓.
The engine computes the palace and not the hour.

**A second work buries 丁 in 乾, bound in the volume the 統宗 is in, and the
統宗 itself buries 乙 there once.** Both were located by a textual note in a
modern Italian manual, which is a finding aid like every extract here, and
read on the plate of 故宮珍本叢刊 第426冊 on 2026-10-25. 《奇門遁甲金鏡寶鑑》
卷一, series p. 269:

> 三奇入墓不可為，乙二，丙丁到六宮。戌為窮火，丑為窮金，窮即墓也……故丁不墓于丑而亦墓于戌

It is not the 符應經 in another copy: the words are its own, and it gives 丁 a
reason the 符應經 does not, 戌 as the 窮 of fire. So two works carry 丁 in 乾,
each a check on the other's transcription of the cell, and `dingTomb: qian`
moves from rung 5 to rung 2. The 金鏡寶鑑 holds `dingTomb: qian` and `yiTomb:
kun`. Its 卷一~卷四 were swept whole before this, and the cell was not taken
from them then: the register's sentence that the work has «none for 入墓» was
true of its 卷之四 and not of the work.

The 統宗's 卷十一 gives 乙 two palaces two pages apart. Series p. 148:

> 入墓丁艮乙丙乾，所謀吉事一無成。……故乙丙到乾為墓，丁陰火長生在酉墓于丑，故丁到艮為墓。

and series p. 150, 「三奇入墓者，乙奇到坤，丙奇到乾，丁奇到艮」, which is its
四十格's 「乙奇坤宮」 again. One work divides on 乙 inside one juan, as 吉凶格解
does between its entry and its summary. It stays a holder of `yiTomb: kun`,
by the 四十格, and is not named a holder of `qian` as well: a text named for
both values of one axis would lay every combination of the board, which says
nothing about any of them. No rung moves: the verse family behind `yiTomb:
qian` has a third statement, inside a work that contradicts it two pages on.
The simplified transcription on the shelf has one more paragraph,
「乙木到坤、丙丁火到乾，皆為入墓」 followed by 丁 in 艮; it was not found on the
leaves of 卷十一 read for this, so it stays a location and not a reading.

**The 歌's own line on the tombs has three recensions, and they part on the
palaces.** Read on the plate 2026-12-24
(`texts/qimen/tongzong-ge/`, `texts/qimen/miji-juan1/`):

| Printed in | The line | 乙 | 丙 | 丁 |
|---|---|---|---|---|
| 《統宗》卷一 奇門秘訣總賦, 故宮 series p. 8 and 遁甲集成 第六冊 p. 2816 | 「乙日那堪見未時，丙丁入火火墓戌…更嫌六乙來臨二，丙丁臨六亦如之」 | 二 | 六 | 六 |
| 《秘笈大全》卷一 煙波釣叟歌, 省思堂 p. 33 | 「甲日那堪見未宮，丙奇屬火火墓戌…更兼乙奇來臨六，丁奇臨八亦同論」 | 六 | 戌 | 八 |
| 奇門總括, 《御定奇門大全》's 景祐秘纂, sheets 53–55, transcribed 2026-10-24 | 「甲日那堪見未宮，丙奇屬火火墓戌…更兼天乙来臨二，月奇臨六亦同論」 | 二, printed 天乙 | 六 | not named |

So the 統宗 divides on 丁 inside 卷一, 乾 in the 歌 and 艮 in the 四十格, as
its 卷十一 divides on 乙; and the 秘笈大全 has 乙 in 乾 and 丁 in 艮 in 卷一
as in the verse of 卷十五. Two of the three put 甲 and not 乙 at 未 in the
half-line before, which is wood's tomb said of the day. The 統宗 stays the holder of `dingTomb: gen` and `yiTomb: kun` by
the 四十格, which is a table stating the cells and not a verse in passing, and
is not named for the other values. **No rung moves**: a verse that three
prints alter at this very line is one text in three states, and what it
shows is that the cell was already in dispute among its editors.

**六儀擊刑 is the six of `STRIKE`, stated by the hour and by the palace at
once.** P. 429, with its glosses in small characters: 「洪曰：六儀擊刑者，謂
甲子直符時加卯，甲戌直符時加未，甲申直符時加寅，甲午直符時加午，甲辰直符時
加辰，甲寅直符時加巳」; and the case, p. 430, has both in one board — 陽遁一局
甲己之日, struck at 日出 and again 「至庚午時，以甲子直符加六庚於三宮，即六儀
擊刑也」. The 大全's list heads the entry with the palaces in small characters,
甲子直符三 · 甲戌直符二 · 甲申直符八 · 甲午直符九 · 甲辰直符四 · 甲寅直符四,
which is the 統宗's line.

**What is struck is the 直符 carried, and the case says so in numbers.** At
庚午 of 陽遁一局 the earth plate has 戊 at 一 and 庚 at 三, and the 直符 goes
with 戊 onto the hour's 庚: the palace struck is the one the 直符 is read in on
the heaven plate, and nothing lying on the earth plate is struck at all. The
engine had read `STRIKE` off the earth plate, which marked one palace for all
sixty hours of a 元 — 陽遁一局's 己 in 坤 at every hour, and not this case's 三.
It reads the hour decade's 直符 now, keyed by the decade and not by the stem
laid, so `earthPlate: xun`, which conceals every 甲 under 戊, still strikes
甲辰's at 四. Pp. 429–430 read on the plate at the file's native 200 dpi on
2026-10-25, and `patterns.test.ts` lays the case.

**And the same board is struck by the clock, at an hour the palace never
reaches.** 「以日出時六儀擊刑也」 is 丁卯, the hour of 甲子's decade that falls on
卯, and at 丁卯 the 直符 goes onto 丁 in 兌. So 「時加卯」 is read by the hour
too: each decade has one hour whose branch is the one its head punishes, and
the engine marks 擊刑 at that hour without a palace, as it marks 五不遇時. One
mark an hour at most — the palace's where the 直符 is struck there, the
hour's where it is not — so a prompt never counts the one rule twice. The 統宗's
and the 大全's lists give the palace alone, and neither speaks against the
hour; this half stands on the 符應經's case, one witness.

**The lodging at 坤 is worked, in a yang board and in a yin one.** 卷下
p. 453, under 時加六戊: 「假令立春中陽五局甲己之日戊辰時，此時六戊在五宮，寄
坤二，以直符加時干，即六戊臨二宮，出西南方吉」. And p. 460, under 五不擊:

> 假令陰七局甲己之日丙寅時，天乙在七宮，陰遁居地宮也，宜正西而擊其衝正東。
> 天上直符臨九宮，陰遁前一，九天在二宮西南，生門在一宮正北，九地在七宮正
> 西，直使在五宮，寄坤二西南。

The 大全 has both, 「六戊在五宮寄二宮」 on sheet 631 and 「直使五宮寄二宮西
南」 on sheet 637. The 值使 of a yin board, having counted down to 五, is read
at 坤: `centreLodging: kun` with `centreTravel: stay`, and the declaration
names this work for both beside the 統宗. The two cases together
are neither of the lodgings by dun, `dun` sending the yin board's centre to 艮
and `dunni` the yang board's. The entry above
found no lodging of the 使 in 卷上's 二遁直符合於中宮, and that stands for that
section; this is the work saying where it goes.

**The four spirits it knows are seated where `spirits: dun` seats them.**
P. 414, under 九天九地太陰六合: after 冬至 the palace the 直符 has come to
has 九天 one behind it and 九地 two, 太陰 two ahead and 六合 three; after 夏至
前 and 後 change places. It names no other spirit, so it says nothing of the
middle pair the three values of `spirits` part on. Read against the ring the
engine lays — clockwise in a yang board, counter-clockwise in a yin one — 後
is against the turn of the yang ring, and the text's own cases fix it.

**Its worked boards are the engine's.** Each was laid by the 局 and the hour
the text names and the seats compared:

| | the text gives | |
|---|---|---|
| p. 414, 陽一局 丙寅時 | 直符 at 八; 九天 一, 九地 六, 太陰 四, 六合 九 | all five |
| p. 414, 陰九局 丙寅時 | 直符 at 二; 九天 七, 九地 六, 太陰 四, 六合 三 | all five |
| p. 427, 陽四局 乙酉時 | 天心 the 直符, 開門 the 使 at 七; 生門 and 丙 over 丁 at 一 | all |
| p. 427, 陰六局 庚申時 | 天蓬 the 直符, 休門 the 使 at 四; 生門 and 丙 over 丁 at 九 | all |
| p. 428, 陽一局 辛卯時 | 天衝 the 直符, 傷門 the 使 at 一; 開門 and 乙 over 己 at 二 | all |
| p. 428, 陽七局 丙子時 | 天任 the 直符, 生門 the 使 at 一; 休門, 丁 and 太陰 at 六 | all |
| p. 431, 陽一局 丙寅時 | the 直符 of 甲子 over 丙 at 八 | agrees |
| p. 431, 陰六局 丙寅時 | 天心 the 直符; 丙 over 庚 at 四 | agrees |
| p. 459, 陽三局 丁卯時 | 直符 with 丁 at 九; 九天 四; 生門 and 丁 at 七 | all |
| p. 459, 陰八局 丙寅時 | the earth 直符 at 八; 九天 八; 生門 六 | all |
| p. 460, 陽八局 辛卯時 | 直符 二; 九天 九; 生門 三; 九地 四; 直使 八 | all five |
| p. 460, 陰七局 丙寅時 | 直符 九; 九天 二; 生門 一; 九地 七; 直使 at 五, lodged at 二 | all five |

Twelve boards across both dun, with the turn of the plate, the flight of the
使, the lodging and four of the eight spirits in them, in a work the default
board is not attributed to. One text checking the engine and not a second
implementation: the row of the heaven plate gains it as evidence and its rung
is the one it had.

**One case reads the centre's stem at 坤 where the engine reads 坤's own.**
太白入熒惑, p. 430, is corrupt in 第一冊 — 陰二局, 丙寅 for the 平旦 of an 乙庚
day, 「六庚在乙宮」 — and whole in the 大全, leaf 5 on sheet 618: 「夏至中元陰
三局，乙庚日戊寅時，六庚在一宮，天芮直符加時干於三宮，六庚下臨六丙」, to which
第一冊 adds 「於二宮」. On 陰三局 丙 is the stem of the fifth palace. The engine
lays the same board to the seat — 天芮 at 三, 庚 come to 坤 — and marks 刑格
there, 庚 over 坤's own 己; the text marks 庚 over the 丙 lodged with it. This
is the earth-plate side of the question 《奇門探索錄》卷三 p. 22 raises on the
heaven plate, which of the two stems in 坤 a star carries off: here, which of
the two a stem coming to 坤 stands over. Recorded beside it, with no parameter.

**The 格 arrive attributed, and the pairings are the verse's.** 卷中
pp. 430–434, each heading with the voice it is given under:

| | | under |
|---|---|---|
| 太白入熒惑 · 熒惑入太白 | 庚加丙 · 丙加庚 | 湯 |
| 青龍回首 · 飛鳥跌穴 | 六甲加六丙 · 六丙加六甲 | 洪 |
| 天乙伏宮格 · 天乙飛宮格 | 六庚加直符 · 直符加六庚 | 《三元經》 |
| 伏干格 · 飛干格 | 六庚加日干 · 日干加六庚 | — |
| 歲干格 · 月干格 · 日干格 · 時干格 | 六庚 over the stem of the year, the month, the day, the hour | — |
| 大格 · 刑格 | 六庚加六癸 · 六庚加六己 | 湯 |
| 青龍逃走 · 白虎猖狂 | 六乙加六辛 · 六辛加六乙 | 璋 |
| 朱雀入江 · 螣蛇夭矯 | 六丁加六癸 · 六癸加六丁 | 璋 |

Ten of these are in `STEM_PAIRS`, pairing for pairing; the name 朱雀入江 is
the verse's 雀投江. 青龍回首 is 六甲 over 丙 and its one case is the 直符 of
甲子, so it does not say whether a 直符 of another decade makes the 格: the
engine reads 戊 and the case agrees with it. The 大全's list writes 「甲直符
加地盤丙奇」. **And the 大全's list has 小格, 「庚臨壬」**, where 第一冊 goes from
大格 to 刑格 with nothing between. That is a third print naming 庚 over 壬
小格, beside the 統宗 and the 秘笈大全, against the two that read 上格; it
stands in the list and not in the 景祐 text, so it counts where the list
counts. The 格 of 庚 over the 直符 and over the four pillars' stems are not
computed and are named here for the first time in this register.

**The three 遁 are stated and worked.** Pp. 427–428: 天遁 is 生門 with 丙 over
丁; 地遁 is 開門 with 乙 over 己; 人遁 is 休門 with 丁 「合前二太陰中」, the
太陰 of the count above. The 大全's list adds 「又生門與丙奇臨戊」 under 天遁,
which is the pairing later lists carry, and the six further 遁. None is
computed; this is where a text for them is.

**五不遇時 is stated with its ten hours.** P. 461: 「洪曰：五不遇時者，謂剛柔
日相克而損其明，時下之干剋今日之干是也」, and then the hour of each day from
甲日午時 to 癸日未時 — the hour whose stem controls the day's at its own
polarity, ten of ten as `wubuyu` derives them. The 大全 has the passage as
五不遇時第七 on sheet 637 and writes the hours with their stems, 甲日庚午時.
A third work stating the rule, and the first on this shelf to print the list
whole under a name.

**三奇得使 has a rule here and cases that do not lay.** P. 409, under 葛洪:
「甲戌甲午乙為使，甲子甲申丙為使，甲辰甲寅丁為使」 — a 奇 standing over the
儀 of one of its two decades. Four boards are worked, pp. 409–410. Laid by the
engine, the 奇 comes to the palace the text names in three of them and stands
over the decade the text names in one: 陰遁三局 壬辰時, 乙 over 甲午 at 九. In
陽遁三局 丁亥時 乙 is at 九 and 甲午 is not; in 陽遁五局 丙午時 丙 is at 一 and
the decade under it is 甲寅, not 甲子; in 陰遁五局 己亥時 丁 does not come to
四. The 大全's list has the heading with nothing under it. So the pairing
`findPatterns` leaves out for want of agreement has one more statement and
three cases that contradict the board they are drawn on, in the only copy that
prints them. It stays out.

**What else is in the three juan, by name.** 卷上 from p. 408: 三甲, 三奇之靈,
九天之上六甲 and its three companions, 伏吟 and 反吟 — 「凡六甲之時，門符皆伏
吟」 — the 寶 · 義 · 制 · 和 · 伐 of a day by its pillar's two halves, 利客 and
利主 by star and month, and two sections of omens, 三奇靜應 and 奇門路應, which
are what this shelf calls 克應 and the engine does not carry. 卷中 after the
格: 時勃, 五陽 and 五陰 hours, the names called on leaving, 之三避五 worked on
the same 丙寅 and 戊辰 as 卷上, 三奇遊六儀 with six hours it calls 玉女守門 —
庚午 · 己卯 · 戊子 · 丁酉 · 丙午 · 乙卯, a decade apiece — 天輔之時, 天網四張
at an hour of 癸, 亭亭白奸, a 孤虛 table by decade, and four procedures for a
camp. 卷下: what each of the ten stems on the hour suits, 六甲下營法, 三勝 and
五不擊, 五不遇時, and from p. 462 rite — 玉女反閉 with its diagrams, 真人閉
六戊, 步斗, 六甲陰符. The 大全's 玉女守門 is a different table, by the day's
stem; the two were not reconciled.

Last checked 2026-10-08.

### 《奇門法竅》: the hour board flown whole, stated, drawn and tabulated

《奇門法竅——飛盤奇門要訣秘法》, (清) 錫孟樨 撰, 自序 1870, read in 華齡's
2011 點校 edition and checked at two cells against the 抄本 reprint. **It is
the first text on this shelf that flies the 時家 board's stars, 儀 and gates
together, and it lays the board three ways in one work**: a 起例 stated in
卷二 and 卷五, 36 boards drawn in 卷五, and the 1080 hours of 卷七–八 tabulated
by the 格 that stand in each palace. Read on the plate 2026-11-05: 卷二 論飛宮
to 論八神 (華齡 pp. 18–20), 卷五's three 圖說 (pp. 103–107), seven of the
eighteen 乙丑 drawings cell by cell, and the table pages named below.

**What it states.** 論飛宮 argues against the turned board by name — 「謂為局式
疊一層以為天盤，按圖推移，竟失飛布之法」 — and flies both rings in the order of
their own palaces: 「當從卦氣休死傷杜開驚生景以飛越也」, 「當從卦氣蓬芮冲輔禽心
柱任英以飛越也」. 卷五's 奇儀符使行宮圖說 says how: the earth plate is
「集為一層」 and 「其天盤亦如地盤之法」, so the heaven plate is the earth plate
carried whole, the 直符 set on the hour stem's palace, and it works 陽遁一局
乙丑 (蓬 on 離九, 休門 on 坤二), 丙子 (甲戌 直符 on 艮八, 死門 on 巽四), 陽二局
乙丑, 陰遁九局 乙丑 (英 on 坎一, 景門 on 艮八) and 陰八局 乙丑. 論直使 takes the
gates from a 《真授秘集》: 「陽遁休死傷杜開驚生景，順飛八宮，不入中五；陰遁依
景生驚開杜傷死休，逆飛八宮，不入中五」. The 八神 are 「不用飛宮」: they go round
the eight 卦 from the 直符's palace, 「依小直符加大直符」, clockwise in 陽 and
back in 陰, and the two tables of 八神臨卦位宮分次序圖 that call this a flight
list, palace by palace, exactly that ring.

**What the drawings and the tables add, which the prose does not say.**

- **The heaven plate is a translation in both 遁.** 陰遁五局, 陰四局 and 陰六局
  乙丑 put every star one palace on with its own stem — 陰五局: 英癸 坎, 蓬壬 坤,
  芮辛 震, 冲庚 巽, 輔己 中, 禽戊 乾, 心乙 兌, 柱丙 艮, 任丁 離. Under 陽 that is
  what `plate: xingfei` lays; under 陰 it is not, because `flownPlates` reads
  the 折衷's 「陰遁逆飛」 as the order of the stars reversed. The 折衷 flies
  them so itself, in a yin case on its sheet 28, read 2026-12-24: the two
  works part, and each has its value.
- **The 直使 does not enter the centre: it waits.** It is counted from the
  旬首's palace one palace an hour through the nine Luoshu numbers, 陽 forward
  and 陰 back, and the hour it would land on 五 it stays on the palace before.
  陽遁四局 and 陰遁六局 乙丑 are drawn with every gate at home, and those are
  the two 局 whose first step would reach the centre. Over the 1080 hours,
  held to what the tables mark about the gates — 門伏, and the palaces marked
  門反 — this reading agrees on 1027; counting over the eight with five
  skipped agrees on 554. Of the 53 left, all but seven are hours where the
  table says nothing about the gates. The 間宮圖說 that seems to say
  otherwise is about the eight gates' places when the empty slot passes the
  centre on the rotating 排宮 figure, not about where the 直使 stands, and
  卷一's 例言 says the two figures use the 直使 differently
  (「奇門直使飛排兩宮用法不同，今於排宮圖內立有間宮之法」).
- **A 旬首 in the centre takes the lodging's gate, and steps out to 六 or 四.**
  陽遁五局 甲子 is headed 「生門直使」 with 禽 and 戊 drawn in 艮; 陰遁五局 「死門
  直使」 with them in 坤; 乙丑 puts 生門 on 乾六 and 死門 on 巽四. The twelve
  decades whose 旬首 is in 五 mark the gates at seventy of their hours, and
  the reading fits all but three.
- **The centre lodges by the solstice on every printed board**: 艮 under 陽, 坤
  under 陰, which is `centreLodging: dunni`; the tables head such a decade 「中五
  寄艮」 or 「中五寄坤」 (華齡 pp. 197, 268). The 例言 says why the boards are
  that way and not the way 論寄宮 argues: 「惟僅刻冬夏兩遁二至中五寄坤寄艮圖格，
  而四維之立秋寄坤、立夏寄巽、立冬寄乾、立春寄艮之吉凶格局……足可類推，故不繁刊」.
  So the work holds two lodgings and says which it printed. 論寄宮 is its own
  argument for the four corners by the four 立 — 「愚詳考不若隨乎時令」 — which
  is not `centreLodging: siyu`: that value is 《三才發秘》's, spring 巽 · summer
  坤 · autumn 乾 · winter 艮, and the 法竅 goes round the same corners a season
  on — 立春 艮, 立夏 巽, 立秋 坤, 立冬 乾 — which this engine does not compute.
  論中五 gives the centre a gate by the eight 節 as well, 天禽 「雖寄二宮」, which
  is not yet weighed against `bajie`.
- **The spirits are `spirits: fixed`'s eight in both 遁**: 符 · 蛇 · 陰 · 合 · 勾
  · 朱 · 地 · 天 on every yin drawing read, though 論八神's list prints 朱雀 and
  元武 at the fifth and sixth seats. When the 直符 lands on 五 they start from
  the lodging (陽遁六局 and 陰遁四局 乙丑).

**What disagrees, inside the work.** 卷五's 陰遁九局 丙子 puts 生門 on 坤二
where its own rule gives 乾六 — 坤二 is where that hour's 直符 lands. The
tables write 陽遁五局 庚寅 星門伏 where no reading of the 直使 has the gates at
home; 陰遁五局 戊辰 and 陰遁七局 戊子 and 庚寅 mark 門反 in palaces the reading
puts at a neighbouring hour. 陽遁四局 乙丑 prints 「門休」 in both copies, where
the drawing has every gate at home; 陽遁四局 壬辰 prints 「巽離 伏門」, a 伏 on
two palaces, where the reading puts 門反 on exactly those two — 華齡 p. 198,
not seen on the 抄本. The 直符 named for a 旬首 in 五 is 禽 on the drawings and
the lodging's star on the tables (「甲子旬甲子天芮直符死門直使，中五寄坤」).
None of these moves the reading; each is a cell.

**What it is, as a witness.** Attribution and transcription: the 起例 is
錫孟樨's own and stated, and the gates' half is credited to a 《真授秘集》 not
held. The two copies held read alike at the cells compared and may not be
independent; the 華齡 edition does not name its base. So `plate: fei` has a
holder on rung 4 — one text, checked by its own 36 drawings and 1080 hours —
and nothing that runs lays the board. **Built on the user's word, 2026-11-05**:
`carriedPlates`, `carriedGatePalace` and `carriedGatePlate`, held by
`test/feipan.test.ts` to the 乙丑 drawings (all eighteen since the next section), the five hours the 圖說
works and eight table hours; `centreTravel` is not reported under it, having
nothing to move. The rest of the work was read the same day: next section.

Last checked 2026-11-05.

### 《奇門法竅》 again: the 局, the families, the other drawings, and the tables' 格

Read on the plate 2026-11-05, in the same 華齡 edition (itself set in
simplified characters): 卷二 pp. 20–25 (論中宮 to 論時奇法), 卷六's 遁甲論
p. 145, the eleven 乙丑 drawings of 卷五 the section above left, one 排宮
figure, and the 格 of the 1080 hours of 卷七–八, held to the engine's board
off the finding aid and looked at on the plate where they part.
`texts/qimen/faqiao-juan2/` holds the scripts: `ge.mjs` tallies what stands
under each 格 name, `pairs.mjs` and `tomb.mjs` count the other way, `which.mjs`
finds the hour a stray entry fits, `chaibu/years.mjs` dates the worked case,
`rows.mjs` prints a drawing's row.

**The 局 is `method: chaibu`, stated three times and worked twice.**
論超接置閏 sets aside 「諸家所論超接置閏，隱約其詞，斷難遵守」 for the
時憲書: 「以交節之日，視何甲、己符頭，分元定局」, and 「遇閏之年，仍以交節符
首分之，而置閏即在其中，若無閏月，則無閏奇也」 — no separate 置閏. 論拆局補局
works it by the quarter-hour: at a 立春 falling 「丙子丑正一刻」 the hours of
丙子 before the instant are still 大寒下元, those after it 立春下局 under the
甲戌 符頭, until 己卯 opens 立春上元; at a 白露 「己酉寅初三刻」 the 子 and 丑
hours of 己酉 are 處暑上局, 「己酉上局符頭統領」. 論時奇法 says it in one
sentence — 「專以交節之時刻日支而定三元，以甲、己為符頭，五日一換元」 — and
卷六's 遁甲論 works a 冬至 on 丁未: 甲辰 to 丙午 stay 大雪下元, 丁未 takes
冬至下元 under the 甲辰 符頭, 己酉 opens 冬至上元. That is what `chaibu`
computes: the term in force at the instant, the 元 off the day's 符頭. So the
work is a holder of the default, attributed and transcribed, and `heldBy`
names it. It says nothing that bears on `leap`, which is inside 置閏. **The
worked case is not one year**: no 丙申 year has 立春 on 正月初八 丙子, and the
two halves fit different years by their day pillars (立春 on 丙子 with 雨水
on 辛卯: 1665, 1768, 1871; 白露 on 己酉 with 秋分 on 甲子 and 處暑 on 甲午:
1756, 1859) and none by their hours. It illustrates a procedure. Two
misprints on p. 21: 「計三十五日」 for thirty-five hours, and 「二十四日己未…作
白露上局」 where 己未 heads the 下元.

**論中五 is the 南華道人 passage the 折衷 quotes, and not a new holder of
`centreLodging: bajie`.** 「天禽雖寄二宮，重借死門以配之，實則隨局更使，至冬至三
氣則寄休門，立春三氣則寄生門…立冬三氣則寄開門」 is the 折衷's sheet 42 in its
own words (「世傳五禽寄於二宮，重借死門以配之」, 「所為隨局更使也」), extended to the
eight 節. The work states three lodgings — 論寄宮's four corners by the four
立, 論中五's eight 節, and 卷六's 「陽遁冬至寄艮，陰遁夏至寄坤」 — and prints the
third. The row for `bajie` does not move.

**The year and the month are laid flown, and the month's three 元 are the
統宗's.** 論年奇法 is the 演義's 年家 clause reworded, down to its date —
「按嘉靖四十三年甲子起杜門，十年一移，至萬曆甲午年移休」 — and ends 「上中下三局即
陰遁一四七三局飛布法也」: `yearYuan: yisiqi`, a copy and not a holder.
論月奇法 is not the 演義's. It enumerates the twenty years of each 元: the
five-year spans opened by 甲子, 甲午, 己卯 and 己酉 are 「上元一局起坎宮」, those by
甲寅, 甲申, 己巳 and 己亥 「中元四局起巽宮」, those by 甲辰, 甲戌, 己丑 and 己未 「下元
七局起兌宮」, and 「其飛布天地二盤之法與年奇同」. By the branch that is 子午卯酉
一 · 寅申巳亥 四 · 辰戌丑未 七, which is the 統宗's order (仲 一 · 孟 四 · 季 七).
**Its labels are the other way round** — 「四孟子午卯酉」, 「四仲寅申巳亥」 — where
卷七's 遁甲三元歌 in the same work has 「子午卯酉為四仲，寅申巳亥為四孟」; the
enumeration decides. A value of the month's 元 is named for its rule and not
for 孟 or 仲, so this slip cannot point it the wrong way.

**論日奇法 lays the day board of sixty days to a 局, flown**: 「陽遁用一七四三局，
陰遁用九三六三局…一元統四氣，三元共十二氣」, 「有符先節後之分…或超或接，或拆或補」,
「以授時曆為準，惟不用五子元遁也」, and 「門法入於《選擇金鏡》前編」, a work not
held. It works two days: 冬至上元 陽遁一局 庚子, the day's 庚 at 震三 on the
earth plate, the 甲午 直符 辛 carried onto it, 「天上庚子日在坤」, 杜門 the 直使
on 坎 and 休門 on 兌; and 夏至上元 陰遁九局 丁卯, 「天上丁卯日在乾六宮」, 景門 on
乾, 「丙奇到中宮，休門到兌」. Both are the hour board's carried plate and
carried gates read on the day pillar, checked by hand palace by palace (the
華齡 punctuation runs the first list one item out: 「加震，丁乾、丙兌、乙艮…癸
寄艮」). It is a third statement of the day board `docs/open-recorded.md` records with
no parameter, and the first flown.

**The other eleven 乙丑 drawings agree with the engine palace by palace**,
star, stem, gate and spirit, in both 遁: 陽遁 二 · 三 · 七 · 八 · 九 and 陰遁
一 · 二 · 三 · 七 · 八 · 九 (PDF 130–137, 147–155). 陽遁三局's centre is left blank
on the print. With the seven above, all eighteen are in `test/feipan.test.ts`.
**The 排宮 figures are another object**, seen at 陽遁二局 乙丑 (PDF 139) and not
read cell by cell: the nine palaces round a circle in their numbers, the
centre among them, and the gates on nine seats with an empty 間 — the
different use of the 直使 the 例言 announces for 「排宮圖內」. Read whole the
same day, they lay this same board by turning two discs: next section.

**The tables' 格 over-determine the carried heaven plate.** Each hour lists
the 格 palace by palace, the auspicious and then the baleful. The nine whose
name is a pair of stems — 大格, 小格, 刑格, 白入熒, 熒入白, 逃走, 猖狂, 投江, 妖蹻 —
fall on 972 palace-hours of the engine's board, 486 of them yin, and the
tables mark the name on 964. Of the eight left, two are 陰遁九局 丁丑,
whose baleful half — 「兌熒入白，乾逃走，巽大格」 — puts three names on pairs
the board does not lay there and fits no hour of its 局 (read on the plate,
p. 239); two are 陽遁五局 丁丑, whose entry is short in the finding aid; and
four are 刑格 and 小格 cells. Those six were not looked at on the plate. The finding aid reads 白入熒 at
陽遁五局 丁亥 and 陰遁六局 丙申 where the plate has 熒入白 (pp. 216, 253): the
華齡 sets a three-character name in two columns, and a transcriber can unravel
it either way. The spirits the 詐 and 假 need are where the fixed ring puts
them — 真詐 太陰 on 68 of 68 marks, 休詐 六合 on 53 of 54, 重詐 九地 on 71 of
72 — and 擊刑 stands on the six palaces of the six decades, 震 坤 艮 離 巽 巽,
on 106 of 107. **And the tombs are `yiTomb: kun` and `dingTomb: gen`**: 乙 over
坤 is marked 奇墓 on 114 of the 120 hours the board puts it there, 丙 over 乾 on
117 of 120, 丁 over 艮 on 114 of 120; 乙 over 乾 and 丁 over 乾, 120 hours each,
are never marked. 卷二's 論奇門定向 knows the other reading as a saying —
「如丙乙奇到乾，合而言之，則曰入墓，然丙乙入戌而不墓」 — and argues the direction
out of it; the tables settle what the work marks. Both values name it in
`heldBy`.

**What this moves.** `method: chaibu`, `yiTomb: kun` and `dingTomb: gen` gain a
holder; the tombs' row rises to rung 4, a single text exhaustive about the
cells in question; `plate: fei`'s row gains the eighteen drawings and the 格.
Nothing is built, and no value is lifted. For the 月家 commissioned in
`docs/open.md`, the 統宗's order of the month's 元 has a second statement,
and the month laid flown has a holder if `plate` is ever offered there.

Last checked 2026-11-05.

### 《奇門法竅》's 排宮 figures: the flown board, set on discs that turn

Read on the plate 2026-11-05, in the 華齡 edition: 卷一's 例言 (p. 二, PDF 6),
卷五's 排宮間宮直使圖說 (p. 106, PDF 127; `texts/README.md` had it in 卷四), and
the eighteen 乙丑 figures of 卷五, PDF 138–146 under 陽 and 156–164 under 陰,
cell by cell. Their 甲子 figures were looked at for the two headed 禽星直符,
陽遁五局 「生門直使」 and 陰遁五局 「死門直使」, as the flown drawings head them.
The transcription and the script that holds it to the engine are in
`texts/qimen/faqiao-paigong/`: `paigong-yichou.tsv`, `scripts/check.mjs`, and
`scripts/sectors.py`, which cuts a disc into its nine palaces, each turned
upright.

**The 例言 says what the two kinds of figure are.** 「奇門十八局為子房所定，其間
飛布之法，未能詳述，故坊本將飛宮之圖誤作活盤推用，以致星門紊亂。今按陰陽順逆之法，
演定飛宮排宮九局圖式，以明其輪轉推布之訣」: the trade prints took the flown figure
for a 活盤 (a plate that turns), and the work prints the nine 局 twice, as 飛宮
and as 排宮, to show both how the board is turned (輪轉) and how it is laid
(推布). And of the gates: 「奇門直使飛排兩宮用法不同，今於排宮圖內立有間宮之法，
上下二盤剪活輔補用之，庶六十時八門皆可值其使矣」. The two discs are to be cut out
so they turn (剪活), and the one supplies what the other cannot place. The
finding aid reads 端 for 專 in the sentence before (「奇門八神專行卦序，於排宮之法
不甚符合」) and 兩 for 二 here.

**What a figure is.** Four rings round an empty middle, the nine palaces in
the order of their numbers with 五 among them. The outer ring is fixed: each
palace with its star, gate, number, 卦 and stem. Inside it come a ring of
gates, the heaven ring (each star with the 儀 it carries), and a second ring
of gates. The disc is printed turned, with the 局's own palace at the
bottom, and runs the other way round under 陰. **Each gate ring is one cycle
of nine seats**, 休 死 傷 杜 開 驚 生 景 and an empty 間, laid along the nine
numbers, and on every 乙丑 figure the two rings are that cycle one seat apart.
The 圖說 says why there are two: 「惟中盤直使，因有逾六逾四之訣，輪至中宮，則直使
間隔不能置其宮，今擬另備一盤以補之」. Its worked hour is 陽遁一局 乙丑: 「休門在
二宮，死門在三宮，傷門在四宮，中宮無門，即用上盤杜門補置於六宮，則杜門即逾於六宮
矣」. The gate one disc would set on 五 is taken from the other, on the far
side of the centre.

**The figures agree with the engine's `plate: fei` board on all eighteen.**
The heaven ring is the carried plate at every palace, star and stem. The
eight gates the engine lays over the outer palaces stand, each, on one of the
two rings at that palace. Where a ring shows 間 the other ring has the gate,
and the eight read off the two discs are the eight carried in order. The two
figures that decide the 直使 decide it as the flown drawings do. 陽遁四局
and 陰遁六局 乙丑, whose 直使 would be counted onto 五, read every gate at
home: the 直使 waits, and the disc that sets it on 五 is the one put aside.
陽遁五局 and 陰遁五局 乙丑 put 生門 on 乾六 and 死門 on 巽四. So 「逾六逾四」 is
how a gate passes the centre on the turned discs. It is not a second place
for the 直使, and **the 「用法不同」 of the 例言 is a device and not a board**:
the 排宮 figure is the 飛宮 figure made into a volvelle. One cell disagrees:
陰遁一局 乙丑 cuts 景 for the star 英 on 坎一, 景 being the gate whose home is
英's palace.

**What this moves.** `plate: fei`'s row gains the eighteen figures as a
second presentation of the board in the same work. That is one text checked
by itself again, so the rung stays at 4. Nothing is built and no value is
lifted, and `test/feipan.test.ts` gains nothing, the 乙丑 boards being the
ones it already holds. In this work 排宮 is not 轉盤: the 圖說 calls its flown
boards 「排宮之圖」 too, and the modern pairing 排宮法又稱轉盤 is
《圖解奇門遁甲大全》's and not the 法竅's.
Nothing is left of the 法竅 for the questions this register asks.

Last checked 2026-11-05.

### 《奇門遁甲鳴法》: the same heaven plate, and the gates and spirits flown through nine

《奇門遁甲鳴法》, 龍伏山人 撰 (「遼東 龍伏山人 撰」 at the head of 卷上), the
preface dated 「同治辛未仲冬五日」 (1871), and headed 「矯文彥本」. It is held as
photographs of the Liaoning Library manuscript (its stamp is on the first
leaf), sixty openings printed two to a page as 附錄二 of a modern book
(`texts/README.md`). Read on the plate 2026-11-05, at the photographs' own
resolution, about 440 dpi of the page: the preface, the 目錄, and 卷上
第一章, which is where the board is laid (openings 3–8 of the file's 60). It
also has the worked case and its two diagrams, and a survey of the rest. The
transcription and the script are in `texts/qimen/mingfa/` (`cases.tsv`,
`scripts/cases.mjs`). The web transcription on qimenpai.com (李開元's
annotated text) was used as a finding aid. **The order 「休死傷杜中開驚生景」 it
is known by is 李開元's 起例 note, and not the manuscript's.** The manuscript
reads 「八門休死傷與杜，五開驚生景俱足」.

**What it states.** The verses of 第一章, each with the copyist's prose under
it:

- 「陽遁順儀奇逆布，陰遁逆儀奇順行」, glossed 「總以掉法戊己庚辛壬癸丁丙乙飛宮而佈」.
- 「九神順逆隨遁轉」: 「九神者即直符騰蛇太陰六合勾陳太常朱雀九地九天也，陽遁順飛，
  陰遁逆飛，與奇儀無殊」. 勾陳 and 朱雀 may be read as 白虎 and 玄武 「因其事而用之」,
  and 「不必泥於陽遁用勾陳朱雀，陰遁用白虎玄武」. 卷下's 奇格章 lists the 陰 ring as
  「符蛇陰合虎常武地天」.
- 「八門九星順宮馳」 and 「九宮無逆是根基」, with the gloss
  「八門者休死傷杜五開驚生景也」. And: 「然八門九星無分陰陽皆要須順去，何謂也，
  蓋以九宮無逆，八門九星出自九宮之使焉」.
- 「八門九星飛排定，五隨五佈向六七」 and 「中宮蓋皆無直符使，直使為五人罕知」.
- 「總然八門臨在五，何必寄宮艮坤矣」, glossed 「八門九星皆要隨宮飛排，若臨五宮，
  蓋即自五佈去而向六七」. The next leaf adds 「中宮五皇極雖無門使，則當以五為直使
  而逐往飛之，若天子巡狩百官從之，是用杜秋寄坤直使用開之謬語可耳」.
- 「值符加於時干上，值使加之在時支」.

So the nine stars, the 奇儀 and the gates are each carried whole through the
nine palaces, in the same direction in both 遁. The gates are nine seats in
the order of their homes, 五 among them and carrying no gate. The 直使 is
counted through all nine and may stand in the centre. The nine spirits fly
forward under 陽 and back under 陰 from the 直符's palace. Nothing is lodged.

**What it works.** 「假如陰遁二局甲辰壬用丙午時，則地盤丙字加在四宮，即將甲辰壬加於
其上，是謂直符加時干也；再自地盤七宮甲辰壬逆巳午時，午字在五中宮，即將驚門加之，
是謂直使加時支也。若陽遁二局則不然，而以甲辰壬加地盤九宮丙上，開加地盤八宮」.
Each 遁 gets a diagram drawn south-up, star, stem, gate and spirit at each of
the eight outer palaces. The 陽 diagram has the centre too: 芮戊, 傷, 太常.
The 陰 diagram draws the earth plate in its middle in place of the centre,
whose 驚 is the text's. **All 34 cells agree with the rule above**: the heaven
plate is the engine's `carriedPlates`, the gates are the nine seats carried
by the 直使's count, and the spirits are the nine flown from the 直符. Under 陰,
驚門 is in 五 and the gateless 五 stands on 震. That is exactly the hour the
法竅's 直使 waits on 乾 instead (§ "《奇門法竅》: the hour board flown whole,
stated, drawn and tabulated").

**What it is, as a witness.** Attribution and transcription: the rule is
stated in the work's own verses, glossed, and worked twice. There is one copy,
and the modern book that prints the photographs is not identified in the file.
The web text marks readings of a 王本 and of 李開元's own copy against this
one, and none of them touches the clauses quoted here. 卷上 第一章 is all of
it that lays a board. 第二章 to 卷下's 第七章 read a board, and the last 20 of the
file's 60 openings are talismans and spells.

**What it moves.**

- **The heaven plate of `plate: fei` has a second text.** It is independent
  of the 法竅 by its stated descent (峨眉山 宏農道人, against the 法竅's
  《真授秘集》), and carries the plate whole in both 遁. The 陰 diagram is a
  carried plate, every star in order one palace on, which bears on
  `docs/open-recorded.md`'s line on the yin flight of `xingfei`. It does not
  settle that line, the 折衷 being another work.
- **The gates and the spirits part from the 法竅's.** They are flown through
  nine with a gateless 五, against carried over eight with 五 never reached.
  The spirits are nine, 太常 among them, flown through nine, against the
  fixed eight round the 卦. The centre is never lodged, against lodged by the
  solstice. These are divergences between practitioners, each attributed and
  transcribed, so each is a parameter. **Built 2026-11-06** as two axes,
  `gateSeats` and `spiritRing`, once the 旨歸 had been read beside it: the
  lodging is no third axis, nothing being lodged when both are `nine`
  (§ "《奇門旨歸》").
- **The 局** is stated in words as 拆補 at the 交節 instant: 「交氣正時為心法，
  折補之局是妙機」, and 「以交節氣之時為準而拘甲己子午卯酉為類」. But its example,
  「如乙丑日亥時交節…為中局」, is not yet reconciled with that reading, so
  `method: chaibu` does not name it (`docs/open-errands.md`).
- 第一章's 日課, 月法, 年依運 and 世從會 lay boards of a day, a month, a year
  and an age on the twelve branches. That is a family of its own, recorded and
  not read further.

Last checked 2026-11-05.

### 《奇門旨歸》: the 鳴法's board, drawn for all 1080 hours

《奇門旨歸》三十八卷, 楚北興國 朱浩文 (星源) 述, held as the 匯源堂 print of
光緒十九年 (1893) in 《四庫未收書輯刊》 肆輯 第27冊. Its 敘 is dated 光緒九年
(1883), which is where the `shushu` skill's earlier date comes from. Read on
the plate 2026-11-05 and 06: the 總目 (PDF 11–14), 卷一 (PDF 16–20), 卷二's
三盤三元合論, 超神接氣折補閏局法 and 甘氏異傳秘訣歌 (PDF 22–24). The 1080 drawn
boards of 卷十四–三十一 (PDF 70–213) were transcribed. Nine readers worked
to a brief, each 局 at the scan's own resolution, recording heaven stem,
gate, 使 and spirit for every palace. The cells were then held to a rule by a
script, and every board that parted as a whole was looked at on the plate.
Brief, transcription and scripts are in `texts/qimen/zhigui/` (`boards/`,
`scripts/check.mjs`, `scripts/which.mjs`).

**How the work is built.** Each 局 is a juan of its own: a 目錄 block, then
sixty boards four to a block, 陽一 to 陽九 in 卷十四–二十二 and 陰九 to 陰一 in
卷二十三–三十一. Each board is drawn south up. A palace gives the heaven
stem, star and spirit on one line, the gate in large type, a 使 beside the
直使, and the earth plate under it. The gates are nine, 「中」 among them: 卷一's
八門五行 lists 「休死傷杜中開驚生景」, the 中 「寄 陽死 陰生」: 坤's gate under
yang and 艮's under yin, the division `centreLodging: dun` makes, said of a
gate's phase in a work whose boards lodge nothing. The spirits are
nine, 值符 騰蛇 太陰 六合 勾陳 太常 朱雀 九地 九天, and 卷一 notes that 白虎 and
元武 stand for 勾陳 and 朱雀 「夏至後陰遁逆佈」. Every 陰 board prints 白 and 元
in those two seats, and no 陽 board does.

**What it states.** The 甘氏異傳秘訣歌 is credited to 甘氏 as 「異傳」:

- 「符使之宮順逆飛。陽遁符一飛二黑，陰遁符九逆艮馳。如此九星飛九宮」.
- 「十時飛遍還原位」.
- 「八門專主飛何處，陽順陰逆九宮飛」.
- 「值使十時歸本位，有時超五理當然」.
- 「符禽居中皆原位」.

It flies the stars, the 符使 and the gates through nine. The line
「九星順逆不相同」, with its 「蓬芮沖輔禽循順，英任柱心禽逆行」, reads at first as
a reversed yin order of the stars. The boards do not lay one: every star
printed stands beside the stem it carries from its home.

**What the boards lay.** The heaven plate is the earth plate carried whole to
the hour stem, in both 遁. The gates are the nine seats in their home order,
carried by the 直使 counted from the 旬首's palace through all nine, forward
under 陽 and back under 陰, so 中 and the 直使 may stand anywhere, the centre
included. The spirits are nine, flown from the 直符's palace, 陽 forward and
陰 back. Nothing is lodged. That is the 鳴法's rule (previous section)
exactly, with 「中」 named where the 鳴法 has a gateless 五. Over the 1080
boards (one set aside, below):

- **Heaven stems**: 9601 of 9621 legible cells agree.
- **Gates**: 9689 of 9701.
- **Spirits**: 9608 of 9637.
- **使**: on the counted palace on 1077 of the 1078 boards that print one.
  The exception, 陰九局 壬寅, prints two 使, and one of them is on that palace.

Nearly every cell that parts is one character cut twice on its board, with
the character it displaced missing. Seven boards first transcribed against
the rule were read again on the plate, and the print agrees with the rule on
all seven. The readers had mirrored, swapped or displaced cells, and the
transcription is corrected. **One board is the cutter's**: 陽七局 丁卯
(PDF 118) carries its own gates but the stems, stars and spirits of 乙丑
beside it, line for line. 陰九局 戊辰 (PDF 143) prints its stems at home, as
the rule has them, and its stars four palaces on. On 陰九局 甲子, another
hour whose stems stand at home, the stars stand with their stems. The stars
were not transcribed beyond these: that the star travels with its stem rests
on the dozen boards read whole on the plate, and on the top line printing
the two together.

**The 局** is argued in 超神接氣折補閏局法: 「節之上元不可錯用下節之上元」;
「節氣先到…符頭未到其候，尚是下元，當折本節局以接之，謂之接氣」; 「芒種大雪後置閏者
非也」; and 「如知折補之法者…超神接氣置閏盡包含無遺矣」, marked 「本甘氏」. That reads
as 拆補 against 置閏, but the passage was read once and not reconciled clause
by clause, so `method: chaibu` does not name it (`docs/open-errands.md`).

**What it is, as a witness.** Attribution and transcription: a 起例 credited
to 甘氏 and set out in a song, and 1080 boards that lay it. It is a second
text for the 鳴法's rule and is not a copy of it: other wording, other
lineage (甘氏 against 峨眉山 宏農道人), and the 中 named as a gate. The two
agree on every cell the 鳴法 works. **It is not a holder of
`plate: xingfei`**: the sale's 「布門輪宮，飛星定局」 is the 敘's description,
and the boards fly the gates as well as the stars.

**What this moves.** The 鳴法's row (gates and spirits through nine, the
centre never lodged) gains a second, independent text and rises from rung 4
to rung 2, the 旨歸's boards being besides a check of the over-determined
kind on its own transcription. The `plate: fei` row's heaven plate has a
third text. `docs/open-recorded.md`'s yin flight of `xingfei` gains another
yin plate carried as one, which still does not settle the 折衷's reading. The
line under 飛盤 in `docs/open-recorded.md`, two ways of gates, spirits and
centre, now stands as two schools with 1080 boards behind one of them.
**Built on the user's word, 2026-11-06**, as two axes under `plate: fei`,
`gateSeats` and `spiritRing`, each `nine` held by both texts:
`test/ninefold.test.ts` holds them to the 鳴法's two drawn hours and to
twenty-two of the 旨歸's boards, one 丙戌 of every 局 and four hours chosen
for where the 使 stands.

Last checked 2026-11-06.

### 《御定奇門大全》卷五–十, the eighteen 局 hour by hour

Read 2026-10-16 on the plate, sheets 114–268, two book-pages to the sheet and
the right one first. Eight readers transcribed a range of sheets each, every
hour entry verbatim and every other line in full, and every passage quoted
here was read again on the plate. The transcription is a finding aid,
`texts/qimen/daquan-juan05-10-hours/`, with the scripts that hold it to the
engine.

**What the six juan are, settled on the 版心.** 奇門大全卷四終 closes sheet
113. 御定奇門大全卷之五 opens sheet 114 under the running title 奇門秘纂, and
not the 景祐秘纂 of 卷一–四. 卷之十終 closes sheet 268, and 遁甲通明鈐 begins
on the left page of sheet 269. There are three 局 to a juan: 卷五 holds 陽遁一–三, 卷六 四–六,
卷七 七–九, 卷八 陰遁九–七, 卷九 六–四 and 卷十 三–一. So the 目錄's 卷五–十
is right, and the 卷四–十二 of an earlier pass is not. The 版心 names the wrong 局 twice — leaf 七 of
陽遁第二局 reads 第一局, and sheet 262 reads 陰遁第二局 among the hours of the
第一 — and the wrong dun once, on sheet 214. Where it does, the hours decide.

**What a 局 holds.** A drawn board comes first, then the sixty hours under five
day-group headings, 甲己日 to 戊癸日, one entry to an hour. An entry names
where the three 奇 stand on the heaven plate, the gate over each and often the
spirit with it, and the 格 they make — 陽遁一局 乙丑, 「星反開休門迫生門會兌丁半吉
丙奇合休在坤上」. Of the 1080 hours, 1075 are printed. Some fifteen are cut
under the wrong 干支, and the sequence corrects them.

**What it states of the 起例, and why that is no variant.** No prose in the six
juan says how a 局 is reached. Six boards say which 元 they serve: under the
titles of 陰遁一 to 六 stand four terms apiece — 陰遁一局, 大暑中 處暑上 秋分中
大雪下 — which is twenty-four of the thirty-six yin seats, every one of them
the ordinary table. The yang boards and 陰遁七–九 carry the title alone. That
table is what `method: chaibu`, `maoshan` and `zhirun` share: it names a 元
by its term and says nothing of how the 元 is found. So the 起例 variant the
file was bought for is not in these juan either, and with 卷一 that makes seven
juan read without it.

**What the hours were held to.** The engine's own step functions lay all 1080
hours under every value a table keyed by 局 alone can tell apart:
`centreLodging: kun`, `dun` and `dunni`, `earthPlate: yuan` and `xun`, and the
three values of `spirits`. `bajie` and `siyu` lodge by the term, and one 局
serves terms with different hosts, so no table keyed by 局 can be either of
them. The positions are taken from each entry in the print's own shapes —
丙開在兌, 丁生臨兌, 丙奇合休在坤, 會太陰. 197 entries say nothing those shapes
catch.

| claim | agreeing under `kun`, `yuan` |
|---|---|
| a 奇 on the heaven plate | 1380 of 1504, and 37 of 37 more below |
| the gate over it | 1363 of 1552 |
| the spirit with it | 91 of 101 |
| the 值符's palace | 13 of 14 |

Counted only where two values part, `kun` is alone right 216 times and `dun`
3 times; `kun` 251 and `dunni` once; `yuan` 1017 and `xun` 9. **So the table is
laid on the turned plate of one 元, with the centre lodged in 坤 in both dun**,
which is the board this engine lays by default. The tenth that disagrees does
not gather where a rule would. The gate is right 153 times in 179 where the
值使's count falls on the centre, and 1210 in 1373 where it does not. Where the
disagreement does gather, at the foot of 陰遁九局 on sheets 198–199, the plate
reads as transcribed — 甲寅, 「天輔又伏吟丙傷在震…乙杜在巽」, the 值符 the
engine's and the stems another board's — so the fault is the print's.

**Two divergences that had no text now have one.**

- **The centre's stem leaves with its host.** Six 局 put a 奇 in the fifth
  palace: 乙 in 陽六 and 陰四, 丙 in 陽七 and 陰三, 丁 in 陽八 and 陰二. The
  print sets that 奇 wherever 坤's own stem goes. 陽遁六局 乙丑 reads
  「乙景在巽」: 坤's 癸 has come to 巽, and the 乙 lodged with it has come too.
  This engine leaves the 乙 in the centre by default. Of 41 claims about the centre's
  stem, 37 are the carried reading, in five of the six 局 and 25 of them in
  陽六; four fit neither reading, and none puts the stem in the centre, a
  palace the print never names. It is the reading 《奇門探索錄》卷三 makes
  twice and its own 夾注 disputes, and 《遁甲符應經》 makes on the earth plate
  (both above). Here it is made in nearly every hour it can be, and without
  comment.
- **白虎 and 玄武 on the yang boards.** Five entries name a middle-pair spirit
  on a yang board, and each was read on the plate: 陽遁四局 甲子
  「丁休在火入水池玄武加臨」, 己巳 「丁生在震門迫玄武」, 壬午 「乙休在兌…會玄武」
  and 戊戌 「乙休雖在乾會白虎」, and 陽遁五局 己巳 「丙生雖離上會元武」. Stem
  and gate are the engine's in all five. 玄武 stands at the sixth seat and
  白虎 at the fifth, where `spirits: dun` and `fixed` print 朱雀 and 勾陳 and
  `baihu` prints 勾陳 sixth. The five were read a second time on 2026-12-29,
  sheets 141, 143, 144 and 149, and laid again: the words are as quoted, and
  stem, gate and spirit are the engine's under `huwu`. 勾陳 and 朱雀 occur nowhere in the transcription,
  which locates and establishes nothing. Of the two yin entries, 陰遁五局 癸亥
  puts 玄武 sixth, as every value does, and 陰遁四局 甲子 puts it fifth. It is
  the fourth arrangement the runnable reference above prints, 白虎 fifth and
  玄武 sixth in both dun, now in a text.

**Whose these tables are is the compilation's, and that was enough to declare
both.** The juan are headed 奇門秘纂 inside a compilation that gives itself
three titles on its own leaves and a 永樂 preface, while its 卷一 works a 萬曆
year (above), and nothing in the six juan names an author or a line. A value
wants attribution and transcription. These two have transcription, 1075
entries of it, and an attribution to the work that prints them, which
`WITNESSES` carries as `qimendaquan`, 《御定奇門大全》. On the user's word of
2026-10-16 both are computed:

- **`spirits: huwu`**, 虎武 hǔwǔ — 白虎 fifth and 玄武 sixth in both dun,
  named for the pair 《金鏡寶鑑》 calls them by, 「換虎、武用」;
- **`centreStem: host`**, a parameter of its own beside the default
  `centre`: the centre's stem rides the heaven plate to wherever its host's
  goes, and the palace it comes to reports it as `heavenLodged`, the twin of
  the earth plate's `lodged`. The 格 a stem makes over the one below — 入墓
  and the pairs of `STEM_PAIRS` — are read there too, since the reading is
  that the stem stands there. It is declared inside `plate: zhuan`: on the
  flown plate nothing lodges. `centre` has no holder; the 探索錄's 夾注
  argues it and the 探索錄 is not a witness here.

The same tables lay the rest of the default board — `plate: zhuan`,
`centreLodging: kun`, `earthPlate: yuan` — so the work is named among their
holders too. The row of the heaven plate in `sources.tsv` stays on rung 1 with
the table among its checks, and each new value has a row of its own.

Last checked 2026-10-16.

### 《御定奇門大全》卷十一–十三, 遁甲通明鈐: 置閏 stated twice, a day apart

Read 2026-10-16 on the plate, sheets 269–345, at 160 to 170 dpi with crops at
400 where one character decided something. Every passage quoted here was read
on the page. The 起例 passages were read whole: 卷十一 leaves 1–6, 卷十二 from
sheet 304 to 309 and 315 to 317, 卷十三 from 318 to 324. Everything else was
read on contact sheets for its headings, and nothing is quoted from it.

**What the three juan are, settled on the 版心.** 御定奇門大全卷之十一 · 遁甲通明鈐
opens on the left page of sheet 269, a sheet earlier than the line on the shelf
had it, and the 版心 reads 遁甲通明鈐 and the leaf from there. 卷十一終 is on
sheet 292, 卷之十二 opens on 293, 卷十二終 is on 317, 卷之十三 opens on 318, and
卷十三終 is on 345. 卷十三 closes on a 驪山老人跋, which credits the art to the
legend and names nobody. 卷十四, 奇門仙機, opens on the left page of sheet 346.

**What the three juan hold.** 卷十一 opens on the 起例: a verse placing 上中下 by
the 符頭's branch, 「甲己為頭要君知，子午卯酉上元奇，寅申巳亥為中局，辰戌丑未下元
推」, then the ordinary 三元 table of the twenty-four terms, and a board laid on
the palm for 陽遁一局 甲子日庚午時. Its stars and gates are the turned plate's,
although it calls the gates 「飛布於天盤」, and the centre is
「天禽五中央飛寄坤二」. From sheet 275 to the end of the juan it lists 應:
omens by gate, by stem, by branch and by palace. 卷十二 carries the 路應 of the
gates, then a run of 起例 from sheet 305, then the 九星 and 六儀. 卷十三 opens on
奇門超接正閏秘旨 with dated cases, adds an 起神正閏篇, and goes on to the
直使, the 三奇得使, 玉女守門 and the 格, through 伏吟 and 反吟.

**The rule both juan state is 置閏 with the block at the solstices.** 卷十二,
sheet 306, gives it as arithmetic: 「按歷書法，一年二十四氣，一氣十五日，五日一局，
是一氣三局，而一局五日也」. The repeated block is defined: 「閏奇者，非閏月，乃重疊
用奇也」. 卷十三, sheet 322, gives its ground: 「遁奇之有閏，與歲之有閏，名雖同而理
則異…積日之餘以閏月，奇之閏積時之餘以閏日」. Sheet 321 states the placement, and
then denies the other one in words:

> 凡是閏奇只在夏至前用之，永不在冬至後，亦不在閏月之例內。若然淳祐六年丙午夏至節
> 四月立例，其他閏奇月不閏奇也。凡閏奇只在芒種大雪之前。

The leap block stands before a solstice and is not set by the leap month. The
case it has just worked falls in a 閏四月 only by coincidence. That is
`leap: solstice` against `leap: runyue`, from inside a thirteenth-century
case, and it is the earliest sentence on this shelf to say that the leap month
does not place the block.

**卷十三 works the rule by date, and this engine reproduces every block.**
Sheets 320–321, 淳祐六年 (1246):

| the text | `method: zhirun` here |
|---|---|
| 閏四月初一日己丑至初五日癸巳 小滿下局 | 閏4/1 己丑 to 閏4/5 癸巳, 小滿 下元 |
| 初六日甲午 超先用芒種上局 | 閏4/6 甲午, 芒種 上元 |
| 十一日己亥至十五日癸卯 先借中局 | 閏4/11 己亥, 芒種 中元 |
| 十六日甲辰至二十日戊申 芒種下局 | 閏4/16 甲辰, 芒種 下元 |
| 二十一日己酉至二十五日癸丑 用芒種上局 | 閏4/21 己酉, 芒種 上元 **閏** |
| 二十六日甲寅至五月初一日戊午 再用芒種中局 | 閏4/26 甲寅, 芒種 中元 **閏** |
| 初二日己未至初六日癸亥 用芒種下局，此閏奇之終也 | 5/2 己未, 芒種 下元 **閏** |
| 五月初七日甲子 入夏至節陰局 | 5/7 甲子, 夏至 上元 |
| 五月初一日戊午 方交夏至節 | 夏至 on 5/1 戊午 |

Then 淳祐七年 (1247): 甲子 on 十一月十五日 takes 冬至上局 two days ahead of a
冬至 on 丙寅 the 十七日, 「其大雪節為甲己所拘，所以不用有閏」. 己酉 opens 清明
上局 with 丁未 and 戊申 still 春分下元, and 己酉 on 六月二十八日 is 正受 for
立秋. Every block is this engine's. Its 芒種 falls a day before the text's, its
清明 two days before, and its 立秋 a day after. As with the 符應經's cases below,
that is the Sun's longitude against a calendar of the day, and the rule reads
whole days from the 符頭.

**The 1246 leap fires at nine days**: 己酉 stands nine days before a 戊午
夏至, which is `MAX_CHAOSHEN` = 8 exactly. The engine intercalates at nine,
and so does this case.

**卷十二 states ten, and works a case that needs ten.** Sheet 316, under
超神接氣閏奇起例:

> 凡過超十日則閏，每於芒種大雪二節內驗超日多少定之。閏者重使前一節局也。假令癸未年
> 十一月初十日大雪節庚申，則超過十一日，合於此置閏，十四日甲子仍舊用大雪節，謂之
> 閏奇，直至二十九日己卯方是冬至上局。

The 癸未 is a 假令, and it is one. No 癸未 year from 1003 to 1903 has 大雪 on
庚申 on 十一月初十 in this engine, and its 「第二年十二月初六日庚辰冬至」 puts a
solstice in a twelfth month. Its arithmetic holds all the same: 超 eleven and
接 four make fifteen, and the next year's 冬至 is 庚辰, one day after the 己卯
head.

Sheets 307–308 work two more cases as 「如某年」, and these do date. One has 冬至
on 庚子 on 十一月初六 and 甲午 opening 冬至上局 six days ahead. The other has
大雪 on 庚寅 on 十一月初二, 冬至 on 乙巳 on the 十七日, and 甲午 to 戊申 repeating
大雪. Searched from 400 to 1912 with a day's latitude in the lunar date, each
pattern turns up twice. **The one pair of consecutive years is 1265
and 1266**, 咸淳元年 and 二年, nineteen years after the 淳祐 cases. In each year
the text's tenth month runs a day off this engine's, which is again a calendar
of the day.

| the text | `method: zhirun` here |
|---|---|
| 1265: 十月二十四日己丑 大雪下局 | 己丑, 大雪 下元 |
| 1265: 二十九日甲午 當起冬至上局, 初六日交節 | 甲午, 冬至 上元; 冬至 on 庚子 |
| 1266: 十月二十一日己卯 已超大雪上局 | 己卯, **小雪** 上元 |
| 1266: 初一日己丑 大雪下局 | 己丑, **小雪** 下元 |
| 1266: 甲午 to 戊申 閏奇 | 甲午, **大雪** 上元, not repeated |
| 1266: 二十一日己酉 方用冬至節上奇局 | 己酉, 冬至 上元 |

The 1266 rows part by one block, and the cause is the summer before them. The
夏至 of 1266 fell on 癸卯 with 甲午 nine days ahead of it, under the true
term and under a mean one alike. This engine intercalated at 芒種 that summer
and the case cannot have: its 己卯 is 大雪上局, which is where the blocks stand
if nothing was repeated in the summer. **So the case lets nine pass and
intercalates at eleven**, which is 卷十二's own 「凡過超十日則閏」. And the summer
of 1266 is the summer of 1246 to the day, with 芒種 eight days ahead and 夏至
nine. 卷十三 intercalates there.

**So one compilation's two juan part on the pin by a day**, as the 統宗 and the
《奇門探索錄》 part on how to count their nine. 卷十三's dated case and its
「近十日」 are at nine. 卷十二's sentence and its datable case are at ten or
eleven. 卷十三 also says 「蓋超神十日，正受十日，接氣十日，而奇閏之理足」, which
is round. Three things in the 1266 reading are inferred and not printed: the
year, from a search; the calendar of 1266, which a search only approximates;
and that no block was repeated in the summer, from one 「已超大雪上局」. It is
recorded as a reading and moves nothing.

**卷十二 uses 折局補局 for something else.** The phrase that names `method:
chaibu` elsewhere here names the wait after a leap block: 「如閏奇之後下局未
滿，已交夏至之節，仍待下局已終，方用正局符頭以接其氣，所謂折局補局也」. Searching
the shelf for 拆補 will find this passage, and it describes 置閏.

**Whose this is, and what it is not.** No author is named. The 淳祐 dates put
卷十三's cases in the 1240s and the datable 卷十二 case in the 1260s. The
《遁甲符應經》's copy in this same compilation carries 淳祐 cases too (§ "《遁甲符應經》
in three copies"). The two share 淳祐七年's 清明 and 立秋, part by a day on the
清明's lunar date, and work different 淳祐六年 cases with different sentences. So
they are not one passage. Whether they are one source is not established, and
both are matter the 大全's recension adds in the same century. For that reason
the work is entered on the 置閏 row as a further statement with its cases, and
on the user's word of the same day it is named beside the 統宗 as a holder of
`method: zhirun` and `leap: solstice`: attribution and transcription are what
a holder needs, and its 卷十三 has both. The
rung does not move: the row is one text that checks itself, and this work
cannot be counted as a second independent one while its two juan disagree on
the pin and its cases may share a source with another work in the same
compilation.

**What the file was bought for is answered, and the answer is 置閏.** Its 起例
is the 符頭 table in 卷十一 and the 置閏 in 卷十二 and 卷十三, and this engine
computes both. The pin at ten is a reading the engine does not compute. It is
recorded and not declared: a divergence in a corpus is not yet a parameter.

**Small things, left as read.** 卷十一 leaf 1 prints 「甲己還生申」 for the 五子遁's
甲. 卷十二 names the three 元 of a 節 by its terms in reverse for the yin half:
「冬至為天元，小寒為地元，大寒為人元，夏至為人元，小暑為地元，大暑為天元，陰陽順逆類倣此」.
And 卷十二 says 「當用冬至閏月者」 two leaves after saying 「閏奇者，非閏月」.

Last checked 2026-10-16.

### 《御定奇門大全》卷十四–十七: 奇門仙機, and the verse that opens 先天要論

Surveyed 2026-10-16 on contact sheets at 50 dpi, sheets 346–418, and read on
the plate at 170 dpi where a 起例 could stand: the opening of 卷十四 on sheet
346 and the opening of 卷十七 on sheets 417–419. Nothing else was read.

**What 奇門仙機 is, on the 版心.** 御定奇門大全卷之十四 opens on the left page
of sheet 346 under the running title 仙機. 卷十四終 is on 367, 卷之十五 opens
on 367, 卷十五終 is on 392, 卷之十六 opens on 392, and 卷十六終 is on 416.
卷之十七, 先天要論, opens on the left page of 417.

**It holds no 起例.** 卷十四 opens on 三奇靜應, 「經曰陽遁順行前取用，陰遁逆行
后取用」, which is when an omen arrives and not how a 局 is found. The rest of
the three juan, by their headings, is omens: the three 奇 by palace, the stems
of an hour, 十二支神, 三奇吉凶斷 and 六儀吉凶斷 in 卷十五, and a 干論 for each
stem in 卷十四 and 卷十六.

**It does hold a table of one stem over another.** 卷十五 runs 六甲加甲 to
六癸加癸 in prose, and 卷十四 and 卷十六 set each 「X加Y」 with a two-character
name in small characters beside it: 乙加辛 青龍逃走 and 丙加庚 熒惑入白 are
legible on the contact sheets. That is the shape of 十干克應, whose register
counts six sources and does not name this one. **So the arrival reopens that
question.** It was answered the same day: the 仙機 carries two tables, and §
"奇門仙機: two more tables" below sets them against J.

**先天要論 opens on 置閏.** 卷十七 leaf 2, the 八十老人騎竹馬歌, after a 賦:

> 二至定陰陽，甲子三元節氣藏，二至須尋真甲子，符頭方合古軒王。五日一候，六十時
> 三候為氣，無移易，甲己上元為候始，數數餘即閏，二至宜。冬至陽遁起一宮…

with 「子午卯酉為上元」 in small characters beside 甲己上元. It goes on to the
ordinary table of the twenty-four terms. That is the rule `method: zhirun`
computes, with the leap at the solstices, and no number of days is named.
The rest of 先天要論 is the next section.

**So the file still shows no 起例 variant.** Fifteen juan of the 大全 are now
read for one, and the two that state a 起例 at length state 置閏.

Last checked 2026-10-16.

### 《御定奇門大全》卷十七–二十四: the rest of 先天要論, which carries the 探索錄's 符經 and the ordinary 局

Surveyed 2026-10-17 on contact sheets at 50 to 60 dpi, sheets 420–588, every
sheet seen for its headings. Read on the plate at 220 dpi, with one leaf at
400: the 符經 run of 卷十七, sheets 430 and 432–434; the 值符歌 of 卷二十,
sheets 484–485 and 488–490. Nothing else is quoted.

**What the eight juan are, settled on the 版心**, which reads 先天要論 and the
juan throughout:

| juan | sheets | what it holds, by its headings |
|---|---|---|
| 十七 | 417–437 | the 八十老人騎竹馬歌 (above); then 九宮別音, 九星合卦所屬, 六親訣, 先天定六親訣, 三元值符以日支論, 天元 · 地元 · 人元九星, 十二值時星, 定身法, 符經用法, 都天轉甲法, 遁甲天元金口訣, 九星轉運歌, 起手總歌, 起訣, 斷中宮九星, 斷數總歌 and 九星斷訣 |
| 十八 | 438–458 | 斷用星訣, 斷數總訣, 五行斷訣, then 斷 by matter: 求官, 求財, 行人, 婚姻, 疾病, 天文, 捕捉, 田宅, 失物, 問孕, 問姓 |
| 十九 | 459–482 | 五符總斷, then a 章 for each matter (名利, 婚姻朋友, 出行, 行人, 詞訟, 疾病, 捕捉, 壽元, 晴雨), then the twelve branches as 類象 under the names of the 月將, from 神后 at 子 |
| 二十 | 483–504 | 陽遁歌 and 陰遁歌, nine 局 each, a 值符歌 to each 局; then the three 局 of each term from 立春 to 穀雨 |
| 二十一 | 505–525 | the terms from 立夏 to 大寒 |
| 二十二 | 526–546 | 克應 of the eight gates: 杜門 from 526, 景門 from 533, 死門 from 540 to 死加震 |
| 二十三 | 547–569 | 休門 from 547, 生門 from 554, 傷門 from 561 |
| 二十四 | 570–588 | 死門 resumed, 死加巽 to 死加中宮; 驚門 from 572, 開門 from 578, and an 八門總歌 |

卷二十四終 is on sheet 588 and 卷二十五 遁甲符應經 opens on 589. The 死門
is split between 卷二十二 and 卷二十四 with three gates between, and each half
opens its juan on a leaf 一. That is the block's own order.

**卷十七 carries the 探索錄's 符經, in its order and with its 按.** 符經用法,
sheet 433, reads 「按查值時飛宮，每用一盤管十二年月日時之吉凶，再用都天轉甲法以管數十年
或數百年後時，再飛九星以觀十二年每年何宮之生克，則用十二局推此於太乙三元推斷之法無二也。
至九星轉運，陽用飛星，陰用伏宮退一法，不過看日前日後于何年月值凶值吉生旺者，與都天轉甲
不同，不可錯用」. 起訣, sheet 434, reads 「其法照二至後三元陰陽順逆，以本日值支定上中
下三元，合於原盤之定數，起子時十二時支干飛佈九宮」. Both are 《奇門探索錄》卷三
pp. 34–35, read on that print 2026-09-10 (§ "The three systems the same juan
states", under "The second work"). This is the second chapter of 探索錄卷三 the 大全
carries, after 超神接氣直指 in 卷一. **What the two copies settle is the text**:
the 按's 都天轉甲 against the 2012 print's 輔甲, and the 符經 not being that
print's own. What they do not settle is the finding the 探索錄 section made of
it. The 起訣 still lays a board with 六親 and a 身位, measured by its own 按
against 太乙, and that is not the 時家 board's 起例. `plate: fei` does not move.
Which work carries which is no more established than it was for 卷一.

**卷二十 and 卷二十一 are the ordinary 局, and every cell read is this
engine's.** Each 局 of 陽遁歌 has a 值符歌 that walks the 六儀 round the
palaces. 「六局值符歌，甲子值符起於六」 is followed by 己 at 兌, 庚 at 艮, 辛 at 離,
壬 at 坎 and 癸 at 坤. That is 陽遁六局's earth plate under `earthPlate: yuan`.
陽一, 二 and 五 were read the same way and agree, except one line: 二局's 辛 is
「到巽及避五虎伏中堂」, which names the centre where the plate has it, and 巽
besides. That is recorded as read. The term table names each 元 by the star
whose palace it opens on, so each digit is read beside what checks it:
「立春三元　天任八　天禽五　天芮二」. Twenty-two of the twenty-four terms
were seen on the contact sheets, and all sixty-six 局 are `JU_TABLE`'s in
`packages/core/src/dunjia/ju.ts`. 穀雨 and 霜降 fall on sheets where the heading
and its numbers part, and were not looked for further. Under each term the
text gives a 卦氣 commentary, which is reading and not placement.

**So the work bought for a 起例 variant shows none in its first twenty-four
juan.** What 先天要論 says of the 局 is the ordinary table and 置閏 at the
solstices. Its gates, its 章 and its 類象 are omens. Read for this question
are 卷一, 卷五 to 卷二十四 and 卷二十五; 卷二 to 卷四 of 景祐秘纂 are not.

Last checked 2026-10-17.

### 《御定奇門大全》卷二十八–三十二: 奇門古本, and the 年家 on 一七四 before 康熙

Surveyed 2026-10-17 on contact sheets at 50 dpi, sheets 659–759, every sheet
seen for its headings. Read on the plate at 220 dpi, with one leaf at 500:
卷二十九's opening, 論三元甲子, sheets 681–683. Nothing else is quoted.

**What the five juan are, settled on the 版心**, which reads 奇門古本 and the
juan throughout:

| juan | sheets | what it holds, by its headings |
|---|---|---|
| 二十八 | 659–680 | 八卦源流部, 奇門總歌, the 八門 and 九星 by palace, 九遁, 遁甲神機賦, the 煙波釣叟賦, 八門直事部 |
| 二十九 | 681–697 | 論三元甲子 (below); then 九宮所主部, 十干所主部, 九遁變化部, 五詐五假部 and 十干遁加部 |
| 三十 | 698–717 | 雜占: 晴雨, 雪, 攻城, 賊, 勝敗, 婚姻, 武舉 and the like |
| 三十一 | 718–737 | 雜占 resumed, from 占買賣 |
| 三十二 | 738–759 | 雜占 resumed, from 占遇難 to 占法遺補 |

The last leaf of 卷三十一, sheet 737, prints 御定奇門大全卷三十終, with 卅一
in the 版心 beside it. That is the block's slip and is recorded as read.
卷三十二終 is on sheet 759, and 乾坤變異錄 opens 卷三十三 on 760. The 雜占 work
their cases on named 局 and hours, 「如冬至上元甲己日癸酉時天蓬為直符加乾六宮」
on sheet 701 among them. They are omens and were not held to the engine.

**論三元甲子 states the 年家 on 一 · 七 · 四.** Sheet 681:

> 上元甲子陰一局，中元甲子陰七局，下元甲子陰四局。一年一符使，共六十年為六甲
> 符頭。上古浩繁刪而不載，惟自元□定元年甲子為上元，明洪武十七年甲子為中元，
> 正統九年甲子為下元，又弘治十八年甲子為上元，嘉靖四十三年甲子為中元，天啟四年
> 甲子為下元。

The □ is a blank on the block, at 500 dpi, where 泰 stands in the other copy.
**That is the epoch chain of 《遁甲集成》第三冊 p. 1162**, entry for entry,
from 元泰定元年 to 天啟四年, under the same three numbers in the same order (§
"The three systems the same juan states"). Two characters part. The block leaves
泰 out. It prints 弘治十八年 for the 甲子 of 1504, which is 弘治十七年, as the
集成 has it. The prose round the chain is worded differently.

**And it works one year, which the hour board's 起例 reproduces.** Sheet 682
goes on: 「天啟四年甲子為下元陰四局，天輔為直符，杜門為直使；至甲戌年天冲為直符，
傷門為直使；至甲申年天芮為直符，死門為直使，推至順治五年戊子，死門在兌七宮，天芮加
四宮，此年奇輪子也」. On the earth plate of 陰遁四局, 甲子戊 stands at 巽, 甲戌己 at
震 and 甲申庚 at 坤, which gives the three pairs of star and gate. 戊子 is four
years into the 甲申 decade. Counted backward from 坤, the 直使 reaches 兌七.
The year's stem 戊 stands at 巽四, and 天芮 goes there. The same count is
《奇門遁甲統宗》卷二's 附年奇門起例, which sends the 直使 to the year's branch
and the 直符 to its stem. The case puts the 古本's text after 1648.

**What this does to the count of witnesses.** On the 年家's three 元,
《遁甲演義》 and 統宗卷二 read 一四七, and 徐昂 checks it on 嘉靖. 第三冊 read
一七四 alone, in tables dated 康熙二十三年 (1684). The 大全 now prints that
reading with the same chain and a case at 1648. It is a second copy of one
line and not a second line: what it settles is the text, two characters of
it, and that the reading is older than the 集成's tables. That is not
doctrine, and no rung moves. Nothing in this section says whether the 年家
board is flown or turned. 「天芮加四宮」 is 加, which the 統宗 uses of the year
board as well.

**The day: six 局 of sixty days, begun on a 甲 or 己 day.** Sheet 682 goes on:
「日奇之法，分陰陽二遁，每遁三局。冬至小寒大寒立春節氣各十五日共六十日為六甲符頭，
自甲己之日起俱作陽遁一局，坎宮起甲子，順布六儀，逆布三奇」. Then 雨水 to 清明 is
陽遁七局 at 兌, and 穀雨 to 芒種 陽遁四局 at 巽. 夏至 to 立秋 is 陰遁九局 at 離,
with 六儀 laid backward and 三奇 forward. 處暑 to 寒露 is 陰遁三局, and 霜降 to
大雪 is 陰遁六局. Each 局 is four terms and sixty days. That is a 日家 laid with
a plate of stems, which is not the board `system: rijia` lays: that board is
the 太乙 nine stars and 休門 three days to a palace. It is a statement of how a
sixty-day 局 is begun, on a board this engine does not lay. **The 統宗's own
rule, read on 2026-11-02, is about the same board**, a day laid with a plate of stems, and begins its 局 on a
甲子 with a leap: § "The 統宗's sixty-day 局, read on the plate, which lays
another board".

**The month: five years to an 元**, 「月奇者五年，共六十個月，一月一符使」, with no
palaces named.

**So the 古本 shows no 起例 variant of the hour board.** Read for one are 卷一
and 卷五 to 卷三十二. 卷二 to 卷四 of 景祐秘纂 are not.

Last checked 2026-10-17.

### 《御定奇門大全》卷三十三–三十八: 乾坤變異錄, which is omens of the sky and the ground

Surveyed 2026-10-17, sheets 760–893. The juan were bracketed by the sheets
with a blank half, `blanks.py` in `texts/qimen/daquan-tools/`, and each
bracket was confirmed on the 版心 and on the opening leaf. Contact sheets at
50 dpi covered sheets 760–791, 808–815, 832–839, 856–863 and 872–879, and
edge strips every sixth sheet covered the rest. Nothing was read on the
plate, and nothing is quoted.

**What the six juan are.** The 版心 reads 乾坤變異錄 throughout:

| juan | sheets | what it holds, by its headings |
|---|---|---|
| 三十三 | 760–783 | a 序, then 占天部第一 and 占地山石部第二, then the sun's 暈, 珥 and eclipses |
| 三十四 | 784–806 | the sun, resumed: stars and 氣 beside it, 日月並見 |
| 三十五 | 807–828 | the moon against the lodges and the stars, 月犯 |
| 三十六 | 829–851 | 雲氣 entering the lodges and the palaces of the sky |
| 三十七 | 852–872 | 雲氣 over a city, 占城可攻雲氣第九, then 占風部第一 |
| 三十八 | 873–893 | the eight winds by term, 占旋風第二, 占雨第三, thunder and hail |

**卷三十九 is not this work.** It opens on sheet 894 under
禽遁秘訣陰符經 with 七曜禽星會者 and 初禽起例, and its 版心 reads 禽遁秘訣.
The 目錄 gives 乾坤變異錄 卷三十三–三十九 and 禽遁陰符經 卷四十–四十二, and the
plate moves the boundary one juan earlier. The blank halves put 卷三十九 at
894–916, 卷四十 at 917–940, 卷四十一 at 941–960 and 卷四十二 at 961–982, and
奇門秘訣 opens 卷四十三 on 983. Those four brackets were confirmed on the 版心
and nothing in them was read.

**So the work has no 起例 of any board.** Its omens read the sky and the
ground directly, by a 暈, a cloud or a wind, and nothing in them is laid
on a 局. Read for a 起例 are 卷一 and 卷五 to 卷三十八.

Last checked 2026-10-17.

### 《御定奇門大全》卷三十九–四十二: 禽遁秘訣陰符經, which is 演禽 with a 遁甲 run inside it

Surveyed 2026-10-18 on contact sheets at 50 dpi, sheets 894–983, every sheet
seen for its headings. Read on the plate at 220 dpi: sheets 921–926 and 930.
Nothing else is quoted. A search of the transcribed texts on the shelf for
the 遁甲歌's opening line and for 飛宮掌訣 returned nothing. That locates no
parallel, and it is not a negative.

**What the four juan are, settled on the 版心**, which reads 禽遁秘訣 and the
juan throughout, and on the opening and closing leaves:

| juan | sheets | what it holds, by its headings |
|---|---|---|
| 三十九 | 894–916 | 七曜禽星, 初禽起例, 翻禽倒將, 十二宮生尅制化, 二十八宿禽名, 七元甲子旬頭, 暗金伏斷, the twenty-eight lodges one by one, 總論, then 合, 離, 伏 and 勢, and 二十八宿破陣法 |
| 四十 | 917–940 | 二十八宿藏身法, 推六星值日歌, 行兵忌日; then a 遁甲 run, sheets 922–931 (below); then 三刑, 滅沒日, and omens of wind and 氣 over an army |
| 四十一 | 941–960 | 推十二月征戰背生擊死法, 孤虛, 華蓋 and the 將帳 laid for each of the six 旬 on figures of the twelve branches, 出兵安營寨法, day tables, and omens of birds and clouds by the hour |
| 四十二 | 961–982 | 五姓兵法, the 法 of an army by their numbers, then 風, 雲, 日, 月 and 星 象, 太白, 虹, and 飛禽 and 走獸 象占 |

卷三十九終 is on sheet 916, 卷四十終 on 940, 卷四十一終 on 960 and 卷四十二終
on 982. 奇門秘訣 opens 卷四十三 on 983 with 奇門大小將辨.

**Most of the work is 演禽**: the seven luminaries and the 禽 of a day or an
hour, read for a battle. Nothing in it is laid on a 局.

**The 遁甲 run in 卷四十 states the ordinary 起例.** It opens on sheet 923 with
a 遁甲歌:

> 遁甲窮推天地玄，先將節氣定根原。春從艮起夏當巽，秋過坤宮冬到乾。二至坎離分
> 逆順，双分震兌貫三川。甲己在仲為上局，孟為中局季下元。

The punctuation is ours. The verse goes on to the earth plate, the 三奇, and
the 直符 and 直使 moved to the hour's stem: 「專取旬頭直符使，時干支上定飛遷」.
Under the verse the run says the same thing in prose: 「立春在艮上起甲子，立夏在巽上起甲子，
立秋在坤上起甲子，立冬在乾上起甲子」. The eight palaces are the 上元 of the
eight nodes in `JU_TABLE` in `packages/core/src/dunjia/ju.ts`: 冬至 一, 立春
八, 春分 三, 立夏 四, 夏至 九, 立秋 二, 秋分 七 and 立冬 六. Sheet 930's
飛宮掌訣法 gives the same eight palaces again in verse, 「立春艮上青山色，春分震上好詳推」
and so on.

「甲己在仲為上局，孟為中局季下元」 reads the 元 off the 符頭's branch. `chaibu`
and `zhirun` both do that, and `maoshan` does not read the 符頭 at all. The
verse does not say which term a 符頭 is matched to, and that is where
`chaibu` and `zhirun` part. So it is a statement of the table and it takes
no side between them.

**And it works one hour, which the engine reproduces in all five palaces it
names.** Sheets 925–926, under 五不擊:

> 天乙真符直使九天九地出門皆不可擊。假令用陽遁八局丙辛日卯時，天乙在二宮西南，
> 乃天上直符擊其衝；九天在九宮正南；生門在三宮正東；九地在四宮東南；直使在八宮
> 東北。已上五宮不可擊之。

The hour is 辛卯, in the 甲申 decade. On the engine's 陽遁八局 the 直符 天蓬
stands at 坤, 九天 at 離, 九地 at 巽, 生門 at 震 and the 直使 休門 at 艮. That
is the table `texts/qimen/daquan-juan05-10-hours/engine.json` holds, under
every value of `centreLodging` and `spirits`, with `earthPlate: yuan`. Under
`earthPlate: xun` the 直符 lands at 巽 and the case does not hold. So this is
one more hour of the 大全 laid on the plate of the 元 and turned. The
compilation already holds both values for its 卷五–十, so no holder and no
rung moves.

The rest of the run is the ordinary matter, located and not read: 遁甲所喜,
which is the 九遁; 三奇得使, 玉女守門, 趨三避五, 天馬方 and 地戶方, 三奇帝星時,
五墓論, the 格 from 伏干 to 飛宮, and 遁甲倫覽. 卷四十一's 華蓋 figures place
the 將帳, 天門 and 地戶 for each 旬 on the twelve branches. They are not a
palace board, and they are recorded without being weighed.

**So the 禽遁 lays no 奇門 board of its own and shows no 起例 variant.** Read
for one are 卷一 and 卷五 to 卷四十二. 卷二 to 卷四 of 景祐秘纂 are not.

Last checked 2026-10-18.

### 《御定奇門大全》卷四十三–四十八: 奇門秘訣, which carries a commentary on the 煙波釣叟歌

Surveyed 2026-10-19, sheets 983–1116. The juan were bracketed by
`blanks.py` in `texts/qimen/daquan-tools/`, and each bracket was confirmed on
the 版心 and on its closing leaf. Every sheet was seen on contact sheets at
50 dpi. Read on the plate at 170 dpi: sheets 1038–1040, 1057–1064 and
1082–1086, sheet 1103 at 120 dpi and one column of 1059 at 400 dpi.
Nothing else is quoted, and the punctuation is ours.

**The work is six juan, and 寶鑑摘要 opens on 卷四十九.** The 目錄 gives
奇門秘訣 卷四十三–四十九. The 版心 reads 奇門秘訣 throughout, from 鈎叟歌 on
with 鈎叟歌 beside it:

| juan | sheets | what it holds, by its headings |
|---|---|---|
| 四十三 | 983–1001 | 奇門大小將辨, the 占 of an army from 占城 to 占賊臨境, 奇門出師十六占, then the 主用 and 尅應 訣 of the eight gates, the nine stars, the three 奇 and the ten stems |
| 四十四 | 1002–1026 | what the twelve branches, the eight trigrams, the gates, the stars, the eight spirits and the ten stems stand for, 奇門占卜凡例, then 占失六畜, 占天時, 占歲時 and 占國朝 |
| 四十五 | 1027–1046 | 占出征 to 占人在何方, about twenty matters, then 三合, 五合, 六合, 驛馬, 旬空 and 卦中空亡 |
| 四十六 | 1047–1070 | 鬼谷三元註解 and 訂釋煙波釣叟歌: the 一千八十局, the hand of nine palaces, the 九陽 and 九陰 節氣歌 with a table, 超神接氣 and 置閏, 直使 and the 六儀 |
| 四十七 | 1072–1095 | the 歌 continued: the 格 of one stem over another, 三奇得使, 玉女守門, 天三門地四戶, 天網, 伏吟 and 反吟, 擊刑, 三奇入墓, 五不遇時, the eight spirits |
| 四十八 | 1096–1116 | the 歌 to its end: the nine stars by month, 天乙 and 擊衝, 亭亭白奸, the 九遁, and the 格 of 庚 and of the 奇 |

卷四十五終 is on sheet 1046, 卷四十六終 on 1070, 卷四十七終 on 1095 and
奇門秘訣卷之四十八終 on 1116; 御定奇門大全卷之四十九 · 寶鑑摘要 opens on 1117.
That is the fourth time the 目錄's juan numbers are wrong. Sheet 1071 is a
paper wheel of the gates, photographed lying across a page.

**Its 局 table agrees with `JU_TABLE` in twenty-three terms and contradicts
its own verse in the twenty-fourth.** The 九陽節氣歌, sheet 1057, and the
九陰節氣歌, sheet 1059, give the 上元 of every term:

> 冬至小寒及大寒，天地人元一二三；立春雨水并驚蟄，依艮順增八九一；春分清明并
> 穀雨，從震順行三四五；立夏小滿芒種氣，四五六兮列成例。

> 夏至小暑及大暑，九八兮七還退數；立秋處暑並白露，從二卻行於一九；秋分寒露及
> 霜降，七六五兮以此向；立冬小雪並大雪，六五四兮作此訣。

That is the 上元 column of `JU_TABLE` in `packages/core/src/dunjia/ju.ts`.
A table follows each verse with all three 元, by terms that share a row,
from 「冬至驚蟄一七四」 to 「大雪四七一」. Every row is the engine's but the last
of the yang half, which reads 「芒種九三六為法」. The engine has 六三九, and
the verse two leaves earlier gives 芒種's 上元 as 六. 九三六 is 夏至's row,
which comes next. It is recorded as a slip and not weighed.

**It states 置閏 at nine days, and at 芒種 and 大雪.** Sheets 1062–1063 follow
the 符頭 of the three 元 and 「五日都來換一元，超神接氣為準的」 with:

> 若節氣未至而符頭先至為之超；若節與符頭同至為正受；若節氣先至而符頭後至為之接。
> 然接氣之後必逢正受，正受之後必有超神。若超之多而過九日，或過十日，或過十一日，
> 必當置閏。置閏之期必芒種大雪之間。

and on the next page 「置閏之法必超過九日。若未過九日而止八日，不可置閏」.
Eight days keeps the 超神 and nine intercalates, which is `MAX_CHAOSHEN` = 8
in `packages/core/src/zhirun.ts`. The block is set at 芒種 or 大雪, which is
`leap: solstice`. This is 卷十三's pin and not 卷十二's: a third statement of
置閏 inside the compilation, and the second at nine. It works no case. The
大全 is already named a holder of `method: zhirun`, so no rung moves.

**One worked case names a 局 that no method lays on its day.** Sheet 1040,
under 占人在何方:

> 假令六月初一日是壬寅日己酉時，占庚戌命人在何方吉凶。此係小暑中局陰遁八局，
> 法當于八局地盤逆行。庚戌命屬甲辰所管，令甲辰在四宮，乙巳在三宮，丙午在二宮，
> 丁未在一宮，戊申在九宮，己酉在八宮，庚戌在七宮，知其人在西方。

The earth plate the case walks is 陰遁八局's, with 壬 in 四. 壬寅's 符頭 is
己亥, a 孟 day, so 中 is the 元 the 符頭 gives. But 陰遁八局 is 小暑's 上元,
and its 中元 is 二. No year is printed. On the engine's calendar, 六月初一
falls on a 壬寅 day after 小暑 in 1228, 1285, 1352, 1409, 1662 and 1719 (a
search of 1000 to 1750). At 己酉 on each of those days, `chaibu` lays 陰遁二
中元, and so does `zhirun` everywhere but 1409, where it lays 大暑's 陰遁一.
`maoshan` lays 陰遁八 上元 in 1228 and 1285 and other 局 in the rest. So
either the 元 or the 局 is miswritten, and the case confirms nothing about
any method. It is recorded.

**It seats the eight spirits by the hour's stem, and that is `spiritSeat:
yinshi`.** Sheets 1085–1086, under the 歌's line on 直符, 六合, 太陰, 九天 and
九地, read whole at 170 dpi on 2026-10-20:

> 陽符順，後一為九天，後二位九地，前二為太陰，前三為六合；陰符逆布，前一為九天，
> 前二為九地，後二位太陰，後三為六合。起例從直符。如遇甲乙丙丁戊五時為陽者，天盤
> 直符在何宮，即於何宮起直符；如遇己庚辛壬癸五時為陰者，看地盤直符坐何宮，即於何
> 宮起直符；如直符入中宮，無論陰陽，俱從地盤起符。

The list of the eight spirits and their phases follows on 1086, with 白虎 「一本
作勾陳」 and 玄武 「一本作朱雀」, then 張良's sayings on each. The division of
the hours is the 歌's own, 「甲乙丙丁戊陽時，神居天上君須知，坐擊全憑天上奇，陰時地下亦如之」,
on sheet 1103, read at 120 dpi. There the commentary reads the 神 as the 奇 a
striker sits on, 「天盤上之奇神」, and here it applies the same division to
the spirits. The list is read in § "The phases of the eight spirits", where it is
`spiritPhase: branch`.

**What it moves is the seat and nothing else.** The 陽符 and 陰符 of the
sentence before are the 符 of the two dun, as 《遁甲演義》 uses the words —
「陽符左為前數，陰符右為前尋，陽遁從冬至…」 — so the ring runs forward in
a yang chart and back in a yin one under both seats, with the engine's order.
The engine seats the 值符 spirit at every hour where the heaven-plate 值符
lands (`spiritPlate` in `packages/core/src/dunjia/plates.ts`), and that is
`spiritSeat: tianpan`. Under `yinshi`, at an hour whose stem is 己 to 癸, and
at any hour the heaven-plate 值符 lands in the centre, the ring starts from
the palace the decade's instrument stands in on the earth plate, lodged as
`centreLodging` says. 庚 and 壬 are yang stems and yin hours here: the
commentary divides the ten at 戊.

**The compilation's own hour tables lay the other seat**, and that is why the
default has a holder. `texts/qimen/daquan-juan05-10-hours/` holds 101 spirit
claims transcribed from 卷五–十. Thirty-nine stand at a 己 to 癸 hour where the
two seats differ, compared by seat so that the fifth and sixth spirits match
whatever they are named: 38 agree with `tianpan`, and one, 陽遁五局 癸卯, with
`yinshi`. That one was read on the plate, sheet 154, and reads as transcribed,
「乙傷在巽合太陰」; `tianpan` puts 六合 there. The print names 太陰 where the
engine has 六合 twice more, 陽遁八局 戊戌 and 陰遁七局 庚子, at hours where
neither seat gives 太陰, so the one agreement is that slip a third time and not
a board drawn by the rule.

**Two works, so two readings.** 卷五–十 run under the 版心 奇門秘纂 and these
juan under 奇門秘訣: the compilation prints both, and neither names an author.
Each is attributed to the work that carries it, the commentary is a procedure
sufficient to compute and was read on the plate, and the reconstruction meets
no contradiction. That is what § "What a value named for a school must show"
asks of a computed value, and a second agreeing witness is
not among it. So the commentary enters `WITNESSES` as `qimenmijue` and holds
`yinshi`; `qimendaquan`, which names the hour tables, holds `tianpan`. It is on
rung 5: one witness, and no board worked by it.

**And it quotes 三璋 for a 入墓 the engine does not lay.** Sheets 1083–1084:

> 三奇入墓，三璋謂六乙日奇下臨六宮，六丙月奇下臨六宮，六丁星奇下臨八宮也。有不
> 論干之陰陽而概以木墓在未而以二為墓、概以火墓在戌而以六為墓者，非。

丙 in 乾 and 丁 in 艮 are `TOMB` and `dingTomb: gen` in
`packages/core/src/dunjia/patterns.ts`. 乙 in 乾 is the twelve stages' 戌,
which the comment on `TOMB` sets aside. The reading this passage rejects, 乙
in 二, is the engine's. The 符應經, in both its copies, gives under 璋曰 乙
in 坤 and 丁 in 乾 with 丙. So the name 璋 is quoted here for the opposite of
both cells the 符應經 gives under it. It is recorded, and no value moves.

**The rest is 占 and what things stand for.** 卷四十三–四十五 read a matter
off the gates, the stars and the stems, and 卷四十七–四十八 comment on the
歌's later lines: the 格, 三奇得使, 玉女守門, 伏吟 and 反吟, 五不遇時 and the
九遁. Those were located on the contact sheets and not read.

**So 奇門秘訣 states the ordinary 起例 and the engine's pin.** What it adds
is two readings: the spirits seated by the hour's stem, which the engine
computes as `spiritSeat: yinshi`, and 乙 buried in 乾, which it does not. Each
is one commentator's. It also has a
slip in its table and one in its case. Read for a 起例 are 卷一 and 卷五 to
卷四十八. 卷二 to 卷四 of 景祐秘纂 are not.

Last checked 2026-10-20.

### 《御定奇門大全》卷四十九–五十七: 寶鑑摘要, which is the 統宗's 起例 and a book of 占 with its cases

Surveyed 2026-10-20, sheets 1117–1302. The juan were bracketed by
`blanks.py` and every bracket was confirmed on the 版心 and on its closing
leaf. 卷四十九 was read whole on the plate at 170 dpi, and the 置閏 passage at
450. Three readers transcribed every worked case of 卷五十–五十七, a range of
sheets each, to the brief in `texts/qimen/daquan-juan49-baojian/cases/`. Every
passage quoted here was read again on the plate. The punctuation is ours.

**Nine juan, and the work ends on 卷五十七.** The 目錄 gives 寶鑑摘要
卷五十–五十七. The 版心 reads 寶鑑摘要 from 卷四十九 on, since 奇門秘訣 closed a
juan early:

| juan | sheets | what it holds, by its headings |
|---|---|---|
| 四十九 | 1117–1142 | 起例: the nine stars, the eight gates, the 三奇 and 六儀, the eight spirits, the 局 of the two dun, 八節, 三元, 符使, the 年, 月 and 日 boards, 超神接氣 and 置閏, then what the stars, gates and spirits stand for |
| 五十 | 1143–1163 | 奇門吉格, from 奇門會合 to 五不擊 |
| 五十一–五十二 | 1164–1204 | 八門臨時斷決, each gate over each palace with its hexagram |
| 五十三 | 1205–1226 | verse and 賦: 漢陰居士歌, 神機賦, 指迷賦, 專征賦, 混合百神, then 天時 |
| 五十四 | 1227–1246 | 十干尅應歌 and the war doctrine: 出兵方, 三勝地, 五不擊, 下營法 |
| 五十五 | 1247–1266 | 奇門提要: 占地理, 占人物, 占晴雨, 占賊 |
| 五十六–五十七 | 1267–1302 | 占 by matter, from 占伏兵 to 占行兵 |

卷四十九終 is on sheet 1142, 卷五十五終 on 1266, 卷五十六終 on 1284 and
卷五十七終 on 1302.

**卷四十九 is the 統宗's 卷一–二 again.** Its 起例 runs heading for heading as
《奇門遁甲統宗》卷二 does, which the shelf already holds as 《御定奇門寶鑑》卷二
and in 遁甲集成 第四冊, and it closes on the 統宗卷一's 置閏法 with the Kangxi
example. So it is one more copy of one text, and what it buys is the collation.
The 甲午 slip stands here too, 「去符頭甲午日共超七日」 on sheet 1131, so the
slip is upstream of every print. Its own variants are of the ordinary kind,
read at 450 dpi:

- 「至五十七年五月二十四日壬申卯初二刻夏至十五日即為甲子上元」, where the
  統宗 has 十六日. Two columns later the same passage writes 「自十六日甲子」,
  and the engine puts 甲子 on 五月十六, so 十五 is this print's slip.
- 「至十五日而芒種上中下三局已足矣」, where the 統宗 has 「至十六日為」. Three
  blocks of five from 初一 end on 十五, so here this print's reading is the
  one the count wants.
- 「六月初二日卯日始得夏至上局」, the 己 of 己卯 dropped; 「正局」 for 正授.

The count is unchanged: the passage still counts its nine days inclusively,
the engine is still one day loose against it, and it is still one passage. The
section "置閏 has a dated worked example, and it moves the pin by a day" is
where that stands.

**It states the default seat of the spirits.** Sheet 1123:

> 小直符加大直符法：以最上盤之直符加于九星直符所臨之宮，次即螣蛇以至九天，陽順陰逆。

The 統宗 has it on its 卷二, read on the plate in the 故宮 copy at series p. 8:
「以最上盤之值符加於九星值符所臨之宮，次即騰蛇以至九天，陽順陰逆」. The spirit
值符 goes where the star 值符 has gone, at every hour, which is `spiritSeat:
tianpan`. So `tianpan` is held by the 統宗 as a rule, beside the hour tables of
卷五–十 that lay it.

**And its cases split on that seat.** 卷五十五–五十七 work 31 cases, each naming
a 局 and an hour and then where things stand; 卷五十三 works one more. The
engine's step functions lay every one of them
(`texts/qimen/daquan-juan49-baojian/check/board.mjs`). Nearly every star,
gate and stem they place is where the engine puts it. Four name a spirit at a
己 to 癸 hour where the two seats differ:

| case | sheet | what it says | `tianpan` | `yinshi` |
|---|---|---|---|---|
| 陰遁九局 辛巳, 占婚姻 | 1274L | 「庚在九宮六合亦在九宮」 | 六合 in 9 | 玄武 |
| 陽遁九局 庚辰, 占走失 | 1278R | 「六合在坎一宮」 | 六合 in 1 | 值符 |
| 陽遁四局 癸卯, 占上官吉凶 | 1269L | 「六乙休門如太陰宮為重詐」 | 乙 and 休門 in 1 with 勾陳 | 太陰 with them |
| 陰遁一局 壬戌, 占失物 | 1279L | 「甲子戊到三宮不見元武」 | 玄武 in 3 | 六合 |

Two lay the seat the work states and two lay the 奇門秘訣's. The two that agree
with `yinshi` were read on the plate and read as transcribed. A work that states
one rule and draws boards by both is not a second witness to either, so no rung
moves. The split is recorded against the row of `spiritSeat: yinshi`. The two
for `tianpan` fall at 庚 and 辛 hours and the two for `yinshi` at 壬 and 癸;
four boards are too few to make that a third rule, and it is recorded as it
falls.

**Two of the cases lay readings the engine computes as a choice.** 陰二局 丙子,
1270R, reads 「六丁臨一宮」. 丁 is the centre's stem, and it reaches 坎 only by
riding the turn with 坤's 戊, which is `centreStem: host`, the reading of the
hour tables of 卷五–十. And the case that closes 漢陰居士歌, below, is laid
with the centre lodged in 艮. One case disagrees with every value: 陽二局 丙午,
1269L, puts 「六庚加地盤九宮」 where 庚 stands over 坎.

**漢陰居士歌 lodges the centre by the dun, and that is `centreLodging: dun`.**
Sheets 1205–1207, read at 170 dpi and doubtful characters at 400:

> 休使蓬符居坎水，任生艮土寄陰禽，衝陽震木從三起，巽藏杜輔景英離，坤寄陽禽芮死隨，柱驚七兌開心六

The verse walks the nine stars and the eight gates round their palaces and
puts the centre's 禽 in 艮 under yin and in 坤 under yang. That is the reading
《御定奇門寶鑑》 reports of a variant copy, 「一本陰遁寄艮，陽遁寄坤」, now stated
by a text as its own. It then works one board:

> 假令中元用白露，陰起三宮，甲子戊己庚辛壬癸逆行，乙丙丁奇四五六。時如己日用丙寅，支遁於蓬，干在禽，即以直符衝到艮，坎加直使是傷門，丁休六合同臨兌

白露中元 is 陰遁三局, and 丙 stands in the centre on its earth plate. Lodged in
艮 under `dun`, the engine sends the 值符 天衝 to 艮, the 值使 傷門 to 坎, and
puts 丁, 休門 and 六合 together in 兌, all four as the verse has them. Under
`kun` the 值符 would go to 坤 and none of the three would stand in 兌. So the
verse is a holder of `dun`, by attribution and by a board, and enters
`WITNESSES` as `hanyinjushi`; the 寶鑑 stays beside it as the reporter. It is one
witness, so the row stays on rung 5.

The same verse states 置閏 before the solstices, 「置閏須于二至前，雪重用巽種重
乾，凡遁九日或十日疊作三元」, with nine or ten days and the count unsaid. It
also prints 「陰局逆儀奇順行，陽局逆奇儀順布」 with 逆 in both clauses, read at
400 dpi, which is a slip: the yang half lays the 儀 forward.

**The rest is 占 and omen.** 卷五十–五十二 name 格 and read a gate over a
palace; 卷五十四's 出兵方 divides the hours as the 奇門秘訣 does,
「陽時宜從天盤直符下出兵，陰時宜從地盤直符下出兵」, but for a direction to march
and not for a seat. 卷五十五–五十七 read matters off the board and hold no 起例.

**So 寶鑑摘要 states the 統宗's 起例 and adds three things to the register**:
the 統宗 as a holder of `spiritSeat: tianpan`, a holder for `centreLodging:
dun`, and four boards that split on the seat of the spirits. Read for a 起例
are 卷一 and 卷五 to 卷五十七. 卷二 to 卷四 of 景祐秘纂 are not.

Last checked 2026-10-20.

### 《御定奇門大全》卷五十八–五十九: 吉凶格解, which names 門迫 the other way round

Surveyed 2026-10-22, sheets 1303–1364. The juan were bracketed by
`blanks.py` and each bracket was confirmed on the 版心; contact sheets at 50
dpi covered every sheet. Read on the plate at 170 dpi: 1316–1318, 1325–1326,
1328–1331, 1333–1337 and 1360–1363, and 1362 again at 400. Every passage
quoted here was read on the plate. The punctuation is ours.

**Two juan, as the 目錄 says.** The 版心 reads 吉凶格解 throughout, and the
headings below were read off the contact sheets:

| juan | sheets | what it holds, by its headings |
|---|---|---|
| 五十八 | 1303–1332 | 釋吉格: the 九遁, 三詐 and 五假, 天三門 and 地四戶, 玉女守門, 三奇得使, 三奇遊祿, 五不擊, the 三勝地; from 1323 釋凶格: 三奇受制, 三奇入墓, 六儀擊刑, 時干入墓, 損明時, 五不遇時, 伏吟, 返吟, 大格 and 小格, 刑格, 上格, 天乙伏宮 and 飛宮, 伏干 and 飛干 |
| 五十九 | 1333–1364 | 凶格 continued: 太白與天乙, the 干格 of the year, month, day and hour, 悖格, 宮迫制格 and 門迫, 三奇受制 again, 天網四張; then 論奇門九遁, 論三詐, 論五假, 論三避五, 論五不擊, 論三可勝, 風后吉凶條例總註, and from 1352 a summary of the 格 to the end |

卷五十八終 is on sheet 1332 and 卷五十九終 on 1364. 寶鏡圖 opens 卷六十 on 1365.

**No 起例.** Every entry names a configuration on a board already laid, and
none says how the board is laid.

**What the engine computes, the work mostly defines as the engine does.**

- 六儀擊刑, 1325L: 「甲子忌卯三，甲戌忌未二宮，甲申忌艮八宮，甲午忌午九宮，甲辰忌四宮，
  甲寅忌四宮」, and again as a verse on 1326R. These are the six of `STRIKE`.
- 五不遇時, 1328R: the ten hours from 甲日庚午時 to 癸日己未時, each the hour
  whose stem controls the day's at its own polarity, as `wubuyu` derives them.
- 伏吟 and 反吟, 1328L and 1329R: 「天蓬加地天蓬」 and 「天蓬加地天英」, the star
  at home and the star facing home.
- The stem over the stem: 大格 「庚加癸」 and 小格 「庚加壬」 (1329R), 刑格
  「庚加己」 (1329L), 青龍逃走 「乙加辛」 and 白入熒 「庚加丙」 (1361R), 熒入白
  「丙加庚」 (1361L), as `STEM_PAIRS` names them. 庚 over 壬 stands under two
  names in one juan: 小格 on 1329R, with 「又云小格癸加庚」, and 上格 on 1330R.
  That is the pairing the comment on `STEM_PAIRS` carries as 上格 against
  witnesses that read 小格, and here one work prints both. 壬 over 庚 is
  羊入虎穴格, 1336R, where `stemPairs: jinhan` names it 太白擒蛇.

Three things the engine does not compute are defined as § "The imperial print
that states the turn, and counts the centre in" has them: 天乙伏宮 「天上六庚加地當局十時直符」 and 飛宮
「天上當旬直符加地下庚」 (1330), 伏干 「天上六庚加本日之日干」 and 飛干 「天上今日之
日干加地六庚之上」 (1331R).

**門迫 is named for the gate that suffers.** Sheets 1336L and 1337R:

> 宮迫制格：休臨九，驚開臨三四，生死臨一，傷杜臨二八五，景臨六七。主百事不吉。
> 門迫：休加坤艮，生死加震巽，景加坎，驚開加離，杜傷加乾兌。經云：吉門被迫吉事不成，凶門被迫凶災尤甚。

The first list is the thirteen cells `menpo` derives, the gate controlling its
palace, with the centre added under 傷杜, where no gate stands on this
engine's boards. The second is the converse: water under earth, earth under
wood, fire under water, metal under fire, wood under metal, thirteen cells,
each the relation a palace reports as `kewo`. The summary that closes
卷五十九 says it again in four characters a side, 1363L: 「門迫宮制門」,
「宮迫門制宮」.

So this is the reading the sentence above the 符應經's list states and its own
cells do not (§ "《遁甲符應經》 from 三甲 to its 後序"), now stated by a work
that lays thirteen cells on it, twice. The 經云 that follows is the sentence the
符應經 sets over the engine's cells. On the other side stand the 統宗's 卷一,
eleven cells; the 符應經's cells, thirteen; and **《奇門遁甲秘笈大全》卷十五**,
whose verse was read on the plate in the 省思堂 print, p. 223:

> 驚開三四休臨九，傷杜還歸二八宮，生死排來居第一，景門六七總相同，吉門被迫吉不就，凶門被迫禍重重。

That is the engine's thirteen, called 被迫. So two lines name the same two
relations the opposite way round, and each lays its cells. Which cells carry
the name 門迫, and its 凶, is a divergence between practitioners and not
between copies. **It is `menpo` since 2026-10-22, on the user's word**:
`menzhigong`, the default, names the gate controlling its palace 門迫, and
`gongzhimen` names the palace controlling its gate 門迫 and marks the converse
宮迫, both 凶 as the work gives them. The relation each palace reports is the
same under both, and a test holds the marks to it.

**入墓 is a verse here, and the same verse elsewhere moves 乙.** Sheet 1325R:

> 三奇入墓格。歌曰：三奇入墓百不祥，六乙臨坤請避之，丙奇一位臨乾去，諸般動用便休依，更忌丁奇居艮上。

乙 in 坤, 丙 in 乾 and 丁 in 艮 are `TOMB` and `dingTomb: gen`. So 吉凶格解
enters `WITNESSES` as `jixionggejie` and holds `gen` beside the 統宗. It is
named apart from `qimendaquan`, since the compilation's 卷二十六, the 符應經's
list, buries 丁 in 乾. Its closing summary, 1362L, read at 400 dpi, gives 乙
two palaces: 「三奇入墓：丙奇入六，丁奇入八，乙奇入二六」. The comment on `TOMB`
already says some schools give 乙 both, and here one work gives 乙 one palace in
its entry and two in its summary.

**《奇門遁甲秘笈大全》卷十五 has the verse in another recension.** 省思堂 print
p. 223, the leaf after the 門迫 verse:

> 三奇入墓歌：三奇入墓百不宜，乙丙臨乾請避之，丁奇一位臨艮上，諸般動作盡休休。

乙 goes with 丙 to 乾 and 丁 to 艮: the three cells 奇門秘訣 quotes from 三璋
and argues against 乙 in 二 (§ "《御定奇門大全》卷四十三–四十八"). The
simplified transcription on the shelf reads 「丁奇乙未临艮土」 for
「丁奇一位臨艮上」, two slips in seven characters on the line that carries a
cell. The two recensions are not one line miscopied: each moves a different
stem to the half-line 一位, and 奇門秘訣 gives 乙 in 乾 a reason. So 乙 in 乾
now has a verse stating it and a commentator arguing for it. **It is `yiTomb:
qian` since 2026-10-22, on the user's word**, beside `kun`, the default. The
two are an axis apart from `dingTomb`, since each text names the palace of
each 奇. The 秘笈大全 buries 丁 in 艮. It is not named
a holder of `gen` on the day the section was written, because a board under
`gen` then laid 乙 in 坤. With 乙 an axis of its own it holds `gen`, and so does
奇門秘訣's 三璋, 「六丁星奇下臨八宮」.

**三奇得使 is stated here as the 符應經 states it.** Sheet 1318R:

> 三奇得使格：乙逢犬馬，丙鼠猴，六丁玉女騎龍虎。乙奇臨甲午甲戌，丙奇臨甲子甲申，丁奇臨甲辰甲寅。

That is 「甲戌甲午乙為使，甲子甲申丙為使，甲辰甲寅丁為使」 under 葛洪 in the
符應經, pairing for pairing, and the mnemonic is a line of the 煙波釣叟歌. No
case is worked. The row of § "What is refused, and why"
gives disagreement over the pairings as its reason, and the register names no
work that pairs them otherwise. It was re-read the same day: § "三奇得使 re-read".

**And two names the engine uses, used for something else.** 天網四張格, 1337L:
「六癸加時干是也」, 癸 over the hour's stem, where `stemPairs: jinhan` names
天網四張 for 癸 over 癸. And the closing summary, 1362L, sets 刑格 over 「庚加癸」
with a gloss on 盜氣, where the work's own entry on 1329L, the verse and the
engine give 庚 over 癸 as 大格 and 刑格 as 庚 over 己. The work disagrees with
itself there, and the engine follows its entry.

**So 吉凶格解 lays no board and defines nearly all the 格 the engine names as
the engine names them.** It adds a holder of `dingTomb: gen`, and two readings
built the same day on the user's word: 門迫 named for the gate that suffers,
`menpo: gongzhimen`, and 乙 buried in 乾, `yiTomb: qian`. Each has a rung-5 row
of its own. No existing rung moves. The 門迫 row stays on rung 3: the derivation is what it stands
on, and which cells carry the name is a question about the name. The 入墓 row
stays on rung 5. The work confirms 丙 and 丁 and the 擊刑 six, but its own
summary adds 乾 to 乙, and the 秘笈大全 contests the 乙 cell. Read for a 起例
are 卷一 and 卷五 to 卷五十九. 卷二 to 卷四 of 景祐秘纂 are not, and neither is
寶鏡圖, 卷六十–六十四, which was bracketed and not read: an almanac for choosing
a day in 卷六十, then a leaf for each day of the sixty, each with a wheel of the
gates and the twelve hours.

Last checked 2026-10-22.

### 《御定奇門大全》卷六十–六十四: 寶鏡圖, which lays a board of the day on each of the sixty days

Surveyed 2026-10-22, sheets 1365–1485. The juan were bracketed by `blanks.py`
and each bracket confirmed on the 版心: 卷六十 1365–1388, 卷六十一 1389–1413,
卷六十二 1414–1437, 卷六十三 1438–1462, 卷六十四 1463–1485, closing on a
寶鏡圖跋 and 「御定奇門大全卷之六十四終」. The 跋 is signed 「乾隆四十五年庚子重陽
偶山氏誌於公府北軒」, 1780, which dates the compilation's last work and is the
latest date the 大全 carries. Contact sheets at 50 dpi covered the whole extent.
Four readers transcribed the sixty wheels to the brief in
`texts/qimen/daquan-juan60-baojing/`, and the cells that disagree with the
engine were looked at again there.

**卷六十 is an almanac for choosing a day.** 二十八宿值日吉凶便覽, 十二神,
十二時定例 with the 黃道 and 黑道 of the hours, 天赦, 六合 · 六沖 · 六破,
長星 and 短星, 百忌, 太白逐日遊方, 嫁娶周堂, and two figures, 九宮方位 and
十二時方向圖. It was located at 50 dpi and not read.

**卷六十一–六十四 give a leaf to each day of the sixty**, 甲子 to 癸亥. Each
opens on a page titled by the day and its 納音, 「癸未木日」, with a printed
wheel, and the text follows: what the day is good and bad for, a direction to
leave by, 「遇急可選吉時出正北坎方開門吉」, and the twelve hours, each with the
god of the 黃黑道 it treads. 癸未, sheets 1420–1421, read on the plate:

> 壬子癸丑二時截路空亡凶　甲寅時金匱大吉　乙卯時天德大吉　丙辰時白虎凶 … 丙午時天牢凶　己未時玄武凶 … 辛酉時勾陳凶 … 癸亥時吉明堂寡宿

and 玉堂 at 巳, 司命 at 申 and 青龍 at 戌 between them. The ten gods are the ten
the engine seats on those hours under `system: rijia`, from 金匱 at 寅 to 明堂
at 亥. 「丙午時」 is a slip for 戊午: the hours of a
癸 day run 壬子 to 癸亥. The leaf gives 截路空亡 at 子 and 丑 only, where the
engine marks it at the 壬 and 癸 hours of the day, 子, 丑, 戌 and 亥.

**The twelve hours of all sixty leaves were read on 2026-10-26**, and the
癸未 leaf is the rule of the work and not a slip. Four readers transcribed
every hour entry from renders at 150 dpi to a brief, each doubtful character
at 400, into `texts/qimen/daquan-juan60-baojing/hours/`, and
`scripts/hours.mjs` there sets them beside `dayHoursOf`. 659 entries, twelve
hours missing where the print skips them.

- **截路空亡 on a 戊 or 癸 day is two hours, 子 and 丑, on all twelve such
  leaves**: 「壬子癸丑二時截路空亡凶」, and the 壬戌 and 癸亥 entries carry a
  god and no 截路 — 癸亥's 「壬戌時吉金匱凶五不遇　癸亥時吉天德凶時破」, 1483L,
  and 癸巳's alike, 1436L, read again on the plate. On the other forty-eight
  days the leaf names the engine's two hours, bar two slips of the print: 己未
  writes its pair 壬午癸未 for 壬申癸酉, and 丁酉 prints a 辰 day's hours (below).
  One entry adds 截路空亡 to an hour the rule does not reach, 辛未's 己亥, which
  is that day's 旬空 under the wrong name.
- **So two works part on the hours of 戊 and 癸.** The 歷例 the 協紀 quotes
  lists 「戊癸日子丑戌亥時」, every 壬 and 癸 hour, and `dayHoursOf` computes it;
  寶鏡圖 enumerates 子 and 丑 alone, day by day and without stating a rule.
  The 考原's own list is reported to read 「戊癸日子丑時」 as well, from a web
  transcription of its 卷五, which is not held: a lead, not a witness. **That is
  a divergence between practitioners** and not between witnesses to one text,
  and it is recorded with no parameter (`docs/open-recorded.md`).
- **The god each hour treads agrees on 526 hours of 590 read**, the entries
  sharing two hours left out. Of the 64 that do not, 33 name no god at all —
  an entry for the noble, 「辛未時天乙貴人吉」 — eleven are 丁酉's, and the
  rest are single entries the script lists; 丁酉's
  leaf, 1443L–1444R, prints the hours of a 戊 or 癸 day on a 辰 day's gods from
  寅 to 亥, whole, which is a block set in the wrong place. **The row stays
  on rung 4**: 寶鏡圖 is 1780 and the 協紀 1741, and a later compilation laying
  an imperial almanac's rule is not shown to be independent of it.
- **五不遇 is not the engine's rule on these leaves.** It stands on 26 hours
  of 20 days, and 23 of them are hours whose *branch* controls the day's stem
  — 壬申's 辛丑, 甲辰 and 丁未, 己丑's 丙寅 and 丁卯 — counting 壬寅's 「庚寅」 as
  the 庚戌 its place says it is; two are the stem rule's and one is neither.
  Marked on a third of the days, it is a practice seen and not a rule read,
  and it is not the reading by the day's branch the 協紀's 按 records either.
- **The noble, 喜神 and the 旬空 are marked here and there**: the noble on 32
  hours where the engine flags 120, 喜神 once, the void on 38. Nothing is
  weighed off a mark a leaf may leave out.

**The wheel is the 日家 board.** Its centre holds one star, the ring round
the centre the eight palace names, the next ring a gate beside each, and the
outer ring a star beside each, the stars each with a small 吉 or 凶 and an
element printed in it, the element being the gate's (below). The nine stars are the 日家's, 太乙 to 天乙, and the
gates are the eight. `texts/qimen/daquan-juan60-baojing/scripts/compare.mjs`
lays every day off the engine's step functions and sets the wheels beside it.

**On forty days of the sixty the wheel is the engine's yang board, and on the
other twenty it is the day before's.**

- **The stars follow the yang count every day of the cycle**: 太乙 in 艮 on 甲子
  and one palace on with each day, the rest following in the 洛書 order through
  the centre. On the forty days where the wheel is its own day's — 甲子 to
  戊戌 and 己未 to 癸亥 — thirty-four agree in all nine cells. The other six
  carry one to three cells out of place, most of them 太乙 where 天乙 is wanted or
  the reverse. Those two names differ by a dot, and 壬午's pair was read again
  on the plate and reads as transcribed. Under the yin count the wheels agree
  on 79 cells of 540, near what chance gives.
- **The gates are turned forward every day**: 休門 three days to a palace in the
  order of the eight's numbers, as both values of `dayGates` lay it, and the
  other seven following it round the eight with the sun, 休 生 傷 杜 景 死 驚 開,
  whatever the day's stem. On their own days the wheels agree with that in
  every cell they print. `dayGates: fei` lays the same seven by the numbers and
  agrees on 154 cells of 479; `dayGates: zhuan` turns them with the sun on a
  day of a yang stem and against it on a yin one, and agrees on the half of
  the days it turns forward.
- **己亥 to 戊午 print the day before's rings.** On those twenty wheels the
  centre star is the day's, the outer ring and the gates are the previous
  day's, and the day's centre star therefore stands a second time at 巽, where
  it stood the day before, with one of the nine missing. 戊申's rings are two
  days old. The shift starts and stops cleanly, which is a fault of the cutting
  and not a rule.

**So 寶鏡圖 lays one board to a day, and never two.** It prints the sixty
days once, with no 陽遁 and 陰遁, and every wheel it prints is the yang count.
The engine divides the day board's year at the solstices under `dayDun:
solstice`, and lays the yin count for half the year. And it turns the gates the way no value does: with
the sun every day. Two readings. The first is a
`dayDun` that does not divide the year, and the second a third value of
`dayGates`. Both are attributed and transcribed: sixty boards, in one work,
with no rule stated. **Built the same day on the user's word**: the
gates as `dayGates: shun` and the undivided year as `dayDun: yang`, both held
by 寶鏡圖, which enters `WITNESSES` as `baojingtu`. The forty wheels whose
rings are their own day's are a test fixture, `packages/core/test/rijia/baojingtu.tsv`:
the gates are held to it whole, and the stars bar the six wheels named above.

**The element printed in a star's cell is its gate's, and the stars get no
phase from it.** Each outer star carries, between its two characters, an
element over its 吉 or 凶, and that element is the phase of the gate on the
same radius and not of the star: on 癸未 (1420L) all eight follow the gate —
開 金, 休 水, 生 土, 傷 木, 杜 木, 景 火, 死 土, 驚 金 — and one star changes element
with its gate from day to day, 攝提 金 under 開 on 癸未 and 水 under 休 on 乙丑
(1386L), 太乙 木 under 杜 and 火 under 景. The readers' notes of 2026-10-22
record the same on other wheels, with a few cells printed against their gate,
and a 震 whose gate is missing still carries the 金 that 開 would. So this
work does not give the nine stars of a day a phase; the 《金函玉鏡》 does (§ "The
phases of the nine stars of a day"). Read on the plate 2026-11-18, two wheels whole.
Under `shun` with `dayDun: solstice` the yin half mirrors 休門's walk as
`zhuan` does, which is the engine's construction: the work shows no yin half. The 跋 says of the 術士 that
「其說炫人耳目以致混淆不清」 and that it gathered them into one volume, which
is the compiler's view of his sources and not a rule either.

**So the 大全 is surveyed to its end.** Read for a 起例 are 卷一 and 卷五 to
卷六十四; 景祐秘纂 卷二 to 卷四 followed on 2026-10-24, in the next section.

Last checked 2026-11-18.

### 《御定奇門大全》卷二–四: the rest of 景祐秘纂, which copies the 符應經's 卷中 and the 演義's cases

Surveyed 2026-10-23 and 2026-10-24, sheets 31–113. The juan were bracketed
and each bracket confirmed on the 版心: 卷二 31L–59R, closing on
「御定奇門大全卷二終」; 卷三 60L–82R; 卷四 83L–113R, closing on 「奇門大全卷四
終」. From 46L 卷二 runs on as 「御定奇門大全卷之二下」 under the heading 奇門秘纂,
and the 版心 reads 陽遁加刑制 on 46L and 陰遁加刑制圖 from 47 to 58 in place of 景祐秘纂. Tiles at
50 dpi covered every sheet. Readers transcribed every worked case and every
passage on laying a board to a brief, in
`texts/qimen/daquan-juan02-04-jingyou/cases/`, and the cases were laid with
`texts/qimen/daquan-juan49-baojian/check/board.mjs`, in `check/verdicts.md`
there. Every passage quoted here was read again on the plate. The punctuation
is ours.

| juan | sheets | what it holds |
|---|---|---|
| 二 | 31–46 | 釋天遁 to 釋亭亭白奸: the 遁, 三奇入墓, the 格 of 六庚, the 干格 of the year, month, day and hour, 悖格, 五陽 and 五陰, 知三避五, 天網四張, each closing on a case worked on a named 局 and hour |
| 二下 | 46L–59R | a drawn wheel under the title 陰遁加刑制圖; 奇門遁甲總論, the 閏訣 in verse; 八門宜用歌, 十干所利, 遁奇隱身; 諸吉格 and 諸凶格, one 格 to a line; 奇門總括, rhymed, and its close; 奇門要畧 |
| 三 | 60L–82R | 第一法 to 第九法, a line each; 先鋒門, 發端門, 值事門, 移易門, 歸計門 and 變體門, 直使論, 九星論; from 65 verse on the 遁, 假 and 詐, 三盤入墓, 六儀擊刑, 淮陰侯奇門秘訣歌, 總發天機, 臨機變用, 奇門心傳, 八詐, the nine stars and the three 奇 |
| 四 | 83L–113R | 奇門三盤辨, 空亡, 甲符元神秘論, 十支星門條分斷辨, 八詐八屬, 甲庚論斷, the 主客 of stars and gates, 日干時支論, 三奇保應; from 107R 釋義, 凡例, 口訣 and a table of the 局 |

**卷二 is the 符應經's 卷中, in the recension of 遁甲集成 第一冊.** Its sections
are that copy's, in that order, each a 釋 with a worked case, and where 第一冊
writes 璋曰 卷二 writes 經所謂. The 大全's own copy of the 符應經, in its
卷二十六, sets a list of 格 in the place of those sections (§ "《遁甲符應經》
from 三甲 to its 後序"), so the compilation carries the 卷中 twice, in both
recensions, under two titles. Its 入墓, 34L, reads
「謂六乙日奇臨二宮六丙月奇臨六宮六丁星奇臨六宮」, and a case under it lays 丁 in
六: that is `dingTomb: qian` in a third copy of one text, which settles the
text and moves no rung.

**Its cases lay, and three of them lay only one way.** Twenty-five cases in
31–46 name a 局 and an hour. Twenty-two lay once an evident slip is read
through: a 己 for a 乙 in an hour that the case's own 「時干六乙」 corrects, a
陽 for a 陰 that the term printed beside it contradicts. Two, on 33L and 35L,
put the 奇 and the gate of their 遁 where the engine does, or one palace off,
and name 景門 the 直使 where the engine has 生門 and 傷門; both are garbled
round it, 「天任為直使」 in the first and an hour stem the hour does not carry in
the second. One, on 36L, closes a list set out of place and makes no claim
that can be construed. Three lay only with
the centre's stem carried off with 坤's: 飛干格, 39R, 陽遁五局 庚午, where 天禽
goes to 七 and takes the centre's 戊 over 庚; 刑格, 41R, 陽遁三局 丙寅, where
the centre's 庚 goes with 坤's 乙 to 四 over 己; and 悖格, 42R, 陽遁七局 丁未,
where the centre's 丙 goes with 坤's 壬 to 四 over 丁. With the stem left in
the centre none of the three makes the 格 its heading names.

《遁甲演義》卷二 works the first two on the same boards, read on the 四庫 plate
(`qimen/dunjia-yanyi-skqs.pdf`, pp. 950–951):

> 此時六庚在五宮寄二宮，以直符天沖加時干六丙於一宮，即得天禽為六庚下臨六己於四宮，此名刑格也。
>
> 此時甲子在五宮寄二宮，以直符天禽加時干六庚於七宮，即得日干六甲下臨六庚於七宮，此名飛干格也。

No case in the 演義 reads the other way; its wikisource copy was searched for
one, which locates and does not establish. 《遁甲符應經》 in 第一冊 p. 433 states
刑格 without a board. **So `centreStem: host` is held by a second work**: the
大全's hour tables of 卷五–十, and the 演義's cases, of which 卷二 here is a copy.
The two are independent of each other, and the row stands at rung 2.

**卷之二下, 46L–59R, states the ordinary 起例 in verse and works no case.**
Under the wheel on 47R, 「凡陰遁自九至一局俱直符加時干直使加時宮」. The 奇門總括,
53L–54R, 「一氣統三為正宗，陰陽二遁分順逆，一氣三元人莫測，五日都来換一元，接氣超神為準的」
and 「符上之門為直使，十時一位堪凭據，直符常符加時干，直使逆順遁宮去」; and on
55L the spirits counted from the 直符, 六合 third and 太陰 second ahead of it,
九天 one and 九地 two behind, as the engine seats them. 奇門要畧, 58L, is the
same in prose. No line says where the centre lodges.

**The 總論, 47L, is the 閏訣 in a recension that names 折補.** Read at 450 and
600 dpi:

> 節前得符謂之超，節後得符謂之接。惟其隱秘折局訣，口訣置潤真妙絕。若得折局明折補，須是天邊雲外客。

Where the 演義's copy of the verse places the leap at 芒種 and 大雪, this one
says that 折局 and 折補 are the secret and gives no rule for either. 潤 is cut
for 閏. It names the method and does not state it, so it adds no witness to
`method: chaibu`, which the 符應經's 超神接氣折局補局第九 states with a case.

**The 諸凶格 list, 51R–53R, names the engine's thirteen cells 宮迫 and gives no
門迫.**

> 宮迫　開門臨三四宮休門臨九宮生門臨一宮傷門臨二宮八景門臨六七宮死門臨一宮驚門臨三四宮杜門臨二八宮

Each is a gate controlling its palace, the cells `menpo` derives, without the
centre that 吉凶格解 adds. The verse on 57L–58R says which relation it counts,
and only that one: 「宮制其門不為迫，門制其宮是迫雄」. So 卷之二下 calls the same
thirteen cells 迫 that `menpo: menzhigong` marks, names them as
`menpo: gongzhimen` names them, and denies the converse that `gongzhimen` marks
as 門迫. Neither value lays that whole. **It is recorded, with nothing built
on it**: it is the cells of the default under the name of the other line,
and whether a 宮迫 without a 門迫 is a third reading or a list cut short is
not settled by one list and one line of verse.

**Its 奇墓 gives 乙 both palaces**: 「乙奇加二宮及六宮，丙奇加六宮」, with no
丁. That is the reading 吉凶格解's closing summary gives, 「乙奇入二六」, and
which neither value of `yiTomb` lays. The rest of the list — the stem pairs,
擊刑, 五不遇, 伏吟 and 反吟 — is the engine's, and its 天網四張 is 「六癸臨時干」,
as 吉凶格解 gives it against `stemPairs: jinhan`.

**卷三's first nine 法, 60L–61L, are headings of a method and lay nothing.**
第一法 begins 「詳明氣候運行於何卦何宮，辨論符元正受于何起何接」, and the
rest name the 九宮, the 主客, the 擊刑 and 入墓, and a 中宮 「納甲飛隸」 without
saying where it lodges. The transcriptions of 47–64 are `cases/47-55.md` and
`cases/56-64.md`.

**Two cases mark a stem come to 坤 over the centre's stem lodged there**, the
earth-plate side of the same question, recorded in § "《遁甲符應經》 from 三甲 to
its 後序" from one case. 36L is that case, 太白入熒惑 on 陰遁三局 戊寅, in a third
copy: 「即六庚下臨六丙於二宮」, where 丙 is the centre's stem and 坤's own is 己.
38L is a second: 釋天乙伏干格, 陽遁五局 壬申 on a 甲己 day, 「即六庚下臨六甲日干在
二宮」, where the day's 甲 is the centre's 戊 and 坤's own is 丁. The 演義 works its
伏干格 on another board, a 甲申 day on the same 局, and does not read it so
(p. 951); whether 遁甲集成 第一冊 carries the 38L case was not read. Both
are in one line of copies, so the question stays recorded with no parameter.

**卷三–四 work no case that names a 局.** Their 假如 open a question about a
star, a gate or a spirit already in place, and five passages of 卷四 name an
hour and where its 直符 stands with no 局, term or 元 to lay it from.

**卷三's 淮陰侯奇門秘訣歌, 68R–70L, is a copy of the song in 《奇門探索錄》卷三**,
which attributes it to 淮陰侯's 《奇門一得》. It opens 「符使之宮順逆飛，陽遁符一
飛二黑，陰遁九逆艮馳」 and is the 符經 chapter that § "《御定奇門大全》卷十七–二十四"
reads as an overlay laid on the hour board and not that board's 起例.
`plate: fei` does not move.

**卷四's table of the 局, sheet 110, is printed with slips.** Read at 450 dpi
twice, alike. On the yang side 小寒 is printed 三八五, 谷雨 and 小滿 二五八, and
芒種 三六九, where the engine has 二八五, 五二八 and 六三九. On the yin side only
夏至 and 白露 九三六 and 小暑 八二五 agree; 立秋 is printed twice and 立冬
never. The prose that follows, 110L–111R, derives the 局 the ordinary way: each
of the 八節 opens on its own palace, the terms after it count on, and the three
元 stand on 一四七 and its 三合. The cells break the derivation printed under
them, so they are recorded as slips and not weighed, as 奇門秘訣's 芒種 九三六
was.

**No 起例 the engine does not compute** is stated in 卷二–四. So the 大全 is
read for one from 卷一 to 卷六十四.

Last checked 2026-10-24.

### 三奇得使 re-read: the pairing is transmitted alike, and what is disputed is the name and the weight

Re-read 2026-10-22, at the user's word, because the row of § "What is refused,
and why" gave as its reason that the sources disagree on which pairings count,
and the register named no source that pairs them otherwise. Every passage
below was read on the plate.

**Five transmitted works give one pairing.** A 奇 on the heaven plate over
the 儀 of one of its two decades on the earth plate:

| work | where | what it prints |
|---|---|---|
| 《奇門遁甲統宗》卷一, 奇門四十格 | 故宮珍本叢刊 第426冊 p. 12 | 「三奇得使　乙奇加甲午甲戌　丙奇加甲子甲申　丁奇加甲寅甲辰」 |
| 《遁甲符應經》, under 葛洪 | 遁甲集成 第一冊 p. 409 | 「甲戌甲午乙為使，甲子甲申丙為使，甲辰甲寅丁為使」 |
| 《遁甲演義》卷二 | 四庫 vol. 810 pp. 939–940 | the same three clauses, then 「乙為使者，乙奇加甲戌甲午；丙為使者，丙奇加甲子甲申也；丁為使者，丁奇加甲辰甲寅也」 |
| 《吉凶格解》 | 《御定奇門大全》卷五十八, sheet 1318 | 「乙奇臨甲午甲戌，丙奇臨甲子甲申，丁奇臨甲辰甲寅」 |
| the 煙波釣叟歌's line | quoted by 吉凶格解 and the 演義 | 「乙逢犬馬，丙鼠猴，六丁玉女騎龍虎」 in the first, 「乙馬逢犬」 in the second: the branches of the same six decades |

So 乙 over 己 or 辛, 丙 over 戊 or 庚, 丁 over 壬 or 癸, in the engine's terms.
No transmitted text on the shelf pairs them otherwise.

**The cases that did not lay are one copy's.** The 演義 works the 葛洪 cases
too, and its copy differs from the 符應經's on the 局 and the hour of two of
them:

> 假令陽遁九局甲己日庚午時，此時六乙日奇下臨三宮甲午，是為乙奇得使。假令陰遁三局丙辛日壬辰時，此時乙奇在杜門，下臨九宮甲午辛，亦為乙奇得使。假令陽遁九局乙庚日戊寅時，此時丁奇下臨四宮甲辰，是為丁奇得使。

Laid by the engine's step functions
(`texts/qimen/daquan-juan49-baojian/check/board.mjs`), all three come out as
written: 乙 over 辛 in 三, 乙 over 辛 in 九, 丁 over 壬 in 四. Only the gate of
the second disagrees, 開門 where the text has 杜門. 《奇門探索錄》 carries the
符應經's copy, 陽遁三局 亥時 and 陽遁五局 丙午 and 己亥, which do not lay. So
the 符應經's three contradicting cases are a corruption in one line of copies,
and the 演義's are a second line that lays.

**The 演義 qualifies the fortune of half the cells.** It continues:

> 但乙奇加甲午辛乃青龍逃走，丙奇加甲申庚上乃熒入太白，丁奇加甲寅癸乃朱雀投江。凡此三者尚有微疵不吉，如遇本旬直符同臨其上，方可用之而吉也。

Three of the six cells are also 凶 pairings the engine already marks. The
work calls them 「不吉」 unless the decade's 直符 stands there too, and calls the
configuration 「此時最吉」 before that.

**The disagreement on the shelf is a modern one, and it is about what 得使
means.** 張志春's 《奇門遁甲開悟之門》, p. 120:

> 乙、丙、丁三奇在天盤，無論地盤六儀如何，只要門盤是值使門，就為「三奇得使」。

That is a different rule: a 奇 in the palace the 值使 gate stands in, whatever
is under it. At p. 375 the same author gives the transmitted pairing, objects
that four of its six cells are 凶格, reports that 劉廣斌's 《奇門預測學》 drops the
configuration altogether, and offers his own reading as 「我個人初步意見」,
「還需在大量實踐中驗證」. Two more manuals were looked at in their transcriptions
only, so neither is quoted: 幺學聲's 《奇門遁甲現代應用技術》 gives the 值使 rule
without an argument, and 《神奇之門》, by the author of 開悟之門, names the 值使
gate and then lists the transmitted pairing cell by cell.

**So the refusal's reason, as written, does not hold.** Which pairings count is
transmitted alike, by attribution and transcription, and a line that lays is
now on the shelf. What is disputed is two other things. One is the rule
itself, where a modern manual states a second reading and calls it
provisional. The other is the fortune of three cells, which the 演義 makes
conditional on a 直符 the engine could test. By § "The standard, stated once",
the first is a parameter: a transmitted value held by five works, and a modern
one held by one manual. The second is a question about `valence`, which
carries only what the manuals hand down alike. Neither is built. Both wait on
the user's word.

**Built the same day, on the user's word, and the row of § "What is refused,
and why" is gone.** `deshi: liuyi`, the default, marks a 奇 of the heaven plate
over the 儀 of one of its two decades, and `deshi: zhishi` marks a 奇 in the
palace of the 值使 gate. Both carry 吉, which is what every text that names the
configuration gives it. The 演義's 不吉 for three cells is not a second
fortune for the configuration but a condition on it, and the three cells
already carry the 凶 of the pairings they are. The board shows both marks
side by side. The canonical 奇門 board, which carried no mark of it before,
now carries four.

Last checked 2026-10-22.

### 《紀氏奇門秘書仕學備餘》, where the states read from the star are a second arrangement

《紀氏奇門秘書仕學備餘》 四卷, [清] 紀大奎 撰 — the facsimile's own title leaf
says so, and says 清稿抄本 beside it: **a fair copy in a regular hand inside a
ruled frame, and not a print**. 41 sheets, **two half-leaves to each**, rgb at
310 to 380 dpi, no text layer; the 版心 reads 奇門秘書仕學備餘, the juan and the
leaf, and the leaves run 卷一 1–14, 卷二 1–13, 卷三 1–34 and 卷四 1–19, where
the text stops without a colophon. The title leaf faces a seal opening 續修; no
叢刊, library or shelfmark is printed. Bought from guoxueziyuan.com 2026-09-09
and **read whole on the plate 2026-10-08**, every sheet, with the passages
quoted below read again on crops at 190 and 300 dpi. `docs/provenance.tsv` has
the address and the sha256.

**The work dates itself twice.** The 序 on 卷一 leaf 1 gives the occasion —
「余丙午攝篆商河，適聞大名有宵小之案，益念官守責重，輒於暇時輯古天時諸說，考其
大略如左」 — and 卷二 leaf 7 carries a note in small characters, 「嘉慶元年十一月
二十三日冬至初起甲子上元局」. The engine puts the 冬至 of 1796 on 21 December,
the twenty-third of the eleventh month, a 甲子 day: the note is right in all
three, which is a check on the reading and on the copy, and it puts the fair
copy after that day.

**What the four juan are.** 卷一 is 選擇 for a garrison — 建除十二神, 月建 and
月厭, 陰陽大會, 寶義制專伐日, 八專 — argued out of 《淮南子》, 《協紀辨方書》 and
曹震圭. 卷二 is 三元: the 一白 through the nine palaces by year, by month, and by
day and hour, with an intercalation of its own for the day. 卷三 is headed
三元歌 and is the 煙波釣叟歌 entire, each couplet followed by a 舊註, by a 甘氏
and a 池氏 where they differ, and by 紀's own 按. 卷四 is 三奇六儀 by the hour's
stem, then four appendices under 甘氏's name: 奇儀諸格, 占晴雨, 占捕逃 and 克應.

**The couplets on the states, as this copy has them.** 卷三 leaf 11, recto:

> 要識九星配五行，各隨八卦考羲經。坎蓬星水離英火，中宮坤艮土為營。乾兌為金震
> 巽木，旺相休囚看重輕。與我同行即為相，我生之月誠為旺。廢於父母休於財，囚於
> 鬼兮真不妄。假如水宿號天蓬，相在初冬與仲冬。旺於正二休四五，其餘倣此自研窮。

and the 舊註 on the verso works the one star: 「天蓬水宿相於亥子月，旺於寅卯月，
廢於申酉月，休於巳午月，囚於辰戌丑未月，餘星五行倣此推」. The gloss agrees with
the verse cell for cell.

**That is read from the star, and it is not 《金鏡寶鑑》's reading from the
star.** Both make 「我」 the star and both part from the season's reckoning; they
part from each other on four months of five.

| 天蓬, water | from the season | 《金鏡寶鑑》卷之四 | this verse and its 舊註 |
|---|---|---|---|
| 亥子, its own | 旺 | 旺 | 相 |
| 寅卯, what it generates | 休 | 相 | 旺 |
| 申酉, what generates it | 相 | 休 | 廢 |
| 巳午, what it controls | 囚 | 死 | 休 |
| 辰戌丑未, what controls it | 死 | 囚 | 囚 |

The star prospers in its own months for the 寶鑑 and in the months it generates
for the verse; 休 names what generates the star in the one and what the star
controls in the other. **So «read from the star» is two arrangements and not
one**, and `strengths: star`, which is named for the 寶鑑's rule and held by it
alone, has not gained a witness here. What it has gained is a neighbour with
more carriers than it has.

**For the verse's arrangement is carried three times on this shelf.** This
copy with its 舊註; 《奇門探索錄》 釋九星休旺, printed p. 二四, read on the plate
the same day — 「九星休旺，謂各旺於我生之月，相於同類之月，死於生我之月，囚於官鬼
之月，休於我克之月」, with 天蓬 worked to the same five months and 死 where this
copy writes 廢, the print being in simplified characters; and the Wikisource
text of the 歌, which is an extract and is named here as locating the line and
no more. Three prints of one verse and its gloss are one transmission, and what
they settle is the text. **The prose form has since been read where it comes
from**: 《遁甲符應經》 quotes it from a 《三元經》, and the 探索錄's paragraph is
that one — see the section above. The 探索錄 also carries the verse a second time, later
in the book and with 旺 and 相 the other way about; that is in its extract only
and has not been read on the plate.

**紀大奎's own judgement is the sentence the 探索錄 quotes him for.** The 按
under the 舊註, same verso:

> 按五行常理，水旺於冬，相於秋，休於春，囚於夏，死於四季。此云旺於我生，廢於父
> 母，殆以受生者為卑弱，而以生彼之星為尊為父之意歟。然九星屬天，似可以此論，
> 八門干支之類，或不當以此例論也。存考。

The 探索錄's footnote to 釋九星休旺 gives it as 「紀氏云：此或九星如此推，八門、
九神不能照此也」, which is a paraphrase: the plate has 八門干支之類 and no 九神,
and it closes on 存考, which the paraphrase drops. Three things are in the
sentence. He states the season's reckoning as 五行常理, the ordinary doctrine,
and names nobody for it — it is `strengths: season` for water cell for cell.
He takes the verse's reading to be a different thing and offers a reason for
it, the generated being the lesser. **And he limits it to the nine stars**,
leaving the gates and the stems to the ordinary reckoning, as a thing to be
looked into. The 折衷 tabulates the nine stars by the season and argues against
a 《三元經》 that does otherwise; 紀 has the same 《三元經》 in view one note
earlier on the same leaf — 「按三元經凶星旺相之說與歌文異，不如通書說合」 — on
what a baleful star in a prosperous state is worth, and sides with the 通書
there.

**A third thing on the same subject is 甘氏's, and it is coarser.** 卷三 leaves
7 verso to 9 give each palace its star and gate with one line of seasons:
water 「旺於秋冬」, wood and fire 「旺於春夏」, metal 「旺於秋冬」, earth 「旺於四
季」. Two seasons to a phase, and no five states. Who 甘氏 is this reading does
not establish: the shelf holds 甘國壁's 折衷, and the phrases 紀 quotes under
that name were put to its transcription and found in none of its pages,
which is a finding aid's silence and settles nothing.

**What 卷二 says of the methods, located and quoted once.** Leaf 9, recto:
「凡九局循環，皆生於二氣中渾天六十甲子之數，不生於二十四氣。正起閏接，特因節氣
以分限立名，後人據之拆補者謬也」. A text that names 拆補 and rejects it, by a
named author, which `method` has not had; and the juan's day reckoning lays an
intercalary 局 on a palace of its own — 坤 before the 夏至, 艮 before the 冬至,
leaf 4 — which is a placement none of `leap`'s values names. Both are read on
the plate and neither is weighed here: the first is one sentence against a
value held by a modern manual, the second belongs to the day and hour 九宮 of
this juan and not obviously to the 時家 board, and saying which is a reading of
卷二 for that question, not a line in an entry written for another.

**Nothing moves in the code and no rung moves.** The default keeps its holder
and gains a second statement of itself as the ordinary doctrine, unattributed;
`star` stays declared and refused, held by 《金鏡寶鑑》 alone; and the verse's
arrangement is recorded with no parameter, with the limit its one named reader
puts on it. Last checked 2026-10-08.

---

## Tier 3 — the reading layer

No runnable reference exists for any of this. Each rule is instead tested
against the transmitted list it is supposed to reproduce — which only works
where the rule can be *derived*. Where it cannot, the standard is **two
independent sources naming the same thing the same way**.

### Derived, with the transmitted list as the test

| Rule | Derived from | The list that tests it |
|---|---|---|
| 門迫 | the gate's phase controls the palace's | 《奇門遁甲統宗》卷一 迫, and see below |
| 五不遇時 | the hour's stem controls the day's, same polarity | the ten transmitted pairings — and the rule found the mnemonic **incomplete**: on two days in ten the condition strikes twice and the mnemonic names one |
| 驛馬 | the branch facing the triad's 長生 | 申子辰馬在寅 and its three fellows |
| the earth plate | count the instruments and marvels through the Luoshu | all eighteen published arrangements |
| 旺相休囚死 | the five-phase reckoning against the season | stateable in a sentence and checked against it — and **contradicted in print**, 《奇門遁甲金鏡寶鑑》卷之四 reading the same five relations outward from the star and transposing two pairs, and by the 煙波釣叟歌 as 紀大奎 copies it, which reads them from the star in a second arrangement; see above |
| 門宮 · 星宮 | the five relations of the phases | 門迫 is one of the five, and a test asserts the two never disagree |
| a lens: 生剋 between any two things | the same five relations, read between a thing and anything in another palace as well as its own | no text tabulates a thing against another palace, so there is no list; the twenty-five cells are asserted against the two cycles, and against 門宮 · 星宮 on every palace |
| a lens: 對宮 | the Luoshu: the two palaces whose numbers make ten | 反吟, which is read on it — 「天蓬加地天英」, the star facing home |
| a lens: 五合 | the stem five places on | the 四德, which confirm the pairing cell by cell; and 《金函玉鏡》's own table, which names 辛加丙 and 壬加丁 干合悖師 and 干合蛇刑 |
| a lens on a day: 生剋 | the same five relations, between the day's palaces, stars and gates, a gate taking its home palace's phase as on the hour board and a star the phase the 《金函玉鏡》 heads its verse with | no 日家 text sets a gate against a palace; a test holds each gate's phase to the hour board's |
| a lens on a day: 對宮 | the Luoshu, as on the hour board | the same four pairs, asserted |
| a lens on 六壬: 生剋 | the same five relations, between any two names with a phase: the two plates, the lessons, the transmissions | the 賊剋 the board is drawn by: on every 賊剋 board the 初傳 stands over a lesson the lens names in control |
| a lens on 六壬: 支合 · 支沖 | the six pairs summing to 子 and 丑, and the branch six apart, between any two branches on the board | 《六壬大全》卷一's six pairs and its worked days, and the six pairs its 冲破課 names one by one |
| a lens on 六壬: 支刑 · 支害 · 支破 | 卷一's three rows of twelve, between any two branches on the board; 刑 from the branch that punishes, and none for the four that punish themselves | the same work's articles, its 刑傷課, 侵害課 and 冲破課, and the days 卷一 names by them, ten courses and no others |
| a lens on 六壬: 五合 | the day stem and the stem five places on, where it is the one the decade puts over the branch above the day | the 合歡課's worked board, a 戊申 day with 丑 over the stem and 癸 over 丑, its transmissions as printed |
| a lens on 六壬: 內戰 · 外戰 | the general's own phase against the branch it rides, control one way and the other | the 畢法賦's cases: seventeen of 內戰 and twenty-eight of 夾克, each laid as printed |
| a lens on 七政四餘: 生剋 | the same five relations, between any two of the nine bodies with a phase | 《御定五星精義》's 論恩難仇用: twenty cells, five planets by four relations, each matched |
| a lens on 七政四餘: 歸垣 | 七政歸垣, a governor to the palaces it is at home in | 十二宮所屬 on the same page, which gives every palace the same owner |
| a lens on 紫微斗數: 生剋 | the same five relations, between any two stars with one phase | no list; the twenty-five cells against the two cycles |
| a lens on 紫微斗數: a star and its palace | the same five relations, between a star with one phase and the phase `palacePhase` gives the palace it fell in | the texts' own clauses: five of 受制 and, in the 《捷覽》, five of 得地 |
| a lens on 紫微斗數: 三方 · 對宮 | the triad four apart, the facing palace six apart | the 全書's 譚星要論 by palace name and 安流祿流羊流陀訣 by branches, which agree |
| a lens on 太乙: 生剋 | the same five relations, between any two of the sixteen gods of the rim, 太乙 and the generals | 卷六's sentence naming thirteen gods by how each stands to 高叢 |

**The list that tests 門迫 is two cells shorter than the rule.** 《統宗》卷一
迫 — ctext, and 故宮珍本叢刊 第426冊 page 13 — prints eight lines — 開門臨三四宮（金克木）· 休門臨九宮 · 生門臨一宮 ·
傷門臨八宮 · 景門臨六宮 · 死門臨一宮 · 驚門臨三四宮 · 杜門臨二八宮 — which is
eleven cells, where the derivation yields thirteen. The two it does not print
are 傷門臨二宮 and 景門臨七宮. **Neither is a doctrine the list holds against
the rule**, and the list says so itself: it gives 杜門, the other gate of wood,
both earth palaces, and it gives 開門 and 驚門, the two gates of metal, both
palaces of wood. A compiler who knew wood oppresses 二 and 八 under 杜門, and
that metal oppresses 三 and 四 twice over, has dropped two lines rather than
excluded two cells. The parenthesised reasons in his own list are the argument.

### What a lens relates

The rows «a lens» of the table above, argued board by board. How one is built is
`docs/architecture.md` § "A board the page can point into".

**What a lens shows are relations and never readings of them.** A reader
who picks a thing on a board is shown how everything else stands to it
(`qimenLens` in `dunjia/lens.ts`, and `docs/refusals.md` § "Where to look
first"); the engine hands over the tables and the page looks a relation up.
What each relation *means* between two palaces is the reader's, and nothing
here says it. 五合 rests on two checks of different kinds: the pairing is the
almanac's, where each 德合 is the 五合 of its 德 and the four tables confirm
it; that a 奇門 board reads it at all is attested for two pairs of the five,
by name, in a 十干克應 table this engine already lays, and the other three are
the pairing and no 奇門 text located here naming them.

**The boards of a year and of a month lend it whole** (`qimenLens`). They are
the hour's procedure laid on a pillar, with the same two plates of stems, the
same nine stars, eight gates and eight spirits, and nothing a lens reads is
the hour's own: a stem's phase is its stem's, a star's and a gate's their home
palace's, a spirit's what `spiritPhase` gives, which reads on these boards for
that reason. What the hour board weighs against a season, which a year has
none of, a lens never read.

**The centre's stem is a thing of the lens in two places**, its own palace and
the one it is read at, `lodged` on the earth plate and `heavenLodged` above
(§ "《御定奇門大全》卷五–十, the eighteen 局 hour by hour"). Its 生剋 and its 五合
are drawn to both (the user's word, 2026-12-25), and never between the two,
which are one stem.

**The board of a day lends its lens less** (`dayLens`). It has no plate of
stems, so no 五合; its gates are the hour board's eight and take the phase
they take there; and since 2026-12-25 its nine stars take the phases the
《金函玉鏡》 heads their verses with (§ "The phases of the nine stars of a day").
Until that leaf was read a lens kept them by their kind and related them to
nothing, as it did the 八神 until a text was read for them.

**On 六壬 the lens is the art's own relation.** The lessons and the
transmissions are found by 生剋 between a branch and what it stands on, and
`liurenLens` hands over the same five relations between any two names that
have a phase. The twelve generals have phases registered since 2026-10-30,
and the text that gives them says a general is judged by the branch it rides
(§ "The phases of the twelve generals, read in 《六壬大全》卷二"), so a lens
keeps them by their kind and relates the heaven-plate branch each rides. **A
general's own phase enters one relation, and only with that branch**: 內戰 and
外戰, § "內戰 and 外戰: a general and the branch it rides".

**支合 and 支沖 are the art's own links between branches, read 2026-12-25 in
《六壬大全》.** 卷一 states the first whole, 「一支合，即六合也。子與丑合，寅與亥合，
卯與戌合，辰與酉合，巳與申合，午與未合」, and the second by its geometry, 「支沖　即
對宮」; 卷六's 冲破課 names the six pairs of the second one at a time, 子午, 卯酉,
寅申, 巳亥, 丑未, 辰戌. Read on the page of `liuren-daquan-jingjiao.pdf` (pdf 4
and 25) and in its text layer (pdf 179), with the 四庫 text of 卷一 and the
other typesetting beside it, which are copies of one work: rung 4. The
anthology 《大六壬精解》 prints 卷一's paragraph again at its p. 321, which is no
second witness, and at p. 286 a verse on the 支煞, 「對位支沖散事良」, whose notes
name the same six pairs; which of its nine works the verse is from was not
traced.

`liurenLens` draws both between any two branches on the board: the two plates,
the upper half of each lesson and the ground of the second to the fourth, and
the transmissions. **They go by 支合 and 支沖 and not 六合 and 六沖**, 六合 being
one of the twelve generals on the same board. 卷一 reads the 合 where the
lessons and transmissions meet, and its worked days are the test: 「上神亦相合」
on five days of 返吟, 「如甲申日，干上巳與支合，支上亥與干合，巳亥、寅申又相冲」
for one board with both. The 五合 between stems, which the same passage puts
first of its three, is drawn over the day alone (below).

**支刑, 支害 and 支破 are three rows of the same table** (read 2026-12-25; pdf 4
for the rows, 27–28 for the articles, and the 四庫 text of 卷一 beside them).
Under 子 to 亥 it gives 刑 「卯戌巳子辰申午丑寅酉未亥」, 破
「酉辰亥午丑申卯戌巳子未寅」 and 害 「未子巳辰卯寅丑子亥戌酉申」. 害 and 破 hold
both ways and their articles, 「自戌至卯横列於下，自酉至辰横加其上」 and
「陽日破後四辰，陰日破前四辰」, give the same pairs. Two sentences of 卷一 test
them with 合, by naming every day they fall on: 「支干上神相合又相破，而支干自相
害者…惟壬申、戊寅、丙寅日六課」 and 「干支相害，上神相合，無刑破者…乙卯、辛酉二日
四課」. The engine finds those ten courses and no other.

**On 刑 the work parts from itself.** The table has 未 punish 丑 and 申 punish 寅.
The article 刑 of the same 卷一 refuses both, 「而世本有以未刑丑、申刑寅者，蓋未考
冲首為自刑，而誤以冲為刑也」. **The lens draws the table** (the user's word,
2026-12-25): the 刑傷課 glosses the two steps one at a time, 「申刑寅，人鬼殘賊」 and
「未刑丑，大小不和」, the work lists 申寅巳 and 未丑戌 among the transmissions a
board may have (pdf 262), and the 伏吟 board is drawn by the same table
(`PUNISHES`). A lens without them would deny two steps of the board under it.
It is one work, rung 4, and the article is not made a value of a parameter: it
names no holder but its own reasoning. 刑 runs one way (`Lens.directed`), save
between 子 and 卯, which the article calls 互刑. **辰, 午, 酉 and 亥 are joined to
nothing by it**, 「是四位無所相刑」.

**The day stem stands in 支合, 支沖 and 支害 by the branch it lodges in** (the
user's word, 2026-12-25; read on the page, pdf 25–26, with the other
typesetting and the 四庫 text beside it). 卷一 reads it there: 「凡日干與支上神相合，
支辰與干上神相合，名交車格」, with 亥 joined to 甲 on a 甲申 day because 甲 lodges
in 寅. It tests itself twice. 「除甲寅、庚申、丁未、己未、癸丑五日，支干同處，交車不合，
餘則一日一課」: the engine finds one course on each of the other fifty-five days.
And it calls stem and branch joined, 「干支相合」, on five days of 返吟, 乙酉, 丙申, 戊申,
辛卯 and 壬寅: the engine finds those five days and no sixth. 害 is read so in
「干支相害」 and in the 害合, 沖 in the 沖合 of 甲申, 「寅申又相冲」, one worked day
each beside the rule. The link carries the branch it holds by
(`LensLink.through`) and the page says it. The stem keeps its own phase, 戊
earth though it lodges in 巳: a 生剋 is between what is written.

**刑 and 破 are not drawn from the stem.** The one case of 刑, the 刑合 of a 癸卯
day, has 戌 punish the stem, which lodges in 丑, where the table has 丑 punish
戌; the passage has no case of 破. **The 害合 of 丁丑 is printed 「干上午害干與支合，
支上午害支與干合」** in all three copies, 午 on both sides. 午 is not joined to 丑;
子 is, and it harms 未, where 丁 lodges, and with 子 over the stem 午 does stand
over the branch. So the first 午 is read as a slip for 子, which is this
reading's and no copy's.

**五合 joins the day stem to the stem hidden over it, and nothing else** (the
user's word, 2026-12-25). 卷一's verses on the courses state it, 「合歡日上遁干合，
吉將三六合用兼」 (pdf 29), and 卷六's 合歡課 works it on a 戊申 day at 子 under
申將, 「戊日天干上丑遁得癸作合」 (pdf 164; both read on the page, with the other
typesetting beside it). It is one work, rung 4. The engine lays the course with
the three transmissions printed, 子申辰, and 癸 over 丑. The drawing shows a
hidden stem over the transmissions alone, so the link runs from the branch over
the day to the day stem and the page says the stem it holds by
(`LensLink.through`). It holds on one board of the twelve of each day.

**The case does not say which 遁干 it means.** On a 戊 day the count of the hours
puts 癸 over 丑 as the decade does. The lens takes the decade, the only one the
engine computes (§ "Which way the generals run, and the stem hidden under a
transmission"); the two part on 48 of the 60 boards. **The covering stems of
the transmissions are joined to nothing**: 卷一 says 「凡合與徳同入傳」 of the
unions together, and no text read works a 五合 there by a hidden stem.

**On 七政四餘 the lens relates the bodies, and draws 歸垣.** The five
planets and the four remainders have phases (§ "四餘 — four of them, and what
the fourth is worth"), the Moon takes water's in the lens alone, and the
五星精義 reads its 論恩難仇用 between them by the five relations, so
`qizhengLens` hands those over between any two of the ten. The Sun has none.
**The palaces have no phase in the lens, by choice**: what the art reads
between a body and its palace is 歸垣 and 廟旺 — whose palace it is and how
the body fares there — and a 生剋 drawn from a body to its palace's owner's
phase would be a reading the art does not make. **歸垣 is drawn instead**, as
the board's own link: from each governor to the palace or palaces 七政歸垣
gives it, wherever it stands, and from a palace being read to the governor at
home in it. The remainders have no 垣, and the Sun, having no phase, cannot be
started from and is reached from 午. A palace may hold
several bodies, which is why the descriptor tells names apart by identifier
on this board (`crowded`).

**On 紫微斗數 the lens relates the stars that have one phase.** 卷二 gives a
phase to every star it places bar thirteen, and three it gives two — 天同屬水金,
貪狼屬水木, 七殺屬火金 — which the book means both of. A relation wants one phase
at each end, so `ziweiLens` keeps those three by their kind as it does the
thirteen, rather than pick one.

**A star is related to the palace it fell in, and to no other palace** (since
2026-12-25). 「次看落於何宮，如廉貞屬火在寅宮，乃木鄉能生廉貞之火」 is the passage,
and its reach is the star's own seat, so the ground of a palace is `seatbound`:
a pair of palaces never compares one, and pressed, it is related to the stars
standing on it alone. Which phase the ground has is `palacePhase` (§ "The five
phases, which this board reads and does not merely file"). The relation is named
as one of the five; 受制 and 得地, which the texts call two of them, are a worth
and are not said, 得地 being a grade of the brightness table besides.

**三方 and 對宮, read on the Ming 南陽堂 woodblock** (2026-10-25; renders and
the table of passages in `texts/ziwei/quanshu-nanyang-sanfang/`). The 全書
reads across palaces and never defines the geometry by branch arithmetic;
it gives it twice, in two parts of the book that agree. **By name**: 卷之五
譚星要論, PDF 313, 「三看遷移財帛官祿三方星辰刑冲尅破四看福德宮…以福德對財帛宮
也」 — the 三方 of the life palace are its 財帛 and 官祿 with 遷移 before them,
and 福德 faces 財帛. **By branches**: 卷之三 安流祿流羊流陀訣, PDF 162, a 小限 in
亥 with 擎羊 in 卯, 流羊 in 未 and 流陀 in 巳, 「却是三方四正俱見擎羊流羊流陀」 —
亥's triad and the palace facing it. Under the order the twelve palaces are
laid in, those are one geometry: **三方, the two palaces of the branch's
triad, four apart; 對宮, the palace six apart; the two with the palace itself,
the 三方四正**. 卷之一's 斗數發微論 (PDF 19, not the 太微賦 the transcription
was thought to be) and 卷之二's 骨髓賦 (PDF 77, 「分對宮之体用定三合之源流」)
name both, and 卷之四's 子女 (PDF 268) reads the facing palace when a palace is
empty. One work, rung 4. `ziweiLens` draws both as links between palaces
(`sanfang`, `duigong`), between the palaces' names; **neither carries a phase
across**: no passage read reads 生剋 between stars of two palaces, and the one
phase rule read — 論星辰生尅制化, PDF 162–163 — reads a star against the
branch of its own palace and against a star 同度 in it. **What the
transcription had wrong here**: 財帛宮祿 for 財帛官祿 at PDF 313, which turns a
list of palaces into nonsense; and at PDF 162 it drops the whole clause that
names the 三方四正 — the case on which this geometry stands. The 續道藏's
「詳其時照三方四正」 stays located and unread, it being a digital text with no
plate held.

**The four 四化 of each palace's stem are drawn too, and as a school's** (§ "The
四化 a palace's stem sends out"): from the ground of the palace, where the drawing
writes the stem, to the star each transforms, by the table `sihua` lays the
year's with. Pressed on its ground a palace shows the four it sends; pressed, a
star shows the palaces that reach it. 天同 and 貪狼 have two phases and are not
names a lens starts from, so what reaches them is seen from the palace alone.
Where the star stands in the palace that sends, the page says 自化. A pair compares
no ground and offers none of the four. 沖, and what a 祿 or a 忌 means where it lands,
are not said.

**On the four pillars the lens relates every name to every other, and draws the
pairs the art names** (the user's word, 2026-12-25). The five relations hold
between any two of the stems, the branches and the stems they conceal. Read
from the day master they are the ten gods without the polarity, which the board
prints already, so no god is drawn. The pairs are 五合 between stems, 六合, 三合,
六沖, 三刑, 自刑 and 六害 between branches.

**《三命通會》卷二 gives a chapter to each**, read on the plate of the 四庫 copy
(vol. 810, printed pp. 101–117). 論十干合 has the five pairs of stems; 論支元六合
the six, month by month; 論衝擊 the seventh place, 「如子午對衝」; 論六害 a clause
to each pair, 「子未相害…丑午…寅巳…卯辰…申亥…酉戌」; 論三刑 the whole table,
「申子辰三合加寅卯辰三位，則申刑寅，子刑卯，辰見辰自刑」 and so for the other three
triads, which is the table `PUNISHES` holds, 未刑丑 and 申刑寅 included. Of the
triad it says 「若三字缺其一則化不成局，不可以三合化局論」: **三合 is drawn where all
three branches are there and nowhere else.**

**《子平真詮》 reads a chart by the same pairs**, in the print of 1923 (pdf
13–18). 論十干配合性情 has the five of the stems, by what each turns into;
論刑沖會合解法 defines the rest by example, 「刑者三刑也，子卯巳申之類是也。冲者六冲也，
子午卯酉之類是也。會者三會也，申子辰之類是也。合者六合也，子與丑合之類是也」, and its
cases use pairs of all four. So 五合, 六合, 三合 and 沖 have two texts. 刑 has the
table from one, and 害 is not named in that chapter at all: rung 4.

**A pair is drawn and never weighed.** 論日干合而不合 of the 真詮 says of 甲 and 己
with 庚 between 「合而不敢合也，有若無也」, and of the year and the hour 「半合也，其為
禍福得十之二三而已」; its own next chart, 庚午 乙酉 甲子 乙亥, has the day stem
between and is still read as joined. 論刑沖會合解法 has a union undo a clash and a
second pair bring it back, and 徐樂吾's commentary has a clash undo a union,
「法至活變，無一定之方式也」. A lens that dropped a pair for standing apart would
apply one step of one book's method in the reader's place. So every pair is
there, `Lens.weighed` marks them, and the panel says that whether one takes
effect is the reader's to judge.

**Left out.** 合化, what a union turns into, which 《三命通會》 grants or refuses by
the month and the 真詮's commentary by the roots: a judgement. 半合, two branches
of a triad, which 徐樂吾 counts where one is 子, 午, 卯 or 酉 and the sentence above
refuses. 暗合, a union with a concealed stem, which he alone of what was read
applies to a chart. 破, which is no chapter of either. Five of his charts are the
test with the 真詮's own, those he calls undone included; they were read in a
modern typesetting of the 評註 and not on a plate.

**On 太乙 the lens relates the sixteen gods and the roles in the palaces,
and 卷六 reads the gods so itself.** The phase of each god is its seat's (the
row of the sixteen above), and the sentence that states thirteen of them —
「假今髙叢木，以吕申、大炅同類為旺；以大義、地主為相；武徳、太蔟為死；和徳、大
武、太陽、天道為囚；大神、大威為休」 — names each god by how its phase stands to
高叢's, which is the five relations read from one god: the test `taiyiLens`
is held to. 太乙 and the four generals take the phases 推五將所主法 gives the
stars they are the essence of (§ "What is not here", the 五將). **A pair is laid
on two of the nine palaces** (the user's word, 2026-12-25), held in the order 卷二
numbers them, one seat off the 洛書. It adds no relation: a name pressed relates
every role to every other, and a pair shows those of two palaces alone. No text
read reads a 生剋 between two palaces of this board, and the page draws it
between the roles pressed in them and not between the palaces.

### The phases of the nine stars of a day

Read on the plate 2026-12-25: 《諸葛武侯行兵遁甲金函玉鏡》卷一, the 九星吉凶歌, series
pp. 254–256 of 故宮珍本叢刊 第427冊 (pdf 258–260 of
`qimen-dunjia-miji-daquan-gugong.pdf`), a manuscript in a running hand, at the
300 dpi it was scanned at.

**Each star's verse is headed by its phase**: 「一太乙水神」, 「二攝提土神」,
「三軒轅木神」, 「四招搖木神」, 「五天符土神」, 「六青龍金神」, 「七咸池金神」,
「八太陰土神」, 「九天乙火神」. The next song heads the gates alike, 「休門水神貪狼」 and
「生門土神左輔」, which are the phases the engine gives them.

**The verses use the phase and do not say against what.** 攝提's has 「相生猶間可，
相克見災危」 and 「死門並相見」, 招搖's 「招搖號木星，當門百事成，相克行人阻」, 青龍's 「相生錢財
旺」. 當門, «at the gate», suggests the gate on its palace; no sentence states it.
So the lens relates a star as it relates a gate, to every name with a phase, and
says no reading of it.

**The nine are the phases of the palaces one to nine**, in the order the stars
are numbered: water, earth, wood, wood, earth, metal, metal, earth, fire. The
heads do not say so, and that is the check: a slip in one would break it. The
memorial of 842 in 《舊唐書》卷二十四, citing the 《黃帝九宮經》, gives the same nine gods
those palaces, 「一宮，其神太一，其星天蓬，其卦坎，其行水」 and on to 天一 in the ninth, fire;
it is read in web transcription alone, and gives the phase to the palace.

**A copy parts on one star.** The e-text of 《奇門探索錄》 heads the same verse
「軒轅水神」, as a web page does. It is one text in two copies, so it is
settled here and is no value of a parameter: the manuscript's 木 is read, which
the palace confirms. The transcription filed as
`qimen-dunjia-miji-daquan-jianti.txt` has 木 too, the 《金函玉鏡》 standing in it after
卷三十.

**The 寶鏡圖 stands as it was read**: the element printed in its star's cell is the
gate's. It is no witness against these.

**What moves.** The day board's row of 生剋 takes the stars in, at the rung it had, and
the phases have a row of their own at rung 4. The drawing leaves the stars
uncoloured, as it does the 八神: what the text gives is read by the lens.

### The phases of the eight spirits

Read on the plate 2026-10-25. **Three texts, three answers, and every one of
them a practitioner's**, so it is a parameter — `spiritPhase` — and what it
moves is only what a lens may relate: no spirit changes seat or name under
any value, and the drawing leaves the spirits uncoloured under all three.

**`branch` is the 奇門秘訣's.** 《御定奇門大全》卷四十七, sheet 1086, under the
heading 「八神所屬之五行」, identifies each spirit with a branch or a trigram
and gives it that one's phase:

> 直符即天乙貴神屬土　螣蛇即巳屬火　太陰即酉屬金　六合即卯屬木　白虎即申屬金
> 一本作勾陳屬土　玄武即子屬水一本作朱雀屬火　九地即坤屬土　九天即乾屬金

Ten names and not eight: the two notes 「一本作」 give 勾陳 and 朱雀, which are
the names `spirits` puts at the fifth and sixth seat under yang, so every ring
this engine lays has a phase for each spirit in it. The notes are a second
edition's names for the same two seats, read as such, and not a second
reading of the phases. The page is the same leaf the `spiritSeat: yinshi`
entry reads its seat from (`texts/qimen/daquan-juan47-seat/s-1086.png`).

**The same eight phases are in a modern manual that refuses them.** 幺學聲
《奇門遁甲現代應用技術》 (2005), p. 7, a born-digital PDF whose text was read on
the rendered page: 「八神中值符（天乙貴人）為土；螣蛇為火；太陰為金；六合為木；
白虎為金；玄武為水；九地為土；九天為金」 — the 奇門秘訣's table, spirit for
spirit — and then 「八神因是陰性物質，不按陰陽劃分，預測中亦不按五行屬性參與生克
制化，只代表自身的信息含義，其它書籍里有五行的生克制化，我認為那是作者主觀臆想」.
So the table has two independent texts and the use of it has one holder on
each side. That sentence is `spiritPhase: none`: the spirits are a kind the
lens keeps and never relates, which is what the engine did before the
parameter existed. **The default is `branch`, since 2026-10-25 on the user's
word**: the table two texts carry, and a default claims no priority for its
line over the manual that refuses it.

**`huaqi` is 《奇門遁甲秘笈大全》卷六's, the 九神主論章.** Read in the 省思堂
woodblock, pp. 104–106 of `qimen-dunjia-miji-daquan-shengsitang.pdf` at
300 dpi (`texts/qimen/miji-jiushen/`), the 版心 reading 奇門大全 卷六 四 to
六. It gives a nature for each of nine spirits, in the order 值符, 九天, 九地,
朱雀, 螣蛇, 勾陳, 六合, 白虎, 元武, 太陰:

> 值符者，諸神之元首，九星之領袖…其體屬火
> 螣蛇者，丁火之化氣，其實屬陰土
> 九天者，乾金也，其體屬金　九地者，坤土也　朱雀者，南方之火神…屬丙火
> 勾陳者，中央之陽土也　六合者，甲木之化氣，東方之陰木也　白虎者，庚金也
> 元武者，水之精也　太陰者，西方之陰金也

It parts from `branch` at two spirits and agrees on eight: 值符 is fire, not
earth, and 螣蛇 earth, not fire. The ninth, 太常, 「五行之化氣也…遇火則從火，
遇金則從金」, takes the phase of whatever it meets; it belongs to the nine
spirits of the flying line, which `spiritRing: nine` lays, and a lens that
phases the spirits leaves it out, having no phase to give it. The simplified transcription on the shelf
(`qimen-dunjia-miji-daquan-jianti.txt`) orders the chapter differently and
agrees on every phase.

**Located and not weighed.** 《奇門探索錄》's 九神五行, in the eight-卷 text
and in the transcription of the twelve-卷 one on the shelf, gives 直符 fire and 螣蛇 「丁火化氣，
其實屬陰土」 in the 秘笈大全's words, which makes it a copy until a plate says
otherwise; 《奇門遁甲統宗》 says of 螣蛇 only 「禀南方之火」, and 張志春
《神奇之門》 gives 值符 earth and 螣蛇 fire in prose. None of the three moves a
rung until it is read on the plate.

**太常 has no phase of its own in the table either, and the table is one text
in two prints.** Read on the plate 2026-12-24. The 秘笈大全 gives the nine
phases a second time, in 卷一, leaf 十二 (省思堂 p. 43, `texts/qimen/miji-juan1/`),
under 「九神」:

> 值符火　螣蛇土　太陰金　六合木　勾陳土　太常五行化煞　朱雀火　九地土　九天金陽遁順行
> 值螣陰六白虎金常元武水地天陰遁逆布

That is `huaqi` spirit for spirit, so the work's list and its chapter agree.
《奇門旨歸》卷一, leaf 五 (PDF 18, series p. 520), prints the same list under
「九神五行」, second line and abbreviations included, 「値螣陰六白虎金常元武水
地天」, and departs from it in one phase: 太陰 is 水, clear on the plate, where
the 秘笈大全 has 金 in both its places. Both give 太常 no phase: 「五行化煞」 in
the one, 「五行化炁」 in the other, which is the reading the chapter's 「五行之
化氣」 supports. **The 旨歸 is a second copy of the list and not a second
witness**: it settles 炁 and moves no rung. Its 水 stands alone against the
work it copies.

**It is a value all the same, `taiyinshui`, since 2026-12-24, and an
exception.** By the standard of this register a phase changed in a copy settles
nothing and names no value, and the user, told so, asked for it. What the value
asserts is what it can: that the 旨歸 prints 「太陰水」 and that the engine lays
the list with it. It is on rung 5, it is no second reading of the doctrine, and
no other variant of a copy follows from it.

Last checked 2026-12-24.

### Transmitted, not derived

These are tables. They cannot be derived, so the code holds them and a comment
says so — **`TOMB` and `STRIKE` in `patterns.ts` are marked as transmitted
precisely so nobody "fixes" them later.** 入墓 in particular does *not* follow
the twelve stages: those put the tomb of 乙 at 戌 in Qian, while the Qi Men
tradition puts it in Kun with 甲.

**Both now have a printed witness, and it agrees cell for cell.** 《奇門遁甲
統宗》卷一 奇門四十格 tabulates them, and these two entries fall after the leaf
the photographic 故宮珍本叢刊 第426冊 is missing, so they were read there —
page 12 — as well as off ctext:

> 三奇入墓　乙奇坤宮　丙奇乾宮　丁奇艮宮
> 六儀擊刑　甲子直符三　甲戌直符二　甲申直符八　甲午直符九　甲辰直符四　甲寅直符四

`STRIKE` is the six of them exactly, decade for decade and palace for palace,
which is the first source in this file to state that table rather than have it
inferred. **Each cell is weighed by itself**, since two of them part and the
others do not: the six strikes, 丙 in 乾, 丁 in 艮 and 乙 in 坤 have a row each
in `docs/sources.tsv`. The engine holds four tombs and the list holds three: 乙 in Kun is
the reading that parts from the twelve stages, and it is here in print, while
戊 in Qian has no line of its own — 戊 is an instrument and not a 奇, so the
heading it would have to stand under excludes it. That is where the fourth
entry stands: transmitted, and not witnessed by this list. **丁 is the cell a
second work parts on**, and it is a parameter: `dingTomb`, with 艮 here and 乾
in 《遁甲符應經》, kept apart from `TOMB` in `DING_TOMB`. → § "《遁甲符應經》
from 三甲 to its 後序: the rest of 卷上, 卷中 and 卷下".

### The stems a branch hides, and the days a stem governs

Read on the plate 2026-12-25, but for the commentary of 徐樂吾, which is held in
a modern typesetting alone. The engine's table had a runnable reference and no
text named, and two tables on the shelf seemed to contradict it. They are tables
of another thing.

**《淵海子平》卷一 prints both, under two names.** 又地支藏遁歌 (故宮珍本叢刊 422,
p. 11, leaf 十六, the print of 崇禎七年) says what each branch hides:

> 子宮癸水在其中，丑癸辛金己土同，寅宮甲木兼丙戊；卯宮乙木獨相逢，辰藏乙戊三分癸，
> 巳中庚金丙戊叢；午宮丁火并己土，未宮乙己丁其宗，申位庚金壬水戊；酉宮辛字獨豐隆，
> 戌宮辛金及丁戊，亥藏壬甲是眞踪。

Those are the engine's twelve sets, with 己 in 午 and no 戊 in 亥. The 月律分野之圖
(p. 6, leaf 九) divides the days of each month among the stems that govern it,
and there 亥 has 戊, 午 has 丙, 卯 has 甲 and 子 has 壬. The song before the
other on p. 11, 又論節氣歌, counts such days in verse, and 論天地干支暗藏總訣
(p. 10) counts them by the 節 and 氣.

**So the two do not part by school**, one work holding both, and there is no
parameter. 「人元司令」 is the name of the second table and never of the first.

**The table said to be 《子平真詮》's is not in it.** 論陰陽生死 in the print of 1923
(pdf 11–12) closes with no table. The 十二月令人元司令分野表 of the 評註 is 徐樂吾's
appendix, and he says of it 「始於何時，出於何人之手，猶待考證」. Its stems are those
of the 月律分野之圖, less the ones born in 卯, 酉 and 子 that the 圖 notes without
days: a print of 1634 has the table he could not date. Beside it he sets a
支藏人元圖 with the sets of the song. 沈孝瞻 himself has 甲, 丙 and 戊 in 寅 (卷一
論用神變化, pdf 23), 戊, 癸 and 乙 in 辰 (卷二 論雜氣如何取用, pdf 31), no wood in 戌
and no fire in 丑 (卷一, pdf 17). He writes 「除子午卯酉外，餘皆有藏」, which passes
over 己 in 午.

**The count of days has several forms and an opponent**, all in 《三命通會》卷二
論人元司事 (vol. 810, printed pp. 76–78). Its first table stores the yang stem in
the tombs, 壬 in 辰, 甲 in 未, 丙 in 戌 and 庚 in 丑. Its second, brought in with
「再考玉井」, stores the yin one and adds 癸 to 卯, 乙 to 午, 丁 to 酉 and 辛 to
子. Then 醉醒子 is quoted against every count of the kind, the 淵源 and the 淵海
by name, 「豈可以幾日為限哉」, giving each phase seventy-two days; and the chapter
sides with him, 「其說足以破淵源之誤」. It closes 「又支中所藏止以月論，年日時不論」: what a branch hides is judged in the
month alone. The engine lists it under all four pillars, as the 真詮 does when it
counts a root in any of them, 「只要四柱有根」, and whether it weighs there is the
reading's.

**The counts, read whole on 2026-12-28.** 又論節氣歌 gives the twelve in verse and
in the order of the days, and closes a month on what is left, 「餘」 or 「皆」:

| | 《淵海子平》, the song | 《三命通會》, the first table |
|---|---|---|
| 寅 | 戊 7, 丙 7, 甲 16 | 艮土 5, 丙 5, 甲 20 |
| 卯 | 甲 10, 乙 20 | 甲 7, 乙 23 |
| 辰 | 乙 9, 癸 3, 戊 the rest | 乙 7, 壬 5, 戊 18 |
| 巳 | 戊 5, 庚 9, 丙 16 | 戊 7, 庚 5, 丙 18 |
| 午 | 丙 10, 己 9, 丁 10 | 丙 7, 丁 23 |
| 未 | 丁 9, 乙 3, 己 the rest | 丁 7, 甲 5, 己 18 |
| 申 | 己 7, 戊 3, 壬 3, 庚 17 | 坤土 5, 壬 5, 庚 20 |
| 酉 | 庚 10, 辛 20 | 庚 7, 辛 23 |
| 戌 | 辛 9, 丁 3, 戊 18 | 辛 7, 丙 5, 戊 18 |
| 亥 | 戊 7, 甲 5, 壬 the rest | 戊 5, 甲 5, 壬 20 |
| 子 | 壬 10, 癸 20 | 壬 7, 癸 23 |
| 丑 | 癸 9, 辛 3, 己 the rest | 癸 7, 庚 5, 己 18 |

The song names 巳 and 午 out of order for the metre, and the 圖 seats them: the
first stem at the right of the branch, the second under it, the last at the
left. Its 午 comes to twenty-nine days, in the 圖 too, so there as well the last
stem holds what is left. The 圖 has the song's days, with 分 beside them, but
for two cells, 己 十六日 in 未 and 辛 五日 in 丑, which leave their months at 28
and 32 where the song's come to thirty; what a 分 is worth is not said.

**The days are counted from the 節 and not from the first of the month.** The
headnote of p. 10: 「不問…一日，只以節氣為始」; the headnotes of pp. 6 and 11 work
子, 壬 from the first to the tenth and 癸 from the eleventh to the thirtieth. A
solar month runs from about twenty-nine and a half days to thirty-one and a
half, and 「餘」 is the only rule either work gives for the difference.

**`bazi.siling` is computed since 2026-12-28**, on the user's word: `yuanhai`, the
song and the default, and `sanming`, the first table (`packages/core/src/bazi/siling.ts`).
Days are dates of the chart's own calendar and the date of the 節 is the first,
as the headnotes count, 「初一至初十」. In both the last governor holds what is
left; under `sanming`, whose text numbers it, that is this engine's extension.
寅 and 申 open there on 艮土 and 坤土, earth named by a trigram, and the board says
that and gives no stem. Each is rung 5: no second work read gives the twelve months of either. 徐樂吾's appendix, whose
source he could not date, has the song's days in every month, 午 closing on
丁 十一日, which is what the 「餘」 gives; he is a reader of the line and no second
witness. The board names who governs and stops: the 三命通會 calls it 月令用神, and
no 用神 is named here.

**Two more things stand on the leaves beside them.** The 陰陽順逆生旺死絕之圖 (p. 6)
seats 乙 at 生 in 午, 丁 and 己 in 酉, 辛 in 子 and 癸 in 卯, so the work holds
`yinStages: yinni`. Its 論起大運法 (p. 10) counts three days to a year and rounds to
whole years, 「若多一日減一日，少一日增一日」, with four births worked: neither value
of `luckGranularity`, and the 約法 the 三命通會 writes against. So no one text read
lays the board's three defaults together. **A headnote over it cuts the day**:
「如正月初一日子時生，上四刻仍作去年十二月夜子時，…下四刻方作正月初一日子時」, the
first half of the 子 hour left to the day that ends, which is `dayBoundary: midnight`;
and the headnote before it turns the year at the hour of 立春. Both are a
commentator's, over the text. **On the first the print is declared a holder of
`dayBoundary: midnight`**, on the user's word of 2026-12-28: it says to which day
the half hour belongs and not which stem the hour takes, so the row keeps its
rung. The second declares nothing.

**Two counts beside these lay nothing.** The verses of p. 10, 論天地干支暗藏總訣,
part from the song of the next leaf, 丙 there holding twenty-three days of 寅,
and leave months unfinished. The 三命通會's second table lists the principal
stem first and so states no order of days, and it does not close: 酉 has 32 and
子 has 26, 358 in the year against the 360 it announces.

**醉醒子's own count is a third**, quoted in the same chapter: from 立春 甲
thirty-six days, from the sixth day after 驚蟄 乙 thirty-six, from the twelfth
after 清明 戊 eighteen, and 「夏秋冬亦如此」. Which earth has 未 and 丑 it leaves
unsaid.

**In the four tombs the 餘氣 is the stem of the season that closes.** 《真詮》
卷一 論十干得時不旺失時不弱: 「得二比肩，不如得一餘氣，如乙逢辰、丁逢未之類」; and of
辰 in 卷二, 「本藏戊，而又為水庫，為乙餘」. 《三命通會》卷二 (p. 69) says of 辰
「甲至此雖衰而有乙之餘氣，壬至此雖墓而有癸之還魂」. So `rank` calls 乙 in 辰, 丁 in
未, 辛 in 戌 and 癸 in 丑 `yu`; before 0.67.0 it gave that name to the stem the
tomb stores. No text read calls the other 中氣: `zhong` is the name left.

**The order is another matter, and holds.** The same passage of the 真詮 climbs
from 「得一比肩，不如得支中一墓庫」 to 「得二比肩，不如得一餘氣」, so the residue
outweighs the tomb's stem, and every table of days gives it more. The order of the
two lesser stems of 巳 is not agreed: the 月律分野之圖 gives 庚 more days than 戊, and
both tables of the 三命通會 give 戊 more.

**What stands on what.** The sets are rung 1, on `lunar-javascript`, whose table is
the engine's down to the order, and have the song for a text. The 餘氣 is rung 2.

**Two months of the song have a second text**, read on the plate 2026-12-29. The
《滴天髓闡微》 (1947, pdf 178–182) prints under the verse on 月令 an 原注 that counts
寅: 「立春後七日前皆值戊土用事，八日後十四日前者丙火用事，十五日後甲木用事」, seven, seven
and what is left. 任鐵樵 counts by it on two charts, 甲戌 丙寅 戊寅 丙辰, 「生于立春十五日後，
正當甲木司令」, and 甲戌 丙寅 戊辰 庚申, 「生于立春後六日，正戊土司令」. Of the 甲戌
years from 1634 to 1814 only 1754 seats both on the days he says, where they are the sixteenth day and the sixth of the
engine's count, and under `siling: sanming` the sixth would be 丙's. Of 子 he says
「大雪十日前壬水用事」, the song's ten. No other month has its days laid out in the work,
read to its end, so the row keeps its rung; on the user's word the work is declared a
holder of `siling: yuanhai`.

**His practice outside those two months is mixed.** Four more charts name a day after the
節, dated by the engine to the year whose day is his. Two of 寅, on 「立春二十二日」 of 1765
(p. 255) and 「立春二十六日」 of 1730 (p. 256), have 甲 as he says, which both tables give. Of
巳 he has one 「生于立夏前五日，土當令，火未司權」 (p. 307), the fifth day in 1785 and 戊 in both
tables; and one 「喜在立夏後十天，戊土司令」 (p. 419), 乙亥 辛巳 戊申 甲寅, **the tenth day in 1755,
where the song and the 三命通會 both have 庚**. Elsewhere he names the stem and no day: 辛 in
戌 (p. 492, 1773) and 丙 in 巳 (p. 449, 1778) are the engine's, while 丙 in 寅 (p. 482) falls on the
twenty-third day in 1772 and 丁 in 未 (p. 93) on the fifteenth in 1691, where both tables have
moved on. So he counts 寅 and 子 by the song, and 司令 with him is not always a count.

The same leaves divide the 子 hour as the month is divided: 「子時前三刻三分壬水用事者，
乃亥中餘氣，即所謂夜子時也」, the first three 刻 and three 分 to 壬 and the rest to 癸. It
gives 夜子 a length and does not say to which day it belongs, so it holds no value of
`dayBoundary`.

### The board held to its printed texts, and two hundred and forty-six charts

Read 2026-12-29. **The tables of 《淵海子平》卷一** (故宮珍本叢刊 422) were set beside the
engine's: the thirty 納音 of pp. 4–5, the same images, with 傍 for 旁 and 鑞 for 蠟; and
天干五陽通變 and 天干五陰通變 of p. 7, the ten gods from a yang day stem and from a yin
one. The print calls 偏印 倒食, 正印 印綬, 七殺 偏官, and under a yin stem 劫財 敗財: other names
of the same relations.

**《滴天髓闡微》 prints its charts whole**, four pillars and the run of the 大運, six
decades to most and eight to a woman. Every chart of pdf pp. 90–280, all those of the
chapter on women, 女命章 (pp. 336–351), and the six after it were transcribed: 246, of
which 240 have their four pillars on one page. For 239 the engine finds a birth between
1624 and 1850 with those pillars. The one left, 戊辰 己酉 乙亥 甲申 (p. 261), is a
misprint or a slip: a 戊 year has no 己酉 month.

The runs are the engine's on all 239, and **the direction parts by sex as the rule
says**: 209 run as a man's, and the 29 of the chapter on women all run as a woman's. The
last, 戊戌 乙丑 丙辰 己丑 (p. 178), stands among the men and runs as a woman's, and a note under
it says so: 「此造運用逆行，大抵是右命」. The book states no birth date for these, so they
test the steps and not the calendar.

**The years he names say little about the opening.** In 38 charts a year is tied to a
decade, 「庚運丙寅年」, 46 in all. With the opening the engine computes, 30 charts have every
year inside its decade, on at least one of their possible births; with an opening drawn at
random, 26 do on average, and one draw in twenty does as well. Moved by up to two years later or
five earlier, the opening still fits between 27 and 29. The eight that miss include
two of June 1771, 辛卯 甲午 丙辰 庚寅 and 辛卯 甲午 乙卯 乙酉 (pp. 516–517), whose 庚寅 opens in 1808 against his
1806. The test leans towards the count and is too coarse to bear it out, and the work states no
rule for it.

**Six dated births test the calendar.** 任鐵樵 gives his own, 「乾隆三十八年四月十八日辰時」 (p.
218), 癸巳 戊午 丙午 壬辰, on 7 June 1773; 徐樂吾's commentary on the 《子平真詮》, read in a
modern typesetting, gives five with a lunar date and an hour, of 1858 to 1887, one in an
intercalary month and one of 胡漢民 under two reported dates. All six come out as printed.

### The hour the 大運 are counted from

`luckGranularity: shichen` counts double hours from the birth to the 節, and until
2026-12-29 the engine read them off the civil clock, with 23:00 to midnight counted as
亥. So a board could print a 子 hour and count from 亥, and under `trueSolarTime: true`
print 午 and count from 未. **It now counts the hours on the clock the hour pillar is read
from**, 子 opening at 23:00, for the birth and for the 節 alike.

The text for it is 《三命通會》卷二 論大運, 「若學者不知其生刻，獨知其生時，即以生時扣算」: what
is counted from is the birth's own 時. 《命理新論》 finds that 時 by true solar time (第九章)
and counts from it (第十三章). **Neither says on which clock the 節 is read**, and no text read
works a birth at 23:00: one clock for both ends is this engine's reading, on the user's
word.

What it moves was measured over 8,000 runs a row, both sexes, births spread from 1950 on:
the day the first decade opens moves on a quarter of those in Beijing and on 38 % of
those in Milan by true solar time, and on 8 % by the civil clock, by ten days and at
most by twenty. The pillars, the direction and the decades do not move. **The check
against `lunar-javascript` was made of the older count**, so the row stands on the two
texts and is rung 2; the four births of 《命理新論》 come out as before.

### The twelve stages of a yin stem, and who denies them

Read on the page 2026-12-24. The engine counts the 十二長生 of a yang stem
forward and of a yin stem backward, and the register had a runnable reference
for that and no holder.

**《三命通會》卷二, 論天干陰陽生死, holds it stem by stem**: 「陽生陰死，陽死陰生，
迴環逆順，變化見矣」, and then a paragraph to each of the ten, 乙 「生於午」 and
「死於亥」 through 癸 「生於卯而死於申」. Its ten births and ten deaths are the
engine's, 戊 with 丙 and 己 with 丁. The file is a modern typesetting. **沈孝瞻's
《子平真詮》卷一, 論陰陽生死, holds the rule** in its own words, in the print of
1923 (leaves 四 to 六): 「陽主聚，以進為進，故主順；陰主散，以退為退，故主逆…陽之
所生，即陰之所死」, worked on 甲 and 乙; and it weighs the two unequally,
「陽長生有力，而陰長生不甚有力，然亦不弱」.

**任鐵樵 denies it.** 《滴天髓闡微》卷一, 干支總論, pp. 42–44 of the edition of
1947, on a verse that keeps the doctrine and warns against leaning on it,
「陰陽順逆之說…其理信有之也，其法不可執一」:

> 古法只有四長生，從無子午卯酉為陰長生之說。…古人取格，丁遇酉以財論，乙遇午、己
> 遇酉、辛遇子、癸遇卯，以食神洩氣論，俱不以生論；乙遇亥、癸遇申，以印論，俱不以死
> 論。…由此觀之，陰陽同生同死可知也。

He works it on a chart, 丙子 己亥 乙亥 丙子, whose 乙 the other rule sets
at 病 or 死 in all four branches: 「今以亥子之水作生論」. 徐樂吾, annotating the 真詮,
sides with him against the text he annotates: 「生旺墓絕，僅分五行，不必分陰陽」.

**What it moves.** The row is rung 2, on the 三命通會 and the 真詮, for the rule
the engine follows. The prompt says which rule counted the stages and who
rejects it. **His rule is a value since 2026-12-24, on the user's word**:
`yinStages: tongsheng` counts a yin stem at the stages of the yang stem of its
element, beside the default `yinStages: yinni`. It is rung 5: he argues it and
works one chart by it, and 徐樂吾, who has read him, is no second witness.
`test/bazi.test.ts` holds the ten births and deaths of the first and his own
cases for the second.

---

## The transliteration

Every named thing in the engine carries a `pinyin` beside its `hanzi`: the
stems and branches, the sixty pairs, the twenty-four terms, the nine palaces,
the nine stars, the eight gates, the ten spirits, the configurations and their
fortunes, the five relations, the five states of the season, the three yuan,
the thirty images of 納音, the twelve stages, the ten gods, and the values a
school parameter can take where the value names something — 拆補 chāibǔ, the
book a register was copied out of, the boundary a year is cut at.

**This is not a quantity and nothing is computed from it.** It is here because
it is data that was written by hand and can therefore be wrong, and a reader
who does not read Chinese has no way to catch it — which is exactly the reader
it exists for.

It is **standard Hanyu Pinyin with tone marks**, one word per name, taken from
the character readings in the *Xiandai Hanyu Cidian* / Unihan `kMandarin`
tradition. The tones are the point: they carry what the identifiers had to
drop, and they part the pairs the identifiers cannot — 戊 wù from 午 wǔ, 驚門
jīngmén from 景門 jǐngmén.

Where a name uses a character in other than its commonest reading, the choice
is written next to the entry rather than left to be noticed:

| Name | Reading | Not |
|---|---|---|
| 芒種 | mángzhòng | zhǒng, the seed |
| 處暑 | chǔshǔ | chù, the place |
| 乾 (the trigram) | qián | gān, dry |
| 相 (of 旺相) | xiàng | xiāng, mutual |
| 長生 | chángshēng | zhǎng, to grow |
| 正月 (of 正月初一) | zhēng | zhèng, upright |
| 宿 (of 一年一宿) | xiù | sù, to stay the night |
| 將 (of 月將) | jiàng | jiāng, about to |

A sexagenary pair is **not** in any table: `ganzhiOf` joins its stem's reading
to its branch's, because neither is read differently for standing next to the
other. A test asserts that, and asserts that no named thing anywhere in the
engine is missing its reading.

**The trigram carries a third thing, and it is the same kind of datum.** A
palace has `symbol` beside its `hanzi` and its `pinyin` — ☵ beside 坎 — which
is the figure the name is a name *of*, three lines broken or whole. Like the
reading it is written out by hand and computed from nothing; unlike the reading
it can be checked without knowing any Chinese at all, because Unicode lays the
eight out in the 先天 order from U+2630 ☰ 乾 to U+2637 ☷ 坤 and
`test/dunjia.test.ts` asserts each palace against that arithmetic. Written out
rather than derived from it for that reason: a symbol derived from the order
could not be caught disagreeing with the order.

**The centre has none**, and that is the half of the field worth having. 中 is
the name of a seat and not a trigram, so it has no lines; in hanzi it stands in
a row with 坎 and 離 and reads as the ninth of a set of eight, which is exactly
what a reader with no Chinese would take it for.

**The drawing prints it under the board and not in the palace**, which is a
placement rather than an omission: a register in a palace is a glyph and a word
wrapped to at most two lines, and the line a reading would take is the register
beneath it — six names to a palace, nine palaces, at every size, since the
plate is proportional. So both boards carry a band under them, asked for by a
heading, where every name on the paper is said once: the palaces, the stems,
the stars, the gates, the spirits and the branches of the compass on the grid
of nine; the twelve branches, the twelve generals and whatever stems turned up
on the ring of twelve. The list is the same length at every hour, because what
the hour changes is where the names stand and not which of them stand. See
`packages/plate/src/readings.ts`, and the tone-mark probe in `png.ts` that
refuses to rasterise a reading no font on the machine can draw.

---

## 十干克應 — what was checked, one pairing at a time

The table has eighty-one cells: nine stems on the heaven plate over nine on
the earth plate, 甲 excluded because it never stands on a plate. **The board
lays sixteen by default**, the cells two lines name alike. Under `stemPairs:
jinhan` it lays 《金函玉鏡》's table, eighty of the eighty-one, and under
`xianji` the 干論 of 《奇門仙機》, seventy-seven; the cells beyond the default
are each text's names and not the art's. Why, is below.

### The sources consulted

| Key | Source | Kind | Licence | Cites its own source? |
|---|---|---|---|---|
| **V** | [煙波釣叟歌, Wikisource](https://zh.wikisource.org/zh-hant/%E7%85%99%E6%B3%A2%E9%87%A3%E5%8F%9F%E6%AD%8C) ([rev](https://zh.wikisource.org/w/index.php?oldid=1336835)) | Song-dynasty verse, complete | public domain | is the source |
| **T** | 《奇門遁甲統宗》卷一 奇門四十格 | Ming compilation, **forty formations as a table**, each with its stem condition | public domain | is a source |
| **Y** | 《奇門遁甲元靈經》卷二 天盤加地盤吉凶 — 海昌 許松如 署, preface 光緒九年 (1883), held only as a transcription from 白雲深處人家 ([mirror](https://homeinmists.ilotus.org/), origin `www.byscrj.com` defunct) | Qing, the table itself — one stem over another, named and weighed, in prose | public domain | is a source |
| **J** | 《金函玉鏡奇門遁甲秘笈全書》卷二 十干克應訣, 中州古籍出版社 1996 上冊 pp. 30–32, reset from a 1914 lithograph | **all 81 in prose**, and the only print of the whole table on this shelf | public domain text, third-party scan | is a source |
| **K** | [ktonko.com, 奇門遁甲の凶格局](https://ktonko.com/html/syoi/32_kyo.html) | Japanese tradition, 16 formations with explicit stem conditions | — | no |
| **B** | [`perfhelf/bigfishmarquis-qimen`](https://github.com/perfhelf/bigfishmarquis-qimen), `src/data/shi_gan_ke_ying.json` | all 81, with name and fortune | MIT | no |
| **H** | [`HeiGeAi/HeiGe-SuanMing`](https://github.com/HeiGeAi/HeiGe-SuanMing), `references/22_qimen_duanju.md` | all 81, declared cross-checked against three named Chinese sources | **PolyForm Noncommercial 1.0.0** | yes, three sources |

**H cannot be copied from.** PolyForm Noncommercial is incompatible with
AGPL-3.0-or-later: it forbids commercial use, which the AGPL forbids
forbidding. It was consulted for comparison only, which is what a fact permits
and an expression does not.

Also surveyed and not used: [`dxbuyi/qimen.skill`](https://github.com/dxbuyi/qimen.skill)
(MIT, 20 combinations, uncited), [`3metaJun/3meta`](https://github.com/3metaJun/3meta)
(MIT, no stem-pair table), [`oceanjustinlin/qimen`](https://github.com/oceanjustinlin/qimen)
(MIT, a scoring engine — which is the layer this project declines to have),
[道音文化](https://www.daoisms.com.cn/2010/29/19/23446/) and
[靈匣網](https://www.lnka.tw/html/topic/986_2.html) (Chinese, uncited).

**The 統宗 entry used to stand in that list**, saying that the chapter checked
carried commentary in verse rather than the table, and that the full text was
there for whoever located the right one. It is 卷一, and it is located: the
survey above was built out of two GitHub repositories and a Japanese web page
while the tabular form sat in a Ming compilation on this project's own shelf.
That is the finding to keep from this section — not the cells it changed, of
which there is one, but that the search had stopped at the first four sources
that came back.

### Six sources, four lines, and the print the modern ones descend from

**J was collated against the rest cell by cell, and the collation is what says
how many witnesses this section really has.** B, H and the two Chinese pages
above are not four independent tables. They are one received table in four
states, and J is a printed witness of what they descend from:

| | cells identical to J, of 81 | |
|---|---|---|
| 靈匣網 | 67 | |
| H | 62 | its 庚 row runs with J's name for name — 太白蓬星 · 亭亭之格 · 白虎干格 — and B carries none of those three |
| 道音文化 | 59 | |
| B | 56 | the most corrupted state, and the only one this file quotes cells off |

**The disagreements have the shape of copying and not of transmission**, which
is what settles it rather than the count:

- **J names 81 cells with 80 distinct names** — one repetition it makes on
  purpose, 華蓋悖師 in both directions. **B names them with 76.** Five names do
  double duty there: 青龍耀明, 復見螣蛇, 凶蛇入獄, 華蓋逢星 and 華蓋悖師 each
  stand at two cells, and 青龍返首 and 幼女奸淫 are gone. A row that has slid by
  one loses a name at the end and doubles one in the middle, and that is what is
  seen.
- **靈匣網 carries a mechanical substitution.** Every 貴人 in it is 朱紫 —
  戊加己 朱紫入獄, 丁加乙 朱紫加官進爵, 丁加壬 朱紫恩詔 — and several 凶 are 喪,
  as in 「門喪事兇」. That is a search and replace over a copy, not a reading.
- **靈匣網 and 道音文化 share one error exactly.** Both print 壬加己 as
  干合蛇刑, which is their own 壬加丁. A shared error is a shared exemplar.
- **道音文化 prepends a 甲 row** — 甲加甲 雙木成林, 甲加戊 天地伏克, 戊加甲
  地克青龍 — which puts 甲 on the plate as a stem in its own right. J's own
  first sentence forbids exactly that; see the cross-check below.

**K is not in that column.** Its 庚 formations are 小格, 伏宮格 and 飛宮格,
which is T's family and not B's 太白 renaming, so the Japanese line stands where
it stood. So the seven keys above are **four lines**: the verse V; the 統宗's
tabular redaction T; the two whole tables J and Y, the first the only one in
print here and the second held as a transcription; and K. What B, H, 道音文化 and
靈匣網 add is not corroboration but four states of J's line, and the one thing
they buy is the one a second copy always buys — where they agree with J the
character was not misread.

**B's 庚 row is the exception, read since.** Three of its 太白 names are a
second classical line's, the 奇門仙機's; see "奇門仙機: two more tables" below.

**That is a demotion of four sources and a promotion of the section**, which is
the ordinary shape of an arrival that only confirms: nothing this file ships
moves because of it, and what any of it is worth is now sayable.

### The cross-check

甲 is concealed by the instrument of its decade, so the verse's 丙加甲 and
甲加丙 are read as 丙 over 戊 and 戊 over 丙. **T and Y write those two cells
with 甲 outright** — 甲直符加地盤丙奇, 天盤丙加地盤甲 — which is the reading
this engine had to supply, arriving stated. **J states it as a rule and not as
two cells**, in the first sentence of its chapter: 「六甲同六戊，天盤戊加地盤
戊，謂之伏吟」, and its 壬 and 癸 rows then write the decades out —
甲辰壬加甲子戊, 甲寅癸加甲子六戊. The reading the engine supplies is the
tradition's own, said once at the head of the table it governs.

| above + below | V | T | J | Y | K | B | shipped as |
|---|---|---|---|---|---|---|---|
| 丙 + 戊 | 鳥跌穴 | 鳥跌穴 | 飛鳥跌穴 | 飛鳥跌穴 ‡ | — | 飞鸟跌穴 | **飛鳥跌穴** 吉 |
| 戊 + 丙 | 龍返首 | 龍**回**首 | 青龍返首 | 青龍返首 | — | 青龙**转光** | **青龍返首** 吉 |
| 庚 + 丙 | 白入熒 | 太白入熒 | 太白入熒 | — | 太白入熒 | 太白入荧 | **太白入熒** 凶 |
| 丙 + 庚 | 熒入白 | 火入**金鄉** | 熒入太白 | **織女尋牛郎** ‡ | 熒入太白 | 荧入太白 | **熒入太白** 凶 |
| 庚 + 癸 | 大格 | 大格 | 大格 | — | 大格 | 太白**冲刑** | **大格** 凶 |
| 庚 + 己 | 刑格 | 刑格 | 刑格 | — | 刑格 | 太白**大刑** | **刑格** 凶 |
| 庚 + 庚 | — | — | 太白**同宮** | — | 戦格 | 太白**同宫** | **太白同宮** 凶, 又名 戰格 — and see below |
| 癸 + 丁 | 蛇夭矯 | 蛇**妖**矯 | 螣蛇**妖**矯 | — | 騰蛇妖矯 | 螣蛇夭矫 | **螣蛇夭矯** 凶 |
| 丁 + 癸 | 雀投江 | 雀投江 | 朱雀投江 | — | 朱雀投江 | 朱雀投江 | **朱雀投江** 凶 |
| 乙 + 辛 | 龍逃走 | 龍逃走 | 青龍逃走 | 青龍逃走 | 青龍逃走 | 青龙逃走 | **青龍逃走** 凶 |
| 辛 + 乙 | 虎猖狂 | 虎猖狂 | 白虎猖狂 | — | 白虎猖狂 | 白虎猖狂 | **白虎猖狂** 凶 |
| 庚 + 壬 | 上格 | 小格 | **上格** | — | 小格 | 太白退位 | **上格** 凶 — and see below |

‡ marks a Y cell that falls in the block whose row heading is in doubt; see
"Y's third block is the 丁 row" below, and read the column with that in hand.

`test/stem-pairs.test.ts` states each couplet of the verse as data and asserts
the engine reproduces it. Eleven of the twelve are pinned to a line of the
song — one of them, 上格, to a line the recensions divide over, and J is the
second print to read it that way. **Three are not in the verse at all**:
太白同宮, which used to ship as 戰格 and is treated below; and 青龍耀明 and
日奇入霧, which came in with J and stand on it and 《奇門遁甲元靈經》 together.
See "The sixty-seven" below for what those two were weighed against and what
was held back beside them.

**T is read off a transcription, and the printed copy here cannot confirm it.**
The photographic edition on the shelf — 故宮珍本叢刊 第426冊 — carries the
四十格 across two leaves and prints, between them, 「卷一原書缺第10面。」: the
original the Palace Museum reproduced is missing leaf 10 of 卷一. The entries
before the gap are 龍回首 · 鳥跌穴 · the nine 遁 · 龍逃走 · 虎猖狂 · 蛇妖矯 ·
雀投江 · 三奇得使, and the entries after it are 三奇入墓 · 時墓 · 六儀擊刑 ·
六儀受制 · 地羅遮蔽 · 天網四張 · 尺寸高低. **The leaf that is gone is the one
carrying 大格, 刑格, 小格, 太白入熒 and 火入金鄉** — which is to say every T
cell the survey above leans on that is not also in the verse, and the whole of
the 小格 finding. Those five stood on the ctext transcription alone, from a
complete copy this shelf was thought not to hold. The six that survive the gap
are confirmed in print, and so are 三奇入墓 and 六儀擊刑 above.

**All five have since been found in print, in a copy nobody had opened, and
the whole column with them.** 《遁甲集成》第六冊 was catalogued here as 奇門遁甲集成 and 奇門闡秘前
編; its running title says otherwise, and its first work is **奇門遁甲統宗**,
卷一 through 卷十二 — a third edition of the text this register already leans
on. At its p. 2822, 卷一 carries a two-column conspectus of the 格 with each
condition beside its name, and three of the lost five are in it:

| | as this print gives it |
|---|---|
| 火入金鄉 | 丙奇加六庚金，又丙奇加驚門直符之庚辛 |
| 小格 | 庚臨壬 |
| 太白入熒 | 六庚加丙奇，又庚加卯日時酉丁 |

Beside them on the same leaf stand 時格 庚臨時干, 伏宮 庚臨直符, 飛干格 日干臨
庚, 伏干 庚臨日干, 反吟 星加對宮, 伏吟 本星加本宮, 五不遇 時干剋日干, and the
六儀擊刑 pairs.

**And the leaf before it carries the 四十格 entire**, headed 奇門四十格 at
p. 2821, with 大格 庚臨六癸 and 刑格 庚臨六己 in it, beside 歲格 庚臨歲干,
月格 庚臨月干 and 日格 庚臨日干. So the two leaves together supply the whole of
what the 故宮 print loses.

**Every T reading the table above carries has now been checked against this
print, and they agree**: 大格 庚臨六癸, 刑格 庚臨六己, 小格 庚臨壬,
太白入熒 六庚加丙奇, 火入金鄉 丙奇加六庚金, 蛇妖矯 癸見丁奇, 雀投江 丁奇見癸,
龍逃走 乙奇遇辛, 虎猖狂 辛遇乙奇, 龍回首 中直符加地盤丙丁, 鳥跌穴 丙奇加地盤
甲直符 — the last naming the 直符 where the table names 戊, which is the same
cell said the other way round. **This is not a new witness**: it is the same
work in a third edition, and a copy of a work is not a witness to it. It is
the thing the note above said could not be had — the transcription confirmed
against print, cell by cell, including the five that had no print at all.
Read on the plate 2026-08-27.

**Y covers 甲, 乙 and 丙 over all nine and stops.** Twenty-seven cells of the
eighty-one, of which the nine under 甲 are cells this engine has no place for.
Where the transcription held ends, 卷三 begins; whether the rest was ever there
is not established from the copy on the shelf, and the four rows it would have
answered — 丁, 庚, 辛, 癸 — are four of the six the shipped table draws on.

**And Y stands one degree below T and V**, for the reason 六壬大全's extract
once did: no printed edition has been consulted. What is held is a
simplified-character transcription of unstated editorial provenance, from an
archive that no longer exists at the address it was taken from. It is used
here to corroborate names three other sources already carry and to record one
dissent; nothing rests on it alone, and nothing should until a print is found.

### Four findings

**The pairing is agreed far more widely than the name.** Every source marks
庚 over 癸 as a named configuration. V and K call it 大格; B calls it 太白沖刑.
The same happens at 刑格 and 戰格, and at the two 甲/庚 pairings K names
伏宮格 · 飛宮格 where B names 天乙伏宮 · 值符飛宮 — **and J names both of B's**,
太白天乙伏宮 and 值符飛宮, which puts a classical print under a pair of readings
that had stood on an uncited repository. Where the sources name a pairing
differently the classical verse decides — it is the text the others descend
from — and the divergence is recorded here rather than resolved in silence.
**That rule has one known limit and it is 庚 over 壬**, where the verse is
transmitted two ways; see below. **庚 over 庚 turned out not to be a second
one** — the verse does not carry that pairing, but the witnesses that do are
unanimous, and what had happened there was that this file shipped the
formation's alias instead of its name. **T, J and Y widen the spread without moving a single pairing**:
every cell any of them carries is a cell the shipped table already has, at the
same two stems, and 丙 over 庚 alone answers to four names — 熒入白, 熒入太白,
火入金鄉, 織女尋牛郎 — of which the last is Y's and is now doubtful at that
address; see Y's third block below. The verse still decides.

**One pairing was excluded for want of a second source, and it has one.**
庚 over 壬 was 小格 in K alone. 《統宗》卷一 prints 「小格　庚臨壬」, which is a
classical witness naming it what the Japanese tradition names it, and the
standard this file sets — two independent sources, the same thing the same way
— **is met.** It was not shipped at once, because meeting the standard is
what makes a pairing eligible and not what adds it: a twelfth entry needs an
id, a hanzi, a reading, a valence and a line in `test/stem-pairs.test.ts`, and
it needed the 凶 it would carry to be read off a source rather than assumed
from its neighbours in the list. **It is shipped now, as 上格**, and the rest
of this note is what that decision was made on.

**That last condition is now met, by two works and not by proximity.**
《奇門遁甲秘笈大全》, whose text layer is the PDF's own, says it twice and in
two registers: 「加壬之時為小格，又嫌年月日時逢，**當此之時最不吉，舉動行師
皆不宜**」 in the verse, and 「大格者，萍迹四海。**小格者，暫時清貧**」 in the
prose that glosses it. And the 統宗 does not leave the class to be inferred —
「庚加癸為大格，庚加壬為小格，庚加己為刑格，奇儀入墓，天網四張，擊刑、自刑
**諸凶格**逢之，俱有刑傷阻格」 — naming 小格 inside a list it calls 諸凶格
itself, and elsewhere 「刑格大格小格遇此者，車破馬倒，慎勿追趕，反格其咎」.
The 統宗 lines are located in the transcription and not read on a plate.

**And a third work settles it on the plate, in a chapter that grades what it
lists.** 《奇門闡秘前編》卷之二 格局 — bound after the 統宗 in 《遁甲集成》第六冊
— gives each 格 as 天盤 over 地盤 with its verdict beside it, and at its
p. 3089 prints 「**上格○天盤庚加地盤壬也，一名小隔，不宜出師**」, between
「刑格○天盤庚加地盤己也，主有隱患，凡事不宜，尤忌出師遠行」 and
「大格○天盤庚加地盤癸也，忌出師遠行，主車破馬死，人財破散」. 不宜出師 is a
verdict and not a neighbourhood, and it is in print.

**What that costs is the name, and the rule that decides names cannot decide
this one.** This file settles a disputed naming by the classical verse, «it is
the text the others descend from». Here the verse is itself split. The
Wikisource recension of 煙波釣叟歌 reads 「庚加癸兮為大格，加己為刑最不宜。
**加壬之時為上格**，又嫌歲月日時逢」, and 闡秘前編's prose agrees with it —
上格, glossed 一名小隔, with 隔 and not 格. But the verse as the 統宗 and the
秘笈大全 quote it reads 「加壬之時為**小格**」, and their prose follows their
verse. K has 小格 and B has 太白退位.

**And the variant is old and printed, not an artefact of a web transcription.**
闡秘前編's 卷之一 歌註 engraves the verse at its p. 3066 as 「庚加癸兮為大格，
加己為刑，惹是非；**加壬之時為上格**，又嫌歲月日時歸」, and its 謹按 under it
enumerates what 六庚 makes — 「曰伏干、曰飛干、曰天乙伏、曰天乙飛、曰大格、
曰刑格，皆六庚之所加也」 — so the reading is the editor's and carried twice in
one volume, in the verse and in the 格局 chapter.

So one condition, 庚 over 壬, carries four namings across the witnesses, and
**two of them are two readings of the same line, each with a printed verse
behind it**: 上格 in the Wikisource recension and in a Qing engraving read
here, 小格 in the 統宗's and the 秘笈大全's quotations of the same couplet. That
is a variant in the deciding text and not a disagreement the deciding text can
settle, which makes it the first pairing in this survey where the rule runs
out. **The table carries 上格**, which is the reading of the verse as the Qing
engraving here prints it and as the work that grades the pairing uses it; the
three namings it does not carry are recorded above rather than dropped, and a
reader who knows the pairing as 小格 finds it here by its stems. Read on the
plate 2026-08-27. It no longer stands on a leaf this shelf lacks:
《遁甲集成》第六冊's 統宗 prints it, per the note below. 三奇得使 is not its
precedent: there the sources disagree,
which is a different thing from there being only one, and only the second was
ever true here.

**庚 over 庚 was shipped under the wrong one of its two names**, and finding that
out took searching the shelf for the name rather than for the cell. The verse
does not carry this pairing at all, so 戰格 stood on K and H agreeing and on
nothing else. **Every table on the shelf calls it 太白同宮.** J does — 「加庚曰
太白同宮，官災橫禍，兄弟雷攻」 — and so do B, H, 道音文化 and 靈匣網, which is
J's line saying it again.

**And 戰格 is not a Japanese peculiarity: it is the formation's 又名, said so in
Chinese.** 《神奇之門》 writes 「天盤甲申庚加地盤甲申庚，即庚加庚，**名為太白
同宮，又名戰格**，官災橫禍，兄弟或同輩朋友相沖撞」, and two practical manuals
here — 《奇門遁甲現代應用技術》 and 《奇門遁甲高級班筆記》 — tabulate the cell as
太白同宮 and then use 戰格 in their worked readings. So the two names are one
formation and the shelf says which is which: 太白同宮 in the tables, 戰格 in the
running commentary and in the Japanese list of 庚系凶格.

**The table above carries 太白同宮 now**, `taibaitonggong`, which is what every
other cell of it does — the tables' name and not the alias. Nothing computed
changes: the same pairing at the same two stems with the same 凶, under the name
its witnesses lead with. The rule that decides a disputed naming has no verse to
consult here and did not need one, because no witness disagrees about the
formation; they agree about the name too, and this file had taken an alias for
the reading.

**One caution the collation forces.** 《奇門遁甲秘笈大全》 prints 太白同宮 twice —
in its own 卷二 十干尅應訣 and again in the 賦 quoted above for 小格 — and that
is **not** a further witness. Its 十干尅應訣 opens 「六甲同六戊，天盤戊加地盤戊，
謂之伏吟」 and runs cell for cell with J's, so the 秘笈大全 and the 金函玉鏡 are
one work in two recensions here as they are in the 日家. What seconds J on this
cell is 《神奇之門》, which is another line.

**And that recension carries a divergence inside one work**, which is worth the
line because this file leans on both halves of it. At 庚 over 壬 the 秘笈大全's
verse and 賦 read 小格, and the 十干尅應訣 of the same work — J's recension of
it — reads 上格. One compilation, two chapters, two names; see the 上格 note
above, where the split had been taken for one between works.

**B dissents on 戊 over 丙**, calling it 青龍轉光 where V, Y, J and H call it
青龍返首 — and J says what the dissent is. **青龍轉光 is J's name for 丁 over
戊**, one row down and one column over, and B has no 青龍返首 anywhere while
printing 青龍耀明 at two cells. B's 戊 row has slid, and the reading it appears
to dissent with is a cell it has lost. The engine keeps 青龍返首, now on four
sources and three classical ones. T writes 龍**回**首 for the same cell, which
is the variant to know when collating: 回 and 返 both say the dragon turns its
head, and no source seen puts a different configuration there.

**克應 names three things on this shelf and only one of them is this table.**
The word is the search term, so each of the other two is written down where a
search will land on it.

**《奇門探索錄》卷四 p. 64 十干克應訣 is not this table either**, and the heading
is as close to it as a heading gets. Read on the plate: its 歌 opens 「十干克應
有玄微，**一一皆從時上推**，六甲貴人端正好」, and what follows is **ten single
stems, not eighty-one pairs** — each 干 given a spirit, an omen by 陽日 or 陰日,
and a term. 六甲天福貴有餘: 陽日青衣男子，陰日青衣婦人，主三年得祿; 六丁玉女好
容儀: 丁為玉女，陰日女子，陽日婦人，二十日內進古器; and so through 戊 天武,
己 明堂, 庚 天刑, 辛 天禽, 壬 天牢, 癸 天藏. It is what will be met and when,
which is the layer this engine stops before, and it closes on an editor's
cross-reference — 「九星克應詳《大全》本」. **So the row's count of witnesses is
unchanged by the best-titled candidate left on the shelf**, and that is worth
having as a negative established on the plate rather than as a heading nobody
opened. Read 2026-09-09.

**克應 names another thing on this shelf, and the search for it lands there.**
《奇門遁甲秘要》, the second half of 《遁甲集成》第二冊 by its running title
奇門秘要, prints 剋應 in bulk — and its 剋應 answers a *gate over a palace*, not
a stem over a stem. At its pp. 810–811 it gives 驚加乾用法, 驚加坎用法, 驚加艮
用法, each with a 剋應 under it: 「主老少不和，宅舍生非，陰人為禍…在物主空鳴
鍾磬之聲，或金銀人物、鴛鴦鳥獸之物」. That is an omen told to a querent, which
is the register's own example of what does not get imported, and it is not the
table above under a variant name. Written down because the word is the search
term, and eight sampled sheets of that half returned it and nothing else.
Surveyed and one leaf read on the plate 2026-08-28.

**A name in Y belongs to a pairing the engine gives to another.** Its 乙 row
has 乙加地盤丁　朱雀入江格, where 朱雀投江 is shipped for 丁 over 癸 on the
authority of V, K and B together. 入江 and 投江 are not the same word and the
two need not be the same formation, but a reader collating Y against this table
will meet the collision, so it is written down. Nothing is taken from it.

#### Y's third block is the 丁 row, and two cells of the table above ride on it

Y gives three blocks, headed 甲, 乙 and 丙, and stops. Collated against J the
third one does not answer to its heading: **six of its nine cells are J's 丁
row and one is J's 丙 row.**

| Y, in the block headed 丙 | J | |
|---|---|---|
| 甲 青龍得光 | 丁加戊 青龍轉光 | the same name, one character |
| 乙 人遁 | 丁加乙 人遁吉格 | |
| 丁 奇日太陰 | 丁加丁 奇入太陰 | |
| 己 火入勾陳 | 丁加己 火入勾陳 | word for word |
| 辛 朱雀入獄 | 丁加辛 朱雀入獄 | word for word |
| 癸 朱雀沉吟 | 丁加癸 朱雀投江 | the same 神, a different verb |

Against J's 丙 row the same block matches at 甲 alone, where it carries two
names at once — 青龍得光 *and* 飛鳥跌穴. **And its 壬 cell names 丁 in its own
gloss**: 丁壬化木, which is a stem the block's heading says is not there.

**What that costs is two cells of the table above, and it costs them in
different ways.** 丙 + 戊 飛鳥跌穴 is in this block, and the cell survives it
whole — V, T and J carry it independently, so Y is a fourth voice that can be
set aside without the reading moving. **丙 + 庚 織女尋牛郎 cannot be set aside
so cheaply**, because Y is the only source that ever gave that name and the
register records it as a fourth naming of 熒入太白. If the block is 丁, the name
belongs to 丁 over 庚, where J reads 年月日時格 and J's own line reads 文書阻隔 —
so it would then agree with nothing at either address.

**This is not decidable on what is held.** Y is a transcription of unstated
editorial provenance from an archive that no longer exists, and no printed
《元靈經》 has ever been consulted here; a block heading is exactly the thing a
transcription drops. Until a print is found, **Y is not cited for a cell in its
third block**, the two above are marked ‡ in the table, and nothing new is taken
from it. Its first block, headed 甲 and read as this engine's 戊, is untouched by
this and is where 戊 + 丙 青龍返首 comes from.

**One divergence inside that first block is worth the line.** Y puts 青龍合靈 at
甲加己 where J puts it at 戊加乙 and puts 貴人入獄 at 己. Two classical prints
naming the same formation at two addresses is a disagreement and not a
displacement — neither block is out of order around it — and it is recorded
rather than resolved, since no cell of this engine's twelve stands on either.

### 奇門仙機: two more tables, one a cousin of J and one a line of its own

Read 2026-10-16. 《御定奇門大全》卷十四–十六, 奇門仙機, sheets 357–416, carries the
eighty-one cells twice. Four readers transcribed them to a written brief into
`texts/qimen/daquan-juan14-16-stems/`, J was transcribed beside them from its
pp. 30–32, and `compare.tsv` there sets the three side by side. The cells this
section turns on were read again on the plate at 300 dpi.

**卷十五 is the table in verse.** Under 丁干互用, sheets 368–378, each cell is a
quatrain of seven-character lines opening on its name: 「六庚加癸名天格，占路出遠
囚疾厄」. 甲 stands for the 戊 of its decade, as in J, and 六戊 is set apart as
「六戊在局」. **It is J's line in another state, and not J.** Fourteen of its
names are J's abbreviated in order — 鳥跌穴, 龍返首, 勃入刑, 奇太陰, 朱雀獄,
青龍蓋, 逢星 — and about nine more are J's rearranged: 干格虎 for 白虎干格,
格亭亭 for 亭亭之格, 墓魂井 for 遊魂入墓, 四網張 for 天網四張. Names J has and
the verse of the 煙波釣叟歌 does not, shared, are what makes it one line. The
other fifty-odd cells part from J, so this is not a copy of it either.

**The 干論 of 卷十四 and 卷十六 is a line of its own.** Under each stem's 干論, an
entry 「X加Y」 carries a name in two columns of small characters, and the name is
built on an image of the stem above: 戊 is always 青龍, 乙 玉兔 or 奇, 丁 玉女, 己
明堂, 庚 太白, 辛 白虎 or 天庭, 壬 天牢, 癸 華蓋 or 天網. It runs over palaces as
well as stems — 乙加震 玉兔乘風, 丁加坤 玉女遊地戶 — and the 戊干論 is empty,
「論加官干斷見前篇」. It names J's name at six cells only, and they are the
verse's formations and J's 青龍耀明: 龍逃走, 白虎猖狂, 朱雀投江, 螣蛇妖嬌,
太白入熒, 青龍燿明.

**What it does to the shipped fourteen.**

| above + below | shipped | 卷十五, J's line | 干論 |
|---|---|---|---|
| 戊 + 丁 | 青龍耀明 | no name: 「龍更臨門值門休生貴榮」 | **青龍燿明** |
| 乙 + 己 | 日奇入霧 | **奇入墓** | 日入地戶, 三奇得使, 地遁格 |
| 庚 + 庚 | 太白同宮 | 伏格 | 太白重刑 |
| 庚 + 壬 | 上格 | **蛇格** | 太白退位 |
| 庚 + 癸 | 大格 | 天格, printed 名天格 | 太白刑融 |
| 庚 + 己 | 刑格 | 刑格 | 太白大刑 |

The other eight are named as shipped by at least one of the two. **青龍耀明 has
a line outside J's**, which is the fifth line for it. **日奇入霧 has none**: J's
own line in verse calls that cell 奇入墓, and the shipped name stands on J and
Y as before. 庚 over 壬 is a fifth naming beside 上格, 小格, 太白退位 and the
verse's split. Nothing here moves a value, and no cell of the sixty-seven is
seconded by a line independent of J.

**B's 太白 renaming of the 庚 row has a source.** This section calls B the most
corrupted state of J's line, and lists its 庚 cells as renamings. Two of them
are the 干論's names exactly: 太白大刑 at 庚 over 己 and 太白退位 at 庚 over 壬.
B's 太白冲刑 at 庚 over 癸 stands beside the 干論's 太白刑融. So B's 庚 row
is not corruption alone. It carries a second classical line into J's table,
and what that buys is the provenance of three cells.

**What is not established.** The 干論's names were transcribed and the cells
above read on the plate; the rest of both tables stands at the transcription's
mark and is a finding aid. Whether the 干論 is older than J's line, and where
the 大全 took either table from, nothing in the three juan says.

### The sixty-seven, and what the collation did to the reason they are refused

The refusal used to read: the whole table is in two complete sources and both
are uncited, so a cell outside the twelve has one witness and not two. **The
collation says something stronger and less comfortable.** J is a printed
classical witness to all 81, so the count of *sources* went up — and the count
of *lines* went down, because B, H, 道音文化 and 靈匣網 turn out to be J's own
line in four states. **The second source was the same source.** So the great
majority stay out, and the reason to write beside them is now that the lines
which could second J stop short of it: V names about ten formations, T's 四十格
are formations and not a nine-by-nine, K covers sixteen, and Y gives three
blocks of which one cannot be read at its heading.

**Four cells were seconded by two classical lines. Two of them shipped and two
did not**, and the two that did not are the more instructive.

| | J | the second line | |
|---|---|---|---|
| 戊 + 丁 | 青龍耀明，謁貴求名吉利，若值墓迫，招是招非 | Y 青龍耀明格…必有榮光之喜 | **shipped 吉** |
| 乙 + 己 | 日奇入霧，被土暗昧，門凶必凶 | Y 日奇入霧，土木相剋，求事不吉 | **shipped 凶** |
| 戊 + 癸 | 青龍華蓋，吉格者吉招福，門凶多乖 | Y 門合星吉則吉，若傷、死門不美 | held back |
| 戊 + 戊 | 伏吟，凡事閉塞靜守為吉 | Y 雖曰伏吟…**吉凶不定** | held back |

**青龍耀明 has four lines and a fortune of its own.** Beyond J and Y,
《開悟之門》 lists it as its **第三吉格** and 《神奇之門》 writes 「因甲木青龍生助
丁火，故為青龍耀明，宜見上級領導、貴人、求功名，為事吉利」. The 若值墓迫 rider
is not a reason to withhold: 青龍返首 carries the identical one — 「若逢迫墓擊
刑，吉事成凶」 — and has shipped 吉 since the beginning.

**日奇入霧 has two and they agree on the sign.** J gives 被土暗昧 and Y gives
求事不吉 outright, which is a head verdict and not a condition. It is the
thinner of the two, resting on J and Y alone with no modern line naming it at
all, and it is shipped on exactly the standard 上格 was: two independent
sources, the same thing the same way.

**青龍華蓋 is the case where the name is transmitted and the fortune is not**,
and it is held back for that and not for want of witnesses — it has more of them
than 日奇入霧 does. J makes it 吉格者吉…門凶多乖, Y makes it 門合星吉則吉,
《神奇之門》 makes it 逢吉門為吉…逢凶門者事多不利，為凶, and 《奇門探索錄》 —
「甲子戊加癸，青龍華蓋格，主首尾無應，隱顯兩途…詳生旺休囚，以定主客之吉凶」 —
hands the verdict to the season. **Four lines and not one head verdict between
them**; B, which grades, makes it 平. `Valence` has 吉, 凶 and 吉凶, and 吉凶 is
not a hedge — it is what 空亡 gets, where the sources state both halves of one
rule in one breath. Writing 吉凶 here would be using it as a hedge, and inventing
a 平 for one cell is worse. **This is the cell to reach for if a fourth value is
ever argued.**

**伏吟 is held back for two reasons and either would do.** Y says 吉凶不定 in as
many words, so there is nothing to carry; and the name collides with the 伏吟
this engine already reports, which is 星門加本宮 and a different thing under the
same two characters. A stem-pair 伏吟 would print twice on one board meaning
twice.

**One variant the collation turned up in passing.** At 乙 over 己 J reads
「得**二**吉門為地遁」 where the 秘笈大全's recension reads 得**三**吉門, one
character apart in the same sentence of the same work. Nothing here depends on
it — the 九遁 are not computed — and it is the sort of thing a second copy exists
to find.

### The sixty-seven, read again: three tables, and a school value

Written 2026-10-16, after the 奇門仙機 arrived, under § "What a value named for
a school must show". **The ground the section above refuses them on no longer
holds as written.** It refuses for want of a second line independent of J. The
仙機's 干論 is such a line and covers every cell — under its own names. So the
cells are not unwitnessed. They are witnessed three ways, and the three name
most of them differently.

| line | what it carries | cells it names as J does |
|---|---|---|
| J, 《金函玉鏡》卷二 | all eighty-one, with fortunes in prose | — |
| 卷十五 of the 仙機, in verse | J's line in another state | about two dozen |
| the 仙機's 干論 | a line of its own, by an image of the stem above | six |
| Y, 《元靈經》 | the rows of 戊, 乙 and a third block read as 丁 | about ten, and the 干論's 青龍入雲 at 戊 over 乙 |

**So a whole table is one line's, and laying one is a choice between
practitioners.** That makes it a parameter and not a refusal: it changes what
the board shows, and a reader following 《金函玉鏡》 and a reader following the
仙機 would each say which they follow. `stemPairs` carries it.

- **`shared`, the default**, is the fourteen above and, since 2026-10-25, two
  more cells two lines name alike with no fortune: § "The 干論 read on the
  plate" below. No line lays exactly that table, so the value has no holder
  and is said to be a convention.
- **`jinhan`** is J whole, and has what a value named for a work must show: a
  work that sets the table out as its own 訣, read at an edition and a page,
  every cell transcribed. Eighty cells are laid. **戊 over 戊 is not**: J calls
  it 伏吟, and the board already reports a 伏吟 that is every star or gate at
  home, so the two characters would print meaning two things. At 癸 over 丁 J
  prints 妖矯 and the shared table 夭矯; the shared name stands, one character
  being a variant and not a second name. Two cells were settled on the page:
  乙 over 癸 is 華蓋逢星官, and 己 over 乙 is 墓神, the edition ending the
  sentence there, 「加乙名為墓神。不明，地戶蓬星」.
- **`xianji`** is the 干論. It was declared and refused here, its print
  garbling six cells, until those were read on the plate on 2026-10-25: it
  is computed since, on seventy-seven cells, by § "The 干論 read on the
  plate" below.

**The fortune under `jinhan` is J's, and only where J states one outright.**
`CLAUDE.md` lets a mark carry a fortune the sources hand down concordantly,
and within one line's table that is the line's own verdict. J gives eight
without a condition on the gate or on who asks: 吉 for 奇儀相佐 「文書事吉，百事
皆可為」, 日月並行 「公謀私為皆吉」, 人遁吉格 and 天乙會合 「吉格」; 凶 for
貴人入獄 「公私皆不利」, 值符飛宮 「吉事不吉，凶事更凶」, 青龍入天牢 「凡陰陽皆不
吉利」 and 太白天乙伏宮 「百事不可謀，為凶」. The other fifty-eight carry none,
as 杜 on a 太乙 board carries none. Where J says what befalls without a verdict
word — 「病者必死，百事不遂」 — the engine does not supply one.

**What the review did not move.** No cell of the default table. 青龍華蓋 is
still the cell to reach for if a fourth valence is argued, and under `jinhan`
it carries J's name and no fortune, which is what J gives it. Since
2026-10-25 the default lays it too, with no fortune: below.

### The 干論 read on the plate, and seventy-seven cells

Read 2026-10-25, on the user's word of that day for both the reading and the
two builds it led to. **The six cells the section above called garbled were
read on the woodblock** of 《御定奇門大全》卷十四 and 卷十六, at 200 dpi and the
doubtful characters at 500, with the cells around each, and the prose under
each entry turned out to be the check: an entry ends by naming its own pair
— 「為丁丙所臨」 under 丁加丙, 「須查丁戊門宮」 under 丁加戊 — so a heading
can be held to the sentence under it. Renders and the cell list in
`texts/qimen/daquan-juan14-16-stems/xianji/` and `plate/`.

| as the transcription had it | on the plate |
|---|---|
| 己加乙 printed 己甲乙 | **settled**: the prose reads 「再詳己乙所臨」, so the cell is 己 over 乙, 日入地戶 |
| 丙加戊 with a rule in place of a name | **settled**: the rule 「加直符又為跌穴」 stands in the right column and the name in the left, 奇逢重生, printed with its 生 twice; the 丙 row names every other cell in the same shape, 奇逢華蓋, 奇入明堂 |
| 庚加辛 with no name | **confirmed**: the entry and its prose are printed and the small characters are not. Nothing to lay |
| 庚加丙 twice and no 庚加丁 | **not settled**: the first is 太白入熒, 熒 being 丙; the second, 太白受制, names no pair in its prose — 「若奇臨生旺…若庚儀臨生旺」 — and 丁 stands for it only by its place in the run |
| 丁加巳 where 乙 is wanted | **read otherwise**: the entry is not a cell at all. Its small characters are 丁's 遁, 「逢太[陰]門生門人遁，逢九[地]開休二門為鬼遁」, the shape of the 乙 row's 乙加己逢開門 地遁. So the 丁 row has no plain 丁加乙, and its 丁加甲 玉女寄生, which could be the cell, says 「丁己」 in its prose, where 丁加己 has a name of its own |

Two more were found that the list above did not carry. **乙 over 戊 has no
entry**: the 乙 row runs 乙乙, 乙丙, 乙丁, then four entries headed 乙加己 —
two of them 遁 conditioned on a gate, one 日入地戶 and one 三奇得使 — and
on to 乙庚. And **甲戊加己 and 甲戊加癸 both read 青龍相合**, as do 甲戊加戊
and 癸加戊 青龍入地, and 乙加己, 己加乙 and 壬加乙 日入地戶: one name at two
cells or three, the shape 天網四張 has in other tables, printed and not a slip anyone can show.

**So the table reconstructs without guessing at seventy-seven cells, and
`stemPairs: xianji` lays those** — the 干論 its holder as `qimenxianji`, a
work of its own on the 版心 inside the 大全. The four it does not lay are 乙
over 戊, 庚 over 辛, 庚 over 丁 and 丁 over 乙. Entries conditioned on a gate
or a palace are not cells, and 乙加己's 三奇得使 is the mark `deshi` already
makes. **Its fortunes are its own** since
2026-12-24: § "The 干論's verdicts, read cell by cell" below. The six names it shares with the
default's table — 龍逃走, 白虎猖狂, 朱雀投江, 螣蛇妖嬌, 太白入熒, 青龍燿明 —
are those configurations. Two names
are laid as printed against a likely slip: 庚入太白 at 丙 over 庚, 庚 where the
verse has 熒, and 地戶理光, 理 where 埋 may be meant.

**And two cells joined the default.** The register's rule for `shared` is two
independent lines naming a cell alike, and the 干論 counts as one since the
section above. Set against J and 《元靈經》's first two blocks, it gives:

| above + below | J | the 干論 | 《元靈經》 | |
|---|---|---|---|---|
| 戊 + 乙 | 青龍合靈 | 青龍入雲格 | 即為青龍入雲之格 | **laid**: 干論 and 元靈經 |
| 戊 + 癸 | 青龍華蓋 | 青龍相合 | 青龍華蓋格 | **laid**: J and 元靈經 |
| 乙 + 庚 | 日奇被刑 | 奇合太白 | 日奇受刑 | one character apart, not laid |
| 乙 + 丙 | 奇儀順遂 | 奇敞明堂 | 奇儀得順格 | a word apart, not laid |

**Neither carries a fortune, and neither needed a fourth valence.** Every
line hands both verdicts to the gate — J 「門吉事吉，門凶事凶」 and 「吉格者吉
招福，門凶多乖」, 《元靈經》 「再得三奇、吉門」 and 「門合星吉則吉」 — and since
`Valence` became optional under `jinhan` a mark can carry none, so 青龍華蓋 is
laid with what its lines give it and nothing invented. **Under `jinhan` 戊
over 乙 stays J's 青龍合靈**: the two cells are the default's and not
`STEM_PAIRS`, which `jinhan` lays as well. **The four cells 《元靈經》 names
as J does in its third block** — 火入勾陳, 朱雀入獄, 人遁, 奇入太陰 — stay out
for the reason § "Y's third block is the 丁 row" gives: the transcription on
the shelf, `texts/qimen/qimen-dunjia-yuanlingjing.txt`, heads that block 丙
as the mirror did, and no print of the work is held.

**The seventy-seven were read a second time on 2026-12-29, blind**: every name
transcribed from sheets 358–414 before the engine's table was opened. Seventy-three
came back alike and the four unlaid cells were confirmed. **Four names had been
misread and are corrected**, two of them with a doubt that stays:

| cell | read before | read now | on what |
|---|---|---|---|
| 乙 over 己, 364L | 日入地鄉 | **日入地戶** | a small 戶 is printed beside the wrong character as its correction, which is how this block mends 負 with 附 and others elsewhere; the same name stands at 己 over 乙 and 壬 over 乙 |
| 丙 over 辛, 397L | 奇神生台 | **奇神生合** | the shape; 丙 and 辛 being one of the five unions of stems; and the entry's own prose, 「有恩威並濟之美，禮義投合之情」. The first reading had looked at 600 dpi and written «台 as printed (not 合)», so the two readings disagree and the prose decides |
| 乙 over 丙, 364R | 奇敵明堂 | **奇敞明堂**, doubted | not 敵, which stands on 366L with a stroke over it that this character has not. 敞 fits the shape and the hall; 敝 is possible |
| 癸 over 壬, 414R | 天網役獄 | **天網復獄**, doubted | the 復 of 411L and 412R is the nearest shape in the same hand. The first reading had marked its 役 doubtful as well |

A second copy of the 仙機 would settle 敞 and 復. The entry of 丁加甲 reads 玉女寄生,
with 寄 where the first reading had 奇, and is still not a cell. The evidence is in
`texts/qimen/recheck-2026-12-29/`. **日入地戶 carries a fortune at two of its three
cells**: 乙 over 己 turns on the gate, in the section below, and is laid with none.

### The 干論's verdicts, read cell by cell

Read on 2026-12-24 on the woodblock, sheets 359–366, 395–402 and 404–414, the
whole prose of the seventy-seven cells `stemPairs: xianji` lays. The clause each
stands on is in `texts/qimen/daquan-juan14-16-stems/xianji/verdicts.tsv`.

**The table changes manner between its two juan.** For 戊 and 乙, in 卷十四, and
for most of 丙, the fortune is the gate's: 「門宮相生諸事大吉…門宮相尅諸事反復」 at
戊 over 丁. From 丁 on the entry opens on its verdict and the gate, where it is
named, only parts host from guest: 「凡事大吉所為皆順，再詳庚乙所臨生旺之時、門宮
迫制，以分主客之利」 at 庚 over 乙.

A cell is counted as stating a fortune when the entry gives one for matters at
large and no clause after it changes it. By that rule, on 2026-12-24:

| | cells |
|---|---|
| auspicious, ten | 丙癸 · 丁丙 · 丁戊 · 丁己 · 丁壬 · 己戊 · 己庚 · 己辛 · 庚乙 · 辛丙 |
| inauspicious, twenty-three | 丁辛 · 丁癸 · 己乙 · 己壬 · 己癸 · 庚己 · 庚癸 · 辛戊 · 辛庚 · 辛辛 · 辛壬 · 壬 over all but 戊 · 癸丙 · 癸丁 · 癸庚 · 癸壬 |
| turning on the gate, the palace or the season, twenty-three | 戊 entire · 乙丙 · 乙丁 · 乙己 · 乙庚 · 乙辛 · 乙癸 · 丙 over 乙 丙 丁 戊 庚 辛 · 丁庚 · 辛乙 |
| good and bad together, or an errand excepted, nineteen | 「凡事雖吉費力方成」 at 庚 over 丙 and its like |
| an image and no verdict, two | 乙壬 · 庚庚 |

The rule is this register's and the lines are not all sharp. Some of the
thirty-three say 吉 or 不利 outright; others say it in other words, as 百事無成 at
己 over 壬 and 凡事喜悅 at 己 over 辛.

**Four of the six names shared with the verse have no fortune in this prose.** 龍逃走
is inauspicious in the verse, and here 「宮門相生為主大吉」; 青龍燿明 is auspicious
there and turns on the gate here; 太白入熒 is inauspicious there and 「雖吉費力方成」
here; and 白虎猖狂 takes back its loss, 「若辛乘旺而乙逢生反可得財」, as 丁庚 does.
朱雀投江 and 螣蛇妖嬌 agree with the verse.

**The engine lays these since 2026-12-24, on the user's word**: the thirty-three
fortunes under `stemPairs: xianji`, and none for the four, which keep the
verse's under the other two values, nor for 日入地戶 at 乙 over 己. `test/stem-pairs.test.ts` holds each cell.
No rung moves: the fortunes are one line's.

**All thirty-three were read a second time on 2026-12-29**, the prose of the
seventy-seven cells gone through again on the same sheets and the clauses written
down before `verdicts.tsv` was opened. The table above had been seen, so this
reading was not blind as that of the names was. The two agree at every fortune, and
the boards of a year laid under `xianji` meet all seventy-seven cells and carry the
same thirty-three.

**One cell of the other forty-four is a near thing, 乙 over 庚** (365R–L). Its prose
turns on the gate, 「相生主客皆利，尅制須分旺相以辨主客之用可也」, and then closes on
「諸事主吉」, with nothing after it. It is counted with the cells that turn, since
the closing words follow on the condition; read as a verdict on the whole, they
would make it a thirty-fourth. It is laid with no fortune.

### What is deliberately not imported

The two complete tables carry a `desc` field of interpretive prose —
《百事大吉不劳而成》, everything auspicious and achieved without effort. That
is a reading of the querent's situation, and it stays out. What is imported is
the pairing, the name, and the fortune: the three things `Pattern` and
`Valence` already carry.

The sources also grade the fortune in four or five steps — 大吉 · 吉 · 平 ·
凶 · 大凶 — where this engine has three. The intensity is more disputed than
the sign, so it is flattened; 平 would be the honest fourth value if a
neutral pairing is ever shipped.

---

## 年命 — the birth inside a chart of a moment

This is the one thing here that rests on a **primary text** rather than on
implementations, and the tier has to be read differently because of it: there
is nothing to run it against. What there is, is a Ming treatise in the
四庫全書 that states the rule and states it as a defect to leave out.

《遁甲演義》, 程道生, c. 1613, 卷一 遁甲錯誤須檢點
([Wikisource](https://zh.wikisource.org/zh-hant/遁甲演義),
[rev](https://zh.wikisource.org/w/index.php?oldid=2082234)):

> 夫用遁之法，不推本命行年，未見精妙，必人生年命乘本局吉星奇門生旺之方，始得
> 神將護持，無不利也。若命入囚死刑克之宮，而又加以惡星，雖所謀事合生開吉門，
> 終不為美，故遣將先擇其年命利者為主，否則當候直符移易可也。法以生命隨局順逆
> 為主，行年隨命，數至泊宮為是。男順寅，女逆申，皆起五虎，遁其泊宮生克刑害，
> 須以納音而論歲月用支……緣五日為一局，一局六十時，而一時之中，善惡不一，若不
> 參之以年命，烏足以盡其美哉。

The 四庫全書提要 of the same work singles the doctrine out —
「至論本命行年，謂欲乘本局中吉星生旺，其說亦他書所未及」 — which is worth more
than a second source agreeing: the Qing editors are saying the other books do
*not* carry it. It is one text, and it is written down here as one text.

**What was taken.** The two pairs and where they fall: 本命, the year pillar
of the birth, and 行年, the year being lived, opened at 丙寅 forwards or 壬申
backwards and stepped one pair to a year. The openings are **derived** rather
than copied — 五虎遁 gives the month of 寅 in a 甲 year as 丙寅 and its month
of 申 as 壬申 — and a test asserts that derivation against the pairs the
tradition transmits alongside it (一歲丙寅, 十一歲丙子; 一歲壬申, 十一歲壬戌).
The mooring is the palace of the branch, which is the board's own table. The
納音 is weighed against that palace because 「須以納音而論歲月用支」 says to,
and `nayin.ts` already held the thirty images.

**The openings have a second text, in another art**, read on the plate 2026-12-29:
《三命通會》卷二 論小運 (四庫 vol. 810, printed p. 98), 「所以男起丙寅順行，女起壬申逆行，一定而不可易也」,
and 「此小運又名行年」. It names the woman's 丙申 at its first mention, a slip its own
reasoning on 申 and 庚子 corrects. It does not say at which age the count stands on its
opening, so it holds neither value of `count`, and it speaks of a life and not of a
board of 遁甲. It reports two others: a table by the decade of the birth (甲申旬 丙戌 and
壬辰, 甲午旬 丙申 and 壬寅, 甲辰旬 丙午 and 壬子, 甲寅旬 丙辰 and 壬戌), which it rejects as 「非聖人
原立起年運之義」, and 醉醒子's, from the hour pillar, one pair a year, the direction by the
polarity of the year.

**What was left out, and why.** 「生命隨局順逆為主……數至泊宮」 admits at least
two readings — the pair moored at the palace of its branch, or counted through
the palaces in the direction of the ju — and the text is four characters where
it would need a sentence. The engine takes the branch's palace, which is
uncontested, and does not implement a count it would have to guess at.
`行年` is refused outright without both the years and the direction: a rule
that runs one way from 寅 and the other from 申 has no reading that does
without that.

**Its verdicts are not taken either.** 生旺之方 and 囚死刑克之宮 are the text's
own weighing, and they need a question to have been asked. The chart already
carries 旺相休囚死, the relations and the configurations; what is placed here
is a pair and a palace.

**The natal chart is a different thing, and it has a text too.**
《奇門遁甲統宗》卷之十二 (玄機賦下,
[ctext](https://ctext.org/wiki.pl?if=gb&chapter=730643)) does cast a chart on
the hour of a birth and read a whole life from it —
「推人命運，以本人生時奇門之局為主……取其本命之局，以推其一生之窮通、壽夭、
吉凶、禍福、妻財子祿，俱可知也」 — and maps 六親 onto the generation and
control between the reader's own stem and the 奇儀, qualified gate by gate.
That is doctrine of exactly the kind this file refuses elsewhere: prose
verdicts, one late compilation, and a mapping the commercial lineages have
since replaced with a different one they attribute to nobody. It is recorded
here because it exists and because the absence would otherwise read as
ignorance of it — not because anything imports it.

### The three systems the same juan states, and what they are made of

**卷一 of the same text carries 年家奇門, 月家奇門 and 日家奇門 in full**, which
are the three values of `system` this engine declares and refuses. They were
found while establishing what the 四庫 file on the shelf actually is, and they
are on the plate of the edition this register cites, at PDF pp. 3–4 of the SKQS
scan; the Wikisource transcription carries the same passages and agrees with
the plate where the two have been collated.

Each is a complete procedure, not a mention:

- **年家** — 「上元一宮起甲子，中元四宮起甲子，下元七宮起甲子。俱逆飛六儀，
  順布三奇」, then the 直符 by the year's 甲頭 and the 直使 above it, with the
  three 元 of sixty years laid on 陰遁 1, 4 and 7. It dates itself:
  「自嘉靖四十三年甲子起杜門，十年一移，萬曆甲午年移休」.
- **月家** — 三元分局 by whether the 甲己 year falls on a 孟, 仲 or 季 branch,
  starting in palace 1, 7 or 4, 「每一元管五年」, the 直符 taken from the month's
  establishment and 「符上之門為直使，隨月支飛泊」. Two worked dates fifty years
  apart, 嘉靖四十二年十一月甲子 and 萬曆四十一年十一月甲子, both 起休門在坎.
- **日家** — 「分陰陽二遁，按節推排，三日一局，順行六甲，周而復始」, a mnemonic
  couplet for the eight starting palaces, and then the whole sixty-day
  enumeration written out: 甲子乙丑丙寅 in 坎, 丁卯戊辰己巳 in 坤, and so on.

**Two things follow, and the second is the one nobody would have guessed from
the parameter list.** The first is that `system` is no longer refused for want
of a text: this is one work rather than two, but it is a work that checks
itself in the way rung 4 asks for — the 日家's enumeration can be run against
its own stated rule, and the 年家 and 月家 each carry dated examples that fix
the phase of a cycle.

The second is that **these boards fly**. 「俱逆飛六儀」 for the 年家, 「隨月支
飛泊」 for the 月家, 「飛八方，不入中五」 for the 日家 — the three systems are
natively 飛盤, where the 時家 this engine computes is 轉盤. So `system` and
`plate` are not independent axes, whatever the parameter table's shape
suggests: implementing 年家 means implementing a flying board, and a reading
that took the 時家's rotation into them would be casting a chart nobody
transmitted. That is a fact about the two parameters and it is written here
before either moves.

**For the 年家 and the 月家 the plate says otherwise.** The same two passages on
the 四庫 plate turn the 直符 — 「逐年干轉」, 「逐地下月干轉」 — and their 飛 is the
earth plate and the 直使's count, which the 時家 lays the same way. Only the
日家 flies. § "年家 and 月家 on the plate: the heaven plate is turned", read
2026-11-05.

What was missing was a second witness. Three copies of 遁甲演義 are held and two
of them are the same recension; a copy of a work is not a witness to it. One has
since arrived and it contradicts; the note two paragraphs down says how.

**The third copy has been opened, and it does the one thing a third copy can.**
It is the 《四庫全書珍本初集》 reprint — 子部 術數類, the 提要 and then 卷一
alone, closing on 遁甲演義卷一 — so it is the 四庫 recension again and adds no
witness. What it retires is the risk that the reading below was a misreading:
its 年家 leaf prints 「三元年遁，上元六十年以陰遁**一**局加之，中元六十年以陰遁
**四**局加之，下元六十年以陰遁**七**局加之」, read at 600 dpi with each numeral
cropped, character for character with the 四庫全書 scan and the Wikisource
transcription. 四 against 七 is the whole of the divergence with 遁甲集成, and
it is now read on two plates of the recension and one transcription of it.
Collation, not discovery, which is what `docs/sources.md` § "What a second copy
of one text buys" says it would be. 2026-08-30.

**A second work treating the three has now been found, and whether it agrees
is a separate question.** 《奇門闡秘前編》卷之三, in 《遁甲集成》第六冊 at its
p. 3124, says the division outright — 「凡年月日家各有奇門，陰陽家稱為三奇帝
星，能制伏一切凶神惡煞。凡神煞之起於年月日者，即以年月日家之奇門制之 … 今立
成局於後」 — and then prints 年家八節三奇定局, a table giving the palaces of
乙, 丙 and 丁 at the eight 節 for each year of a cycle: 乙 坎艮震巽離坤兌乾,
丙 the same run, 丁 坤離巽中艮坎乾中, against 立春·立夏·立秋·立冬 and
冬至·春分·夏至·秋分.

**It is a second work and not a second witness, and the two are not even
commensurable.** The next leaf, p. 3125, shows the table's shape: each group
of years gets three rows, 乙, 丙 and 丁, of *eight* palaces apiece — 巳亥年 has
丙 離兌坤震坎震艮兌 and 丁 坎艮震巽離坤兌乾, and the neighbouring group repeats
those runs one row up. Eight settings to a year, one for each 節, with the
years grouped rather than each taking its own board. 遁甲演義's 年家 lays **one**
board a year off a hundred-and-eighty-year 三元 division, flying the 六儀 and
laying the three 奇 on it.

And the volume files its own chapter: the running title reads
**奇門闡秘前編 卷之三 選擇**. This is a selection table — where the three 奇
stand at each node of a year, for choosing a direction — and not the 年家
board. So no arithmetic is owed after all: the two are different objects, and
a table of where 乙丙丁 stand cannot confirm or contradict a rule for laying a
board. What it does witness is that the four-fold 年·月·日·時 division is
transmitted and used, which 遁甲演義 already said, and not the procedure. Found
by contact sheet and read on the plate 2026-08-27.

**A second treatment of all three has now been found, and it contradicts.**
《遁甲集成》第三冊 carries, across its series pp. 1160–1216, 上元 · 中元 · 下元
年家奇門定局, 月家奇門 tables, and a stated 起日奇 rule with 日家 tables under
it. Its 年家 is the same object as 遁甲演義's and not a selection table: one
board to an 元, each 元 running sixty years — 「起上元年家奇門，陰遁一局，管上元
六十年，總在此輪」 — cast in 陰遁, with the 直符 and the 直使 given per year. And
it assigns the three 元 differently:

| | 遁甲演義 卷一 | 遁甲集成 第三冊 |
|---|---|---|
| 上元 | 陰遁一局 | 陰遁一局 |
| 中元 | 陰遁**四**局 | 陰遁**七**局 |
| 下元 | 陰遁**七**局 | 陰遁**四**局 |

遁甲演義 states it 「三元年遁：上元六十年以陰遁一局加之，中元六十年以陰遁四局
加之，下元六十年以陰遁七局加之」. The 集成 announces its own in the heading of
the first table — 「上元起年家奇門奇儀星門所在之宮定位，**以一七四為法**」 — and
then prints the three, a leaf of tables to each: 上元一局, 「中元年家奇門定局…
中元七局」, 「下元年家奇門定局…下元四局」. It dates itself 「今康熙二十三年交上元
甲子起」. Both readings were taken at 400 and 450 dpi with the region cropped
and enlarged, because 四 against 七 is the whole of it.

**And the sequence is not a heading's slip, because the work states it twice
and dates it seven times.** Its p. 1162 puts the same rule in prose —
「三元甲子則奇儀星門之理：遇上元甲子則以陰遁一局而推，中元甲子則以陰遁七局而推，
下元甲子則[以陰遁四局而推]」 — under a chain of epochs it walks out one 甲子 at a
time: 元泰定元年 上元, 明洪武十七年 中元, 正統九年 下元, 弘治十七年 上元,
嘉靖四十三年 中元, 天啟四年 下元, and 「今康熙二十二年癸亥盡了，下元又是上元，
康熙二十三年甲子起」. Sixty years to an 元 and a hundred and eighty to the cycle,
closing on itself. So the prose rule, the three table headings and the epoch
chain agree with each other, which is the self-check the standard asks for —
and it is a self-check of the reading that contradicts, not of the one that
ships.

**一七四 is not an arbitrary third answer: it is the sequence 遁甲演義 gives its
月家.** 卷一's 三元分局 puts 甲己遇四孟 in 一宮, 四仲 in 七宮 and 四季 in 四宮.
The two works therefore agree on the 月家's palaces and part on the 年家's,
which is what makes this a disagreement rather than two unrelated tables: the
same three numbers over the same three 元, in a different order.

**What that does to the parameter.** `system: nianjia` was refused for want of
a second witness. It has one, and the witness contradicts, so the value stays
refused — for a stated reason and no longer for want of a text. The standard
this file sets is two witnesses agreeing or one text that checks itself; two
witnesses disagreeing meets neither, and preferring the older or the
better-printed would be this engine choosing a school in silence. **The errand
this phase most wanted is finished, and it finished as a negative**, which is
a documented outcome and not a lesser one.

**The disagreement has since become two values, which is what it was**: two
lines laying the same three numbers in two orders are two schools, and
`system: nianjia` is computed under `yearYuan: yisiqi` and `yiqisi`, on the
user's word, 2026-11-05 (§ "年家 and 月家 on the plate: the heaven plate is
turned").

**Whose the tables are is not established, and it does not have to be.** They
stand under no title leaf this survey found: 《遁甲符應經》 opens at the volume's
p. 1136 and its 天象分野圖 closes at p. 1159, and p. 1160 begins the 年家 with no
break but a change of subject — while the 康熙二十三年 here and the 康熙二十七年
in the 月家 tables cannot be a Song work's own. The reproduction's 版心 carries
no printed running title, only modern hand numbering, so the running-title
method that settled two sections of 第六冊 cannot be run on this volume at all.
Whether these leaves are a Qing editor's addition to 符應經 or a work bound
after it bears on nothing above: a Qing table contradicting a Ming one is a
disagreement whichever work it sits in. Read on the plate 2026-08-28.

**And the volume itself is now in question, which is one level further out.**
第一冊 carries a typeset 總目錄 for all six volumes, surveyed 2026-08-31, and it
gives 《遁甲符應經》三卷 to 第一冊 at series p. 385 and 第三冊 to a work it names
《奇門遁甲》 — and the archive these files came from catalogued them the same
way, naming 符應經 in 第一冊's filename and 第三冊's simply 奇門遁甲, so the
disagreement has two independent voices on its side and not merely a contents
leaf, which could be wrong about its own book. **That 總目錄 is in fact wrong
about one thing two lines above**, printing 新鋟烟波釣徒 where the work's own
frontespizio reads 新鐫煙波釣叟, so the weight here is the archive's naming and
第一冊's 提要 leaf rather than the contents leaf. Its *page* numbers are
corroborated: the transcribed corpus cites 第一冊 by facsimile page and its
mapping and this one agree exactly. **The corpus is not a voice either way** —
it transcribed nothing from 第三冊 and names 符應經 nowhere. 第一冊 pp. 385–490 were read far enough on the plate the same day to
confirm it: the 四庫未收書提要 off 阮元's 揅經室外集 卷三, 宋仁宗's 御製序 naming
楊維德 and the 景祐 commission, and the work's own 目錄 in section order across
pp. 389–393. So the name this section and the 寄宮 row attach to 第三冊's leaves
is one the series' own contents list attaches elsewhere. **It changes nothing
about what those leaves say** — the clause and the tables were read on the plate
and are unaffected — and it changes what they may be cited as. Settling it is a
collation of 第三冊 pp. 1136–1159 against 第一冊 pp. 385–490, and the 目錄 above
says which section to open. **That collation was made on 2026-10-08 and it
closes the question**: § "《遁甲符應經》 in three copies, and what its 卷上
says".

**And it does not say whether those boards fly, which was the other thing worth
asking it.** 遁甲演義 states the flight three times — 「俱逆飛六儀」 for the 年家,
「隨月支飛泊」 for the 月家, 「飛八方，不入中五」 for the 日家 — and a second
witness to *that* would move `plate: fei` even while the two disagree about the
三元. It is not here. The section gives the 局 by 元 or by term group, prints an
octagonal diagram of the resulting board with 中宮天禽 in its header, and then
enumerates the years or the days; the prose that would name a manner of laying
says only 「以陰遁一局而推」. The one word in the stretch that could have borne on
it is 輪, and it does not — 「總在此輪」 at p. 1161 and 「六十日總輪」 in every 局
header name the printed round and the cycle it carries, not a plate turning
against a fixed one. Seven leaves of pp. 1160–1217 read whole, which is a survey
and not an exhaustive reading: what it establishes is that the procedure is not
where it would be expected, beside the tables it governs, and that `plate: fei`
is where it was. Read on the plate 2026-08-28.

#### The second work, which breaks the tie and then argues against itself

《奇門遁甲統宗》卷二's 起例 carries all three families too, and it changes both
halves of the question above. Read on the plate at 600 dpi off the 故宮珍本叢刊
《奇門遁甲統宗大全》, series pp. 18–21, and off 《御定奇門寶鑑》卷二, series
pp. 43–44, which prints the same text. **Which of the two the passage belongs to
is settled below**, in "The same text in four places"; everything in this
subsection is on both plates word for word, and the attribution the register
carried until 2026-09-08 was to the imperial print alone.

**On the 三元 it agrees with 遁甲演義**, in the same words and about the same
object — one board to an 元 of sixty years, in 陰遁:

> 附年奇門起例。上元甲子六十年，用陰遁一局。中元甲子六十年，用陰遁四局。
> 下元甲子六十年，用陰遁七局。皆以其年旬首所值之門為直使，所值之星為直符。
> 看其年干臨於地盤何宮，即以天盤直符加之。看其年支臨於地盤何宮，即以天盤
> 直使加之。

一, 四, 七. So the count is two to one for 遁甲演義's order against 遁甲集成
第三冊's 一七四, where it was one to one. The procedure is stated whole and then
worked: 上元甲子年 takes 陰遁一局, 甲子 is the 旬首, 休門 the 直使 and 天蓬 the
直符; 甲子 stands in 坎 so both go to 坎; in 乙丑年, 乙 stands in 坤二 and 丑 in
離九, so 休門 goes to 離九 and 天蓬 to 坤二, and the eight spirits are counted
from 天蓬 逆轉.

**And on the flight it is the second witness this file said was missing.** The
paragraph above ends by saying a second text calling these boards flown would
move `plate: fei` even while the 三元 stayed contested, and that 遁甲集成 was not
it. This is. 統宗卷二 lays the *hour* board by turning — 「若用時之干臨於地盤
何宮，即以天盤直符加於此宮」 — and the others by flying, in the same juan:

> 凡甲子日，天蓬起艮八，天芮在離九，**順飛九宮**。…其八門則甲子日休門起坎一，
> 三日**順轉**一宮，**不入中五**。

> 假如己亥年冬至節陽局，坎上起甲子，**順飛**。…即以丙寅入離宮順飛，丁卯在坎,
> 戊辰在坤,己巳在震,庚午在巽,**辛未在中**,壬申在乾,癸酉在兌,甲戌在艮,乙亥在離。

The second passage is the flight enumerated palace by palace — 九, 一, 二, 三,
四, **五**, 六, 七, 八 — which is the Luoshu order through the centre and not a
ring of eight. And the first draws the distinction inside one board: the stars
**fly** through nine, the gates **turn** through eight and 不入中五, which is
遁甲演義's 「飛八方，不入中五」 for the same family in different words. **So
«these boards are flown where the 時家 is turned» stops being this file's
inference and becomes two texts saying it** — for the 日家, which is what
both passages are about. The 年家 and the 月家 of the same juan say 加, as
§ "年家 and 月家 on the plate: the heaven plate is turned" reads them
(2026-11-05).

**Then the same juan argues against all of it, and its compiler signs the
argument.** After the last of the day methods he writes:

> 按：奇門之學，必以釣叟歌為宗。歌中並無一字及於年月日者。以兵機決於俄頃，
> 萬無再查年月之理。況諸說紛紜，全無定見。恐是後人附會穿鑿，於理皆有未通，
> 於法皆有不順。姑錄之以俟選擇之用，非奇門所急也。

And a page earlier, of the day board's palace assignments: 「然皆不可解，姑存
之」. He is not describing somebody else's confusion. **His own juan prints three
competing day methods** — 附日奇門起例, 又法日奇門起例, 又法奇門起例 — and 又一本
遁年奇法 and 又一本遁月奇法 beside the ones he leads with, the 又一本 forms being
the language of a variant copy.

**What this does to the two parameters, stated exactly.** The flight has its
second witness, so that half is answered. The 三元 is two to one rather than
one to one, so the older reading is no longer merely older. Neither moves
`system` or `plate: fei`, and the reason has changed rather than weakened: what
stands in the way is no longer a single contradicting table but a transmission
that the compiler who prints it most fully calls 諸說紛紜 and 後人附會穿鑿. A
parameter value names a school somebody follows. **The one text here that
states these boards most fully is the one that says they are not what the art
is about**, and this engine is not in a position to pick a school out of a set
its own best witness disowns. What would have changed it was not another
statement of the method, of which there are now plenty, but a lineage that
holds one of them.

**The user's word of 2026-11-02 moved it**: a compiler's note disowning a
layer his own juan states does not block a value whose text is attributed and
transcribed. The year is computed since 2026-11-05 as `system: nianjia`, and
the month since 2026-11-08 as `system: yuejia`.

**And its day family intercalates on a different count.** 「凡甲子符頭超過三十日
有奇，即宜置閏」 — thirty-odd days of 超神 before the leap, where the hour
family's rule is nine. Recorded because the 置閏 argument above turns on that
number, and because it is a fourth statement about where a leap belongs on a
shelf that now holds three.

**The section the plan expected to ground it does not, and the reason is a
word.** 《遁甲集成》第二冊 carries 十八活盤詳注, which had been written down here
as the moving-plate ground `plate: fei` would stand on. Surveyed by contact
sheet — sixteen sampled sheets over its extent, with two read whole — it is a
commentary on the eighteen 局: 奇門占驗終 closes at its sheet 70 and
陰陽二十四氣三元總圖 opens what follows, its plates are octagonal 全卦圖 in the
八卦 arrangement (sheet 71, p. 626), and its tables assign the 局 by solar term
and 元 — 冬至下, 驚蟄下, 清明上, 立夏上 against 陽遁 numbers, and the same for
陰遁. That is 轉盤 material throughout. **活盤 is the turning plate**, the one
that moves against the fixed 地盤, and the manual searched above equates the
pair outright: 排宮法又稱轉盤 against 飛宮法又稱飛盤. Reading 活 as 飛 is what
put this section under this parameter, and it does not belong there. Sixteen
sheets is a survey and not a reading, so what this establishes is where not to
look next rather than that the volume is silent. Read on the plate 2026-08-27.

**The modern manual is not it, and searching it is how that was settled.**
《圖解奇門遁甲大全》 was made searchable and asked for 飛盤, 轉盤, 排宮 and
飛宮; the pages it returned were read, and what it carries is a classification
and no procedure. Its 推演方法 branch, at its pp. 40–41, prints
「排宮法：又稱轉盤奇門遁甲，是模擬天地形體的運轉排盤」 against
「飛宮法：又稱飛盤奇門遁甲，是用天地感應之氣的流轉排盤，與風水之玄空派可謂同出
一轍」 — the two names, an image for each, and nothing that could lay a board.
So `plate: fei` is where it was: 遁甲演義 states that the three systems fly and
the manual confirms only that the division has a name. Read on the plate
2026-08-27.

**And one passage has since been located that spends 飛 on the hour board's own
nine stars.** 《奇門探索錄》卷三 p. 34
九星轉運歌, seen on the plate while reading the page above it: 「九星轉運最為佳，
年月周天十二時。發動之時隨變化，運行順逆遠近宜。**陽遁用飛須順轉，陰遁用伏退
一推**」, with a prose note under it — 「一時一局，兩占用此……若陰陽皆五黃居中于
動宮，止用伏盤，退一宮飛入，退至五黃為極數。總之，**換星不換時**」. The 五黃
in the centre is a nine-palace flight and not a ring of eight.

**Nothing follows from it, and the work says so in its own voice.** 卷三
pp. 33–35 were read on the plate 2026-09-10. The 九星轉運歌 stands whole on
p. 34 and its prose note closes on 換星不換時 as located; what settles it is
p. 35, where the author's 按 under 符經用法 measures the method against the one
printed beside it: 「至九星轉運，陽用飛星，陰用伏宮退一法，**不過看日前日後於
何年月值吉凶生旺者**，與都天輔甲不同，不可錯用」. 不過 carries the finding —
九星轉運 does no more than read a year and a month off a chart already standing,
and the work separates it from its neighbour and forbids using one for the
other. It is an overlay on a laid board, which is what the two sentences
suggested and is now established instead of suspected, and `plate: fei` does
not move on it.

**And the chapter carries a laying procedure that does fly, which is a
different gain.** 起訣, p. 35, lays a board on the hour: 「其法照二至後三元陰陽
順逆，以本日值支定上中下，合於元盤之定數起子時，十二時支干飛布九宮……即將此
定數移入中宮，並飛布各定數於旁八宮方……《天地人星總歌》自中宮起，飛布九星於
各宮」 — nine palaces with the centre worked through, anchored on 子時 and on the
發動時干. **It is not the hour board's 起例.** What it carries that the 時家
board has not: 六親 派 from the 五行 of the flown numbers, a 身位 argued by
《伏身歌》, twelve 青龍 seated on the branches, three 元 of 值符 stars from
《天地人星總歌》 with 別元 borrowed where one has already flown, and a reckoning
done on the hand — 排山手訣, 手上八門移轉動, 吉凶生剋手中收. The 按 above it
measures the whole layer against another art: 「此於太乙三元推斷之法無二也」.
So the shelf has gained a flying hour system that is not this board, which is
the distinction this row exists to hold.

**And one couplet arranges the two the way 折衷 argues.** 起手總歌, p. 35, puts
the flight on the stars and the turn on the gates in successive lines —
「發動時星飛入內，六親身合認中流……手上八門移轉動，吉凶生剋手中收」 — which is
《奇門遁甲折衷》's 九星飛布不用旋轉 beside 八門旋轉不用飛布. **Two works, and
not two witnesses to one thing**: 折衷 argues it of the hour board this engine
turns, and the 探索錄's couplet sits inside the 符經 system above. Recorded
because the arrangement now stands twice on this shelf, and it moves nothing.

**Two readings of the 2012 typesetting are recorded as read and not
normalised.** The 按 writes 都天**輔**甲 where the section heading above it in
the same juan reads 都天**轉**甲法, and footnote ⑥ to 遁甲天元金口訣 reads
「以時干發用此**第**盤九星也」 where 地盤 is what the sentence wants. Both are on
the plate, and both are one edition disagreeing with itself — a matter for the
register and not for a parameter. Located 2026-09-09, read on the plate
2026-09-10.

**A second copy of the chapter has since been read, and it settles one of the
two.** 《御定奇門大全》卷十七, sheets 432–435, carries the run from 遁甲天元金口訣
to 斷數總歌 in the same order. Its 按 under 符經用法 reads 「與都天**轉**甲不同，
不可錯用」, so 輔 is the 2012 typesetting's. 第盤 stands in the 大全 at the same
place, so that one is older than the typesetting. See § "《御定奇門大全》卷十七–
二十四". Read on the plate 2026-10-17.

**Its 月家 line carries an attribute 遁甲演義 does not**, and it is recorded
rather than used: 「月家奇門：用奇門遁甲預測一月內發生的事情，此種預測術中只用
陽遁，不用陰遁」. 卷一 gives the 月家's 三元分局, its 直符 and its
「隨月支飛泊」 and says nothing about the polarity being fixed. A modern
divulgation asserting alone what a transmitted text is silent on is a lead and
not a witness — but the absence of the sentence here would read as ignorance of
it, which is the reason the 八門 section keeps what it cut.

**The search that found this also found the trap the method exists for.** 飛宮
scores thirty-one times in the extract and twenty-eight of them are 天乙飛宮格,
a pattern of the 四十格 and not an arrangement of the board. An extract locates
and the plate decides which of two things a word was.

#### 年家 and 月家 on the plate: the heaven plate is turned

**Both holders turn the year and the month boards, so neither needs
`plate: fei`.** What this register called the flight of the 年家 and the 月家
rested on 「俱逆飛六儀」 and 「隨月支飛泊」, read in the Wikisource copy of
《遁甲演義》. Read on the 四庫 plate at 400 dpi (`texts/qimen/dunjia-yanyi-skqs.pdf`;
the 年家 is the lower block of PDF p. 3, 810-923, and the 月家 the upper block
of p. 4, 810-924), the two passages give the heaven plate's motion in a word
the transcription had not been asked for:

> 上元一宮起甲子　中元四宮起甲子　下元七宮起甲子　俱逆飛六儀順布三奇　隨三元內
> 各年支干審在某甲旬內　則以其甲頭為直符　符上之門為直使　將甲頭直符之星逐年干
> **轉**　直使隨年支逆飛

> 凡推月奇門先審其年在何一元內　依前布門飛奇　次就其年遁月建係某甲頭直符逐地下
> 月干**轉**　符上之門為直使　隨月支飛泊

The 直符's star is turned to the year's stem, and to the month's stem on the
earth plate. The plate is unpunctuated, and the Wikisource copy's
「逐地下月干，轉符上之門，為直使」 hangs 轉 on the gate instead; the year's
parallel 「逐年干轉」 and the 統宗's 加 below put it on the 直符. Either way the
word is 轉. **The three words that say 飛 are the 時家's own steps.** 「逆飛六儀
順布三奇」 lays the earth plate through the nine, as the 時家 lays its own. 「隨
年支逆飛」 and 「隨月支飛泊」 count the 直使 from the 旬首's palace through the
nine, one palace a branch, as the 時家 counts its 直使 by the hour; the year is
陰遁, so the count runs backward.

**The 統宗 says 加 for both, in the same sentence.** Its 附年奇門起例 (故宮
p. 19) was already quoted above: 「看其年干臨於地盤何宮，即以天盤直符加之。看其
年支臨於地盤何宮，即以天盤直使加之」, with the 乙丑 case putting 丑 on 離九,
which is the backward count from 坎一. Its 附月奇門起例, upper block of 故宮
p. 20, read on the file's native image (983 × 1530 px, PDF p. 24; no render
adds to it), closes on the same sentence and says so:

> 甲子至戊辰　己卯至癸未　甲午至戊戌　己酉至癸丑　為上[元]二十年用陰遁一局　己巳
> 至癸酉　甲申至戊子　己亥至癸卯　甲寅至戊午　為中元二十年用陰遁**四**局　甲戌至戊
> 寅　己丑至癸巳　甲辰至戊申　己未至癸亥　為下元二十年用陰遁七局　年以月建旬首所
> 值之門為值使　所值之星為直符　看月建之支臨於地盤何宮　即以天盤值使加之　看月建
> 之干臨於地盤何宮　即以天盤直符加之　與年奇門同

The 中元's numeral heads the fourth column and is 四 without doubt, which is
what a reading at 150 dpi had given. So the 統宗's month is 仲 一 · 孟 四 ·
季 七, against the 演義's 孟 一 · 仲 七 · 季 四. The 上元's 元 is broken on the
print and shows as two short strokes; the four five-year runs make twenty
years. 「年以月建」 is on the plate where 「皆以」, as in the year's sentence, is
what the sense wants.

**What does fly among the families is another object each time.** The 日家's
stars, 「順飛九宮」, which `rijia` lays. And 「又一本遁月奇法」, two leaves on
(故宮 p. 21), whose 「假如己亥年冬至節陽遁坎上起甲子順飛……即以丙寅入離宮順飛，
丁卯在坎……辛未在中」 flies the months' 干支 through the nine to find where the
three 奇 stand, 「則離坎坤奇到方為吉」. It is a variant copy's method, as 又一本
says, and it lays no stars and no gates. The 飛盤 refusal row below quoted that
enumeration as the month's; it is this one's.

**The 演義's month clause is on the plate as the transcription has it**:
「自嘉靖四十二年十一月甲子起休門在坎三箇月一移至萬歷四十一年十一月甲子起休門在
坎」. Its two dates fall in different 元, so they do not test the 三元 board. They
fit a gate moved three months to a palace, which is a second month layer beside
the board, as the 日家 has one of 休門 three days to a palace: § "The
gate of three months, which 徐昂 works out". The year's clause
does test the board: 1564 opens a 中元 on 陰遁四局, 甲子戊 stands at 巽四, and
杜門 is the 直使; in 1594 the 旬首 is 甲午辛, at 坎一, and the 直使 is 休門.
「十年一移」 is the 旬首 changing.

Read on the plate 2026-11-05.

**The year is built on this reading** as `system: nianjia`, 2026-11-05:
`computeYearChart` lays the hour board's steps on the year pillar, and
`yearYuan` carries the two orders of the three 元. Neither holder says where
the centre lodges on this board, so it reads the hour board's
`centreLodging`, and `bajie` and `siyu` are refused there for want of a term.
`test/nianjia.test.ts` lays the 統宗's 甲子 and 乙丑, the 演義's 1564 and 1594
and the 奇門古本's 1648 as written.

**The month is built on the same reading** as `system: yuejia`, 2026-11-08,
on the user's word of 2026-11-02 and with `monthYuan` shaped and defaulted on
the user's word the day it was built. `computeMonthChart` calls `layOnPillar`
with the month pillar, cut at the 節, on a 陰遁 局 taken from the five years
the month falls in: the 甲 or 己 year that opens them, by its branch.
`monthYuan` carries the two orders, named for the branches because 《奇門法竅》
labels 子午卯酉 「四孟」 where its own 卷七 calls them 四仲: `ziwu` is the
統宗's 子午卯酉 一 · 寅申巳亥 四 · 辰戌丑未 七, which the 法竅 enumerates, and
`yinshen` the 演義's 寅申巳亥 一 · 子午卯酉 七 · 辰戌丑未 四. The two lay a
different board in every month. **The 統宗 has a third rule, and it is
declared and refused.** Its leaf after 又法日奇門起例, series p. 20, lower
block, carries a heading printed 「又法日奇門起例」 a second time over a text that
is about the month: 「甲己加四仲月為上元，加四孟月為中元，加四季月為下元，亦冬至
用陽遁，夏至用陰遁」, continued on p. 21. It takes the 元 from the month pillar
and uses both 遁, and it names no 局, so `monthYuan: yuejian` is declared and
refused for want of one. Neither holder works a month board through. The
統宗's sentence closes 「與年奇門同」, so `test/yuejia.test.ts` lays its 甲子
and 乙丑 of the year on the months 甲子 and 乙丑 of 1988–89, in the five 甲子
opened, and holds the sixty years to both enumerations. The 遁甲集成 第三冊's
月家 tables carry a third order of the three 局: § "The year and month tables
of 遁甲集成 第三冊, set against the engine".

#### The year and month tables of 遁甲集成 第三冊, set against the engine

Series pp. 1160–1203, PDF 73–94, transcribed on the plate at 200 dpi before the
engine was asked, and compared 2026-12-24. Each 元 has a table of places
(定位: the 直符's palace and the 直使's, sixty pillars to a 局), a drawn wheel,
and an entry a year or a month: the palaces of 九天 and 九地, and each of 開, 休
and 生 that meets one of the three 奇, with the palace.

**The board is the engine's.** The year's three tables of places give 180
cells and 179 are `layOnPillar`'s; the other is 癸卯 in 一局, printed 五四 in a
row that runs 一 九 八 · 六 五 and wants 七, which the month's copy of the table
prints. The gates over the 奇 agree whole, none missing and none added, in 331
of the 348 entries that could be read, under `centreLodging: kun` and
`centreStem: host`. The other seventeen are entries that leave a pair out or
print another palace, and no reading of the board collects them.

**The tables hold `centreStem: host`.** 四局 has 乙 in the centre, and the
entries print 乙奇 at a gate wherever 坤's stem has gone: 「休乙乾生丁坎」 for
乙丑. Left in the fifth palace, as the default leaves it, it meets no gate, and
302 entries agree instead of 331. It is a holder of its own beside the 演義 and
the 大全, on 四局's years and months. They also say where the centre lodges on a
board of the year or of the month, which neither the 演義 nor the 統宗 does: in
坤, in both, with 死門 for its gate. Lodged in 艮 fewer than two thirds agree.

**The month's three 局 are a third order.** It is stated in prose before each 元
and laid in the entries under it:

> 甲己臨子午卯酉四仲年　書云甲己臨仲上元　天是為上元　以陰遁一局　(p. 1182)
> 甲己臨寅申巳亥四孟年　書云甲臨孟作中元　是為中元　以陰遁七局　(p. 1190)
> 甲己臨辰戌丑未四季　書云臨季下元為定局　是為下元　以陰遁四局　(p. 1198)

| | 子午卯酉 | 寅申巳亥 | 辰戌丑未 |
|---|---|---|---|
| 統宗, 法竅 (`ziwu`) | 一 | 四 | 七 |
| 演義 (`yinshen`) | 七 | 一 | 四 |
| 集成 第三冊 | 一 | 七 | 四 |

It opens on the 統宗's branches and runs in the 演義's 一七四, 「陰遁亦以一七四為
法」 in the table's own heading. The entries hold it: they lay on that 局 and on
no other. One work, attributed to nobody, and checking itself.

**And its 元 turns at the 甲子 month, not with the year.** A 戊 or 癸 year closes
five, and its last two months are 甲子 and 乙丑. Under all three 元 those two are
laid on the *next* 局, six entries of six by 九天, 九地 and the gates. Two
colophons say it: 「康熙二十七年戊辰十一月甲子交二十八年己巳中元符頭」, p. 1187,
and 「癸酉年十一月甲子交甲戌年下元符頭」, p. 1195. So sixty months run from 甲子 to
癸亥 whole. `monthYuanOf` takes the 元 from the year pillar, cut at 立春, and
lays those two months on the 局 that is closing: two months in sixty, under
any value. The 統宗 enumerates years and does not say where the first month
of a five stands; the 演義's dated clause opens on a 十一月 甲子.

**Both are laid since 2026-12-24, on the user's word.** The order is
`monthYuan: yiqisi` and the turn is an axis of its own, `monthTurn: jiazi`,
since an order of 局 and the month it begins on are two facts and either
could be held without the other. The default stays `nianzhu`, the year
pillar's, for which no text is named. The holder is 月家奇門定局, the heading of
p. 1182. `test/yuejia.test.ts` holds the sixty years to the three sentences and
the turn to the colophon of p. 1187.

**九天 and 九地 are counted from two places in one work.** The month's entries
and 上元's years count them from the palace the 直符 lands in, as the engine
does. 下元's years count them from the 直使's (55 of 60), and 中元's from the
直使's in the decades of 甲子 and 甲辰 and from the 直符's in the four others. No
sentence states either. A compiler reading the wrong digit of his own pair in
the table of places would print exactly this, and it is recorded and not taken
for a school.

**The day tables after them, pp. 1205–1217, are a third statement of the day
board with a plate of stems**: 陽遁 一 · 七 · 四 and 陰遁 九 · 三 · 六, four terms
and sixty days to each, entered at a 符頭 「前後」 the first of the four, which
is the 奇門古本's reading and not the 統宗's leap. Four days are worked. 壬申
under 陽四局 and 丁卯 under 陰三局 lay as printed, the second by
`centreStem: host`; 丁酉 under 陽七局 and 陰六局, 「甲午第四日」, lay on 丁卯, the
fourth day from 甲子, so the head is misnamed in both. **All four heads named
are the first of an 上元**: 甲午 for 雨水 and for 霜降, 己酉 for 穀雨 and 甲子 for
處暑, each 「前後」 its term, where the 古本's words, 「自甲己之日起」, would admit
any 甲 or 己 day. Four of four among the twelve such days is evidence and not a
statement, and no line says which head is taken when one stands before the term
and one after. **Pp. 1206–1207 and
1212–1213 are not in the file**: PDF 97 and 100 print the sheets before them a
second time, so 陽一局 and 陰九局 were not seen. The wheel of p. 1205 states
both.

No gate of three months stands anywhere in these leaves. The transcription and
the comparisons are `texts/qimen/jicheng3-nianyue/`.

#### The gate of three months, which 徐昂 works out

The 演義's month clause gives 休門 at 坎 in the 十一月 甲子 of 1563 and of 1613,
and 「三箇月一移」 between them. It names neither the order of the palaces nor
whether the centre is one. **The two dates settle the second by themselves**:
fifty years are 600 months and 200 moves, which close on eight palaces and
leave two over on nine.

**The order is in 《遁甲釋要》**, 卷一 p. 11, in 徐昂's 按 under the same clause,
read on the plate at 300 dpi 2026-12-24:

> 三箇月一移者。十一月甲子。十二月乙丑。正月丙寅。此三箇月皆值一宮坎位甲子休門。
> 二月丁卯。三月戊辰。四月己巳。此三箇月即移在二宮坤位。逐次依八卦順序推排。
> 周而復始。二宮坤位所寄之五宮不計

So the months are counted in threes from a 甲子 month, by their pillars and not
by the seasons, and 休門 goes 坎 · 坤 · 震 · 巽 · 乾 · 兌 · 艮 · 離. It is the
日家's round with a month for a day, and he says so on the same page:
「月家三月一推。日家即三日一推」. His 卷四, which he cites for the month, was
looked through on tiles and holds the eighteen hour boards and general tables,
and none of a month.

**This is one text and its commentator, and not two witnesses.** The 演義 states
the layer, 徐昂 reads it, and the arithmetic agrees with him on the eight
palaces. The order rests on him and on the 日家's parallel. The 統宗's run of
month methods, read in its transcription, has no such layer.

**Three things are not stated:**

- **Whether the round restarts at each 甲子 month.** Sixty months are twenty
  moves, which do not close on eight. Restarted, 休門 is at 坎 in every 甲子
  month; running on, only in every second one, and the 十一月 of 1568 has it at
  乾. The two dates are ten 甲子 cycles apart and fit both. The 日家's text does
  restart, 「甲子乙丑丙寅又復自坎宮起」; 徐昂's gloss on the month's 甲子, 「非六十年
  之周甲……乃三箇月一移八卦周轉所值之甲子」, reads more easily of a round running
  on, and does not say it.
- **How the seven other gates follow**, which the 日家 gives as 「一順輪去」 and
  the month's clause does not mention.
- **What the layer is for beside the board**, whose own 直使 puts 休門 elsewhere:
  the clause follows 「看方向，得奇門到，大利」 and does not say which of the two
  is looked at.

Nothing is computed from it. `docs/open-recorded.md` carries it.

#### The same text in four places, and what that does to the count

The 起例 run above — 附年奇門起例, 附月奇門起例, 附日奇門起例, 又法日奇門起例,
又法月奇門起例, 又一本遁年奇法, 又一本遁月奇法 and the two 遁日奇法 — stands
on this shelf **four times**, and the four are one text:

| | what carries it |
|---|---|
| 《奇門遁甲統宗大全》卷二, 故宮珍本叢刊 第426冊 | series pp. 18–21, read on the plate at 600 dpi. Its own 目錄 leaf, series p. 10, lists the run by heading. This is the volume's **first** work; `docs/provenance.tsv` records its third, 《奇門遁甲金鏡寶鑑》 from series p. 259, which is what the file had been opened for |
| 《御定奇門寶鑑》卷二, 故宮珍本叢刊 第431冊 | series pp. 43–44, read on the plate. The 排印本 held beside it lists the same headings in its 目錄, in the same order |
| 《遁甲集成》第四冊's 《奇門寶鑑》卷之二 | series pp. 1872–1873: 又法日奇門起例 and 又一本遁年奇法, with the same 「凡甲子符頭超過三十日有奇，即宜置閏」. Located by contact sheet and read on the plate 2026-09-08 |
| 《奇門遁甲統宗》, two transcriptions | ctext's 卷二 in traditional characters and a simplified copy, collated against the plate for this run |

**So the third witness was never a third.** This file counted 《御定奇門寶鑑》
as a work independent of 遁甲演義 *and* of 遁甲集成 第三冊, and on the 三元 it is
one of those two things and not the other: it is independent of 遁甲演義, and it
is the 統宗's text. `docs/scans.md` already carries the rule this is an instance
of — 《遁甲集成》第四冊 is 御定's frame with 統宗卷一 as its filling — and what is
here is the same splice one juan further on, arriving from the other side. **The
count on the 三元 is unchanged and its members are not**: two works, 遁甲演義 and
統宗, against 遁甲集成 第三冊's tables. A fifth print of the 統宗's juan would
move nothing.

**And the 按 belongs to whoever compiled that juan, not to the imperial
office.** 「諸說紛紜，全無定見……姑錄之以俟選擇之用，非奇門所急也」 is on the
統宗's plate as well, so the sentence this file leans on — the fullest witness
disowning the layer it prints — holds with its attribution loosened. That is
weaker as provenance and identical as argument.

**One divergence was found in the collation and it is an order, not a reading.**
The 統宗 plate takes the 支 before the 干 — 「看其年支臨於地盤何宮，即以天盤直使
加之」 — where the 寶鑑 quotation above leads with the 干 and the 直符. Both
assign the same two things to the same two palaces. Recorded because a collation
that reports no difference at all has usually not been made.

#### 《遁甲釋要》, which is the recension checking itself

《遁甲釋要》, 南通徐昂著, 1939, 卷一 pp. 9–11 — the **first work in 《遁甲集成》
第一冊**, whose entry here had named only the 符應經 at that volume's far end.
Read on the plate at 500 dpi, 2026-09-08. Its base text is 遁甲演義's, so on the
三元 it is a copy; what a copy can do it does, which is the third thing
`docs/sources.md` § "What a second copy of one text buys" allows.

**The 年家 is 一 · 四 · 七 and 徐昂 says so twice.** The base text prints
「上元一宮起甲子。中元四宮起甲子。下元七宮起甲子。俱逆飛六儀。順布三奇」, and
his 夾注 names them as 局 rather than as bare palaces — 「即陰遁一局四局七局也」,
pinned to 處暑, whose three yuan are those numbers. Then he checks the phase
against the calendar and prints the result: 「昂按嘉靖甲子年。起巽宮杜門。十年逢
甲戌。起震宮傷門。又十年逢甲申。起坤宮死門。再十年逢甲午。移至坎宮休門……上中
下三元各六十年。**分值一四七諸局**。亦皆以陰遁加之」. A dated chain, an
arithmetic check on it, and the sequence written out as a phrase.

**The 月家 is 一 · 七 · 四 and he calls those 陽遁 局.** 「三元分局。甲己遇四孟
為上元。在一宮起甲子。甲己遇四仲為中元。在七宮起甲子。甲己遇四季為下元。在四宮
起甲子」, and the 夾注 「即陽遁一局七局四局也。陽遁順布六儀。逆布三奇」, pinned
to 冬至. **That was written up here as the second witness the polarity did not
have, and the base text has since been read.** The claim was that 《圖解奇門
遁甲大全》's 「月家奇門……只用陽遁，不用陰遁」 stood alone until a 1939 commentator
reading the same transmitted text named the month's three palaces as 陽遁 局
while naming the year's as 陰遁. **The 夾注 is his own and the text under it says
otherwise**; see the collation two paragraphs down. A commentator's parenthesis
is not a witness independent of the text he is commenting, and here it is not
even concordant with it.

**And he emends the verse the month family is laid by — and the emendation does
not hold.** 「昂按順逆二字誤倒」: where the base text prints 逆布六儀。順布三奇 it
must, he says, be read the other way round, which is the reading he himself uses
two clauses later and again at p. 14 on the 時家 (「乃陽遁儀順而奇逆」). **This
file used to pass that on with a warning attached** — that an implementation
taking the base text at its word would distribute the three 奇 backwards with
nothing to signal it. The base text has since been read and the warning pointed
the wrong way.

**The collation, on the 四庫 facsimile.** 《遁甲演義》卷一 月家奇門, Zhejiang
University's 欽定四庫全書 copy, the half-leaf that carries the passage:

> 三元分局。甲己遇四孟為上元。在一宮起甲子。甲己遇四仲為中元。在七宮起甲子。
> 甲己遇四季為下元。在四宮起甲子。**俱逆布六儀。順布三奇**。每一元管五年。

Read on the plate 2026-09-09. **Three witnesses print the same thing** — this
facsimile, the 遁甲釋要's own base text, and the 維基文庫 transcription — so
there is no textual ground for the emendation at all. It is conjecture, and the
premise it rests on is one the text does not supply: 徐昂 writes 「即陽遁一局
七局四局也」, reading the month's 1-7-4 as 陽遁 局 because 一七四 is 冬至's triad
in the 時家. **But the 月家 on that leaf never names the 陽遁, and the 年家 on the
leaf before it names the 陰遁 four times while using the identical formula** —
「上元一宮起甲子……俱逆飛六儀。順布三奇」, then 「上元六十年以陰遁一局加之」.
Inside this work that formula is the 陰遁's, and the month family uses it
unchanged.

**And two witnesses outside it say the month is 陰遁.** 《奇門遁甲統宗》卷二
附月奇門起例 prescribes 「用陰遁一局」, and 張志春's 《神奇之門》下篇 writes
「月家奇門預測法使用的是陰遁，要逆布六儀，順布三奇」. So the printed reading
stands, 徐昂's parenthesis is a lone dissent rather than the second witness the
paragraph above once took it for, and **the warning is reversed**: an
implementation following 徐昂 would distribute the two series backwards. Nothing
in this engine does either, `system: yuejia` being refused; what moves is the
register, in the direction opposite to the one it had recorded.

**The 日家 is the same rule 遁甲演義 gives, with three characters corrected.**
「分陰陽二遁。按節推排。三日一局。順行六甲。周而復始」, the eight-palace mnemonic,
「其法自坎宮起甲子。每三日一換。順飛八方。不入中五……如甲子乙丑丙寅在坎。丁卯戊
辰己巳在坤之類」, and 「昂按丁癸當作癸丁。庚丙當作丙庚。丙壬當作壬丙」. The three
emendations are forced by the count: eight palaces at three days apiece put a
palace's turn twenty-four days later, and in exactly three of the eight the base
text prints the pair in the wrong order.

#### The 日家's anchor, where the two branches part

《奇門探索錄》卷三 p. 23, 附：日家奇門歌訣 — the same 訣, printed at 桂林 in 1918
by 關六生, twenty-one years before 徐昂 worked at 南通 on another base text. Read
on the plate 2026-09-08 off the 華齡出版社 2012 print this file already cites for
the 寄宮.

**In all three places 徐昂 emended, this branch already prints the emended
reading** — 巽到**癸丁**辛酉, **丙庚**鼠行乾上, **壬丙**騎馬艮山頭 — so what was
a conjecture from the arithmetic is an attested reading from an independent line.
In the other five hemistichs the two coincide already.

**And on the one thing the arithmetic cannot settle they disagree.** Twenty
three-day groups do not close on eight palaces: the first four palaces take three
groups each and the last four take two. 遁甲釋要 restarts the series from 坎 at
癸亥 and does not touch 乾兌艮離 again. 探索錄 anchors the *direction* on the
solstices instead, in a 夾注 that says so and says the field is missing it:
「又照冬夏二至分順逆以用之，方無差錯，此秘訣也。諸書缺，今特錄出備用」. Two
different anchors, and for one date they can name different palaces. Neither
works the 夏至 case.

**This is a divergence inside a refused value**, which is worth writing down for
one reason: it is not the 三元 disagreement in another place. `system: rijia`
would have to choose here as well, and the choice has a witness on each side —
**two on one side since the 金函玉鏡's 下冊 and 《日家奇門》 arrived**, the first
putting it in verse, 「冬至艮宮夏坤地，命起甲子順逆行」, and the second setting its
own 陽 and 陰 by the two solstices in as many words. See the two sections below.
Two against one is not a decision on this shelf's standard, and it is where the
count now stands.

#### 《奇門遁甲秘笈大全》's 日家, and the work it was thought not to be

The 故宮珍本叢刊 第427冊 copy's own 目錄, series p. 16, lists a run of its own:
日家奇門歌訣 · 八門三奇出行定局 · 日家九星訣 · 天八門遁日出行訣 · 每日出行擇訣 ·
日家九星 · 九星斷訣. Read on the plate 2026-09-08; the body pages are located to
about ten sheets and **are not read**, so what follows is the extract's and is
marked as such.

The extract gives the same 訣 the two branches above transmit — 「其法一卦管三日
……局去中五不用」 — with a nine-by-eight table of the gates under it, which is the
mnemonic tabulated and therefore a check on itself. That is a third line for the
日家's gates.

**And beside them it lays nine stars that are not 天蓬 through 天英**:
「日家九星歌訣：甲子艮宮加太乙，攝提軒轅招搖遊，天符青龍咸池繼，太陰天乙順行流」,
with 甲子 at 艮 and one palace a day. 統宗卷二's day family puts 天蓬 at 艮八 for
甲子日 and 天芮 at 離九, 「順飛九宮」, and 乙丑日 at 離九. **Same start, same
motion, different names.**

**That bears on a row in the refusals table.** 《諸葛武侯行兵遁甲金函玉鏡》 is
filed there as «another art under the 奇門遁甲 name», on the ground that it lays
太乙, 攝提, 軒轅, 招搖 and 咸池 from the day where dunjia's nine are turned with
the 值符. The observation is right and the inference is one step too long: those
five are the head of the list a 秘笈大全 prints inside its own 日家, and the
`system` parameter is precisely the name for a board laid at another grain. So
the work is a candidate witness for `system: rijia` rather than a foreign art,
and the row says so. What it is *not* is a witness for the hour board, which is
what the row was written to prevent somebody assuming.

#### The 金函玉鏡 in print, and the volume that has the 日家 in it

《金函玉鏡奇門遁甲秘笈全書》, 中州古籍出版社 1996, reset from the 1914 lithograph
— the same work as the 六卷 manuscript in 故宮 第427冊, in a fuller recension of
二十八卷. **Its 目錄 carries the 秘笈大全's 日家 run, heading for heading and in
the same order**: 日家奇門歌訣 p. 369 · 八門三奇出行定局 370 · 日家九星歌訣 372 ·
天八門逐日出行訣 372 · 每日出行八門捷訣 374, and 日家奇門九星 at 卷二十 p. 413.
Read on the 目錄 leaves 2026-09-09.

**That is a collation and not a second witness**, and it buys what a collation
buys: the 秘笈大全's 日家九星歌訣 is not an idiosyncratic leaf or a misreading,
since a second recension of the same work prints the same run in the same
sequence. No rung moves and the candidacy above is where it was, better founded.

**The 下冊 has since arrived**, 2026-09-09, and the chapters that contents leaf
names are read rather than located: see the section below and, for the
超神接氣置閏訣 of p. 425, the 置閏 entry above. The conversion for that volume is
pdf = printed − 335.

#### The 金函玉鏡's own 日家, read on the plate

The 下冊 arrived 2026-09-09 and the run the 目錄 named is in it. Three pages were
read; the rest of the run was not.

**卷十八 p. 369 日家奇門歌訣 — the gates, and a fourth branch of the 起訣.**

> 甲戊壬子起坎，丁辛乙卯坤休，庚甲戊午震中求，巽到癸丁辛本，庚丙鼠行乾上，
> 己癸兔走西疇，壬丙騎馬艮山頭，乙己雞飛離九。
>
> 其法：一卦管三日，如甲子乙丑丙寅三日于坎宮起休門，丁卯戊辰己巳三日于坤宮起
> 休門，**依九宮次序，三日一換局，去中五不用**，休門既定，然後從八卦定方位也。

Two things follow. **依九宮次序…去中五不用 is the motion said in the plainest
words the shelf has**: Luoshu order over eight of the nine palaces, which is
遁甲演義's 順飛八方，不入中五 and is what `plate: fei` claims for this family —
a flight over eight seats and not a ring turned. And the worked start, 坎 for
甲子乙丑丙寅 and 坤 for 丁卯戊辰己巳, is 遁甲演義's own and 《日家奇門》's.

**On 徐昂's three emendations this branch splits, where 《奇門探索錄》 did not.**
It reads 癸丁 and 壬丙 with him — 巽到**癸丁**辛本, **壬丙**騎馬艮山頭 — and
**庚丙**鼠行乾上 against him, where he would have 丙庚 and 探索錄 prints 丙庚.
So the count on that hemistich is two branches each way, and the note above,
which has 探索錄 printing the emended reading in all three places, holds of that
branch and not of the tradition.

**卷十八 p. 372 日家九星歌訣 — the 訣 the 秘笈大全 was cited for, now on a plate.**

> 甲子艮宮加太乙，攝提軒轅招搖遊，天符青龍咸池繼，太陰天乙順行流。太陰青龍
> 太陽天乙吉，天符軒轅中平，攝提招搖咸池凶。
>
> 如甲子日，以太乙加艮宮順行；甲戌加離；甲申加坎；甲午加坤；甲辰加震；甲寅日
> 以太乙加巽宮。

The first line is what this file quoted from the 秘笈大全's 目錄 and marked as an
extract's; it is now read. **The six decade anchors under it check the motion**:
艮八, 離九, 坎一, 坤二, 震三, 巽四 at ten-day intervals is one palace a day
through nine, since ten palaces forward from any seat is one palace forward. One
text redundant about the thing in question, which is rung 4's own description.

**It also grades the nine, and three witnesses now do, and they agree about
seven.** Here 天符 and 軒轅 are 中平 with 攝提, 招搖, 咸池 凶. 《日家奇門》 makes
軒轅 and 招搖 the middling pair and 攝提, 咸池, 天符 the baleful one. And
《奇門探索錄》卷三 p. 34 carries a fortune verse for the same nine — 「太乙持衡必
稱情，青龍財喜滿門庭。太陰得遇謀為利，天乙提攜是貴人。天符咸池招口舌，招搖攝提
不堪親。軒轅居止能持重，凶吉星辰仔細尋」 — read on the plate, which leaves 軒轅
alone in the middle and puts 天符 with the baleful.

| | 太乙 青龍 太陰 天乙 | 軒轅 | 天符 | 招搖 | 攝提 咸池 |
|---|---|---|---|---|---|
| 金函玉鏡 p. 372 | 吉 | 中平 | 中平 | 凶 | 凶 |
| 奇門探索錄 p. 34 | 吉 | 中 | 凶 | 凶 | 凶 |
| 日家奇門 (1998) | 吉 | 平 | 凶 | 平 | 凶 |

**Seven of the nine are agreed by all three and two float**: the four 吉 are the
same four, 軒轅 is middling in all three, 攝提 and 咸池 are baleful in all three,
and 天符 and 招搖 are placed differently by each. That the 1998 table names the
金函玉鏡 as its source and parts from it on both floaters is the sort of thing to
know before treating it as that work's tabulation. None of it is computed here.

**And this is the 探索錄 carrying the 日家's stars**, which the section above has
it carrying only the gates' 起訣. It is a third line for the nine names and a
third for their fortunes.

**卷二十 p. 413 日家奇門九星 — the anchor, in verse.**

> 更有太乙九星位，**冬至艮宮夏坤地**，命起甲子順逆行，本日䓁宮太乙位。

冬至 from 艮 going forward, 夏至 from 坤 going backward. **That is 《日家奇門》's
recovered rule stated by the work it says it comes from**, and it is a third
witness on the anchor divergence above, standing with 《奇門探索錄》's solstices
against 遁甲釋要's restart at 癸亥. Two branches to one, which on this shelf's
standard decides nothing and is where the count now sits.

#### The 日家 is two boards and not one

The rule above — three days to a palace, eight palaces, 「不入中五」 — is the
gates. **Beside it runs a second layer with a motion of its own**, and the shelf
now holds it whole rather than as the two lines of 訣 quoted above.

《日家奇門》, a seventeen-page compilation of 鮮紅草 ordered by 陳劍, 20 October
1998, born-digital and declaring itself drawn from the 金函奇門遁甲: **the sixty
day 干支 in each of the two 遁, 120 blocks**, each carrying the eight gates and
the nine stars over 中 · 北 · 東北 · 東 · 東南 · 南 · 西南 · 西 · 西北, with the
twelve hours marked 黃道 or 黑道 and flagged for 貴人, 截路空亡 and 五不遇時, the
喜神方, and a closing 「大吉時為…」.

- The nine stars are 太乙, 攝提, 軒轅, 招搖, 天符, 青龍, 咸池, 太陰, 天乙 — the
  日家 nine and not the hour board's — laid in Luoshu order from 太乙, which is
  the 秘笈大全's 「甲子艮宮加太乙，攝提軒轅招搖遊，天符青龍咸池繼，太陰天乙順行
  流」 tabulated for every day.
- **太乙 moves one palace a day**, 艮八 on 甲子 in the 陽 and 坤二 in the 陰, then
  forward in the one and backward in the other.
- **The stars enter the centre and the gates do not**, which is what 張志春
  states — 「日家奇門排九星是入中宮的」 — and what the table shows on all 120.
- The two 遁 are mirrored: the 陽 and 陰 palaces of one day sum to ten.
- **Its 說明 weighs the gate over the star**: 「八門吉凶意義與作用大於九星」, printed
  in simplified characters, with 開 休 生 good, 杜 景 middling and 死 驚 傷 bad. The
  register holds that rule from this book alone. The prompt of the day board quotes it with the book's name
  (`prompt.day.gateOverStar`). The scale built on it, 「大吉門與大吉星組合的方位，
  為大吉方位」 and the grades below, is recorded and handed to nobody.
- **It chooses the day by the direction**, its point six: whoever has to go
  somewhere and is not pressed picks a day on which that direction stands well,
  and then an hour of it. The first half is what a scan of boards of the day
  answers (`scanDays`), for a gate or star the caller names. The second is left
  to the reader: `docs/refusals.md` § "A direction chosen on a board of the day,
  an hour joined to it, and its 年命".

**So a 日家 board is two motions and not one**, and a 訣 that says 「不入中五」 is
saying it about half the board. The register had the nine stars as an extract's
lead beside the gates; what is new is that they run *together*, at different
periods, on the same day.

**And it is a bench.** The three checks that can be run on it hold at 106 blocks
of 107 for the gates, 93 of 94 for 太乙 and 42 pairs of 43 for the mirror, the
remainder being blocks a column extraction does not reassemble. **The two
failures are misprints and are located**: p. 7 labels two consecutive blocks
陽戊寅, the second being the 陰 by its gates and its reversed star series, and
the 陰庚辰 block on the same page is wrong in four cells of nine — 太乙 in 震三
where it belongs in 巽四, with 攝提, 招搖 and 青龍 displaced behind it. That block
is to be recomputed and not read.

**What that does to the section below.** «The sources give the point of entry and
the step, not the tables» was true of the day family and is not any more: 120
charts with their bad blocks named is a suite to check an implementation against.
It moves no value — a bench is not a lineage, the 三元 disagreement stands and so
does the anchor — and it removes the reason a future implementer would have had
to derive the tables before being able to test them. 年家 and 月家 are unchanged:
for those the sources still give the entry and the step alone.

**The table was put to the rule on 2026-10-07, and the rule is now in the
engine.** `packages/core/src/dunjia/rijia.ts` lays the two motions from the
day's place in the sixty and the half of the year, and `test/rijia.test.ts`
holds them to every block whose text layer comes back whole — a label found
once, eight different gates, eight different stars, which is ninety-three of
the hundred and twenty, kept or dropped on that ground alone. The gates agree
in ninety and the stars in ninety. **The six that part are slips, and each is
named in the test**: 傷 and 杜 exchanged in the yin blocks of 戊辰, 壬辰 and
丙辰, which are one palace's turn copied forward twice, and two or four stars
out of series in 陰庚辰, 陽癸巳 and 陽庚申, between neighbours that keep it.

**On 2026-12-29 the gates of all hundred and twenty blocks were put to the rule**,
those the text layer had broken included. A hundred and nine agree. Three are the
exchange of 傷 and 杜 just named. Eight are misprints: 陰丁亥, 陽庚寅, 陰辛卯,
陽辛丑 and 陰丁巳 print one gate twice, and 陰戊戌, 陰己亥 and 陽癸亥 print 天 for 開.

#### The 定局, read on the plate, and the table parting from its own source

《金函玉鏡》下冊 卷十八 pp. 370–374, read 2026-10-07 for one question: how the
seven other gates follow 休門. **八門三奇出行定局, p. 370, answers it in full,
and it is not what the table lays.** Eight rows, one to each palace 休門 can
stand in, naming the days the row serves and where every gate is:

> 甲子乙丑丙寅…：休坎，死坤，傷震，杜巽，開乾，驚兌，生艮，景離。
>
> 丁卯戊辰己巳…：休坤，死震，傷巽，杜乾，開兌，驚艮，生離，景坎。

and so through 震, 巽, 乾, 兌, 艮 and 離. The eight gates keep the order of
their own palaces' numbers — 休 · 死 · 傷 · 杜 · 開 · 驚 · 生 · 景 — and are
counted on together through the eight, the centre left out, which is what the
訣 on p. 369 says in a clause: 「依九宮次序，三日一換局，去中五不用」. **That
is a flight over eight seats**, 遁甲演義's 「飛八方，不入中五」 enumerated. The
days it serves restart at every 甲子: four rows carry nine days and four carry
six. The 白話 on p. 371 says each row again, palace by palace, and agrees.

**Where every gate stands is printed clean in all eight rows; the lists of
days in front of them are not.** Five slips, each a day that the count and
the neighbouring rows restore: 癸巳 for 癸丑 in the first row, 辛巳 for 辛卯 in
the second, the two days 庚子辛丑 run together in the fifth, 乙卯 for 己卯 in
the sixth, and 乙酉 misprinted in the eighth. The list of 休門's palaces above
the 定局 on the same page has the sixth right — 「己卯、癸卯日，休門在兌七宮」.
The rows are quoted here for their gates, which is what was asked of them, and
only as far as their first three days.

**So two works lay the gates of a day and part, and they are two values.**

| | 休門 | the seven behind it | the yin half |
|---|---|---|---|
| `dayGates: fei`, the 金函玉鏡's 定局 | three days to a palace through the eight | flown with it, in the order of the palaces' numbers | not named: the 定局 serves sixty days and no half |
| `dayGates: zhuan`, 《日家奇門》 | the same | turned round the eight behind it, with the sun on the day of a yang stem and against it on a yin one | 休門 begun at 離 and run back |
| `dayGates: shun`, 《寶鏡圖》 | the same | turned round the eight behind it with the sun on every day | none printed: the work lays the yang count all year, `dayDun: yang` |

The table says it is drawn from the 金函奇門遁甲 and lays the gates another
way on every day but those with 休門 on 坎 or 離 and a yang stem. It states no
rule for what it does; the rule here is read off a hundred and nine blocks of it. Neither
is a corruption of the other that anybody can show, and a line's own table is
that line's witness: each is a value, and the default is the one with a rule
and an enumeration behind it.

**A third work arrived on 2026-10-22 and is the table's third row**: 寶鏡圖,
《御定奇門大全》卷六十一–六十四, sixty day boards with the gates turned with
the sun on every day and no yin half. It is `dayGates: shun` and `dayDun:
yang`. § "《御定奇門大全》卷六十–六十四".

**What `dayGates: fei` does after 夏至 is the 定局's and is a limit of it.**
The 定局 names no half of the year, so the engine counts the gates the same way
all year under it and runs only the stars back. The same work's next piece
does divide the year, and differently from everybody:

**大八門逐日出行訣, pp. 372–373, is `dayRest: siqi`.** Six verses, one to
each four terms, each naming the palace 休門 stands in on eight groups of days.
Read whole on 2026-12-24 in two copies: here, in the typeset edition, and as
八門總訣逐日出行用 in the 《遁甲集成》 第三冊, series pp. 1218–1221 (PDF 102–103),
a hand copy headed 「三日換一門，五日換一奇，以休門為主，其開生在其中」. The eight
groups are the three-day runs of the sixty, 甲子, 丁卯, 庚午 and on, taken up
again at 戊子 and 壬子.

| from | 甲子 | 丁卯 | 庚午 | 癸酉 | 丙子 | 己卯 | 壬午 | 乙酉 |
|---|---|---|---|---|---|---|---|---|
| 冬至 | 坎 | 坤 | 震 | 巽 | 乾 | 兌 | 艮 | 離 |
| 雨水 | 兌 | 艮 | 離 | 坎 | 坤 | 震 | 巽 | 乾 |
| 穀雨 | 巽 | 乾 | 兌 | 艮 | 離 | 坎 | 坤 | 震 |
| 夏至 | 離 | 坎 | 坤 | 震 | 巽 | 乾 | 兌 | 艮 |
| 處暑 | 震 | 巽 | 乾 | 兌 | 艮 | 離 | 坎 | 坤 |
| 霜降 | 乾 | 兌 | 艮 | 離 | 坎 | 坤 | 震 | 巽 |

**All six run forward through the eight palaces, in both halves of the
year**, and only the palace they start from moves: 1, 7, 4 from 冬至 and 9, 3,
6 from 夏至, the last three marked 陰遁 in the hand copy and still counted
forward. The copies part on one palace: the hand copy ends 穀雨 on 兌, which
its verse has already used, and the typeset one on 震, which the series asks.
Both work the same two cases, 休門 at 坎 after 冬至 and at 離 after 夏至.

So the first row is the 定局's, and the other five are a rule of their own:
neither `dayDun` as declared, which turns or keeps the direction and starts
from two palaces at most, nor anything the table does. The verses place 休門
and say nothing of how the seven behind it stand. Two copies settle the text
and make one witness. It is laid since 2026-12-24, on the user's word, as a
parameter of the gates alone, `dayRest`, since no verse speaks of the stars.
`test/rijia.test.ts` holds it to the table above, on all sixty days of every
term.

**每日出行八門捷訣, p. 374**, is a fourth piece — 「甲乾丙辰戊子風，庚震壬坎起
休門…此是居處真休門，每宮三日順排輪」 — keyed to stems rather than to the
sixty, and was not read past its heading and gloss.

**日家九星, p. 374**, is the stars' anchors a third time: 「甲子為頭，起艮，甲戌
飛入離宮，猿猴來入水晶宮，甲午坤中不動」 — 艮, 離, 坎, 坤 for the first four
甲, as the 訣 on p. 372 has them.

**What the table shows of the count, which the 定局 confirms for the gates.**

- **Both counts are taken up again at every 甲子.** 休門 is on 巽 at 癸亥 and on
  坎 the day after, where a count carried over would put it on 乾; 太乙 likewise
  returns to 艮. The 定局's rows say the same of the gates, and the 訣's six
  anchors of the stars.
- **So the restart and the solstices are not two anchors on this table.** It
  restarts at 甲子, which is 遁甲釋要's reading, and takes the direction from the
  solstices, which is 探索錄's. The section above counts them as parting; what
  parts them is whether a count running when a solstice passes is finished or
  dropped, and the table, printing sixty days to a half, does not say. The
  engine drops it: the half is read off the term in force on the day.

**What is laid, since 2026-10-07.** `system: rijia` answers with a board of its
own — eight gates, nine stars, no plate of stems — from `computeDayChart`,
under `dayGates` and `dayDun`. `test/rijia.test.ts` asserts the eight rows of
the 定局 on all sixty days, the six anchors of 太乙, and the table's blocks.
What the table prints beside its gates and stars — the god each of the twelve
hours treads, 貴人, 截路空亡, 五不遇時 and the 喜神方 — is carried on the board
and is not the family's: it is the almanac's, stated in 《協紀辨方書》卷七, and
§ "The twelve hours of a day, which 卷七 states" is where it is argued. The
closing 「大吉時為…」 is a verdict and stays out on any reading. **No value
divides this board into sixty-day 局.** The 統宗's rule that makes such 局 lays
another board, and the 統宗's own rule for this board divides nothing: both in
§ "The 統宗's sixty-day 局, read on the plate" below.

**Its own 陽/陰 boundary is the solstices**, 「每年從冬至節開始，到翌年交夏至節
止，為陽」, which is 遁甲演義's rule and not the 統宗's sixty-days-to-a-局. That is
a third reading on the anchor above and it stands with 《奇門探索錄》.

#### The 統宗's sixty-day 局, read on the plate, which lays another board

《奇門遁甲統宗》卷二's 又法日奇門起例, the second of the juan's three day
methods, was read on 2026-11-02 in every copy the shelf holds:

| | where | the second 甲子 of 夏至 |
|---|---|---|
| 《奇門遁甲統宗大全》卷二, 故宮珍本叢刊 第426冊 | series p. 20, lower block, at 600 dpi and the number at 1200 | 陰遁**二**局 |
| 《奇門遁甲統宗》卷二, 《遁甲集成》第六冊 | p. 2836, sheet 17, at 300 dpi and the number at 600 | 陰遁**二**局 |
| 《御定奇門寶鑑》卷二, 故宮珍本叢刊 第431冊 | series pp. 43–44, at 600 dpi | 陰遁**三**局 |
| 《奇門寶鑑》卷之二, 《遁甲集成》第四冊 | p. 1872, sheet 126, at 200 dpi | a blank: the copyist left gaps in the column, and the number falls in one |

The two 統宗 prints read, word for word:

> 冬至甲子第一六十日用陽遁一局，第二甲子六十日用陽遁七局，第三甲子六十日用陽遁
> 四局。夏至第一甲子六十日用陰遁九局，第二甲子六十日用陰遁二局，第三甲子六十日用
> 陰遁六局。皆以其日旬首所值之星為直符，所值之門為直使，法亦同於年奇。其超接正閏，
> 則如時奇，凡甲子符頭超過三十日有奇，即宜置閏。

The 寶鑑 prints 「冬至第一甲子」 for 「冬至甲子第一」, and 三 for 二. The
《遁甲集成》第四冊 copy follows the 寶鑑's word order, which fits what
`texts/README.md` says of that volume: the 寶鑑's frame with 統宗 text in some
places.

**What the rule states.** Each half of the year is three 局 of sixty days, each
begun on a 甲子 day. After 冬至 they are 陽遁 一 · 七 · 四, which are 冬至's
上 · 中 · 下 元 on the hour board. After 夏至 they are 陰遁 九 · 二 or 三 · 六.
A 局 starts at its 甲子 符頭 and not at the solstice, early or late as the hour
board's 超接 allows. When the 符頭 is more than thirty-odd days early, a leap is
inserted 「如時奇」. Where the leap goes is not stated beyond that phrase. On
the hour board, under `method: zhirun` and `leap: solstice`, it goes in 芒種
and 大雪, at the end of each half, so the sixty-day reading is that the last 局
before the solstice is laid twice.

**What it lays is not the board `system: rijia` lays.** 「法亦同於年奇」 sends
the reader to the 附年奇門起例 two leaves earlier: the star of the 旬首 is the
直符 and its gate the 直使, the 直符 goes to the palace where the stem stands
on the earth plate, and the 直使 to the branch's palace. That is the hour
board's plate of stems, with nine stars from 天蓬 and the eight gates from 休門,
laid one board to a day. `rijia` lays the 太乙 nine one palace a day and 休門
three days to a palace with no plate of stems: that is 附日奇門起例, the first
of the three methods. **So the 統宗 divides a day board's year into sixty-day
局, but the board it divides is a different one.** No text on this shelf
divides the `rijia` board that way. 《御定奇門大全》卷二十九's 奇門古本 is the second work to state
the stems board (sheet 682, § "《御定奇門大全》卷二十八–三十二"). It gives the
same 陽遁 一 · 七 · 四 and 陰遁 九 · 三 · 六, but begins each 局 on a 甲 or 己
day and keys it to four solar terms, with no leap. So the stems day board has
two readings, the 統宗's 甲子 with 超接 and 置閏 and the 古本's 甲己 by the
terms, which the day tables of 遁甲集成 第三冊 also lay (read 2026-12-24). 《奇門遁甲高級班筆記》第七講 tabulates 日家 冬至 1·7·4 and 夏至 9·3·6
(an extract, so a lead and not a witness).

**二 and 三 is a disagreement between witnesses to one text.** The 寶鑑's 卷二 is
the 統宗's text (§ "The same text in four places"), so it is not a second
school. The register prefers 三, which is an edition preferred and not a school
followed. It is the hour board's own 夏至 中元, as 一 · 七 · 四 is 冬至's. The
奇門古本, a separate work, prints it. And 二 is 三 with one stroke lost, the
commonest loss a block suffers. The two 統宗 prints agree on 二, but they share
one line of descent, so their agreement is one witness. If the board is ever
built, the 局 is 三 and this paragraph is where the choice is argued.

**And the 統宗's rule for the `rijia` board does not divide its year.** The
first of the three methods, 附日奇門起例, was read on the same plates, the 故宮
統宗 at series p. 20, upper block, at 600 dpi, and the 寶鑑 at p. 43. The
quotation of it in § "The second work, which breaks the tie and then argues
against itself" had passed over one sentence with an ellipsis:

> 冬至後用陽遁，夏至後用陰遁。子午日用二局……丑未日用六局，寅申日用一局，卯酉日用
> 八局，辰戌日用四局，巳亥日用九局。其起九星八門之法，不必復分陰遁陽遁。凡甲子日，
> 天蓬起艮八宮，芮在離九，順飛九宮；乙丑日天蓬起離九，天芮在坎一，一日順移。其八門
> 則甲子日休門起坎一，三日順轉一宮，不入中五。

The half and the 局 by the day's branch are for something the passage does not
lay out further. **The stars and the gates are not divided**: the stars begin
at 艮 on every 甲子 and go forward one palace a day, and 休門 begins at 坎 and
goes forward three days to a palace, all year. That is what the engine lays
under `dayDun: yang`, and the 統宗 holds that value. It names the nine stars
from 天蓬, as the hour board does, where the engine lays the 太乙 nine of the
金函玉鏡: the seats are the same and the names are not, which is the 統宗
standing with the other witnesses on the motion and apart from them on the
names. `test/rijia.test.ts` holds `yang` to its 甲子 and 乙丑 on a day of the
yin half.

**What holds.** `dayDun` has two values. `yang` is held by the 統宗, which
states it as a rule, and by 寶鏡圖, which lays it on sixty boards: two works,
and the row in `docs/sources.tsv` stands at rung 2. A sixty-day division of the
`rijia` board has no holder on this shelf. One question about the boundary is
still open on this board: whether the count running when a solstice passes is
finished at its 癸亥 or dropped on the solstice day, as the engine drops it
under `solstice`. The 金函玉鏡's 「命起甲子順逆行」, 卷二十 p. 413, was read
for it on the page on 2026-11-08, with pp. 412 and 414 around it, and **it
does not say**. The verse fixes where the count stands: 甲子 on 艮 from 冬至
going forward and on 坤 from 夏至 going back. The edition's modern gloss says
the same, 「起甲于陽遁順推、陰遁逆推」. Neither says what becomes of the count
already running when the solstice passes. Before the verse come the meanings
of the gates, and after it the meanings of the nine stars. So the question
has no text on this shelf, and it stands in `docs/open-errands.md`. The stems day board is recorded in
`docs/open-recorded.md`, with its two readings. Decided
on the user's word, 2026-11-02.

Last checked 2026-11-02.

#### The four families in the manual that had already been searched

《圖解奇門遁甲大全》 was made searchable, asked for 飛盤 · 轉盤 · 排宮 · 飛宮, and
read on the pages that came back. **The stretch at its pp. 40–44 expounds all
four families and was not read**, and the sentence this file already quotes off
it is one line out of that stretch. From the extract, so a lead and marked:

- **年家** — sixty years to an 元, 坎一 · 巽四 · 兌七, 陰遁 only, reckoned from
  the 甲子 of 黃帝 at −2697, with a second star layer that is the 紫白 (上元
  一白, 中元 四綠, 下元 七赤 入中).
- **月家** — five years to an 元, 孟 坎一, 仲 巽四, 季 兌七, and the claim that
  the month's three yuan are those of 秋分. **That is 一 · 四 · 七 where
  遁甲演義 and 遁甲釋要 give the month 一 · 七 · 四.** A modern divulgation
  parting from both transmitted witnesses on a family they agree about is a lead
  against two texts, which is not a divergence but is worth the line it takes.
- **日家** — 120 局, the 太乙 nine stars, 十二黑黃道, 喜神方位, three days to a
  palace.
- And a table at its p. 482 saying **which nine stars each family uses**.

#### The lineages that hold one reading, and the fifth family

What would move these values was not another statement of the method but a
lineage holding one of them, until the user's word of 2026-11-02. Two are on this shelf and neither has
been weighed. Both are 張志春's line, both are extracts, and they are recorded
here as leads with the register's reason for keeping a lead written down.

《神奇之門》 / 《奇門遁甲預測學試行教材》下篇 teaches the three as practice:
年家 陰遁 一 · 四 · 七 with the 下元 dated 1984–2043 and a board worked for 2002;
月家 一 · 七 · 四 in 陰遁, five years to an 元; 日家 with three 起局 methods, one
of them a 太乙起局法 carrying the same nine stars, 120 局, three days to a gate,
十二黑黃道, 喜神 and 天乙貴人. 《奇門遁甲高級班筆記》第七講 tabulates the
families against each other: 年家 陰遁 1·4·7, 月家 陰遁 **7·1·4**, 日家 冬至
1·7·4 and 夏至 9·3·6.

**They disagree with each other on the month**, which is the first thing to say
about a lineage offered as holding one reading, and the second is that the same
notebook adds a fifth family: **分家奇門**, a board of the minute, ten-minute
units to a 干支, with a worked example. What that does to the parameter is
nothing yet and it is the reason `docs/parameters.md` does not say the set is
four.

#### What implementing a family would cost, which the parameter table understates

`system` and `plate` were written down as two axes that move together, on the
ground that the three refused families are flown where the 時家 is turned. That
is right and it is not the whole cost. **Each family carries its own star ring**:
天蓬 through 天英 for the hour, the 太乙 nine for the day in two of the three
witnesses that print any, and the 紫白 for the year and the month in the one
modern exposition that tabulates them. The day family carries layers the hour
family has not — 十二黑黃道, 喜神方位, 天乙貴人 — and the 統宗's day family
intercalates on thirty-odd days where the hour family's rule is nine.

So a family is not the hour board reground. Anybody planning `system: rijia` is
planning **two layers moving at two periods** — eight gates three days to a
palace and skipping the centre, nine stars one palace a day and through it — a
second leap rule, and at least one divergence (the 日家's anchor, above) that the
hour board never had to settle. Written here because the parameter table's
shape — one column of values — suggests otherwise.

**One of those costs has been paid by an arrival and the other two have not.**
The day family's tables are on the shelf, 120 charts of them; the year's and the
month's are not, and for those the sentence above still holds entire.

#### What the rest of the shelf was asked, on the plate

The files that had never been put to this question were surveyed 2026-09-08. A
survey is not a reading and each row says what was sampled.

| | |
|---|---|
| 《御定奇門真詮》, 故宮 第430冊 | **negative.** Nineteen sheets across 545 pages, running title on every leaf: octagonal 局 charts headed 時 · 寅 · 日 · 甲癸戊, 陰遁一局 through 陽遁九局, each with its 按 and its 宅 · 兵事 · 疾病 · 婚姻 · 胎產 · 行人 · 失物 columns. Uniformly 時家 |
| 《遁甲集成》第五冊 | **negative.** Eight sheets across 79: continuous 賦 and commentary — 十干變化, 方遁法 — no 局 tables and no family heading |
| 《遁甲集成》第一冊 | **positive, and the survey missed it.** Twelve sheets sampled from its p. 20 onward found nothing; 遁甲釋要's four families are at pp. 9–11, in the first work of the volume. The lesson is `docs/scans.md`'s own — a contact sheet has to cross the whole extent, and «the whole extent» includes the front |
| 《遁甲集成》第四冊 | **positive**, and a fourth copy of one text. See the table above |
| 《奇門遁甲秘笈大全》, 故宮 第427冊 | **positive** at its 目錄, body unread. See above |
| 故宮 第429冊 | **the volume holds four works and this file named three.** Its title page reads 奇門遁甲 · 奇門遁甲全局 · 奇門遁甲備覽 · 遁甲奇門捷要. 奇門遁甲 is four juan of prose to series p. 126; 奇門遁甲全局 is the circular hour plates from p. 146, the ones `TODO.md` records as uncheckable wholesale; **《奇門遁甲備覽》, from about series p. 440, prints one eight-pointed diagram per day** — headed 日 · phase · branch · stem, with a 陽局 and a 陰局 and a 喜神 and a 鶴神 beside each. A day board, and 喜神 is the layer the modern manuals name as the day family's. The diagrams are dense and fogged; nothing is quoted off them until a cell is cropped and rendered |
| 《開悟之門》 | **negative.** Twelve sheets across 452, and the extract of the same file is a good one, being modern type: a 時家 casebook of 1998–99 in 張志春's line |
| 《奇門遁甲秘笈大全》, 生生堂 | not surveyed. A second copy of a work whose question is answered |

---

## 八門 — what each gate is chosen for

`PURPOSES` in `purposes.ts` is the one table in the engine that says anything
about human affairs, so it carries the heaviest burden of citation here. Three
witnesses, and they are independent of one another: a Tang treatise, a Daozang
verse, and a Ming–Qing compilation that transmits both the verse and a prose
table of its own.

### The Tang witness — the domains

《太乙金鏡式經》, 唐 王希明, c. 730, 卷二 推八門所主法, 四庫全書本
([Wikisource](https://zh.wikisource.org/wiki/太乙金鏡式經_(四庫全書本)/卷02),
[rev](https://zh.wikisource.org/w/index.php?oldid=773930)):

> 𤣥女云：天有八門以通八風也……開門直乾，位在西北，主開向通達。休門直坎，
> 位正北，主休息安居。生門直艮，位東北，主生育萬物。傷門直震，位正東，主疾
> 病灾殃。杜門直巽，位東南，主閉塞不通。景門直離，位正南，主鬼怪亡遺、驚恐
> 奔走。死門直坤，位在西南，主死喪葬埋。驚門直兑，位正西，主驚恐奔走。

The earliest of the three by some seven centuries. It gives each gate a
**domain** rather than a list of errands, which is what makes it the check on
the other two: an errand belongs where the domain already was.

### The verse — the errands, in two independent redactions

《黃帝太一八門逆順生死訣》, 《正統道藏》洞玄部眾術類, author unknown, so
before 1445 ([Wikisource](https://zh.wikisource.org/wiki/黃帝太一八門逆順生死訣),
[rev](https://zh.wikisource.org/w/index.php?oldid=2352262)), under 發用出門訣:

> 欲求財利往生方、捕獵先知死路強。若與遠行開上去，盜捉逢驚因向得，
> 休門最好遇君王。杜門有事好逃藏。取債旦憑傷上去，思量酒食問景方。

《奇門遁甲統宗》卷一, 論八門執事歌 — the same eight lines, transmitted
separately ([ctext](https://ctext.org/wiki.pl?if=gb&chapter=666094)):

> 欲求財利往生方。葬獵須知死路強。／征戰遠行開門吉。休門見貴最爲良。
> 捉賊驚門無不獲。杜門無事好逃藏。／索債須防傷上去。思量飲酒景門高。

Two witnesses, centuries apart, assigning the same eight errands to the same
eight gates. The variants are lexical and none of them moves an errand:
捕獵 · 葬獵, 若與遠行 · 征戰遠行, 盜捉逢驚 · 捉賊驚門, 遇君王 · 見貴,
有事 · 無事好逃藏, 取債 · 索債, 酒食 · 飲酒. **This is what the two-source
standard was written for**, and it is why the table ships where the rest of
the 用神 doctrine does not.

### The prose table

《奇門遁甲統宗》卷二, 八門所主
([ctext](https://ctext.org/wiki.pl?if=gb&chapter=491157)):

> 開門宜征討謀望、入官見貴、應舉遠行、嫁娶移徙、商賈營建，不宜治政，有私人
> 窺伺。／休門宜面君謁貴、上官到任、嫁娶移徙、商賈營建，諸事皆吉，不宜行刑
> 斷獄。／生門宜征討謀望、入官見貴、嫁娶移徙，諸事皆吉，不宜埋葬治喪。／
> 傷門宜漁獵、討捕索債、博戲、收斂貨財，餘俱不宜。／杜門宜捕盜剪凶、決隱獄
> 形、填塞溝壑，餘俱不宜。／景門宜上書獻策、招賢謁貴、拜職遣使、行誅突陣、
> 破齒等事，餘俱不宜。／死門宜決斷刑獄、吊喪埋葬等事。／驚門宜掩捕盜賊、恐
> 惑亂眾等事。／右八門最怕迫制，吉門有氣益吉，無氣減吉；凶門有氣益凶，無氣
> 減凶。

**Both 統宗 passages were checked against a printed edition**, not against the
transcription: 上海文明書局, 第一冊, 卷一 頁一三 and 卷二 頁一五–一六. The
transcription agrees character for character, with one variant — the print
reads 招賢**調**貴 where ctext reads 招賢**謁**貴.

A second printed edition now stands behind 卷一 論八門執事歌: 故宮珍本叢刊
第426冊 《奇門遁甲統宗大全》, page 13, where the four couplets read as
transcribed. It is the copy with a leaf missing further back — see the 十干克應
section — and the gap falls well before this passage.

### What each entry stands on

| id | gate | 金鏡 | verse | 統宗 卷二 |
|---|---|---|---|---|
| `opening` | 開門 | 主開向通達 | 遠行 | 入官見貴 · 應舉遠行 · 商賈營建 |
| `meeting` | 休門 | 主休息安居 | 遇君王 · 見貴 | 面君謁貴 · 上官到任 · 嫁娶 |
| `wealth` | 生門 | 主生育萬物 | 欲求財利 | — |
| `documents` | 景門 | 主鬼怪亡遺 | 酒食 · 飲酒 | 上書獻策 · 招賢 · 拜職遣使 |
| `concealment` | 杜門 | 主閉塞不通 | 好逃藏 | 捕盜剪凶 · 填塞溝壑 |
| `pursuit` | 傷門 | 主疾病灾殃 | 取債 · 索債 | 漁獵 · 討捕索債 · 博戲 |
| `ending` | 死門 | 主死喪葬埋 | 捕獵 · 葬獵 | 決斷刑獄 · 吊喪埋葬 |
| `dispute` | 驚門 | 主驚恐奔走 | 盜捉 · 捉賊 | 掩捕盜賊 · 恐惑亂眾 |

### What was cut, and why

The labels used to carry more than any of this. The surplus came from the
modern manuals — 《圖解奇門遁甲大全》, 唐頤, 陝西師範大學出版社, is
representative and was consulted — and it was cut rather than shipped:

| Cut | Where the tradition actually puts it |
|---|---|
| 生門 · trade, building | 商賈營建 is 開門's and 休門's, in the same 統宗 list |
| 生門 · treatment | a **star**, not a gate: 「求仙合藥見天心」, 《遁甲演義》卷三 |
| 景門 · examinations | 應舉 is 開門's |
| 景門 · making a thing known | no witness carries it |
| 杜門 · work of the hands | no witness carries it |
| 驚門 · litigation, dispute | 刑獄 is 死門's and 獄形 is 杜門's. Only the modern manuals moved it, and 《圖解》 does: 驚門宜斗訟官司 |

**Hunting is left off both gates it belongs to.** The verse puts it under 死門
(捕獵 · 葬獵) and the 統宗 under 傷門 (漁獵); the modern manual carries it under
both. That is not a divergence to resolve — the domain genuinely overlaps — but
an errand offered under two options is not a choice, so it names neither label.

**景門 is the one gate whose witnesses name different errands**: 鬼怪亡遺 in
the Tang text, 酒食 in the verse, 上書獻策 in the 統宗. They do not contradict
so much as bound a domain wider than any one of them, and the modern manual
lists both the document and the banquet under it. The label carries both and
this file says why, which is the alternative the standard allows to refusing
the entry.

### What is not here

《遁甲演義》, the text this file leans on for 年命, **carries no gate-purpose
table at all** — not the verse, not a prose list, nothing under 所主. It was
searched for every phrase above. The absence is recorded because the reader
would otherwise expect the project's own primary text to be the source, and it
is not.

《奇門遁甲統宗》卷十二 玄機賦下 does carry a per-gate reading —
開門主豁達開暢, 驚門主驚惶不安, and so on — but it carries it *inside* the
natal doctrine this file already refuses, qualified 父母逢生 · 財帛逢傷 palace
by palace. Nothing is taken from it, for the reason given in the 年命 section.

### Why there is no `tradition` parameter

`purposes.ts` used to say one was deferred, on the assumption that a second
strand would want a second table. Laying the two side by side says otherwise:
**the gate does not move.** All eight entries sit at the same gate classically
and in the manuals — money at 生門, the document at 景門, the thief at 驚門.
The two strands differ about how *wide* each gate's domain runs, which is the
gloss and not the chart, and a parameter over the table above would select
between two identical columns.

The divergences that are real name errands the table does not carry, and each
would have to become an entry of its own before a parameter had anything to
choose:

| Errand | Classically | In the manuals |
|---|---|---|
| 醫療, seeking treatment | a **star**: 「求仙合藥見天心」 — no gate at all | 生門 |
| 訟, litigation | 死門 (決斷刑獄), 杜門 (決隱獄形) | 驚門 (鬥訟官司) |
| 商賈, trade | 開門, 休門 | 生門 (生意), and 開門 still |
| 技巧, work of the hands | no witness carries it | 杜門 |

A modern table holding those would be longer than eight, and eight is what
keeps this the gates read from the other side rather than a catalogue of
undertakings somebody chose. The parameter remains free to arrive if that
table is ever wanted — a purpose is not in a chart's address, so no shared
link would break — but it is not wanted for a difference that turns out to be
in the wording.

**The identifier `dispute` now outruns its label.** The sources put catching a
thief under 驚門 and litigation under 死門 and 杜門; the label was corrected and
the identifier was not, because it reaches the CLI's `--for` and the errand
list of the MCP reference. It is a wart, and it is written down here rather
than fixed quietly.

---

## 六壬 — the board built from references, and the text that arrived after

The second board was built the way phase 13 said it had to be: no rule written
from memory, two runnable references found first, and the construction measured
against the whole space before any doctrine was argued about. **Then the
classical text was read, and it turned out to state — outright, in a verse of
four-character lines — three clauses this engine had recovered by scoring
itself against those references.** That is the happiest result this file
records and the sharpest lesson in it, and both halves are written down below.

### The text

《六壬大全》, 十二卷, 四庫全書本, 卷一 **入手法** — the opening chapter, which
is a mnemonic verse with the compilers' interlinear notes running through it.
The 四庫 catalogue gives no author; the first juan carries the name of 郭載騋,
a Ming judge of 懷慶府
([Wikisource](https://zh.wikisource.org/wiki/六壬大全_(四庫全書本)/卷01),
[oldid 763659](https://zh.wikisource.org/w/index.php?oldid=763659)).

**The extract is the raw wikitext, not a rendering of it.** Two passes of a
page-reader over the same page disagreed on a character — 隂 against 隐 in the
比用 line — so the transcription was taken from the API instead and is
reproduced here as the edition has it, `{{SKchar}}` placeholders expanded and
interlinear notes moved into 〈〉.

**It has since been collated against two modern typesettings, and that closes
the reservation this entry used to carry.** As first written it said that no
printed edition had been consulted, unlike the 統宗 passages above, and that
the extract therefore stood one degree weaker than those — a transcription of
a photographic edition, checked only against itself. It is now checked against
精校本六壬大全 (簡體), which reprints the 四庫 提要 ahead of the text, and
against a second collated 六壬大全 卷一到十. Neither is a photographic
edition either, so the 四庫 wording above remains the one quoted; what the two
supply is agreement on the places where reading it required a decision.

**Those places are the 己/巳 confusion, and the collation carries every
instance of it.** The 四庫 text writes 己 and 巳 for each other,
which is the ordinary scribal confusion of the two graphs, and this file read
three instances the way the sense requires. Both typesettings print
丙戊課**巳** and 丁**己**課未 outright — which does not make the first two
certain, since an editor emending is still an editor, but it does move them
off this file's own conjecture and onto a reading two editors arrived at
independently. The third, 丁**巳**辛 in the 返吟 line, splits, and the split is
worth more than concord would have been:

| | 入手法, the line quoted above | the same rule restated later in the same volume |
|---|---|---|
| 精校本 | 丑未同干**丁己辛** | 井欄丑未**乙巳辛** — 乙 for 丁 is a slip |
| 卷一到十 | 丑未同干**丁巳辛**, the 四庫 reading kept | 井欄丑未**丁己辛** |

Each edition emends in one place and does not in the other, and they do not
agree on which — so neither is silently normalising 巳 to 己 wherever it meets
it, which is the failure a concordant pair would not have ruled out. Both
places have a witness for 己, and no witness anywhere reads the line in a way
that would change what `liuren.ts` computes.

The extract also uses the edition's variant forms throughout — 尅 for 剋, 渉
for 涉, 隂 for 陰, 逓 for 遞, 别 for 別, 眀 for 明.

> 　　入手法
> 　　**十干寄宫**
> 　　甲課寅兮乙課辰丙戊課己不須論丁巳課未庚申土辛戌壬亥是其真癸課原来丑宮坐分眀不用四正神
> 　　**一賊尅法**〈一下尅上曰重審一上尅下曰元首〉
> 　　取課先從下賊呼如無下賊上尅初初傳之上名中次中上加臨是末居三傳既定天盤将此是入式法第一
> 　　**二比用法**〈即知一也〉
> 　　下賊或三二四侵若逢上尅亦同云常将天日比神用陽日用陽隂用隂若或俱比俱不比立法别有渉害陳
> 　　**三渉害法**
> 　　渉害行来本家止路逢多尅為用取孟深仲淺季當休復等柔辰剛日宜
> 　　**四遙尅法**〈神遙尅日曰蒿矢日遙尅神曰彈射〉
> 　　四課無尅號為遥日與神兮逓互招先取神遥尅其日如無方取日来遥或有日尅乎兩神復有兩神来尅日擇與日干比者用陽日用陽隂用隂
> 　　**五昴星法**
> 　　無遙無尅昴星窮陽仰隂俯酉位中〈論初傳也〉剛日先辰而後日柔日先日而後辰〈論中末也〉
> 　　**六别責法**〈戊辰戊午丙辰三剛日各一課辛未二課辛丑二課丁酉　辛酉各一課〉
> 　　四課不全三課備無遥無尅别責例剛日干合上頭神柔日支前三合取皆以天上作初傳隂陽中末干中寄剛三柔六共九課此課先賢俱隠秘戊午戊辰與丙辰干上皆午是為親辛丑辛未各二日下上皆是丑未真丁酉當為己丁是辛酉原来是酉辛
> 　　**七八專法**〈論尅不論遥〉
> 　　兩課無尅號八專陽日日陽順行三〈連本位數〉隂日辰隂逆三位中末總向日上眠
> 　　**八伏吟法**
> 　　伏吟有尅還為用無尅剛干柔取辰迤邐刑之作中末従兹玉厯職其真若也自刑為發用次傳顛倒日辰併〈陽日用辰隂日用日〉次傳更復自刑者冲取末傳不論刑
> 　　**九返吟法**
> 　　返吟有尅亦為用無尅别有井欄名若知六日該無尅丑未同干丁巳辛丑日登眀未太乙辰申日未識原因〈辰上作申日上作未〉

### 寄宮, which the verse gives before the rules

「甲課寅兮乙課辰，丙戊課巳不須論，丁己課未庚申土，辛戌壬亥是其真，癸課原來
丑宮坐，分明不用四正神」 — 甲寅 乙辰 丙戊巳 丁己未 庚申 辛戌 壬亥 癸丑, and
the closing line is the table's own check: no stem lodges on a cardinal branch.
`LODGING` in `liuren.ts` is that table character for character. **It is not
dunjia's 寄宮**, which asks which palace the centre is read at; the two words
name two different detours and this file keeps them apart.

### The nine rules, line against implementation

| rule | the verse | what `liuren.ts` does |
|---|---|---|
| 賊剋 | 取課先從下賊呼，如無下賊上尅初 · 〈一下尅上曰重審，一上尅下曰元首〉 | 下賊上 taken before 上剋下; one candidate of either kind settles it, and the 課體 is 重審 or 元首 exactly as the note assigns them |
| 比用 | 常將天日比神用，陽日用陽隂用隂 · 〈即知一也〉 | the upper sharing the day stem's polarity; 知一 is the note's own gloss and is the `keti` |
| 涉害 | 渉害行来本家止，路逢多尅為用取，孟深仲淺季當休 | counts harms walking **forward to the home palace**, and asks 孟 · 仲 · 季 **before** depth |
| 遙剋 | 先取神遥尅其日，如無方取日来遥 · 〈神遙尅日曰蒿矢，日遙尅神曰彈射〉 | upper-controls-stem first, then stem-controls-upper; 蒿矢 and 彈射 as the note assigns them; ties by 比 |
| 昴星 | 無遙無尅昴星窮，陽仰隂俯酉位中 · 剛日先辰而後日，柔日先日而後辰 | 酉, taken from above on a yang day and from below on a yin one, and the middle and last in the two orders the second line gives |
| 別責 | 剛日干合上頭神，柔日支前三合取，皆以天上作初傳，隂陽中末干中寄 | yang day from the 寄宮 of the stem's 合 partner, yin day from the 三合 corner ahead; middle and last both the stem's seat |
| 八專 | 陽日日陽順行三〈連本位數〉，隂日辰隂逆三位，中末總向日上眠 | three forward and three back **counting the starting position**, which is why the code steps by two |
| 伏吟 | 伏吟有尅還為用，無尅剛干柔取辰，迤邐刑之作中末 · 若也自刑為發用，次傳顛倒日辰併〈陽日用辰，隂日用日〉 | a control on a still board answers it by the ordinary rule; otherwise the stem's seat on a yang day and the branch on a yin one, punished onward, crossing to the other seat when the opening punishes itself |
| 返吟 | 返吟有尅亦為用，無尅别有井欄名 · 若知六日該無尅，丑未同干丁己辛，丑日登眀未太乙 | a control answers it by the ordinary rule; otherwise the 驛馬 |

### Three clauses the engine recovered, and the text states

`docs/history/13-liuren.md` records three corrections found by asking what rule
reproduces two independent implementations where they agree. Each is in the
verse, and none was known to be there when it was made:

- **伏吟有尅還為用.** The engine had dispatched 伏吟 before 賊剋, so a still
  board was never asked whether it showed a control. The correction — the
  board is answered by the ordinary rule and named 杜傳 — is the verse's own
  first clause, and 「若也自刑為發用」 confirms the crossing that follows it.
- **孟深仲淺季當休.** That where a candidate stands is asked before how deep it
  waded was inferred by scoring one ordering against the other, 95.8 % to
  90.5 %. It is a whole line of the verse. So is 「行来本家止」, which is the
  direction the count runs — forward to the home palace, the reading that
  scored 95.8 % against 58.2 % for counting backwards.
- **論尅不論遙.** That 八專 is decided before the board is read at a distance
  was inferred from every remaining 遙剋 disagreement falling on a 八專 day.
  The compilers put it in the section's interlinear note, in four characters.

**The lesson is not that the method worked.** It is that the text was available
throughout, and reading it first would have cost an afternoon and saved three
rounds of scoring. The order phase 13 set — find a runnable reference before
writing a rule down — is right against memory and wrong against a text that can
be quoted. Phase 15 was written with that in front of it.

### 返吟, which the text checks exhaustively

The verse settles the rule's one exception: 「若知六日該無尅，丑未同干丁己辛，丑日登眀未太乙」 — only six day
pillars can reach a 返吟 with no control, they are the 丑 and 未 days of stems
丁 · 己 · 辛, and the 初傳 is 登明 on a 丑 day and 太乙 on a 未 day.

Laying every 返吟 board this engine can produce gives **丁丑 己丑 辛丑 丁未 己未
辛未 and no others**, opening on 亥 for the three 丑 days and 巳 for the three
未 days. 登明 is 亥 and 太乙 is 巳; 亥 is the 驛馬 of 丑 (巳酉丑) and 巳 is the
驛馬 of 未 (亥卯未). The engine reaches both through `horseBranch`, so the text
and this implementation agree on the whole of the rule's domain by two different
routes — the verse enumerating six cases, the engine deriving them.

**A 返吟 board carried a flag saying no program covered its rule, until
2026-12-29.** `kinliuren` defines the method and never dispatches to it, and the
flag was written for that. `liuren-ts-lib` lays all sixty boards, the six without
a control included, and agrees with this engine on fifty-eight; two printed
tables lay all sixty as the engine does (§ "The 720 boards, read in two works").
The flag and the sentence under it were taken out of every surface on the
user's word.

The same passage's 別責 note enumerates the day pillars that rule arises on —
戊辰 戊午 丙辰 辛未 辛丑 丁酉 辛酉 — and the engine produces exactly those seven
and no others. Neither of these is a sample.

### What the text settled, once it was measured

Three things the verse says and the engine did not. Each was implemented and
run over the whole space before anything was concluded, which is what turned
two of them into something other than what they looked like.

- **復等柔辰剛日宜 — a clause with nothing to do.** 涉害 ties are broken in the
  verse: an equal depth goes to the branch's seat on a yin day and the stem's
  on a yang one. The 四庫 text is unpunctuated and the clause has to be cut out
  of the line by the reader; the two typesettings collated above disagree on
  where — 精校本 gives 「孟深仲淺季當休，復等柔辰剛日宜」, which is the cut read
  here, while 卷一到十 sets the comma one phrase earlier. The difference cannot
  reach the engine, for the reason the rest of this bullet gives, but it is
  what the punctuation of a modern edition is worth: an editor's reading, not
  a witness. `shehai` left a surviving tie to the order of the courses, and
  `docs/history/13-liuren.md` called the disagreements that remain "a question
  for 《六壬大全》".
  The question was put. **A tie survives the palaces on 540 of the 1 380 涉害
  boards, and on none of them does the clause change the answer.** It was tried
  under all three readings of what 辰 and 日 name — the 天盤 branch over the
  day's seat, the seat itself, and the candidate standing on that palace — and
  every one of them either agrees with the course order or has no opinion:

  | reading of 柔辰剛日 | ties | clause agrees | clause has no candidate | **boards moved** |
  |---|---|---|---|---|
  | the 上神 over the seat | 540 | 240 | 300 | **0** |
  | the seat itself | 540 | 24 | 516 | **0** |
  | standing on that palace | 540 | 240 | 300 | **0** |

  That was measured with depth deciding inside the grade, a count no text
  holding the grade makes. **Without it the clause decides three boards of the
  720**, and on two of them the engine had been wrong: § "The 720 boards, read
  in two works".

- **孟深仲淺季當休 — the one place text and implementations part.** The verse's
  own order puts depth first and the palaces second: 「路逢多尅為用取」 then
  「孟深仲淺季當休」. This engine does the reverse, grouping by palace and
  letting depth decide inside the group, which is how phase 13 read it after
  scoring one order against the other. Read in the verse's syntactic order the
  engine scores **8 484 / 8 640 = 98.19 %** against `liuren-ts-lib`; grouped
  first it scores **8 604 / 8 640 = 99.58 %**. The 36 boards that separate them
  are three day pillars — 丁卯, 辛卯, 己亥 — where a candidate on a 季 palace
  is much the deeper and both references take it over a shallower 仲.

  **It is a parameter, `shehai`, since 2026-10-30**, once each order was
  found held by a named work: § "The order of 涉害 and what it counts, read on
  the plate". A verse is not a program and its clause order need not be its
  evaluation order, so the line above settles neither; the scores against one
  program weigh neither order against the other either. The default, `palace`,
  is the grouping, with nothing counted inside it since 2026-12-29.

- **井欄, not 無親 — a name the register caught.** The verse names the 返吟
  board that shows no control 井欄: 「無尅别有井欄名」. This engine's `KETI`
  called it 無親, and it is now `jinglan` 井欄 jǐnglán. **無親 is a second name
  and not an error**: the 訂訛 of 《六壬大全》卷五 opens on 「井欄射，亦名無親」,
  because the board is 「全是冲開渙散不屬」 (精校本, PDF 144), and the 《大六壬
  精解》 p. 82 reprints the passage. The verse's name is the one kept. The same
  訂訛 calls the 返吟 that shows a control 無依, 「亦名無依」, which is this
  engine's `wuyi`. Read 2026-12-24.

- **The second 冲 of a 伏吟 is the 大全's too.** `fuyin` takes the 冲 for the
  last transmission when the punishment revisits the middle *or the opening*.
  The verse gives only the first, 「次傳更復自刑者，冲取末傳不論刑」. 卷五 gives
  the second, in its list of the sixty days: 「丁卯、己卯、辛卯日卯子午…子卯兩刑，不
  復再傳，以子冲午為末傳」. Read 2026-12-29; § "The 720 boards, read in two
  works" has who else carries it and who does not.

### The runnable references, and what they weigh

Both were run over the whole input space, which this board uniquely permits:
keyed by 月將 rather than by term it is 12 × 12 × 60 = **8 640 boards, and that
is not a sample of the space but the space**.

- **`kinliuren` 0.1.2.9** (PyPI, Ken Tang, MIT) — one pure-Python module, no
  dependencies, and it takes 節氣 · 農曆月 · 日干支 · 時干支 rather than an
  instant, so a comparison isolates the 六壬 construction with no calendar of
  its own to disagree with. Its nine functions are the 九宗門 one for one.
- **`liuren-ts-lib` 3.1.0** (npm, Apache-2.0) — a `jiuZongMen` directory of
  nine modules, taking 月將 · 占時 · 日干支 directly. It answers on all 8 640
  without throwing. (`mingyu-core`, MIT, is the third to try when one is
  needed.)

| | | |
|---|---|---|
| the two references, **to each other** | 7 120 / 8 640 | **82.4 %** |
| this engine vs `liuren-ts-lib` | 8 604 / 8 640 | **99.6 %** |
| this engine where the two references agree | 7 099 / 7 120 | **99.7 %** |

**The middle row is not the interesting one; the first is.** Two independent
implementations of a transmitted procedure agree with each other on 82.4 % of
its input space, which means there was never a single answer to measure
against, and any figure quoted against one of them alone measures distance from
that author's idiosyncrasies as much as from the tradition. The bottom row is
the one that means something: where two disagreeing witnesses agree, that is
the transmitted board.

**And the construction was verified apart from the doctrine.** `kinliuren`
exposes what it built before it chose anything, and over all 17 280 term-keyed
boards the four courses agree **17 280 / 17 280** and the 上剋下 · 下賊上
marking agrees **17 280 / 17 280**. 月將加時, the 寄宮 table, the four courses
and the phase arithmetic under them are correct over the whole space a board can
occupy. What remains contestable is the selection among candidates, which is
doctrine and not computation — and which the verse above now adjudicates.

**Where the disagreements are.** The 21 boards left against `liuren-ts-lib` are
all 涉害 and all one clause: candidates on a 仲 palace against candidates on a
季, where the 季 is much the deeper and both references take it. Tuning past
this point would fit this engine to one implementation rather than to the
tradition, and 0.24 % of the space is a smaller error than the 17.6 % the two
references differ from each other by.

### What the board does not carry

The 課體 travel as `Pattern` does — an identifier, the hanzi, the reading — and
they name a shape of the board. What the manuals hang on that shape does not
travel: choosing the 用神, ranking the transmissions, dating an outcome. The
line is `purposes.ts`'s and falls in the same place.

The **十二天將** carry five-phase assignments, registered since 2026-10-30
from 《六壬大全》卷二 (§ "The phases of the twelve generals, read in
《六壬大全》卷二" below). The drawing leaves them in neutral ink, and the lens
relates them to nothing, on that same text's word: a general is judged by
the branch it rides, 「用者專取天盤乘神決之」, and that branch is already on
the board in its own colour.

**Four 六壬 volumes reached the shelf on 2026-08-31 and none has been read for
this.** 故宮珍本叢刊 第419冊 brings 六壬粹言, 六壬經緯 and 六壬類聚, and 第417冊
the 御定六壬直指. **All four were surveyed on 2026-08-31 and the survey found
where to ask rather than an answer**: 《六壬經緯》 is complete in six juan and
its own 序 names them — 「其書六卷，曰演法、曰神煞、曰格局、曰斷占、曰類」 — so
one of the six is 神煞 entire, at series pp. 1–92; and 《御定六壬直指》 卷上's
目錄 carries 起貴人定十二天將法 beside 天干所屬 and 地支所屬, which is the
shape an attribution would be printed in. Neither had been read. **A witness
located is not a witness weighed** and the ink is what it was. Last checked
2026-08-31. **Both have since been read, and neither carries one**: § "Whose
each value of a 六壬 board is" says what each holds instead.

**And 金口訣 is not this board, which the shelf keeps a book to be able to
show.** 《官板大六壬神課金口訣》, 金陵經正堂校梓 — the 故宮珍本叢刊 facsimile,
at least six juan over 192 woodblock pages — carries 大六壬 in its title and
the twelve generals in its rings, and its own 入式訣歌 parts from this board in
its second line: 「入式之法妙通玄，**月將加時方上傳**。更看何神同一位，**日干
須用五子元**」. The 月將 laid on the hour is shared; what the transmission is
taken from is not. This board builds four courses on the day's stem and branch
and draws three transmissions out of them; the 金口訣 takes its reading off the
**方** — the direction the querent is in or points at — and completes it with a
人元 遁 from the day stem, giving **四位** and not 四課三傳: 「四位相生百事吉，
內有刑剋憂患纏」, and 「主剋客兮來索物，客剋主兮客空還」. Its 目錄 numbers its
own 法 past 第五十七 (論十二將所主) and its later juan are 六十甲子鈴, 入式吉凶,
金英課墓, 內外景, 地形 and 開墳. **A rule read out of it into `liuren.ts` would
be this engine compounding two arts in silence**, which is the same refusal the
natal-Qimen graft is; the book is held so that the boundary can be shown rather
than asserted. Read on the plate 2026-08-30.

### 《大六壬精解》, and the one refusal it moves

**Not a manual, on its own account.** 曹福倞・張月明 編著, 黑龍江人民出版社
1995, and its 編著採用書目及有關說明 names every work it draws on with the
edition it took each from: 《六壬大全》 off the 文淵閣四庫全書 影印本 collated
against other editions, 《大六壬類聚》·《龍首經》·《五變中黃經》·《六壬金口》 off
the 民國二十三年 中華書局 影印 《古今圖書集成》, 《大六壬指南》 (陳公獻, and
its 神煞指南 by 莊公遠) off the 民國元年 江東書局 印本 collated against a
清刻本, then 紀大奎's 《六壬類聚》, 葉悔亭's 《六壬視斯》, 金鎔's
《大六壬易簡》, and a little of 韋千里 and 袁樹珊. Each section marks which of
them it is out of. That makes the passages below quotations with an address,
not a modern author's summary — and it also means the 六壬大全 material in it
is **not independent** of what this register already stands on.

**Two named witnesses for the 中氣, neither of them 六壬大全.** Page 3, opening
月將及其起法: 「月將即日宿太陽。視太陽入何宮，即為何將。太陽於每月中氣過宮，
故月將亦逢中氣而換。」 — and then the rule quoted from 陳公獻's 增注 to the
《心印賦》, month by month, followed by the compiler's own twelve rows, which
name the 節 and the 氣 separately in every one of them:

> 正月建寅，立春節，雨水氣。雨水後月將為亥。
> 二月建卯，驚蟄節，春分氣。春分後月將為戌。
> …十二月建丑，小寒節，大寒氣。大寒後月將為子。

Page 302 has the second, under 論月將 and attributed to 《六壬視斯》:
「月將，太陽星君也…**中氣後過宮**。」 So the turning point the engine computes
is now carried by two transmitted sources that agree and are not each other,
which is the standard, on top of the two runnable references that read it the
same way.

The **assignment** underneath it — which general belongs to which month — has
a witness from outside this art as well. 《御定星歷考原》 卷一 derives the 六合
from it and works the first two months out: 正月建寅 月將在亥, 二月建卯 月將在
戌. See the 曆注 section.

**And the table pins what the refused value would be.** `yuejiang: jieqi` is
「half a term earlier」, which is an abstraction until something prints both
columns; these rows print them, so the variant is the same table read off the
節 instead of the 氣. Nothing here endorses that reading. What is worth
recording is the seam in the book's own reasoning: it *defines* the 月將 as
where the Sun is — 「月將即日宿太陽」 — and then computes it from the 中氣
「故」, because that is where the Sun was held to change 宮. `yuejiang: true` is
what that definition becomes once the identity it rests on has drifted, and
《景祐六壬神定經》 states it: the section below.

**The 貴人 seat, which this register had never entered.** Page 26 prints the
verse — 「甲戊庚牛羊，乙己鼠猴鄉。丙丁豬雞位，壬癸蛇兔藏。六辛逢馬虎，永定貴
人方。」 — and glosses it: 甲戊庚 晝丑夜未, 乙己 晝子夜申, 丙丁 晝亥夜酉, 壬癸
晝巳夜卯, 辛 晝午夜寅. That is `guiren: chou` entire. **The 六壬大全 already
on the shelf carries the same verse with the branches interlined** — 「甲戊庚牛
羊丑未，乙己鼠猴鄉子申，丙丁豬雞位亥酉，壬癸蛇兔藏巳卯，…午寅」 — so the seat
table has two transmitted witnesses agreeing.

They disagree on one character, and the text adjudicates itself: the 精校本
prints 「六**壬**逢馬虎」 where the 精解 prints 「六**辛**逢馬虎」. 壬 cannot be
right, having been placed two lines above at 巳卯, and the interlinear 午寅
settles it. The engine's table has 辛 at 午/寅, which is the reading the gloss
forces.

**The one refusal that moves is `zhouye`.** The same page states the branch
division outright, with a worked example — 「占時為卯、辰、巳、午、未、申者屬
晝時，占時為酉、戌、亥、子、丑、寅者屬夜時。例如甲子日，占時為卯，卯為晝時，
甲日晝貴在丑，丑即貴人也。」 — and then does not stop there:

> 不過，古來亦有更嚴格地准星之出沒或日之出沒而分晝夜者。

**So «no source consulted cuts the day at the actual sunrise» is no longer
true**, and the entry in the refusals table below says the new thing instead.
What the sentence gives is that the divergence is transmitted and old; what it
does not give is a rule. It names no text, works no example, and bundles
**星之出沒** with 日之出沒 as though they were one option, which they are not
and which the engine does not declare. `zhouye: solar` therefore stays refused
for a better reason than it had: not for want of a school, but for want of a
procedure — and whoever supplies one has to say which of the two risings the
old practice meant.

**六壬大全 states neither.** It carries the 貴人 verse and the 晝順夜逆 rule —
「此貴神晝順行，夜逆行，不坐辰戌牢獄之地」, and 癸's 「晝寄丑宮，夜寄未宮」 —
and nowhere says which hours are 晝. The division the engine computes rests on
this one book.

**And a third has been asked and is silent in the same way.**
《大六壬課經集》, 郭御青 彙輯, 五雲齋藏板 — the 故宮珍本叢刊 facsimile, four
juan over 254 woodblock pages — uses 晝貴 and 夜貴 as working vocabulary and
never defines either. Its 畢法賦 commentary says 「四季年占用夜貴逆布」 and
「晝夜貴人拱年人命者赴試必中」 at series p. 386, which is the distinction being
*used* and turns on the reader already knowing which hours are which. That is
the shape of the whole book and not an oversight of one leaf: 卷一 is the
畢法賦 in a hundred numbered rules with worked charts, 卷二 a catalogue of 課格
(官爵, 富貴, 軒蓋, 鑄印, 斬輪, 引從, 亨通, 繁昌, 旺孕, 榮華, 德慶, 合歡, 和美,
斬關, 閉口, 三交, 贅壻, 淫泆 …), 卷三 more of the same, 卷四 the 物類 — what a
stem or a branch stands for, kin by kin. **It is a book of judgement and it
presumes the board**, which is the class the answer to this question will not
come from. Surveyed and read on the plate 2026-08-30, on its 畢法賦 目錄, its
卷二 目錄, its 卷三 title leaf and forty-four of its 127 sheets. The 畢法賦's
list closes on 「已災凶兆返無疑　一百」, so that juan is accounted for whole; the
negative for 卷三 and 卷四, which print no 目錄 of their own, rests on the
sampling and not on a list.

### 《景祐六壬神定經》: the general by the Sun's lodge, and a table of its rising

楊惟德 and others, by order of 仁宗, in the 景祐 years; read on 2026-12-24 in a
manuscript of ten 卷 (`liuren-shending-jing-shijuan.pdf`, PDF pp. 39–50), of
which the reseller's own notes to another edition say the 上海圖書館 holds the only
complete copy. No library is named on the file.

**`yuejiang: true` has a holder with a procedure.** 釋歷度第二十四 gives each of
the twelve generals a run of 宿度, 「今依三統歷入次度與現行歷書所定並同」 —
大吉 from 南斗十二度 to 女宿七度, 功曹 from 尾宿十度 to 斗宿十一度, and so round,
all twelve. 釋日度第二十五 gives the Sun's lodge and 度 at each of the
twenty-four terms by the 崇天歷, 「起自景祐甲戌歲…次以定月將」, and works it:

> 假令十一月十五日冬至，日在南斗六度，至二十一日在南斗十二度，於辰在丑方，用大吉為
> 月將。若二十日以前用式占事，猶用功曹為月將，餘皆倣此。

Six days after the 中氣, then, and by the Sun entering the 次. That is neither
`zhongqi`, which would turn on the fifteenth, nor `jieqi`. 釋月將 before it still
names the generals by the month, from the 《金匱經》.

**What is computed under `true`**, since 2026-12-24: the Sun's place at the
instant, the 距星 of the lodges at the same instant, and the general whose
stretch of 宿度 the Sun stands in (`sunGeneral`, `SANTONG_ENTRY` in
`packages/core/src/liuren.ts`). The table is the 三統's and not the 授時 wheel
that `gong: ci` computes.

- **The 度 are the equator's.** The work does not say so; its own list of the
  Sun at the twenty-four terms does. Set against the sky of 1034, the
  residuals run smoothly from about −3.3 to +3.0 度 on the equator, and reach
  −9.8 with jumps between neighbouring terms on the ecliptic.
- **The table is tied to the stars and slides.** The lodges move with
  precession against the terms, so the general changes later after the 中氣
  each century: 1 to 9 days after it in 1034, about 14 to 24 days in 2026.
  Nothing is corrected for it, the work stating lodges and no rule for carrying
  them; a chart of today under `true` therefore stands on the palace before the
  default's for two weeks to three and a half of every month.
- **The worked case comes out a day or two late.** The leaf turns the general
  six days after the solstice and the sky of its century about seven to eight.
  The 崇天 calendar puts the solstice Sun at 斗 6.26 度 and the sky has it at
  斗 3.76. The rule is the work's and the Sun is the ephemeris's, so the date of
  the leaf is not reproduced.

**`zhouye: solar` has a table, and not yet the sentence that uses it.**
釋日出沒第二十六 gives sunrise and sunset at each term by the 崇天歷, in 刻 and
分, from 日出卯正五刻 · 晝四十刻 at 冬至 to 日出寅正二刻三十分 · 晝六十刻 at 夏至,
with 五十刻 at both equinoxes; dawn is two and a half 刻 before the one and dusk
as much after the other. 釋天乙第二十八 then seats the noble by 旦治 and 暮治 and
does not say which of the two limits, rising or dawn, parts them. The 晝夜 刻
in small characters do not all close to a hundred and were not collated.
《大六壬心鏡》, read the same day, states a limit, and it is the stars': § "Where day
parts from night, and 涉害 by depth alone: 《大六壬心鏡》 and 《壬學瑣記》".

Last checked 2026-12-24.

### Whose each value of a 六壬 board is

Written 2026-10-07, under § "The standard, stated once". It attributes what
the sections above established and establishes nothing: no plate was opened
for it. `packages/core/src/parameters.ts` carries the same attributions as
data.

| Value | Held by | What the attribution rests on |
|---|---|---|
| `yuejiang: zhongqi` | 《六壬大全》, 《大六壬精解》 (1995), 《壬學瑣記》 (added 2026-12-24) | the first in its verse's table; the second states it as its own rule — 「太陽於每月中氣過宮，故月將亦逢中氣而換」 — and is the study through which 陳公獻's 增注 and 《六壬視斯》 reach this register, each named there with its edition |
| `yuejiang: true` | 《景祐六壬神定經》 | 釋歷度第二十四's twelve stretches of 宿度 and 釋日度第二十五's case, read on the plate; added 2026-12-24 |
| `fanyin: shang` | 《六壬大全》, 《六壬經緯》, 陳公獻's 《大六壬指南》, 《大六壬精解》, 《大六壬心鏡》, 《御定六壬直指析義》 | the 畢法賦's rule 90; the sixty boards of 卷二; case 46T2; the editor's 「可從」, p. 21; 返吟第八, p. 47; the eight days that tell, drawn. Added 2026-12-29, as are the three rows below |
| `fanyin: xing` | 《御定六壬直指》, 《六壬視斯》, 《大六壬精解》 | 卷上 leaves 四 and 五; the 視斯's verse and gloss, which the 精解 transcribes and teaches, p. 21 |
| `fuyin: zhi` | 《六壬大全》, 《六壬經緯》, 陳公獻's 《大六壬指南》, 《大六壬精解》, 《大六壬心鏡》, 《御定六壬直指析義》 | 卷五's list of the days; 卷一 leaf 六 and 七; case 39B2; the gloss at p. 18; 伏吟第七, p. 46, which works 乙丑; the six days, drawn |
| `fuyin: chong` | 《御定六壬直指》 | the verse and its note, 卷上 |
| `guiren: chou` | 《六壬大全》, 《大六壬精解》; 陳公獻's 《大六壬指南》 | the verse with the branches interlined, and the same verse glossed stem by stem; 陳公獻 states no verse, and his 125 cases seat the noble by this one on every day-hour case that can tell (§ "陳公獻's cases, read for the noble and the day's cut") |
| `zhouye: branch` | 《大六壬精解》; 陳公獻's 《大六壬指南》 | p. 26, with a worked example. 《六壬大全》 and 《大六壬課經集》 use the distinction and define neither half. 陳公獻 states no cut, and his cases follow this one by day without exception and two nights in three |
| `shehai: palace` | 陳公獻's 《大六壬指南》, 《六壬經緯》 | the 增注 to the 《指掌賦》, 「涉害取地盤孟仲季發用」, read on the plate 2026-10-30; and 卷一 三傳, leaf 五, the same grade with its tie-break in words, read 2026-12-29. Neither counts anything |
| `shehai: depth` | 《六壬視斯》, 《大六壬精解》, 《六壬大全》 | the 視斯's rule, which the 精解 teaches in its words at pp. 10–11; the 大全卷五's article, 訂訛, 觀月經 and 袖中金 |
| `shehai: depthDay` | 《大六壬心鏡》 | 涉害第三 and its note, p. 41, read on the plate; added 2026-12-24. It works no case |
| `shehaiFrom: next` | 《六壬大全》 | 卷五's article, 訂訛 and 觀月經 start the count one palace on |
| `shehaiFrom: seat` | 《六壬視斯》, 《大六壬精解》 | the 丁卯 case counted from 丑 itself, six |

**Two works read on the plate, 2026-10-07, for the questions this section left
open.** Both are in 故宮珍本叢刊 第417冊.

《六壬經緯》, 京江 毛志道 正儒 著 by its first leaf, 卷之一 演法, a section to a
leaf:

- **月將**, leaf 三: the twelve from 正月亥 to 十二月子, and then 「至於更換值月
  之將，不可拘定月分，當按曆家中氣交節時刻換之」 — the general changes at the
  instant of the 中氣.
- **貴神**, leaf 九: 「六甲六戊六庚日丑為陽貴，未為陰貴；六乙六己日子為陽貴，申
  為陰貴；六丙六丁日亥為陽貴，酉為陰貴；六壬六癸日巳為陽貴，卯為陰貴；六辛日午
  為陽貴，寅為陰貴」, which is `guiren: chou` in prose; and 「若運定卯辰巳午未申
  六時者，即以貴人乘其陽貴；運定酉戌亥子丑寅六時者，即以貴人乘其陰貴」, which
  is `zhouye: branch`.

《御定六壬直指》, 卷上 起例, leaves 七 and 八, series pp. 8–9:

- **起貴人定十二天將法** opens on the verse 「甲戊庚牛羊，乙己鼠猴鄉，丙丁猪雞
  位，壬癸蛇兔藏，六辛逢馬虎，天乙貴人方」 and then gives a verse to each half
  of the day — 陽貴 「庚戊見牛甲在羊，乙猴己鼠丙雞方，丁猪癸蛇壬是兔，六辛逢虎
  貴為陽」, 陰貴 「甲貴陰牛庚戊羊，乙貴在鼠己猴鄉，丙猪丁雞辛遇馬，壬蛇癸兔屬
  陰方」 — and the hours, 「正時自卯至申用晝貴，即陽貴；自酉至寅用夜貴，即陰
  貴」.
- **十二月將躔次之宮** names each palace with the 氣 after which the Sun stands
  in it: 「亥為娵訾，雨水氣後」 through 「子為元枵，大寒氣後」, twelve 中氣.

**So `guiren: wei` has a holder, and it is an imperial one.** The table this
engine computes under that value, which stands 甲 apart and splits the pairs
the plain verse keeps together, is the 直指's two verses seat for seat: set
against them stem by stem, all twenty agree. This section said on its first
writing that nobody was named for the value; that was true of the register and
not of the shelf. **It has a second text since 2026-10-07 and the row is rung
2**: 《協紀辨方書》卷七's 起例 for 天乙貴人 seats the same twenty, derived from
the 干德 and its 合 rather than recited — § "The twelve hours of a day, which
卷七 states".

**`zhouye: branch` moves from rung 5 to rung 2.** It stood on 《大六壬精解》
alone. Two transmitted texts now state the same six hours for the day and the
same six for the night, neither citing the other nor cited by the 精解's list
of the works it draws on.

**`yuejiang: zhongqi` and `guiren: chou` gain the same two holders**, and move
no rung.

**What the two did not carry.** Neither gives the twelve generals a phase: the
直指's leaf lists them in order, 一貴人 to 十二天后, and its 天干所屬 and 地支所屬
give phases to stems and branches only. And 《六壬經緯》 has no juan of 神煞
where this register expected one: its 卷之二 is 定式, the boards day by day,
and its 卷之三 is 格局, each by its own 目錄. Neither of the two sections located for
the five phases of the 十二天將 registers them; 《六壬大全》卷二 does, read on
2026-10-30 (§ "The phases of the twelve generals, read in 《六壬大全》卷二").

**Two refused values have no holder.** `yuejiang: jieqi`: the 精解 prints the
節 beside the 氣 for every month and does not endorse it. `zhouye: solar`: the
精解 names an older practice in one sentence and joins two different risings in
it; 程樹勳 reports the Sun's as a practice; the 《大六壬心鏡》 states the stars',
which is a rule with an author and not the one this value names.

**Recorded, with no parameter.**

- **The 末傳 of a 伏吟 as 陳公獻's case 39B1 has it**, 卯子卯: § "The 720 boards,
  read in two works".

### Where day parts from night, and 涉害 by depth alone: 《大六壬心鏡》 and 《壬學瑣記》

Read on the plate on 2026-12-24: the leaves named here and no others.

**《大六壬心鏡》** (`liuren-xinjing.pdf`, 徐道符 of the Tang, collated by 鄭天民 in
1814, 程樹勳's copy) states the limit. Pp. 119–120, the original note under 貴人旦暮:

> 用晝夜長短分旦暮。甲戊庚日旦用大吉…暮用小吉…每以星沒為旦，星出為暮，看貴人落地
> 盤宮位，順逆行之。

**The day opens when the stars set and closes when they come out**: dawn and
dusk, and not the Sun's rising and setting. That is the 星之出沒 the 精解 named
beside 日之出沒, with a text and an author. **《壬學瑣記》**
(`renxue-suoji.pdf`, 程樹勳, preface of 1881), sheet 5 to 7, reports two practices,
「或以日出為旦用陽貴，日入為暮用陰貴；或以卯至申時用陽貴，酉至寅時用陰貴」, and takes the
心鏡's note for the first, 「則以太陽出入為準可知矣」. He quotes its opening clause
and not the sentence on the stars. So what `zhouye: solar` names, sunrise, still
has only a report, and the attributed rule is another one: how far under the
horizon the Sun stands when the stars go is not said, and 《景祐六壬神定經》's two
and a half 刻 is the one figure held.

**The 心鏡 orders 涉害 by depth and then by the day**, p. 41:
「涉害最深為用始。有時涉害比相似，剛看日上柔支起」, and its note, 「涉害復等，剛日以日上，
柔日以辰上為用」. There is no step of 孟, 仲 and 季, which `depth` takes before that
tie. **It is a third order, `shehai: depthDay`, on the user's word of the same
day.** Over the 1 380 涉害 boards of the space it opens 216 otherwise than `palace`
with the start left out and 276 with it counted. From `depth` it parts on twelve,
one figure under the twelve 月將: a 甲辰 day whose count leaves 寅 and 子 level,
where `depth` takes 寅 for its 孟 and this takes 子 for the stem's side. With the
start counted there is no such tie and the two are one. The note says nothing of
the start, so `shehaiFrom` is asked inside both. No case is worked there: the
sentence is what the value stands on.

**程樹勳 turns the general at the 中氣**, sheet 5: the older books part by days
「然總在中氣之後」, having used mean terms, and 「太陽即於交中氣日時過宮，便換月將，此正合天
之妙」. That is `yuejiang: zhongqi`, whose holder he is, and against `jieqi`, which no text
read holds.

Last checked 2026-12-24.

### The order of 涉害 and what it counts, read on the plate

Read on 2026-10-30, on four plates and one collation. Until that day the
register held that «no text or manual is named for either order as its own».
Each order now has a holder, and they part on one board in five of the 1 380
涉害 boards.

**Depth first is 《六壬視斯》's**, which 葉悔亭 (Qing) wrote and the 精解
transcribes. 《大六壬精解》 p. 1 (pdf 21), read on the plate, says that the
section on the three transmissions is that work's whole: 「"三傳起例"即"宗門
九課入式起例"一節之歌、釋則全部錄自《六壬視斯》，但在某些地方加入了必要的按語」.
Its 編著採用書目 names the copy as the 民國元年 上海江東書局 印本. The rule at
pp. 10–11 (pdf 30–31), read on the plate: 「各就所克之處，由地盤涉歸本家，以受
克多者為用。如受克俱多，則以在地盤四孟上者為用。如無孟，則取仲上者。如又俱相等，
則陽日取干上神，陰日取支上神」. Depth decides, and the palaces break a tie.
The worked case, 正月丁卯日丑時亥將, counts 丑 on 卯 at two (卯, and the 乙
lodged at 辰) and 亥 on 丑 at six (丑, 辰, the 戊 at 巳, 未, the 己 at 未, 戌),
and opens 亥, which stands on a 季 against 丑's 仲. It is the bench's failing
涉害 case, and it fails because the engine follows the other order.

**《六壬大全》卷五 holds depth first under three names of its own**, read on the
精校本's page (pdf 128–131) and collated against the 卷一到十 typesetting
(pdf 48–50, on its text layer: that file's font renders as boxes). The
課體's own article: 「不論孟仲季，比用止取涉度害克位之最深者，故名涉害」, and the
same 丁卯 case worked to 亥 under 「若論仲季」. The 《訂訛》: 「以涉害深者為用」,
then 見機 「涉害俱深則四孟上神發用」, 察微 「無孟則取仲上神發用」, and 綴瑕,
亦名復等, for a tie that survives both. The 《觀月經》's note on 甲辰日亥將卯時
takes 子 on 辰 at four over 戌 on 寅 at two, 「用戌者非也」. The 《袖中金》: 「遇地
所克深多者，即起用傳。若所克俱多，先取孟神，如無，即取仲神」. The same juan
quotes one dissent and keeps it without following it: 「尉山人云：上克下，取天
盤孟仲為驗，存之」. That one asks the 天盤 and only for an 上剋下 board, so it
is neither of the two orders here.

**Palace first is 陳公獻's**, in his 增注 to the 《大六壬九天玄女指掌賦》, read
on the plate of `liuren-zhinan.pdf` sheet 18: 「涉害取地盤孟仲季發用，涉四孟乃
見機課，涉仲季乃察微課是也。涉害比用復等，則剛用日，柔用辰」. That sentence
grades by the earth palace and counts nothing, and so does the engine since
2026-12-29. Depth inside the group is what the two runnable references do, and
no text read holds it. The web transcription the `shushu` skill quoted for him,
「先以寅申巳亥上乘之神為用」, was not found on sheets 14 and 18; it may stand
elsewhere in the 指南, and the sentence above is the one read. Sheet 14, the
《心印賦》's own line 「涉害之深者曰見機」, names the deep case and states no
order.

**The two verses are the same line read two ways.** The 精解 prints 「涉害由來
是本家，路途多克最堪夸。孟深仲淺季無取，復尋柔辰剛日查」, and the 大全 卷一
「涉害行來本家止，路逢多尅為用取，孟深仲淺季當休」. Both works gloss
「孟深仲淺」 in prose as the tie-break after depth. The engine read it as a
grouping that comes before depth. A verse does not settle which, and each
order is now held by the prose of a named work.

**What is counted is three questions, and the texts settle two of them.**

- *The lodged stems.* The 視斯 and the 大全 both count a stem lodged at a
  palace passed (乙 at 辰, 戊 at 巳, 己 at 未), and so does the 金匱玉衡經's
  case through 盧央 (`texts/rules/LR-04.md`). The engine counts branches only.
- *Which way the control runs.* On an 上剋下 board the candidate's count is
  what it controls on the way, and on a 下賊上 board what controls it. The 精解's
  今按 at p. 15 says so: 「其為上克下，應以上者查所克地盤之神。其為下賊上，應以上者
  查受克於地盤之神」. So does the 大全's 庚子 case, 午加庚 counting 酉 and 辛,
  without the note. The engine always counts what controls the candidate.
- *The starting palace.* Here the texts part. The 視斯 counts the palace the
  candidate stands on (卯 for 丑, 丑 for 亥), and so does the 金匱玉衡經
  (寅 for 辰 on 寅). The 大全's article, its 訂訛 and its 觀月經 start one
  palace on (one and five for the same 丁卯 case).

**Measured over the whole space**, by
`texts/liuren/jingjie-shehai/scripts/variants.mjs` against the built engine.
The script's copy of the engine's order reproduces the engine on all 1 380
涉害 boards. Then:

| order | count | boards opened otherwise than the engine |
|---|---|---|
| palace first | the engine's, the 大全's or the 視斯's | **0** |
| depth first | the engine's (branches only, by what controls) | 192 |
| depth first | the 大全's (lodged stems, by kind, start excluded) | 204 |
| depth first | the 視斯's (lodged stems, by kind, start included) | 276 |

**The engine's column counts depth inside the grade**, as it did until
2026-12-29; § "The 720 boards, read in two works" has the figures since. The
count could then be changed without moving one address. Under depth
first the starting palace parts the 大全 from the 視斯 on 72 boards. The
cases each text works open as the text has them under its own order: 丁卯
and 甲辰 to 亥 and 子 under depth, which the engine opens 丑 and 戌. 庚子,
庚午, 戊辰 and 甲午 open alike under every row.

**So it is a divergence between practitioners, and it is a parameter**,
built on the user's word on 2026-10-30. `shehai` has two values: `palace`,
the default, held by 陳公獻, and `depth`, held by the 視斯, the 精解 and the
大全卷五. Inside `depth` a second axis, `shehaiFrom`, takes the starting palace:
`next` is the 大全's and the default, `seat` is the 視斯's. The count the texts
agree on, the lodged stems and the direction of the control, is the engine's
under both values. It moved no board under `palace`, and the six canonical
boards and every 涉害 board of the space open as they did. The engine under
each value was held to `variants.mjs` over the 1 380 boards, and it opens
every one alike under all three readings. The bench lays the 精解's cases by
the 精解's school, so its 丁卯 case agrees.

**Where the two programs are called witnesses above, they are read as
checks.** «Where two disagreeing witnesses agree, that is the transmitted
board» was written of `kinliuren` and `liuren-ts-lib`. What their agreement
establishes is that the nine rules of 《六壬大全》 were transcribed the same
way three times; whose those rules are is that book's, and is said here.

### 陳公獻's cases, read for the noble and the day's cut

Read on 2026-10-30, after phase 78, because `shehai: palace` is held by
陳公獻 alone, and until he was read for `guiren` and `zhouye` a default 六壬
board named no text for its whole combination. His 《大六壬指南》
(`liuren-zhinan.pdf`) states neither. The 心印賦 增注 on sheet 6 gives the
月將 and stops. The 指掌賦's commentary on sheet 8 names the noble's places
and not its seat by stem, though it calls 丑 the noble's 本位 and 未 the
night noble: 「貴人居丑曰升堂，乃本位屬己丑故也」, 「貴人居未曰列席，蓋未乃
夜貴，二貴相會」. 卷五's 位圖, sheets 70–73, tabulates thirty-odd 神煞 by stem,
branch, month and year, and the noble is not among them. These were read on
the plate. The OCR located them and was not trusted for a negative.

**What the book does have is 卷四: 125 worked cases**, sheets 37 to 68, each
dated by day and hour and each printing the whole board — the heaven plate
as a square, the four lessons and the three transmissions, every one with
its general. A case therefore shows where its author seated the noble. Four
readers transcribed them to a brief, a sheet range each, and
`texts/liuren/zhinan-cases/scripts/compare.mjs` lays each case's day, hour
and 月將 (read off the square) under both verses and both halves of the day.
Every square was checked against lesson 1 before anything was compared.

**The verse is `chou`'s, without exception.** The two verses part only on
甲, 乙, 丙, 辛 and 壬, where each swaps a stem's day and night seats. On those
stems the book has 45 cases at a day hour. Every printed general fits `chou`
in 41 of them and `wei` in none. Each of the other four misses `chou` by a
single general, where `wei` misses by up to seven. A day hour never takes the
night seat: 85 of 85 by day, on every stem, fit the day seat once the six
single-general slips are set aside.

**The night is not cut as consistently.** Of the 31 night-hour cases that
fit one seat, 21 take the night seat and 10 take the day seat, at 丑 (three),
寅 (three), 酉 (two) and 戌 (two). 50B1 says so in its own words at a 戊戌 hour
of 二月: 「蓋因亥貴作官星臨支」, 亥 being 丙's day seat. No rule tried
separates the ten from the twenty-one:

- *The sun.* 50B1 is a 戌 hour under 將卯, between 霜降 and 小雪, and 40B1 a
  寅 hour under 將巳, before 秋分. Both are dark. 63B2 and 65T1 are at 丑,
  which is dark in every season.
- *The noble kept off 辰 and 戌* (天羅地網). In five of the ten the night seat
  would have stood over 辰 or 戌, and in the other five it would not. And 37B1
  keeps the night seat over 辰.
- *The season by the 月將.* This comes nearest without being a rule. Nine of
  the ten fall under 將申 to 將巳, from 小滿 to 秋分, and so do four of the
  twenty-one. Of the night cases in that stretch, nine take the day seat and
  four the night seat; outside it, one against seventeen. No text on the
  shelf states a summer reading of the night, and an hour of 丑 is not lit in
  summer either.

59B1 is one board printing both halves: lesson 3 puts the noble on 酉, the
night seat, while the transmissions and the prose follow the day seat
(「神后蛇鬼臨干發用」). Its square and lessons are those of 47B1, an hour
earlier and three weeks before, which suggests a board copied and half
corrected.

**The transmissions, measured for nothing and found anyway.** Under the
engine's defaults the three transmissions agree with the book's in 121 of
the 125 cases. Two of the four are misprinted days that the board itself
corrects. 58B2's lessons stand on 癸未, where its date line prints 丁亥. 60B2's
generals and lessons are a 丙午 day's, where it prints 戊午, and the two stems
lodge alike at 巳. Read so, both agree. The third, 39B1, is a
伏吟 whose 末傳 returns to the opening (§ "The 720 boards, read in two works").
The fourth, 50T1, is an 八專 board
that prints two generals on 卯, which no board can carry. **Two of the cases
part `shehai: palace` from `depth`**, 49B1 and 51T1, and both open as
`palace` opens. That is 陳公獻's practice agreeing with his own 增注.

**What this establishes, and what it does not.** The cases are a practice
read off boards, and the 指南 states neither verse nor cut. On 2026-10-15 the
user declined to treat a practice induced from a table as a rule (the 太乙
test of a count by its digits). **For a run of worked cases unanimous on the
question, the user's word of 2026-10-30 is that it makes a holder**, so
陳公獻 holds `guiren: chou` and `zhouye: branch`, in `parameters.ts` since
2026-10-31 (0.43.0). He already held `yuejiang: zhongqi` and `shehai: palace`,
so a default 六壬 board is laid whole by the 指南 and its transcript says so.
Recorded as found:

- `guiren: chou` is 陳公獻's practice on every day-hour case that can tell.
  It already stands on four texts that state it.
- `zhouye: branch` is his practice by day without exception, and two times
  in three by night. What he holds is `branch`, with a minority of nights,
  most of them between 小滿 and 秋分, read by the day seat, which no value
  names and no text states.
- `shehai: palace` holds on both of his boards where it is at issue. Being
  the same author, that is a single text checking itself: its row moves from
  rung 5 to rung 4, and to rung 2 with the 《六壬經緯》.

### The 720 boards, read in two works

Read 2026-12-29, on the plate, when the art was put to its texts a second time.
A day and the turn of the plate make 720 boards, and two works of the
故宮珍本叢刊 第419冊 print them all.

- **《六壬粹言》** (劉赤江, 1826), 卷首 圖說, leaves 二 to 十二: a table a stem, twelve
  cells to a table, the days and their three transmissions in each. All of it
  was transcribed before the engine was asked. The transcription is
  `packages/core/test/cuiyan-720.txt`.
- **《六壬經緯》** (毛志道), 卷之二 定式: every board drawn, twelve to a day. Its
  sixty 返吟, the twenty-three boards that part `palace` from `depth`, and the cells
  where the 粹言 slips were read, and the rest was not. Its 卷之一, leaves 五 to
  七, states the rules in prose.

**The engine agrees with the 粹言 on 713 cells of the 719 it prints**, and the
other six are the plate's slips, with a seventh it leaves out. The 經緯 prints the
engine's transmissions on all seven. Six are days set over the wrong column or
dropped, on 辛 and 己 days. The seventh, 甲寅 under 亥, exchanges two characters,
and the 粹言's own 庚申 under 亥 is printed right.

**Two boards were wrong until that day**, the 返吟 of 戊辰 and of 戊戌. The engine
opened 亥巳亥 and four works print 巳亥巳: the two tables; the 畢法賦's rule 90 in
《六壬大全》, 「戊辰日返吟，三傳巳亥巳」, whose rule 93 names both days among those
people open wrongly; and 陳公獻's case 42T1, a 戊辰 day at 辰, whose judgement
rests on it, 「戊日返吟，是德入天門發用」. The two programs both give 亥巳亥. Two
programs agreeing had been called the transmitted board, and here they are not.

**The cause was a count no text makes.** Under `palace` the engine graded the
candidates and let depth decide inside the grade. 陳公獻 counts nothing, and the
經緯 says what comes next: 「先取寅申巳亥位上為初傳，如無寅申巳亥所乘，則取子午卯酉位上
為初傳。或俱是寅申巳亥所乘，或俱是子午卯酉所乘，陽日干則取干兩課屬日中先見之時為初傳，
陰日干則取支兩課」. The grade leaves a tie on three boards of the 720. 戊辰 under
子 goes to the stem's side, 子未寅, as printed. On the two 返吟 both candidates
stand on that side, 亥 on 巳 and 巳 on 亥, and the hour seen first in the day is 巳.
Reading 「日中先見之時」 as the order of the hours is this register's; what it
gives is what four works print, and the 析義 on 戊戌 alone (the section below). The works that count depth say 「干上神」, the
seat over the stem, and print no table, so `depth` and `depthDay` still open 亥
there. The 大全, which holds `depth`, parts from its own count on that board.

**`shehai: palace` gains a holder and goes to rung 2.** On the twenty-five boards
that part it from a count of depth the 粹言 opens as `palace` opens every time,
and the 經緯 on every one. The 大全 is not of one mind: beside the cases it works
by depth, its boards of 庚辰日午時辰將 and 庚午日寅時子將 print 午辰寅, which only the
grade gives. Over the 1 380 boards of the space `palace` parts from `depth` on 228
under `next` and 300 under `seat`, and from `depthDay` on 240 and 300.

**The 末傳 of a 返吟 is taken two ways, and it is `fanyin`**, a parameter on the
user's word of 2026-12-29. `shang`, the default, takes the seat over the 中傳, which
is the opening again. The 經緯 and the 粹言 print it of all sixty days, 陳公獻's case
46T2 of a 丙子 day, 午子午, and the 畢法賦's rule 90 in the 大全 has the first and the
last meet, 「初傳與末傳、初中末往來交互」. `xing` takes what the 中傳 punishes. The
《御定六壬直指》卷上, leaves 四 and 五: 「先冲後刑中共末」, 「中傳所刑者是末傳」, 「中若自刑復
冲行」. The 《六壬視斯》 in 《大六壬精解》 p. 21: 「返吟有克克初生，理取先冲而后刑。次傳如在
自刑上，須求破法是原因」, and in prose, 「初冲為中，中刑為末。如中自刑，末亦取冲」. The two
verses open on one line and may have one ancestor; each work states the rule in a
prose of its own. The 精解's editor notes the other, 「一說返吟有克，以克取初傳，初上為中
傳，中上為末傳…可從」, so that work holds both. No worked board of either work falls on
a day that tells. `xing` moves the 末傳 on eight days: 丙子, 壬午, 戊子, 丙午, 壬子 and
戊午 from 午 to 卯, 癸未 and 癸丑 from 未 to 戌. Under `depth` and `depthDay` 戊辰 and 戊戌
make ten.

**The 伏吟 of the six 乙 days is another question, and it is `fuyin`**, built the
same day. They open on 辰, which punishes itself. `zhi`, the default, crosses to the
day's branch and takes what it punishes: the 大全 卷五 and the 經緯 卷一 list the six
days, the 粹言 prints them, and 陳公獻's case 39B2, 乙酉, has 辰酉卯. `chong` takes the
opening's 冲 and then its 刑, 「六乙還從辰戌未」, the 直指's verse and its note, which
gives the other as a practice beside it, 「又有中傳取支，末傳取刑者」. **It has one
holder.** The 視斯's verse has the same line, 「六乙便尋辰戌未」, and its gloss the
other rule, 「如初自刑，則取支上神為中，中刑為末」, so it is not counted. The same verse
gives 壬辰 and 壬午 as 亥巳申 against the 精解's own worked 壬辰, 亥辰戌. The 大全
卷五, the 經緯, the 粹言 and the 析義 have 亥辰戌 and 亥午子, so that line is one verse's
reading and closed.

**The 冲 where a 伏吟 comes back to its opening** is stated by the 大全 卷五 and the
經緯 卷一 and printed by the 粹言: 卯子午 on 丁卯, 己卯 and 辛卯. All sixty days of the
大全's list and of the 經緯's agree with the engine. 陳公獻's case 39B1, 辛卯, has
卯子卯, which no other work read prints: a reading of one case, and closed.

**A 比 that is not the polarity.** The 畢法賦's rule 93 opens 甲辰 under 戌 on 子 and
甲戌 under 辰 on 子, because 「甲木與子水比和」: the candidate akin to the day in its
phase, where 比用 asks for its yin or yang. Both tables open 戌午寅 and 辰午申, as
the engine does. It is the test the 大全 卷五's note under 比用 names on six days.

**The noble by night.** The boards the 大全 prints with their generals seat the
noble by `chou` at every day hour that can tell, and by night mostly so. Five
take the day seat at a night hour, one saying so, 癸酉日酉時, 「又為日貴」. It is
the practice found in ten of 陳公獻's nights, and no text read states a rule for it.

Last checked 2026-12-29.

### The 720 boards of the 析義, and two rules of the 心鏡

Read 2026-12-29 on the plate, after the user asked whether the shelf could settle
what the section above left parted.

**《御定六壬直指析義》 draws every board**, one to a 課, series pp. 65 to 424 of 第417冊:
`liuren-zhizhi-xiyi-gugong.pdf`, series page + 4. The first 課 of a day is its 伏吟
and each next one turns the plate a palace back. The transmissions of 718 were
transcribed before the engine was asked, and the transcription is
`packages/core/test/xiyi-720.txt`. The two missing, 丙寅's third and fourth, are on
series p. 78, whose image is damaged in the file held. Twenty-six boards, the ones
in question, had been looked at an hour before, so those were not read blind.

**The engine agrees on 713 of the 718.** Of the other five two are slips the page
itself corrects. 丙子's twelfth prints 寅辰卯 beside 「三傳寅卯辰」. 丙辰's fifth prints
子辰申 where its own four lessons seat 申 over 子.

**Three are meant**, since the commentary reads the opening printed:

| board | the 析義 | the engine | what the page says |
|---|---|---|---|
| 辛卯, third | 亥酉未 | 丑亥酉 | 「亥乘遁丁發用」. It is what every count of depth opens |
| 戊辰, seventh | 亥巳亥 | 巳亥巳 | the reading the four works of the section above part from. On 戊戌, the same figure, it prints 巳亥巳 as they do |
| 丁亥, fifth | 卯亥未 | 未卯亥 | 「未與卯俱四剋，但未為孟上神而又先見，故此課亦有用未發用者」: it counts the two level, opens on 卯, and reports the engine's opening with its reason |

**So it goes by the grade and is no holder of it.** Of the twenty-five boards in the
718 that part the orders of 涉害 it prints `palace`'s opening on twenty-three, and
seventeen of them no count of depth gives. On the other two it prints the count's, and
on 丁亥 it counts aloud. It states no rule in the pages read, and `shehai` keeps its
holders.

**The transmissions of 返吟 and 伏吟 are the defaults' in it, all of them**: the eight
days that tell `shang` from `xing`, and 辰丑戌, 辰亥巳, 辰酉卯, 辰未丑, 辰巳申 and 辰卯子 on
the six 乙 days. It is bound after the 《御定六壬直指》 and named for it, whose 卷上 states
`xing` and `chong`. So the work that explains the 直指 does not lay its boards by
those two rules. Both stay attested by the verse and its note.

**《大六壬心鏡》 states both defaults** (printed pp. 45–47). 返吟第八: 「次傳還與初神對，
末將却來初上居。來去相冲初共末」, with 辛巳 worked, 巳亥巳; its note sets beside
it a 經 that says 「先刑後冲以為末」 and does not speak of the two meeting. 伏吟第七: 「用神當自刑，次傳還與日
辰并，次傳刑取將為末」, with 乙丑 worked, 辰丑戌, and 「次傳更復自刑者，從此冲取末」. It
gives the 返吟 without a control to six days, 丁丑, 丁未, 己丑, 己未, 辛丑 and 辛未, as the
大全 卷一 and the 經緯 do.

**The 比 of phase has a name on it.** On 甲辰's fifth the 析義 prints 戌午寅 and says
「邵南此卦取子水比日發用」: 邵南 opened this board on 子, akin to the day, which is the
畢法賦's rule 93. On 甲戌's eleventh it prints 辰午申 and says nothing of it. It is a
practice reported of one man on one board, and `biyong` stays the polarity.

Last checked 2026-12-29.

### The phases of the twelve generals, read in 《六壬大全》卷二

Read on 2026-10-30, after phase 79, in both typesettings held:
`liuren-daquan-jingjiao.pdf` on the page (pdf 40–52) and
`liuren-daquan-juan01-10.pdf` on its text layer, its font drawing as boxes.
The transcription is `texts/liuren/daquan-juan02-tianjiang/README.md`.

**卷二 gives every general a 家 and a phase, and the phase is always the
家's.** Each 論 of the 十二將釋 opens on the general's place before or behind
the noble and its 家:

| general | 家 | phase | | general | 家 | phase |
|---|---|---|---|---|---|---|
| 天乙貴人 | 己丑 | 土 | | 天后 (後一) | 壬子 | 水 |
| 螣蛇 (前一) | 丁巳 | 火 | | 太陰 (後二) | 辛酉 | 金 |
| 朱雀 (前二) | 丙午 | 火 | | 玄武 (後三) | 癸亥 | 水 |
| 六合 (前三) | 乙卯 | 木 | | 太常 (後四) | 己未 | 土 |
| 勾陳 (前四) | 戊辰 | 土 | | 白虎 (後五) | 庚申 | 金 |
| 青龍 (前五) | 甲寅 | 木 | | 天空 (後六) | 戊戌 | 土 |

The two typesettings agree on all twenty-four cells. Where they part, the
text settles it: the 卷一到十 puts 天后 「前一」, and the 總論 counts 「一后」
among the five behind. 《大六壬精解》 prints the 總論 and the 論 of these
generals in the same words (its p. 248 on), so it is a copy of the 大全 here
and no second witness.

**An independent text carries the same phases for eight of the twelve.** The
奇門秘訣's 八神所屬, 《御定奇門大全》卷四十七 sheet 1086 (§ "The phases of the
eight spirits"), names its spirits as these generals and gives 天乙貴神 土,
螣蛇 巳 火, 太陰 酉 金, 六合 卯 木, 白虎 申 金, 玄武 子 水, and in its 「一本作」
notes 勾陳 土 and 朱雀 火. Every phase agrees. 玄武 is seated on 子 there and
on 癸亥 here, which is the same water. 陳公獻's 增注 to the 《指掌賦》 (sheet 28
of `liuren-zhinan.pdf`, read on the plate) reads 六合 and 玄武 together as the
hexagram 屯, 「六合屬震，玄武屬水，水雷屯」, calls the dragon 「東方」, and on
sheet 29 makes the tiger worse where metal is strong, 「金旺虎愈旺」: the same
phases again, used for an image and not set against the day. 青龍, 天空,
太常 and 天后 rest on the 大全 alone, each checked by its own 家.

**The same 總論 says the phases are not what a practitioner relates**:

> 凡壬課吉凶系於天將，五行雖各有所屬，而用者專取天盤乘神決之。如貴人屬土，若乘亥子則屬水矣，生克皆以水論。

Each general has its phase, and whoever reads the board takes the 生剋 from
the heaven-plate branch the general rides: the noble on 亥 or 子 is water.
That is what the lens already does: it relates every branch of the heaven
plate and keeps the generals by their kind. So the engine's behaviour has a
holder in the text that gives the table, and the generals stay uncoloured on
the drawing for that text's reason, as the 八神 do on 奇門 under every value
of `spiritPhase`. No text read relates a general to the day by its own phase
in 生剋. A value doing that would be a parameter beside the 大全's practice,
and it waits on a holder. **With the branch it rides is another matter**, and the
大全 itself reads that by the general's phase: the next section, read 2026-12-25.

**Not weighed.** The 總論 calls the five before the noble 「水、火、土之神」,
where their own lines give 火 火 木 土 木; both typesettings and the 精解 print
it so. 青龍 is called 「水木神」 on its own page, which may be what the 水
stands for.

**What moves.** The row «the five-phase assignments of the 十二天將» leaves
rung «—» for rung 4: eight of the twelve stand on two independent texts and
four on the 大全's own 家, and the row takes the weaker. Nothing in the code
moves.

### 內戰 and 外戰: a general and the branch it rides

Read 2026-12-25 on the page of `liuren-daquan-jingjiao.pdf` (pdf 44, 209, 265;
266 in its text layer), 卷十's definition collated on the text layer of
`liuren-daquan-juan01-10.pdf` (pdf 97).

**卷十's 殃咎課 defines both**: 「凡將克神為外戰，禍患易解。神克將為內戰，禍患難解」.
將 is the general and 神 the branch under it. 卷二's 六合論 has the same pair for
one general, 「六合附金，謂之內戰…附土神謂之外戰」: 六合 is wood, metal controls it
and it controls earth. So the phase set against the branch is the general's own,
its 家's, which the 總論 of the same 卷二 says a practitioner does not judge by.
**The work parts from itself, and the two are not rivals**: the 總論 is about how
a general stands to the day and the rest of the board, and this is about the
general and its own seat. The lens carries both, the first as every 生剋 on the
board and the second as two links of their own.

**The 畢法賦 works them, and the engine lays every case.** Its rule 86,
「將逢內戰所謀危」, gives a 格 to each general but one, by day, half and the branch
that opens the board: 六合 on 申 (癸巳, by day), 天后 on 戌 (丁卯, day), the noble on
卯 (the six 癸 days, night), 螣蛇 on 子 (丙辰, day), 朱雀 on 亥 (丁丑, night), 勾陳 on
卯 (丁丑, day), 青龍 on 申 (壬寅, night), 白虎 on 午 (丁亥, day), 太常 on 卯 (丁酉, day),
天空 on 卯 (丁丑, night) and 太陰 on 巳 (壬辰 and 壬戌, night). Seventeen boards, and in
all seventeen the 初傳, its general and the control are as printed. Under
`guiren: wei` thirteen are, so the cases were laid with the default's noble. Its
rule 85, 「初遭夾克不由己」, has the 初傳 controlled by the ground under it and by the
general over it: twenty-eight boards on the days it names, day and night, and a
外戰 on every one. A test holds both lists.

**One sentence does not hold.** Between 太常 and 天空 the rule says 「元武無內戰」, and
closes 「夫十一天將皆有內戰」. By the work's own definition 玄武, water, is in 內戰 on
any of the four earth branches, and it opens the board so on forty of the 1440
boards a day, a half and a turn make: a 甲子 day with 辰 on 子 is one. No reason is
given, and none is supplied here. The lens draws what the definition gives.

**Where it is drawn.** Wherever the drawing shows a general, on the ring and on
the transmissions; the lessons show none. The 殃咎課's 訂訛 keeps the names for
three transmissions alike, 「外戰者，三傳皆將克神。內戰者，三傳皆神克將」, where the
article and the 畢法賦 say them of one. The link is of one general and one branch,
and whether three make a course is not said. 夾克 is not named either: it is a
外戰 and a 賊剋 that the lens draws separately.

**What moves.** A row at rung 4: one work, with its own cases to check it.

**Leads, read in web transcription alone.** 《五行大義》卷五, 論諸神, gives all
twelve generals a phase, 「天一土將…騰蛇火將…朱雀火將…六合木將…勾陳土將…青龍木將…
天后水將…太陰金將…玄武水將…太裳土將…白虎金將…天空土將」, which are the
大全's twelve. A plate of it would take their row from rung 4 to rung 2, the four
that rest on the 大全 alone included.

### Which way the generals run, and the stem hidden under a transmission

Read on the plate 2026-12-24. The engine computed both and no row named either.

**The direction is stated alike by two texts that do not cite each other.**
《御定六壬直指》卷上, leaf 七 (series p. 8): 「貴人加於亥子丑寅卯辰六位則順行，加
於巳午未申酉戌則逆行」. 《六壬經緯》卷之一, leaf 九 (series p. 10): 「若貴在亥子丑
寅卯辰六位者，餘神依次左傳加臨；若貴在戌酉申未午巳六位者，餘神依次右傳加臨」, and
leaf 十 draws the two. The palace is the earth plate's. 《六壬大全》卷二's 天將總論
says the same by the two gates, 「地盤定順逆之序：順布者，則背天門；逆布者，則向
地戶」, 亥 and 巳, and 《大六壬精解》 p. 27 teaches the rule with a case each way.

**陳公獻's cases hold it without an exception.** His 125 boards print their
generals, and 117 of them fix the seat of the noble and the direction by
themselves, with no rule assumed: the 47 whose noble stands over 亥 to 辰 all
run forward, the 70 over 巳 to 戌 all run backward, and every one of the twelve
palaces is met, five times at the least. Of the other eight, seven print
generals that fit no single ring and one fits either way. The row is rung 2.

**The hidden stem, 遁干, has two rules, and the same texts name both.**
《六壬類聚》卷二, 論遁干 (series p. 301): 「課傳皆支神出見，而遁干之為吉凶伏藏，最宜
兼看。然遁法有二，有旬遁，有五子元遁」. The 畢法賦's rule 42, 尊崇傳內遇三奇, read
in the 《大六壬課經集》's woodblock (series p. 407) and in the 大全's 精校本 (pdf
252), which are two copies of one text: 「其法亦有二，有遁旬中之干者，有遁五子元建
之法者」, with cases of each.

| | Day | Transmissions as printed | The rule that gives them |
|---|---|---|---|
| 旬 | 己卯 | 丁丑 丙子 乙亥 | the day's decade |
| 旬 | 己巳 | 丁卯 丙寅 乙丑 | either |
| 旬 | 壬申 | 乙丑 丙寅 丁卯 | the day's decade |
| 旬 | 戊辰 | 丁卯 丙寅 乙丑 | the day's decade |
| 五子元 | 辛巳 | 甲午 庚寅 戊戌 | the count of the hours, from the day's stem |
| 五子元 | 己酉 | 乙亥 丙子 丁丑 | the same, run on past 亥 |

The engine opens all six boards, and prints the decade's stem on each: it
computes **旬遁** and only that. Two further places of the 畢法賦 use the decade,
丙申日's 末傳 寅 「遁壬水」 under rule 34, and the
格 明暗二鬼, 「支上神遁旬干作日干暗鬼」. 《大六壬精解》 p. 28 teaches the decade
alone. The row for 旬遁 is rung 2, the 類聚 and the 畢法賦.

**五子元遁 is recorded and not laid** (`docs/open-recorded.md`). It is no rival
school, since both texts hold the two together and rule 42 counts a board found
by either; it would be a second stem beside the first. One of its two cases
runs the count on past 亥 to 丙子 and 丁丑, where a day of its own opens at 甲子
and 乙丑, and no text read says when.

---

## 曆注 — the almanac's page, and the block its own source refuses

**The layer has one option and it is `shensha`.** `dayBoundary` and
`trueSolarTime` say how an *instant* is read and never reach here, because a
page belongs to a date and the same date is the same page for everybody who
opens it. `shensha` is not of that kind: it says which register was copied out,
which is a fact about the page rather than about the reader, and it is the
parallel of dunjia's `method`. Only `xieji` exists — what the 協紀 ratifies, cut
to the day and the bearing — and anything else is refused with
`OPTION_NOT_IMPLEMENTED` rather than quietly served this one. It travels in the
URL, in the MCP schema and on the CLI from before there is a second register,
for the reason `docs/parameters.md` gives: added later it would break every shared
address at once. **What `xieji` cuts to is 卷三 through 卷七 and not the whole
work**, which the section on 義例五 and 義例六 below states and bounds.

The layer dunjia was read beside. It arrives one block at a time; **建除十二神
is the first**, and it is the block whose one dangerous decision the source
turned out to state in a clause.

### The text

《欽定協紀辨方書》, 三十六卷, imperially commissioned in 乾隆四年 (1739) and in
the 四庫全書 — the one work of its kind that adjudicates between conflicting
rules and says which it rejects, 卷三十六 being a whole chapter of rejections
(辨訛). 卷四 義例二, under 建除十二神, quoting the 厯書
([Wikisource](https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷04),
[rev](https://zh.wikisource.org/w/index.php?oldid=787340)):

> 厯書曰厯家以建除滿平定執破危成收開閉凡十二日周而復始觀所值以定吉凶**每月交
> 節則疊兩值日**其法從月建上起建與斗杓所指相應如正月建寅則寅日起建順行十二辰
> 是也

Two rules in one sentence, and this engine implements both: 建 opens on the day
whose branch is the month's and the twelve run forward, and **the officer is
doubled at the 交節**.

### The doubling is not a second rule

「每月交節則疊兩值日」 reads like a special case and is not one. Nothing in
`almanac.ts` tests for it. The month branch advances on the same date the day
branch does, so their difference — which is the officer — stands still for one
day, and the doubling falls out of the day grain by itself. The `doubled` flag
is reported so that a reader who sees 執 twice can tell a doubling from a
mistake; it changes no arithmetic.

**What makes that work is the grain, and the grain is the decision.** The page
turns on the *date*: the whole of a 節's day belongs to the month the 節 opens,
where a month *pillar* turns at the instant the Sun reaches it. So a chart cast
at nine in the morning of a 節 striking at eight in the evening carries the old
month pillar and the new month's officer, and both are right about different
questions. Had this been built on the pillars instead, the doubling would have
had to be special-cased, and the special case would have been the tell that the
grain was wrong. The rule is 「疊兩**值日**」 — a rule that doubles a *day*
cannot be a rule about an instant.

The day itself is reckoned on **120°E**, as the lunar date is and for the same
reason: an almanac page is a published artefact, and the same instant carries
the same page in Rome and in Beijing. `dayBoundary` and `trueSolarTime` never
reach this layer. This is why the page prints its own ganzhi beside the
officer — in the 子 hours and before a 節 strikes it is not the chart's day
pillar, and a reader is owed the difference rather than left to assume it away.

### What it was checked against

`lunar-javascript`, the same independent implementation every pillar in this
project was verified against, over **every day from 2000 to 2039**:

| | | |
|---|---|---|
| officer and day pillar together | 14 600 / 14 600 | **100 %** |
| doubled days found | 480 | 12 a year, over 40 years |

Tier 2 — consistent with a common implementation — but with a tier-3 text
stating the rule the comparison could most easily have got wrong, which is a
better position than either alone. `liuren-ts-lib` exports a `jianChu` of its
own and is the second runnable witness when a second is wanted.

### The page held to the plate: 卷九's tables and the month tables

Read 2026-12-29 on the 內府 print, whole on the shelf since 2026-12-24. The
engine's tables had been written from the entries of 卷三 to 卷七, most of them
in a web transcription. The same book tabulates the same quantities again, a
column to a god, in 卷九, 立成, and lays them out day by day in 卷二十 to 卷三十一,
月表: sixty days to a month, each with its 吉神 and its 凶神.

**Every column of 卷九 the engine has a god for agrees with it, in every cell**:
the year gods over the ten stems or the twelve branches, the four virtues, the
神煞 of the day, the officers, the twelve gods of the days and of the hours, and
the four marks of the hours. 四絕 and 四離 are there as 「各前一日」. The columns
are transcribed in `packages/core/test/almanac-plate.test.ts`, which holds the
engine to them.

**What `lunar-javascript` parted on was its own.** Its residue on the 四德 and
the 神煞 had been measured in days and left unexplained. Counted as a month and
a day pillar it is forty names on twenty-seven of the 720 days of the 月表, and
each of those days was read: the plate prints what the engine lays and not what
the program does, forty times of forty. 己丑 of the tenth month alone carries
seven of them, a row that belongs to another day. One of the forty is a 四離 the
program gives to the 己丑 of the eleventh month, which is no property of a pillar. **And the program is a copy of the 月表**, so it checks
the transcription and is no second witness: its lists carry 觸水龍, 孤辰 and 小會
with the 月表, print 寶光 with it, and leave out what it leaves out.

**兵禁 is what it leaves out.** Thirty-seven days, those and ten more, were transcribed whole and
every name the engine has was asked of them both ways: they part on 兵禁 alone,
on the fifteen of those days that would carry it. The book gives it an entry and
a ring in 卷六, a column in 卷九 and its 忌 in 卷十, 「忌安撫邊境選將訓兵出師」, and
no day of the 月表 read prints it. Its fellows 兵福, 兵寶 and 兵吉 are missing from
the same days where they are due. No sentence giving the reason was
found, and none was looked for beyond the head of 卷二十. It stays, since 卷六 and
卷九 are what `shensha: xieji` names; an almanac printed from the 月表 will not
have it.

### 二十八宿值日 — the count, shipped without the doctrine

Its whole content is one number, and one number is what `almanac.ts` holds:
`(dayNumber + 11) % 28`, which puts 井 on 2026-01-01. Nothing about a date
enters it — the cycle counts days, so it crosses a 節 unbroken where 建除
doubles. The two blocks disagree about what a boundary is and both are right.

**The epoch is over-determined, which is why one reference suffices for it.**
Twenty-eight is four sevens, so a lodge keeps one weekday for ever, and the
tradition wrote that check into the names: the 金 of 鬼金羊 is Friday. An epoch
wrong by anything that is not a multiple of seven breaks all twenty-eight names
at once, and a test walks four hundred days asserting the lock.

Against `lunar-javascript`, over the same span as the officer:

| | | |
|---|---|---|
| lodge **and** its 七政 | 14 600 / 14 600 | **100 %** |

**The book that declines the count also pins it.** 卷三十六 辨訛, leaves 36 to 39
of the 內府 print, read on the plate on 2026-12-24 under 伏斷日 · 密日 · 裁衣日:
「一元甲子日起虛，二元甲子日起奎，三元甲子日起畢，四元甲子日起鬼，五元甲子日起翼，六元
甲子日起氐，七元甲子日起箕，七元既盡而甲子日又起虛」, four hundred and twenty days to
the round. A 甲子 day can therefore stand on those seven lodges and no others,
which fixes the count modulo four; and 「密日者乃房虛星昴四宿七政屬日」, the
Sunday of the week, fixes it modulo seven. Together they are the epoch, and no
program is in it. **The engine's 甲子 days fall on the seven, in that order**, and
its lodges meet the branch the 伏斷日立成 gives each. Which of the seven a given
甲子 opens is what the week decides; the leaf dates none.

**The 楊公忌 is another count.** The same 卷, leaves 48 and 49:

> 其術元旦起角宿，依二十八宿次序順數，值室宿之日即為楊公忌，不論月之大小，二十八日一
> 週，每月遞退二日，故正月十三、二月十一，以至七月初一、二十九，而終于十二月十九，凡十三
> 日。

It opens at 角 on every New Year's day and takes every month at thirty days:
the thirteen dates of the 立成 are that and nothing else. So it was never the
室 of the day's lodge, and laying the two together, which gives 2 of 78 over six
years, measures chance. The 協紀 rejects it for both reasons, 「今並非值日之宿，而强
以角宿起元旦，每年另起，不能輪轉」, and works the second: after a first month of
twenty-nine days the eleventh of the second is 危, and after two the ninth of the
third is 虛. Of the count itself the same entry is milder: 「夫以宿值日，亦如用甲子
紀日…每日一宿，自然順序，不用安排，以論趨避猶可說也」. Not computed: the book that
reports it disowns it. Last checked 2026-12-24.

### 十二神 — the block where the source does its own work

The one entry here whose rule the 協紀 did not inherit but **derived**, after
rejecting the two accounts it was handed. 卷七 quotes 曹震圭's derivation from
納甲 and calls it 荒唐不經; it quotes 邵泰衢's attempt to pair the twelve with
建除 and says it cannot work, since six of the gods are yang and six yin and
建除 has no such split — 徒多遁詞. Then:

> 今按司命即是子，勾陳即是丑，青龍即是寅，明堂即是卯，天刑即是辰，朱雀即是巳，
> 金匱即是午，天德即是未，白虎即是申，玉堂即是酉，天牢即是戌，元武即是亥。
> **其法以天罡加於建上**，視各神所臨之辰，神吉則吉，神凶則凶。

Each god simply *is* a branch, and the plate is turned by laying the 天罡 on
the 建. The 天罡 is the 厭對, the branch facing the 月厭, so it is `6 − month`;
laying it on the month branch turns the seated twelve by `month − 天罡`, and
`dayGodOf` is that in one line. The source works three months out in full and
all three fall out of it — 卯 and 酉 stand still (it calls that 伏吟), 子 and
午 turn half way (反吟), 寅 and 申 agree. **Those three worked months are the
test**, asserted from the text rather than from the reference.

| | | |
|---|---|---|
| against `lunar-javascript`, every day of 2000–2039 | 14 610 / 14 610 | **100 %** |

Those days meet every month branch with every day branch, all 144 pairs, so the
run covers the domain and the row stands on rung 1. Run again 2026-12-24.

**The valence travels; 黃道 and 黑道 do not.** Six gods carry 吉 and six 凶,
named and weighed in one line of 《神樞經》 as quoted there, which is exactly
the case `Pattern`'s valence was written for: an attribute of the god, fixed,
never of anybody's situation. What the engine does **not** repeat is the pair
of words usually used for it, because the same passage empties them:

> 又此司命以下十二神向以黄道黑道命之，今按黄道為日行躔度，無只以子午卯酉寅未
> 為黄道之理；若黑道之説葢不見經傳……然則此所為黄黑道云者，**亦即吉凶之别名
> 而非有深義**決矣。

A source that tells you its own vocabulary is a synonym has told you which of
the two to carry. And the 宜忌 in the same 神樞經 passage —
「所值之日皆宜興衆務」, 「皆不可興土功營屋舍移徙逺行嫁娶出軍」 — is advice and
stays where the officers' 宜忌 stayed.

**The god of 未 is 寶光 here, on the user's word of 2026-12-29.** The list calls
it 天德, which is also the virtue of the month, and an almanac's page prints both.
The same 卷 closes on the difficulty (leaf 十一 of the 內府 print):

> 又按三合旺氣曰天德，此黃道亦名天德，以無別為嫌。查天德黃道又名天對、明星，又名
> 寶光。天對名不雅訓，故取名寶光，以別於天德云。

The 月表 and the 立成 of the hours print 寶光; the 立成 of the months still prints
天德. The engine had carried 天德, `tiande`, and since 0.92.0 carries `baoguang`.

The 四庫 text writes 元武 throughout, avoiding the 玄 of the reigning emperor's
name. The god is 玄武, as the 六壬 board already has it.

### 年神 — thirty-three bearings, and why the number is a boundary and not a set

The other axis. A chart chooses an hour **and a direction**, and the 年神 are
what the almanac puts on the second — 卷三 describes each as 所理之地 or
所在之方, a bearing held for a year.

Thirty-three are implemented, seven of 卷八 (§ "歲祿, 小月建 and 大月建 of 卷八" and § "Six more bearings of the year in 卷八, and what of it stays out") and twenty-six of 卷三, which is all of it but one — the one being 日遊神, whose entry was empty in the copy read first and has since been read whole in another; § "What is not here" says what still keeps it out. Each of the twenty-six is one whose position 卷三 states outright and
completely, in its own entry, without leaning on a god defined elsewhere:

| | the source's words | |
|---|---|---|
| 太歲 | the year's own branch | — |
| 歲破 | 「太歲所衝之辰也……子年在午，順行十二辰是也」 | opposite |
| 大將軍 | 「常居四正之位而從歲君之後：寅夘辰歲……居正北，巳午未……正東，申酉戌……正南，亥子丑……正西」 | the cardinal behind the triad |
| 太陰 | 「常居太歲後二辰……子年則在戌，丑年則在亥，寅年則在子是也」 | two behind |
| 黃幡 | 「常居三合墓辰……寅午戌歲在戌，申子辰歲在辰，亥夘未歲在未，巳酉丑歲在丑」 | the 墓 of the triad |
| 豹尾 | 「常居黄幡對衝」 | opposite the 黃幡 |
| 喪門 | 「常居歲前二辰」 | two ahead |
| 弔客 | 「常居歲後二辰」 | two behind |
| 白虎 | 「常居歲後四辰」 | four behind |
| 病符 | 「常居歲後一辰」 | one behind |
| 死符 | 「常居歲前五辰」 | five ahead |
| 大煞 | 「子年在子，丑年在酉，寅年在午，夘年在夘，辰年又在子」, with 「申子辰三合為水，水旺於子」 | the cardinal the year's triad prospers in |
| 劫煞 · 災煞 · 歲煞 | 考原:「劫煞災煞歲煞是為三煞……三合五行絕胎養之位也」, with 李鼎祚's 「寅午戌煞在丑，巳酉丑煞在辰，申子辰煞在未，亥夘未煞在戌」 | the 絕, the 胎 and the 養 of the year's triad |
| 大耗 | 「太歲所衝為大耗」 | opposite, with 歲破 |
| 小耗 | 「常居大耗後一辰」, and 「舊歲破為小耗」 | five ahead |
| 歲枝德 | 「甲既在子則巳上必己，己甲之合也，其所合之神所居之枝」, landing where the entry then says: 「其辰又為死符，又為小耗」 | five ahead |
| 歲德 | 廣聖厯:「甲德在甲，乙德在庚，丙德在丙，丁德在壬，戊德在戊，己德在甲，庚德在庚，辛德在丙，壬德在壬，癸德在戊」 | **a stem**, from the year's stem |
| 歲德合 | 考原:「歲德合者，歲德五合之干是也：甲年在己，乙年在乙，丙年在辛……」 | **a stem**, the 五合 of the above |
| 破敗五鬼 | 厯例:「甲壬年在巽，乙癸年在艮，丙年在坤，丁年在震，戊年在離，己年在坎，庚年在兑，辛年在乾」 | **a trigram**, from the year's stem |
| 奏書 · 博士 · 力士 · 蠶室 | 「常居近歲後維方……初起於乾」, 「常與奏書對衝，如奏書在艮，博士在坤也」, 「在太歲之前隅」, 「與力士對衝」 | **a corner trigram**, by the year's quarter |
| 金神 | 「以年幹五虎元厯之逢庚辛及納音金之位者是也……故甲己年午未申酉為金神也」 | **several branches**, by running the year's months |

**Every one of those enumerations is asserted in `almanac.test.ts`**, from the
text rather than from an implementation — which matters here more than
elsewhere, because this is the one block of the layer with **no runnable
reference to speak of**. `lunar-javascript` returns a direction for 太歲 and
for none of the others, and 太歲 is the one that needs no checking, being
the year's branch by definition. So the evidence is tier 3: a text, quoted, and
its own worked lists reproduced. **The text states each of them twice**: 卷九
tabulates all thirty-three over the stems or the branches, the four corners, 金神
and 災煞 with the rest, and agrees in every cell. That is a text checking itself,
and the row stands on rung 4 since 2026-12-29.

What *is* checked against an implementation is the year the page belongs to.
The almanac turns its year at 立春 and gives the whole of that date to the new
year, as it gives the whole of a 節's date to the new month; `yearBoundary`
never reaches here, as `dayBoundary` does not.

| | | |
|---|---|---|
| the page's year, against `lunar-javascript` | 10 950 / 10 950 | **100 %** |

**The 三煞 are one rule and are taken as one.** They are also the entry where
two accounts in the same passage check each other: 考原 derives all three as the
絕, 胎 and 養 of the phase the year's triad belongs to, and 李鼎祚 enumerates
歲煞 alone by triad — the two agree on every year, and 歲煞「常居四季」 falls out,
since the 養 of any of the four phases is one of 丑辰未戌. **災煞 has no entry
of its own** in 卷三 and is carried anyway, because the passage states the rule
for all three at once; splitting a group the source states as a group would be
worse than the asymmetry, so the asymmetry is recorded here instead.

**Seats are shared on purpose, and the source states the principle twice.**
太陰 and 弔客 both stand on 歲後二辰. 卷三's 總論 raises exactly that objection
— 「然太隂之方又為弔客者何歟」 — and answers it: 「隂陽之義，美惡不嫌同位，各從
其所用耳」. It gives the geometry too: 歲後二位 and 歲前二位 always form a 三合
with the branch that controls or clashes with the 太歲 — 「太歲在午則後二辰前二
申，申與辰必暗拱子以尅太歲矣」.

The 歲枝德 entry says it again, in general terms, of a branch that is three
things at once: 「其辰又為死符又為小耗……然美惡不嫌同位，吉凶不嫌同名」. And
大耗 stands where 歲破 does. So four of the eighteen that stand on a branch share
a seat with another
and one branch a year carries three names. **The engine reports all of them, on
the one branch**, and a test holds each pair together across all twelve years.
A table that quietly deduplicated them would be reporting a tidiness nobody
transmitted — and the part that would resolve which name applies is the part
the same passage supplies and this engine refuses: 「死符為營塚等事所忌，小耗
為市易造作等事所忌」, which is 宜忌, an undertaking, a question somebody has to
have asked.

**Two the source itself gives up on.** 蠶室: 「其方位所在必有每歲蠶絲豐歉之占，
**而今不可考矣**」 — there was a divination in it and it can no longer be
recovered. 蠶命: the received table is set out and then disowned in three
characters, 「**此恐有悞**」, with a variant from 《萬全廣濟》 beside it. Neither
is here. A source that says where its own knowledge stopped is the reason this
one was chosen, and taking what it disclaims would be reading past the part that
makes it worth reading.

**The four corner gods are the one entry here that is derived rather than
enumerated, and it has a check.** 卷三 states each of the four as a relation —
the corner behind, the corner ahead, and the two opposites — and says where the
count opens, 「初起於乾」, but gives no per-year table. What supplies the table
is an enumeration of one of the four, quoted from 《萬全廣濟》 in the 蠶命
entry: 「亥子丑年未坤申，寅夘辰年戌乾亥，巳午未年丑艮寅，申酉戌年辰巽巳」, with
the worked case 「假如亥子丑年……蠶室在坤」. The derivation reproduces it on all
four quarters, and since the other three are fixed to 蠶室 by 對衝 and by
前隅 · 後維, one row checks all of them. 卷九 then enumerates the four outright,
read 2026-12-29, and gives the same.

**Not every seat is a branch, and the kinds are not converted into one
another.** 歲德 and 歲德合 are given as **stems**, keyed to the year's stem, so
that is what they carry. A 二十四山 compass does seat eight of the ten stems,
which would let a stem be reported as a direction — but it seats neither 戊 nor
己, and 己 is in the source's own table twice over. Any mapping would be this
file supplying the part the source left out, so `YearGodSeat` is a union and a
surface says which kind it has.

A third kind is a **trigram**, and it is reported as the palace it is rather
than as a compass point, because the source's word is 艮 and not «northeast».

A fourth is **several branches at once**, and it exists for one god. 金神 is not
looked up but *run*: lay the year's twelve month pillars by 五虎遁 and take the
branch of every month whose stem is 庚 or 辛, and of every month whose 納音 is
metal. Both are machinery this file already has and this document already
weighed — the month pillars against `lunar-javascript` over two centuries, the
納音 over 479 charts — so the only new thing is the selection, and the source's
one worked year checks it: 甲己年 comes back 午未申酉, which is what 卷三 says.

**日遊神 was unreadable and is not any more, and what keeps it out is now a
decision.** It is the last entry of 卷三 and its body is **empty** in the
Wikisource transcription — the heading is there and the text runs straight on
to the chapter's 總論 — which is why this paragraph used to say a printed
edition would settle it and none had been consulted. One had: the 華齡
typesetting on this shelf carries the entry whole at its p. 71, with the ring
diagram and a 附 鶴神圖 after it. 《歷例》: 「癸巳至丁酉日在房內北，戊戌、己亥日
在房內中，庚子、辛丑、壬寅日在房內南，癸卯日在房內西，甲辰至丁未日在房內東，
戊申日又在中，己酉日出遊四十四日」 — sixteen days indoors by quarter and
forty-four abroad, keyed to the day pillar and repeating on the sexagenary
cycle. Read on the plate 2026-08-30.

**It is still not computed, and for two reasons that are not «nobody states
it».** The first is that what the source hangs on it is 宜忌 — 「遊神所在之方，
不宜安產室、掃舍宇、設床帳」 — and the position without the advice is a
direction nobody asked for; the second is that 房內北 is not one of the seats
`YearGodSeat` has kinds for, being a quarter *inside a building* rather than a
branch, a stem or a trigram, so carrying it would mean a fifth kind. The source
is also candid that the rule has no account: 《歷例》 says 「其義未明」 and the 按
adds 「自來未有為之說者，然俗所遵信」, tracing it no further back than
明代承元《授時曆》. That is not the 蠶室 case — the 協紀 endorses the placement
and argues for it at length — so this is a quantity that **could** be carried
and has not been, which is a different state from one that could not be.

**Twenty-six, and 卷三 is otherwise read**;
some are stated only inside a discussion the source marks as one opinion among
several — 大耗 and 小耗 arrive inside a 「是亦一説也」 and are not taken on
that footing; and 羣醜 turns out not to be a seat at all but a condition, the
years in which 太陰 and 大將軍 coincide. Each needs reading one at a time,
which is what was done for the twelve above. The boundary is declared here so
that it is a boundary and not an accident.

**And nearly everything the source says about them is left behind.** The bulk
of each entry is 宜忌 — 「其地不可興造移徙嫁娶逺行」, 「所理之地不可興修」,
「不可嫁娶納奴婢進六畜及興造」. None of it travels. What remains is a name and
a bearing, which is exactly what this engine says of a gate or a star.

### 四德 — the first of the month gods

The layer's other half opens here. 卷四 says most of the 月神 are 建除 under
other names — 「凡月神之以十二辰起例者……今一以建除統之」 — so what is worth
adding are the ones that are not, and the four virtues are the first of those:
enumerated, important enough that every printed almanac carries them, and
reckoned from the month's branch rather than round the twelve.

| | the source's words |
|---|---|
| 月德 | 歴例:「正五九月在丙，二六十月在甲，三七十一月在壬，四八十二月在庚」, with 曹震圭's reason, 「寅午戌三合為火，以丙為徳」 |
| 月德合 | 「正五九月在辛，二六十月在己，三七十一月在丁，四八十二月在乙」, and 「即各以月徳所合之干為之」 |
| 天德 | 堪輿經:「正月丁，二月坤，三月壬，四月辛，五月乾，六月甲，七月癸，八月艮，九月丙，十月乙，十一月巽，十二月庚」 |
| 天德合 | 「正月壬，三月丁，四月丙，六月己，七月戊，九月辛，十月庚，十二月乙是也。**四仲之月天徳居四維，故無合也**」 |

**Four tables that are really two.** Each 合 is the 五合 of its own 德 and the
source says so, so the pair states the same fact twice and the second is a check
on the first. The 天德 of the four 仲 months is a **corner trigram**, not a stem
— which is why those months have no 天德合, and why no day can carry a 天德
there: 「所理之方」 is a bearing and 「所值之日」 is a day, and a trigram is only
ever the first.

**Against the reference, whose slips are named.**

| | | |
|---|---|---|
| 天德合 | 3 650 / 3 650 | **100 %** |
| 月德合 | 3 645 / 3 650 | 99.86 % |
| 天德 | 3 635 / 3 650 | 99.59 % |
| 月德 | 3 624 / 3 650 | 99.29 % |

`lunar-javascript`'s 吉神 list marks these on a handful of days the quoted tables
do not. Each is a cell of the 月表 miscopied, and the plate prints the engine's:
§ "The page held to the plate: 卷九's tables and the month tables".

**An error this comparison caught**, worth recording because it is the kind the
tests could not: the 天德 table was first entered with 癸 where the text has 庚
for the 丑 month. 天德合 fell to 98.4 % and 天德 to 98.0 % at once, and fixing
the one cell took 天德合 to 100 %. A table checked only against itself would
have kept it.

### 神煞 — what a day carries or does not

From 卷五, and they share a shape rather than a key: each is a quality a day
either has or has not, and what decides it is the month's branch, the season, or
nothing at all. They are the first entries under the `shensha` parameter of
`docs/parameters.md`.

| | the source's words | keyed to |
|---|---|---|
| 天赦 | 「春戊寅，夏甲午，秋戊申，冬甲子是也」 | the season, and a whole pillar |
| 四相 | 「春丙丁，夏戊己，秋壬癸，冬甲乙」, with 曹震圭's 「春木王生丙丁」 | the season, day stems |
| 解神 | 「正二月申，三四月戌，五六月子，七八月寅，九十月辰，十一月十二月午也」 | the month, one branch to each pair |
| 九空 | 「正月在辰，逆行四季」, and 曹震圭's 「寅午戌月火庫在戌，辰能衝散也」 | the month's triad |
| 五虛 | 「春巳酉丑，夏申子辰，秋亥卯未，冬寅午戌」, 「春木旺，巳酉丑金絶也」 | the season's 絕 triad |
| 五合 · 五離 | 「五合者寅夘日也」 and 「反此則為申酉」 | nothing — the day branch alone |
| 三合 | 考原:「各與其月建㑹成三合局也」, and 卷六's own twelve-month list | the month's triad, two days in twelve |
| 臨日 | 「陽建之月在三合前辰，隂建之月在三合後辰」, the 按 naming them 定日 and 成日 | the month, one branch |
| 六合 | 「正月在亥，逆行十二辰」, and 考原's 「月建與月將相合也」 — now read on 考原 卷一 itself, where it carries its mechanism and a worked first two months | the month's own 六合 partner |
| 天倉 | 「正月起寅，逆行十二辰」 | the month, one branch |
| 大時 | 「正月起夘，逆行四仲」, and 曹震圭's 「月建三合五行沐浴之辰」 | the 沐浴 of the month's triad |
| 遊禍 | 「正月起巳，逆行四孟」, and 「三合五行臨官之神」 | the 臨官 of the month's triad |
| 歸忌 | 「孟月丑，仲月寅，季月子」 | which third of the year the month is |
| 隂德 | 「正月起酉，逆行六隂辰」 | the month, and never a yang branch |
| 要安 · 金堂 · 普護 · 聖心 · 續世 | enumerated month by month, with 曹震圭's 「陽建之月歴寅夘辰巳午未，隂建之月歴申酉戌亥子丑」 | the month, one branch each |
| 陽德 · 天馬 · 兵禁 | 「正月起戌，順行六陽辰」, 「正月起午，順行六陽辰」, 「正月起寅，逆行六陽辰」 | the six yang branches, never a yin one |
| 土符 | enumerated, with 曹震圭's 「春三月歴巳酉丑……夏三月歴寅午戌」 | the month, one branch |
| 月煞 | 「正月起丑，逆行四季」, and the 按: 「在嵗為嵗煞，在月為月煞，無二義也」 | the year god's own rule, read on the month |
| 地囊 | the 按's corrected list, from the 納甲 of the season's three trigrams: 「正月庚子庚午，二月乙未癸丑，三月甲子壬午……」 | two whole day pillars to a month |
| 月害 | 「正月起巳，逆行十二辰」, and 曹震圭's 六害 reading | the 六害 of the month's branch |
| 天吏 | 「正月起酉，逆行四仲」, and 「三合五行死氣之位」 | the 死 of the month's triad |
| 四絕 | 「四立前一辰也」 | **calendrical**: the eve of each 立 |
| 四離 | 「冬至前一日水離，夏至前一日火離，春分前一日……秋分前一日……」 | **calendrical**: the eve of each 分 and 至 |

**三合's enumeration has one cell that contradicts its own rule, and the rule
is what ships.** 卷六 lists the twelve months and the twelfth reads 丑巳 — which
is the eighth month's entry repeated verbatim — where 「各與其月建㑹成三合局」
gives 巳酉. A month cannot appear in its own 三合, since the list is what forms
a triad *with* it, so this is a copying slip rather than a divergence. **It is the
print's and not the transcription's**, and the book corrects it itself: 卷六 leaf
四 of the 內府 block prints 「十二月在丑巳」, and the ring drawn on the leaf before
it and the column of 卷九 both print 巳酉. Read 2026-12-29.

**臨日 is the reverse case: a derivation that reproduces an enumeration whole.**
「陽建之月在三合前辰，隂建之月在三合後辰」, and the 按 names those the 定 day
and the 成 day — two clauses of 建除, which this layer already computes. All
twelve of 歴例's branches fall out.

**Its valence is the 協紀's own, `ji`, and not the one it overrules.** The
《樞要歷》 has 「其日忌臨民、訴訟」. The 按 under it, p. 124 of the 華齡
typesetting, says 「其義尤吉」 and 「是宜為臨民受訟之吉占。乃《樞要歷》以為忌者，
蓋誤也」; the memorial, p. 7, asks that it be made a 吉 day, the 《通書》 and
《萬年書》 having it 凶 by mistake; and 卷四's 按 under 死氣 traces the mistake
to a year's bearing read on a day. `lunar-javascript` lists it among the 吉神.
Read 2026-12-24, and the engine, which had carried it `xiong`, carries `ji`
since that day on the user's word.

**Most of these are stated twice, and the second statement is the check.** 六合
is walked — 「正月在亥，逆行十二辰」 — and also named, 「月建與月將相合也」; 大時
and 遊禍 are each walked round the 仲 or the 孟 and also given as a stage of the
month's own triad, the 沐浴 and the 臨官. Where a source says a thing two ways,
implementing one and testing against the other costs nothing and catches the
transcription.

**九神, of which five are here.** 卷六 says 「自要安至續世凡九神」 and enumerates
要安, 金堂, 普護, 聖心, 續世 month by month; the other four of the nine are not
enumerated in that run and are not guessed at. 曹震圭 gives the shape all five
share — 「陽建之月歴寅夘辰巳午未，隂建之月歴申酉戌亥子丑」, a yang month walking
the yang branches and a yin month the yin — which is what makes five tables one
pattern rather than five things to get wrong separately.

**九空 is stated twice and the two agree.** 「逆行四季」 walks backward round
辰丑戌未; 曹震圭 instead names the branch that clashes with the 墓 of the
month's own triad. They give the same twelve answers, which is the check.

**四相 refuses two stems inside its own derivation**, and the source says so:
「惟庚辛者金也，能殺萬物，故不用」. The producing-phase rule would hand autumn
庚辛 and does not. A test asserts the absence, because that is exactly the
clause an implementation regularises without noticing.

**The valence travels here as it does for the 十二神.** Each entry opens by
naming what kind of thing it is — 解神「月中善神也」, 九空「月内殺神也」,
五合「月内良日也」 — which is `Pattern`'s case: named and weighed in one line,
an attribute of the god rather than of anybody's day. What follows in the same
sentence is 宜忌 — 「其日忌修造倉庫出入貨財」 — and does not travel.

**Against `lunar-javascript`, over 3 650 days:**

| | | |
|---|---|---|
| 天赦 · 四相 · 五離 · 三合 · 臨日 · 大時 · 要安 · 聖心 · 續世 | 3 650 / 3 650 | **100 %** |
| 六合 · 遊禍 · 歸忌 | 3 645 / 3 650 | 99.86 % |
| 金堂 · 普護 | 3 641 / 3 650 | 99.75 % |
| 天倉 | 3 639 / 3 650 | 99.70 % |
| 月害 | 3 650 / 3 650 | **100 %** |
| 天吏 | 3 644 / 3 650 | 99.84 % |
| 隂德 · 陽德 | ~3 625 / 3 650 | 99.3 % |
| 地囊 | 3 650 / 3 650 | **100 %**, on the 按's list; the 歷例's gave 94.8 % |
| 九空 · 五合 | 3 645 / 3 650 | 99.86 % |
| 解神 | 3 637 / 3 650 | 99.64 % |
| 五虛 | 3 635 / 3 650 | 99.59 % |

**Three of the twenty-eight have no runnable reference, and they are not in one
position.** `lunar-javascript` carries no 兵禁, no 四絕 and no 四離, so no
agreement figure exists for any of the three — the percentages the comparison
first printed for them, 91.7 %, 98.9 % and 98.8 %, were this engine's own days
measured against a constant no, and they are withheld.

But the three do not rest on the same thing. **兵禁 rests on the book alone**,
which states it by rule in 卷六 and by table in 卷九, and leaves it out of the
月表, which is why the program has no such name. 四絕 and 四離 rest on one clause
each, 「四立前一辰也」 and the eve of each 分 and 至, over solar terms this project
computes to the second and has verified against published astronomy.

**地囊 caught two errors of this file's own.** The
first implementation matched the day against a *run* of the month's two pillars
as one string, so `辛未辛酉` matched `未辛` — a day the source never names. That
is fixed. What remained was the weakest agreement in the layer, 94.8 %, and it
was the list and not the reference.

**The engine had shipped the table the 協紀 corrects.** Read
2026-12-24 on the page of the 華齡 typesetting, 卷六 p. 143, and in the
memorial at the head of the book, p. 7. 卷六 prints the 歷例's list first and
then its own 按:

> 今世傳《曆例》，二月乙未訛癸未，三月壬午訛甲寅，四月己酉訛己丑，五月訛戊午、戊辰……曹震圭不辨其誤，曲為之解而愈不能通。今推其義而改正之。蓋舊本傳寫謬誤，四十八字中誤二十三字

The 按 derives each month from the 納甲 of the season's three trigrams, the
first lines of the inner and the outer, or the 世 and 應 lines where a trigram
serves twice, and states the result whole:

| 寅 | 卯 | 辰 | 巳 | 午 | 未 |
|---|---|---|---|---|---|
| 庚子 庚午 | 乙未 癸丑 | 甲子 壬午 | 己卯 己酉 | 壬戌 甲辰 | 丙辰 丙戌 |

| 申 | 酉 | 戌 | 亥 | 子 | 丑 |
|---|---|---|---|---|---|
| 丁巳 丁亥 | 丙寅 丙申 | 辛丑 辛未 | 戊寅 戊申 | 辛卯 辛酉 | 癸酉 乙卯 |

The memorial gives the same list, with 戊寅 for 九月's 辛未, a slip its own
「外卦初爻」 of 巽 corrects. Against `lunar-javascript` over 3 650 days from
2000-01-01 this table agrees on **3 650**, where the 歷例's agrees on 3 459.
`shensha: xieji` is declared as what the 協紀 ratifies, so the 按's list is
what it lays, since 2026-12-24 on the user's word.
The commentary of 卷三–卷六 was swept through the OCR layer for 訛, 誤, 謬 and
改正 the same day: 臨日 is the only other entry carried here that it corrects.
The sweep locates and is no negative.

Every one of these residues is the program's, cell by cell on the plate of the
月表: § "The page held to the plate: 卷九's tables and the month tables". The row
stands on rung 4 since 2026-12-29, one text that states each table twice.

**母倉 was read and is not here.** Its table is 「春亥子，夏寅卯，秋辰戌丑未，
冬申酉，**土王後巳午**」, and the last clause needs the 土旺用事 stretches — the
eighteen days before each season closes, when 土 rules — which this engine does
not compute. A 母倉 without them would be right for most of a year and silently
wrong for seventy-two days of it, which is worse than not having one.

### 義例五 and 義例六, which are the boundary this layer actually has

The 協紀's 義例 runs from 卷三 to 卷八. This layer reads 卷三 for the year's
bearings, 卷四 for 建除 and the 四德, 卷五 and 卷六 for the day 神煞, and 卷七
for the 十二神 — and **卷七 has more in it than the 十二神, and of 卷八 it carries fifteen
entries**: 三元九星, § "三元九星 — the 紫白 of the year and of the month", and 歲祿, 小月建
and 大月建, § "歲祿, 小月建 and 大月建 of 卷八", six more, § "Six more bearings of the year in
卷八, and what of it stays out", and five of the month, § "The five that fly from the centre, a palace each for a month". Both were opened on the 四庫 woodblock on 2026-08-30, and what they
hold is written here so that the boundary is a statement rather than an
impression.

**卷七 義例五**, after the 十二神: 天乙貴人, 天官貴人, 福星貴人, 喜神, 八祿,
日建 · 日破 · 日合 · 日害 · 日刑, 四大吉時 and 四煞沒時, 貴登天門時, 五不遇時,
九醜, 旬中空亡, 截路空亡. **All of that is of an hour and not of a day**, so the
page of a date does not carry it. The board of a day does, for every entry the
day's pillar settles alone; the three that ask for the 月將 besides are left out:
§ "The twelve hours of a day, which 卷七 states".

**卷八 義例六** is twenty-four bearings and no days at all: 歲祿, 飛天祿,
飛天馬, 飛宮貴人, 通天竅, 走馬六壬, 四利三元, 蓋山黃道, 三元九星, 八節三奇,
巡山羅睺, 坐煞向煞, 灸退, 獨火, 浮天空亡, 陰府太歲, 天官符, 飛天官符,
飛地官符, 飛大煞, 小月建, 大月建, 丙丁獨火, 月遊火. **Ten of
them travel, and the first of them shows that the criterion is not what
excludes the rest.** 歲祿 is stated the way every 卷三 entry the engine carries is stated — 「甲年在寅，乙年
在卯，丙戊年在巳，丁己年在午，庚年在申，辛年在酉，壬年在亥，癸年在子」 — with a
按 giving the mechanism, 「歲祿者，歲干臨官方也」, and a closing clause in which
the source accounts for its own asymmetry: 「日祿見本條，月神皆從支取，故獨無月
祿例」. Outright, complete, in its own entry, leaning on nothing defined
elsewhere. It passes the test the twenty-six of 卷三 passed, and
is carried since 2026-12-30.

So **the boundary is 卷三, 卷七 and fifteen entries of 卷八, and not «what the 協紀 ratifies»**, and
`docs/parameters.md` says so in the parameter's own words. Of the
fourteen that are not carried, five wait their turn and nine stay out for reasons of
their own. Recorded here so that a reader counting bearings knows what the count is a
count of.

**And this witness's own 目錄 is wrong about one of its sections.** 卷七's
contents leaf prints 八**錄**, and the section it points at is headed 八**祿**
on its own leaf, the difference being the radical; the entry is the day's 祿
seat taken as an auspicious hour, which settles it as 祿 and not as a variant
worth carrying. The modern 華齡 typesetting reads 八祿 in both places. A table
of contents is a witness to its own book and can be wrong about it, which is
`docs/scans.md`'s rule one level further down.

### 三元九星 — the 紫白 of the year and of the month

Read 2026-12-30 on the 四庫 woodblock, `xieji-bianfang-skqs-juan07-08.pdf`, 卷八
leaves 二十四 to 三十 (pdf pp. 146–158), and carried the same day on the user's
word: `yearStarOf`, `monthStarOf` and `nineStarsFrom` in `almanac.ts`, handed
over in `Almanac.nineStars`.

**The year.** The table is headed 「康熙二十三年甲子為上元」, which is 1684, and
the 考原 beside it states the count: 「上元甲子中宮起一白，中元甲子起四綠，下元甲子起
七赤，三元一百八十年而一週」, one star back a year. The three 元 are therefore one
unbroken count of nine, and the engine takes the number of the year, since a
pillar returns in sixty.

**The month.** 正月 opens on 八白 in a 子午卯酉 year, 五黃 in a 辰戌丑未 one and
二黑 in a 寅申巳亥 one, and goes back a star a month; thirty-six cells printed.

**The other eight** are laid forward from the centre, 「以其年所值星入中宮，順布九宮」,
with 1684 worked out palace by palace.

**What the 按 disputes is a name.** The 考原 calls the three groups of years
上元, 中元 and 下元 of the months. The 按 answers that a 元 is a whole round of
sixty, so five years of months; it counts that way, comes back to the same
stars, and keeps the table: 「其例則不如三年一週之為便，故月九星入中宮之法仍用三年
一週，第不用三元之名」. No 元 of months is named on any surface, and there is no
second value.

**What it was checked against.** Both printed tables and the worked year are
asserted in `packages/core/test/nine-stars.test.ts`. `lunar-javascript` 1.7.7
states the two centres by a formula of its own, and agrees on every day from
1900 to 2099, 73 049 of them, the days of 立春 and of each 節 included, by its
reckoning that turns both on the date. The laying out rests on the text alone.

**What does not travel.** The book lays these for building and repairs; which
star is good to build under is 宜忌. The nine carry no valence, and are not the
nine stars of a dunjia plate, which share the count and are laid by the 局. The
stars of a day and of an hour are not in this entry and are not computed.

### 歲祿, 小月建 and 大月建 of 卷八

Read 2026-12-30 on the 四庫 woodblock, `xieji-bianfang-skqs-juan07-08.pdf`, leaf 三
(pdf pp. 104–105) and leaves 五十八 to 六十三 (pp. 214–224), and carried the same day
on the user's word: 歲祿 as a bearing of the year in `yearGodsOf`, the other two as
`monthBearingsOf`, handed over in `Almanac.monthBearings`.

**歲祿** is the branch where the year's stem is at 臨官, 「歲祿者，歲干臨官方也」, ten
cells printed as a wheel and as a sentence. The day's 祿 is the same table asked of
a day. The 立成 of 卷九 prints the column again (內府, `ce05`, sheet 3), ten of ten.

**小月建** goes forward a palace a month, from the centre in a 陽 year and from 離 in
a 陰 one: 「子寅辰午申戌為陽年，正月起中宮；丑卯巳未酉亥為陰年，正月起離九，俱順飛九宮」. The 按
derives both from one procedure, the 陽建 寅 or the 陰建 戌 of the first month laid at
the centre, and calls the second opening 「捷法」, a short way to it.

**大月建** goes back a palace a month, 「子午卯酉年正月起艮八，辰戌丑未年正月起中五，寅申巳亥年正月
起坤二，逐月逆轉」. **It is the star at the centre of the month, said as a place**: the
按 states it, 「月建即三元月九星入中宮之一星」, and 「其月到某宮，則其宮之星即入中宮而用事」. So the
engine asks `monthStarOf` and counts nothing again, and every surface that shows a
reader both says they are one fact. The two agreeing corroborates neither.

**A second rule is recorded and has no parameter.** The same entry quotes the
《選擇宗鏡》, which opens the count by the year's **stem**: 「甲丁庚癸年正月起艮八，乙戊辛年
正月起中五，丙己壬年正月起坤二，逆行九宮」. The 按 says it was drawn from the ten years 甲子
to 癸酉, where it agrees, and parts from 甲戌 on: 「是蓋止據甲子至癸酉十年而撮其例，遂致誤也。
今依元經改正」. Counted here, the two agree on twenty years of the sixty, 甲子 to 癸酉
and 甲午 to 癸卯. The rule is attributed and whole, and it is known only from the
book that corrects it: the 《選擇宗鏡》 is not on the shelf. The user left it as a
note on 2026-12-30.

**What it was checked against.** The five wheels, 288 cells over twelve years and
twelve months. Then the 年表 of the 內府 print for three years on which the two rules
part, 甲戌 and 乙亥 (`ce07`, sheets 58 and 63) and 丙午 (`ce09`, sheet 17): seventy-two
cells of seventy-two, and 大月建 by the branch. All are in
`packages/core/test/month-bearings.test.ts`. It is one book checking itself.

**What does not travel.** Both are bans on repairs and on moving earth, which is
宜忌, and no valence is given them. Each holds the three of the 二十四山 its palace
has, 「每宮亦占三位」, which the palace says already. That 小月建 harms children and
大月建 the head of the house is told by the 按 in order to be refused: 「術士不明其義，乃因
其大小名而謬為之說」.

### Six more bearings of the year in 卷八, and what of it stays out

The whole juan was read on 2026-12-30 on the 四庫 woodblock, pdf pp. 98–235, and its
twenty entries still open were weighed one by one. The user took six that day,
`JUAN_EIGHT_GODS` in `almanac.ts`, and the five of the month after them.

| | the source's words | |
|---|---|---|
| 天官符, leaf 四十九 | 「申子辰年屬水，水臨官在亥，故以亥為天官符」, and so for the other three | a branch, the 臨官 of the year's triad |
| 灸退, leaf 四十 | 「申子辰年在卯，巳酉丑年在子，寅午戌年在酉，亥卯未年在午」; the 按: 「三合死方也」 | a branch, the 死 of the triad |
| 巡山羅睺, leaves 三十七–三十八 | 「為太歲前一位，子年在癸，丑年在艮，寅年在甲……」 | **a 山**, the next after the year's branch |
| 獨火, leaves 四十一–四十二 | a wheel, and 「子年屬坎，對宮為離，即以離為本宮卦，下一爻變為艮……故子年以艮為獨火也」 | a trigram, one line changed |
| 浮天空亡, leaves 四十三–四十四 | 「甲年離壬，乙年坎癸，丙年巽辛……」; 「以年干納甲之卦為本宮，取中爻變之卦」 | **a trigram and a 山**, by the year's stem |
| 陰府太歲, leaves 四十五–四十八 | 「甲己年艮巽，乙庚年兌乾，丙辛年坎坤，丁壬年乾離，戊癸年坤震」 | **two trigrams**, by the year's stem |

**Each is held twice.** The 立成 of 卷九 prints all six again (內府, `ce05`, sheets 4, 5, 7
and 8), every cell the same, in `packages/core/test/almanac-plate.test.ts`. And
`packages/core/test/juan-eight-gods.test.ts` works each out from the reason its entry
gives. It is one book, and no second text.

**A 山 carries its palace.** On the 二十四山 eight of the ten stems are bearings, two to
a cardinal palace: the juan prints 「庚兌辛三位」 for 兌. The seat of 歲德 stays a bare
stem, because 己 is in its table and is no 山.

**What the entries dispute.**
- *巡山羅睺.* The 通書 has another table, by triads. The 按 finds no sense in it, sees the
  other rule through its cells and calls it 「傳寫之誤」. The name is Rahula's: the star
  before the sovereign's is the heir's, and 「以佛子之名羅睺當之」. It is not the node of
  七政四餘, and the page says so.
- *浮天空亡.* The 通書 keeps the stem alone, 「取末而舍本」, and the 《選擇宗鏡》 bars both it and
  the 山 facing it. The 按 returns to the 起例, which is the row above.
- *陰府太歲.* The 通書 and the 起例 add stems and branches to the trigrams. The 按 keeps
  the trigrams, 「今臺官用卦不用干，遵行已久，姑存其舊」. It holds the whole doctrine loosely.
- *灸退.* 「其名義不可曉」, and it is kept because the 死 of a triad is a place that exists.

**The five that fly from the centre** came next: § "The five that fly from the centre, a palace each for a month".

**Nine stay out**, each for a reason of its own:
- *通天竅* and *走馬六壬*: the 按 reports that the 《選擇宗鏡》 finds each 「不足為據」, and keeps them
  as handed down, 「相傳已久」 and 「不害於理」.
- *四利三元*: twelve names round from 太歲, most of them bearings already here; and its
  太陰 is three ahead of the year where 卷三's is two behind.
- *坐煞向煞*: the stems between the 三煞 and the ones facing them, taken as the back and
  the front of a building. A page has no building.
- *丙丁獨火* and *月遊火*: the first is shunned only where it meets others, 「必與年獨火飛大煞併方忌」,
  and the second is 「本不為凶」.
- *蓋山黃道*: four stars a year with the stems and branches each takes, and of using 文曲
  the 按 says 「其義未詳」. Its 廉貞 is 獨火, which is carried.
- *飛宮貴人*: it flies the year's 天乙, whose table is a parameter of 六壬.
- *八節三奇*: 乙, 丙 and 丁 on three palaces by the eight 節 and the year. A board of its own,
  near dunjia, and a decision of its own.

### The five that fly from the centre, a palace each for a month

飛天祿, 飛天馬, 飛天官符, 飛地官符 and 飛大煞, read 2026-12-30 on the 四庫 woodblock, leaves
四 to 八 (pdf pp. 106–114) and 五十 to 五十七 (pp. 198–213), and carried the same day on the
user's word: `monthBearingsOf`, handed over in `Almanac.monthBearings` after 小月建 and 大月建.

**One procedure for the five**: 「以月建入中宮順飛九宮」, the month at the centre and a step
forward to each palace, until what the year asks for is met.

| | what is sought | the source's words |
|---|---|---|
| 飛天祿 | the pillar of the year's 祿 | 「先以五虎遁尋本年祿馬干支為真祿馬，次以月建入中宮，尋本年真祿馬在何宮」 |
| 飛天馬 | the pillar of the year's 馬 | the same sentence |
| 飛天官符 | the branch of the year's 天官符 | 「即本年天官符逐月飛弔之位」 |
| 飛地官符 | the fifth branch from the year's, counted with it | 「太歲前五位為地官符」 |
| 飛大煞 | the branch of the year's 大煞 | 「即本年大煞逐月飛弔之位」 |

A pillar is met once in sixty steps and a branch once in twelve, so the first two run
on a longer count than the others.

**The first two have a second rule, recorded and with no parameter.** The 通書 looks for
the branch alone, 「通書年神立成止取祿馬地支一字」, and the 按 works 甲子 and 乙丑 by both. In the
second month of 甲子 the 通書 has both at 兌 and the 《選擇宗鏡》, by the pillar, at 坎. Counted
here, the two rules agree on 342 months of 720 for 祿 and on 330 for 馬. The 按 finds both
reasonable, 「二說皆為有理」, follows the 宗鏡 because it treats the 貴人 the same way, and prints
the other for reference: 「故用宗鏡之法與貴人一例，而並錄通書之說以備參攷」. The wheels are the
宗鏡's. The 通書's rule is known here from this page only.

**What it was checked against.** The thirty-two wheels, every cell, over the sixty years;
the case the 按 works; and the 年表 of 甲戌 in the 內府 print (`ce07`, sheets 56–58), the five of
them over twelve months. The last three were read in 乙亥 (`ce07`, sheet 63) and 丙午
(`ce09`, sheet 17) too. All but those two years are in
`packages/core/test/month-bearings.test.ts`. It is one book checking itself.

**What does not travel.** The entries call the first two fortunate and forbid repairs on
the other three, which is 宜忌. 飛大煞 is printed with its old name beside it, 「舊名打頭火」, and
the 按 changed it: 「打頭火名不雅馴，又嫌多立名色，易致失實，故名曰飛大煞以存本義云」. The three 山 of each
palace are printed for the last three, and the palace says them already.

### The twelve hours of a day, which 卷七 states

Read 2026-10-07 on the 四庫 woodblock, `xieji-bianfang-skqs-juan07-08.pdf`,
located first in the 華齡 typesetting's extract and then read on the plate.
The entries are the ones § "義例五 and 義例六" lists as hours and leaves out.
They are carried on one board only, the board of a day, which has twelve hours
where every other board has one: `dayHoursOf` and `xishenOf` in `almanac.ts`,
handed over in `DayChart.hours` and `DayChart.xishen`.

**The god an hour treads** is the day's rule one cycle down, and the entry
says so in the clause that states the rule: 「於是視其日、其時所履之神以定吉凶
焉」, 卷七 leaf 九, with every worked case headed 「寅月日」, 「卯月日」 — a month
or a day. `dayGodOf` is asked with the day's branch where the page asks it
with the month's. The valence travels and 黃道 and 黑道 do not, for the reason
given under the 十二神.

**截路空亡**, leaf 四十七: 「歷例曰：截路空亡者，甲己日申酉時，乙庚日午未時，
丙辛日辰巳時，丁壬日寅卯時，戊癸日子丑戌亥時」, and the 考原 beside it gives
the rule the list is an enumeration of — 「截路空亡，遇壬癸也……如甲己日以五鼠遁
起甲子，順歷之得壬申癸酉」. The engine computes the rule and the test asserts the
list, the four hours of 戊 and 癸 included. 寶鏡圖 gives 戊 and 癸 two hours, 子 and 丑,
on every leaf, which is a second reading held by another work: § "《御定奇門大全》卷六十–六十四: 寶鏡圖, which lays a board of the day on each of the sixty days",
read 2026-10-26. **It carries no valence**: the 協紀's
own 按 argues the name down, 「若以行路遇水為截，則方之舟之可矣，何截之有」.

**喜神**, leaves 二十一 and 二十二: 「甲己日艮方寅時，乙庚日乾方戌時，丙辛日坤方申時，丁壬日
離方午時，戊癸日巽方辰時」. The hour comes first and the bearing off it —
「喜神者見丙也。假令甲己之干用五虎元起丙寅，寅為艮，故在艮也」 — so the 丙 is
counted from 寅 by the month's rule and not from 子 by the hour's, and a day
has one such hour where 五鼠遁 would give 乙 and 庚 two. Both travel: the
bearing as a palace of the board, the hour as a mark on it.

**A second rule for the hour stands in the same juan**, in the 按 on
截路空亡, leaves 四十七 and 四十八, read on the 四庫 plate 2026-12-24:

> 其說載於神煞起例，以五鼠遁取日干遁支，得甲乙則無吉無凶，得丙丁則為喜神，得戊己則為五鬼，得庚辛則為金神，得壬癸則為截路空亡。通書惟取截路空亡一種

By it 喜神 is every hour whose stem is 丙 or 丁, two to four a day, and one
name of a ring of five. The 協紀 reports it from the 神煞起例, says the
《通書》 keep only the last of the five, and gives 喜神 its own entry by the
other rule, the default. **Both are computed since 2026-12-24, on the user's
word**, as `xishenHour`: `wuhu` the entry's one hour, `wushu` every hour of 丙
or 丁, reported by the 協紀 and held by nobody read, the 神煞起例 being on no
shelf here. From 寅 on the two 遁 give an hour one stem, so the entry's hour is
always one of the second rule's. The bearing is the entry's under both: the
report gives the hours and no bearing. The other four names of the ring are
not laid.

**五不遇時** is the hour board's `unmetHour`, and this entry is one more text
for its rule: 「神煞起例：五不遇時，時干尅日干也」, leaf 三十七, with a 按 that sets the
reading by the day's branch, the 遁甲隱公歌註's, beside it and prefers the
first — 「今攷其義，不若神煞起例之善」. The reading by the branch is recorded
and is no value.

**天乙貴人, and why an hour is flagged without the seat being named.** The
起例 on leaves 十六 and 十七 seats the noble in two tables, each cell a stem's
德 and the stem its 氣 joins: 陽貴 at 子 甲合己, 丑 乙合庚 and 癸合戊, 寅 丙合辛,
卯 丁合壬, 巳 戊合癸, 未 己合甲, 申 庚合乙, 酉 辛合丙, 亥 壬合丁; 陰貴 at 申
甲合己, 未 乙合庚 and 癸合戊, 午 丙合辛, 巳 丁合壬, 卯 戊合癸, 丑 己合甲, 子
庚合乙, 亥 辛合丙, 酉 壬合丁. Read the way the prose above them reads its
first case — 「甲德在子，氣合於己，故己以子為陽貴」 — that is `guiren: wei` seat
for seat, all twenty, which is why that row moves. For the hours it settles
less than it could and enough: `guiren: chou` and `guiren: wei` part over
which of a stem's two branches is the 陽貴 and never over which two they are,
so an hour standing on either is flagged and the mark says neither 陽 nor 陰.
Whether a 陽貴 counts in an hour of the night is a step of a reading.

**天官貴人, 福星貴人, 日祿, the five relations of the day's branch and 旬中空亡**,
leaves 十九 to 二十四 and 四十五 to 四十六, read on the 四庫 plate 2026-12-30 and
added the same day on the user's word:

> 神煞起例日隨干官星曰天官貴人　按酉中有辛甲之官也故甲日酉申中有庚乙之官也故乙日申…不取五鼠遁者伏藏者為貴為官顯露者為尅為伐也

> 神煞起例日干生時干曰福星貴人…皆本日日干之食神

> 按神煞起例有八祿時本日之祿位也定為吉時詳年神例

> 以本日地支為主而以時參之或為日之建或為日之破或為日之合或為日之害或為日之刑建合則吉而破刑害則凶也

> 歷例曰旬中空亡者甲子旬戌亥時甲戌旬申酉時甲申旬午未時甲午旬辰巳時甲辰旬寅卯時甲寅旬子丑時

- **天官貴人 is a table and the rest are rules.** Its 按 takes the 官 hidden in
  the hour's branch and refuses the one on the hour's stem by name, so 甲 has 酉
  and not 辛未. 壬 and 癸 have two hours each, 丑未 and 辰戌, the 官 being an
  earth two branches hold.
- **The 刑 is the one the day punishes**, 「以本日地支為主」: a 寅 day marks 巳 and a
  巳 day 申. On 辰, 午, 酉 and 亥 the day punishes itself, and its own hour is 建
  and 刑 at once, 吉 and 凶, which the book prints and does not reconcile.
- **The valence is the entry's.** 日祿, 日建 and 日合 are 吉, 日破, 日害 and 日刑 are
  凶. 旬中空亡 carries none: 「空亡固不利矣然猶有火空則發金空則鳴之義…未可盡以為
  凶」. The two nobles carry none either, their entries giving a name and a rule.
- **The book tabulates all of them again** in the 立成 of 卷九, on the 內府 print
  (`ce05`, sheets 36 and 39): 「時神從日干起者」, 「時神從日支起者」 and 「時神隨日六旬
  者」. Every cell is the engine's, over sixty days, in
  `packages/core/test/almanac-plate.test.ts`.
- **寶鏡圖 prints four of the five relations, 福星 and the 旬空 here and there**, under
  the names 時建, 時破, 時刑 and 時害. Of the 93 it prints, 89 stand where the rule
  puts them, 時建 and 時破 on 32 of 32. The four that do not are 戊辰's 乙卯 for 刑,
  甲子's 甲子 for 福星, 己丑's 己巳 and 癸丑's 癸丑 for the void. It leaves out more
  than it prints and is later than the 協紀, so the rung does not move.

**Three entries need the 月將 and are not carried**: 四大吉時, 貴登天門時 and 九醜.
The last names ten days and then asks where 大吉 stands: 「若丑不臨支則皆不然自不得
為九醜也」, 「七百二十日內有一百二十時為九醜」, leaves 四十三 and 四十四. Which day the
月將 turns on is `liuren.yuejiang`'s question, and of 貴登天門 the book says it is
the best of hours, which is `docs/refusals.md` § "Ordering two hours". 日馬 stands
in the 立成 beside the five relations, 寅亥申巳 thrice from 子, with no entry in
卷七: recorded, and not carried.

**The 庚 of the noble is read another way in circulation, and it is recorded
without a value.** 「庚辛逢馬虎」 seats 庚 with 辛 on 寅 and 午, where the three
texts held seat it with 甲 and 戊 on 丑 and 未. No manual on the shelf states
it; what the shelf has is the table below following it.

**The same leaves say where the day is cut from the night**, and it is a lead
for `zhouye: solar` and not a witness: 「其晝夜之分，則或以卯酉為限，或以日出入
為限，今攷其義，自當以日出入為定也」, leaf 十八. A holder named for the reading
this engine refuses, in an almanac and not in a 六壬 text, with no procedure.

| against 《日家奇門》's 吉凶時 column, the days that come back whole | | |
|---|---|---|
| the god of each hour | 43 days of 43 | every hour |
| 貴人, 截空 and 五不遇, on the days of nine stems | 33 days of 40 | seven slips, named in the test |
| 截空 and 五不遇 on the days of 庚 | 3 days of 3 | the noble parts by reading |
| the 喜神方, read off its own column | five bearings in the order of the stems | not asserted by a test |

The column is a bench and states no rule. Six of its seven slips drop a flag
the same column prints on another day of the same stem, and the seventh,
己巳, carries the noble of 甲子, whose hour stems it shares. On 庚 it never
flags 丑 or 未 and on 庚辰 it flags 寅 and 午 both.

**What the table adds and the engine leaves.** Its 「大吉時為…」 orders hours,
its red and black grade the palaces, and its second point combines a gate
with a star into 大吉方位: verdicts, and `docs/refusals.md` § "A board of the
day, anywhere but on its own page" is where they stay.

### 《御定星歷考原》, and the sixth of it that arrived

**The second witness for the 神煞 is a six-juan book, and what is held is
卷一.** 御定星歷考原 (李光地 et al., 康熙五十二年) is the work the 協紀辨方書
was commissioned to revise, and the 協紀 quotes it by name throughout — this
register carries four of those quotations at second hand, under 三合, 六合,
劫煞·災煞·歲煞 and 歲德合. The obvious errand was to check them on the source
and to give the ~70 quantities of the 神煞 block a second witness. **That
errand cannot be run on this copy.** Its own 提要 states 六卷; its last leaf
closes 卷一; and 卷一 is 象數考原 — the cosmology, the 二十四氣 and 七十二候,
八卦 and 納甲, 干支五行, 納音, and, at the end, 三合, 五合 and 六合. The 神煞
are in 卷二 onward. **The rungs of the 曆注 rows are unchanged**, and the
missing five juan are now the most wanted thing on this shelf.

**One of the four quotations is in 卷一, and the source says more than the
quotation did.** The register carried 考原's 六合 as 「月建與月將相合也」. The
plate reads:

> 按六合者，以月建與月將為相合也。如正月建寅，月將在亥，故寅與亥合；二月建
> 卯，月將在戌，故卯與戌合。月建從天道而左旋，月將從日行而右轉，順逆相值，
> 故為六合。

The clause that did not survive into the 協紀's citation is the mechanism —
the month's establishment running left with the heavens, the general running
right with the Sun, and the pairing being where the two counter-running orders
meet. A derivation checked on the work it is attributed to, and fuller there.

**And it puts a Qing imperial treatise behind a 六壬 assignment.** 正月建寅 →
月將亥 and 二月建卯 → 月將戌 are the first two rows of the same table
《六壬大全》 and 《大六壬精解》 carry, arrived at here from outside the 六壬
literature entirely, as a by-product of deriving the 六合. It says nothing
about *when* the general turns, which is the parameter; it witnesses **which**
general belongs to which month, which until now had witnesses only inside the
art that uses it.

**The other two derivations 卷一 grounds.** 三合 is given as 生·旺·墓 —
「水生於申，旺於子，墓於辰，故申子辰合水局也」 through all four — which is the
ground under the 三合 the layer computes, though not the 「各與其月建㑹成三合
局也」 the register quotes, that being a 月事 statement from a juan not held.
五合 is derived from the 河圖 pairs: 「五合者即五位相得而各有合也。河圖一與六、
二與七、三與八、四與九、五與十皆各有合，以十干之次言之，第一為甲，第六為己，
故甲與己合」 — which is what 歲德合's 「歲德五合之干是也」 rests on.

**The 提要 argues where the 神煞 came from, which is context and not a rule.**
It traces the doctrine to 《易緯乾鑿度》's 太乙行九宮 and to the 漢志's
陰陽家 and 兵家陰陽 — 「鬼神則神煞之說自漢代已盛行矣」. Nothing in this engine
turns on it and it is recorded because a reader who wants to know why the layer
is shaped as it is will look for exactly this.

### What the source refuses, and what that cost

The phase this block belongs to named 二十八宿值日 as its cheap middle third,
on the assumption that the 協紀 stood behind it. **It does not.** 卷一 records
the compilers searching for a Chinese basis and finding none —
「徧閱羣書莫可考究，及見西域《吉凶時日善惡宿曜經》乃得其說」 — and 卷三十六
辨訛 disposes of it: 「二十八宿選擇之法來自西域……與中國風俗逈然不同……並不可
從」.

A source chosen because it rejects things rejected something, which is the
strongest evidence available that it was the right source. The consequence is
recorded rather than worked around: what 辨訛 refuses is the **宜忌**, the
lodges as grounds for choosing a day, and this engine ships no 宜忌 of any
kind. What may still travel is the **count**, which every printed almanac
carries and which the 協紀 describes accurately while declining to follow it —
but it will travel with the refusal beside it. **Its epoch has a warrant in this
book too**, since 2026-12-24: the seven 甲子 of the same 辨訛, with the weekday
lock, fix it without an implementation (§ "二十八宿值日 — the count, shipped without
the doctrine").

### Whose each value of the almanac's page is

Written 2026-10-07, under § "The standard, stated once". It attributes what
the sections above established and establishes nothing: no plate was opened
for it.

**The page is 《協紀辨方書》's, and that is the line followed and not the
measure.** `shensha: xieji` has said so in the type from the start — one value,
named for the work, «later a named lineage». What the sections above add in
arguing for the choice is of another kind: that it is «the one work of its kind
that adjudicates between conflicting rules», and that a source chosen because
it rejects things, having rejected something, was «the right source». Read
under the standard those sentences give the reason this line was followed
first: it says where its own knowledge stops, which is what makes a text
usable. They do not make what it rejects wrong, and they are left as written.

The 十二神 and the 四德 are that book's as much as the 年神 and the 神煞 are,
so their rows now stand under the same value.

**What a second value would be, recorded.** The lines the 協紀 names and sets
aside are other people's readings and reach this register only through the
book rejecting them:

- **曹震圭's account of the 十二神** by 納甲, and **邵泰衢's** by pairing with
  the 建除;
- **《萬全廣濟》's table for 蠶命**, printed beside the one the book disowns;
- **the fixed-date list of 楊公忌**, against the count by 室.

None is declared. A report by an opponent is enough where it lets the reading
be reconstructed without contradiction, and nothing above says the 協紀 quotes
any of these whole; a value waits on a witness of its own being read.

**Unchanged, and not about lines.** The 宜忌 stay out because they are advice,
which is `docs/refusals.md`'s line. The lodge of the day ships with its epoch
warranted by the weekday lock and never by this book, and keeps its dash.

### What is not here

**The 禽象**, the animal in the full name 鬼金羊. 卷一 calls the images
「近代方有之」 and then shows how they were made: the four cardinal lodges taken
as rat, hare, horse and cock, and the rest fitted round them by resemblance —
附會, the source's own word for it. A construction a source dates late and
shows the workings of is not a transmission. Out. The 七政 do
travel, because they are how the lodge is named and because they are the check
above.

**Three lodge identifiers are not bare pinyin.** 尾 wěi, 危 wēi and 胃 wèi
collide once the tone is dropped, so they keep tone numbers — `wei3`, `wei1`,
`wei4` — as 驚門 and 景門 do. 壁 and 畢 are both **bì**, the same syllable in
the same tone, where the tone number has nothing left to say; they take the one
thing the cycle already orders them by, their place in it: `bi13` and `bi18`.
This is the rule in `CLAUDE.md` extended by exactly one case, and it is written
down here because it is the kind of thing that otherwise gets re-decided
differently next time.

The 宜忌 of each officer — what the 協紀 says 建 suits and 破 forbids — is the
largest and best-attested thing in the source, and it is refused. It is advice:
ordering days, dating an act, telling somebody what to do. The line is
`purposes.ts`'s, and it falls in the same place it falls for the gates. The
glosses in the catalogs translate the officer's *name* and nothing else: 危 is
the officer called danger exactly as 死門 is the gate called death.

The ~100 further entries of 義例 (卷三 to 卷八) are not here yet. Much of what
looks like a hundred quantities is one quantity under a hundred names — 卷四
says so itself, 「凡月神之以十二辰起例者……今一以建除統之」 — and the block
above is that one quantity.

---

## 七政四餘 — the board whose numbers come from the sky

The first board here that computes nothing by cycle. Where dunjia turns nine
palaces by rule and 六壬 twelve, this one asks an ephemeris where eleven
things are and says which 宿 and which 宮 that falls in. So the tiers work out
differently from everywhere else in this file: the *positions* are tier 1 and
not by a small margin — Swiss Ephemeris, the same library the solar terms
already stand on — and every difficulty has moved into the **frame**, which is
the question of where the twenty-eight begin.

### The frame, which is twenty-eight stars and not a table

A 宿 begins at its 距星. That is not this project's reading of anything; it is
what a 宿 is, and the 曆 tabulated widths *because* they had measured those
stars. The tables then disagree with each other because they were measured
centuries apart and precession moved everything between: the 黃道宿度 of
《授時曆》 and of 《時憲曆》 are the same sky read twice, a little under four
degrees apart.

So the boundaries here are not tabulated. `packages/core/data/sefstars.txt`
holds the twenty-eight 距星 and sweph places them at the instant of the chart,
proper motion and precession included. **No epoch is chosen, because none has
to be**, and the frame is correct in the eleventh century and the twenty-third
alike. `shoushi` and `shixian` are tables with an epoch that can be cited and
are computed, the second in § "The lodges of three Qing almanacs, and the star that opens 奎"
and the first as this section goes
on to say.

**The tables have now been seen, and what they show is why they stay
refused.** 朱文鑫's 《曆法通志》 (商務印書館 1934), pp. 273–275, prints
二十八宿黃道距度 for eight 曆 side by side — 漢四分, 隋皇極, 唐麟德, 唐大衍,
宋應天, 宋紀元, 明大統·新法, 清考成 — all twenty-eight lodges, with the note
that the 新法 and 考成 columns carry 分 beneath the 度. It is the first complete
黃道 lodge table of any 曆 on this shelf. Three things it says are worth more
than the numbers:

- **「元授時黃道度與宋紀元同」.** The 授時曆 did not measure its own 黃道 table;
  it took the 紀元曆's, which is 1106. So `xiudu: shoushi` would be a table
  inherited across a hundred and seventy-five years into a 曆 whose whole claim
  was that it had measured afresh — and the epoch that would have to be cited
  for it is not the 曆's own.
- **「非盡由實測，大抵皆由赤道度比例推算也」.** The differences between these
  tables are not mostly observations disagreeing. They are conversions: 赤道
  degrees carried into 黃道 by proportion. A 黃道宿度 table is therefore, in
  general, a derived object twice over — measured on one circle, computed onto
  another, then inherited.
- **No epoch is attached to any column.** The refusal names exactly this
  — «for whenever one of those tables arrives with an epoch that can be cited»
  — and a comparative table in a 1934 history, however complete, does not
  supply one. It is also a secondary: 朱文鑫 reading the 志, with nothing here
  to read beside him.

So the numbers exist and the refusal stands, on firmer ground than before: not
«the table has not been found» but «the table is an inheritance of a
conversion, and nobody has said as of when».

**The 時憲 line has an epoch in print, since 2026-12-24.** 《欽定儀象考成續編》
(`texts/lifa/yixiang-kaocheng-xubian/`, thirty-two 卷) dates its stars to
道光二十四年甲辰, 1844, and moves them 五十二秒 a year. 卷四 to 卷十五 give each star by
its ecliptic palace, in 度, 分 and 秒, with its equatorial place and the yearly
change of it; 亢宿一 stands at 卯 2° 20′ there. So the longitudes of the
twenty-eight 距星 can be read off it, and the widths taken as their differences:
it prints no table of widths on the leaves looked at. **The refusal of
`shixian` is lifted since 2026-12-30**, the state almanacs of 1887 and
1911 laying their lodges on this catalogue, as that of 1833 does on 《儀象考成》's of 1744
(§ "The lodges of three Qing almanacs, and the star that opens 奎"). Last checked 2026-12-30.

**What that frame would move has been measured, and it is little.** Simulated on
2026-12-28, the stars not being transcribed: the engine's own places of the
twenty-eight in 1844, carried at 52″ a year, against `juxing` at the instant.
亢宿一 comes out at 卯 2° 19′ in 1844, against the 2° 20′ of the print. The
beginnings of the lodges stand 5′ to 8′ apart in 2026, 5′ to 7′ in 2000 and as
much the other way in 1645, so a body falls in another lodge over 0.74% of the
circle in 2026. The residue is the rate, 52″ where the sky moves a little over
50″. A larger one was not seen then, the engine's own stars standing in for the catalogue's: 奎,
which the catalogue opens at another star, 1° 50′ on. Which star opens 觜 and which 參 lies outside
this value. Kept refused on the user's word of 2026-12-28, and computed on that of 2026-12-30.

**A primary has since answered the third objection and unsettled the first.**
《授時曆故》, 黃宗羲, carries the complete 黃道宿次 for all twenty-eight lodges
in its 卷二 — the eastern seven summed at 七十八度一十二分, the northern at
九十四度一十分七十五秒, the western at 八十三度九十五分, the southern at
一百〇九度八分 — and beside it prints how the table is made:
「**授時黃道宿度依赤道及冬至歲差所在算定，若上下考驗歲差每移一度，依術推變，
各得當時宿度。凡上下消長皆從虛度。**」 The worked step under it is anchored —
「元辛巳歲前冬至後赤道距後度四十分…如赤道率一度〇八六五而一」 — and the
work's own 提要 says what that means: 「授時術不用積年日法，憑本年實測所得氣閏
諸應，上考下求，**即以至元辛巳為元**」.

Three things follow and they do not all point the same way. **The epoch
objection is answered**: 至元辛巳, 1281, stated by the work and not inferred
from it. **The conversion objection is confirmed from the primary side**,
which is worth more than 朱文鑫 saying it — 依赤道…算定 is the text's own
account of its method. **And the inheritance claim sits awkwardly**: 朱文鑫
writes 「元授時黃道度與宋紀元同」, where 授時曆故 presents the table as computed
from the 赤道 degrees and the solstitial 歲差 rather than taken over. A primary
describing a derivation and a secondary describing an inheritance are not
flatly contradictory — a derivation can reproduce what it inherits — but the
register should not go on citing only the second.

**What the source also says is that the table is not a constant**, and that is
a fact about the parameter's shape rather than about the numbers:
「各得當時宿度」 makes 授時's 黃道宿度 a function of the 歲差 at a chosen
moment, so `xiudu: shoushi` cannot be a table without also being an epoch. **And the table checks itself, which is the standard's own words — three
quadrants of four, and the whole circle.** The four quadrant sums are printed — 東方 七十八度一十二分, 北方 九十四度一十分
七十五秒, 西方 八十三度九十五分, 南方 一百〇九度八分 — and each closes against
its own seven entries. The northern is the one that shows what the checking is
worth: read at 400 dpi its seven come to 94.81 against a printed 94.1075, and
at 600 dpi with the column cropped the disagreement turns out to be one
reading — 虛 is 「九　七十五秒」, nine degrees and seventy-five *seconds* with
the 分 place empty, not 「九七一」. At 9.0075 the seven close on 94.1075
exactly. **Then the four sums close on the circle**: 78.12 + 94.1075 + 83.95 +
109.08 = 365.2575, which is the 授時曆's own 周天分. A table that reproduces the
constant the 曆 is built on, from its own printed parts, is checking itself in
the way rung 4 asks for.

**Transcribing the rest found a defect in the copy, which is what
transcribing is for.** The western group prints six lodges where its own sum
counts seven: 奎 17.87, 婁 12.36, 胃 15.81, 昴 11.08, 畢 16.50, 觜 初五分, which
come to 73.67 against a printed 八十三度九十五分. The difference is 10.28, and
參 — the seventh of the western seven — appears nowhere between 觜 and the sum,
nor after it, where the southern group begins at 井. So the sum is right and
the list is a line short on this copy. 10.28 is *recoverable* from the
subtraction and that is a derivation and not a witness; the entry has to be
read on another copy before it can be used.

Two cells of the southern seven were under-determined for a different reason
— the quadrant closes at 109.08 on 鬼 2.11 with 柳 13.00 and equally on 鬼 2.21
with 柳 12.90, so its own sum cannot choose — and the crop chose:
「鬼二　一十一　柳十三　星六」, so 鬼 is 2.11 and 柳 is thirteen degrees with the
分 place empty. Twenty-seven of the twenty-eight are now read off the plate,
and the three quadrants that print all their lodges each close on their own
entries.

**The table is transcribed whole, since 2026-10-07, and held to its own sums by
a test.** `packages/core/src/shoushi.ts` carries the twenty-eight widths as
the leaves print them, leaves 十五 and 十六 of 卷二 read again on the plate:
each of the three quadrants printed whole closes on its seven, and the four
sums close on 365.2575. 參 is entered as 10.28, the western sum less the six
lodges printed, and is marked as derived in the data — by decision, and with
its cost said: that quadrant now closes by construction. The paragraph above
calls the subtraction «a derivation and not a witness», which it is; what
changed is that a derived cell is admitted where it is marked.

**The same leaves and the ones before give the moment the table belongs to,
read on the plate the same day.**

- **The anchor.** The worked step under the table ends 「即為冬至後黃道積度
  三六八一」 and then 「共得二十三度八三三六，以前宿黃道積度箕宿三六八一減之，
  餘為斗二十三度四六五五」. So at the solstice before 至元辛巳 the lodge 箕 ends
  0.3681 度 of ecliptic past the solstice, 斗 begins there, and the table's
  23.47 for 斗 is that 23.4655 rounded.
- **The 歲差.** Leaf 十三: 「歲差一分五十秒」, and 「授時所測乃在箕十度…積六十六
  年有奇而日退一度」. It is counted on the equator: a later leaf carries the
  solstice from one year to the next by taking the 歲差 from its 赤道 degree
  and converting.
- **The conversion.** The leaves between, 推黃道宿度, hold a table of the
  equatorial widths with their running sums from the solstice and the rate of
  ecliptic to equator degree by degree, 「如赤道率一度〇八六五而一」 for the
  first. Seen and not transcribed. It prints an equatorial 參.

**The value is computed, since 2026-10-07, by the work's own method.** Three
ways of carrying the table from 1281 to a chart's instant were set out — the
text's 術, its 歲差 alone, the sky's precession — and the first was chosen,
because it is the only one under which the frame is the 授時's and not the
授時's table moved by somebody else's rule. `packages/core/src/shoushi.ts`
is that method, and what it rests on was read on the plate:

- **The equatorial widths**, 卷二's 赤道宿次, all twenty-eight printed with a
  running sum beside each and 參 among them at 十一度一十分: 79.20, 93.8075,
  83.85 and 108.40 to the quadrant, 365.2575 round.
- **求四正赤道宿積度**: 「置四正赤道宿全度，以所推四正赤道日度及分減之，餘為距後
  度，以赤道宿度累加之」, with the epoch's own figures — the solstice at 箕十度,
  四十分 short of the end of 箕; the spring 正 at 壁五度七〇三一二五.
- **推黃道宿度**: 「以其赤道積度減之，餘以黃道率乘之，如赤道率而一，所得以加黃道
  積度…以前宿黃道積度減之，為其宿黃道度，其秒就近為分」.
- **The rates**, by 卷三's 推經度黃赤道率術, which is 弧矢割圓: an arc is its
  half-chord and the square of its sagitta over the diameter, on a circle of
  diameter 121.75 with a 大股 of 56.0268. The text's worked steps print what
  it gives — 一度〇八六五 under the first degree, 二度一七二八 under the second,
  二十五度七七五二 under the twenty-fourth — and the engine's figures agree
  with each to the fourth place or one unit of it.
- **消長**: a 秒 a century passes from the 歲周 to the 周天, 「凡上下消長皆從
  虛度」, so that the 歲差 is 一分五十六秒 three hundred and sixty-seven years
  on, as the work computes for its own day.

**The check is the table itself.** At the epoch the method gives back the
printed 黃道宿次, all twenty-eight lodges within a 分: twenty-four to the same
分, three a 分 across a rounding (氐, 婁, 畢), and 虛, which the text makes
carry the circle's seventy-five 秒. 斗 opens 0.3682 度 past the solstice
against a printed 三六八一. **And 參 comes out at 10.2809**, which is the
10.28 the western sum left for it: the one cell this copy lacks is reached by
the method from the equatorial 參 the copy does print, so the subtraction and
the 術 agree and the derived mark on that cell is no longer the only thing
behind it.

**What kind of frame it is, which the comparison shows and the method
explains.** Set against the stars' own longitudes at the epoch, the 授時 frame
agrees within a degree for the lodges whose 距星 lie near the ecliptic — 斗,
箕, 氐, 井, 鬼 — and stands up to nine degrees off for those that lie far from
it: 室, 奎, 星, 張, 翼. That is what turning an equatorial width into an
ecliptic one does: the boundary is put where the circle through the pole and
the star cuts the ecliptic, and not at the star's own longitude. So `xiudu:
juxing` and `xiudu: shoushi` are two frames and not two measurements of one,
and a body can stand in a different lodge under each. The row is rung 4: one
text, checking itself as thoroughly as a text can.

**Two limits, said.** The degree a body stands at in its lodge is printed in
the degrees every other longitude here is in, three hundred and sixty to the
circle, where the 曆 counts 度 of which a year holds 365.2425. And the epoch's
instant is the sky's solstice of December 1280 and not the 曆's own 氣應: it
decides only how many years a chart stands from the epoch.

**And the third book on the shelf that could have been asked is the wrong
size for the question.** 《中國古代天文與曆法》, 陳久金 · 楊怡, 中國國際廣播
出版社 2010, is a 155-page popular survey in the 中國讀本 series, seventeen
chapters ending on 「中國和歐洲古代天文學的異同」. It talks about 距度 and 歲差
at length — that each 曆's lodge widths differ, that 郭守敬's measurements were
the most accurate of them — and prints no lodge table of any kind. Its own
colophon says 58 千字, and the extract holds 47 515: **the negative is a
statement about what a book of that length can carry**, taken off the 目錄 on
the plate, and not off a search. Established 2026-08-30.

**The other copy on the shelf cannot supply it**, and the reason is structural
rather than a matter of reading. 《曆法通志》's comparative table at its p. 274
carries eight 曆 and 授時 is not one of them; what stands for it is the 紀元
column, under 朱文鑫's own 「元授時黃道度與宋紀元同」 — the identification this
work undercuts by describing its 黃道 degrees as computed rather than taken
over. Reading 參 out of that column would be borrowing a number across an
equation the primary disputes, which is the derivation problem again with one
more step in it. The cells spot-checked there do differ from 授時曆故's, by the
small amounts a conversion would produce, but that is a comparison read at
survey resolution and it is recorded as a reason not to lean on the column
rather than as a measurement.

**And a fourth book on the shelf was surveyed after that negative was written,
which is what reopened it.** 《中國恆星觀測史》, 潘鼐 — 498 pages, unopened
until 2026-08-31 — carries at its 第七章第一節二, printed p. 272, 「至元年間的
二十八宿觀測與元《郭守敬星表》拾遺」. 至元 is this 曆's own epoch and 郭守敬 its
author. The section was read on 2026-10-08 and is § "潘鼐's 表71, the 至元
lodges in a modern study" below: it carries the equatorial widths, 參 among
them, and no ecliptic ones. «This shelf cannot supply it» was a statement
about the files opened by 2026-08-27.

What stood in the way on that day was two things: 參, which this print does
not carry, and an option shape that has to hold an epoch as well as a table,
because the source makes its own numbers a function of a moment. Both are
answered by the method further up, which gives 參 back from its quadrant's sum
and carries the epoch. Read on the plate 2026-08-27. The 考成 column is the one that
could be checked without leaving this shelf, since 《儀象考成》 卷一~卷十六 is
held and its 距星 are the ends of exactly these intervals; that collation has
not been run.

**A source inside the tradition makes the same argument.** 曹仁麟's
《星度指南》 prints a 同治甲子黃道新尺歌 — the lodges against the twelve palaces,
laid for an epoch of 1864 — and then annotates its own table: 「按各宿度，歷數
十年而有差移。但未滿一度，無關出入。若歲月積久，則須改用新尺，星曆家可依歲差
定例推算而知也。」 The degrees drift over decades; under one degree it does not
matter; once enough time has passed the ruler has to be replaced, and
precession is how a 星曆家 knows the new one. That is this section's argument,
made by a practitioner in 1941 about a table of his own — and it is the reason
no 曆 table is shipped as a constant: a constant is
a ruler nobody replaces.

Twenty-six of the twenty-nine lines are copied **verbatim** from the
`sefstars.txt` distributed with Swiss Ephemeris, which is AGPL as this project
is. Two are below its magnitude 5 cut — 胃宿一 (35 Ari, V 4.67) and 鬼宿一
(θ Cnc, V 5.34) — and carry SIMBAD's ICRS astrometry in the same columns,
marked as such in the file. The third is η And, 奎's star since 2026-12-30, on Gaia's astrometry; ζ And stays for
六壬. The identification of the others is the
standard one and is the list the Chinese Wikipedia article on the 二十八宿
gives, and at 奎 that list is not 《儀象考成》's (§ "The lodges of three Qing almanacs, and the star that
opens 奎"); three of them are corroborated from inside the Swiss Ephemeris file
itself, which happens to carry 亢, 房 and 張 under their Chinese names against
κ Vir, π Sco and υ¹ Hya.

### 潘鼐's 表71, the 至元 lodges in a modern study

《中國恆星觀測史》, 潘鼐, 第七章第一節二 (一) 郭守敬所測二十八宿宿度, printed
pp. 272–274, read on the plate on 2026-10-08. The file is a stencil at 92 dpi,
which is under the floor `docs/scans.md` sets for quoting a numeral, so what
is said here of a figure is said where a second thing fixes it and not
otherwise. (二) 郭守敬星表鈎沉, from p. 274, is about recovering the lost star
catalogue; it was read to p. 275 and no further, and nothing is claimed of it.

**What the section is.** A table, 表71 on p. 273, of twenty-eight rows: the
lodge, the star 潘鼐 identifies as its 距星, the 宿度 measured in the 至元
years in 度 and 分, that width in degrees, the difference in right ascension
he computes for 1280, the error, and the same four for the 去極度. The page
before it quotes 《元史·曆志》's 授時曆議, 周天列宿度, on what the widths are
for. So it is the 赤道宿次 this
engine lays `xiudu: shoushi` from, in a third place: 《授時曆故》卷二 is the
first, and the 《元史》 the study reads them off is behind both.

**The widths collate with `SHOUSHI_EQUATOR`, twenty-seven of twenty-eight
figure for figure.** The twenty-eighth is 虛, 8 度 95 分 in the table against
8.9575 in the engine: the table is cut at the 分 and the 曆 carries 虛 to the
秒, which is where the circle's own fraction is lodged. 參 is there, 11 度
10 分, as the 授時曆故 prints it on its equator and does not on its ecliptic.
The reading of a stencil is fixed here by the table it is read against: a
digit misread would have had to be misread into agreement twenty-seven times.
**A second copy of one table, which settles the text and moves no rung.** The
row of `xiudu: shoushi` gains it as a collation.

**It carries no ecliptic widths**, so the one figure the method supplies by
subtraction — 參's 黃道 width, 10.28, from its quadrant's sum — is not
answered here. It is answered in the section below, on a wheel.

**And it says which stars the 至元 frame was measured from.** Twenty-five of
潘鼐's identifications are the engine's stars for the same lodges. One that parts is 奎, ζ And with him and η And in the
Qing catalogues and here (§ "The lodges of three Qing almanacs, and the star that opens 奎"). The two others are recorded as a
choice: he gives 觜 φ¹ Ori and 參 δ Ori, the older pair, where the engine
takes 《儀象考成》's λ Ori and ζ Ori. 表72 on p. 274 follows 觜's width down
through the measurements — 一度 under 一行 and through the Song to 元豐, 半度
at 崇寧, 五分 at 至元, and negative by the end of the Ming — and the text
puts the two stars at equal right ascension a generation before the 曆, and
reads 郭守敬's 五分 as the smallest mark his ring could carry laid
over a difference too small to read. That is the table further down this page
from the other side: laid with φ¹ and δ, 觜 comes out behind 參.

**What that leaves standing.** `xiudu: shoushi` lays its lodges by the 曆's
widths and its method and reads no star, so the identification moves nothing
in it; `xiudu: juxing` reads the stars and takes the Qing pair. A frame of the
至元 stars placed by the sky — the older pair, at the chart's instant — is a
third thing, which nobody on the shelf lays a board on and this engine does
not declare. The divergence of the two 距星 stays recorded with no parameter,
and has a modern study's identification of its 至元 side.

**(二) and (三), read 2026-11-08**, printed pp. 274–281 on PDF 283–290 at
110 dpi, with section 三 (from p. 282, each star of the catalogue named
against the modern catalogues) seen small. (二) 郭守敬星表鈎沉 traces the
catalogue through 梅文鼎, who owned it and lost it, and through 徐發's
周天星度合表. It ends on a Ming manuscript in the 北京圖書館, 《三垣列舍入宿去極集》
in the 《天文匯鈔》, which 潘鼐 takes for an incomplete copy of 郭守敬's
《新測二十八舍雜座諸星入宿去極》: 1373 stars drawn, 741 of them with a
入宿度 and a 去極度. **He reports that it opens on the twenty-eight widths
and on 「黃道十二次宿度」, 「各次入宿度、分、秒亦均與"授時曆經"上相同標題一節
所載完全一致」.** That is the table `gong: ci` stands on, said by a modern
scholar to stand in two Yuan places beside the two 星命 prints on the shelf.
It is a report and not a transcription: the study prints neither table, so
it moves no rung and settles no cell. The manuscript is wanted, and so is
the 《元史·曆志》 it collates with (`docs/open.md` § "The shelf").

(三) measures the catalogue. On 90 stars sampled, 表74, pp. 278–280, puts
the 去極度 at a mean error of 18′ and the 入宿度 at 13′.1, with a systematic
error he reads as an instrument's polar axis set slightly askew. Four of its
rows touch 觜 and 參, as he identifies them: 觜北星 λ Ori at 觜 0 度 20 分,
觜東南星 φ² Ori at 觜 0 度 50 分, 伐南星 ι Ori at 參 1 度 and 廁東南星 γ Lep at
參 4 度 70 分. A 觜 measured from φ¹ Ori, with λ Ori a fifth of a 度 inside
it, and an ι Ori one 度 into a 參 measured from δ Ori, fit his φ¹ and δ. That
is his identification seen from the catalogue's own entries, and it is still
his: the entries are the manuscript's and the stars are his. It leaves the
recorded divergence where it was.

Last checked 2026-11-08.

### 《星學大成》卷一, which opens on the 授時 lodges and the twelve 宮 cut in them

《星學大成》, 明 萬民英撰, 景印文淵閣四庫全書 vol. 809, from the volume's
p. 285. Read on the plate on 2026-10-08, and only so far: the 原序, the 凡例
前引 and leaves 1 to 8 of 卷一, on the volume's pp. 287–292, with the two
diagrams this section turns on rendered at the file's full resolution and
their radial writing turned upright before it was read. The other
twenty-nine juan and the rest of the first are unread.

**What the front of it says.** The 原序 closes 「嘉靖肆拾貳年歲次癸亥十月朔日
易水萬民英謹序」, which is 1563. The 凡例前引 announces three juan of 凡例 — 「上卷定吉凶雜
曜，中卷定觀星節要，下卷論位次強弱、諸家限例」 — and says where the charts
come from: 「余取臺曆諸星圖、神煞及諸家之所散見」. This copy carries no 目錄
between that leaf and 卷一, so a section is reached by the 版心, which gives
the juan and the leaf.

**卷一 opens, under 星曜吉凶圖例, on the frame.** Leaf 1:

> 右周天都計三百六十五度二十分五十秒，分布十二宮，惟子午兩宮每宮計三十度四十
> 三分八十秒，其餘十宮每宮計三十度四十三分七十九秒。歲必三百六十五日零三時而
> 交春，是合周天之度；月必三十日零五時二刻而交節，是合一宮之度。

Two palaces of 30.4380 and ten of 30.4379 are 365.2550, so the hand has
dropped a 五 from 二十五分. Two diagrams follow, each a wheel across two
half-leaves, and between them: 「右周天三百六十五度四分度之一，分配十二宮，其過
宮分秒具於圖中，百秒為分，百分為度」.

**The first is 授時曆法黃道宿度之圖: the ecliptic widths of the twenty-eight
lodges, written along the spokes.** Twenty-one of them are `SHOUSHI_XIUDU`'s
figure for figure — 角十二度八十七分 round to 牛六度九十分 and on through 女,
危, 室, 壁, 奎, 婁, 胃, 柳, 張 and 鬼, with 畢十六度半 and 軫十八度太 said in
the older fractions. Three are the same widths cut at the 度, in a diagram
that has room for a few characters to a spoke: 昴十一度, 星六度, 翼二十度.
虛 and 井 were not read past their 度. 觜 reads 二十五分 where the 曆 has
five. And
**參 is on it, 十度二十八分**, which is the one width 《授時曆故》's print
lacks and the method supplies from its quadrant's sum; its last numeral is
written loosely and is read 八 against the 一 beside it on the same wheel. So
the figure by subtraction has a print, in a hand that abridges and miscopies
elsewhere on the same leaf, and it is the figure the subtraction gave. A
collation: it settles a reading and moves no rung.

**The second is 宿度過宮之圖, and it is the table `gong: ci` was refused for
want of.** One spoke to a 宮, each giving the lodge and the degree at which
that 宮 is entered, to the 秒:

| 宮 | entered at, as the plate reads |
|---|---|
| 丑 | 斗三度七十六分八十五秒 |
| 子 | 女一度三十八秒 |
| 亥 | 危十二度六十四分九十一秒 |
| 戌 | 奎一度七十三分六十三秒 |
| 酉 | 胃三度七十四分五十六秒 |
| 申 | 畢六度八十八分五秒 |
| 未 | 井九度三十四分九十四秒 |
| 午 | 柳三度八十六分八十秒 |
| 巳 | 張十四度三十六分六秒 |
| 辰 | 軫十度七分九十七秒 |
| 卯 | 氐一度十四分五十二秒 |
| 寅 | 尾三度一分十五秒 |

**It checks itself, and the check finds three of the twelve miscopied.** The
twelve are equal on the equator, which is what the leaf's 30.4379 is, and
their widths on the ecliptic are therefore unequal and the same six widths
twice over, a 宮 and the one facing it. Laid along `SHOUSHI_XIUDU`, nine of
these boundaries give that: 亥 and 巳, 戌 and 辰, 酉 and 卯, 申 and 寅 each
come out a pair within a hundredth of a 度 — 32.70, 32.24, 30.02 and 28.30 —
once the three others are set aside. The three are 女, 井 and 張, each out by
about one 度: the facing widths close only with 女 near 二度六分, 井 near 八度
三十四分 and 張 near 十五度二十六分, which is a 二 read 一 with its 分
dropped, an 八 written 九, and 十五度二十 written 十四度三十. What the
symmetry gives is where each boundary must fall to within a few 分, and not
the 秒 the hand would have had before it; so nine cells of this table are
read and checked, and three are bounded and not read.

**What that makes of `gong: ci`.** The value was declared for the 次 as
stretches of 宿度 and refused with no holder named and no table. It has a
table now, laid in a frame with an epoch — the wheel is headed 授時曆法, and
its lodges are the ones `xiudu: shoushi` computes — in the first diagram of a
work with an author, a date and a 提要. That is attribution and transcription
for nine boundaries of twelve. It stays refused by this entry: three cells
want a second copy, the shelf does not yet say whether the work casts by
these boundaries or only prints them — its 起立命, read since and the section
below, takes the 命 to a lodge and a degree off a 量天尺, which is casting in
宿度 without naming this table — and a 宮 cut in 宿度 is a frame carried with
the lodges, which is a decision about what the value computes under `xiudu:
juxing`. The second copy is not far: the
授時's own 黃道十二次宿度 is in the 《元史·曆志》, which is not held.
The second copy arrived on 2026-11-06 by another road, the 《張果星宗》's
copy of the same wheel in the 集成: § "《星學大成》卷三 起大限's figures, and
the 張果星宗's tables of the limits and the 量天尺".

**And the leaves after the wheels are dignities.** Leaves 5 to 8: 星辰分野所屬
廟旺喜樂之圖, which names the twelve 宮 as 白羊 to 雙魚 beside the branches
and the 分野; 星辰入垣之圖 and 星辰升殿之圖, a 曜 to each lodge; 星辰貴格之圖.
None of it is computed, and none of it was read past its headings.

**What these leaves do not hold**, and is what the work was wanted for: how
the 命宮 is taken, which node 羅睺 is, and where 紫氣 is put. The first is in
卷三 and is the section below; the other two are not reached.

Last checked 2026-10-08.

### 《星學大成》卷三 運限起例, where the 命宮 and the order of the twelve are stated

Read on the plate on 2026-10-08: 卷三 leaves 21 to 27, the volume's
pp. 337–340. 卷二 and the rest of 卷三 are verses on the 神煞, a heading and a
歌 apiece, and were paged through and not read. The section opens on leaf 21
verso under 運限起例 and runs 支中人元, 年上起月, 日上起時, 起立命, 起大運,
起小運, 起大限, 起小限 and the 月限.

**起立命 is the rule this board lays the 命宮 by, in a work with an author.**
Leaves 21 verso to 22:

> 看太陽在何宮，以生時加太陽宮起，順數。如太陽在子，即從子上起生時，挨丑順數
> 至卯，便是立命宮。又看太陽躔第幾度，以量天尺對立命躔何宿第幾度。

The hour laid on the palace the Sun is in and counted on to 卯: `minggong:
yuejiang`, which the register quoted from «the texts», unnamed, and attributed
to 《三命通會》 — the same author's other work, which lays the hour on the
month's palace and not on the Sun's. This one is named for the value beside
it. **And the second sentence gives the 命宮 a degree**: the lodge and degree
the 命 stands at, taken off a 量天尺 against the Sun's own. The engine carries
a palace and no degree for it. That is recorded, and it is also the answer to
what the entry above left open: the work casts in 宿度, on the wheels its
first leaves print.

**The twelve are numbered against the branches, and the limits run with
them: both stated, in one sentence.** 起小限, leaves 25 verso to 26:

> 以宮分言，則一命宮、二財帛、三兄弟、四田宅、五男女、六奴僕、七妻妾、八疾厄、
> 九遷移、十官祿、十一福德、十二相貌，逆數右轉；以限度言，則一命宮、二相貌、
> 三福德、四官祿、五遷移、六疾厄、七妻妾、八奴僕、九男女、十田宅、十一兄弟、
> 十二財帛，順數左旋。宮分次第不可亂也。

逆數 is the count against the branches, and the example beside it fixes the
sense: a 小限 「從命宮起逆轉」 goes from a 命 in 丑 to 子 and then to 亥. So
財帛 stands a branch behind the 命宮 and the 大限 walks 命, 相貌, 福德, 官祿
the other way, which is the direction the engine counts in and the order of
limits it took as the independent check. **The direction was carried on
over-determination because no source consulted stated it in terms another
could be held against; this one does.** It is one text, and the
over-determination is still the stronger check, so the row keeps its rung and
loses the sentence that said nobody states it. The work writes 妻妾 where the
engine's list has 夫妻.

**What else the section holds, by name.** 起大運 counts three days to a year
from the 節 and never the 氣 — 「論節不論氣」 — and reckons the remainder by
the 時, a 時 to a 旬, which is the count 《三命通會》 gives and no finer. 起小運
starts a man at 丙寅 forward and a woman at 壬申 back. 起大限 is headed 「琴堂
洞微皆同」 and opens the limits from the degree of the 命, with a table of
童限 by lodge and one case worked from a Sun at 翼十度; its figures were not
collated. They have been since, and the «table» is a rule of three degrees to
a year: § "《星學大成》卷三 起大限's figures, and the 張果星宗's tables of the
limits and the 量天尺". The 月限 follow, and a note on reading the 日宿. None of the limits
is computed.

**Still not reached**: which node 羅睺 is and where 紫氣 is put. The leaves
read name 羅, 計, 孛 and 紫 among the 曜 and give no rule for placing any of
them.

Last checked 2026-10-08.

### 《星學大成》卷四 星盤或問, and the map of the other juan

Read on the plate on 2026-10-08: 卷四 leaves 1 to 7, the volume's
pp. 345–348, where the juan opens under 觀星節要 on a dialogue, 星盤或問,
and then goes over to 括蒼季宗舒's 琴堂五星總斷. The rest of the work was
surveyed by its 版心 every fourteenth page and not read.

**The dialogue gives the reason for the two things the section above
states.** On the order of the twelve, the guest objects that it runs
backwards — 「其敘却乃倒言，何也」 — and the answer is the Sun's day: 財帛,
兄弟 and 田宅 lie under the earth and are told ahead of the person, 遷移 and
the rest are met after noon. On the 命: 「卯時而生，天日俱出東廂…故因日而數至
卯，即卯地而出蒼穹」, the count to 卯 being the count to where the sky comes
up. That is the rule's own account of itself, and it is an account of a
rising: the reading `minggong: ascendant` would take from the degree, said
here of the palace.

**It records a second reading of the 身, and sets it aside.** The guest: 「諸星
家俱以太陰為身」. The answer: 「星家既以太陽數至卯為命，獨不以太陰數至酉為身
…以命對宮之度為身，不可直指太陰為身」. The Moon as the 身 is everybody's and
the 琴堂's; the degree facing the 命 is 萬民英's own, argued. This engine
carries no 身 for this board, so it is recorded with no parameter.

**And it knows the frame drifts.** 「循行次舍，七十年而差一度」, given as why
the 星家 「有準於古而差於今」: a degree in seventy years, where the 授時's own
歲差 is one in sixty-six and a fraction. It does not say what a caster is to
do about it. It is the practitioner's side of the argument § "The frame, which
is twenty-eight stars and not a table" makes, a third time on this shelf.

**The juan, by the 版心.** Sampled, so each boundary is good to fourteen
pages and no better: 卷四 from the volume's p. 345, 卷五 by p. 373, 卷六 by
p. 401, 卷七 by p. 429, 卷八 by p. 443, 卷九 by p. 457, 卷十 by p. 471, 卷十一
by p. 499, 卷十二 by p. 527, 卷十三 by p. 541, 卷十四 by p. 555, 卷十五 by
p. 569, 卷十六 by p. 609, 卷十七 by p. 623, 卷十八 by p. 637, 卷十九 by p. 651,
卷二十 by p. 679, 卷二十一 by p. 693, 卷二十二 by p. 707, 卷二十三 by p. 721,
卷二十四 by p. 749, 卷二十五 by p. 763, 卷二十六 by p. 791, 卷二十七 by
p. 805, 卷二十八 by p. 819, 卷二十九 by p. 833, 卷三十 by p. 847. What each
holds is not known past 卷四.

**羅睺 and 紫氣 are still not found, and a rule for placing them may not be
in the work.** That was a guess, marked as one, and it was wrong about 紫氣:
the section below finds a reckoning for each of the four 餘. As written: the 凡例前引 says the
charts are taken from the 臺曆, and the 起例 that was read lays the 命 and the
limits and places no body. What the work could still say is which of 羅 and
計 it calls 天首, in a 論 on the four 餘, and that has not been looked for
beyond these leaves.

Last checked 2026-10-08.

### 《星學大成》卷十四 to 卷二十二: the 三辰通載, with a reckoning for each of the four 餘

The twenty-six juan from 卷四 leaf 7 to the end of the work were gone through
on 2026-10-08, every page, on tiles of six at a size where a heading reads
and a figure does not; the four leaves quoted below were then rendered at the
file's resolution and read. **So what is said of those four leaves is read,
and what is said of everything else is where it is.**

**What the juan hold**, which corrects the guess the section above closes on:
卷四 and 卷五 are the 琴堂's 五星總斷 and a commentary on a 賦; 卷六 is the
安命論 and the twelve palaces; 卷七 is the limits, 總論諸限, opening on the
洞微百六限; 卷八 and 卷九 are the 琴堂's 虛實五星 and 指金虛實五星; 卷十 is a
耶律's 星命秘訣; 卷十一 and 卷十二 set the 命 in each of the twelve palaces;
卷十三 is the 望斗經 (these seven juan corrected on 2026-12-24, § "《星學大成》's
limits in words"); **卷十四 to 卷二十二 are
headed 三辰通載, a body to a juan or two**; 卷二十三 and 卷二十四 are the
總龜紫府珍藏; 卷二十五 to 卷三十 are 賦, 論 and verse by star and by
combination, closing on a 起太陽法. The first seven 曜 run from 卷十四, 木星,
to 卷十八, which opens on 太陽 under 「三辰通載　六曜」; 太陰 is 卷十九; and
the four 餘 are 卷十九 leaf 29 to 卷二十二.

**The work does carry a rule for placing each 餘, and it is the 算法 this
register read in 《張果星宗》.** Each body opens on a 總龜算法:

> 天乙紫炁星　總龜算法：置積日減一千二百八十八，以一萬二百二十八大數除之，不
> 盡者為殘分，轉一當十，以二百八十為一度，二十八為一分，次下除為秒。平行一
> 日行三分五十七秒。

卷十九 leaf 29, the volume's p. 660. Character for character the procedure
quoted further down this page from the 《古今圖書集成》's 張果星宗, the offset
1288 and the 大數 10228 included. **And the 論 after it says twenty-eight**:
「一宮住二十八箇月，二十八年行一周天」, leaf 30, p. 661 — where the 張果星宗's
總論 says 「凡二十九年行一周」, which that section reads as a round-number
layer parting from its own 算法. In this copy the prose and the reckoning
agree. That is a second copy of one text, the 三辰通載, compiled in 1563 into
a work with an author; it settles the reading 10228 and the 一年一宿 it
states, and it is not a second line for the rate.

> 天首羅睺星　總龜算法：置積日加五百六十，以六千七百九十四逆遊數除之…平行一
> 日行五分三十七秒。

卷二十一 leaf 1, p. 690: the same 560 and 6794, and a printed rate that is
the 大數's own — 365.2575 ⁄ 6794 is 0.0538 度. 卷二十二 leaf 1, p. 704:
「天尾計都星　總龜算法：將羅睺定度加半周天數」.

> 太乙月孛星　總龜算法：置積日加一千二百三十五，以三千二百三十五大數除之…平
> 行一日行十一分二十九秒。

卷二十 leaf 1, p. 674. **This register had 3225 for that 大數, off the
《古今圖書集成》, and it was a misreading.** The 集成's leaf was read again the
same day — 卷580, 第469冊 之一三葉 verso, 月孛算法 孛星篇 — and it prints 「以
三千二百三十五大數除之」 and 「平行一日行十一分二十九秒」, as this copy does.
The rate is the check a digit has: 365.2575 ⁄ 3235 is 0.11291 度 a day, the
十一分二十九秒 printed, and ⁄ 3225 would be 十一分三十三秒. Against the mean
apogee's 3231.5 days 3235 errs by 0.11 %, where the misread figure erred by
0.20 %. The engine places 月孛 from the ephemeris and read neither; what was
wrong was the grade this register gave the system 紫氣's constant sits in,
and it is corrected below, in 紫氣's favour.

**Which node 羅睺 is, the work does not say.** It heads 羅睺 天首 and 計都
天尾, has 羅睺 「逆行天道」 at 「一宮一年半，十八年行一周天」 and calls it
蝕神, and puts 計都 half a circle from it. Head and tail are names; neither
論 says at which of them the Moon crosses northward, and the tiles of the
verses after them show nothing that would. `luohou` stays as attributed.

**The 積日 has an origin nowhere in the work.** The 太陽's own 算法, 卷十八
leaf 1 — 「置積日減一算，以三百六十五日二十五分五十秒為一周天之數除之」 —
counts from the same unnamed epoch. The work's last section, 起太陽法 in 卷三十
leaf 37, the volume's p. 861, was read for it and is a mnemonic: the lodge
the Sun stands in at each month's 朔 — 「正月朔起室，二月奎，三月胃」 under
背閏初過度, 「正月朔起危，二月壁」 under 向閏取中半法 — with a 歌 for each. A
way to the Sun's lodge without a 曆, and no epoch. The leaf before it, 論身宮,
takes the 身 as the Moon's palace, which is the reading 卷四's dialogue sets
aside: one compilation carrying both.

**And the frame is said to be the 授時's a second time.** The 紫炁論's
「行道有黃赤之不同」 aside, each body's 躔度 section runs by the twenty-eight
lodges, which are the wheels of 卷一.

Last checked 2026-10-08.

### 《星學大成》卷三 起大限's figures, and the 張果星宗's tables of the limits and the 量天尺

Read on the plate on 2026-11-06. 《星學大成》卷三 leaves 24 verso to 25,
the volume's p. 339 (djvu p. 344), at the file's full resolution; and in the
《古今圖書集成》's 《張果星宗》, 第468冊 (`W02275`), 卷567 張果星宗一 on djvu
pp. 22–29 and 卷569 張果星宗三 on djvu pp. 38–46. Each 集成 page is three
half-leaves, and 卷567 opens on 之一一葉.

**起大限 is short, and its case is the only figure in it.** Leaves 24
verso to 25:

> 起大限（琴堂洞微皆同）命宮十五為例，以太陽正處為中度，遇交宮隨宮交三度起一歲。
> 如立命在子，女二女三女四共三度起十一歲，女五女六女七共三度起十二歲，女八女九
> 女十起十三歲，後照此順推。如八月十四日太陽在巳翼十度，照量天尺本行下推，即十
> 三歲出童限入寅，二十三卯，三十三辰，四十八巳，五十七午，六十四未，七十五申之例。

So the 命宮 holds the first years, and the 大限 proper begins at eleven to
twenty, a year later for every three degrees between the 命's degree and the
end of its palace. **The 子 palace is counted from 女二**, which is the
reading § "《星學大成》卷一" bounded for the miscopied 女一度三十八秒 of its
own wheel, and the copy below gives in full.

**The case runs one year off the 張果星宗 at two boundaries, and the two
cancel.** It enters 寅 at thirteen, so the 命 is in 丑 and 寅 is 相貌. Its
spans are 相貌 10, 福德 10, 官祿 15, 遷移 9, 疾厄 7 and 妻妾 11. The
《張果星宗》 states 福德 11 and 遷移 8 twice, in verse in 卷567's 年分訣
(「命宮十五貌宮十，福德妻宮十一詳，官祿十五最高位，遷移止有八年糧，疾厄七兮…財帛兄弟五年強，田宅子孫并奴僕，四年之半定毫芒」) and as rates in 卷569's
定行限度法 (below). 《御定五星精義》, which names 「果老五星」 as its source,
gives the same eleven and eight (`QZ-07` on the shelf). Under that table the
case's ages would be 23, 34, 49, 57, 64, 75. The print has 三十三 and
四十八, read twice at full resolution, and every other age matches. So the case
is either two numerals miscopied or a table nobody else on the shelf states.
One copy cannot tell the two apart; the same work's 卷七 does, and they are
miscopied (§ "《星學大成》's limits in words"). **Its thirteen is not reproduced
either.** Taking 翼十 in 巳 to the same fraction of 丑 puts the 命 eleven or
twelve degrees into its palace, which makes fourteen. The table that decides
is the 量天尺, located below and transcribed on 2026-11-08, in § "The 量天尺 of
the 張果星宗, transcribed", where the fourteen stands. The limits this engine
computes since 2026-11-06 follow the two works and not the case, as below.

**The 張果星宗 casts the limits on thirty degrees to a palace, and says
so.** 卷569, 定行限度法, djvu p. 45:

> 百秒為一分，百分為一度。相貌限管十年，一年行三度，四個月行一度。官祿限管十五年，
> 一年行二度，六個月行一度。福德、妻妾每限管十一年，一年行二度七十二分七秒，四個月
> 十二日行一度。遷移限管八年，一年行三度七十五分，三個月零六日行一度。疾厄限管七
> 年，一年行四度二十八分五十秒，二個月二十四日行一度。奴僕、男女、田宅每限管四年
> 半，一年行六度六十分六秒，一個月二十四日行一度。兄弟、財帛每限管五年，一年行六
> 度，兩個月行一度。

Every rate is thirty degrees over the palace's years: 30 ⁄ 11 is 2.7273,
30 ⁄ 7 is 4.2857 and 30 ⁄ 4½ is 6.6667. The three printed seconds are the
hand's truncations of those, and the 分 of the last reads 六十 where the
quotient gives 六十六. 卷567's 定限度法 casts on the same scale:
「以命度在某宮第幾行，則知某歲行限也。如命躔星五度，在星盤中午宮第五行上，
則是十五歲行限…如命躔張十一十二十三度，則是二十歲行限矣。大抵行限早以十一歲起，
行限遲即二十歲止。以星盤度數上起限更便，以量天尺九難」. The plate prints 九難, looked at again on
2026-12-24, and it is most likely a slip for 尤難: casting off the star plate
is handier, and by the ruler harder still. No second copy of the passage has
been read, and nothing computed turns on it. Laid on the 授時 boundaries, 星五 falls in 午's fifth three
degrees and 張十一 to 十三 in its tenth, as the passage says.

**The 量天尺 is a table, and this compilation prints it.** Immediately after
定行限度法 on djvu p. 45 come two grids. The first is 逐年行限度法, headed
欽天監校正 and read 「橫看」, with degrees one to thirty against the ages in
each palace. The second is 授時過宮度, a row for each of 子限 to 亥限 giving
the lodge and degree at each of the palace's thirty, with small characters
beside many cells. It is what 「照量天尺本行下推」 and the 對度 of 卷567's
安命度法 (「如太陽躔子宮虛六度，對著午宮星五度」) read across. Neither grid
was transcribed: they are some four hundred cells, a reader's job with a
brief. djvu p. 46 holds blank 逐年行度 forms, a palace to a block.

**And 卷567 prints the 星學大成's wheel a second time.** djvu p. 28 (之一四葉),
度數所在過宮圖, under the 圖說 the 星學大成 prints between its own wheels:
「度數過宮周天三百六十五度四分度之一，分配十二宮，其過宮分秒具于圖中，百秒為一
分，百分為一度」. Its spokes were turned upright and read. The three cells
that § "《星學大成》卷一" set aside read:

| 宮 | 《星學大成》卷一 | 《張果星宗》, 集成 卷567 |
|---|---|---|
| 子 | 女一度三十八秒 | 女二度六分三十八秒 |
| 未 | 井九度三十四分九十四秒 | 井八度三十四分九十四秒 |
| 巳 | 張十四度三十六分六秒 | 張十五度二十六分六秒 |

These are the readings the symmetry argued: a 二 read 一 with its 分 dropped,
an 八 written 九, and 十五度二十 written 十四度三十. The scan is at the limit
of the resolution at 井's 分, where the 三 is confirmed by the other copy and
by the closure. 柳, 胃, 奎, 危, 斗, 尾, 氐 and 軫 agree with the 星學大成 to
the 秒, and 畢 is not legible past its 分. With the three cells as read, the
six pairs of facing palaces close within a hundredth of a 度: 30.71, 28.66,
28.30, 30.02, 32.24 and 32.70. The verse 度數所在 on djvu p. 22 says the same
at the 度 — 「女二虛危同在子…井八鬼柳俱在未，柳三星張午位迎，張十五分翼軫巳」 —
and every one of its twelve is the 授時 boundary taken down to the 度, bar 斗四
for 斗三度七十六分.

**What that moves.** A second copy settles the text and moves no rung. The
twelve cells of the 授時 宿度過宮 are now read in two copies: eight of them
agree to the 秒, and 畢 to the 分. This is the condition `TODO.md` holds `gong: ci` on,
by the user's word, and it is met. What the row in § "What is refused, and
why" also asked was whether a work casts by these boundaries. Both works do,
for the limits: 起大限's 女二 and 定限度法's rows of 午. The third question,
what `gong: ci` computes when the lodges are laid by `xiudu: juxing`, is a
design question and is not answered by a text. **The user lifted the refusal
the same day**, and it was settled as the 次 riding the lodges. Each palace
opens at the table's lodge and degree, turned into degrees of 360, from that
lodge's opening in whichever frame `xiudu` lays. At the table's epoch, under
`xiudu: shoushi`, that gives the table back and the facing palaces equal to a
hundredth of a degree. Today the 次 stand about fifteen degrees past the
palaces cut at the 中氣, and they are between 27 and 33 degrees wide.
`packages/core/test/ci.test.ts` holds the value to the table, to 起大限's 女二,
and to 定限度法's rows of 午.

**And 卷567's 起例 confirm two rows that stood on the 星學大成 alone.** djvu
p. 23, read on the plate. 十二宮例 names the twelve, 命宮 to 相貌, and states
the direction with a case: 「凡定十二宮者逆數輪轉，如命宮在寅，財帛在丑，兄弟在子，
田宅在亥，男女在戌，奴僕在酉，妻妾在申，疾厄在未，餘同此」. That is the order
the engine counts, from a second work. 安命度法 states the 命宮 on the Sun's
palace: 「以生時加太陽宮順數遇卯，即是命宮也。如太陽在子宮，酉時生人，以酉時加在
子宮，順數到午遇卯，即是命宮也。蓋日出在卯，故以卯為命宮」. That is `minggong:
yuejiang`, worked to the palace the engine gives. The same leaf gives the 命度
by facing degrees, 「以太陽之度對著命宮之度，即是命度也。如太陽躔子宮虛六度，
對著午宮星五度，即為命度；如日躔女三度，對著午宮柳四度是也」. Both pairs sit
at the same place in palaces that face each other and are equal in width, so
they cannot tell a 量天尺 by fraction from one by degree. Confirming moves the
argument and no rung: each row already stood on a stronger check than one
more text. The register names the work beside each, and so does `heldBy`
for `minggong: yuejiang`.

**And the 量天尺 is a ruler of an era, which 《星度指南》 says in words and works
on a case.** Read 2026-11-06 in the typeset edition, `qizheng/xingdu-zhinan.pdf`,
第二篇 星盤起法 and 第七篇 演命式例. The ruler is the twelve palaces laid side
by side, a column of degrees to each, and degrees in one row are 同絡:
「同絡之度，即量天尺中，卯宮氐初度與辰宮直行相貫串之度即是」. It is cut anew as
the lodges move, and a chart takes the one nearest its year: 「再查生年最近之量天尺
（如同治生用同治尺，光緒生用光緒尺）」, 「此尺載在七政四餘曆」. The work prints
its own, 同治甲子黃道新尺歌 of 1864 — 「翼八軫角起自辰，角八亢氐卯里存…星四張翼巳宮輪」
— whose palaces are cut at the 中氣 in lodges of 360 degrees. On that ruler the
row is simply the distance into the palace: 氐初 is thirteen degrees into 卯,
and thirteen degrees into 辰 is 軫四, the 命度 its case prints. **The engine
reproduces the case on its own default board.** For 1886-11-06 寅時 at
Beijing it puts the Sun 13.36° into 卯 and the 命 in 辰, and 13.36° into 辰 is
軫 4.2° under `xiudu: juxing`. The book's 起大限 counts back to the 中氣 and
not along the degrees — 「查曆書逆尋至霜降中氣止…計歷十三日四時，折為四歲尚多
一百六十日…又加起限十歲」 — and the engine puts 霜降 at 10-23 19:39, thirteen
days and 8.4 hours before. Its limits then run year by year and degree by
degree, 巳 from sixteen, 午 from twenty-six, 未 from thirty-seven, 申 from
fifty-two, as 相貌 10, 福德 11 and 官祿 15 give. The picture of the chart in
this edition is a Moira rendering of 2009 and not the 1941 串度表, which it
does not reproduce, so it witnesses nothing.

**What that makes of the 量天尺 for this engine.** Under `gong: zhongqi` the
ruler is derived, not transcribed: a row is a distance into the palace, and
the 命度 is the degree at the Sun's distance into the 命宮, in whichever frame
`xiudu` lays. Under `gong: ci`, with palaces from 27 to 33 degrees, a row
needs a rule — by fraction, by the 度, or by a printed ruler — and the
《張果星宗》's 欽天監校正 table is the text that would say which. Its first
column reads 危十, 女二, 斗三, 尾二, 氐初, 軫九, 張十, 柳三, 井七, 畢五, 胃二
and 奎初. Ten of those are a degree or so before the 授時 table's openings,
which looks like the same 次 carried by precession to the 欽天監's day; 危 and
張 stand further back and may be misread. All of it was read on the plate at
the limit of the scan, and the layout of the rest is not yet understood.
**That reading of the first column was wrong, and so was the precession it
suggested**: transcribed in full on 2026-11-08, the column is the far end of
each palace and not its opening, and the table is the 授時 table's own
ruler. See § "The 量天尺 of the 張果星宗, transcribed" below. **Two counts of the start are on the shelf**: degrees
from the 命度 to the 相貌 boundary, three to a year (《張果星宗》 定限度法,
《御定五星精義》 起大限法, 《星學大成》 起大限), and days from the 中氣 to the
birth, three to a year (《星度指南》). The Sun's daily motion parts them by a
few hundredths, which can move a boundary by a year.

**What the engine computes, since 2026-11-06, on the user's word.** Under
`gong: zhongqi` the board carries the 命度 and the 大限. The 命度 is the point
as far into the 命宮 as the Sun is into its palace, the row of a ruler of
equal palaces. The limits are the 命宮 from the birth, then 相貌, 福德, 官祿,
遷移, 疾厄 and 夫妻 at 10, 11, 15, 8, 7 and 11 years, where every text read
agrees; the board stops there, since 《張果星宗》 gives 奴僕, 男女 and 田宅
four and a half years each and 《御定五星精義》 gives 五, 四 and 四. The age
they open at is `qixian`: `du`, ten and a whole year for every three degrees
or part of three, held by 《張果星宗》, 《御定五星精義》 and 《星學大成》; and
`ri`, ten and a year for every three days back to the 中氣, held by
《星度指南》. Under `gong: ci` the 命度 and `du` are laid by fraction, as § "The
量天尺 of the 張果星宗, transcribed" says. `packages/core/test/limits.test.ts`
holds both to the 丙戌 case: 軫四, thirteen days and four 時, and the entries
in the sixteenth, twenty-sixth, thirty-seventh and fifty-second year.

**And one collation by the way.** On djvu p. 29, 諸曆黃道宿度 tabulates the
ecliptic widths under 統天, 開禧, 會天 and 授時. Its 授時 參 reads
十度二十八分, the width `SHOUSHI_XIUDU` carries from its quadrant's sum and
the 星學大成's wheel prints. That makes a third print, and like the second
it moves no rung.

Last checked 2026-11-06.

### The 量天尺 of the 張果星宗, transcribed

Read on 2026-11-08: 《古今圖書集成》 第468冊 (`W02275`), 卷569 張果星宗三, djvu
p. 45, everything below 定行限度法. Four readers worked blind to one another
from a written brief, one block each, at the page's full resolution. The
cells where the two copies of the ruler part were then read on the plate.
The brief, the transcriptions and the scripts are in
`texts/qizheng/ltc/`.

**What the page holds.** The lower two thirds of the page hold three tables.
The middle band carries the title 逐年行限度法 and 欽天監校正 and holds two
of them. On its right is a calendar read 橫看: seven rows of palaces grouped
by their years (相貌十年, 官祿十五年, 福德 and 夫妻 十一年, 遷移八年, 疾厄七年,
奴僕, 男女 and 田宅 四年半, 兄弟 and 財帛 五年), thirty columns 一度 to 三十度,
and in each cell the date a degree is entered and left, a year to every so
many degrees. It is 定行限度法's rates written out, and it was transcribed and
not checked on the plate. On the band's left, with its last sixteen columns
set in the lower band's right-hand third, is a table of thirty columns 一度 to
三十度 and twenty-one rows. Twelve are labelled 子命 to 亥命 and hold a lodge
and degree, and nine are labelled 相貌限 to 田宅限 and hold ages. The lower
band's other two thirds are 授時過宮度 itself: twelve rows 子限 to 亥限 and
thirty columns of lodge and degree, with small characters beside many cells.
Those are planet names (木, 火, 土, 金, 水, 羅, 計, 孛, 炁), which look like the
rulers of the degrees and are transcribed and not construed. **The 子命 rows
and the 子限 rows are one ruler printed twice**. They are read here as two
copies, and they part on a handful of cells: column 1 of 寅, 卯 and 未 (斗一
or 斗二, 尾一 or 尾二, 柳二 or 柳三, one stroke each), and 子 at column 21,
where 授時過宮度 reads 虛初 on the plate and the other copy 女十一. Each
alternative is the neighbouring degree, and none moves what follows.

**A row is a palace, walked from its far end.** Column 1 is the degree
furthest from the next branch, and column 30 is the degree the palace is
entered from: 子 runs 危十一, 危十 … 危一, 虛九 … 虛初, 女十 … 女二. Column 30
is the 授時 opening taken down to the 度 in eleven palaces of twelve: 女二,
斗三, 尾三, 氐一, 軫十, 張十五, 井八, 畢六, 胃三, 奎一 and 危十二. In the
twelfth, 午 ends on 柳四 and the 柳三 that straddles the boundary is given to
未. The limits walk the same way, from the 命 toward 相貌, so a column's
number counts the degrees still to be crossed.

**A column is a thirtieth of the palace, written as the whole degree it
falls in.** Inside a lodge a row steps one 度 a column. At a lodge's edge it
skips a degree or repeats one, so that it comes back onto thirty equal parts
of the palace. A narrow palace repeats a degree: 寅, 28.30 wide, has 斗一
twice in one copy, and 未 has 鬼一 twice. A wide one drops the degree a
lodge's edge cuts: 辰, 32.25 wide, has no 亢初, 角初 or 軫十八. Measured against
the 授時 palaces of `SHOUSHI_CI_ENTRY`, the whole degree in 331 of the 355
legible cells overlaps the thirtieth it stands for. The other 24 are within
0.86 of a degree of it, and most of those are one run of 奎 in 戌. A row
counted by whole degrees from either end of the palace overlaps in about 240
cells and strays up to 2.4 degrees. So **the ruler is by fraction**: the
answer to the question § "《星學大成》卷三 起大限's figures…" left open. The
facing rows the 命度 is read across are the same column in two palaces, a
row of the 量天尺 being one column of the table.

**The ages count columns, and they count them the same way in every
palace.** The nine lower rows are printed in every third column, 2, 5, 8 …
29, and stand for that column and its two neighbours. They do not depend on
the palace: one set serves all twelve. 相貌 opens at twenty in columns 1–3
and comes down one year each group to eleven in columns 28–30. That is
`qixian: du`, ten and a year for every three degrees or part of three, with
the degree being a thirtieth of the 命宮. Across the rows the years are 相貌
10, 福德 11, 官祿 15, 遷移 8, 疾厄 7 and 妻妾 11, the six the engine lays.
Then come **奴僕 5 and 男女 4**, the 五 and 四 of 《御定五星精義》, where the
same page's calendar labels both 四年半, as 年分訣 and 定行限度法 do. 田宅
opens at 91 to 82 and nothing closes it. So the 張果星宗 as the 集成 prints it
parts from itself after 夫妻. The 四年半 is stated three times. The 5 and 4
are carried by one table, and they keep its ages whole.

**Set against the work's own cases, it is within a degree.** 定限度法's 星五
is column 16 of 午, which gives 十五歲 as the passage says. Its 張十一 to
十三 are columns 4 to 2: twenty for the last two, and nineteen for 張十一,
which stands in the next group. 安命度法's two 對度 pairs fall one column
apart on the table, both in the same direction: 虛六 is column 15 of 子 and
星五 column 16 of 午, and 女三 is column 29 of 子 and 柳四 column 30 of 午.
A degree is the table's own resolution, and the passage reads off 「星盤」, not
off this ruler.

**And 《星學大成》卷三 起大限's case is not reproduced by it.** Its Sun at 翼十
in 巳 is column 19 of 巳 in both copies. Column 19 of 丑 is 斗十四, and the
ages give that column fourteen, not the case's 十三. So the fourteen this
register computed for the case on 2026-11-06 is the table's figure as well,
and the case stays recorded and not followed.

**What it moves.** The question the shelf held open for `gong: ci` is
answered by a text, and the answer is a rule the engine can compute. One
table in two copies on one page is one witness. It is the 《張果星宗》's, and
the 集成's heading 欽天監校正 says only who corrected the print. A second work
states part of it in words: § "《星學大成》's limits in words".

**What the engine computes, since 2026-11-08, on the user's word.** Under
`gong: ci` the board carries the 命度 and, under `qixian: du`, the 大限. The
命度 is the point at the same fraction of the 命宮 as the Sun is of its own
palace, and `du` counts thirtieths of the 命宮, three to a year. Under
`gong: zhongqi` a thirtieth is a degree, so nothing laid under the default
moves. `qixian: ri` is not counted under `gong: ci` and the limits are left
null. Its one text, 《星度指南》, cuts its palaces at the 中氣, where the days
since the 中氣 and the Sun's way into its palace are one span. Under the 次
they part by some fifteen degrees, and no text read says which the count
follows. `packages/core/test/limits.test.ts` holds the 授時 palaces of
`SHOUSHI_CI_ENTRY` to all 357 cells read, each within 0.9 of a 度 of its
thirtieth. It also holds the board's 命度 and opening age to the table's
columns and ages, at the table's epoch under `xiudu: shoushi`, for every
hour.

Last checked 2026-11-08.

### 《星學大成》's limits in words, and its verse of the lodges

Read on 2026-12-24 in the 四庫 volume (`W02223`). 卷六 to 卷十三, djvu
pp. 400–559, were paged on tiles where a heading reads; the leaves quoted
were read at the file's resolution, except the 小限 and 童限 leaves, read at
half of it. The limits are in 卷七 and not in 卷八 to 卷十三, where this
register had placed them.

**卷七 opens on the rule, 洞微百六限起例** (leaf 1, djvu p. 421): 「洞微大限一
百年零六箇月故曰百六」, then

> 命宮十五貌宮十，福德妻宮十一詳，官祿十五最高位，遷移止有八年粮，疾厄七兮共
> 六六，財帛兄弟五年強，田宅子孫并奴僕，四年之半定毫芒。

It is the verse the 《張果星宗》 heads 年分訣, and it construes the 「共六六」
left open there: 15 + 10 + 11 + 15 + 8 + 7 are sixty-six, and the gloss of
疾厄 has it 「六十交入，六十六交出」. All twelve make 100½, the 百六.

**The leaves after it walk the palaces with their ages** (leaves 2–6, djvu
pp. 422–424): 相貌 is entered at sixteen and 「通前二十五年期」, 福德 at
twenty-six, 官祿 「三十七歲入五十一歲出」, 遷移 「五十二歲入五十九歲出」, 疾厄 at
sixty, 妻妾 at sixty-seven, and 奴僕 at seventy-eight. Past it the verse gives
男女 eighty-one and 田宅 eighty-four, which is not four and a half years each,
as its own heading 「共十三歲半」 asks. The engine lays nothing past 妻妾.

**So 卷三 起大限's case is miscopied.** Its 福德 10 and 遷移 9 are against
the eleven and the eight its own work states in verse, in headings and in
ages, and 卷九's gloss on a 賦 counts by the same (leaves 22–23, djvu p. 469:
福德 at twenty-six or seven, 官祿 at thirty-six or seven, 「五十二歲入遷移，
六十歲入疾厄」). The two numerals are slips. Its opening at thirteen, where the
rule gives fourteen, is still not explained.

**The opening age is another matter, and here the 洞微 has a rule of its
own.** Every age above has the 命宮 hold its fifteen years whole, so 相貌
opens at sixteen for everybody and no degree is asked for. `qixian: du` and
`ri` open it between eleven and twenty by the 命度 or by days. 卷三 states
the degrees in the same work and heads them 「琴堂洞微皆同」, so the work prints
both and does not reconcile them. The 《張果星宗》 knows the fifteen as 古之法.
**It is `qixian: ming` since 2026-12-24, on the user's word**, laid under
either `gong`, since it reads neither a degree nor a day.
`test/limits.test.ts` holds it to the ages of the leaves above.

**A palace shared equally over its years is stated in a second work.** 卷八
leaf 20 (djvu p. 455), glossing 「洞微限主有生意」: 「如命宮十五年，一年行二度；相貌
宮十年，一年行三度」. Those are 定行限度法's rates, thirty degrees to a palace. It
gives the rate and not the ages that open the limits, and it says nothing of
a palace wider or narrower than thirty.

**And 卷六 gives a 對度 of its own** (leaf 1, djvu p. 402): 「余命太陽在斗十九，
對度是張一，當以張一度立命是也」. On the 授時 palaces of `SHOUSHI_CI_ENTRY` 斗十九
is 0.531 to 0.566 of the way through 丑, and 張一 is 0.536 to 0.568 through 午:
the same fraction. Counted by whole degrees from the palace's opening, 斗十九
faces 張初, and from its far end mostly 張二. It is one case at a degree's
resolution, from a second work, and it is what `gong: ci` computes.

**The verse 約二十八宿過宮度數歌** (卷一 leaves 15–16, djvu p. 301) gives 氐一,
尾三, 斗三, 女一, 危十二, 奎一, 胃三, 畢六, 井八, 柳三, 張十四 and 軫九. It
shares 女一 and 張十四 with the work's own wheel, so those two are not the
wheel's slips alone; it has the 井八 of the 《張果星宗》 where the wheel has
井九; and its 軫九 is nobody else's. It closes by calling its figures an
outline, 「其詳具於三辰通載」. The cells the engine follows stand on the closure
of the facing palaces and on the other copy, and 卷三 counts 子 from 女二.

**Two minor limits are stated in 卷七, and nothing here lays them.** The 小限
(leaves 20–21, djvu p. 431) goes 「從命宮起逆行，一年移一宮，遇生日即交也，不論男女
皆同」, which agrees with 卷三's 起小限. The 童限 (leaf 37, djvu p. 439) is
「一命二財三疾厄，四妻五福順行流，六歲却從官祿起」.

**The 飛限 moves the year inside the great limit** (卷七 leaves 21–24, djvu
pp. 431–433, read 2026-12-24; nothing here lays it):

> 一二本限裏，三四對照衝，三合五六載，其年見吉凶。陽宮逆取順行去，陰宮順取逆行同。
> 三合各一歲，本宮兩歲從。若能用此法，端的是飛宮。

Two years in the limit's own palace, two in the facing one, one in each of the
other two of its triad; the round of six begins again and is cut where the
palace's years end. The work then lists it age by age from one to a hundred.
The list has 命 to fifteen, 相貌 16–25, 福德 26–36, 官祿 37–51, 遷移 52–59, 疾厄
60–66 and 妻妾 67–77, a further statement of the 命宮 held whole; past it 奴僕 runs
78–82, 男女 83–86, 田宅 87–91, 兄弟 92–96 and 財帛 97–100.

**Which of the triad comes first is not settled inside the work.** Its diagram
(leaf 22, 命宮 in 子) is headed 陽前 over 申子辰 and 寅午戌 and 陰後 over 亥卯未
and 巳酉丑: forward from a yang palace, backward from a yin one. The cells
legible for the ages to fifty-one keep to that, with five and eleven in 辰 and
six and twelve in 申. The list has five in 男女 and six in 遷移, which with 命
in 子 is 申 first, and it leaves the heading's order again in 疾厄, 妻妾 and
奴僕. The gloss says that practitioners differ over 陽前陰後. Some cells past
fifty-one could not be read with confidence.

**The 竹羅三限 are three limits ruled by the lords of a triad** (leaves 24–28,
djvu pp. 433–435; nothing here lays them). The lords, first, middle and last,
by a birth between sunrise and sunset or outside it:

| 命宮 in | by day | by night |
|---|---|---|
| 寅午戌 | 日 木 土 | 木 日 土 |
| 亥卯未 | 金 火 月 | 火 金 月 |
| 申子辰 | 土 水 木 | 水 土 木 |
| 巳酉丑 | 金 月 火 | 月 金 火 |

The list on leaf 24 prints 水 for the 木 of 寅午戌; the verse on leaf 26 has 木.
Each star has a number, 水 1, 火 2, 木 3, 金 4 and 土 5, with 太陽 taking 火's
and 太陰 水's. That age stands in the palace where the star is; every ten years
go back to the third palace, counting inclusively, and the odd years go forward
one by one. The work's case is 土 in 巳: 「便從巳上起五歲，大數十五在卯二十五丑
二十六却回寅」. Its wheel (leaf 27) does the same from 太陰 in 戌, one in 戌,
eleven in 申, twenty-one in 午 and twenty-seven in 子, where the middle limit
takes over at twenty-eight. How long each limit lasts is given by a separate
list of years to a planet, 水 24, 木 30, 土 26, 金 26 and 火 28, and the wheel's
change at twenty-eight was not derived from it.

The work quotes 安慶信齋 for using the two together, the 竹羅 first and the 飛限
second, and for three ways the 竹羅 goes wrong: the hour of birth, the star's
crossing of a palace, and the change of limit. The 日限, 月限, 木限, 火限, 土限,
金限, 水限 and 總限 that follow (leaves 28–32) are verses of judgement, seen on
tiles and not transcribed.

### 觜 and 參, which is the finding

The one place the list is a choice, and it is a large one.

Precession does not move the 距星 together. It drove the width of 觜 down
through zero, so that after the thirteenth century φ¹ Ori stood **east** of
δ Ori and the two 宿 came out in the wrong order — with 觜, the needle of the
twenty-eight, holding 參's width and 參 reduced to a sliver. The Jesuits at the
end of the Ming met this by printing 參 before 觜, which was resisted. In
乾隆十七年 (1752) 《儀象考成》 settled it the other way: it **moved the two
distances**, to λ Ori for 觜 and ζ Ori for 參, and the transmitted order came
back.

**《欽定儀象考成》, 允祿 et al., 四庫全書本 子部 天文算法類, 卷一 恆星總紀** —
the work states it, and states its reasoning, in one passage:

> 二十八宿次舍，自古皆觜宿在前，參宿在後。其以何星作距，古無明文。《唐書》云
> 「古以參右肩為距」，失之太遠。《文獻通考》載宋兩朝《天文志》云「觜三星距西
> 南星，參十星距中星西第一星」。西法觜宿距中上星，參宿亦距中西一星。今按：
> 觜宿中上星在西南星前僅六分餘，而西南星小、中上星大，則以中上星作距可也。
> 若參宿以中西一星作距，則觜宿之黃道度已在參宿後一度餘，即赤道度亦在參宿後
> 三十一分餘。今依次順序，以參宿中三星之東一星作距星，則觜宿黃道度恆在參前
> 一度弱，與觜前參後之序合。

觜's 距 is 中上星, which is λ Ori; 參's is 中三星之東一星, the eastern of the
belt's three, which is ζ Ori. Three prior assignments are named and refused on
the way — the 《唐書》's 參右肩 as 失之太遠, the Song 《天文志》's pair by way of
《文獻通考》, and the 西法's own 參距中西一星 — so the choice is argued and not
merely decreed. The passage is at PDF pp. 7–8 of the 卷一~卷三 scan on the
shelf; the reading was taken off the page images, the OCR of that volume being
worthless.

This engine takes the Qing assignment, and the measurement agrees with the
authority rather than standing in for it:

| laid with | ring closes | out of order | width of 觜 |
|---|---|---|---|
| φ¹ Ori and δ Ori | yes | **1 of 28** | **−1.24°** |
| λ Ori and ζ Ori | yes | 0 of 28 | 0.97° |

**0.97° is the text's own 一度弱, and the text's own table says so twice
over.** 儀象考成 counts 360 to the circle, as its 宮度分秒 columns do, so
「觜宿黃道度恆在參前一度弱」 is the quantity this engine measures from the
stars. It is also a quantity the work computes, in 卷七 恆星黃道經緯度表六
黃道實沈宮, where the two 距星 stand at 觜宿一 申 20° 07′ 18″ and 參宿一 申
21° 06′ 45″:

| 觜's width, 參宿一 less 觜宿一 | |
|---|---|
| the table's own two numbers | 0° 59′ 27″ = **0.9908°** |
| the stars, through sweph | 0° 58′ 29″ = **0.9747°** |

Fifty-eight arcseconds apart, both of them 一度弱, and neither derived from
the other. **The 距星 the engine reads and the 距星 the source tabulates are
the same two stars in the same place to within a minute of arc**, which is the
comparison this section could not make while the work was only cited.

The same page carries the prose's other number. 卷一 says the 中上星 stands
「僅六分餘」 ahead of the 西南星; the table puts 觜宿二, the 西南星, at
申 20° 00′ 51″, which is **6′ 27″** behind 觜宿一. The argument and the
ephemeris agree with each other, which is not something either could establish
alone.

**The verification of the frame is over-determination, and it is now joined by
three stars checked against printed places.** Nothing here copies a table of
宿度 — there is no reference implementation of "the boundaries are where the
stars are" — so what carries the frame is the same argument the 值日宿 epoch
stands on: twenty-eight widths, each with a transmitted shape, and the ring
has to close on 360°. A single wrong 距星 either reverses a pair or doubles a
width. 觜 is the tightest of the twenty-eight constraints, about a degree wide,
and only one pair of stars threads it. The test walks the ring at five epochs
from 1700 to 2200.

**What the 儀象考成 scan adds is printed places at a stated epoch.** 卷二
declares it — 「今以乾隆九年甲子恆星黃赤經緯度…各將赤道歲差列於其下」, so
**1744, with per-star precession** — and 卷二 to 卷十三 carry one 宮 apiece,
which is where the twenty-eight are. Three have been read off so far, the two
of the 觜/參 finding above and 斗宿一, which is the one whose row can be given
in full because its page carries every column:

| 斗宿一 φ Sgr | 儀象考成, 1744 | this engine, 1744-01-01 | Δ |
|---|---|---|---|
| 黃道經 | 丑 6° 35′ 42″ | 丑 6° 35′ 41.5″ | **0.5″** |
| 黃道緯 | 南 3° 54′ 35″ | 南 3° 55′ 17.1″ | 42.1″ |
| 赤道經 | 丑 7° 24′ 13″ | 丑 7° 24′ 12.4″ | **0.6″** |
| 赤道緯 | 南 27° 13′ 25″ | 南 27° 13′ 34.7″ | 9.7″ |
| 赤道歲差 | 加 57.07″/yr | 56.32″/yr by m + n·sin α·tan δ | 0.75″ |

**The column that misses is not the column the frame reads, and the table
misses it against itself.** Carry the table's own 赤道 place to the ecliptic
under 儀象考成's own 黃赤大距 of 23°29′30″ and its 黃道經 comes back to the
last printed digit, 0.0″; its 黃道緯 comes back 29″ away. Under the true
obliquity of 1744, 23°28′28″, the longitude is still right to 0.5″ and the
latitude is 32″ off the other way. So the 黃道 columns are computed from the
赤道 ones rather than measured twice — they are not two witnesses — and the
latitude column is the weak one in the source, not here.

**斗宿一's sub-arcsecond agreement is luckier than the catalogue is good, and
觜宿一 is the proof.** Three stars now have residuals in ecliptic longitude:
0.5″ for 斗宿一, 7.6″ for 參宿一, and **50.5″ for 觜宿一**. Tens of
arcseconds is the honest scale of an eighteenth-century place — the
declination residual said so before there was a second star to confirm it —
and a coordinate landing inside a second is chance. Read the table as good to
about a minute of arc per star and no better.

A minute of arc is still far finer than anything this frame is asked for. A 宿
boundary decides which lodge a planet is in; the narrowest of the twenty-eight,
觜, is a degree wide, so the worst residual here is a seventieth of the
tightest question the frame ever answers, and against an average 宿 of some
thirteen degrees it is under a thousandth. **What the check establishes is
that this frame and a printed
Qing frame describe the same stars, at an epoch 282 years back, well inside
the tolerance the board reads them at.** Twenty-five of the twenty-eight
remain unread; 卷二 to 卷十三 are on the shelf, so it is work rather than a
gap.

Against the transmitted 赤道距度 in 365¼ 度 — which is a *different quantity*,
equatorial where these are ecliptic, and so a check on shape and never on
value — the twenty-eight come out ordered alike and sized alike: 井 widest at
both (30.4° against 33), 鬼 narrow at both (4.6 against 4), 房 4.9 against 5,
室 15.7 against 16, 張 18.0 against 18. Read that as the shape agreeing, not
as the numbers agreeing; where they differ by three or four degrees, the
obliquity is the reason and neither is wrong.

### 四餘 — four of them, and what the fourth is worth

**羅睺 is not Rahu, and this is the parameter most likely to be set wrong by
someone reasoning from India.** The name moved twice. 羅睺 began as the
ascending node; from the late Tang and early Song it was the **descending**
node (交初), and 計都, which had begun as the lunar apogee, took the ascending
one (交中). 湯若望's reform for the 時憲曆 put them back the Indian way round.
The 星命家 did not follow: the astrological tradition keeps the old law, 羅睺
at the descending node as 火餘 and 計都 at the ascending as 土餘. So `luohou`
defaults to `descending` — the art's convention, not the calendar office's —
and `ascending` is implemented, since it is one call either way and a reader
working from a Qing 曆 needs it.

**From a Qing 曆 before 1740.** The memorials at the head of the 協紀 (華齡
typesetting pp. 5 and 8, read 2026-12-24) say who laid it so and when it
stopped. The bureau: 「《七政》、《時憲書》之羅睺，《新法算書》以中交為羅睺，星命家
以為羅睺屬火，計都屬土，遂謂顛倒羅計……應俱依古改正」. The council, answering:
「中法以天首屬羅，天尾屬計，自古而然。今以西法起算……遂以羅為尾、計為首。查羅、
計止入《七政書》內，應如所奏，依古改正」. The first memorial is dated 乾隆五年
六月十五日, 1740. So `ascending` is the 《新法算書》's, reported in print by
officials undoing it, and the 星命家 are named as those who kept the other. The
same answer asks that 紫氣, dropped as having nothing to be computed from, be
put back to make the four. A report and not a holder: the 《新法算書》 is not
held.

月孛 is the lunar apogee, which is 計都's original definition inherited, and it
is 水餘.

**Each 餘 has its planet's phase, and one work says so twice** (2026-10-25).
《御定五星精義》, 故宮珍本叢刊 第423冊 p. 8, 四餘所屬: 「紫炁為木之餘。月孛為水之餘。
羅睺為火之餘。計都為土之餘」 — transcribed as `W02262`, and read there on the
plate. The same work's 論恩難仇用, p. 9, names each planet's four relations
and sets every remainder beside its planet in every row — 「木以水孛為恩。以金為
難。以土計為仇。以火羅為用」 — which is the four phases again, stated through the
cycle rather than as a list. Venus has no 餘. The phases the engine carries
(`QizhengBody.element`) are these; 太陽 and 太陰 carry none, and the drawing
inks them so. The 論恩難仇用's row for the Sun fits no single phase. The row
for the Moon — 金 its 恩, 水孛 its 次恩, 土計 its 難, 火羅 its 仇, 木炁 its 用 —
is water's four relations with water itself as a second 恩, and **a lens
relates the Moon as water on that row** (`MOON_LENS_PHASE`), on the user's
word of 2026-10-25: one row of one work, rung 5, and the engine's body keeps
no phase, so nothing but the lens reads it. A second work is located and not read:
《星度指南》 carries the same four in the 合編's text recovered from its scan,
which is a finding aid until the plate is read. The same page of the 五星精義
states whose each palace is (十二宮所屬: 子丑 土, 寅亥 木, 卯戌 火, 辰酉 金, 巳申
水, 午 the Sun's, 未 the Moon's) and where each governor is at home (七政歸垣:
「木躔寅亥二宮。火躔卯戌二宮。金躔辰酉二宮。水躔巳申二宮。土躔子丑二宮。日躔午宮。月躔未
宮。謂之歸垣」). **The two tables give every palace the same owner**, which is
the check one on the other, and the 所屬 closes on the reason — 「次遠于日者為木
星，故寅亥二宮屬木。最遠于日者為土星，故子丑二宮屬土」, the order by distance from
the Sun. Both are in the engine as `GUIYUAN`, for the lens.

**The three that are computed are computed as mean elements, deliberately.**
They are 隱曜 — positions rather than bodies, none of them ever observed — and
what the tradition transmits for them is a mean motion: eighteen years and
some for the nodes, a little under nine for the apogee. The osculating node
swings a degree and a half either side of the mean inside a fortnight, which
is a quantity no text that names 羅睺 was ever describing. `SE_MEAN_NODE` and
`SE_MEAN_APOG`, and the choice is stated here because nothing in the output
would reveal it.

**紫氣 is off, and the output says 三餘 — but the reason is narrower than it
looks, and one wrong version of it is worth stating so nobody re-derives it.**

The rate arrives at twenty-eight years three ways, and they are one motion:

| transmission | rate | round |
|---|---|---|
| 一年一宿, one lodge a year — the common statement, referred to the 閏法, since nineteen years take seven intercalations and twenty-eight about ten | 12.857 °/yr | 28.00 yr |
| 一日行一度 over twenty-eight days — 劉定之 (1409–1469) 《雜志》, in a table of Babylonian goal-years; reported in Kotyk, *The Sinicization of Indo-Iranian Astrology in Medieval China*, Sino-Platonic Papers 282, pp. 54 and 79 | 12.857 °/yr | 28.00 yr |
| 一日行三分五十七秒, the 大數 procedure below — 《張果星宗》, whose 三辰通載 section opens it | 12.857 °/yr | 28.00 yr |

**A fourth transmission says twenty-nine, and it is not a misprint.** Three
witnesses print a 星曜行度 table of round numbers in which 「紫氣二十九日行一
度，大約二十九月一宮，二十九年一周天」: 《古今圖書集成》 藝術典 星命部 卷565–577
(read on the plate, 第468冊 leaf 23), 《星平集腋統宗》 at 故宮 423 p. 164 (道光壬辰
1832), and 楊國正's 七政四餘論命術講義 p. 12, which reprints the 集成's wording
including its closing clause. The three columns of each row check against each
other — 29 × 365.25 = 10 592 days = 29.00 years — so one digit did not slip.
**And the same work carries both numbers.** The 紫炁總論 that stands two columns
from the 大數 procedure on the same leaf ends 「凡二十九年行一周」. Read on the
plate 2026-09-01. What that settles is written below, under the layers.

**The trap is the unit, and it is the reason this row exists.** A 度 is
¹⁄₃₆₅.₂₅ of the circle, not ¹⁄₃₆₀. Read "one degree every twenty-eight days"
as ¹⁄₃₆₀ and the round comes out 27.60 years and the rate 13.044 °/yr, which
disagrees with 一年一宿 by 0.19 °/yr — enough to look like a second tradition
and to put 紫氣 two lodges elsewhere within a century. Read it as 度 and it is
365.25 ⁄ 28 = one circuit in twenty-eight years, which is 一年一宿 stated
arithmetically. The two are the same rate and always were. A 七政四餘天星擇日
lecture giving 每日行兩分六秒 sexagesimally — 12.783 °/yr — is the same figure
rounded, 2′07″ being the exact value.

**It is stated as a procedure, with an epoch constant, and this entry used to
say two independent lines carried it. That was one line counted twice.** The
claim was that 《古今圖書集成》 星命部 carried a 定度法 for each of the eleven
under the heading 三辰通載·紫氣, and that 《張果星宗》 卷八 氣星篇 carried the
same one. The 集成's own 卷目錄, read on the plate, says what the 集成 is
reproducing:

> 第五百八十卷目錄　星命部彙考十六　張果星宗十四　　太陽算法 日篇 …
> 炁星篇　紫氣總論　紫氣躔度　紫氣歌斷　紫氣入宮　算法 孛星篇 …

The eleven 算法 are 《張果星宗》, printed inside the 星命部彙考 — 張果星宗 十二
through 十五 at 卷578 to 卷581 — and **三辰通載 is not a second work but the
opening section of 張果星宗十二** at 卷578, which is why the vernacular
abridgement files the procedure under that name. So the 集成 and 《張果星宗》 are
one witness reproduced twice, not two agreeing witnesses, and this file's
standard is not met by them. 《星學大成》 carries 三辰通載 under a heading of its
own, 卷十四 to 卷二十二, and that is a second copy of the same text: §
"《星學大成》卷十四 to 卷二十二: the 三辰通載, with a reckoning for each of the four
餘". Read on the plate 2026-09-01, 第469冊 leaves 1, 19
and 24 for the three 卷目錄 and leaf 24 for the procedure itself:

> 紫氣筭法　炁星篇
> 置積日減一千二百八十八。以一萬二百二十八大數除之。不盡爲殘分。轉一當十。以
> 二百八十爲一度。二十八爲一分。次下除爲秒。平行：一日行三分五十七秒。

**What the plate does buy is the text.** The procedure was known here only from
`gujin-tushu-jicheng-xingming-baihua` p. 234, a modern vernacular abridgement
photographed with a phone; it is now read at 300 dpi off the 中華書局 影印, and
every character of it, the 大數 10228 and the offset 1288 included, stands as
quoted. That is a collation and it moves the text, not the count — see § "What a
second copy of one text buys".

Take the accumulated days, **subtract 1288**, divide by the 大數 10228, take
the residue tenfold, 280 to the 度 and 28 to the 分. The scheme closes on
itself: 10228 × 10 ⁄ 280 = 365.29 度, a circle; the rate 10⁄280 = ¹⁄₂₈ 度 a day
is 3.57 分 at 一度百分, which is the 三分五十七秒 printed; and 10228 days is
28.003 tropical years, which is 28.00 of the 365.25-day years the 度 is cut
from — the year the scheme is stated in and the one that makes 一年一宿 exact. Nothing here is approximate except the arithmetic of a
fourteenth-century almanac.

**And the system it sits in is checkable, which is what gives it weight.** The
same series gives 羅睺 「置積日加五百六十，以六千七百九十四逆遊數除之」 at 卷581
and 月孛 「置積日加一千二百三十五，以三千二百三十五大數除之」 on the leaf
before the 紫氣's, 計都 being 「將羅睺定度加半周天數」 and so not independent. Both read on the
plate 2026-09-01, 第469冊 leaves 24 and 30. Against the sky:

| | 大數 | true period | error |
|---|---|---|---|
| 羅睺 · 計都 | 6794 d | 6793.48 d, the mean node | **0.01 %** |
| 月孛 | 3235 d | 3231.50 d, the mean apogee | 0.11 % |
| 紫氣 | 10228 d | — | — |

So this is not a table someone invented for a quantity with no referent: it is
a working ephemeris whose two verifiable constants are right, carrying a third
for a body that has none.

**The tradition says 紫氣 has no referent, in its own words, and says the same
of 月孛.** The 紫炁總論 that follows the procedure on the same leaf opens 「天乙
紫炁。續木之餘。**在天無象**。以木德最厚。立此名以追步。其餘光用之。效久不
廢。其行度無伏見遲留」 — in the heavens it has no figure; the name was instituted
in order to track it; its residual light is used, and the effect has long endured
undiminished; and its motion has no station and no retrogradation, which is the
uniform prograde motion the procedure computes. The 月孛總論 on the same leaf
opens the same way — 「太乙月孛乃水之餘。**在天無象**」 — for a body this engine
does place, from `SE_MEAN_APOG`. **So «no referent» is this project's
distinction and not the source's**, and stating it as the tradition's would be
attributing to it a division it does not make. What is true is narrower: the
apogee has a modern referent and 紫氣 has none, which is a fact about what
astronomy recovered and not about how the four were transmitted.

**The twenty-eight and the twenty-nine are layers of one text, which is now
shown rather than inferred.** They stand two columns apart on one leaf, in one
work, under one compiler: a 算法 whose 大數 is a computational constant, and a
總論 whose 「凡二十九年行一周」 belongs with the 星曜行度 table of round numbers,
where 月孛 is «nine» for 8.85 and the nodes «eighteen» for 18.6. **The round
layer is gradeable against the sky on the two bodies that have a referent, and
it fails**: propagated from 1886 to 2026 the mnemonic 月孛 is 98° out and the
mnemonic nodes 87°, against 6.1° and 0.2° for the 大數. A layer that misses by
three palaces on both checkable bodies is a table for remembering and not for
computing, and this engine already declines it for the three it places. That is
a divergence recorded, not a school declared: a layer is not a lineage, and
`docs/parameters.md`'s rule that no value is ever named for a recension holds
here for the same reason.

**The origin those constants count from is not stated, and was solved for
here — twice, both times inconclusively.** The offsets are all present, −1288
for 紫氣, +560 for 羅睺, +1235 for 月孛, but they are offsets *within* an era
whose origin the passage never gives; the modern gloss beside it is confused,
calling 積日 「太初元曆起始至作者著書的年數」, years where the arithmetic needs
days.

Inverting the two real rules against this engine's own positions does not
recover it. The residues cannot: 羅睺 fixes 積日 modulo 6794 and 月孛 modulo
3235, and since gcd(6794, 10228) = 2, **no combination of the two determines
紫氣's phase modulo 10228** — the moduli are near-coprime and the information
simply is not there. Searching the absolute origin instead needs the zero of
the 度 scale, which the passage also does not state: left free it absorbs
everything, and candidate origins recur about every six years. Fixed at
角宿初度 — the reading the source's own 二十八宿度數 table argues for, since it
begins 「角木十一度，亢金十度」 — the search returns one origin per 1395 years,
but on an assumption no source supports.

**And it would not matter, which is the finding.** Calibrate the whole system
at 1300, near the texts' own era, and let the two checkable rules run:

| | 1300 | 1500 | 1700 | 1886 | 2026 |
|---|---|---|---|---|---|
| 羅睺 | 0.92° | 0.59° | 0.26° | 0.03° | 0.25° |
| 月孛 | 0° | 9.2° | 18.3° | 26.5° | **32.6°** |

Two remainders, one table, one kind of rule, and after seven centuries one is
good to a quarter of a degree and the other is wrong by a palace and a little
over. The difference is the 大數: 6794 days against a true 6793.48 is an
error of 0.01 %, while 3235 against 3231.50 is 0.11 %, and 0.11 % compounds
to 33° over 726 years. The 月孛 row was recomputed on 2026-10-08, when the
大數 was read again and found to be 3235: it is the true place at 1300
carried forward at the rule's rate and set against the sky. The row it
replaces was run with 3225 and closed on 69°. The 羅睺 row is as it was.

紫氣's 大數 is 10228 and there is nothing to weigh it against. It might be a
羅睺 and it might be a 月孛, and **the test that would say which is having a
referent in the sky, which is the one thing 紫氣 does not have.**

**That much stands. What this entry used to draw from it does not, and the
arithmetic is the reason.** It read «unbounded in principle, and no source can
close it», which describes a quantity; what the table above measures is a
quantity times a lever arm. The drift a rate error produces is ε × 360° × the
circuits run since the anchor, so 0.11 % reaches 33° over the 726 years from
1300 and 1.9° over the 4.97 circuits from 1886. **A rate error is bounded and an
anchor's resolution is bounded, so their sum is**; what is unbounded is only the
distance a calibration is carried. Both bounds are readings of the evidence and
neither is a property of 紫氣. The 1886 board below is where an anchor would come
from, and what it is worth is a palace: the error on a placement taken from it
is that palace's ±15° plus about 2° of drift if 紫氣's constant is no worse than
the worse of its two checkable siblings — and nothing establishes that it is not
worse, which is the real residue and belongs in an output rather than in a
refusal.

**So the board carries the fourth 餘, and carries what it is worth with it.**
`ziqi: yinianyisu` is the default; `off` lays the board without it and the
output then says 三餘. Both halves of the placement are rung 5 — one plate for
the anchor, one work for the rate, see the rungs below — and this project's rule
for a rung-5 quantity is that its rung is written down, not that the quantity is
withheld: 年命 ships at the same grade.
**That grade was passed on 2026-12-29**, when the counts of two calendars and four of
their almanacs were read: § "紫氣 as two calendars counted it". 紫氣 travelled as a palace
until then and travels as a degree since. The line under every board says that it is placed by a
calendar's rule, where the other three are read off the sky.

For what it is worth against a future check: 曹仁麟's 《星度指南》 (preface
民國三十年, 1941) 第七篇 works a chart for 光緒丙戌年十月十一日寅時 —
**1886-11-06**, whose four pillars 丙戌 · 戊戌 · 庚午 · 戊寅 and lunar date
10/11 this engine reproduces — and puts 炁 in 巳宮, with 羅 and 孛 in 亥宮 and
計 in 巳宮 where the engine computes 羅睺 亥 3.55°, 月孛 亥 9.16°, 計都 巳
3.55°. It fixes a palace and not a degree, ±15°, the plate that would carry
the degree being a scan whose cells do not resolve — but it is an independent
test any solved origin has to pass. **It is also an epoch, in the sense the
arithmetic needs**: a linear rule is fixed by a rate and any one dated position,
and the 積日 origin the printed procedure asks for is redundant once a dated
position is in hand. What was missing was never a citable epoch. What is missing
is a second one. **It arrived on 2026-12-29**: § "The forty wheels of the 鄭氏星案".

**Where the two quantities stand on the ladder, and it is the same rung.** The
**rate** is one work — 《張果星宗》, in two impressions of itself — which
contradicts itself between its 算法 and its 總論 and is graded only through its
two siblings; a text that disagrees with itself about the quantity is not a text
that checks itself, so it is rung 5 and not rung 4. The **anchor** is one plate,
《星度指南》 1886, redundant about the chart and not about 紫氣: rung 4 can be
argued and rung 5 can, and `docs/notes.md` says the register takes the weaker.
Both at 5. **That is a fall**: this entry stood on «two witnesses, which is the
count this file asks for», and the count was wrong. Nothing was overturned by a
better source — the shelf grew and the reading of what was already on it
corrected. **At 4 since 2026-12-29**, when the cases of the 《張果星宗》 were found to
keep its 大數.

**And the 講義 is a third impression rather than a third witness.** 楊國正's
七政四餘論命術講義 p. 42 prints the 紫炁總論 word for word, including 「在天無
象」 and the 廟旺 that follow, and its p. 12 prints the 星曜行度 table with the
集成's own closing clause; where the 1832 《星平集腋統宗》 parts from both at the
nodes — 廿日 against 十八日 — the 講義 sides with the 集成. Its 119 pages carry
**no worked chart**: 命例, 排盤, 年生 and 民國 return nothing on its text layer,
which locates no second anchor there and, the layer being an aid rather than a
plate, closes nothing.

### The forty wheels of the 鄭氏星案

《張果星宗》 closes on worked cases, and two juan of them are drawn: 卷584–585 of the
星命部 (集成 第469冊, djvu pp. 57–72) print forty wheels, each with four pillars, a
命度 and eleven bodies in 宿 and 度. **No wheel prints its year.** They were
transcribed on 2026-12-29, eleven and then twenty-eight before the engine was
asked, the fortieth being the trial the method was found on. The transcription is
`packages/core/test/xingan-40.txt`, and the figures below are the test's.

**The pillars and the bodies give one year to each.** Every day from 1000 to 1700
with a wheel's year, month and day pillars was laid, and the best stands at least
five 度 of mean distance clear of the second, twenty being what chance gives. The
forty fall between 1312 and 1376. That is a deduction of this project's and not a
statement of the book's, and **the text beside the wheels bears it out**: the next
section.

| the wheels against the engine, median of the undoubted blind readings, in 度 | 日 | 月 | 水 | 金 | 火 | 木 | 土 | 羅 | 計 | 孛 |
|---|---|---|---|---|---|---|---|---|---|---|
| `xiudu: shoushi` | 0.7 | 2.3 | 6.1 | 1.8 | 0.9 | 1.0 | 0.8 | 0.7 | 0.5 | 1.3 |
| `xiudu: juxing` | 2.4 | 3.7 | 5.4 | 2.9 | 4.0 | 1.9 | 3.5 | 2.5 | 1.2 | 3.3 |

- **They are laid in the 授時 frame.** Nine bodies of ten stand nearer in it than
  among the stars. A wheel writes whole 度, so half of one is lost in the writing.
- **The 命度 is the engine's under `gong: ci`, forty of forty**, none off by more
  than 3.1 度 and thirty-seven by less than two. Under `gong: zhongqi`
  twenty-two are.
- **羅睺 is at the descending node on every wheel that prints one**, which is
  `luohou: descending`. The other law would put it half a turn away.
- **紫氣 goes round in twenty-eight years.** The undoubted readings keep one line at
  the 大數 of 10228, half a degree off it in the middle case; at twenty-nine years no
  line fits them. So the cases side with the 算法 of their own work against its 總論.
- **The line runs nine and a half degrees ahead of this engine's.** The engine's is
  anchored on the middle of a palace, ±15°, and this is inside it. Four wheels leave
  the line, 59a, 63a, 71a and 72b. **This item said that the line reaches the palace
  of the 1886 board, and that is true of one way of carrying it**: § "紫氣 in 1886, to a
  degree, and what a circuit closes on".

**Forty-two readings are clear on the plate and more than five 度 from the sky**, of
the two hundred and seventy-two undoubted, and the test lists them. Twelve are
Mercury. Five are the plate against itself: 羅 on 62c, 63c and 70b is not opposite
its own 計, and 64a has the degrees of 火 and 土 exchanged. The rest have no
explanation here. On 66a and 71c, twenty days apart in the autumn of 1357, 火 is
forty 度 off and 水 is farther from the Sun than Mercury goes; no year within
twelve does better by them.

**What the comparison cost the transcription.** The cells that parted were read again
enlarged, knowing where the engine had the body. Such a reading weighs less: it
is starred in the fixture and enters none of the figures.

**What it is worth.** One work, and the same one that prints the 宿度過宮 wheel and
the 大數: for `gong: ci` and for the rate of 紫氣 this is a text checked against
its own cases. For the 命度 and for 羅睺, 計都 and 月孛 it is a second work
beside the 《星度指南》. Forty cases unanimous on a question make a holder, so the
《張果星宗》 is declared one of `xiudu: shoushi` and of `luohou: descending` since the
same day, on the user's word. Where the engine's 紫氣 is anchored is the next
section; the nine and a half degrees above are from the anchor of 165° it had when the
wheels were read, and are four and a half from the one it has.

Last checked 2026-12-29.

### The text beside the forty wheels: 1376, and the limits as they were laid

Read on the plate on 2026-12-29: the prose beside every wheel (集成 卷584–585, 第469冊,
djvu pp. 57–72), and the ages printed in each wheel's ring of the houses. Both were
written down before the engine was asked, in `packages/core/test/xingan-40-limits.txt`,
and the figures below are the test's. The prose was read knowing the year found for each
wheel.

**The persons are read at one date, and it is 1376.** The text speaks to people alive: what
is past, 「今歲」 and what is to come, each by the age. Two name the year. 57b, of 丙子, has
「今歲丙辰流年」, and 60b, of 丙戌, glosses its 流年 as 丙辰年. That is 1376 if they are of 1336
and 1346. 58a, of 甲子, is fifty-three 「去冬今春」; 59c, of 戊寅, looks back on a 丑 and a 卯
year and is about to be forty. **With the years the bodies gave, every person whose text bounds
an age, thirty-nine of forty, has in 1376 an age it allows**; 62c's bounds none, and the two of
1376 are children, with every age to come. Had one
of the years been sixty out, its person would be sixty years older or unborn.

**And one text foretells the sky.** 61b: 「七月念一日後，木到亢金；念八九，火入井」. In the
授時 frame Jupiter enters 亢 on the twentieth of the seventh month of 1377 and Mars enters 井
on the twenty-sixth. From 1320 to 1440 no other year has the two within a month of each
other at that season. So that text is about 1377, the year after the others', and it ties
the whole set to the sky without a wheel being asked.

**The preface has another date.** 陸位 writes 「至元時，浙溫之安固鄭希誠氏」. The later of the
two reigns of that name ended in 1340, and 1376 is 洪武九年. The text and the preface are
both the book's; the text is dated by what it says, and the preface is an editor's.

**The ring prints the 大限, and they are laid as `qixian: du` lays them under `gong: ci`.**
Beside 相貌, 福德, 官祿, 遷移, 疾厄 and 妻妾 stands the age each opens at.

- **The years are 10, 11, 15, 8 and 7**, and 11 for 妻妾 on the wheels that give 奴僕 an
  age. Of all the undoubted ages five are out of step with their own ring: 61b's 疾厄,
  62c's 遷移 and 妻妾, 65c's 相貌 and 70c's 妻妾.
- **相貌 opens between eleven and twenty by the 命度.** Counted from the degree the wheel
  itself prints, ten and a year for every three thirtieths of the palace, it is the age
  printed on thirty-eight wheels of the thirty-nine that can be judged. 69c has thirteen
  for fourteen, and 57a's one legible age is in doubt.
- **The engine's own board gives that age on twenty-nine and is a year off on ten**, a
  wheel's 命度 being up to three 度 from the engine's.
- **Nobody opens at sixteen by rule.** 「命宮十五」, `qixian: ming`, would open all forty
  there, and two do.

**What it is worth.** The rule and the cases are in one work, so no rung moves: under
`gong: ci` it stays at 4, a text that checks itself, on forty cases where it had one
table. No value changes hands: the 《張果星宗》 was already the holder of `du`.

**The prose crosses the lodges by no even walk.** It also says at what age a limit passes
into a palace or a lodge, fifty-six times that could be read with an age. 57b, whose ring
opens 官祿 in 巳 at thirty-three and 遷移 in 午 at forty-eight, has 「四十六出翼入張」,
「四十八入午」 and 「五十六離午」. Into a palace, twenty-one times, it agrees with the ring to
within a year on eighteen. Into a lodge, thirty-five times, it was set against 定行限度法's
walk, a palace's years shared equally over it: seven are at the age, twenty-two late and six
early, and twenty-two are within a year. The widest is 58a, in 斗 at forty-seven where the
walk has forty-three. **So the prose neither bears that walk out nor names another**, and
the engine, which lays the palaces' ages and no lodge's, has nothing to change. The list was
made before the walk was computed; one number in it, 66a's, was misread and corrected after.

62a's gloss beside 「今歲流年」 reads 庚戌, which is 1370 as a year and is also the pillar of
its hour, and is not explained. Its other glosses are of 1349: 壬戌, 癸亥 and 甲子 at
thirty-four, five and six, and 辛巳 at fifty-three.

Last checked 2026-12-29.

### 紫氣 as two calendars counted it

Written 2026-12-29, when four state almanacs arrived, and it answers what the next
section left open: where the count began again, and what a circuit closes on. **There
were two counts, one of each dynasty, and each lays its own almanacs back.**

**The Ming count is the 大統曆's.** 《明史》 卷三十六, 步四餘, gives 紫氣 a 周日 of
10227.1792 days, a 度率 of twenty-eight days to a 度, and a 至後策 of 8194.9623 days run
at the solstice that opens 洪武十七年, counted from the first 度 of 箕. It gives 月孛, 羅睺 and
計都 the same three figures each. The text was read in a transcription, at
[Wikisource](https://zh.wikisource.org/wiki/明史_(維基文庫點校本)/卷36), and a
transcription is a finding aid. What bears it out is a print.

**The print is of 1531.** 《大明嘉靖十年歲次辛卯七政躔度》, in the National Library of China,
[on Commons](https://commons.wikimedia.org/wiki/Category:大明嘉靖十年歲次辛卯七政躔度),
closes on 辛卯歲四餘躔度: for each month, the day on which each of the four enters each 度.
It was transcribed before the text above was opened. Laid from those constants
and the 黃道宿次 of the 《授時曆故》, with nothing from the sky, the hundred and one entries
that can be asked fall on the printed day, **101 of 101**: 紫氣 14, 月孛 44, 羅睺 22,
計都 21. The three crossings of a 宮 that were asked fall on their days too, within an hour of the 刻
printed. One day of 計都 is rubbed and was not used.

**The wheels of the 鄭氏星案 stand on the same count.** Twenty-eight of the forty have
炁 undoubted, from 1312 to 1376. The rule puts it, in the middle case, 0.7 度 past the
whole 度 the wheel writes, and half a 度 is what writing whole ones costs. So the count
ran unbroken from the fourteenth century to 1531, and on the stars.

**The Qing count began in 1744.** 《清史稿》
[卷五十](https://zh.wikisource.org/wiki/清史稿/卷50), 紫氣用數: 「紫氣日行一百二十六秒，小餘
七二〇七七七」, 「紫氣應七宮十七度五十分十四秒五十三微」, at 子正 of the day after the winter
solstice that opens 乾隆九年, which is 1743-12-23. The memorial it reports says 「援古法增入
紫氣，約二十八年十閏而氣行一周天」. The 宮 are counted from the solstice, and the same leaves
show it: their lunar apogee and node of 1723, read so, stand 0.1° from the sky. It is
a longitude, so the circuit closes on the equinox. **On that day the Ming count
stands seven degrees further on.** Why the office took the figure it took is not said.

**Three prints bear that one out**, the 七政經緯躔度時憲書 of
[1833](https://commons.wikimedia.org/wiki/File:NLC892-411999011532-17590_大清道光十三年七政經緯躔度時憲書.pdf),
[1887](https://commons.wikimedia.org/wiki/File:NDL2539408_大清光緒十三年歳次丁亥七政經緯宿度五星伏見目録.pdf) and
[1911](https://commons.wikimedia.org/wiki/File:Harvard_drs_53541093_大淸宣統三年歲次辛亥七政経緯躔度時憲書.pdf).
Each gives 紫氣 in 宿, degrees and minutes at 子正 of the 1st, 11th and 21st of every
month. Sixty-two places were read, all of 1887 but one doubtful figure, and the first four months of the
others. Set against the 距星 as this engine places them, the constant of 1744 gives all
of them to **0.11°**.

| 紫氣 | the Ming count | the Qing count |
|---|---|---|
| 1344 | 38.4° | 37.4° |
| 1531 | 284.7° | 281.3° |
| 1743 | 145.0° | 137.8° |
| 2026 | 189.0° | 176.5° |

**What it does to the engine**, on the user's word, 2026-12-29. `ziqi: yinianyisu`, the
default, is the Qing count, and `ziqi: datong` is the Ming one. The anchor at the 170° of
the 1886 board is dropped, and so is the margin, which measured that anchor and the
doubt about the closure. The default moves by 4.8° in 2026. A chart of before 1670 is
laid as its own time laid it under `datong`; the default there is the Qing count
carried back.

**What is left of the 1886 board.** The almanac of the year after has 炁 at 翼 5°14′ in
its first month, and the count gives 174.7° for the birth: in 巳, as the board has it,
and in 翼, where the board has 張. 曹仁麟 stands four or five degrees behind the state,
and the book does not say what he computed from.

**羅睺 is at the descending node in all four**, which is `luohou: descending`. The Ming
print has it within half a degree of the mean node; the Qing ones take the true node.

**What a rule gives is the rule's place.** Nothing in the sky answers to 紫氣, so what is
weighed here is that a calendar's count is laid as that calendar laid it, and not
that either count is right.

The transcriptions are `packages/core/test/siyu-almanacs.txt`, and the figures are the
test's.

Last checked 2026-12-29.

### The Sun of 1531, and lodges held at the widths of 1281

Written 2026-12-29, when the daily pages of the almanac of 1531 were read for the frame they
stand in. **The office cast on the 授時 lodges as the table prints them, and did not work
their widths again for the date.** `xiudu: shoushi` does work them again, because the text
says to.

**What was read.** The column 日 of 《大明嘉靖十年歲次辛卯七政躔度》, pdf pp. 3 to 15: the lodge
and the whole 度 the Sun stands in, day by day, transcribed at 300 dpi before the engine was
asked. Three hundred and fifty-four days; the leaf of the twelfth month is lacking in the copy.
Eleven cells add the double hour and the 刻 at which the Sun enters a 宮. The Moon and the five
planets of the same pages were not read: each stands by a theory of its own, and a theory's
error is larger than what is asked of the frame here.

**What it was laid from.** The Sun by the 三差 of 《授時曆故》 卷二, leaves 一 and 二, read on the
plate: 立差 31, 平差 24600 and 定差 5133200 in 盈初縮末, with a limit of 88.909225 days, and 27, 22100
and 4870600 in 縮初盈末, with 93.712025. The solstice by the 氣應 and the 歲周, which put it on 己酉 and
the next on 甲寅, where the print has 冬至. The lodges by the printed 黃道宿次 of the same 卷二, and
the place of the solstice among them by the 歲差: 250 years at 一分五十秒 from 箕十度 of the equator
leave 6.25, which the table of the 黃赤道率 makes 箕 5.757 of the ecliptic. That is the procedure of
《明史》 [卷三十五](https://zh.wikisource.org/wiki/明史_(維基文庫點校本)/卷35), 推天正冬至日躔黃道宿次,
「以至後赤道積度減之，餘以黃道率乘之」, read in a transcription. **Nothing is fitted.**

| the lodges | days given back, of 354 |
|---|---|
| the printed widths held, `xiudu: datong` | 353 |
| worked again for 1531, as `xiudu: shoushi` lays them | 244 |
| the 距星 at the instant, `xiudu: juxing` | 71 |

**The print settles from when the 歲差 is counted.** The transcription has it from the 甲子 of 洪武,
1384, and notes that the 周應 of 1281 was kept there, 「殆傳習之誤耳」. Counted so the solstice of 1531
would stand at 箕 7.8 of the equator, a degree and a half further on. The almanac has it
where the count from 1281 puts it.

**The Sun enters the 宮 where the 宿度過宮 table opens them.** All eleven entries, laid from the
cells of `SHOUSHI_CI_ENTRY`, fall within twenty-one minutes of the 刻 printed; the 刻 of 寅 is
blotted and only its hour was used. So an almanac of the state cut its palaces by the 次 in 1531,
fixed among the lodges, and not at the 中氣. It is the cut of `gong: ci`, made by the 曆 the table
belongs to, and not a second and independent text for it: the rung does not move. Nor does it say
what an astrologer cast by.

**The text and the practice part.** 《授時曆故》 has the widths worked again each time the 歲差 has
moved a 度, 「每移一度，依術推變，各得當時宿度」, and by 1531 it had moved nearly four. The office let the
solstice move and left the widths. On the engine's side the difference is what the reworking and
the 消長 do together: nothing at the epoch, 0.14° at most in 1344, 0.63° in 1531, a little over two
degrees in 2026, when a body falls in another lodge over a tenth of the circle. It is
greatest near the equinoxes, at 壁, 奎, 軫 and 角. The wheels of the 鄭氏星案, which write whole 度 and
end in 1376, cannot tell the two apart.

**What moves.** `xiudu: shoushi` is what its text says and stays as it is, at rung 4. The almanac is
a witness to the table and not to the reworking. **The widths held are a second rule, and
`xiudu: datong` lays it**, on the user's word, 2026-12-29: 《明史》 for the procedure and the almanac
for what the procedure was worked on. Under it `ziqi: datong` stands on the lodges it was counted
on; under `shoushi` and `juxing` its 度 is carried into theirs, as before.

**What it does where no text goes.** The solstice leaves 箕 in 1947, and the procedure, applied lodge by
lodge, would then make every boundary jump a quarter of a degree in one night. The engine reads the
same table backwards from the opening of 箕 instead, so nothing jumps. That is the engine's
choice and no text's.

**`xiudu: juxing` is not weighed by this.** It answers where the stars are, and the almanac
answers where the 曆 put them. In 1531 the two part by up to nearly nine degrees.

The transcription is `packages/core/test/sun-1531.txt`, and the figures are the test's,
`shoushi.test.ts`, but for the row of the 距星 and the years other than 1531, which were measured once.

Last checked 2026-12-29.

### The lodges of three Qing almanacs, and the star that opens 奎

The 七政經緯躔度時憲書 of 1833, 1887 and 1911 (`texts/lifa/daoguang-13-qizheng/`,
`guangxu-13-qizheng/`, `xuantong-3-qizheng/`) print the place of each body twice in one cell: in a
宮, and in a lodge, both in 度 and 分 of a circle of 360. The one less the other is where the lodge
begins, with no astronomy between the page and the number. Read on the plate for the Sun and the
Moon over some three months of each year, until all twenty-eight lodges had been met in all three,
and before the engine was asked. Cells in doubt are left out.

**The lodge's edge is fixed for the year.** Every cell of a year gives its lodge the same opening
within one 分. As a check on the reading itself, the Sun's longitude at midnight stands within 1.6′ of the
engine's on every day read.

**The office used its two star catalogues in turn.** Each lodge opens at its 距星 as the
catalogue in force places it, carried at one rate for all: 《欽定儀象考成》's places for 1744 at 51″ a
year in 1833, 《欽定儀象考成續編》's for 1844 at 52″ in 1887 and 1911. All twenty-eight lodges come back in all
three years within about a 分, with nothing fitted. The fifty-six places were read on the plates of both and are
`SHIXIAN_PLACES` in `packages/core/src/shixian.ts`; five of them, against the prints:

| | 1833, printed | 1744 + 89 × 51″ | 1887, printed | 1844 + 43 × 52″ | 1911, printed | 1844 + 67 × 52″ |
|---|---|---|---|---|---|---|
| 斗 | 277° 51′ | 277° 51′ | 278° 39′ | 278° 39′ | 279° 00′ | 279° 00′ |
| 虛 | 321° 05′ | 321° 05′ | 321° 54′ | 321° 54′ | 322° 15′ | 322° 15′ |
| 奎 | 20° 07′ | 20° 07′ | 20° 54′ | 20° 54′ | 21° 15′ | 21° 15′ |
| 觜 | 81° 23′ | 81° 23′ | 82° 09′ | 82° 09′ | 82° 29′ | 82° 29′ |
| 參 | 82° 22′ | 82° 22′ | 83° 08′ | 83° 08′ | 83° 29′ | 83° 29′ |

**The second catalogue is the first moved on, for these stars.** Nineteen of the twenty-eight stand exactly 1° 25′ 00″
further in 1844, a hundred years at 51″, with the same seconds. The other nine, 斗 牛 女 虛 危 奎 觜 參 井, part
from that by 1′ to 2½′ in whole half minutes. So the two are not two measurements of the sky, and the seconds check one reading by the other.

**`xiudu: shixian` lays this**, since 2026-12-30: the doubt of name over a catalogue of 1844 is answered by a state 時憲書 laid
on it. Three things in it are the engine's and no text's. The second catalogue is taken up at its own epoch, 1844, the
year of the change lying between 1833 and 1887 and not read; there nineteen edges run on and nine step by up to 2½′. The edge steps
once a year at the winter solstice, from which the office counted its epochs, where the prints show only that it stands still within
the months read. And the places of 1744 are carried back before that year, when the office had an earlier catalogue
(明史 卷25 prints one of 1628), so a board of 1645 to 1743 under it is laid on stars the office did not yet have.

**It parts from the stars by minutes.** Against `xiudu: juxing` the edges stand within 8′ in 1833, 1887 and 1911, and within some
11′ in 2026, 52″ being faster than the sky's 50″. The older frames of the 授時曆 part from both by up to nearly ten degrees.

**奎 opens at another star than the engine had.** Until 2026-12-30 the list under `juxing` had ζ And, 潘鼐's
identification for the 至元 measurement (§ "潘鼐's 表71"), and the prints opened 奎 1° 50′ later in all three years. Both catalogues say why:

| | 1744, 黃道經 | 黃道緯 | 1844, 黃道經 | 黃道緯 |
|---|---|---|---|---|
| 奎宿一 | 戌 18° 51′ 08″ | 北 15° 55′ 19″ | 戌 20° 17′ 08″ | 北 15° 55′ 57″ |
| η And, computed | 18° 48′ 53″ | 15° 55′ 00″ | 20° 12′ 19″ | 15° 55′ 19″ |
| 奎宿二 | 戌 17° 01′ 29″ | 北 17° 35′ 51″ | 戌 18° 27′ 29″ | 北 17° 36′ 26″ |
| ζ And, computed | 17° 01′ 29″ | 17° 36′ 29″ | 18° 24′ 47″ | 17° 36′ 47″ |

So the list was mixed, the Qing pair at 觜 and 參 and the older star at 奎, a combination nobody on the shelf has been read
laying. It is 《儀象考成》's throughout now, on the user's word: 壁 is 1.8° longer and 奎 as much shorter, and a body in that strip, half a
hundredth of the circle, stands in 壁. **六壬 keeps ζ And** under `yuejiang: true`: the Sun of the 《景祐六壬神定經》, 1034,
is printed at 奎 2.5 度 at 春分, where η And would still have it in 壁.

η And carries Gaia's astrometry as Wikipedia's article on the star prints it, SIMBAD being out of reach on the
day; the computed rows are by the IAU 1976 precession.

The transcription of the almanacs is `packages/core/test/lodges-qing.txt` and the figures are
`lodges-qing.test.ts`'s, but for the computed rows, the Sun's 1.6′ and the years other than the three, which were measured once.

Last checked 2026-12-30.

### 紫氣 in 1886, to a degree, and what a circuit closes on

**Revised the same day by the section before.** The engine is no longer anchored on this
board and its 紫氣 carries no margin. What follows is the argument as it stood.


Written 2026-12-29, when the wheels' line was to be carried to the present and it had
to be asked how.

**The 1886 board gives 炁 a degree, twice.** This register had its cells as not
resolving. In the combined edition's own image, pdf p. 33 (book p. 107), extracted
rather than rendered, 巳 reads 「（七殺）計星八」 and 「（正財）炁張十」 with a second figure
that is not clear. The engine has 計都 at 星 7.85. And the prose, which walks the
limits year by year, says at which degree of 井 each body is met 暗頂, level with it in
its own palace: at forty-one, 「行井十七之十六…巳宮炁星又來暗頂」. 井 16.5 is twenty
degrees into 未, so 炁 is twenty into 巳: **about 170°**, which is 張 16. The same
reading of the other bodies, against the ephemeris:

| | the limit | into its palace | the engine |
|---|---|---|---|
| 木星 | 井 19–18 | 22° | 22.2° |
| 太陽 | 井 11–10 | 14° | 13.4° |
| 羅睺 | 井 1–0 | 4° | 3.6° |
| 水星 | 井 3–2 | 6° | 4.6° |
| 月孛 | 井 3–2 | 6° | 9.2° |
| 土星, 正頂 | 井 17–16 | 20° | 22.5° |
| 太陰 | 井 21–20 | 24° of 子 | 6.5° of 亥 |

So it is good to two or three degrees, the Moon excepted, which the book has a day
early. **The engine is anchored there since 2026-12-29**, on the user's word: 170°, where
it had been 165°, the middle of the palace.

**A circuit of 10228 days closes on the stars, by the company it keeps.** The 總龜算法
divides the Sun's days by 365.2550, a year of the stars. Its 6794 for 羅睺 is the
node's round among the stars, 6793.43 days, and not its round of the equinox, 6798.32.
The wheels lean the same way over their sixty-four years: read against the lodges
the line has 0.8° a century left over, ±0.8, and against the equinox 2.2°, ±0.8. This
engine carries 紫氣 round the equinox. The two part by 1.4° a century.

**And neither carries the wheels to 1886.** Round the equinox their line stands at
about 175° that day, round the stars at about 183°, and the board has 170°. The wheels
and the board are each sound on their own date, and between them somebody
began the count again or at another rate. No text read says who. The Qing almanac
dropped 紫氣 in 1670 and was asked in 1740 to put it back, which is where one
would look.

**What follows for a date near ours.** From the board, 1886 to 2026 is five circuits,
and the choice between equinox and stars is worth two degrees. From the wheels it is
twenty-four, and the choice is worth nine and a half. So the engine takes the board,
and a chart of the fourteenth century is not laid as the 鄭氏星案 lays it: its 紫氣 stands
four and a half degrees behind theirs.

**The degree is given since 2026-12-29, with a margin** (`ziqiMargin`), on the user's
word. It is the sum of the two things above: three degrees, which is how far the 1886
board's other bodies stand from the sky, 月孛 being the widest at 3.2° and the Moon left
out; and 1.4° for every century from 1886, which is what the equinox and the stars are
worth. That makes 3° at the anchor, 5° in 2026 and about eleven in 1340, where the
wheels stand four and a half degrees off, inside it. **What it does not cover is the
大數**: an error in it like that of 月孛's, 0.11 %, would add two degrees by 2026,
and nothing weighs it. A lodge is some thirteen degrees wide, so a margin of five
leaves the lodge open more often than not, and the board says that its lodge or its
palace may be the next one. Under `gong: ci` the palace is now cut from the degree,
like every other body's, where it used to be counted from a palace.

Last checked 2026-12-29.

### 命宮 and the twelve 宮

The palaces are cut at the 中氣, which is to say at every thirtieth degree of
the Sun's own longitude: 春分 opens 降婁 at 戌, and the twelve run backwards
against the branches down to 娵訾 at 亥. **This is the same ring that seats
the 月將 of a 六壬 board**, and where the two boards are laid on one instant it
is one fact printed twice — which is the reason a prompt takes one board and
never two. The older definition, where a 次 is a stretch of 宿度 (星紀 from
斗十二度 to 女七度) and so rides the stars instead of the seasons, is the
value `gong: ci`, declared and refused when this was written and computed since
2026-11-06; the two were one thing once and precession has parted them by weeks.

命宮 is 立命 by 加時, which the texts state in one line: 「以生時加在太陽所在
之宮，順數至卯，即是命宮」. The hour of the birth is laid on the palace the
Sun stands in, and the palaces are counted forward to 卯. **It yields a palace
and no degree**, which is what the rule has to give; `minggong: 'ascendant'`,
the degree actually rising, is declared and refused because it is a second
method and not a sharper reading of the first.

The rule is checked against the sky rather than against a worked example,
which is stronger than either: at 卯時 it returns the Sun's own palace, which
is what sunrise means; at 酉時 the opposite palace, which is sunset; and at
午時 the palace ninety degrees along, which is where the ascendant stands when
the Sun culminates. A rule laid the other way round fails all three.

### 人事十二宮 — carried on over-determination, and the check written out

命宮, 財帛, 兄弟, 田宅, 男女, 奴僕, 夫妻, 疾厄, 遷移, 官祿, 福德, 相貌. They
follow from the 命宮 by counting, and **the counting has a direction that no
source consulted when this was written stated in terms another could be held
against.** One does, read since: 《星學大成》卷三 numbers the twelve 逆數右轉
and the limits 順數左旋, with a case that fixes which way 逆 runs — § "《星學
大成》卷三 運限起例, where the 命宮 and the order of the twelve are stated". It
agrees with what follows. What is here is the argument the 值日宿
epoch is here on: a structure with more constraints than it has freedom, so a
wrong answer breaks many things at once and the right one breaks none.

**First, these are the Hellenistic houses in the Hellenistic order.** Wealth
second, siblings third, home fourth, children fifth, servants sixth, spouse
seventh, illness eighth, travel ninth, office tenth, fortune eleventh. Twelve
for twelve, and that is not surprising — 七政四餘 reached China through the
Persian and Indian transmission that carries the same twelve.

**Second, they are not 紫微斗數's twelve**, which is the list one would fear a
Chinese ring of branches had been contaminated by, since that system shares
the ring and counts 逆 around it. Its order is 命, 兄弟, 夫妻, 子女, 財帛,
疾厄, 遷移, 奴僕, 官祿, 田宅, 福德, 父母 — a different list in a different
order, so its convention has nothing to lend.

**Third, and this is what settles it: only one direction fits the names.** Lay
the twelve zodiacally, ascending against the branches, and 田宅 — land and
house — falls a quarter turn along where the sky is deepest, and 官祿 — office
— three quarters along where it is highest. Lay them the other way and those
two swap: the home lands on the tenth place and the office on the fourth. Ten
of the twelve come out wrong. Only 命 and 夫妻 survive a reversal, because
those two are the axis it turns about, which is exactly why the axis proves
nothing on its own. `test/qizheng.test.ts` asserts the ten.

**Fourth, an independent quantity agrees.** The 運限 — how many years each
palace holds, and the order they are walked in — is transmitted separately:
命宮十五, 貌宮十, 福德妻宮十一, 官祿十五, 遷移八, 疾厄七, 財帛兄弟五,
田宅子孫奴僕四年半, walked from 命宮 「順行」 and glossed by the source that
carries it as 「西洋占星逆行」. The limits therefore run 命 → 相貌 → 福德 →
官祿, which is the numbering *descending*; so the numbering climbs the other
way, which is zodiacally, which is this. The allotments were not
implemented when this was written; the 大限 are laid since, under `qixian`.

**Weigh this as what it was.** The direction has been read outright since, in
《星學大成》卷三 and, on 2026-11-06, in 《張果星宗》一's 十二宮例, 「逆數輪轉」
with a case; both agree with what is argued here. As it stood, it was one web source for the 運限 gloss and
three derivations, not two independent statements of the rule. It is the same
class of evidence as the 值日宿 epoch and a weaker class than a runnable
reference, and it is recorded here so that whoever finds 《果老星宗》 stating
the direction outright can confirm it or overturn it in one commit — nothing
else on the board moves with it.

**One identifier is not bare toneless pinyin, for a new reason.** 疾厄 is
jí-è, and toneless that is `jie`, which reads as one syllable and is not. The
reading carries it back — and carries it back **without the apostrophe**
standard pinyin would write (jí'è), because the convention this project
already keeps does the same work: one tone mark to a syllable, so `jíè` is
plainly two where `jié` would be one. The apostrophe is only load-bearing in
toneless pinyin, and nothing here is toneless.

### Whose each value of a 七政四餘 board is

Written 2026-10-07, under § "The standard, stated once". It attributes what
the sections above established and establishes nothing: no plate was opened
for it. `packages/core/src/parameters.ts` carries the same attributions as
data.

**The frame this board is laid in by default is the engine's own, and no line
on the shelf lays it.** `xiudu: juxing` takes every boundary from the 距星
placed at the instant. The section above argues that this is what a 宿 is, and
the argument is about the sky. About the art it says something else, which
[`parameters.md`](parameters.md) already states: a practitioner casts by 授時
degrees or by 時憲 ones, and both were refused on the day this was written:
both are computed since. So the value is
attributed to the engine, by that name, and it stays the default: a default is
a convention and does not move for attestation. What follows from it is said
rather than softened — on this board the frame a reader is handed is one no
text lays, and the first frame a line holds is `xiudu: shoushi`.

| Value | Held by | What the attribution rests on |
|---|---|---|
| `xiudu: shoushi` | 《授時曆故》, 黃宗羲; 《張果星宗》 | 卷二 carries the 黃道宿次 at 至元辛巳, twenty-seven lodges of twenty-eight on this print, the quadrants closing on their own sums. The second by its cases, the forty wheels of the 鄭氏星案, since 2026-12-29 |
| `xiudu: datong` | 《明史》 | 卷三十五, 步日躔, for the place of the solstice; the state almanac of 1531 for the widths held as in 1281, its Sun on 353 days of 354, since 2026-12-29 |
| `xiudu: shixian` | 《儀象考成》, 《儀象考成續編》 | the places of the twenty-eight 距星 for 1744 and for 1844; the state almanacs of 1833, 1887 and 1911 for the rule, every lodge within about a 分; added 2026-12-30 |
| `ziqi: yinianyisu` | 《清史稿》 | 卷五十, 紫氣用數: the rate and the dated place from which the 時憲曆 counted from 1744. The almanacs of 1833, 1887 and 1911 print it, since 2026-12-29 |
| `ziqi: datong` | 《明史》, 《張果星宗》 | 卷三十六, 步四餘, which the almanac of 1531 prints to the day. The second by its cases, the wheels of the 鄭氏星案, since 2026-12-29 |
| `luohou: descending` | 《星度指南》, 《張果星宗》 | the same board, 羅 in 亥 and 計 in 巳. The section calls it «the art's convention» and names no other text for it. The forty wheels of the 《張果星宗》 draw it too, on every one that prints 羅睺, since 2026-12-29 |
| `minggong: yuejiang` | 《星學大成》, 《張果星宗》 | 起立命 in the first and 安命度法 in the second, each with a case on the Sun's palace. 《三命通會》 was named here until 2026-12-24 and lays the hour on the month's palace |
| `qixian: du` | 《張果星宗》, 《御定五星精義》, 《星學大成》 | 定限度法, 起大限法 and 起大限, each counting three degrees to a year from the 命度 with ten added |
| `qixian: ri` | 《星度指南》 | 起大限法 and the 丙戌 case, counting three days to a year from the 中氣 with ten added |
| `qixian: ming` | 《星學大成》 | 卷七 洞微百六限起例, 「命宮十五貌宮十」, and the ages of leaves 2–6, 相貌 entered at sixteen; the work holds `du` too, in 卷三; added 2026-12-24 |
| `gong: ci` | 《星學大成》, 《張果星宗》 | the 授時 宿度過宮 wheel, printed in both and read on the plate in both, eight cells agreeing to the 秒; each work opens the limits on it. The state almanac of 1531 enters the Sun by it, eleven palaces of eleven |

**Reported and not held.** `luohou: ascending`: the memorials at the head of
the 《協紀辨方書》, 1740, report that the 《新法算書》 and the 時憲書 lay it so and
ask that it be undone (`reportedBy`, since 2026-12-24).

**Not yet attributed.** `minggong: yuejiang` is
quoted — 「以生時加在太陽所在之宮，順數至卯，即是命宮」 — from «the texts»,
unnamed; since 2026-10-08 it has a text, 《星學大成》卷三 起立命, which is
declared its holder. `gong: zhongqi` has no text named on this board at all and gains a
row saying so. `ziqi: off` and `minggong: ascendant` have no
holder named either. `gong: ci` is computed since 2026-11-06 and has its row
in the table above. → § "《星學大成》卷三 起大限's figures, and the 張果星宗's
tables of the limits and the 量天尺".

**Recorded, with no parameter.** Which star is the 距星 of 觜 and which of 參:
the Tang and Song assignments, the order the Jesuits printed and the 《儀象
考成》's differ, and this engine takes the last. A body within a degree of that
boundary changes lodge with the choice, so the row reads `recorded`.

**Not a matter of lines.** The direction the twelve 人事宮 are counted in
rests on three derivations and, since 2026-10-08, on 《星學大成》卷三 stating
it. Nobody on the shelf holds the other direction for this art, so there is
no value to name a holder for, and its row keeps its dash.

### What is not here

**留.** 順 and 逆 are read off the sign of the daily motion, which is a fact
about the sky. A station is a *threshold* on that number — how slow is
stationary — and no source consulted states one. The speed travels in the
output, so a surface that has a threshold can apply its own.

**化曜, 十神, 度主 and the 生剋恩難 relations.** Doctrine, and the layer
《果老星宗》 and 《星學大成》 are made of. The engine computes the geometry and
names what the tradition names, exactly as it does for the gates.

---

## 太乙 — the board whose epoch survives being unsettled

The phase that added this board was **gated on a reading rather than scheduled
as work**, because one quantity could have ended it: an 上元積年 is a single
integer upstream of every placement, and getting it wrong rotates the whole
figure with nothing in the output to complain. `docs/history/20-taiyi.md` put
three questions to the text and said that failing the first was a delivery and
not a failure — the entry left out, the absence written down. All three
answered. What follows is the reading, and it is longer than the others in
this file because the argument for the epoch *is* the evidence.

The text is **《太乙金鏡式經》, 唐 王希明, c. 730, 十卷, 四庫全書本**
([Wikisource](https://zh.wikisource.org/wiki/太乙金鏡式經_(四庫全書本)), the
same edition the 八門 section above leans on for 卷二). It is 王希明's own —
he addresses 玄宗 in the first person throughout and dates one audience to
開元十八年三月二十日 — with one interpolation by a later hand, 卷七's
「置演紀上元甲子嵗至今大宋景祐元年甲戌嵗」, which names a Song year and is not
used here.

### The epoch, which the text states three times and disagrees with itself about

卷一 推上元積年 gives two figures in one paragraph:

> 　　自上元以来嵗代綿逺紀法差殊雖設繁詞備而靡用今從上元甲子到唐開元十五年
> 甲子嵗通前計四萬八百一筭臣按宋琨置元似童兒戯推求人紀之年下求不得日辰上求
> 不得冬至自三百餘年學者何多逮於淳風但效尤而已臣今别修甲子元四分厯法與太乙
> 同元舉而備用得上元甲子冬至引而下之齊距嵗計太乙行宫進不違於四分退不失於元
> 紀自上元混沌甲子之嵗至今大唐開元十二年甲子嵗積得一百九十三萬七千二百八十
> 一筭
>
> 　　上考往古每年减一筭下檢將来每年加一筭

卷三 五子元積年立成法 gives a third:

> 　　置上元甲子至開元十二年甲子嵗積三萬一筭先以周紀法三百六十去之餘以七十
> 二約之不盡為入元局數也

So: **1,937,281**, **40,801** and **30,001**, differing by millions, and the
first of them anchored on 開元十五年 — which is 丁卯, not 甲子, where 開元十
二年 (724 CE) is 甲子. On the face of it this is the failure the phase was
gated against.

It is not, and the arithmetic is the whole finding:

```
1 937 281  mod 360 = 121
   40 801  mod 360 = 121
   30 001  mod 360 = 121
```

**All three are congruent modulo 三百六十, the 周紀法** — and 360 is the
modulus every placement in the 年計 reduces by before anything else happens.
太乙 itself is 積年 mod 360 mod 72 mod 24; the 局 of the 立成 is mod 360 mod
72; the 紀 is mod 360 mod 60; 計神 is mod 60, and 60 divides 360. The three
figures are therefore **one epoch for this register**, and the magnitude is a
question about how far back the mythical 上元 lies rather than a question about
the board. 上考往古每年减一筭下檢將来每年加一筭 does the rest: the count is
one per year in either direction from a stated year, so the epoch is really an
*anchor* — and an anchor is a thing a text can check.

### The text checking its own anchor, four ways

`taiyiBoard({ year: 724 })` has to reproduce every one of these, and
`test/taiyi.test.ts` asserts each:

| 卷 | what the text states for 開元十二年 | from |
|---|---|---|
| 卷一 | 太歲 甲子 | 「置上元甲子積年以三百六十去之不盡以六十去之又不盡命甲子筭外即太嵗所在辰也」 → 1 937 281 mod 60 = 1 → 甲子 |
| 卷二 | 「大唐開元十二年甲子入第三紀」 | 121 = 2×60 + 1 → third 紀, first year |
| 卷一 | 「假令今開元十二年甲子即開門為直使至三十一年甲午嵗即休門為直使」 | 3 361 mod 240 = 1 → 開門, year 1 of 30; thirty years on, 休門 |
| 卷五 | 「今開元十二年甲子在遼東十一年也」 | 13 331 mod 225 = 56, 56 = 45 + 11 → 黃始宮 (遼東之艮地), year 11 |
| 卷五 | 「至今開元十二年甲子計三百七十一年也」 | 13 331 mod 4 320 = 371 |
| 卷三 | 局 49 of the 立成, with every column of that row | 121 mod 72 = 49 |

卷二 推帝王年紀法 then extends the check **outside the Tang and over sixteen
centuries**, listing twenty-six 甲子 years by reign against the 紀 each enters:

> 　　臣希明自周厲王三十七年甲子為上元至大唐開元十二年甲子嵗通計積一千五百
> 六十一年矣
>
> 　　周厲王三十七年甲子入第一紀 … 隋文帝仁夀四年甲子入第一紀　大唐髙祖龍
> ▢四年甲子入第二紀　大唐開元十二年甲子入第三紀

1,561 counted inclusively is 1,560 elapsed, which is 26 × 60 — so both ends
are 甲子, as stated, and 837 BCE through 724 CE is a sixty-year ladder every
rung of which is a datable reign year. Spot-checked against the standard
chronology: 周幽王五年 = 777 BCE, 周定王十年 = 597, 周敬王四十三年 = 477,
秦始皇十年 = 237, 漢武帝元狩六年 = 117, 漢平帝元始四年 = 4 CE, 魏齊王正始五年
= 244, 隋文帝仁壽四年 = 604, and 724 CE at the end. **One entry is
transposed**: 周惠王二十一年 stands third where the ladder wants 周桓王三年
(717 BCE), and 惠王's own 甲子 is 657 BCE, which is the fourth rung. The
transposition is in the list of names and not in the count, and the test
carries the years the ladder requires.

### The parameter, and why it has one value

`epoch` is declared with `jinjing` alone, and **the other lineage's figure is
now known and congruent**: 《統宗》 counts from a 公元基數 of 10 153 917, which
differs from 《金鏡》's by an exact multiple of both 360 and 24 and therefore
lays this board identically. See § "The witness that is not a manual" below,
where the arithmetic is done. So the parameter keeps one implemented value for
the reason it was always going to keep one if the reading went this way — not
because a branch is unread. What is still unread is the 上元積年 as
《太乙統宗寶鑑》 itself states it: 錢大昕 discusses that work's 積年術 in
《十駕齋養新錄》 卷十四, and whether 寶鑑 and the 統宗大全 on this shelf are one
recension is not settled here.

**And what reading it would have to establish first is congruence, not
difference.** § "A second 上元, and what it turns out not to change" below is
the case: a count eight million years from this one lays the identical board,
because everything either takes is taken mod 360 or mod 24 and the two differ
by an exact multiple of both. So a second 上元積年 is a second *value* only if
it is incongruent, and a reading of 太乙統宗寶鑑 that stopped at «its number is
different» would have established nothing.

`yearBoundary` is a genuine divergence and stays one. The text nowhere says
where its counted year begins — the 金鏡, that is: the 《統宗》 does, in a
section read on 2026-10-11 and quoted under § "《太乙數統宗大全》 mapped by its
juan". 立春 is the default because the pillars beside it turn there, and a board that cut the year elsewhere would be two calendars
in one output. **`dongzhi` is computed since 2026-10-11**, on the 《統宗》's
count from one 天正冬至 to the next — § "《太乙數統宗大全》卷二 again" — and a
board laid under it says so, because between the solstice and 立春 its 太歲
is a year ahead of a pillar cut at 立春. What follows is how the refusal
stood while both were refused, and it still describes `chunjie`.
`dongzhi` and `chunjie` are declared and refused — **both of
them, and the refusal is now written as one**: for a while only 冬至 threw and
春節 fell through into the 立春 arithmetic, so a board asked for the lunar
boundary was answered by the solar rule and then recorded, in its own
`options`, the boundary it had not been cut at. The guard names the value it
implements rather than the values it does not, which is what keeps a fourth
one from arriving quietly answered by this one. It bites in `taiyiYearAt` and
in `taiyiBoard` alike: the second takes a year already decided and cuts
nothing, but a board carries the options that produced it, and one that
recorded a boundary nothing here can compute would be saying it was cut
somewhere it was not.

**Which year is being lived is the same question and is answered in one
place.** `taiyiYearAt` reads it off the sky — the civil year of the last time
the Sun reached 315° — and the CLI, the four endpoints and the section all go
through it. Read from each surface's own calendar instead, as they were, the
command cut the year at 立春 while the endpoints cut it at midnight on the
first of January in UTC and the pages in the browser's zone: three answers,
disagreeing for the month between New Year and 立春, one of them cached in
public for a week.

`ji` is the register. 卷二 推太乙用式不同法 sorts the four by subject —
「王者用嵗計，卿士惟月計，師尹惟日計，故時通上下」 — and this engine computes
the year's and the day's. The other two run the same placements over a count of
months or hours, and all four are declared. What the 金鏡 leaves in doubt is
below, and the day stands on two other works.

### The three registers whose constants the 金鏡 prints damaged

**卷一 prints their procedures entire**, which is why they are declared values
rather than an absence: 推太乙月計差法, 推日計差法 and 推時計差法 each state
their constants and are followed by the 推 steps that consume them, in the same
juan and the same form as the 年計 procedure this engine already stands on. The
structure is not in doubt.

**What is in doubt is the arithmetic, and in each of the three the doubt is one
character wide.** The 四庫 text was reconstituted from 《永樂大典》, and the
large calendrical constants are where that shows. Read off the plate, at 400
dpi, of the 四庫 copy — **a manuscript hand and not a block**, the 四庫全書
having been copied out rather than cut:

| register | as printed | what it yields | what one character would yield |
|---|---|---|---|
| 月計 | 章歲六百五十七, 章月八千七百二十六 | 8726 ÷ 657 = **13.28 months to the year** | 八千**一**百二十六 → 12.36834, against a true 12.368266 |
| 日計 | 日法四十九, 月法二千四百四十七, 朔策二十九, 小餘三十六 | 2447 ÷ 49 = **49.94 days to the month**, and 49×29+36 = 1457 ≠ 2447 | **一**千四百四十七 with 小餘二十**六** → 1447 ÷ 49 = 29.53061, against a true 29.53059, and 49×29+26 = 1447 exactly |
| 時計 | 辰法三千六百八十二, 半辰法一千三百四十一 | 3682 ÷ 2 = 1841 ≠ 1341, and 1341 × 2 = 2682 ≠ 3682 | either numeral repairs the pair, and **the text does not say which** |

**The 年計 constants on the same pages are sound, and that is the control.**
周紀法三百六十, 元法七十二, 太乙小周法二十四, 天目周法十八, 紀法六十 are small
structural integers that divide into one another, they are what this engine
computes with, and none of them fails a check. The corruption is confined to
the large numbers, which is the corruption profile a 大典 reconstitution
predicts and not a property of the reading.

**So the refusal is not «no text says this» — it is «this text says it and
cannot be trusted to the digit».** Emending 八千七百二十六 to 八千一百二十六
because 12.368 is the right number would be casting the correction from modern
astronomy into a Tang witness, which is the direction this register does not
work in: the rule is that a source is checked against an independent
implementation, not repaired by one. The 時計 pair is worse and is the clearest
case, because there astronomy cannot even choose — 3682 and 1341 disagree, one
of them is wrong, and nothing on the page adjudicates.

**A second witness lifts all three at once**, since one collation would settle
five numerals — and **a second witness is now partly on the shelf without
lifting any of them**. 《太乙數統宗大全》 has been opened on four leaves: its
卷二 is the calendrical apparatus, giving 日法 一萬單五百 with 朔實, 朔策 and
朔盈差 beside it, and its 卷三 carries 求月計 · 日計 · 時計太乙入紀元局術 among
the 起例. That is another system's constants, not a collation of these: it
would let the three registers be computed **on 《統宗》's arithmetic**, which
is a different board from the one this engine lays, and it says nothing about
what 卷一 of 《金鏡》 meant to print. Until a witness carrying *these*
constants is read, nothing is laid on the 金鏡's. **`riji` is computed since
2026-12-24 on the 《統宗》's dated day and 《太乙遁局》's**, `shiji` since 2026-12-28
on a count no damaged constant enters, and `yueji` stays refused by name.

**That negative was closed against the shelf of 2026-08-30, a 太乙 volume
arrived the next day, and the question has since been put to it.**
《太乙數統宗大全》, 故宮珍本叢刊 第420冊 — four hundred and forty pages, and the
first 太乙 witness here besides the 金鏡式經. Whether it carries 卷一's constants
was the question, and the answer is the paragraph above: it carries constants of
its own, on another calendar, and none of 《金鏡》's. Four of its four hundred
and forty leaves have been read, which is what that answer rests on. Last
checked 2026-09-03. Its 卷二 and the head of its 卷三 were read on 2026-10-08
and the answer stands: § "《太乙數統宗大全》卷二 and 卷三: the count of years
dated twice, and the other three 計 stated".

**A 四庫 volume was filed the same day, and it lifts nothing.**
《景印文淵閣四庫全書》第810冊 carries 太乙金鏡式經 十卷 whole — and the plate the
table above was read off is a cut of it, matched to the volume page for page on
2026-08-31 and agreeing with the volume's own 本冊目次, which puts the work at
its printed p. 855. So it is the copy already read, arriving a second time under its own
covers: a collation of a witness with itself settles no numeral, and the five
stay where they were. What it does settle is where that plate came from, which
until then was recorded nowhere. Last checked 2026-08-31.

**A second copy has been read since, 2026-12-24, and it settles all five
numerals.** The Ming manuscript writes what the last column above only proposed,
and the 時計 pair is 2682 with 1341: § "《太乙金鏡式經》 in a second copy: its
constants whole, and three days dated by two works". What stands above is the
reason as it stood. `ji: yueji` waits on the user's word and no longer on a text.

### The nine palaces, which are not the nine palaces

**The largest thing a reader can get wrong, and the output will never say so.**
卷二 推九宫所主法:

> 　　黄帝又命風后為太乙式九宫皆差一位自晉以前莫詳所以推郭璞曜靈經云地缺東
> 南宫數多者不出於九故差九以填之樂産曰太乙寄理以明人事后王得之以統一天下所
> 以差一宫以就乾位王希明曰太乙統人事以知未来之道故聖人特差一宫以明先知之義
> 也一宫在乾主兾州并州…二宫在離主荆州…三宫在艮主青州…四宫在震主徐州…六宫
> 在兑主雍州…七宫在坤主梁益州…八宫在坎主兖州…九宫在巽主幽州

| | 乾 | 坎 | 艮 | 震 | 巽 | 離 | 坤 | 兌 |
|---|---|---|---|---|---|---|---|---|
| 洛書 | 6 | 1 | 8 | 3 | 4 | 9 | 2 | 7 |
| 太乙 | **1** | **8** | **3** | **4** | **9** | **2** | **7** | **6** |

Every number has moved one seat anticlockwise, so that 一 reaches 乾 —
「所以差一宫以就乾位」. A Qi Men chart and a 太乙 board look identical and agree
nowhere: 一宮 is the north-west here and the north there. This is also why
`packages/plate` draws the board on the nine-palace grid rather than on the
ring 六壬 and 七政四餘 share — the seats *are* the eight outer palaces of a
chart — while every number printed in them is this board's own.

**太乙 walks the numbers, not the compass.** 「命起一宫順行八宫不遊中五」, and
卷三's 立成 settles which order that is by printing 太乙 in 一宮 for 局 1–3,
二宮 for 4–6, and so on to 九宮 at 22–24. So the walk is 1 2 3 4 6 7 8 9, which
zigzags across the board exactly as 順飛 does in dunjia, three years to a
palace and twenty-four to the circuit. The centre is skipped, which is what
makes it eight.

### The sixteen gods, and the eighteen counts they take

卷二 推十六神所主法 gives all sixteen with the reason for each name — 「子神曰
地主，建子之月，陽氣初發，萬物隂生，故曰地主也」 down to 「亥神曰大義」 —
twelve branches and the four corner trigrams:

| 子 | 丑 | 艮 | 寅 | 卯 | 辰 | 巽 | 巳 | 午 | 未 | 坤 | 申 | 酉 | 戌 | 乾 | 亥 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 地主 | 陽德 | 和德 | 呂申 | 高叢 | 太陽 | 太炅 | 太神 | 大威 | 天道 | 大武 | 武德 | 太蔟 | 陰主 | 陰德 | 大義 |

Eight stand at a palace (正宮) and eight between palaces (間神), and that
difference decides what a count opens on. **The element of each is the seat's
own**, which 卷六 states for thirteen of the sixteen in one passage —
「假今髙叢木，以吕申、大炅同類為旺；以大義、地主為相；武徳、太蔟為死；和徳、
大武、太陽、天道為囚；大神、大威為休」 — every one of them the element of the
branch or trigram it stands on, so the remaining three follow rather than being
guessed at.

**The eight palaces take their phase from this table and from nothing else.**
The drawing tints a palace with the element of the 正宮 seat it stands on — the
north is 子 and is water, the east 卯 and wood, the north-east 艮 and earth —
so the eight are coloured by a list 卷六 states rather than by the 洛書
correspondence a reader might assume, which for these directions agrees with
it. The centre is left the colour of the paper: it stands on no seat, and this
board never enters it.

The 天目 counts through them with a period of **eighteen**, because two seats
are held twice, and 卷一 says which and why: 「乾坤二宫二時一移宫，乾為天門，
坤為人門，吉凶之主，天目鬼星之使，至於此門施法奉令，故二時一移」. The yang
count opens at 武德 and pauses at 陰德 (乾) and 大武 (坤); the yin count opens
at 呂申, the seat facing 武德, and pauses at 太炅 (巽) and 和德 (艮). 卷七's
天皇太乙 corroborates the mechanic from the other side: it has a 小周 of
**twenty** and pauses at all four corners, 16 + 4.

### 主算 and 客算, which is what the board exists to produce

卷二 推太乙運式法 states the count in a sentence and then works it:

> 　　第八論主客置筭若得十置一若得二十四棄二十置四餘皆以例而推之各視天目所
> 在宫而行筭若天目在正宫則按本數若天目間神則加一數而行筭至太乙宫止矣
>
> 　　假令太乙在九宫大義為天目後大義一筭地主八筭和徳三髙叢四計得十六

Open on the eye's own palace number if it stands at one, and on **one** if it
stands between two; walk the ring clockwise adding the number of every palace
passed; stop on reaching 太乙's. The worked example is 亥 → 子(8) → 艮(3) →
卯(4), stopping before 巽, and 1 + 8 + 3 + 4 = 16. An eye already standing in
太乙's palace has walked nowhere and its count is the opening term alone, which
is what 陽局 43 prints — 地主 for 天目, 太乙 in 八宮, 主算 八.

始擊, the guest's eye, is a turn of the ring rather than a count: 「以計神加和
徳宫，求文昌所臨宫，以艮為鬼門方求幽冥吉凶，故加和徳而計之」. The 計神 is set
on 和德's seat, the north-east corner, and 始擊 is the seat 文昌 has been
carried to.

**大將** is the count with its tens dropped — 「若得十置一，若得二十四棄二十置
四」 — and a count that is a whole number of tens gives the tens, which is what
若得十置一 says and what 卷九's 「客筭四十大將四宫參將二宫」 confirms.

**參將 is the one step *this* text never states in words.** It is read off the
text's own worked boards, which put it a quarter turn clockwise from the 大將
without exception — and 《統宗》 does state it, as 大將宮數 × 3 mod 10, which is
that quarter turn on every seat of the ring. The induction below is what the
engine was built on and what the second witness then transmitted:

| source | 大將 | 參將 | | source | 大將 | 參將 |
|---|---|---|---|---|---|---|
| 卷三 陽局 1 主 | 7 坤 | 1 乾 | | 卷六 術三 客 | 3 艮 | 9 巽 |
| 卷三 陽局 1 客 | 3 艮 | 9 巽 | | 卷六 術五 主 | 8 坎 | 4 震 |
| 卷三 陰局 1 客 | 9 巽 | 7 坤 | | 卷六 術五 客 | 9 巽 | 7 坤 |
| 卷一 假十月五日 主 | 9 巽 | 7 坤 | | 卷六 術六 主 | 6 兌 | 8 坎 |
| 卷一 假十月五日 客 | 4 震 | 2 離 | | 卷六 術六 客 | 3 艮 | 9 巽 |
| 卷九 敵使言虚實 客 | 4 震 | 2 離 | | 卷六 術七 主 | 4 震 | 2 離 |
| 卷九 敵國動靜 客 | 7 坤 | 1 乾 | | 卷六 術七 客 | 9 巽 | 7 坤 |

Fourteen instances, one rule, no exception: 乾→艮, 坎→震, 艮→巽, 震→離,
巽→坤, 離→兌, 坤→乾, 兌→坎 — and every one of them is ×3 mod 10.

**Where the induction and the transmitted rule parted was the centre, and the
stated rule is followed there.** A count ending in five seats the 大將 in 五宮,
which stands on no ring, and no worked board of 《金鏡》 reaches the case; ×3
mod 10 gives five again, and both boards 盧央 works that reach it say so —
「主大小將均入中宮，是為杜塞」, 「客算得二十五，所以客大小將杜塞」. So the
engine seats the 參將 beside its 大將 in the middle, where it used to hand over
`undefined`: a rule that reproduces all fourteen induced instances and answers
the one case they never show is worth more than a silence, and the silence had
no attribution — no text says a 參將 stops existing. It is not a rare cell
either, a general falling there in a little under a third of years.

**What the second witness also does is name the standing, and the name
travels as 杜.** 杜塞 is 盧央's word for the two generals shut into the one
palace neither 太乙 nor either eye can enter — 「中五與外面不通」 — and the
《統宗》's own 立成 of 卷三十一 writes 杜 where the generals of every such count
stand: § "《太乙數統宗大全》卷三十一: the second 立成". So it is in `patterns`
as the eighth, marked once for the party whose count ends in five, with the
partner field naming its 參將. **It carries no `valence` and no `meaning`**,
because the table gives neither and nothing else read does; the 序 lists
關囚掩迫對擊 and 挺挾 without it. Where the seven of 卷三 travel weighed, this
one travels as a name, which is what its source handed down. **And nothing
else at the centre enters a condition**, which is what the ring of eight
already said about a 大將 there: 太乙 never stands in the middle, so nothing
there is at a distance from it, and two bodies meeting there are 杜 rather
than 關.

### The verification, and what it is worth

There is no `lunar-javascript` here. One open program lays this board,
kintaiyi (kentang2017, MIT, since 2020), and it carries the tables typed in
where this engine computes them, so what it was worth is a section of its own:
§ "kintaiyi, run against the engine". The closed programs disagree with each
other. So the reference is the text, which is unusually well equipped to be one. **What follows is that
reference; the section after it is the evidence that does not come from the
tradition's manuals at all**, and the two are kept apart because they answer
different questions. 卷三 prints a **立成 of
seventy-two rows twice over**, 陽局 and 陰局, giving 太乙宮, 天目, 主算, 客目,
客算 and 計神 for every row. `test/taiyi.test.ts` carries all one hundred and
forty-four and drives the same code the year board uses.

**This is the tradition auditing itself, not an independent implementation,
and it is weaker evidence than the pillars have.** Every surface says so. What
it is not is narrow: 864 cells, of which the engine reproduces 850 exactly.

The fourteen that diverge are listed in the test with the row that settles
each, because **thirteen of them are settled by the text against itself** — the
same eye on the same seat with 太乙 in the same palace is printed elsewhere in
one of the two tables with the value the procedure gives:

| | printed | computed | witness |
|---|---|---|---|
| 陽局 39 主算 | 25 | 35 | 陰局 60, and 陽局 38 immediately above it |
| 陽局 50 主算 | 6 | 16 | 陰局 24 |
| 陰局 11 客算 | 36 | 26 | 陽局 62 |
| 陰局 15 客算 | 29 | 25 | 陽局 35, 陰局 63 |
| 陰局 25 主算 | 21 | 31 | 陰局 50 |
| 陰局 26 主算 | 31 | 30 | 陽局 70 |
| 陰局 27 主算 | 39 | 29 | 卷一 推太乙當時法, which states 主筭得二十九 outright |
| 陰局 37 客目 | 大威 | 大武 | 陰局 1, on the same 天目 and 計神 |
| 陰局 43–44 客目·客算 | shifted one row | — | the column re-syncs at 45; 陰局 21 and 陽局 53–54 hold the two values |
| 陰局 70 主算 | 22 | 32 | 陽局 26 |

The one with no parallel is **陰局 46 客算**, printed 二 where the procedure
gives 一. It is the only place either table shows a 正宮 eye standing in 太乙's
own palace at 一宮; 陽局 43 shows the same case at 八宮 and gives 八, which is
「至太乙宫止」 applied to a walk of no length. The engine follows the rule, and
the 《統宗》's own 立成 prints 一 in that cell — § "《太乙數統宗大全》卷三十一:
the second 立成", which also says which of the other thirteen it prints as the
engine does and which it shares.

Beside the tables, the boards 卷一, 卷六 and 卷九 work out in words are
checked individually — each names its own 局 and prints 大將 and 參將, which
the 金鏡's tables do not — and the 太歲 the count yields is checked against
`yearGanzhi` over four centuries, which is the one check here that does not
come from the text.

### The witness that is not a manual, and the first checks from outside the text

**《中國古代星占學》, 盧央, 中國科學技術出版社 2007, 第五章 太乙式**, 809 pages,
with a row in `docs/provenance.tsv`. It is a modern historian of astronomy
laying the board out from both surviving lineages, and it is a different kind
of source from everything else in this section: not a manual teaching the
method, but a study of it that works six dated boards through every step,
quotes a dynastic annal against them, and says of its own object 「數占是一種
關於式占的設計，並不是可信的」 — the 數占 explains what has already happened
and does not predict. A source that exposes the mechanism entire *and* declares
what it thinks of it is worth quoting on both.

**What it brings is the thing this board did not have: evidence written by
nobody teaching the method.** All of it is in `test/taiyi.test.ts`, in the
block named for it.

- **《南齊書》卷一 records eleven dated positions of 太乙**, from 漢高五年
  (202 BCE) to 宋升明元年 (477 CE), and 蕭子顯 was not writing a manual. 盧央
  quotes the passage whole to adjudicate the three 上元積年 in circulation: the
  count of 《太乙淘金歌》 is out by a 元 and gives 九宮 where the annal
  says 四宮, 「故不能採納」. The 元 is his and not this board's: the 元法 of
  seventy-two years is a whole number of 24-year rounds and would move
  nothing, while 四宮 to 九宮 is twelve years modulo the round, which a
  sexagenary 元 would be. **He means the sexagenary one**: his p. 468, comparing
  the two counts, warns of an error of 「整個60年即一個整甲子」 and calls the first
  and the sixth 甲子 上元 and 下元. He cites the annal as 《齊書·武帝紀》; the
  passage is the 史臣曰 that closes 高帝紀上, 卷一 of the 《南齊書》 (located in the
  Wikisource transcription, the plate not held). Read 2026-12-24. **This engine reproduces all eleven**, and the 太歲
  it prints for each agrees with the reign year that names it, which is what
  shows the years were converted rightly rather than the palaces guessed.
- **Six boards worked step by step**, of which five recompute in every printed
  value: 589 through all eight steps of the 布式 with the finished figure at
  圖 5-7, then 940, 830, 124 and 210 BCE, each worked to name a configuration.
  The sixth, 207 BCE, prints a 主算 of 二十三 where the procedure of its own
  chapter gives sixteen — which is what this engine gives — and the page works
  no arithmetic for it. It is carried as an erratum for the reason the 立成's
  fourteen are.
- **The 參將 is stated in words**: 「主大將宮數乘以 3，再以 10 除之，所得餘數
  即為主參將所在宮」. ×3 mod 10 *is* the quarter turn clockwise that fourteen
  worked boards of 卷一, 卷六 and 卷九 induced, on all eight seats of the ring.
  The step this file called untransmitted is transmitted — and it answers at
  the centre, which the fourteen never reach and this engine used to leave
  empty. See § "主算 and 客算" above, where that is decided.
- **五福 against three acts of state.** 周琮's memorial of 1071, in 《宋史·禮志
  六》: the court built the eastern 太乙宮 when the body entered 巽 in 984 and
  the western when it entered 坤 in 1029, and he asked for a third in the
  capital because it would enter the centre in 1074. It was built. The
  forty-five years this engine counts with put the body in each of the three on
  the year the archive names.
- **三基 against three dates**, which is what 卷五's 甲寅 count had none of:
  君基 into 午邦 in 714, 臣基 into 午邦 in 642, 民基 into 未邦 in 627 — and for
  the first two 盧央 runs 《統宗》's own arrangement beside 《金鏡》's, where a
  start from 午邦 and a correction of 邦盈差 二百五十 compensate each other and
  land on the same fief. Two lineages, one placement.

**And the other 上元 turns out to be the one already weighed here.** 《統宗》's
公元基數 is **10 153 917**, so that 940 CE is 歲積 10 154 857 — the figure the
940 board is worked from — and 《金鏡》's is 1 936 557. The difference is
8 217 360, which is 22 826 × 360 and 342 390 × 24: the same difference § "A
second 上元" below computes for a teaching handout that named no text, which is
therefore counting from 《統宗》. `epoch` still has one implemented value, and
now because the other one agrees rather than because nobody had read it.

**Where the two lineages part is the reading, and three partings touch what
this engine reports.** None of them is an error found here; each is a second
tradition saying something 卷三 does not.

| | 《金鏡》, which this engine follows | 《統宗》, per 盧央 |
|---|---|---|
| 格 on the host's generals | not a condition: 「客目大小將與太乙對宫為格」 names one party | the 124 board marks 「主大將居九宮，又與太乙相格」 |
| 文昌 in 太乙's palace | 囚, per 「文昌將并主客大小四將，俱與太乙同宫」 | 關, on 樂產's authority — and 掩 two lines away, which 盧央 reports without choosing |
| 格 by opposition | the palace facing 太乙 across the board | the 940 board admits a 沖 of branches: 始擊 in 辰 against a 太乙 in 乾, 「乾宮居戌亥」 |

**What it does not do is settle a numeral.** It is not a witness to 《金鏡》's
text — it quotes the same 四庫 lineage — so the five broken constants of 卷一
stay broken in it and nothing is laid on them (the Ming manuscript read on
2026-12-24 has them whole). What it does say about them
is the route: 「只要將歲積算改成月積算或日積算」, the 月計 and 日計 being the
same placements over a different counter, and the 時計 adding the 陰陽二局
(冬至 to 夏至 順行, 夏至 to 冬至 逆行) that `taiyiJu`'s yin branch already
computes, plus the 三元 of a day read off its 干支 exactly as 奇門 reads it.
《統宗》 has calendrical constants of its own for those counters — 日法 一萬單
五百, and a 歲實 錢大昕 showed to be the 授時曆's in disguise, which dates that
apparatus after 1281 whatever it claims of itself.

**And it reaches this project through a transcribed corpus rather than off the
plate**, which is the ordinary limit `docs/notes.md` states: passages filed by
the question they answer say where to look, and the primary annals quoted in
them — 《南齊書》, 《宋史》 — are not on this shelf. What holds them up here is
that eleven positions from an annal and six boards from a study reproduce
against a procedure that knows nothing about either. Read 2026-09-03.

### Beside the six the 立成 weighs

The tables of 卷三 give six placements a row and stop there. What is below is
laid on every board and printed beside those six — one seat and four counts,
each stated in a chapter of its own — and what checks each one differs, which
is why they are weighed here one at a time rather than under the verification
above. 小遊 closes the section because it is the one that is *not* reported: it
is this board's own 太乙, and the paragraph says why.

**合神 is the 六合 of the 太歲, and the text says it twice.** 卷一 gives the
rule by example — 「假令太嵗在子，合神在丑」 — and the pairs it names close on
themselves: 子丑, 寅亥, 卯戌, 辰酉, 巳申, 午未, each summing to thirteen on the
wheel. The worked board of 卷一 推六紀月建法 then prints it beside the 計神 for
a 局 this engine reproduces, 「太乙在一宫，武徳為天目，計神寅，合神丑」, which
is the text agreeing with itself about the thing in question rather than
stating it twice in one voice.

**八門直使 — one gate every thirty years, and the text works it on a date.**
卷四 states the whole of it: 「置演紀上元甲子所求積年，與小遊同，以二百四十去
之，不盡以三十約之為直門數，不盡筭外即直門所入年，命起開門，次休生，左行八門，
周而復始」. The ring is the compass ring from 乾 — 乾開, 坎休, 艮生, 震傷,
巽杜, 離景, 坤死, 兌驚, the eight seats 卷二 推八門所主法 gives. 卷一 then
checks it against two dates — 「假令今開元十二年甲子，即開門為直使，至三十一年
甲午嵗即休門為直使」 — and the count gives both. **A second work dates it
twenty-five times more**: the 《統宗》's 求歲計入門略例 names the gate of every
thirtieth year from 964 to 1684, and `test/taiyi.test.ts` walks them, since
2026-10-11.

**五福太乙 — forty-five years to a palace, and two checks, one of them from an
archive.** 卷五 推五福太乙法 runs it on the 一萬三千三百三十一 count, over the
four corners and the centre, 二百二十五年 to the circuit. The text's own check
is a date: 「今開元十二年甲子在遼東十一年也」, the eleventh year in 黃始宮, which
is what the count gives. The second is not the text's — 周琮's memorial of 1071
in 《宋史·禮志六》 dates the body into 巽 in 984 and into 坤 in 1029 by the
temples the Song court built for it, and asks for a third because it enters the
centre in 1074. The count puts it in each of the three on the year named.

**大遊太乙 runs on the same count and nothing checks it.** 卷五 推大遊太乙
gives thirty-six years to a palace and 二百八十八年一周, opening from 七宮
where the year's count opens from 一宮. Its eye makes the walk 天目 makes,
starting from 天道 rather than from 武德 and pausing at the same two corners,
so what it shares with a placement the 立成 weighs is the walk and not the
count. The text works no dated example for it. **The 《統宗》 does, and it is
what checks it since 2026-10-11**: 大遊 in 七宮 for 930, the first year of a
round, which the count gives — § "What is not here", under 大遊. One year in
a second work, so the body is checked at one point of its walk and its eye
not at all; and since 2026-10-14 that work is known to count the eye another
way, under the same paragraph.

**三基 print their period beside their count**, and the reason is a defect this
board produced. 卷五 gives the sovereign thirty years to a fief, the minister
three and the people one, so 民基 stands at 1 on every board ever laid. Printed
as a bare `1` beside a sovereign at `23` it was read as a base newly begun — a
fact nobody computed, produced by a right number without the thing that makes it
legible. `TaiyiFief` carries `period`; the transcript prints `1/1`.

**三基 is computed, and checked from outside since 2026-09-03.** 盧央 puts all
three on dated years — 君基 into 午邦 in 714, 臣基 into 午邦 in 642, 民基 into
未邦 in 627 — and runs 《統宗》's arrangement beside 《金鏡》's for the first
two, where a start from 午邦 and a 邦盈差 of 二百五十 compensate and land on the
same fief. This engine gives all three. What follows is the count itself, which
《金鏡》 states and never checks: 君基, 臣基 and 民基 run on 卷五's opening
count, 「自上元甲寅之嵗至大唐開元十二年甲子嵗積得二十八萬五千一十一筭」, with
「臣今恐速要，自漢安帝元初甲寅為近，至開元十二年甲子嵗積得六百十一筭」 beside
it — and 285,011 ≡ 611 (mod 360), so the two agree as the three main figures
do. It is the one count in this board the text never checks against a date.

**小遊太乙 is the year board's own 太乙, and the text says so:** 「小遊主事見
在嵗計中，自此不復載，天目亦然也」. The two counts bear it out — 3,361 and
1,937,281 are both ≡ 1 (mod 24) and both advance one a year, so they never
part. It is not reported twice.

### The transliteration decided deliberately

- **太炅 tàijiǒng.** 炅 is jiǒng, brightness, and 卷二 says why the seat is
  called that: 「巽神曰太炅，春夏將交，盛暑方至，陽氣炎酷，故曰太炅」. The
  text writes it 大炅 as often as 太炅; one name is carried.
- **太蔟 tàicù**, as in the pitch-pipe, not `zú`.
- **呂申 lǚshēn**, whose identifier has to drop the umlaut and becomes
  `lushen`. Nothing else in the engine reads `lu`, so the collision the tone
  marks usually guard against does not arise; the reading keeps the ǚ.
- **黃始宮 huángshǐgōng and 黃室宮 huángshìgōng**, two of the five 五福 seats,
  which are the one collision on this board: dropping the tones leaves both
  `huangshi`. They take the tone number, as 驚門 `jing1men` and 景門 `jing3men`
  do — `huangshi3` for 始 and `huangshi4` for 室 — and both carry one, since a
  digit on only the second would say the first is the ordinary one. They were
  `huangshi` and `huangshi2` at first, which numbers the pair by the order the
  table happens to list them in and says nothing a reader could use.
- **太乙 the god of this board and 太乙 the 月將 巳 of a 六壬 board are
  unrelated**, and a reader meeting both is owed the sentence. `liuren.ts:114`
  names the second `label.yuejiang.taiyi`; the catalogs are namespaced and
  nothing collides.

### A second 上元, and what it turns out not to change

**A different origin is not a different board**, and one file on this shelf
says so by arithmetic. 《祖傳年家太乙神數教材》 — a teaching handout, printed by
高俊波 off an 「阴阳先生祖传手抄本」, thirty numbered pages in simplified
characters, naming no text and no lineage — carries an 積年 table of its own.
**The text it does not name is 《統宗》**: its base is that lineage's 公元基數
10 153 917 to the year, which § "The witness that is not a manual" quotes from
a source that does name it. The table:
甲子 of 1864 at 10 155 781, 1924 at 10 155 841, 1984 at 10 155 901, 2044 at
10 155 961. This engine counts from 《太乙金鏡式經》's 開元十二年甲子 and
1 937 281, which for 2010 gives 1 938 567 where the handout gives 10 155 927.

**The two differ by 8 217 360, which is 22 826 × 360 and also 342 390 × 24.**
Everything either count takes 「以三百六十去之」 — the 太歲, the 紀 — and
everything it takes mod twenty-four — 太乙's own seat, three years to a palace
round eight of them — therefore comes out the same in both. The handout's
worked example is the proof: 10 155 961 ÷ 24 = 423 165 remainder 1, 「則太乙就在
乾宮為1」, which is what `compute_taiyi(2044)` prints, 乾 1 · 1/3. Its four 甲子
years are labelled 四紀 · 五紀 · 六紀 · 一紀 and the engine's era numbers for
them are 4, 5, 6, 1. So an 上元積年 is a **choice of origin constrained to be
congruent**, and two traditions eight million years apart lay one board.

**Where it parts is the counting, and it parts as a different school and not
as a variant.** Its 2010 board prints 主算 32 and 客算 32 where this engine
computes 35 and 34, and a third count beside them the 金鏡式經 has no name for;
its palaces carry 值符太乙, 定目, 定大將, 定參將 and a 直基 · 題基 · 民基 where
the 金鏡 has 文昌, 始擊, 主大將, 客大將 and 君基 · 臣基 · 民基. 值符太乙 is a
body 卷五 does place, on the ring of twelve this engine does not draw. A
handout naming no source cannot contradict a text, so **nothing moves**: 大將
and 參將 stay at rung 5, on 卷一, 卷六 and 卷九's worked boards, and this file
is not a witness. Read on the plate 2026-08-30.

### 《太乙數統宗大全》卷二 and 卷三: the count of years dated twice, and the other three 計 stated

《太乙數統宗大全》, 故宮珍本叢刊 第420冊, 四十卷 by the series' 新編目錄 on
its last leaf. Read on the plate on 2026-10-08, at the file's 300 dpi with
the leaves quoted enlarged: 卷二 from its 目錄 to 求超神接氣術, series
pp. 16–21, and 卷三 from its 目錄 to 求四計太乙所在宮次術, pp. 27–29. A PDF
page is the series page plus four. The rest of 卷二, which is 朓朒 tables, was
looked at and not read; the other thirty-eight juan are unread.

**The count of years is stated at two dates and lays the board this engine
lays.** 求太乙積年術, p. 19:

> 今以上元甲子距景泰二年辛未歲一千一十五萬五千三百六十七歲。置演上元甲子距大
> 元大德七年癸卯歲積一千零一十五萬五千二百一十九年，上考往古每年減一，驗將來
> 每年加一。

1451 less 1303 is 148 and so is the difference of the two counts: the text
checks itself. Against the engine: the 金鏡's count for 1303 is 1 937 860,
which is 340 past a multiple of 360, and this one is 339; 卷三 then takes
what is left after 360 and after 72 as 「入元以來年數」 and has it 「就起第一
局」, where the 金鏡 takes its remainder as the 局 itself. Fifty-one years
elapsed counted from 局 1, or a remainder of fifty-two: 局 52 in the 壬子元
either way, and 局 56 in the 丙子元 for 1451. So the two works' counts are
one apart and are read one apart, and the board is the same. That was known
here through 盧央; it is now read on the plate, with the two dates that fix
the print after 1451.

**The apparatus is the 授時's year on a day of 10 500 parts.** P. 20: 日法
一萬五百分, 歲實 三百八十三萬五千零四十六分二十五秒 — which is 365.2425 days,
the 授時曆's 歲實 — with 元法 七萬二, 紀法 六萬, 辰法 八百七十五 and 刻法
一百零五 beside it. The lunar constants are § "The 統宗's constants for the moon", below. This is what the entry of
2026-09-03 called another system's constants, and it is: nothing here is a
second look at the five numerals 卷一 of the 金鏡 prints, and 推時計差法's 闕
is not answered, the 統宗 reaching its 時計 by no constant at all.

**The 統宗's constants for the moon.** Read on 2026-12-24, pp. 20–22. Two of
them have a blank where a digit stands, and the blank is the cutter's and not
damage: p. 21 leaves the same blank in the 歲實, 「五千　四十六分」, where p. 20
prints 零.

- **朔實 is 310 071.195, and settled.** P. 20 prints 「三十一萬零　　百七十一分一十九
  秒半」 and p. 22 「三十一萬　千　百七十一分」. With zeroes in the blanks it is
  29.53059 days. Any other digit in the hundreds makes a month of 29.54 days or
  more. The count runs over ten million years, so half a 秒 more or less moves
  the Moon three quarters of a day.
- **朔盈差, 「三十三萬　千九百二十一分四十八秒」, is not settled.** Zero is what
  the print's habit gives. Three also has a case. Run from the count of the
  year without the 減一, as below, the solstices of 1280 and 1509 fall 0.55 of a
  day before the 授時's, 55.06 in the sexagenary day of 1280. Under a three the
  mean new moon falls early by the same amount, against the modern mean
  conjunction; under a zero it is early by 0.28. One candidate in ten would come
  that near by chance often enough, so this is a lead. Under any digit the new
  moon of the eleventh month of 1509 falls within a day and a half of the 己未
  that a 甲子 on 初六 asks for.
- **朔策 is misprinted.** 「二十九萬五千三百八十四分三十七秒半」 is 28.13 days of
  this 日法. Its tail is that of the 氣策 beside it, 「一十五萬二千一百八十四分三十七
  秒半」, which is itself a term of 15.2184 days counted at 10 000 parts and not
  at 10 500.

Nothing here is computed by the engine. The arithmetic is in
`texts/taiyi/tongzong-errands/`.

**月計, 日計 and 時計 are each stated as a procedure, pp. 28–29.**

> 求月計太乙入紀元局術：求天正十一月氣積應月，如所求月為實積月，以周紀法三百六
> 十去之，不盡為周紀餘，以紀法六十約之而一，所得為紀數…又置周法以元法七十二
> 約之而一，所得為元數，不滿為元入來月數，命起一局即得所在。

The months are 卷二's 求天正積月術 — 「置所求積年內減一算，以十二乘之為所求歲
前天正十一月之積月」 — twelve to a year, so the months of the terms and not of
the Moon, counted from the 十一月 before the year.

> 求日計太乙入紀元局法：置氣朔積日加所求積日為實。所求用日計：正德己巳十一月初
> 六日甲子下元大紀，庚午年正月初七日甲子上元第一紀。

The dates are in small characters under the heading, and 卷二's 求天正冬至積日
術 carries the same two. **Both are 甲子 days in this engine's calendar**:
the sixth of the eleventh month of 1509 and the seventh of the first month of
1510, sixty days apart, which is one 紀. So the day count has an anchor
stated twice in the work, self-consistent, and agreeing with a calendar the
work did not see: the first 甲子 day of an 上元 falls on the proleptic
Gregorian 25 February 1510.

> 求時計太乙入紀元局術：值冬至夏至所日減一，以十二乘之為辰，前半子正之初積時
> 也，加所求時為積時，而周紀餘法三百六十去之…又置周紀餘以元法七十二約之為元
> 數，不滿為入元以來時數，起命第一局即得時計入局。

Hours counted from the solstice, winter or summer, twelve to a day. And the
compiler's own note closes the four, p. 29: 「所在歲月日時四計之數，惟歲計與
日計加盈差二百四十，其與五元六紀之數皆不相合者…之於古亦無所取，今循舊法而用
之，使無後惑矣」 — of the four counts only the year's and the day's take a
盈差 of 240, they do not agree with the five 元 and six 紀, nothing in the
old texts supports it, and the old method is followed. One character before
之於古 was not read.

**So the three registers have**, in a work
with a title and a date, a counter apiece, and 求四計太乙所在宮次術 on the
same leaf lays 太乙 from any of the four by the one rule — 「置所求入局積數，
以太乙小周法二百四十去之，不盡以太乙行宮率三約之」. The day is built since
2026-12-24 (§ "《太乙淘金歌》 and 《太乙遁局》") and the hour since 2026-12-28 (§ "時計,
the board of an hour"); the month stays refused on the user's word, and what
these leaves leave to settle is:

- 「所日減一」 reads as the days from the solstice less one, and was not held
  to a worked board. 卷六 and 卷九 of the 金鏡 lay 日計 and 時計 boards, and
  a case in either work is what would fix whether the count is inclusive;
- the 盈差 of 240 is named and not explained on these leaves. Where it enters
  the year's count, the board above does not show it: 局 52 for 1303 comes
  out without it;
- 下元大紀 and 上元第一紀 say the day's count runs in three 元, which the 局
  does not need and a board printing its 元 would.

Last checked 2026-10-08. **Read since**: no hour board of either work is
dated, and one day of the 金鏡 is, in 卷一; the 門盈差 of the gate is named to be refused, nothing is missing
before 之於古, and the print is after 1684 — the section below. And the
note's 甲子 is not where 卷二's own count puts it: the section after that.

### 《太乙數統宗大全》 mapped by its juan, and what the worked boards of both works hold

Read on the plate on 2026-10-11, at the file's 300 dpi with the deciding
characters cropped at twice that: the rest of 卷三, series pp. 30–34; 卷四,
pp. 35–42; the last section of 卷二十, pp. 193–194; of 卷三十一 its 目錄 and
立成歷序, the head of its 陽局計數 and its 積年, pp. 296–298 and 307; of
卷三十六 its 目錄 and the first five leaves, pp. 385–389. Every juan opens on
a 目錄 of its own, and the opening leaf of each from 卷四 to 卷四十 was read
on contact sheets, which is a map and not a reading. 《太乙金鏡式經》卷六
leaves 1 to 6 and 卷九 leaves 1 to 3 were read again beside them, 四庫 vol. 810
pp. 899–901 and 913–914.

**The question put was whether either work lays a 日計 or a 時計 board from a
date, and neither does.** Every worked board in both is entered by its 紀, its
元, its 局 and the 干支 of the day or the hour:

| | as printed | 干支, counted from 甲子 |
|---|---|---|
| 金鏡 卷六 推猛虎相拒術四 | 上元第一紀第七局庚午日 | 7 |
| 金鏡 卷六 推雷公入水術五 | 上元第一紀第一甲子元十三局丙子日 | 13 |
| 金鏡 卷六 推白龍得雲術六 | 上元第一甲子元二十二局乙酉日 | 22 |
| 金鏡 卷六 推迴軍無言術七 | 上元第一紀第一甲子元二十八局辛卯日 | 28 |
| 金鏡 卷九 推敵國有無間諜 | 陽遁第一紀第二局乙丑時 | 2 |
| 金鏡 卷九 推敵來方面法; 統宗 p. 389 | 陽遁第一紀第八局辛未時; 冬至後用陽局太乙上元第一紀甲子元第八局辛未時 | 8 |
| 金鏡 卷九 推敵使言虛實; 統宗 p. 388 | 陽遁第一紀二十五局戊子時; 陽遁甲子元第二十五局戊子時 | 25 |
| 金鏡 卷九 推敵國動靜; 統宗 p. 388 | 陰遁第三紀第五十二局乙卯時; 夏至後陰局太乙在第一紀甲子元第五十二局乙卯時 | 52 |

**In every one the 局 is the place of the 干支 in the sixty**, which is what a
甲子元 is: seventy-two 局 opening on a 甲子 day or hour. So the boards hold a
count to its phase and to nothing else. They say that 局 1 falls *on* the
甲子 — the count is inclusive, 「命起第一局」 — and they do not say which
甲子, since none carries a year.

**The eighth row is the two works parting on a numeral, and the hour settles
it.** 局 52 falls on 乙卯 in the first 紀 alone; in a third it falls on 丁卯.
The 統宗 prints 第一紀甲子元 and the 四庫 copy of the 金鏡 第三紀, so the 三
is the copy's. The 局 is what `test/taiyi.test.ts` checks, and it stands.

**The boards fix the phase of a count and the leaves read beside them fix
the rest for the hour, not for the day.** The 統宗 dates the first day of an
上元第一紀 to a 甲子, and the boards make a 甲子 局 1 — 「命起第一局」 counts
it in. What that leaves open is in the section after this one: the dated anchor
and the count it is printed under do not agree. The hour is settled there
too, by a sentence of 卷二.

**The 門盈差 is named in order to be refused.** P. 31, 求四計入門值事所在法:

> 求歲計值積年加門盈差六十，求日計值積日加門盈差一百二十，攷古推原不用相
> 符，今編應金鏡諸經亦無所取。蓋太乙八門值事之法其來久矣，止用積年不容元
> 紀…加之盈差反遭污穢，故不取焉。

A 門盈差 of sixty on the year and a hundred and twenty on the day, for the
gate alone, and not taken. The list that follows is the proof: 求歲計入門略例
names the gate of twenty-five 甲子 and 甲午 years (1444 printed 正德九年 for
正統九年), from 宋太祖乾德二年甲子 on
開門 to 清康熙二十三年甲子 on 開門, one gate to thirty years without a break.
乾德二年 is 964, two hundred and forty years after the 開元十二年 the 金鏡
puts on 開門, so the list is the 金鏡's count carried on for seven centuries
with no 盈差 in it. That is a second work dating the 八門直使; the twenty-five
years are in `test/taiyi.test.ts` and the row is on rung 2.

**The 二百四十 of p. 29 is another sentence and is not a refusal.** The entry
above left a character unread before 之於古; none is missing. The column ends
on 者, where the sense wants 考, and the next opens on 之:
「惟歲計與日計加盈差二百四十，其與五元六紀之數皆不相合，考之於古亦無所取，今
循舊法而用之，使無後惑矣」. Where p. 31 ends 故不取焉, this ends 用之. For the
year nothing is added: the three dated counts of the work each lay their 局
without it. For the day something is, and the section after this one
measures it.

**A third dated count, and the date of the print.** 卷三十一 積年, p. 307:

> 自上古七政齊元天正冬至積算起算至國朝康熙丙午年積共一千零一十五萬五千五
> 百八十三年，置歲積之實以周法三百六十去之不盡，再以小周法六十去之不盡，
> 餘五十五算…至丙午年即至壬子元五十五局為入局。

康熙丙午 is 1666. 10 155 583 leaves 343 after 360, 343 is 43 past a multiple
of sixty and 丙午 is the forty-third, and after 72 it leaves 55: 壬子元, 局
55, which is what the 金鏡's count gives for the year, 1 938 223 leaving the
same 343. Two things in it are the leaf's own. The 55 is the remainder by
seventy-two and the sentence says sixty. And the figure is **one more** than
卷二's series reaches for 1666, 10 155 582: 卷二 counts the years elapsed and
begins from 局 1, this leaf counts the year in and takes the remainder as the
局, as the 金鏡 does. One work, two conventions, one board. With 國朝 here
and 康熙二十三年 closing the list of gates, **the print is after 1684**, where
the entry above could say only after 1451; the leaf closing 卷三十五, p. 385,
carries a note signed 集福堂.

**A year board worked for 崇禎甲戌, 1634, and a third count on it.** 卷四
求四計定計目計大計參所在術, p. 37, under 「淘金訣法」: 太乙在九宮, 文昌在一宮,
甲戌合神在卯. By the rule this engine runs, 1634 leaves 311 after 360: 太乙 in
the ninth palace, 天目 on 陰德 at 乾, which is the first, and 卯 the 六合 of
戌. The leaf then lays a 定計目 at 巳, a 計大將 by a count of thirty-two and a
計參 in 六宮 — the 大將's palace reads 三 and the ×3 that follows gives 六
from 二 alone. That is the 定算, the third count 《祖傳年家太乙神數教材》 prints
beside 主算 and 客算 and the 金鏡 has no name for; the 統宗's drawn boards of
卷三十二 to 卷三十五 carry it on every one. Computed since 2026-10-15 as `ding`:
§ "《太乙數統宗大全》卷三十二 to 卷三十五: the drawn boards, and the 定算 they lay".

**《太乙淘金歌》 is quoted by title, and not for its 上元.** 卷四, p. 36:
「太乙淘金歌推九星…所求積年以九星周法九數除之…如崇禎甲戌餘四十一算即天禽
為值符」 — nine stars, ten years each. 10 155 551, the work's own count for
1634 with the year counted in, leaves 41 after ninety, and so does the
金鏡's. So the one figure the 統宗 gives under that name is its own count's,
and the 歌's own 上元 is read in § "《太乙淘金歌》 and 《太乙遁局》".

**The year is turned at 子, and the 統宗 says so in a section of its own.**
卷二十 明太乙歲本論建子為正術, pp. 193–194:

> 太乙天道之運自子始，年月日時四計皆然。天道自子為始，故太乙自開闢上元甲
> 子以來，歲始于子終于亥，此天道自然之運。故今夜子時為明日，今年子月自當
> 為明年。故太乙歲月日時四計之數皆始于子，可無疑也。

A note in small characters under the heading reads 「此書梁時所著故用子為
正」, read again at twice the size on 2026-12-24. § "The parameter, and why it
has one value" says the text nowhere states where its counted year begins,
and of the 金鏡 that stands; of the 統宗 it does not. The leaf says the 子
month and not which instant opens it; 卷二 does, and is read in the section
after this one. The default stays 立春 and is still a convention; what
changed is that a work on this shelf holds against it by name.

**陰局 is the hour's alone on one leaf and the day's as well on another.**
P. 30 says it of 太乙 and again of 天目, 「歲月日時四計皆同，惟時計夏至後用陰
局」; 卷三十六 明太乙出兵舉事用日之術, p. 386, has 「冬至用以陽局，夏
至用以陰局」 of the day. Both are the work's.

**Not computed, and located.** The gate of an hour, 求冬夏二至八門所在術, p. 33:
「以半周之法一百二十去之…以門率三十約之…冬至命起開…夏至命起杜」. 推六儀三奇
on the same leaf and 飛九宮 · 飛八門 opening 卷四, with tables to p. 36. The
hundred and forty-four drawn boards of 卷三十二 to 卷三十五, two to a page,
each with its 主算, 客算 and 定算 written beside the circle, read since in a
section of their own below. The 立成 of
卷三十一, seventy-two rows of 陽局 and seventy-two of 陰局 with the conditions
of each printed in the row, 卷六 明太乙主客陰陽不和之數術, 卷七's 釋掩 · 釋迫 · 釋關 ·
釋囚 · 釋擊 · 釋格 · 釋對, 卷十一's 四神, 天乙, 地乙 and 直符 with a 立成歷
of their own, and 明十精太乙所主之術 closing 卷三十六: each answers a question
this register carries, and each is read in a section of its own below. 卷三十七 to 卷四十 are a
命法, a life read off the board.

**下元大紀 is 下元之第六紀.** The note dating the 日計 reads 大 on p. 29, and
卷二 prints the same note under 求天正冬至積日術, p. 21, with the numeral
whole: 「正德己巳年十一月初六日甲子為下元之第六紀，庚午年正月初七日甲子為上元第
一紀」. Three 元 of six 紀, a thousand and eighty days.

Last checked 2026-10-11.

### 《太乙數統宗大全》卷二 again: the year opened at the solstice, the hours counted from the epoch, and a day's anchor its own count does not give

Read on the plate on 2026-10-11, after the section above and for the two
questions it left: 求太乙積年術 to its end, series p. 19; the constants,
p. 20; 求天正積月術 and 求天正冬至積日術, p. 21, each with the numerals
cropped at 600 dpi; and p. 29 again for 求時計. The rest of the juan,
pp. 22–27, is the lunar apparatus — 求天正經朔積日術, 求次朔術, the 立成 of
the twenty-four 氣 with their 損益, 朓朒 and 日出分, 求朓朒定數術 and its
立成 by the day of the 歷 — read heading by heading on 2026-12-24, its
numerals not collated: a 日法 of 10 500, a 朔策, a table of the twenty-four 氣
and one of the twenty-eight days, and 初末定數 to close. All of it makes the
true 朔 out of the mean, and nothing in it is headed for the year or for a 計.

**The four counts run from one instant, and it is a winter solstice.** P. 19,
closing 求太乙積年術:

> 自上古甲子年甲子月甲子日甲子時天正冬至，日月合璧五星連珠皆合于子，是為上
> 元，由此推來之數也…故太乙歲月日時四計之數皆從于上古齊元甲子為上元第一紀
> 之初也。

And the day count is that many 歲實 from it, p. 21:

> 置歲實三百八十三萬五千〔零〕四十六分二十五秒，以所求積年減一乘之為中積分，
> 加氣盈差三十五萬九千四百十六分十秒，以一法一萬零五百除之，為所求歲前天正
> 冬至積日之算也。其日辰命以紀法求之…算外即得天正冬至積日辰。

**So a year of this count is solstice to solstice**, which is the instant
卷二十 does not name: 「今年子月自當為明年」 and a 積年 that advances by one
歲實 at each 天正冬至 are one statement. `yearBoundary: dongzhi` has a work
and a rule, and is computed on them: `taiyiYearAt` answers with the year
after the civil year of the last time the Sun reached 270°. What it has not
got is a board: none in the work is dated between a solstice and the 立春
after it, which is the only place the two boundaries part, so the rule is
held as stated and by no case. The 氣盈差 is printed 四百四十六分 on p. 20 and 四百十六分 on p. 21,
thirty parts of 10 500 apart.

**Held to a calendar the work did not see, the count wants no 減一 on 卷二's
own figures.** For 正德五年庚午 the series of p. 19 gives 10 155 426. Taken
as printed, less one, the solstice before it falls on 癸丑; the solstice of
December 1509 was a 己未, five days before the 甲子 of 十一月初六 the note
names, and the 授時's own 氣應 puts it there. Without the subtraction the
count gives 己未. So the figure 卷二 dates is already the years elapsed to
the 歲前冬至, and 減一 belongs to a 積年 that counts its year in — which is
how 卷三十一 states its own, one more than this series. The same two
conventions as in the section above, here with a day to tell them apart. The
fraction of the day does not agree with the 授時's, 0.04 against 0.59, so the
count is not held to the day in every year; it was held in this one.

**The dated anchor is not where that count puts it, and the difference is
the 盈差.** The 甲子 of 己巳十一月初六 is five days past that solstice, and
its 積日 leaves 180 after 360: the first day of a **fourth** 紀. The note
says the sixth, and 上元第一紀 sixty days on. Every reading of 減一 tried
gives a fourth. The note is reached by adding 120 or by taking off 240, which
are one thing modulo 360 — and those are the two figures the work names for
the day, the 門盈差 of p. 31 and the 盈差 of p. 29. With the 元 counted as
well, three to 1 080 days, it is the 240 taken off that lands on 下元之第六紀
from the count that has the solstice right; the leaf says 加.

A 局 is the count
after 360 and after 72: the count as stated puts 25 February 1510 on 局 25,
the note puts it on 局 1, and each is the work's. The eight boards of the
section above are entered by 局 and 干支 alone and do not choose; 《太乙遁局》
dates its days and chooses the note's (§ "《太乙淘金歌》 and 《太乙遁局》").

**The hour is counted from the epoch, and the 盈差 does not reach it.** P. 29
entire:

> 值冬至夏至所日減一，以十二乘之為辰前半子正之初積時也，加所求時為積〔日〕時，
> 而周紀餘法三百六十去之，不盡為周紀餘，以紀法六十約之而一，所得為紀數，不
> 滿為入紀以來時數…又置周紀餘以元法七十二約之為元數，不滿為入元以來時數，
> 起命第一局即得時計入局。

The product is named: the 積時 at the 子正 opening the day, 辰前半 being the
calendars' 晨前夜半. That is an hour count at a midnight, which a count
restarting at each solstice has no need to name, and p. 19 has all four
counts 「皆從于上古齊元甲子」. So 所日 is the 積日 of the solstice day, and of
the two readings the section above left, it is the second. The hours of a
紀 and a 元 then turn on the day's place in thirty: 120 days and 240 days
are each a whole number of 360 hours, so whichever anchor the day keeps, the
hour's 紀, 元 and 局 are one — a 甲子 hour on a 甲子 or a 甲午 day opens a 周
紀, and the 局 of any hour follows from the 干支 of its day and its own. The
eight boards of the section above are laid by it, the 統宗's three in the
紀 they print. One character of 積〔日〕時 is unsure and moves nothing.

`ji: shiji` is computed on this since 2026-12-28, with 陰局 after the 夏至: §
"時計, the board of an hour". This leaf names 子正 where a day opens, and 卷二十
gives the 子 hour of a night to the day after, 「今夜子時為明日」; the count of hours
is one either way.

**Asked of three more places for a dated 日計 board, and none has one.** Read
on the plate the same day: 卷三十六 to 明時計以占諸事術, series pp. 387–392;
卷四 明太乙歲月日時計用式不同例, p. 41; 卷十八 明太乙七術 whole,
pp. 169–175. 卷四's section says who lays which — 「國動靜主客相持天變災異用
時…卿大夫用月計，眾庶用日計」 — and counts nothing. 卷十八 is the seven 術 of
the 金鏡's 卷六 under the same seven names, and its boards are the four of
that juan: 上元第一紀甲子元第七局庚午日 with 太乙 in 三宮, 第十三局丙子日 in
六宮, 第二十三局乙酉日 in 九宮, 第二十八局辛卯日 in 二宮. The third numeral
is the print's, read at 600 dpi: 乙酉 is the twenty-second, which is what the
金鏡 has, and 太乙 stands in 九宮 on 局 22 and in 一宮 on 局 23. 卷三十六's boards are entered by 局 as well. So the negative
stands on these leaves: the 統宗 dates a 日計 once, in the note 卷二 and 卷三
both carry, and lays no board from it.

Last checked 2026-10-11.

### 《太乙數統宗大全》卷三十一: the second 立成, and what it says of the fourteen

Read on the plate on 2026-10-15, at 600 dpi a half-block at a time, with
every cell that disagreed cropped at full size: 七十二局立成歷陽局計數, series
pp. 298–302, and 七十二局太乙立成歷陰局計數, pp. 303–307, each closing on
「…計數之終」. A 局 runs on down the column as ten entries in the order the
heading gives — 太乙, 天目, 主算, 主大將, 主參將; 計神, 始擊, 客算, 客大將,
客參將 — with 太乙's palace in the capital numerals 壹 to 玖, and small
double-line notes between the entries. **So this table prints both generals
of every row**, where the 金鏡's prints them for its first row alone.

**Every value printed is the engine's, or is contradicted by another row of
the same table.** The table was read against the engine cell by cell, and
each disagreement was held to a row printing the same eye, the same seat or
the same 大將 with 太乙 in the same palace:

| | printed | computed | the row that settles it |
|---|---|---|---|
| 陽局 12 天目 | 太陰 | 太陽 | 陰局 39, 太陽 三十七 on the same 太乙 in 震 |
| 陽局 23, 24 主參將 | 九 | 八 | 陽局 22, 六 八 in the column before |
| 陽局 31 主大將 · 主參將 | 九 三 | 三 九 | the two in the reverse order |
| 陽局 27 客算 | 三十八 | 二十八 | 陰局 70, 高叢 二十八 on the same 太乙 in 乾 |
| 陽局 47 主參將 | 一 | 二 | 陽局 11, 高叢 四 四 二 |
| 陽局 47 始擊 | 陰德 | 陽德 | 陽局 11, the same 計神 辰 and 天目 高叢; and 八 is 陽德's count |
| 陽局 51 始擊 | 大威 | 大武 | 陽局 15, the same 計神 子 and 天目 大威; and 十三 is 大武's count |
| 陽局 53 客算 | 三十五 | 二十五 | 陽局 6, 大義 二十五 on the same 太乙 in 離 |
| 陽局 55 主大將, 陽局 63 客參將 | 大 | 六 | a 六 without its dot, both times |
| 陽局 57 主參將 | 二 | 三 | 陽局 3, 14, 30: 大將 一, 參將 三 |
| 陽局 64 客算 | 十 [重陽] 一 三 | 十一 一 三 | one 一 where the count and its 大將 want two |
| 陰局 8 客參將 | 三 | 一 | 陰局 9 beside it, 大武 七 七 一 |
| 陰局 12 客算 | 三十三 [和] | 二十三 | no row shares it; the 金鏡 prints 二十三, and 和 is 二十三's label |
| 陰局 13 客算 | 二十七 [重陽] | 三十七 | 陽局 12 and 陰局 39, 太陽 三十七 on 震; 重陽 is 三十七's label |
| 陰局 22 主算 | 十四 [重陰] | 二十四 | 陰局 23 beside it, 太炅 二十四 [重陰] |
| 陰局 41 客參將 | 一 | 四 | 陰局 18, 地主 八 八 四 |
| 陰局 46 天目 · 始擊 | 陽德 · 大武 | 武德 · 陰德 | the counts 七 and 一 are 武德's and 陰德's, and the note names 陰德 掩 |
| 陰局 64, 65 客算 | 二十三 [重陽], 三十三 [和] | 三十三, 二十三 | the two counts exchanged, each note the other's |
| 陰局 68 客參將 | 三 | 二 | 陰局 69 beside it, 二十四 四 二 |

Besides these the print drops a cell here and there: a 大將 or a 參將 in
eleven rows, the 主算 and 大將 of 陽局 7, and 局 71 and 72 of the 陽局 run together —
their hosts are the same, 大武 二十九 九 七 on 巽, and the table prints one host
and 局 72's guest. 陰局 64's 主參將 is under a damaged patch, and so is the
first numeral of 陽局 54's 主算, three traces read 三 with doubt.

**Of the 金鏡's fourteen errata, the 統宗 prints ten as the engine computes
them.** The other four are the cells where its own count fails:

| | 金鏡 | 統宗 | computed |
|---|---|---|---|
| 陽局 39 主算 | 25 | 35 | 35 |
| 陽局 50 主算 | 6 | 16 | 16 |
| 陰局 11 客算 | 36 | 36 | 26 |
| 陰局 15 客算 | 29 | 25 | 25 |
| 陰局 25 主算 | 21 | 21 | 31 |
| 陰局 26 主算 | 31 | 30 | 30 |
| 陰局 27 主算 | 39 | 19 | 29 |
| 陰局 37 始擊 | 大威 | 大武 | 大武 |
| 陰局 43 始擊 · 客算 | 大武 38 | 太神 1 | 太神 1 |
| 陰局 44 始擊 · 客算 | 太蔟 31 | 大武 38 | 大武 38 |
| 陰局 46 客算 | 2 | 1 | 1 |
| 陰局 70 主算 | 22 | 52 | 32 |

**陰局 46 is settled from a second work.** It was the one erratum the 金鏡's
tables could not settle against themselves: a 正宮 eye standing in 太乙's own
palace at 一宮, which 「至太乙宫止」 counts as the opening term alone, and
which only 陽局 43, at 八宮, shows elsewhere. The 統宗 prints 一 [單陽] 一 三
there. Its two names in that row are wrong, as the table above says; the
count is not, and the note beside the 始擊 is 陰德 掩, the 始擊 in 太乙's
palace, which is the case itself.

**The other three of the four are wrong in the 統宗 as well, so a third of
the tables' trouble is older than either copy.** 陰局 11's 三十六 and 陰局
25's 二十一 are the 金鏡's numerals in the 統宗's cells, and its own rows
contradict both: 陽局 62 prints 陽德 二十六 on the same 太乙 in 兌, and 陰局
50 prints 大威 三十一 on the same 太乙 in 巽. 陰局 27 and 70 are wrong in both
works and differently — 39 and 19 for 29, 22 and 52 for 32 — and the 統宗's
陰局 51 prints 大武 二十九 and its 陽局 26 陽德 三十二 on the same palaces.
Two errors shared and two tens digits each copy got wrong its own way say the
two tables descend from one, at least in those rows; that is a statement
about the tables and not about the procedure, which both tables contradict
there and the engine follows. **The same work's drawn boards print all four
as the engine computes them** — 陰局 11 廿六, 25 卅一, 27 廿九, 70 卅二, read on
the plate — so the boards were not copied from either table: § "卷三十二 to
卷三十五" below.

**The two generals of 288 counts are ×3 mod 10, bar the seven numerals the
first table lists.** The rule `TaiyiSide.assistant` cites from 盧央 is now on
the 統宗's own page over the whole domain, and each exception is a single
character another row prints right.

**A count ending in five is followed by 杜 where its generals stand, and no
參將 is printed.** Forty-two counts of the two tables end in five; the print
writes 杜 after all but three of them. So the 統宗 has a word for the standing
in a table of its own, not only in a modern study; what it has not got, in
anything read, is the sentence saying what 杜 is. The engine seats the 參將
beside the 大將 at the centre, and the table neither seats it nor says it
stops existing. Since 2026-10-15 the engine marks the standing as 杜, with
no fortune: § "主算 and 客算" says why.

**Every count carries a label, and the label reads the count by its digits.**
The notes were transcribed on 2026-10-15 from the same renders, at full size,
every note of both tables: beside the counts 和, 重陽, 重陰, 單陽, 單陰, 孤陽,
孤陰, 不和, with 無天, 無地 and 三才 after some; beside the eyes and generals
掩, 迫, 關, 囚, 格, 對, 擊, 挾, 并, 外宮, 內宮, 絕陽, 絕陰, 絕氣, 易氣, and who
meets whom. Two hundred and twenty-one counts carry a label. Grouped by the
count the engine computes for the row, which is the count the label belongs
to wherever the two part:

| the count | labels |
|---|---|
| two odd digits — 11, 13, 17, 19, 31, 33, 37, 39 | 重陽 39, 重陰 1 |
| one odd and one even — 12, 14, 16, 18, 23, 27, 29, 32, 34, 38 | 和 74, 單陽 1, 不和 1 |
| two even digits — 22, 24, 26, 28 | 重陽 13, 重陰 9, 和 2, 單陰 1 |
| one digit, or whole tens | 單陽 or 孤陽 on the odd, 單陰 or 孤陰 on most of the even |
| ending in five | none, 杜 standing there; 和 at two of the three where 杜 is not printed |

**So the table's test is the count read by its digits, and it is neither of
the other two.** Put against 太乙's palace it agrees on 67 of the 221 and
against the seat of the eye, which is the test `accord` computes, on 61; the
digits agree on 170, and every disagreement but a handful is in the third row.
Three places where the numeral is the print's error carry the computed
count's label and not the printed one — 陰局 12, 13 and the exchanged pair at
陰局 64 and 65 — so the labels were set from the counts and not read off the
cells. What the table does not do is grade: 和 has no 上, 次 or 下, and 13,
19, 31 and 37, which 王希明's lists as the 金鏡 quotes them call 雜陽, are 重陽
here like 33 and 39.

**Two digits both even are split, and nothing found splits them.** 二十四 is
重陽 in all three 陽局 rows and 重陰 in all four 陰局 rows; 二十二 and 二十八 lean
the same way; 二十六 does not, and the same 二十四 on the same 太乙 with the
same eye is 重陽 at 陽局 49 and 重陰 at 陰局 22. The 陽 of 陽局 33's 二十四 was
checked on the plate. The 金鏡 as 盧央 quotes it puts 二十二 and 二十六 under
重陰; the table says 重陽 nearly as often.

**What this answers of § "陰陽和不和", and what it does not.** It says what the
《統宗》's own table applies to every count: the reading by digits, ungraded.
It does not say which count is read against 太乙's palace, because the table
reads none against it, and it does not settle 王希明's lists, because it
does not grade. A label in a table is the work's practice and not its
sentence, and a rule induced from 221 of them would be this register's; the
labels are a witness to the third test and the transcription is a finding
aid, `texts/taiyi/tongzong-juan31-notes/`.

**The notes give 迫 and 擊 a side and a distance, and the table is held to the
engine by them.** 內 is behind 太乙 and 外 ahead; 宮 is the next palace, two
seats off, and 一 the next seat, which the 金鏡 calls 辰. Of the 131 read without
doubt that say both of a body beside 太乙, 121 are the engine's. The other ten
were read again on the plate on 2026-12-24 and are printed as transcribed.
**None of them stands against the engine**: nine are contradicted by the table's
own rows on the same seat with 太乙 in the same palace, and the tenth is
accounted for in its own row.

| | printed | computed | what settles it |
|---|---|---|---|
| 陽局 12 客參將 三, 太乙 in 震 | 內一迫 | 內宮 | 陽局 10 and 陰局 37, 三 內宮迫 |
| 陽局 16 and 陰局 9 始擊 太蔟, 太乙 in 坤 | 內宮擊, 內宮迫 | 外宮 | nine rows, 六 外宮迫, 陽局 18 the first |
| 陽局 28 主大將 四, 太乙 in 離 | 內宮迫 | neither | seven rows, 絕氣 alone, 陰局 19 among them |
| 陰局 2 主大將 四, 太乙 in 巽 | 外宮迫 | 內宮 | the same row's 天目 高叢, 內宮迫, and 陽局 47 |
| 陰局 25 天目 大威, 太乙 in 巽 | 內宮迫 | 外宮 | 陰局 50, 大威 外宮迫 |
| 陰局 37 天目 呂申, 太乙 in 震 | 內宮迫 | 內一 | 陽局 12, 呂申 內一擊 |
| 陰局 52 主大將 三, 太乙 in 坎 | 內一迫 | 外宮 | 陽局 44, 陰局 5 and 53, 三 外宮迫 |
| 陰局 53 天目 和德, 太乙 in 坎 | 外一迫 | 外宮 | 陽局 45 and 陰局 54, 和德 外宮迫 |
| 陰局 46 始擊, 太乙 in 乾 | 內一擊, then 陰德掩太乙 | 掩 | the 始擊 is misprinted 大武: 內一擊 fits that seat, one behind the 天目 武德, and 陰德掩 the right one |

**And 擊 is written of the 始擊 beside the host's bodies too, which no sentence
read states.** Thirteen notes read without doubt say that the 始擊 strikes 主目,
主大將 or 主參將 — 陽局 24 陰主, 「外一擊主大將」 — and in twelve it stands one or
two seats from the body named; 陽局 27 names 主大將 where the 主參將 stands. The
note is not set every time it could be. 卷三 of the 金鏡 and 釋擊 of the 統宗's
卷七 speak of 太乙 alone, so this is a practice of the table, like its labels,
and the engine marks no such condition.

No rung moves. Rows 54 and 55 of `docs/sources.tsv` stand on rung 2 on the
evidence written there; this table adds a second work's 144 rows to what
they are checked against, and the shared errors are why it is not called an
independent one.

Last checked 2026-12-24.

### 《太乙數統宗大全》卷三十二 to 卷三十五: the drawn boards, and the 定算 they lay

Read on 2026-10-15, at 300 dpi with the margins and the disputed cells
cropped at 600: 陽局圖盤 上 and 下, series pp. 311–347, and 陰局圖盤 上 and
下, pp. 348–384, one board to a block, with the title leaf of each juan and
the note that closes it, signed 集福堂. Four readers transcribed a page range
each — title, the five 干支 of the 局, the three counts in the margin and the
seat of the label 定目 — and the cells that disagree with the engine were
looked at again on the plate. The transcription is a finding aid,
`texts/taiyi/tongzong-juan32-35-boards/`.

**All 144 boards are there, one to a 局, and two were cut under one title.**
The board in 陽局 23's place is titled 三十三 and carries the 申 years and
the counts of 局 33; the board in 局 33's place is titled 三十三 too and
carries the 戌 years and the counts of 局 23. The 干支 say which is which,
and each is held to the 局 its years name. 陰局 2 and 3 stand in the
reverse order on their page.

**Each board is laid apart from the 立成 of 卷三十一, and holds the engine
where both tables fail.** Of the four cells the 金鏡's 立成 and the
《統宗》's get wrong alike or each its own way, the boards print all four as
computed: 陰局 11 客算 廿六, 25 主算 卅一, 27 主算 廿九, 70 主算 卅二; and 陰局
46 客算 一, which only the 《統宗》's table had. Read on the plate, every one.
Over the whole set the margins agree with the engine on 122 of 144 主算 and
115 of 144 客算, and the rest are the boards' own slips — a tens digit
dropped or added, 陽局 50's 三十六 for 十六, a board that repeats its
neighbour's counts at 陰局 68 — none of them shared with either table.

**The 定算 and its 定目 are the rule of 卷四, on every board.** 卷四
求四計定計目計大計參所在術, p. 37, states it under 「淘金訣法」 and works it for
1634: count from the 合神 to 文昌, inclusive, on the ring of sixteen —
「順所在文昌得十一」 — and that many seats on from the 太歲 is the 定計目,
「以加太歲神位順數至巳為定計目」; the 定算 is then the count from that seat to
太乙's palace, the same count as 主算 and 客算 — 「又算至太乙前得三十二算」.
The 太歲 and 合神 of a 局 are its 干支's, the five the board lists, so the
rule is a function of the 局. Run over all 144, it seats the 定目 where the
board draws it on 134, and gives the board's 定算 on 118. Of the 26 定算
it does not give, the board's own 定目 is where the rule puts it on 24, so
the slip is in the count and not in the seat: 十五 for 二十五, 八 for 三十八,
卅九 for 廿九. The ten 定目 that part sit one seat off at a corner on six
boards — 辰 for 巽, 戌 for 乾, 申 for 坤 — and on the other four, two of them
boards with every count wrong.

**So the 定算 has a procedure, one worked case and 144 boards in one work,
and it is computed since 2026-10-15**, by the user's word: `ding` on every
太乙 board, the eye and the count, on rung 4 — one text checking itself over
the whole domain. It is a third count the 金鏡 does not have, so it is no
value of a parameter: a board of the 金鏡's line lays it as well, as the
quantity the 統宗 adds. `test/taiyi.test.ts` carries the 144 boards and the
cells where each parts from the rule, and holds the list both ways.

**Its generals are seated as the host's and the guest's are, and the leaf
reads its own case otherwise.** The 計大將 and 計參 the leaf lays —
「計大將在三宮」 from 三十二, 「以二數三因之則計參在六宮」 — take the tens for
the 大將 and the units for the 參將. The boards were read again the same day
for all six generals, and do not follow the leaf: 定大 and 定參 stand where
the units of the 定算 and ×3 mod 10 put them on 133 of 144 boards, against
54 for the tens, and ten of the other eleven follow the units of the 定算
the board itself prints. So `ding.general` and `ding.assistant` are the
units' and the leaf's 三宮 is recorded as its reading of its one case. The
same pass holds the other four to the engine: 主大 on 138 boards, 主參 137,
客大 136, 客參 133. The rows of the placements
and the generals in `docs/sources.tsv` are on rung 2 on the evidence they
cite, and the 定算 has a row of its own.

Last checked 2026-10-15.

### kintaiyi, run against the engine

Run 2026-12-24, on commit `cc3cdfc` of github.com/kentang2017/kintaiyi, at its
年計 (`ji_style` 0) and the 金鏡's base (`taiyi_acumyear` 1). It is a program
and not a witness. **And it is less independent than it looks**: its 天目, 始擊,
主算 and 客算 are typed in as rows of seventy-two and not computed, so there it
is one more copy of a 立成. What it computes is the 積年, the 局, 太乙's palace,
計神, 合神, 定目, the bases and the long circuits.

**The count of years is the same count.** Its 1 936 557 plus the year is this
engine's 積年 in each of 7 200 years. It takes the lunar year where this engine
turns the year at 立春, so the two part between the one date and the other;
laid on 1 July of 1660 to 2099 the 積年, the 局 and the 太歲 are one.

**The six columns of the 立成 agree in 856 cells of 864**, the fourteen the
金鏡 misprints included. In the other eight its cell stands alone: the 金鏡
prints the engine's value, and the 《統宗》卷三十一 is not among those that part
from it.

| | kintaiyi | computed, and printed |
|---|---|---|
| 陽局 31, 陰局 31 始擊 | 酉 | 戌 |
| 陽局 67, 陰局 67 始擊 | 乾 | 戌 |
| 陽局 44 主算 | 23 | 33 |
| 陰局 39 主算 | 27 | 37 |
| 陰局 10 客算 | 24 | 34 |
| 陰局 61 客算 | 22 | 12 |

Its own 客算 in the four 始擊 rows is the count from 戌.

**A count of whole tens seats its 大將 otherwise.** There kintaiyi writes 一 for
the host whatever the tens, and for the guest 五, or 一 beside a 主算 of 25. So
三十 and 四十 part from this engine, and so does the guest's 十 where it is 五. 盧央's board for 124 settles it: 「客算得
40，客大將居四宮」.

**The long circuits agree once a remainder is counted inclusively**, which is
how the texts count. Its code divides without that, so 五福, the 八門直使 and
the 紀 turn a year early, and 君基, past its first fief, stands one behind for
twenty-nine years of thirty. With the remainder inclusive, its constants give this engine's 君基,
五福 and 直使 in all 7 200 years; 臣基 and 民基 agree as they stand. Two of the
constants belong to one base each, because 1 936 557 and 10 153 917 agree on 360
and on 240 and not on 225 or on 288: its 五福 盈差 of 250 lands here from the
金鏡's base, and its 大遊 盈差 of 34 from the 統宗's, where it gives this engine's
大遊 in every year. From the other base each stands elsewhere all the time.

**迫 and 擊 are where the two really part, and the texts are on this side.**
kintaiyi takes the palace beside 太乙's to be the next in the order 太乙 walks,
乾 離 艮 震, and not the next on the compass; and it gives each palace two seats
of the sixteen, so that an eye on a seat between two palaces is 掩 or 囚 where
this engine has it 擊 or 迫. On the 陽局 the two lists differ in 67 局 of 72.
With those two readings changed in its code and nothing else, they differ in
four, each traced to a cell or a 大將 above. The dated cases decide the first:
210 BCE and 213 (§ "《太乙數統宗大全》 mapped by its juan", 釋迫 and 釋提挾)
name the palaces beside 太乙 on the compass. **The notes of the 統宗's 卷三十一
decide both**: of the 131 read without doubt that give a body beside 太乙 its side
and its distance, the engine meets 121 and kintaiyi 19, and the ten left over
are the print's: § "《太乙數統宗大全》卷三十一: the second 立成".

**No rung moves.** The rows on rung 2 stand on the texts, and a program that
types their tables in adds no witness; what runs agrees where it computes.
The comparison is `texts/taiyi/kintaiyi/`, local like the shelf.

Last checked 2026-12-24.

### 《太乙淘金歌》 and 《太乙遁局》: the 歌's own 上元, and a day count that is dated

Both arrived on 2026-12-24 and were read on the plate the same day, the leaves
named here and no others.

**The 歌 lays this engine's board.** A manuscript on ruled leaves lettered
敦本堂 (`taiyi-taojinge-dunbentang.pdf`; the six files of a second listing are
the same manuscript). Its first leaf ascribes it to 丘濬 working over 王希明.
Sheet 3, closing on sheet 4:

> 每一上元三百六十年，自燧人上元至泰定一十三元，共七十八甲子，今截自泰定元年至明
> 正統九年又二甲子，通前八十甲子，共四千八百年矣。

So an 上元 opens at 泰定元年甲子, 1324, and every 360 years. The years after it
are counted from 太乙 in 一宮, three to a palace, 五 not entered. 1324 leaves 1
after 360 on the 金鏡's count, which is the same 局 1; and 正統九年, 1444, is the
甲子 120 years on. **In this copy the epoch of the 歌 is congruent with
`epoch: jinjing`**, and the 九宮 盧央 charges it with is not reached from this
leaf. Either his copy counts otherwise or he set the sexagenary 元 wrong; his
copy is not named. **So `taojin` is no value since 2026-12-24**: the 歌 is a
further holder of `jinjing`, and `epoch` has the one.

**《太乙遁局》 dates a day.** A Ming manuscript, 862 sheets, stamped 國立中央圖書館,
opening on a reckoning to 嘉靖三十九年. Sheet 2:

> 三十九年十月終得四十一萬五千二百五十九日，周法除餘五十九，該壬戌。十一月初一是癸
> 亥。接筭至四十年五月初五日甲子，用陽一局；至三十日己丑，用陽二十六局；閏五月初一
> 日庚寅，接用陰二十七局。每一日用一局順去，至冬至後復接用陽局，周而復始。

**Every date in it is this engine's calendar's**: 壬戌 closing the tenth month
of 1560, 癸亥 opening the eleventh, 甲子 on the fifth of the fifth month of
1561, 己丑 on the thirtieth, and 庚寅 on the first of an intercalary fifth.
己丑 is also the day of that summer solstice, so the 遁 turns on the day after it
and the count of 局 does not break.

**And it is the 《統宗》's dated anchor.** From 正德庚午正月初七日甲子, which the
note of the 《統宗》 calls 上元第一紀, to this 甲子 is 18 720 days: fifty-two
times 360. Two works put 局 1 on one phase, and it is the phase of the note and
not of the count 卷二 states, which puts the first of them on 局 25. The
work's own long count agrees: its 七萬零七百八十八萬六千八百九十九日 leaves 179
after 360 and 59 after 60, and 壬戌 of the tenth month's end is the 179th day of
that phase. The remainder the leaf prints there is 三百五十六, which that
division does not give, and the day it names beside it, 己未, is the 356th of
the same phase: 23 May 1561, five days before the 甲子. Why the two are run
together is open; both sit on the one phase.

**`ji: riji` is computed on this since 2026-12-24** (`taiyiDayBoard`): 局 1 on
25 February 1510 and one 局 a day without a break, the 陰 table from the day after
the summer solstice and the 陽 from the day after the winter one, 「至冬至後復接
用陽局」. The solstice is dated on 120°E, where the calendar is reckoned, so a
date is the whole input and has one board everywhere.

**Six of the work's own pages were held to it and agree in every field**: 陽 局 1,
2 and 26, 陰 局 26, 27 and 72, sheets 4, the next 局's, 85, 303, 307 and 440, on
太乙, 計神, 文昌, the 主算 with its generals, 始擊 and the 客算 with its. A 局
takes three sheets, 陽 from sheet 4 and 陰 to sheet 440. The other 138 were read on
2026-12-29: § "The 144 pages of the 遁局, and the years of the 歌".

**What the board of a day leaves out is what those pages do not draw**: the gate
on duty, the 三基, 五福 and 大遊. The gate's round of 240 does not divide the 360
of the day's cycle, and the two works' long counts disagree, so its seat would
be a choice nobody states. The 合神, 定目 and 定算 are the 《統宗》's, whose 卷四
gives them for the four 計 alike.

**The 《統宗》 parts from itself on the half of the year.** 卷三, p. 30: 「歲月日時
四計皆同，惟時計夏至後用陰局」, the day staying on the 陽 table the whole year;
卷三十六, p. 386, turns the day after the 夏至 as well, which is the 遁局's and is
what is computed. The first is
`dayTable: yang`, and two other works lay dated days by it: § "《太乙金鏡式經》 in a
second copy: its constants whole, and three days dated by two works".

**The hours of the 遁局 are the 《統宗》's.** Sheet 3, 時記起例, read on 2026-12-24:

> 時計者二遁各有法。太乙陽遁，冬至後起一宮順行；陰遁，夏至後起九宮逆行。皆二至後求甲
> 子日夜半子時為起例。時計：甲子甲午日子時起甲子元，庚子庚午日子時起丙子元，丙子丙午日
> 子時起戊子元，壬子壬午日子時起庚子元，戊子戊午日子時起壬子元是也。

It looks for a 甲子 day after the solstice, where the 《統宗》 counts from the
epoch, and the two are one count: 360 hours are thirty days, so every 甲子 and
every 甲午 day opens a round and the ten days listed are the ten the epoch gives.
The hour the 金鏡 works in 卷一, 庚申日 寅時, stands by it in the sixth 紀, the 壬子
元 and 局 27, as printed there. **Three works count the hour alike**, and none of
the three dates one.

One thing is left between them. 「皆二至後求甲子日」 can be read as putting the turn
of the table off to the first 甲子 day after the solstice, where the 《統宗》 has
「夏至後用陰局」 and no wait; the leaf works no hour in the interval, and nothing is
computed on that reading (§ "時計, the board of an hour"). The day opens
at the 子 hour in both, 「夜半子時」 here and 「今夜子時為明日」 in the 《統宗》卷二十.

Last checked 2026-12-24.

### The 144 pages of the 遁局, and the years of the 歌

**All 144 pages of 《太乙遁局》 are held to the board.** Each 局 opens on a list of
太乙, 計神, 文昌, the 主算 with its two generals, 始擊 and the 客算 with its two, and
then says them again in prose. The lists were transcribed on 2026-12-29 before
the engine was asked, but for the six 局 read on 2026-12-24:
`packages/core/test/dunju-144.txt`. **Of 1440 cells 1429 agree.** The other eleven,
in nine 局, were read again enlarged:

| 局 | cell | the list | computed | the prose of the same page |
|---|---|---|---|---|
| 陽 7 | 文昌 | 武德 | 地主 | 「文昌子在內地」 |
| 陽 7 | 始擊 | 大炅 | 太神 | 「始擊在巳」 |
| 陽 20 | 始擊 | 大炅 | 太陽 | 「始擊在辰」 |
| 陽 20 | 客算 | 三十六 | 26 | 「客算二十六」 |
| 陽 53 | 始擊 | 陽德 | 大義 | 「始擊在亥」 |
| 陽 58 | 文昌 | 陰主 | 陰德 | 「文昌一宮」 |
| 陽 67 | 始擊 | 陽主, no such god | 陰主 | 「始擊在戌」 |
| 陽 68 | 主參將 | 三, read with doubt | 1 | 「主參將一宮」 |
| 陰 39 | 主算 | 二十七 | 37 | 「主算二十七長和」 |
| 陰 40 | 主算 | 三十二 | 33 | 「主算三十三重陽」 |
| 陰 54 | 客算 | 單一 | 8 | 「客算八單陰」 |

Ten are slips of the list that its own page corrects. The eleventh is written
twice, and 陽 12 of the same manuscript, 太陽 with 太乙 in 四宮, has 三十七, as the
金鏡 and the 《統宗》 have in both places.

**None of the fourteen errata of the 金鏡's 立成 is in it**, where the 立成 of the
《統宗》 shares some. In each of the fourteen cells the manuscript has the value the
procedure gives, 陰 46's 客算 一 among them, which had no parallel row. So it is a
table that does not descend from the printed one, and it bears the errata out. It
teaches the same rule, so it is a further witness to a text's figures and no
independent implementation: no rung moves. The five 干支 each page gives its 局 in
the round of 360 were not collated.

**《太乙淘金歌》 dates twenty-five years**, sheets 9 to 34, and the engine lays
twenty-two of them as the leaf draws them, in the 局 where it gives one and in
every field it prints: 597, 625, 453 and 114 BCE, and 4, 83, 187, 196, 245, 287,
385, 396, 404, 547, 549, 613, 617, 619, 635, 734, 964 and 980 CE. For 114 BCE it
writes the unit of the count, 五 for 25, and calls it 杜塞. The 干支 is a slip
against the reign year in two: 385 is written 己酉 for 乙酉, and 625 BCE 甲申 for
丙申, the one its 局 69 of a 丙子元 would have. 619, 己卯, is written 武德元年.

Three do not come out of one count:

- **夫差's 丁未**, 494 BCE: 太乙 八宮 with 陽德, which is 局 44, the 丁未 of the
  甲子元. The year stands in another 元, on 局 56.
- **元光三年**, 局 44 with 太乙 三宮 and 太蔟 for 天目, which are not one board. 三宮
  with 太蔟 is 局 56, and that is 134 BCE, 元光元年, another 丁未.
- **秦昭王四十九年乙未**, 局 56 of the fourth 元. The board and the 乙未 agree with
  each other; the year named is 258 BCE, 癸卯, and the 乙未 of that reign, 266 BCE,
  is on 局 68.

The first two put a 丁未 by its number in the 甲子元, and no other phase lays the
twenty-two. **So the epoch of this copy is held by its cases as by its leaf.** The
歌 lists as well the years 太乙 faces the 太歲 across the board: fifteen 酉 years
with 四宮, fifteen 午 with 八宮, and thirty 戌 and 亥 with 九宮, which is how many
the engine finds in 360. For 未 and 申 with 三宮 it says fifteen and the engine
finds thirty; the leaf's list for the 甲子元 leaves out 乙未, the case it has just
worked for 635.

**It works three hours**, by their 干支 and with no date, and each is met: a 丁卯
day's 癸卯 hour under 陰遁, 局 40 (sheet 24); a 戊子 day's 子 hour under 陽遁, 局 1 of
the 壬子元 (sheet 29); a 庚子 day's 寅 hour under 陰遁, 局 3 of the 丙子元 (sheets
29–30). For the second it writes 客算 十 where the board of 局 1 has 十三, as its own
sheet 5 works it. It opens the round on 甲子 and 甲午 days, sheet 28: 「但逢甲子甲午日便
為上元」. **So the 歌 holds `ji: shiji` and `ji: nianji`.** The first of the three
hours also gives 主算 三十三 for 陰 40, where the list of the 遁局 slips.

Last checked 2026-12-29.

### 時計, the board of an hour

`ji: shiji`, computed since 2026-12-28 (`taiyiHourBoard`) on the user's word, on
the count the section above closes: 局 1 at the 子 hour of a 甲子 or a 甲午 day and
one 局 a double hour, 360 to the round, five 元 of seventy-two and six 紀 of
sixty in it.

**The boundary of the day moves the pillar and not the 局.** The hour from 23:00
is the first of the next day's twelve under `dayBoundary: zishi` and the
thirteenth of its own under `midnight`, which is one place in the count. So the
board prints the day the chart's option names and the 局 has no school in it.

**The table turns with the day after a solstice**, at that day's 子 hour, as the
board of a day turns. The 《統宗》 has 「夏至後用陰局」 and the 遁局 dates the turn of
its days so. The solstice is dated on the chart's own civil day, because the
hour is. That 「皆二至後求甲子日」 puts the turn off to the first 甲子 is a
possible reading of one sentence with no worked hour behind it, and it is no
value.

**The hour the 金鏡 works is met**: 庚申日 寅時 under 陰遁, the sixth 紀, the 壬子 元,
局 27. The ten days the 遁局 lists open the 元 it gives them, and three hours the
《太乙淘金歌》 works are met (§ "The 144 pages of the 遁局, and the years of the 歌").

**Held to kintaiyi**, at its hours (`ji_style` 3), over every clock hour of
sixty days of 1950 and of the whole of 1999 and 2026. Its 局 is this one in each
under its 《統宗》 base and under the one that reads the 干支 of the day and the
hour. Under its 金鏡 base and its 淘金歌 base it stands 48 and 36 away throughout,
and with the first it does not reach the 27 the 金鏡 prints. Its pillars are
these. The half of the year parts on the day of a solstice alone, where the
program turns at the instant. A program is no witness and moves no rung.

**What the board carries is what the day's carries**: no gate on duty, 三基, 五福
or 大遊. The 合神 is read off the branch of the hour, as the 《統宗》卷四 gives it for
the four 計 alike. No work read here dates a board of an hour, so none is laid
from a date and a print together: `docs/open-recorded.md` says where that was
asked.

Last checked 2026-12-29.

### 《太乙金鏡式經》 in a second copy: its constants whole, and three days dated by two works

Read on the plate on 2026-12-24. The Ming manuscript
(`taiyi-jinjing-shijing-mingchao.pdf`, stamped 國立中央圖書館, after 1504 by the
last 甲子 it lists) is a second copy of the text the 四庫 prints. It settles
numerals and moves no rung.

**It writes sound every numeral the 四庫 damages in 卷一**, sheets 7 to 13:

| | 四庫 | Ming manuscript |
|---|---|---|
| the last 上元甲子 | 唐開元十五年甲子 | 開元**十二**年甲子, which is 724 and a 甲子 |
| 月計, 章月 | 八千七百二十六 | 八千**一**百二十六 |
| 日計, 月法 | 二千四百四十七 | **一**千四百四十七 |
| 日計, 小餘 | 三十六 | **二**十六 |
| 時計, 全數 | 二十六萬〔闕〕千八百四十三 | 一十六萬八千八百四十二 |
| 時計, 氣法 | 三萬三千… | 三萬**二**千一百九十三 |
| 時計, 辰法 | 三千六百八十二 | **二**千六百八十二 |

**The set closes on itself, so no astronomy chooses it.** 657 × 49 is 32 193,
the 氣法 out of the 章歲 and the 日法; a twelfth of that is 2682¾ and half of
that 1341⅜, the 辰法 and the 半辰法 with the small parts printed beside them;
and 5 × 32 193 + 7877 is 168 842, the 全數. The pair the 四庫 leaves undecided
is 2682 and 1341.

**卷一 dates a day, in both copies.** 梁天監三年甲申六月八日甲申, sheets 11 and 12
of the manuscript and p. 862 of 四庫 vol. 810: 積日 七億七百五十萬一千六十一, which
leaves 261 after 360, the twenty-first of the fifth 紀; 「太乙在八宮，和德為天目，
外宮迫」. The day is 6 July 504, and **the engine's anchor, a 甲子 of 1510, puts it
at 261 too**, 局 45. The manuscript's constants reach the printed 積日 to within a
day; the 四庫's miss it by millions.

**《太乙淘金歌》 dates two more**, sheets 26 and 27, and each stands where the
anchor puts it:

| Day | The work's 局 and board | 局 here |
|---|---|---|
| 庚戌, the winter solstice of 景泰元年, 13 December 1450 | 壬子元 五十九局: 太乙 四宮, 文昌 陰德, 主算 12, 始擊 武德, 客算 19 | 59 |
| 甲寅, opening the eleventh month before 天禧四年, 30 November 1019 | 庚子元 十五局: 太乙 六宮, 文昌 大威, 主算 9, 始擊 大武, 客算 7 | 15 |

Its count for the second starts from a 甲子 opening the eleventh month of 423,
which the anchor makes a 局 1. Four works therefore date the day's count and
agree on its phase: these two, the 《統宗》 and 《太乙遁局》.

**All three days are laid on the 陽 table, and a day that turns at the solstice
puts all three on the 陰.** 504 is sixteen days after the summer solstice; 1019
is a fortnight before the winter one; 1450 is the winter solstice itself, and
the turn is on the day after. 局 45 陰 would be 太乙 二宮 with 大武, and not 八宮 with 和德.
The rule is beside the cases. The 金鏡's 日計 states no 陰 step where its 時計 states
both halves; the 歌, sheet 13, says 「惟時計陰遁太乙行宮相反」 and gives the 陰遁 under the 時計
alone; the 《統宗》卷三 p. 30 says 「惟時計夏至後用陰局」. Against them stand 《太乙遁局》, which dates
the turn, and the 《統宗》卷三十六. **So the day's half is two readings, each with a
rule and a dated case**, and a parameter since the same day on the user's word:
`dayTable: yang` keeps the 陽 table and lays all three days as their works draw
them; `solstice`, the default, turns it.

**An hour of 卷一 is met whole.** Sheet 24, 十月五日庚申時加寅, 陰遁 局 27:
`taiyiJu(27, 'yin')` agrees on 太乙, the two eyes, 計神 and both counts with
their generals. The year is not given, so it dates no hour.

**The 歌 dates a month, and counts it by the 節.** Sheet 25, the fifth month of
景泰元年 from the 甲子 year 1444: twelve months a year, two for the 天正 and the
地正, 79 less 72, 局 7, 太乙 三宮, 文昌 地主, 主算 8, 始擊 大神, 客算 25, which is 陽 局 7
here. It refuses to count intercalary months, 「皆取月節斷」. The 金鏡 states
both a 積月 by the 章月 and sixty months to five years by the 節氣. `ji: yueji`
stays on the user's word.

**The lists of 陰陽和不和 are one list**, sheets 38 and 39: 三九寅辰 純陽, 四八巳丑
雜陽, 二六未亥 純陰, 一七申戌 雜陰; 上和 14 18; 次和 23 29 32; 下和 12 16 27 34 38.
The 四庫's 三十三 among the 上和 and its 二八巳丑 are that copy's slips. The 歌
parts from it, sheet 16: 上和 14 18 23, 次和 29 32 36.

**Whether the 大遊 walks 順 or 逆 is not in this copy of the 歌**, read to its
last leaf, sheet 35. It has no 大遊 section, and it ends without a colophon.

**《太乙積年》 is a notebook under another title.** `taiyi-jinian.pdf`, National
Library of Korea, is lettered 安鼎福日記 on its cover, and only its opening
leaves are on this art. Their 積年 to 嘉靖三十一年壬子 is 10 155 469, the
《統宗》's series to the digit, and so `epoch: jinjing` again.

Last checked 2026-12-24.

### The dated years of the Ming manuscript, and the two sentences 卷三 and 卷六 add

Read on 2026-12-30, on the plate in both copies: the 四庫, vol. 810 pp. 877–878 and
901–902, and the Ming manuscript, sheets 43–51 and 81–87.

**掩 has a second body.** 卷三 推掩法, alike in the two copies: 「掩主大將，主人筭和
吉，不和凶」. 始擊 covers the host's 大將 as it covers 太乙, by standing in its palace.
The engine marks it since that day, `yan` with `shiji` as subject and
`hostGeneral` as `partner`, on six 局 of the 144. The 《統宗》's 立成 of 卷三十一,
whose notes were transcribed for another question, is the check:

| | 局 where the rule falls | the note beside the 始擊 |
|---|---|---|
| 陽 | 1, 10, 54 | 掩主大將 in all three; at 1 the second character is broken |
| 陰 | 14 | 易氣關主大將, the same standing under the name of 關 |
| 陰 | 10 | 外擊宮 |
| 陰 | 26 | none |

No other row of either table prints it. Three of six are therefore named as the
金鏡 names them, and the 陰 table is not a second witness to the word.

**It carries no fortune.** 卷三 makes it 吉 or 凶 by the host's count, 和 or not, and
three tests of 和 are handed down (§ "陰陽和不和: three tests, and the one that
travels") without the sentence saying which it means.

**The count read against 太乙's palace is named, and the test stays uncomputed.**
卷六 推陰陽以占厄會: 「太乙在陽宮筭得奇為重陽，厄在火；太乙在陰宮筭得偶為重陰，厄在
水。若主人得主厄，若客得客厄也」. So each party's count is read, and the negative this
register kept, that no count is named, was of 卷二 and of the 《統宗》卷六 and not of
the work. The manuscript works one year by it: 876, 局 57, 太乙 in 三宮, 主算 10,
「太乙在陽宮算得奇為重陽…厄在主」. **A count of ten is called odd there**, which holds
if ten is read as one, as the 大將 reads it (「若得十置一」) and as the neighbouring
推孤單 does, filing 一十 and 三十 under 孤陽. The case is a century and a half later than
王希明. Left out on the user's word: it gives the names 和, 重陽 and 重陰 to the counts
`accord` already names by the eye, and on the plain parity of the count the two
part at 72 of the 144 counts of each table.

**The manuscript dates years the 四庫 leaves out.** Under the rules of 卷三 and 卷六 it
works a year each, from 494 BCE to 940, with 局, 太乙, eyes, counts and generals as
the case needs them. The later ones cannot be 王希明's, who wrote about 730, so a
later hand added them; when, the manuscript does not say. Twenty-five were laid,
and **twenty agree with the engine in every value printed**: 311, 385, 618, 620,
630, 683, 751, 756, 757, 830, 858, 876, 877, 893, 900, 905, 912, 916, 918 and 940.
The five that part:

| Year as printed | What parts | What it is |
|---|---|---|
| 夫差二年丁未, 494 BCE | 庚子元 局 44, where the epoch gives 56 | the board of 局 44, but for 主算 32 with a 大將 in 三宮, which wants 33; 丁未 does not fall on 局 44 of a 庚子元. Twelve years off the count the other cases keep |
| 梁太清三年己巳, 549 | 局 17, where the year is 18 | the board of 局 17 whole, which is the year before |
| 武德九年丙戌, 626 | 文昌 陽德 and 主算 6 | 局 23 has 陰德 and 16, in this work's own 立成 too |
| 貞觀八年甲午, 634 | 主算 31 | 局 31 has 33, in this work's own 立成 too |
| 開元十年庚戌, 722 | the name of the year | 722 is 壬戌, and the board is 722's |

Of the twenty, 756, 757 and 876 are numbered a year low in their reign beside the right
干支, which is what the board follows.

**The conditions are named where the engine names them**: 掩 at 311, 擊 at 618, 關 at
830, 客大將格太乙 at 858, 對 at 940. 830 and 912 are cases of the 《統宗》卷七 as well,
so they are no new check. One line goes the other way: at 912, under 執提, 「此局主大將格對為
提格」 uses 格 of the host's 大將, which `geHost: zhuke` marks and the default does not.
It explains 提格 in a case by a later hand, and the trigger of 卷三 stays 客.

Last checked 2026-12-30. The years are in `texts/taiyi/jinjing-juan03-06/`.

### Whose each value of a 太乙 board is

Written 2026-10-07, under § "The standard, stated once". It attributes what
the sections above established and establishes nothing: no plate was opened
for it. `packages/core/src/parameters.ts` carries the same attributions as
data.

**Two works are on this board, and they are not two copies.** 《太乙金鏡式經》
and the 《統宗》 are different books. Where they agree — the epoch, congruent
modulo 360 and 24; 年計 as the register laid; the arrangement of the 三基 —
the value is attributed to both. Where they part, this section's earlier
entries follow the 金鏡 and say that naming a value for the other «would be
naming a parameter for a recension». That sentence is left as written and is
no longer how the case is filed: nobody follows a recension, and a board is
cast by the 統宗. Its readings reach this register through 盧央's
《中國古代星占學》 (2007), which counts as read and is named as the way in.

| Value | Held by | What the attribution rests on |
|---|---|---|
| `epoch: jinjing` | 《太乙金鏡式經》, the 《統宗》, 《太乙淘金歌》 | the anchor checked four ways in the first; the second's count differs by a multiple of both cycles and lays the same board; the third, read 2026-12-24 in one manuscript, opens an 上元 at 1324, which is the same 局 1. 盧央 names a 上元積年 of the 歌's that gives 九宮 for the 四宮 of 《南齊書》卷一, and it is not this copy's |
| `ji: nianji` | 《太乙金鏡式經》, the 《統宗》, 《太乙淘金歌》 | 歲計 in each; the third works dated years by it, twenty-two of them laid as it draws them, added 2026-12-29 |
| `dayouEye: jinjing` | 《太乙金鏡式經》 | 卷五 推大遊天目所在法: the 大遊's 積年 by the 天目元法 of seventy-two, then by eighteen, walked from 天道 |
| `dayouEye: tongzong` | the 《統宗》 | 卷十一 明大遊天目所主術, p. 110: the 積年 with a 盈差 of 216, by 188, then by eighteen, from the same seat; its printed count for 1520 holds the constants |
| `ji: riji` | the 《統宗》, 《太乙遁局》, 《太乙金鏡式經》, 《太乙淘金歌》 | 局 1 on a 甲子 of 1510 in the notes of 卷二 and 卷三, and on one of 1561, 52 × 360 days on, with one 局 a day; the 144 drawn pages held to the board; added 2026-12-24. The last two hold the phase by three dated days |
| `dayTable: solstice` | 《太乙遁局》, the 《統宗》 | the first dates the turn, 「閏五月初一日庚寅，接用陰二十七局」; the second states it in 卷三十六, p. 386 |
| `dayTable: yang` | 《太乙金鏡式經》, 《太乙淘金歌》, the 《統宗》 | the day of 504 and the two of 1019 and 1450, drawn 陽 in the other half of the year; 「惟時計陰遁」 in the second, 「惟時計夏至後用陰局」 in the third, 卷三 p. 30; added 2026-12-24 |
| `ji: shiji` | 《太乙金鏡式經》, the 《統宗》, 《太乙遁局》, 《太乙淘金歌》 | a 甲子 or a 甲午 day opening the round of 360 in all four: a worked hour in 卷一 of the first, the count from the epoch in 卷三 p. 29 of the second, the ten days listed on sheet 3 of the third; three hours worked on sheets 24, 29 and 30 of the fourth, added 2026-12-29 |
| `ji: yueji` | 《太乙金鏡式經》, the 《統宗》, with different constants | the 金鏡 prints the procedure entire, its constants damaged in the 四庫 and sound in the Ming manuscript; the 統宗's are another system's, read on 2026-10-08: months from the 十一月 before the year |

**`yearBoundary` is not attributed, in any of its three values.** The text
nowhere says where its counted year begins; 立春 is the default because the
pillars beside the board turn there, which is a convention and is said as one.
**Read since, 2026-10-11**: the 《統宗》 turns the year at 子, in 卷二十 明太乙
歲本論建子為正術 — 「今年子月自當為明年」 — and 卷二 counts a year from one
天正冬至 to the next. So `dongzhi` has a work behind it and a rule, and is
computed; `lichun` and `chunjie` have neither.

**Declared since 2026-10-07, two of the three computed.** `geHost: zhuke`
marks 格 on the host's generals and is held to 盧央's board for 124, which the
engine lays again: 太乙 in the first palace, the host's great general in the
ninth. `wenchangTaiyi` names the arrangement 囚, 關 or 掩; the board does not
move under it, and the mark carries the name the reading gives. `geChong:
chong` is declared and refused: one board shows a 格 by a 沖 of branches and
no sentence says which seats and which bodies the rule reaches. What follows
is the list as it stood when the three were owed.

**Owed a declaration**, each on the 《統宗》 as 盧央 reports it:

- **格 reaching the host's generals**, where the 金鏡 reads it of the guest's
  alone — 盧央's board for 124 marks 「主大將居九宮，又與太乙相格」;
- **格 made by a 沖 of branches**, where the 金鏡 tests the facing palace;
- **文昌 in 太乙's own palace**, which the 金鏡 calls 囚 and the other line 關
  on 樂產's authority, with 掩 two lines away. 盧央 reports both without
  choosing, so which the 統宗 holds is read on the plate before a value is
  computed.

The two rows of the conditions in `sources.tsv` read `recorded` until those
have a parameter to stand under.

**Which of 關 and 掩 the 《統宗》 holds, read 2026-10-07.** On 盧央's own
pages, 482 and 483 of the print, which is how that work reaches this register.
He quotes it twice and in two voices. First 「乐产说：“文昌与太乙同宫为关”
（《统宗》）」: 關 is 樂產's word, carried in the 統宗 as his. Then 「《统宗》又
讲：“文昌加太乙为掩，始击加太乙宫亦为掩。”…这与《金镜》有所不同」: 掩 is what
the 統宗 says for itself. So one configuration has three names and each has
somebody behind it — 囚 in the 金鏡, 關 for 樂產, 掩 for the 統宗 — and the
parameter owed has three values and not two. The quotations are as 盧央 prints
them, in simplified characters; the 統宗's own leaf was not opened, its 明文昌
變化所主術 standing in a 卷 this shelf has not read.

**The 統宗's own leaves, read 2026-10-11: 卷七, series pp. 64–69**, the list
closing 明太乙五音之數術 and 釋掩, 釋囚, 釋格 and 釋對 after it; 釋迫, 釋關,
釋擊 and 釋提挾 were seen on a contact sheet and not read that day — **read
since, 2026-10-13**, under "The rest of 卷七" below. 盧央's two
quotations are on the plate as he prints them, and the work has the third
name as well:

- 釋掩, p. 65: 「文昌加太乙為掩，始擊加太乙宮亦為掩」.
- 釋囚, p. 67: 「文昌主客四將與太乙同宮總名曰囚」, then 「樂產云文昌與太乙同
  宮為關」 and 「李淳風云主客四將與太乙同宮為囚」, and at the section's end
  「文昌與太乙同宮為關，關者隔防也，關囚皆不利為主」.
- The list, p. 64, under 諸將與太乙同宮諸列同用: 「始擊與太乙同宮為掩，文昌
  與太乙同宮為關，主客大小將與太乙同宮為囚」.

So 囚 is in the 統宗 too, as the name of the whole — 文昌 and the four
generals — with 關 the part that is 文昌's and 掩 said of both eyes. Three
names in one work, and where it sorts them, on p. 64, 文昌 with 太乙 is 關.
The parameter's three values stand, and the declaration follows the plate:
the 統宗 holds each of the three and the 金鏡 holds 囚. 關 was filed as
reported, 樂產's word in another's book, and is held since the list was read.

**格, on the same leaves.** 釋格, p. 68: 「經曰客目始擊與客二將在太乙對宮為格」
— the guest's eye and the guest's two generals, in the palace facing 太乙's.
The list on p. 64 has it without the guest: 「始擊大小將與太乙宮相對為格，文昌
與太乙宮相對為對」. And the case worked under 釋格, p. 69, is 589, the board
盧央 lays whole: 「太乙在卯四宮，始擊在天道未，客算得二十六，客大在六宮格，又歲
君〔所〕格」, one character unsure. The 客大將 in 六宮 faces 四宮, which is the
rule. The second 格 is the year's: 己酉, and 酉 faces 卯. `geChong: chong`
was declared on another board, 盧央's for 940, where it is 始擊 in 辰 against
a 太乙 in 乾; this one is a second body — the 太歲 — and a branch that is
the facing palace's own, so it may be the rule of 釋格 reaching a body the
engine does not test and not a 沖 at all. Two cases and no sentence: the
value stays refused, and the 太歲 as a body of 格 is recorded with no
parameter.

Three counts in these cases are dated, each with the year counted in: 589 at
10 154 506 and 局 58 of the 壬子元, 940 at 10 154 857 and 局 49, 太乙 in 一宮
at 乾 with 文昌 on 大炅 facing it, which is 對. Both are boards
`test/taiyi.test.ts` already holds from 盧央.

**The rest of 卷七, read 2026-10-13: series pp. 65–72**, at 600 dpi a block,
which is the whole of the juan after the list — 釋迫, 釋關, 釋擊, 釋提挾,
釋提執, 釋四郭固 and 釋四郭杜, the juan closing on p. 72. Each is a gloss, a
trigger and a dated case, and every case was laid again here.

- **釋迫, pp. 65–66.** 「在太乙前一宮為外宮〔迫〕…在太乙後辰為內辰迫」, and
  「宮迫灾緩而輕，辰迫災急而重」: ahead is 外 and behind is 內, by palace or by
  branch, graded as the 金鏡 grades them and as `kind` carries them. The
  column setting out the four is miscut, with two small characters let in at
  its foot. It adds one sentence the 金鏡 has not, 「古云天目在太乙前後宮為迫，
  在太乙前後為擊，迫灾輕而擊災重」.
- **釋關, pp. 66–67.** 「關者關防守備提防之義，〔謂〕主客四將同宮為關」, one
  character unsure, and again
  「四將同宮為關」, 「算齊為關」: here 關 is the generals meeting one another,
  which is the 金鏡's 關 and the one this engine computes. **So the 統宗
  carries 關 as two things** — the generals' in the section that explains the
  word, and 文昌 with 太乙 in the list on p. 64 and under 釋囚. The value
  `wenchangTaiyi: guan` stands on those two leaves and not on 釋關, which does
  not state it.
- **釋擊, p. 68.** 「經曰始擊在太乙前一宮為外辰擊，在前一宮為外宮，始擊在太乙
  後一辰為內辰擊，在一宮為外宮」: the upper eye beside 太乙, ahead or behind,
  by branch or by palace. The first 宮 wants 辰 and the last 外 wants 內, on
  the pattern of 釋迫; printed as quoted.
- **釋提挾, pp. 69–70.** 「經曰二目在太乙左右為挾，及四將在正宮間宮辰為提挾」:
  太乙 flanked, by the two eyes or by generals. Who loses turns on who is
  挾 — 「挾主主敗，挾客客敗」 — and on 算長 and 和.
- **釋提執, p. 70.** 「太乙與開生二門合曰提執，開生二門衝者提格」: 太乙 against
  two of the gates. **Its case breaks off**: 後梁太祖乾化二年 runs to the foot
  of leaf 二十四 at 「壬子元二十」 and leaf 二十五 opens on the next heading. Under 二十 stand two small characters, 此年, where
  the sentence on the board would begin; the leaf that carried it was not cut.
  The count beside it is printed ten over, 八百三十九 for 二十九, which gives
  局 21 of the 壬子元, and 壬辰 is 壬申.
- **釋四郭固, p. 71.** 「經曰文昌囚太乙宮，主二將相關囚」, or the counts and the
  guest's two generals doing the same: 囚 and 關 on one board, with no gate in
  the sentence.
- **釋四郭杜, pp. 71–72.** 「經曰客參與文昌相并，主參與客大相并，兼知掩迫關格
  之備，名曰四郭杜」.

**The cases, and what the print does to their figures.** Five of the six that
are whole lay as this engine lays the year, body for body:

| | year | what the leaf names | laid here |
|---|---|---|---|
| 釋迫 | 秦始皇三十七年辛卯, 210 BCE, 庚子元 52 局 | 文昌 on 天道 外辰迫, the 主大 in 九宮 內宮迫, the 主參 in 七宮 外宮迫 | the same three; the leaf prints 主算二十九 where the count is 39, as 盧央 has it, and 太乙 for the 主大 |
| 釋關 | 唐文宗太和四年庚戌, 830, 庚子元 11 局 | 「謂之關囚」: both 大將 in 太乙's 四宮 | 囚 and 關, every body as printed |
| 釋提挾 | 漢獻帝建安十八年癸巳, 213 | 主大 in 七宮 「又囚」, 客大 in 二宮 內迫, 客參 in 六宮 外迫 | the same; the leaf prints 四十三局 beside a 太乙 in 七宮, which is 局 42 |
| 釋四郭固 | 魏齊王嘉平六年, 254, 甲子元 11 局 | 文昌 in 卯 囚, 客大 in 四宮 「亦囚」 | the same, and the 關 of the generals the trigger asks for |
| 釋四郭杜 | 甲申, 丙子元 69 局, 「為謝玄所敗」 | 主參 in 八宮 囚, 始擊 on 和德 外宮擊, 客大 in 二宮 格, 客參 in 六宮 with the 主大 關 | the same, in 384 |

The last is printed 建安二十年甲申 and is 苻堅's 建元二十年: 384 is 甲申, is
局 69 of the 丙子元, and is the year after 淝水. Its count is printed
10 154 101, which is 184. **The counts in these cases are the least reliable
thing on the leaves** — 二千 for 三千 in 210 BCE, 一十三萬 for 一十五萬 twice,
八百三十九 for 912 — and the 紀, the 元 and the 局 beside them are what date a
case, each checking the others. A digit of these read alone is a digit unread.

**釋擊's case does not lay.** It is headed 秦始皇六年庚申, 庚子元 21 局 — which
241 BCE is, by this work's own count — and the board under the heading is 太乙
in 八宮, 文昌 on 午, 主算 16, 始擊 on 和德, 客算 32. That is 局 69, the board
釋四郭杜 lays for 384, body for body; 局 21 has 文昌 on 陰主 and 始擊 on 太神,
with no 擊 on it. 太乙 cannot tell the two apart: it goes round in twenty-four
局, and forty-eight is two rounds. A heading and a board forty-eight 局 apart: recorded as a
case that does not lay, and not as a reading of 擊.

**What this moves.** No rung. 掩, 擊, 迫 and 關 were on rung 2 by 盧央's boards
and three more dated boards, read on the 統宗's own leaves, are entered in
that row beside them; `test/taiyi.test.ts` holds the three. 囚 is named on
four of these boards where this engine names it, and 格 on one, for the
guest's 大將: the row those stand in is on rung 5 for a dispute about subjects
that these cases do not reach, and whether they lift it is not decided here.
四郭固 and 四郭杜 are stated by the 統宗 as 囚, 關 and 并 among bodies this
engine places, without the gates the 金鏡's account of them turns on; 提挾 and
提執 still ask who is 主, or want the gates. None of the four is computed.

**Recorded, with no parameter.** 陰陽和不和, which 卷二 gives in two accounts,
張良經's and 王希明's, inside one work. **Read since, 2026-10-11**: three
tests on different subjects, in the 《統宗》 and in 盧央 alike, and the eye's is
computed — § "陰陽和不和: three tests, and the one that travels".

**Not a witness.** The 祖傳教材 handout parts «as a different school» and
names no text and no line, which is what `sources.md` asks a witness to do
first. One sentence about it above says 大將 and 參將 «stay at rung 5»; it is
dated, and the row, which reads 2, is what holds.

### 陰陽和不和: three tests, and the one that travels

**What had been filed as two accounts that do not line up is three tests on
three subjects**, put to the texts on 2026-10-11. Read on the plate: the 《統宗》卷六 明太乙主客陰陽不和之
數術, series pp. 54–56, with the lists cropped at 600 dpi; 盧央 pp. 477–479,
which is where his 第二節 treats it — pp. 492–499 take it as given and send
back there, 「關於太乙式陰陽數已於本章第二節講述過了」. Both lay it out in one
order:

- **太乙's palace against the count.** 「太乙在陽宮算得奇…為純陽之數，在陰宮算
  得偶為純陰…皆不和之數也。三八四九為陽宮，二七六一為陰宮。若太乙在陽宮算得
  偶為和，在陰宮算得奇為和也」. The 統宗 opens this on 「張良曰」.
- **The seat of an eye against its count.** 「二目在乾離坎震兌坤艮巽正宮為陽，
  在亥丑寅辰巳未申戌間辰為陰。在陽宮算得奇為重陽之數，在陰宮算得偶為重陰之
  數，皆為不和之數也」.
- **The count read by its digits**, which is where the numbers that fitted
  neither come from. 盧央 quotes the 金鏡: 「三九寅辰為純陽，四八巳丑為雜陽，
  二六未亥為純陰，七一戌申為雜陰。三十三、三十九為重陽，二十二、二十六為重
  陰，二十四、二十八為雜陰，十三、十九、三十一、三十七為雜陽」, and 王希明:
  「若算得 14、18 為上和，23、29、32、36 為次和，12、16、21、27、34、38 為下
  和」. Each digit is a palace number carrying that palace's quality, and a
  count is what its two digits make together.

So the parity of a count is read twice, against two things, and a third
reading classes the count itself: the sentence above, that the accounts «do
not line up», described three layers as two rivals. What is still open is
smaller. The first test does not say which count is read against 太乙's
palace, the host's or each. The third is lists and not a rule that covers
every count: 盧央 says of 5, 15, 25 and 35 that nothing classes them, p. 479,
and the tens and the elevens stand in no list either. And the 統宗's print of
the lists is damaged where 盧央's quotation is whole — it has 三六未亥 for
二六未亥, 五十三 where 三十二 is wanted, and a 不和 over the last list whose
own gloss is 「九野人安」, where the 金鏡 as quoted has 下和. 盧央 himself
calls a 主算 of twelve 上和 on p. 494 against the list he prints.

**The 金鏡's 卷二 opened again the same day, on the plate: 推陰陽和不和,
leaves 9 and 10, 四庫 vol. 810 p. 875.** It reads as the transcription held
does, and it moves two things in the entry above.

*Whose each test is.* Both tests of parity are 張良經's, and 王希明's is the
third alone. 「張良經曰陰陽和不和者謂太乙及上下二目就筭數以相配。下目立正宮為
陽，立間神為陰，立陽筭得奇為重陽，立陰筭得偶為重陰，則不和。上目所臨陽宮筭
得重陽…臨陰宮筭得陰為重陰…若在陽筭得偶，陰筭得奇，為陰陽和，和則吉」; then
「太乙在陽宮筭得奇者為重陽之數，八三四九為陽宮；太乙陰宮筭得偶者為重陰之數，
二七六一為陰宮，皆不和」; and only then 「王希明曰三九寅辰為純陽…」. So the
entry's «張良經's and 王希明's» were never two accounts of one test.

*Which count.* For the eyes it is said: the 下目, which is 文昌, and the 上目,
which is 始擊, each by its own seat, and a count is taken from each. For 太乙's
palace no count is named, here or in the 《統宗》 or in 盧央. The passage closes
on the two together — 「若太乙天目立陰陽位而筭陽多者利為客，陰多者利為主」.

*The lists are not established to the numeral.* The 四庫 copy has 二八巳丑 for
the 雜陽 where 盧央 quotes 四八, 二十六未亥 for 二六, and then 「十四十八三十
三為上和，二十三二十九三十二為次和，十二十六二十七三十四三十八為下和」 —
with 三十三 a 重陽 two columns before it is an 上和. Three prints of the
three lists, the 金鏡's, the 統宗's and 盧央's quotation, and no two agree.
What all three carry: 14 and 18 in the first, 23 in the second, 12, 16, 27,
34 and 38 in the last.

**The Ming manuscript of the 金鏡, read 2026-12-24, gives the lists clean**, and
they are what the three prints share with 29 and 32 beside 23: § "《太乙金鏡
式經》 in a second copy: its constants whole, and three days dated by two works".

**The eye's test travels, since 2026-10-11, and the other two do not.**
`host.accord` and `guest.accord` carry 和, 重陽 or 重陰: the count against
the seat of the eye it was taken from, 正宮 as 陽 and 間神 as 陰. It is a
total function — every seat is one or the other and every count odd or even —
it stands in three places in one form, and its count is named. It travels as
an identifier and a name with no `valence`: 「和則吉」 is said of the pairing,
and what a count that is not 和 portends is not the engine's to say. No
worked board in either work names one of the three, so the sentence is what
`test/taiyi.test.ts` holds, over both tables, and no case of it.

**One text and not two, corrected 2026-12-25.** The register held this test and
the list of the 陽宮 and 陰宮 on rung 2, the 金鏡 and the 《統宗》 agreeing. Both
are quoting 張良經, the 《統宗》 in as many words, so the second is a collation
and moves no rung: the two rows stand on rung 5.

The 《統宗》's 立成 labels all its counts by the third test and none by the
first: § "《太乙數統宗大全》卷三十一: the second 立成".

The test against 太乙's palace is not computed. 卷六 names its count, each party's
own, which corrects what is said above (read 2026-12-30): § "The dated years of
the Ming manuscript, and the two sentences 卷三 and 卷六 add". 王希明's
lists are not computed: three prints, three lists. Last checked 2026-10-11.

### What is not here

**月計**, the 日計 being computed since 2026-12-24 on another work and the 時計
since 2026-12-28. Stated in 卷一 and computable from the same tables, on an
accumulated count of its own. `ji` is the parameter that
carries it. **What changes with them is the counter and almost nothing
else**, which 盧央 states outright — 「只要將歲積算改成月積算或日積算」 — with
the 時計 alone adding the 陰陽二局 that `taiyiJu` already computes and the 三元
of a day read off its 干支. The technical name for the four is **四計**, and
the first of them is **歲計** in both witnesses — which is the name the
parameter now carries, its identifier staying `nianji` so that a shared link
cannot break.

The volume named two sections above bears on both halves of that — a second
witness for the counts, and a second reading for the 闕 — and has been read for
the first only: its 卷二 gives counts, and they are 《統宗》's own rather than a
second look at these. The 闕 is still unread against it. Last checked
2026-09-03. **Read since**: the 統宗 has no such constant to set beside the
闕, counting its hours from the solstice, and it states all three registers
as procedures of its own — § "《太乙數統宗大全》卷二 and 卷三: the count of
years dated twice, and the other three 計 stated".

**四神, 天乙, 地乙 and 直符太乙.** 卷五 places all four, and they walk **twelve**
palaces rather than eight — the nine plus 絳宮, 明堂 and 玉堂, which 卷八 gives
分野 for. A different figure on a different ring; not computed, and not drawn.
They are four of the **十神**, the group 三基 and 五福 also belong to, and the
group has a 上元 of its own: 甲寅 rather than 甲子, the 二十八萬五千一十一 this
engine already counts the 三基 from, and 盧央 states the prohibition that count
carries — 「這個數據不能用來推求太乙行九宮和文昌行十六神」.

**The 《統宗》 states the four as procedures, dates three of them and tabulates
all four**: 卷十一, series pp. 105–108, read on the plate on 2026-10-11 with
the table's head and the numerals at 600 dpi. The four sections are one
sentence with one thing changed, the palace the walk opens on:

> 置上元甲子至所求積年，以…大周法三百六十除之，不盡以小周法三十六去之，不盡
> 為宮周餘，以行宮率三約之，所得為宮數，不滿為入宮以來年數，命起…算外即得…
> 所在及年數。

Three years to a palace and twelve palaces to the thirty-six: the nine in
order, 五 among them, with 絳宮, 明堂 and 玉堂 after the ninth. 四神 opens on
一宮, 天乙 on 六宮, 地乙 on 九宮, 值符 on 五宮. The count is the 上元甲子
one, the board's own, and each dated case comes out on it — the 金鏡's count
and the 統宗's alike, 331 after 360 for 934:

| | as printed | the count after 36, in threes |
|---|---|---|
| 天乙 | 唐高祖武德五年壬午歲天乙玉堂宮 (622) | 19: six palaces passed, the seventh from 六宮 is 玉堂 |
| 地乙 | 後唐…順元年甲午歲地乙在明堂 (934) | 7: two passed, the third from 九宮 is 明堂 |
| 四神 | 唐昭宗天佑四年丁卯歲四神入六宮 (907) | 16: five passed, the sixth from 一宮 is 六宮 |

值符 has no dated case. 推四神太乙立成歷, p. 108, then gives all four by the
太歲, three years to a row and three palaces to a cell — 上元, 中元 and 下元,
a hundred and eighty years being five rounds of thirty-six. Its first five
rows were held to the rule: 地乙 and 值符 agree in every cell read, 四神 and
天乙 from the third row on, and three cells of the first two rows do not —
四神's 一五九 where the rule gives 一九五, 天乙's 六三絳 for 六二絳 and its
second row. **The whole table was collated on 2026-12-24**
(`texts/taiyi/errands/sishen.py`): eighty groups of three, one of them under a
blot. 63 are the rule's, cell for cell. Of the sixteen that part, nine
print the rule's own three palaces with two changed about, five have one digit
cut for its neighbour, one has 七 for 五, and one is the group of the row before
cut again.
None states another rule. So the sentence above
about a 上元 of 甲寅 stands for the 三基 and not for these four in this work,
which counts them from 甲子. Not computed and not drawn; what building them
would stand on is now two works, three dates and a table.

**大遊 is dated in the same juan.** 明大遊太乙所主術, p. 109: 「置上元甲子至所
求積年之加宮差三十四，以大周法三千八百八十除之，不盡以大遊小周法三百八十八去
之，不盡為宮周餘，以行宮率三十六約之…起命七宮順行八宮不入中五」, and 「後唐
明宗長〔興〕元年庚寅歲大遊入…宮梁益分…蓋大遊在七宮」. 930 with thirty-four
added leaves 1 after 288: the first year in 七宮, which is what the 金鏡's
一萬三千三百三十一 gives for the year. The two 三 are the print's — the next
section has 「二百八十八年行一周」, and the case comes out on 2 880 and 288
and not on the figures printed. 大遊 stood on one text with no dated case;
this is a second work and a date, and the year is in `test/taiyi.test.ts`:
the row is on rung 2.

**大遊's 天目, p. 110, read to the digit on 2026-10-14.** 明大遊天目所主術:
「置上元甲子至所求積年加盈差二百一十六，以大遊天目大周法一百八十八法除之，不盡
以小周法十八去之，不盡為神周餘，就為入神，以未年積命起天道未，順行十六宮，遇乾坤
重留一算，算外即得大遊天目所在」, and 「三十六年經行二周」 — the eighteen are the
sixteen with 乾 and 坤 counted twice, as 天皇 counts four corners for its
twenty. Then two figures, 「初甲寅之歲積」: 四十二萬四千五百一十七 at 正德庚辰,
1520, and 四十二萬四千六百五十二 at 崇禎甲申, 1644, which is 135 more for 124
years.

**The first figure holds the numerals, and the second is the print's.** The
金鏡's count for 1520 with 216 added, less 424 517, is 8 052 times 188 exactly.
That is one coincidence in 188 if either numeral were misread, and it fails
under 一百八十, which is what a 小周 of eighteen would make one expect: the
大周 is the 188 printed. 124 years more gives 424 641, so the 1644 figure is
十一 over, 五十二 for 四十一. **甲寅 is not the origin of either figure**, read
again 2026-12-24: 424 517 leaves 17 on sixty, and 庚辰 is the seventeenth from
甲子, where a count opened on 甲寅 would leave 27. The clause stands in the 歌
and the figures run from the 上元甲子 the prose above names.

**And the engine draws either, the 金鏡's by default.** `dayouEye: jinjing`
is the 金鏡's count, read on the plate the same day, 卷五 推大遊天目所在法
(810-893): 「置上元以來積年，以天目元法七十二去之，不盡以天目周法十八去之，命起
天道，順行十六神，遇大武陰德重留一筭，外即天目所在也」, with 「天目周率二百一十六，
以十二乘十八」 and 「天目行率十八」 above it. The walk is the 《統宗》's and the
count is not. Seventy-two and 188 meet every 3384 years, and in that span the
two counts put the eye on one god in 376 years, one in nine. The 《統宗》's
盈差 is the 金鏡's 周率, 216, put to another use. Two works state their counts
whole and neither works a dated seat, so the eye is a divergence and has a
parameter under the board's name: `dayouEye`, computed since 2026-10-16, with
`tongzong` beside the default. What holds `tongzong` is its 1520 figure, by
its residue on 188, which `test/taiyi.test.ts` asserts with the seat it walks
to, 呂申. Nothing holds `jinjing` beyond its transcription.

And 五福, closing 卷十, p. 104: 「唐高祖武德七年甲申歲積一千零一十五萬四千五
百四十一年，五福入玄宮中宮」 — the year counted in, as 卷三十一 counts, and
the fifth palace in its first year, which the 金鏡's count gives for 624.

**十精太乙 in the 《統宗》: ten counters on the board's own count, a step a
year.** 明十精太乙所主之術 and 明十精太乙雲氣所主法, closing 卷三十六, series
pp. 394–398, read whole on the plate on 2026-10-11 at the file's 300 dpi; 盧央
p. 515 read beside them, and his pp. 513–519 located on an extract, which is
a finding aid. Each of the ten is 「置上元甲子至所求積年」 reduced by a 大周 and
a 小周 and walked from a named seat, and what every one is read for is
weather — 「日暈大風」, 「小陰雨」, 「日月有變」 — by which of the others it
stands with and whether the seat is 旺相.

The two that walk the sixteen are stated whole and agree in both works.
天皇: 「以天皇周法二百除之，不盡以小周法二十去之，不盡者為神周餘，命起武德
順行太乙十六宮間之神，逢陰德和德大炅大武乾坤艮巽之地重留一算」 — the
sixteen and the four corners twice, which is the twenty. 帝符: the same from
陰主, with 「坎離震兌四正之地重留一算」. 盧央 has both in those terms, 「周法
20，神率 1…命起武德（申），順行十六神，遇陰德、和德、大炅、大武重留一算」,
and works one year: 1650, 327 after 360, seven after twenty, 「得天皇太乙在地
主（子）坎宮」. Counted on this engine's ring from 武德 with 陰德 twice, the
seventh is 地主, and 327 is what the 金鏡's count leaves for 1650.

The other eight were read on the plate again on 2026-10-14, every numeral at
600 dpi, and 盧央 pp. 513–519 beside them on the page and not on the extract.
The 《統宗》 gives each a 大周 and, for four of them, a 小周 by number:

| | 大周 · 小周 | walked |
|---|---|---|
| 天時 | 一百二十 · 一十二 | 「命起呂申順行十二辰」, 呂 damaged at the block's foot |
| 太尊 | 四十 · 四 | 「命起地主、太簇、太威、高叢，八六二四四正之地」: 子, 酉, 午, 卯, against the order of the sixteen |
| 飛鳥 | 九十 · unprinted | 「命起一宮陰德順行九宮」 |
| 五行 | 五十 · unprinted | 「命起陰德、地主、和德、大炅、大武次第行之，此即一八三九七宮」 |
| 八風 | 九十 · 九 | 「命起大威一宮，次和德，順行九宮」: 二 then 三 |
| 五風 | 九十 · unprinted | 「命起一三五七九二四六八之宮」 |
| 三風 | 九十 · unprinted | 「命起三、七、二、六、一、五、九、四、八依次」, a step of four |
| 太乙數 | 二百六十 · 七十二 | 「起一數，算外…不入中五，陰遁以陽遁衝起之」 |

Each 大周 is a multiple of its 小周, so the seat comes out as if the 積年
were reduced by the 小周 alone — and by 360 first, as 盧央 does, since each
小周 divides that too. The exception is 太乙數's 二百六十, which no count of
局 can be reduced by and keep the 七十二 under it, and which is read as
三百六十 with a stroke lost, the 周紀 the 局 are cut by everywhere else.
Where the 小周 is unprinted the seats it walks give it: nine, five, nine,
nine.

**盧央 works all ten on one year, 1650, and all ten come out where the
《統宗》's procedure puts them.** His figure is the 積年 reduced by 360, 327,
which is what the 金鏡's count leaves; from it 太尊 three steps from 子
backwards to 午, 飛鳥 to 三宮, 五行 to 八宮, 八風 from 二宮 to 四宮, 五風 to
the centre, 三風 to 二宮, 太乙數 to 八宮 with the centre skipped — each the
seat the table above gives for 327. His 三風 lists eight palaces and drops
the 八, which his own 「宮周數 9」 beside it restores. **The tenth is 天時,
and the two works agree on its seat**: 盧央 has 「命起寅宮，順行十二宮」, three
steps to 辰, and the 《統宗》 「命起呂申」. This section said until 2026-12-24
that they part, reading the last character alone. What the foot of the column
keeps above the frame is the remains of 呂, and 呂申 is the one god of the
sixteen that ends in 申; it stands on 寅. So 盧央 follows the 《統宗》 here as
in the other nine. Nothing computes the 十精.

His table 5–3, 衰旺立成, gives the eight states for all eight 節 and not for
立春 alone, on the 洛書's numbers, each column the ring 八三四九二七六一
begun one seat further on. Two cells break the ring and are the print's: 冬至
囚 and 立冬 休 read 三 where the ring has 二, and 三 stands elsewhere in both
columns.

One sentence in it bears on a question above: 「惟時計冬至陰升當用陽局，夏至陰
長當用陰局，取陽局對沖之宮而求之」 — the 陰局 is the hour's alone, here as on
p. 30, against the one leaf of the same juan that has it of the day.

Not computed. The eight states a seat is read by turn with the season and
are a board's that takes an instant; and the reading is of two bodies
meeting, which is the kind of sentence this engine carries as a pattern or
not at all.

**十精太乙, and it is the one layer here that is not dynastic.** 天皇, 帝符,
天時, 太尊, 飛鳥, 五行, 八風, 五風, 三風 and 太乙數 — nine star-envoys and a
count — and what they are read for is the weather: 「十精太乙主要功能是占風晴雨
露」, a casebook of wind, clearing, rain and dew put into the form of a 式. The
first of them is the 天皇太乙 of 卷七 this file already cites for its 小周 of
twenty; the group is not computed and is not drawn, and it is named here
because § "The per-palace readings" below says what it qualifies. Reading it
would want the eight states 旺, 相, 胎, 沒, 死, 囚, 休, 廢 that turn with the
八節 — 盧央 tabulates all eight, on the 洛書's numbers, which he stops to
warn about in six characters: 「注意不是太乙九宮」.

**The 五行 of the actors, and the planet each stands for** (read on the plate
2026-10-25). 《太乙金鏡式經》卷二 推五將所主法, PDF 17–18 (810-871/872):
「五將者太乙監將幷上下二目主客大小將也　監將者東方歲星之精受木德之正氣…上目者
南方熒惑之精受火德之正氣在天為陽號始擊將屬客…下目者中宮鎮星之精受土德之正氣在
地為陰號文昌將屬主…客大將者北方辰星之精受水德之正氣…主大將者西方太白之精受金德
之正氣」. So 太乙, the 監將, is 木 and the 歲星; **始擊 火 and the 熒惑; 文昌 土
and the 鎮星**; 主大將 金 and the 太白; 客大將 水 and the 辰星. 《太乙數統宗大全》
卷五 明太乙五將分屬五星, series p. 44, opens on 「王希明曰」 and gives the same
five, three characters slipped and none of them a phase (堅 for 監, 令 before 正氣,
四月 for 四季), and adds the two 參將, each taking what its general generates —
主參將 水, 客參將 木 — and 計神 火 on the next page. The two agree cell by cell,
and the 統宗 is the 金鏡 paraphrased, so the table stands on one text that
checks itself: planet, direction, phase and season name one element in every
line. **文昌 火 and 始擊 土, the other way round, is neither plate's.** It
is 盧央's, 《中國古代星占學》 pp. 472–473, who cites the 《淘金》 for a 文昌 of
熒惑 and, calling 始擊 地目, gives it the 金鏡's sentence about the 下目; the
《淘金》 is not held, so whether it diverges or 盧央 slipped is open, and no
value is named for it. The roles' phases are in the engine for the lens
(`ROLE_PHASES`), 太乙 and the four generals in their palaces; 文昌 and 始擊
are on the board as the gods of the rim the counts start from, and keep their
seats' phases there. Renders in `texts/taiyi/wujiang-elements/`.

**陽九百六, 太乙入卦 and 九宮分野.** Three more chapters of the received layer:
the two great limits of 4560 and 4320 years, the board read into hexagrams, and
the geography of the palaces. Not computed, and the first is the dynastic
register at its most epochal.

**掩, 擊, 迫, 囚, 關, 格 and 對 are computed; 四郭固, 四郭杜, 執提 and 提挾 are
not.** The first seven are stated in 卷三 as relations between bodies this
engine places, and each is named and weighed there, so the valence travels as
`Pattern`'s does — and, since phase 21, so does the sentence that earns it.
The last four need the three gates and the five generals read together, and
卷三's account of them turns on which party is 主 and which 客, which is the
question this board does not ask.

### What 卷三 says each condition is, and what it says will happen

The chapter states each one **three times over**, and the three are not the
same kind of sentence. An 經曰 gives the trigger; a 之義 or 者…也 says what the
configuration *is*; then 若… and 嵗計遇之… say what will befall the realm. The
middle kind travels in the output, quoted, for the reason `Pattern.valence`
travels — it belongs to the configuration rather than to anybody's situation.
The third kind does not, and is the dynastic layer this engine declines.

| | carried — what it **is** | left out — what it **foretells** |
|---|---|---|
| 掩 | 掩襲刼殺之義 | 嵗計遇之，王綱失序，臣張君弱，宜修徳以禳之 · 若掩太乙在陽絶之地君凶，隂絶之地臣誅 · 掩主大將，主人筭和吉，不和凶 |
| 擊 | 所為撃者，臣凌君，卑凌尊，下凌上，僭也 | 嵗計遇之，將相相伐之義也 |
| 迫 | 宫迫災㣲緩，辰迫災急疾 | 嵗計遇迫，人君慎之 |
| 囚 | 囚者，簒戮之義也 | 若在陽氣絶氣之地大凶 · 若在絶陽絶隂之地自敗臣受誅 |
| 關 | 闗之為義，但將相怕忌之事，不及於君也 | — |
| 格 | 言政事上下格也 | 若在陽絶之地又與嵗計遇，格不利 · 主客筭不和者必敗 |
| 對 | **none — see below** | 若下目相對之時，皆為大臣懐二心，君逐良將，兇奸生，下臣欺上 |

Three judgements, recorded because they are judgements:

- **迫 has no 之義.** What it has is a paired characterisation of the two
  distances, which says what each *is* rather than what will happen, and which
  the engine already distinguishes in `kind`. Carried on that ground.
- **關's clause is 王希明's own voice**, not the 經's: 「王希明曰，闗之為義…」.
  The transcript does not say so, because a name in every row is provenance
  printed as content; this table is where it is said.
- **格 has a second clause**, 「若格太乙者，盜侮其君」, for the sub-case where
  太乙 itself is blocked. Left out: `TaiyiPatternSubject` admits no 太乙, so the
  engine cannot tell that sub-case apart and the sentence would attach to
  configurations that are not it.

**對 has no such sentence and carries none.** 卷三 gives it a trigger — 「下目
文昌將與太乙衝而相當者為對」 — and then a 若…皆為… list of events, with nothing
saying what 對 *is*. Six of the seven are glossed and the seventh is not, which
is the table telling the truth about its source rather than levelling itself.

### Whose bodies enter each condition

The triggers name their subjects, and the chapter is careful about it in a way
that is easy to read past. Two readings are recorded here because they decide
what the engine reports.

- **格 is the guest's alone.** 「客目大小將與太乙對宫為格」: the 客 qualifies
  the eye *and* the two generals after it. The chapter writes 主客 wherever it
  means both parties — 「若文昌將并主客大小四將」 at 囚, 「主客大小將同宫數齊
  皆為闗」 at 關, three lines above and three below — so a 格 marked on the
  host's 大將 or 參將 would be a condition reported for a configuration the
  source states for nobody. It was marked on all four until this reading was
  made; `test/taiyi.test.ts` now holds it to the guest's three. **A second
  tradition does state it for somebody**, and the reading stands anyway:
  盧央's board for 124 marks 「主大將居九宮，又與太乙相格」, which is 《統宗》's
  reading and not 卷三's, and the same board lets a 沖 of branches make a 格
  where this engine tests the facing palace alone. Following one witness where
  two disagree is what this register does; naming a value for the other would
  be naming a parameter for a recension, which it does not.
- **囚 is reported per body, and 俱 is read as the collective.** 「若文昌將并
  主客大小四將，俱與太乙同宫，總名曰囚」 can be read strictly — all five in
  太乙's palace at once — or as 總名曰囚 naming the class of these standings.
  The second is carried. The first would suppress the condition at nearly
  every year there has ever been, which is a large claim to found on one
  particle; and the engine already reports each body separately in 迫, where
  the same list of bodies is meant one at a time. Recorded as a judgement
  rather than left to the code, because it is one.

Several of the omitted clauses turn on 筭和 / 不和, which this engine did not
compute when this was written and computes in one of its three senses since
2026-10-11 — § "陰陽和不和: three tests, and the one that travels". Which
sense each clause means is not said, so the second reason stands: they are
conditional on a quantity that is not, as they mean it, in the output.

### The per-palace readings of 卷二 — declined

卷二 gives each of the eight palaces a province and an omen, in the same breath
as the numbering quoted above: 「一宫在乾主兾州并州…若文昌將闗囚，必有迫脇君父
之象矣」, 「二宫在離主荆州…若太乙臨之，君誅大臣將相矣」, 「三宫在艮主青州…若
始撃臨之，嬖寵進中宫，兵起」, 「八宫在坎主兖州…若太乙臨之，臣欺君也」.

Neither layer is computed. The 分野 is the geography of the Tang empire and
answers a question nobody here is asking; the omens are dynastic prediction,
which is the class declined throughout. **This is written down because the
readings exist and are specific** — 三宮在艮 with 始擊臨之 is an ordinary
configuration that boards of many years fall into, and the text says exactly
what it portends. A reader who finds this engine silent about it is owed the
reason, which is not that the doctrine is missing.

It is also the answer to a question worth stating plainly, and the answer has
one exception that arrived later: **what 太乙 hands down for a palace is a
province and a political omen, and nothing else.** The 之義 clauses of 卷三 are
the whole of what can be carried under the standard this project holds, which
is why the conditions have them and the palaces have nothing.

**The exception is the 十精, and it is not about a palace.** That group is read
for wind and rain rather than for reigns — see § "What is not here" — so the
sentence this file used to carry, that there is no non-dynastic interpretive
layer in this art to extract, was too wide. It holds for the eight palaces,
which is what it was written about. Whether 卷七 carries the whole group or
only the 天皇太乙 it states there has not been asked.

**陰陽和不和.** 卷二 gives two accounts of it, 張良經's and 王希明's, and they
do not line up: one reads the parity of the 算 against the polarity of the eye's
seat and the other against the polarity of 太乙's palace, and the worked
numbers in between fit neither cleanly. The structural facts both accounts are
built from *are* in the output — 太乙's palace carries `yang` per 卷二's
「八三四九為陽，二七六一為隂」, and the parity of a count is readable from the
count — and the judgement built on them is left out. Where sources disagree,
the entry is left out and the absence is written down.

**And that absence is now an unasked question rather than a closed one.**
中國古代星占學 has a chapter on exactly this, 太乙式數占 pp. 492–499, of which
only the closing summary of eight principles has been read here — the first two
of which, 「以得算之多少定勝負」 and 「以得算之奇偶定陰陽、孤單」, are the two
accounts' subject. What that chapter settles, if anything, has not been put to
the two. Last checked 2026-09-03.

**Put to them on 2026-10-11, and one of the three tests found there is
computed**: § "陰陽和不和: three tests, and the one that travels". The
judgement built on 太乙's palace and the classing of a count by its digits
are still left out, for the reasons that section gives.

**Who is 主 and who is 客.** The first interpretive act the system asks for,
and the reader's, for the reason the 用神 is. And the whole received dynastic
layer with it: 卷四 through 卷十 are mostly military and epochal divination —
which state falls, which year an army breaks, 陽九之災 and 百六之厄 — the class
this engine already declines, arriving in a register where it is more dangerous
rather than less, because an epochal reading is falsifiable by nobody and
travels as commentary on real events.

Both of those stayed exactly where they were when the board gained a prompt in
phase 21, and the distinction is worth stating because the two refusals are not
the same shape. The dynastic layer is **refused outright** and the prompt
refuses it a second time in its own words. The assignment of 主 and 客 is
**withheld by the engine and commissioned in the prompt**, which is what already
happens to the 用神: nothing computed chooses it, the reading cannot proceed
without it, and whoever reads says which they took and why. It is made from what
is being looked at and never from the counts — a larger 算 is not a winner — and
this engine still names two numbers and stops.

«What is being looked at» is a **matter**, and it reaches the prompt as one: a
field of view with two sides in it, supplied by the reader, never computed and
never sent to any server. Where none is given the prompt says the assignment was
not made rather than having a model invent a pair of parties, which would be the
whole reading resting on nothing. A matter is not a question, and the difference
is what lets this board be handed over at all: a question about a year puts the
reader inside a figure they are not in. See `prompt.taiyi.hostguest`,
`prompt.taiyi.matter` and `docs/history/21-consultation-taiyi.md`.

---

## 五行 of the eight characters — a count, not a weighing

`bazi/distribution.ts` counts the five elements over the eight characters of
a birth: each stem by its element, each branch by its own — the 本氣, the
element the branch *is* in every table this engine already carries. Zeroes are
printed, because the absence of an element is half of what the count exists to
show.

The basis needs no second source: the element of each stem and branch is
tier-1 material, shared with the chart's seasonal states and the 納音, and the
count is arithmetic over it. What **stops at the count** is deliberate: no
weights for the concealed stems, no seasonal multiplier, no 得令/得地/得勢,
no declaration that the day master is strong or weak. Those are the opening
steps of the 扶抑 method and its rivals, the schools state them differently,
and any one of them shipped here would be a school chosen silently. The prompt
says the count is done and that everything past it is a method's step to be
named — see `prompt.bazi.distribution` and `prompt.bazi.noScore`.

---

## 紫微斗數 — a board with no sky, and the two cells the page lost

The tiers invert here in the opposite direction from 七政四餘. There, every
position was tier 1 and all the difficulty was in the frame. Here **nothing is
tier 1 and nothing can be**: not one quantity on this board is astronomical.
紫微 is not a star; no name on the board has a position; the whole construction
is arithmetic on a lunar date, an hour branch and a year pillar. The only
tier-1 input is the lunar calendar underneath it, which phase 1 settled. What
this section has to establish is therefore only ever two things: that the rules
were read off the page correctly, and that the page is the page it claims.

### The witness, and the one that is not on the shelf

**《紫微斗數全書》, 題 陳希夷 撰, Wikisource, in three juan.** 卷一 (`oldid`
7913704), 卷二 (`oldid` 1963110), 卷三 (`oldid` 2268626), each retrieved as
wikitext on 2026-08-20 with a row in `docs/provenance.tsv`. 卷二 is the whole
of the placement layer and the only juan that matters for a computation; 卷一
and 卷三 are interpretive and are not drawn on. **There is no 卷四 to fetch**:
this recension is complete at three, and the 批命 material of the longer
recensions is not in it.

**《紫微斗數全書》(前三卷), 周宣屹 整編, 紫微斗數圈, 簡體整理本.** A second
edition, and the one that turned two of this section's findings around. Its
editor states his method in a preface: an old edition scanned page by page,
converted from traditional to simplified, punctuated, and — the part that
makes it usable as a witness — **where he judges the old text to carry a
copyist's slip he corrects it and prints the original character beside his
correction**. There are 166 such notes, of the form 「'庚'（古文為'甲'）」.
Its base edition is **not named**, which is its one serious weakness and the
reason nothing here rests on it alone; but that base cannot be the Wikisource
lineage, because it carries a 卷四 the Wikisource recension does not have and
because the two disagree in places where neither notes an emendation. Its 卷四
is not reproduced — «由於本卷均為實際案例» — which costs nothing, that juan
being worked 批命 and exactly the material this project declines.

**《紫微斗數捷覽》 (明刊孤本, 1581), 心一堂 facsimile with its 點校本.** The
first copy retrieved was **39 watermarked pages drawn at random from it**, sold
as a teaser for the rest; a random ninth of a book, with no text layer and the
plates rotated, settles nothing, and it was discarded. The complete 456-page
copy arrived 2026-09-09 and was read 2026-09-10. **It is a witness of this
board**, and the sentences written from the teaser filed it on the other side.
Its own section is below.

Three OCR files were on the shelf before this and are **not independent
witnesses**. Two are Chrome print-offs of the same Wikisource 卷一 and 卷三;
the third is a LibreOffice PDF carrying 卷一 through 卷三 whose descent the
owner searched for in August 2026 and could not establish — most likely out of
an old personal backup, and recorded as **untraceable** rather than merely
undeclared, which is a stronger statement and a worse one. None is a scan. The copies in hand may therefore share one lineage, and
this section never rests on their agreement.

**A shelf of school manuals, read and mostly not leant on.** 《中國絕學》 (方外人,
臺北金林文化, 1986), eleven volumes, in `texts/juexue`. Volume five is the
《全集》 described below and is filed with the 紫微斗數 texts instead. Three of
the other ten carry 紫微斗數 material — 同步斷訣, 河洛歸元, 細說星情 and
四化斷訣 in the first; 闡微, 析論 and 特例命譜 in the sixth; 四化飛伏斷訣 and
the 占驗·南·北 schools in the seventh — and all of it is twentieth-century
school teaching: 飛星 and 四化 method, worked verdicts, per-palace doctrine.
**A fourth was expected and is not there.** The set's own 目錄 gives the tenth
volume three works, one of them 逍遙子紫微郎秘訣; the file is 《邵子易數講義》,
郭懿雲 講演, in eleven chapters, and carries no 紫微斗數 at all bar two passing
mentions of the name. Read on the plate 2026-08-30, on its own typeset 目錄 and
on contact sheets across all 145 of its leaves.

**No shipped quantity rests on a school manual, and one refused value now
does not either.** They are kept because a divergence may one day need a
school's name attached to it, and a school manual is where a school's name
lives — which is what happened at 壬, where `sihua: zuofu` computes a reading
two of them hold. What none of them is is a witness to the doctrine: the class
is declined on the ground 《果老星宗》 is declined on, and a modern school
agreeing with a transmitted line is worth what a school is worth and no rung
more. Each has a row in `docs/provenance.tsv` saying what it holds. The rest
of the set — 鐵版神數, 奇門易數, 邵子神數, 皇極天書, 玄空金口訣 — is arts this
project does not compute.

**The first volume has now been read, and it is the one that argues at 庚.**
Its 目錄 runs to printed page 890, of which the first 103 are movable type and
the rest handwriting on squared paper: the break falls exactly where the second
of its four works reaches its 擂台第二階段, so a searchable eighth stands in front
of a plate errand. What it states of the 四化 it
states in worked examples rather than in a table — it prints no ten-stem table
at all, the doctrine being the 四化 of a palace's stem flying into the other
palaces (§ "The 四化 a palace's stem sends out") — and nine
cells over seven stems can be read out of it: 丁祿太陰, 戊忌天機, 己科天梁,
庚祿太陽, 庚科太陰, 庚忌天同, 辛忌文昌, 壬忌武曲, 癸科太陰. **Every one of them
is this book's**, and the two that matter are typeset: 「命宮庚使天同化忌入官祿
沖夫妻（死亡點）」 at its p. 103, and the 目錄's own heading for p. 821,
「庚陽武陰同，癸破巨陰貪，兩個化科，如何區別?」 — a section that exists because
庚 and 癸 both put 科 on 太陰 and the manual wants them told apart. **What it
does not say is anything about 壬's 科**, which is the cell a school could
still move. Read on the plate 2026-08-30.

**And it settles nothing about three refused values, which is a result.** Its
目錄 is typeset, complete and in section order across all four works, and it
carries no 安星 section, no 起大限訣 and no 閏月 rule: this is a 斷訣 manual,
which presumes the board and teaches judgement from it. So `huoling: hour`,
`daxian: ming` and `leapMonth` gain nothing here — not for want of the volume
being read, but because a book of this kind never states them.

**One manual kept for what it names.** Aloysius Han, *Zi Wei Dou Shu 紫微斗数*,
fifth revision (2014), self-published in English, 341 pages, of declared
中州派 lineage. **It states no plotting rule at all** — not for 解神, not for
魁鉞, not for 火鈴 — and what fills it is per-star and per-palace verdict
doctrine, the class declined here. Two things in it earn the shelf space.

Its **四化 table is printed whole**, and it agrees with 《全書》 at 戊
(貪狼·太陰·右弼·天機) and at 庚 (太陽·武曲·太陰·天同, under the verse
「庚日武阴同为首」 — which is the reading kept here against the second
edition's 同陰, now with a modern school agreeing). It parts from this book at
**壬 alone**, giving 科 to 左輔 where 《全書》 gives it to 天府:
「壬梁紫**輔**武宿是」 against 「壬梁紫**府**武宿是」.

And it **names the lineage that diverges**. 中州派 splits into 陸斌兆's line
and 王亭之's, the first resting on 『世傳欽天監秘笈』 and the second on
『紫微星訣』, neither published; the school as a whole it calls 「比較接近傳統
『全書』和『全集』等古籍的學派」 — which is a third party placing those two
titles side by side as the classical pair, exactly as the section above found
them; and it is **王亭之's branch**, it says, whose 四化 depart from the
received table at 戊, 庚 and 壬. That is the first name this section has been
able to put to a divergence it refuses an option for, and the refusal is
restated below in those terms.

**The adjudicator, and everything it answered.** The Ming 南陽堂 woodblock —
《新鐫希夷陳先生紫微斗數全書》, 題 宋 陳摶 撰, 明 潘希尹 補輯, in seven juan —
was fetched from shuge.org, which took it from the 日本内閣文庫 copy.
**528 pages, image-only, and the block is clean enough to read by eye.** It is
a *different recension* under the same title, and the only witness on this
shelf that is neither a transcription nor descended from one.

«Nothing in this section depends on it» was true three times over and is not
true now. It described a book nobody owned, then work nobody had done, then
work begun; the work is finished, and one of the entries below — the two grid
cells — is now what a shipped quantity stands on rather than what confirms it.
It was the standing adjudicator for every question this section left open, and
the list was short enough to write down — **struck through as each was
answered, and every one of them now is.**

- ~~The defective 火玲 line of 安身主, which both editions in hand print
  identically and neither can settle.~~ Asked. The block cannot settle it
  either, and it fixes the graph on the way.
- ~~The 庚 line of the 四化, where the two editions read 陰同 against 同陰 and
  the split is carried as a variant rather than resolved.~~ Answered, with a
  third reading.
Three of them stood on two witnesses of one lineage, which is not the same as
two lineages, and the block is a third recension for each:

- ~~火星 and 鈴星 off the hour.~~ The block is silent about the hour too, and
  settles the 丑/午 variant while it is there.
- ~~解神 off the year.~~ Confirmed, character for character.
- ~~壬 giving 科 to 天府.~~ Confirmed.
- ~~The two repaired grid cells, forced by arithmetic and confirmed by a
  transcription.~~ The block prints both whole, and prints the other
  hundred and forty-eight to match.
- ~~The starting age of the 大限, which is nowhere a sentence in either edition
  and is induced from the opening words of the bureau verses.~~ Asked at the
  section where the rule would live, and 安大限訣 is two lines long and carries
  no age. The induction stands, and the block makes the series it is drawn
  from complete for the first time.

A seven-juan recension also carries the 批命 material the three-juan one lacks,
which is the part this project declines and would not read.

**The adjudicator has been opened, and this is what it said.**
《新鐫希夷陳先生紫微斗數全書》, the Ming 南陽堂 woodblock in seven juan, carries
its 四化 at 卷之三 leaf 151, headed 「○安祿權科忌四星變化訣　論生年干挨次而化」
and set three verse lines to a column, 甲乙丙 · 丁戊己 · 庚辛壬 · 癸. The tenth
line runs onto the next leaf with the gloss that fixes the reading order —
「如甲生人廉貞化祿，破軍化權…餘倣此」.

**Nine of its ten lines are the table this engine ships, character for
character**: 甲廉破武陽, 乙機梁紫月, 丙同機昌廉, 丁月同機巨, 戊貪月弼機,
己武貪梁曲, 辛巨陽曲昌, 壬梁紫府武, 癸破巨陰貪. Which is a fourth witness for
eight of the lines and the first that is neither a transcription nor descended
from one.

**壬 is confirmed, and that closes a question.** 「壬梁紫府武宿是」: 科 to 天府,
where the 中州派 manual and 北派 both move it to 左輔. A Ming block against two
modern schools is what the shipped reading now stands on. **And against a Ming print
of another work, since 2026-12-29**: the 捷覽 has 「壬梁紫左武」 (§ "The 114 charts of
卷之六, and what the 捷覽 states for the same seats").

**火星 and 鈴星 close the same way, and settle a variant on the side.** The
block's 安火鈴二星訣 stands at the head of the same leaf — 「寅午戌人丑卯方，
申子辰人寅戌場，亥卯未人酉戌房，巳酉丑人卯戌位」 — and that is the whole
section: a heading, four half-lines of seats, and the next section's circle.
**丑, not 午**, which closes the variant the second edition opened and makes the
午 that edition's own. And no clause counts on by the hour, in a third recension
of a different lineage. That silence is what the shipped default rests on, and
it is a silence rather than a statement: both readings share the seats and part
only on whether one counts on from them, so a verse that gives seats and stops
is consistent with either. Three recensions silent is a stronger silence than
two, and no more than that. Read on the plate 2026-08-28.

**庚 is answered and the answer is a third reading.** The block prints
「**庚日武同相為者**」 — 祿 太陽, 權 武曲, 科 天同, 忌 **天相** — where the
Wikisource recension has 庚日武**陰同**為首 and the second edition 庚日武**同陰**
為首. Read at full resolution with the column cropped, because the whole finding
is one character: 相 carries 木 and 目 and is not 陰.

So the block half-decides the famous split and then steps outside it. On the 科
it sides with the second edition, 天同 against 太陰. On the 忌 it agrees with
neither, and the star it names is one this register has already met: 中國絕學
第七冊's 【占驗派】 part puts 庚's 忌 on 天相 too. A Ming woodblock and a
twentieth-century school manual, arrived by different roads, printing the same
cell.

| | 祿 | 權 | 科 | 忌 |
|---|---|---|---|---|
| Wikisource 《全書》 — **shipped** | 太陽 | 武曲 | 太陰 | 天同 |
| the second edition | 太陽 | 武曲 | 天同 | 太陰 |
| 南陽堂 woodblock | 太陽 | 武曲 | 天同 | **天相** |

**Nothing moves, and the reason is the standard and not caution.** The shipped
reading has two voices agreeing — the Wikisource recension and the 中州派
manual — and the 南陽堂 is a *different recension of the same title*, which is
what makes it an adjudicator and also what stops it from simply overruling one.
Three readings of one line, each with something behind it, is a divergence and
not an error to correct; and this file's rule is that a divergence is declared
and refused by name rather than resolved in silence. What has changed is that
the line's third form is now known, printed, and dated, where before it was a
two-way split with a modern school as a tiebreaker. Read on the plate
2026-08-28.

**解神 is confirmed, and the block draws the distinction the name hides.** Leaf
157 heads a section 「○安天德月德解神訣」 and puts three stars in it. The first
two are placed 「至**流年**太歲上」; the third reads 「解神從戌上起子逆數至**當生
年**太歲上是也」, which is the shipped line character for character, off the
birth year. So the divergence this register has been calling two quantities
wearing one name is not an inference from two agreeing transcriptions: the
block sets 流年 and 當生年 three lines apart in one section, which is a text
distinguishing them rather than a reader doing it. A third recension, and the
first that is neither a transcription nor descended from one. Read on the plate
2026-08-29.

**The two repaired cells are printed, and the repair stops being one.** The
five 紫微 grids stand at leaves 167 to 171, one to a leaf, in the order the
section is titled for — 定金木水火土局, so 金四, 木三, 水二, 火六, 土五. 木三局's
寅 reads 「初三　初五」 and 金四局's 亥 reads 「初一　三十」: the two cells the
first edition dropped a character and a column from, whole. Both were read at
600 dpi with the cell cropped, because each turns on one character — 五 against
九, and whether 三十 stands inside the 亥 rule or the 子 one.

**And the other hundred and forty-eight agree too.** All five grids were read
off the plate and collated against `ZIWEI_BY_DAY`, cell by cell: 150 cells, no
disagreement. What that retires is not a doubt about the arithmetic — the
arithmetic reproduced 148 cells before this — but the shape of the claim. The
two cells used to stand on a rule the book does not state plus a transcription
that prints them; they now stand on a Ming block that prints them, and the rule
is back to being a check rather than a repair. Read on the plate 2026-08-29.

**The 大限's starting age was asked for at the section that would carry it, and
the section does not carry it.** 安大限訣, leaf 158, is two lines whole:
「陽男陰女從命前一宮起是父母宮／陰男陽女從命後一宮起是兄弟宮」, and then the
block frame closes and 安小限訣 opens on the next leaf. No age, and no room for
one. That is a documented negative on the adjudicator, which is the strongest
form this question can take short of an edition stating the rule.

The same two lines confirm two things on the way. The run opens in the palace
**beside** the 命宮, in a third recension and naming the palace it lands in —
which is the shipped reading and the one `daxian: ming` would depart from, now
with three witnesses under it. And the block drops 順行 and 逆行 exactly as the
second edition does, carrying the direction in 前 and 後 instead; so the
Wikisource recension's 「從命前一宮起**順行**」 is that recension's, and the rule
survives without it.

**Where the age does live, the block completes the series.** Each grid is
headed by a placement verse, and each verse opens on its bureau's number
dressed as an age: 「坎水宮中**二歲行**」, 「生逢木宮**三歲遊**」,
「紫微金宮**四歲花**」, 「戊土**五歲**居其中」, 「離火宮中**六歲奇**」. Both
transcriptions break that series at 土五, reading 五**龍**居其中 — and the
fuller of the two flags its own doubt about the character before it, printing
戌'土'（古文中为'水'）where the block reads a plain 戊土. So until this leaf was
read, four of the five verses opened on an age and the fifth did not, and the
induction rested on a pattern with a hole in it. It now rests on five of five.

It is still an induction, and the distinction is worth keeping sharp. 行, 遊,
花, 居 and 奇 are the verbs of a mnemonic, chosen to scan and to rhyme; the
number in front of them is the bureau's step, which is the same number the
tradition starts the run on. Nothing in the book says the run starts there.
What has changed is that the coincidence is now five-fold and printed, not
four-fold and partly conjectured.

**Three more places where the block corrects the transcriptions, and one of
them checks itself.** They are recorded because a collation that only reports
agreements is not one.

- 土五's sixth line reads 「二十九日**午**上尋」 where both transcriptions read
  五上尋. 午 is a palace and 五 is not — and the grid on the same leaf puts
  廿九 in 午, so the block is corrected by its own table. That is the
  self-check this register asks of a lone reading, on the leaf that carries it.
- 木三's first and last lines read **遊** and **儔** where both transcriptions
  read 起 and 尋. The verse's second line ends 牛; 遊 and 儔 rhyme with it and
  起 and 尋 do not, so the block's pair restores a rhyme the transcriptions
  lose. That is an argument from form and not a witness, and it is worth what
  such an argument is worth.
- 木三's fourth line reads 一辰**孚** where both read 一辰字. Recorded and not
  adjudicated: 字 is the easier graph and 孚 keeps the rhyme, which pulls two
  ways.

None of this moves a computed quantity. The verses are mnemonics for grids the
engine ships as a table, and the engine never reads them. Read on the plate
2026-08-29.

**Reading it was the largest thing outstanding on this board, and the list it
was opened against is now struck through entire.** The estimate was 528 pages
of woodblock with no text layer, to adjudicate perhaps eight lines. It came in
far under that, and why is worth recording: the block reads at a hundred dots
to the inch, its 版心 carries the juan on every leaf, and its 目錄 sits at the
front in section order — so a line is located by margin and heading rather than
by sweeping, and leaf 151 was found in four passes. The last three questions
were located off one 目錄 leaf and three contact sheets, and cost seven plates
to read.

What the seven answers came to is worth stating together, because they did not
come out the same way. Two lines were confirmed unchanged — 解神 and 壬's 科.
Two were answered by a silence the block turns out to share — the hour behind
火鈴, the age behind the 大限. One gained a third reading nobody had, at 庚. One
— the two grid cells — stopped being a repair and became a printed text. And
one, 安身主's defective 火玲 line, was asked and came back defective in the same
place, which is how a text's own damage is told from a copyist's. Confirming,
complicating and failing to settle are all outcomes here, and the adjudicator
produced each of them.

**What is left on this book is what was never asked of it.** The 批命 material
a seven-juan recension carries is the class this project declines, and the
flow-year layer is postponed rather than open. Nothing in § 紫微斗數 now waits
on a plate.


### The 四化 a palace's stem sends out

Read on the plate 2026-12-25, in three volumes of 《中國絕學》 (1986) already
held, for the lens's lead on the flights. **`ziweiLens` draws them** (the user's
word, 2026-12-25), four relations marked as a school's (`Lens.ofSchool`). The
renders and the two scripts are `texts/ziwei/feihua/`.

**The rule is stated whole.** Each palace has a stem, and that stem transforms
four stars as a year's does; each of the four falls in the palace its star
stands in. 白衣秀士's 《斗數闡微》 (第六冊, pp. 14–16, sheets 11–12) names the two
ends:

> 【發射宮位】：四化飛化出的宮位。【接收宮位】：四化飛入的宮位。〈例〉命宮化忌入夫妻宮，則命宮為發射宮位，夫妻宮為接收宮位。

and works the stem in 「大限命宮宮干為庚干，使天同化忌入本命盤遷移宮」. **自化** is the
flight that lands where it left, 「即發射宮與接收宮為同一宮位」. 李子陽, in the 一〇〇問
(第五冊, sheet 211, 問 039), says it by the stem: 「所謂自化，乃是本命盤宮干四化之一
為本宮坐星所化者即是」. 方外人's 同步斷訣 (第一冊, p. 1, sheet 6) takes the 官祿
palace, 「以其宮干所化出的祿權科忌」. The 《紫微斗數 北派》 (第七冊, pp. 四—一五七
and 四—一五八, sheets 622–623) draws one palace's 忌 into each of the twelve and
sorts the three: 「本宮自化——本易」, 「命宮化出：交易」, 「他宮飛入：變易」.

**Three drawn boards were laid by the engine, and the flights are the printed
ones** (`scripts/cases.mjs`, `sihua: quanshu`). Stems, palaces and the stars
printed agree on all three.

| board | what is printed | the engine |
|---|---|---|
| 李子陽 039: 辛丑年五月寅時, 命 in 壬辰 | 癸 of 父母 on 破軍 祿, 甲 of 福德 on 太陽 忌, 丙 of 官祿 on 天機 權 and 文昌 科, 「其他宮位無自化」 | those four 自化 and no fifth |
| 第一冊 p. 103: 民國四十年十二月十六日丑時, 命 in 庚子 | 壬 of 官祿: 天梁 祿 into 命, 武曲 忌 into 交友; 庚 of 命: 天同 忌 into 官祿; 辛 of 父母, an arrow to 文昌 in 子女 | the same |
| 第一冊 p. 39: 戊年二月卯時, 命 in 甲子 | 甲 of 命: 太陽 忌 into 官祿 | the same |

The day of the third is not printed: 5 March 1928 is the first in the 戊 years
from 1928 that puts 巨門 in 命, and the whole of the printed board follows. The first gives no day
either, and 28 June 1961 was found the same way. 《斗數闡微》 p. 24 gives two more
without a board: 巨門 and 天機 in 丁卯 are 自化科 and 自化忌, 武曲, 貪狼 and 文曲 in
己丑 自化祿, 權 and 忌, which is the table of the 四化 at 丁 and 己.

**Its count of the 自化 is close and not exact.** The same page says some boards
have none and some as many as seven palaces. Over the twelve hours of every day
in five years, one of each pair of year stems, the engine finds from one to
eight, eight on seventeen boards of about twenty thousand, and none without any.

**Whose it is.** Four teachers of one Taiwanese anthology, who call it 河洛, 四化
飛星 or 北派. The transcriptions of 《全書》 and the 捷覽 were searched for 宮干, 自化 and
飛入 and give only the 將軍 and 直符 of a year, which says where to look and is no
negative; the Ming block was not read for it. The passages of theirs read so far
transform by the year's stem. So it
is a school's method, attributed and transcribed, and it would travel under a
school's name. The four are not four independent witnesses.

**What each reads into it is theirs**: 沖, the palace facing where a 忌 lands;
退馬忌 and 反彈忌; what a 祿 or a 忌 in a given palace means for a life. None of it
is a relation the board has, bar the first, which `duigong` already draws.

**Which table it flies by is `sihua`.** 《斗數闡微》 p. 98 argues 庚's 忌 to be 天同
「不是天相化忌」; 李子陽 flies by a table that is `zuofu` whole. The three drawn
boards do not turn on the two cells the tables part over.

### 《紫微斗數捷覽》, which was filed on the wrong side and states the 大限 this engine refuses

**《新鍥纂集紫微斗數捷覽》, 四卷, 明刊孤本 dated 1581**, reproduced whole by
心一堂 (術數古籍珍本叢刊 第二輯 129, 星命類) with a 點校本 of its own bound after
it: photographed leaves to p. 179 of the file, a punctuated typeset collation
from p. 180. Both halves run to their own close. **The facsimile carries two
book-pages to the sheet, stacked, and the lower one is read first** — the
十二宮諸星廟陷 table settles the order, its 子丑寅卯辰 standing on the lower leaf
and its 巳午未申 on the upper. Read 2026-09-10.

**It is 《全書》's board and not 《全集》's, which is the first thing the reading
settled and the thing this file had backwards.** The 目錄 says it in section
headings: 卷之一 opens on 北斗星圖, 南斗星圖 and 中天諸吉星圖; 卷之二 runs
定五行局例, a 五行局圖 in five grids, 安紫微天府訣, 布南北二斗諸星訣 and the
安星 series through 安祿存羊陀訣, 安火鈴星訣, 安天魁天鉞訣, 安祿權科忌四化訣 and
定命主訣 · 定身主訣; 卷之三 carries 斗數骨髓賦, 斗數發微論 and 斗數準繩; 卷之四
takes the fourteen 正曜 one by one. Eighteen stars off the year branch, the
absent 五行局 and the absent 天府 — the three marks of the 十八飛星 line — are
none of them here. So this transmission has a **block-printed Ming witness**,
which the section below says it did not have, and the 十八飛星 side keeps the two
it had.

**And it states `daxian: ming` whole, with the bureau's age.** 定大限訣 gives the
verse — 「大限就從局數數，男女順逆分陽陰。陽男陰女順推轂，陰男陽女逆行真」 — and
then works it twice, in both directions, off one birth:

> 凡命俱以命宮爲主，假如陽男陰女命立子宮，屬金四局，即在子宮起四歲，順行，丑宮爲
> 十四，每十年過一宮，餘倣此。如陰男陽女，命立子宮，亦屬金四局，即在子宮起四歲，
> 運逆行，亥宮十四，逐宮遇吉凶星而斷，餘倣此。

The 命宮 **and** the bureau's opening age, in one sentence: 金四局 opens on 四歲
in the 命宮 itself, ten years to a palace, forward for 陽男陰女 and back for
陰男陽女. Read on the 點校本 plate at its p. 60, the section standing on the
facsimile block where the 目錄 puts it, between 安生年博士十二神訣 and 定小限訣.

**What that does to the refusal is not to lift it. It is to destroy the reason
given for it.** This file has argued that `daxian: ming` is a *graft* — the
starting palace taken from the 十八飛星 transmission, where the run opens in the
命宮 because every span there is a flat ten years with no bureau to inherit an
age from, welded to the bureau ages of a board that opens the run elsewhere. That
argument required the two halves never to have been transmitted together. They
are transmitted together here, in 1581, inside the fourteen-star system, worked
both ways. The value is still refused, and now for the ordinary reason: **one
transmitted witness where the standard asks for two, or for one that checks
itself.** Working an example twice off one birth is the internal consistency
《中國絕學》第六冊 was already turned away for, and it is no stronger for being
four centuries older. What would move it is a second transmitted text opening
the run in the 命宮 on a board that has a 五行局.

**It confirms the two cells 《全書》's page lost.** The five 五行局圖 grids are
printed here too, cell by cell, and the two the section below has to repair are
whole: 木三局's 寅 reads **初三 · 初五** where 《全書》 prints 初三 · 初九 and
loses 初五, and 金四局's 亥 reads **初一 · 三十** where 《全書》 prints 初一 alone
and loses 三十. All thirty days stand once in each of the two grids. That is a
second printed witness to a repair the Ming 南陽堂 block had already turned from
an arithmetic into a text, from a **different work** in the same transmission —
which is what the 南陽堂 reading, being another recension of 《全書》 itself,
could not be. The grids carry the same age-verses at their heads
(「紫微金宮四歲行」, 「生遇木宮三歲游」), so the bureau-as-age series the block
completes is this book's too.

**What it does not carry a provenance for.** guoxueziyuan.com states 「資源來源於
網絡公開發表文件」 and nothing else; the 心一堂 title leaf reads 附 點校本 **(上)**,
and whether that 上 is a second physical volume nobody here holds or the series'
own binding division is not settled — the 《御定奇門寶鑑》第一冊 question exactly.
Both halves bound here close on their own fourth 卷, so nothing read above is
waiting on it.

### The 114 charts of 卷之六, and what the 捷覽 states for the same seats

**The Ming 南陽堂 block draws a hundred and fourteen charts, and all of them are
held to the board.** 卷之六, 古今富貴貧賤夭壽命圖, sheets 383 to 496, one to a sheet:
孔子 to 張侍郎, each on a lunar date and an hour, 94 of them with the 大限 of an age.
The work that states the rules drew them, so they say how it applies its own and
are no second witness to any. The births of the ancients are examples made up for
the page. They were transcribed on 2026-12-29 before the engine was asked:
`packages/core/test/mingtu-114.txt`, with a test that lists every cell that parts.

**Of 4130 stars 4110 stand where the engine seats them**, once five charts are laid
on the birth they were drawn on rather than the one they print. 385, 455, 459 and
480 print a day that is not their board's: 二十 for 22, 十三 for 12, 初六 for 2 or 3,
廿六 for 27. 462 has its 命 and its 身 changed over. The twenty others are
stars misplaced on fourteen charts, five of them 八座. After the comparison six
readings of mine were taken again on the enlarged plate and corrected: two
ages (400, 493), two days (434, where a stroke is lost, and 469) and two stars of
395, first read as the glyphs that were due.

What the drawings say of each divergence:

| | drawn | |
|---|---|---|
| 火星 and 鈴星 | 192 of 192, at every hour but 子 | `huoling: fixed` |
| 大限 | 85 of 94 beside the 命宮; six in it (390, 396, 401, 449, 450, 451), three nowhere (418, 456 and 462 as printed) | `daxian: adjacent` |
| 四化, nine stems | 387 of 388 circles as `sihua: quanshu`, 壬's 科 to 天府 in eleven of eleven, 戊's to 右弼 in eight of eight | `sihua: quanshu` |
| 四化 at 庚 | 科 to 天同 and 忌 to 天相, fourteen of fourteen each | the block's own 「庚日武同相」, no value |
| the ring of 長生 | by the polarity of the year with the sex, 107 of 111 | **not the rule the book states** |
| an intercalary month | 483, 丙申年閏十二月: 命, 身, 左輔, 右弼, 天刑 and 天姚 on the twelfth | **not the rule the book states** |

**The ring of 長生 is drawn one way and stated another.** 卷之三 has 「男命順女命逆」
in small type beside 安長生沐浴…養, sheet 154, as both transcriptions do, and the
engine walks by it. The charts walk forward for 58 陽男 and 2 陰女 and back for 44
陰男 and 3 陽女; three 陰男 go forward (395, 403, 463), one ring is misprinted (429),
two charts leave it out (445, 455) and one has 長生 under a blot (389), the rest of
its ring going back. The palace it opens from is the engine's in every chart that
draws it but 383 and 397, headed 土五局 and 木三局 over the stars of 火六局, which open
it from the bureau of the heading. By the stated rule the 陰男 would go forward and the 陰女 back.

**《紫微斗數捷覽》 (1581) states the rule the charts draw.** 定五局長生例, read on the
Ming leaf, pdf 32, and in the 點校本, pdf 218:

> 凡命以五行局為主，假如金四局，則巳宮安長生，陽男陰女順行，午宮安沐浴，未宮安冠帶，每宮
> 各安一星。如陰男陽女，逆行，辰宮安沐浴，卯宮安冠帶，每一宮各安一星，餘仿此。

It is stated, and worked both ways off one birth, as its 大限 is. It does
not settle which the 《全書》 meant: that book's sentence stands in three copies, and
its own drawings go against it. **Each is a value since 2026-12-29**:
`changsheng: gender`, the sentence and the default, held by the 《全書》, and
`changsheng: polarity`, held by the 捷覽. The second was run against `iztro` 2.7.1
over 4808 births from 1930 to 2021, one day in forty-five at four hours and for
both sexes, 立春's weeks and the leap months left out: the ring falls as the
reference's in every one. Under `gender` it does in the 2424 of a yang year and in
none of the 2384 of a yin one, which is where the two rules part. A program is no
witness of the rule; the run says that the transcription is what is practised.

**An intercalary month is counted as the one it repeats, once.** The same chart is
in the 捷覽 (pdf 376), on the same date and with 命 in 寅. Under the 《全書》's own
「凡有閏月俱要依此為例」 it would be in 卯. That is one birth in two prints and a
drawing without a sentence: `leapMonth: current` still waits on a text that says it.

**The 捷覽 prints charts too, 附今古命圖, pdf 357 to 387, and many are the block's.** They
were looked over in the 點校本 and not transcribed. The twins share the birth and
the fourteen stars and part where the two books' rules part, so each book laid
them by its own table. 胡梅林 is on 廿七 there, where the block prints 廿六 over the
board of 廿七; 嚴介溪 is on 廿二. Its rules, read on the Ming leaves (pdf 33 to 35) and
in the 點校本 (222 and 224):

- **安祿權科忌四化訣: 「庚日武陰同」 and 「壬梁紫左武」.** That is `sihua: zuofu` whole,
  forty cells, in a print of 1581, where this register had it from modern manuals
  alone. And 庚 with 太陰 for 科 and 天同 for 忌 is what is shipped, in a different
  work from the 《全書》: of the three readings of that line it now has a Ming print
  beside it. The four charts on 庚 and the four on 壬 that were looked at are drawn so.
- **安火鈴星訣 counts by the hour**: 「假如申年辰年子年等生人，則自寅宮起子時，順數至本人生時安
  火星，自戌宮起子時，順數至本人生時安鈴星。假如甲申年丑時生人，則卯宮安火，亥宮安鈴」. That
  is `huoling: hour`, four centuries before the manual it was read in. **It is not
  that value cell for cell**: for 巳酉丑 it seats 火 from 戌 and 鈴 from 卯, 「巳酉丑人戌火
  卯鈴」, the reverse of the 《全書》 and of the manual, and its 茅狀元, 己巳 at 申, is
  drawn so, 火星 in 午 and 鈴星 in 亥. The 點校本 notes the difference and does not
  settle it.

**What was decided on 2026-12-29.** The 捷覽 is named a holder of `sihua: zuofu`. It
is not named for `huoling: hour`, which it parts from by one triplicity. 庚 as this
block prints it, 科 to 天同 and 忌 to 天相, takes no value: it is one print's reading
of a line that the other copies and the 捷覽 have as shipped.

Last checked 2026-12-29.

### The other transmission, and why having it changes two stars and no rule

Two texts arrived that are **not 《全書》 and not editions of it**, and the
first thing to establish about them is that they are one work.

**《紫微斗數》, 三卷, 撰人不詳, 《萬曆續道藏》.** A plain text file in GBK with
no scan behind it and no editor named — the weakest kind of witness this
register accepts, and one that would settle nothing alone. Its condition is
visible on every page: two lacunae left as editorial marks (＃１, ＃２), 王 for
壬, 實 for 貴, 大陰 for 太陰, and a 十干所屬陰陽 line printed with the two
halves exchanged (「甲丙戊庚王屬陰，乙丁己辛癸屬陽」), which is the reverse of
what every text in this project's bibliography says and is read here as one
more slip rather than as a doctrine.

**《十八飛星策天紫微斗數全集》**, 題 大宋扶搖子白雲先生陳摶 撰, 徐良弼 校正,
金陵益軒唐謙 鏤梓 — reprinted as PDF pages 240–305 of 《中國絕學》第五冊
(方外人, 臺北金林文化, 1986). A facsimile of a block-printed edition,
**image-only**: it has no text layer, so every line quoted from it below was
read off the plate by eye, which is a weaker operation than reading a
transcription and is declared rather than hidden.

They are witnesses of one text. The 論次序 that opens both runs word for word
the same — 「一定時刻，二起八字，三立格局，四排星辰，五立坐命，六起大運，七起
大限，八書化曜，九書喜忌，十排吉凶」 — and so do the 起例 that follow it.
**And the second is legible in three places where the first is not**, which is
what makes the pair worth more than the sum:

| | 續道藏 | 全集 |
|---|---|---|
| 安命例 | 「本人生時是**印時**，則從子上起申，順數**至未**逢卯」 | 「假如枝星在子，本人生時是**申**，則從子上起申，順數至本逢卯，便是命宮」 |
| 起大限例 | 陰男陽女，從**申**宮逆數 | 陰男陽女，從**身**宮逆數 |
| 起小運例 | 陽男陰女，從**申**宮逆數 | 陽男陰女，從**身**宮逆數 |

The 續道藏's 安命例 cannot be followed as printed: 「是印時」 swallows the
worked example's own input, and 「至未逢卯」 counts to two palaces at once.
申 and 身 differ by one stroke, and 身宮 is an anchor the rest of that text
uses at every turn while 申宮 appears nowhere else in it. This is not an
adjudication between two readings — it is one witness being legible where the
other is damaged.

**What the transmission is.** Not another layout of the board computed here: a
different board under the same title. **Eighteen stars and no 五行局.** Twelve
— 紫微, 天虛, 天貴, 天印, 天壽, 天空, 紅鸞, 天庫, 天貫, 文昌, 天福, 天祿 —
are counted from 未 by the **year branch** and laid out counter-clockwise, one
to a palace; four — 天杖, 天異, 毛頭, 天刃 — from 子 by the **birth month**;
then 天刑 from 酉 and 天姚 from 丑 by month, and 天哭 on the year's 六合.
紫微 arrives by the year, not by a bureau and a lunar day; there is no 天府,
no mirrored second file, and not one of 天機, 太陽, 武曲, 天同, 廉貞, 太陰,
貪狼, 巨門, 天相, 天梁, 七殺, 破軍 is on the board. 「命係星辰十八位」 is the
總論's own line, and the eighteen are the nine 陽星 and the nine 陰星 the text
lists by name — 天空 being placed and then not weighed, which is how twelve
and four and three come to eighteen.

**What it settles here, which is two stars.** Where the two transmissions use
the same name they mostly do not use the same rule: 文昌 by the year here and
by the hour in 《全書》; 龍池 and 鳳閣 by the birth hour here and by the year
branch there; 三台 and 八座 from 戌 and 辰 by month and then day, against
《全書》 counting them off 左輔 and 右弼; 天哭 on the 六合 of the year, against
《全書》 counting back from 午. **Exactly two rules survive the crossing, and
they agree:**

| | 續道藏 · 全集 | 《紫微斗數全書》 卷二 |
|---|---|---|
| 天刑 | 「凡起天刑，從酉上起，正月順數，至本人生月安天刑」 | 「天刑星从酉上起正月顺至本生月便安之」 |
| 天姚 | 「天姚在丑順行」 · 「丑上順正月」 | 「天姚星从丑上起正月顺至本生月即安之」 |

Two lineages that share no other placement share these two, which lifts them
off the single-lineage footing everything else on this board stands on. The
engine already places both that way and nothing changes; what changed is what
is known about them.

**What it does not license, and this is the part that matters.** 《全書》 opens
the 大限 in the palace *beside* the 命宮 — 「陽男陰女從命前一宮起順行 是父母
宮」 — and `daxian: 'ming'`, the widespread practice of opening it in the 命宮
itself, is refused below as a lineage nobody had read. A lineage has now been
read, and it does open in the 命宮: 「陽男陰女，從命宮順數，十年行一宮」, in
both witnesses. **That is not a reason to admit the option, and for a while it
was read as a firmer reason to refuse it.** The rule is stated over a board with
**no 五行局**, where every span is a flat ten years and the run has no starting
age to inherit — while the variant asked for on 《全書》's board keeps the
bureau's opening age (二歲, 三歲, 四歲…) and moves only the palace. They are not
the same rule, so this transmission does not supply the one asked for.

**What it is no longer evidence of is a graft.** That argument — starting palace
from one system, starting ages of another, welded — needed the two halves never
to have been transmitted together, and 《紫微斗數捷覽》 transmits them together
in 1581, on a board with a 五行局, worked both ways. See the 捷覽 section above.
The refusal stands on the count of witnesses and not on the shape of the rule.

**And none of it is implemented.** A board of eighteen stars placed off the
year, with brightness verses of its own (諸星入廟樂旺詩訣) and limits of its
own, is a second instrument and not a parameter. The standard is unchanged: it
would earn a place by having a procedure a source states, which it now
demonstrably does, and it would then need its own input type, its own output,
its own drawing, and its own answer to what such a board is handed over *for*.
None of that is designed and none of it is claimed here. What this register
now says is only that 「紫微斗數」 **names two boards**; that the one computed
here is 《全書》's fourteen; and that the other is on the shelf whole, instead
of being named and missing.

### The two cells the page lost, and why the repair is forced

The five grids placing 紫微 by bureau and by day of the lunar month are printed
as boxed diagrams, the day numbers running down column pairs. Read cell by
cell, three of the five give all thirty days without a gap or a repetition.
Two do not:

| Bureau | What the page prints | What is missing |
|---|---|---|
| 木三局 | the 寅 cell reads 初三 · 初九 | 初九 already stands in 辰; 初五 stands nowhere |
| 金四局 | the 亥 cell reads 初一 alone | 三十 stands nowhere |

The repair is **not chosen, it is forced**, and the forcing is over-determination
of the kind the 觜/參 finding rests on. The tradition carries an arithmetic
beside the grids: take `q = ceil(day / 局)` and `r = q × 局 − day`, then count
`q + r` palaces from 寅 when `r` is even and `q − r` when it is odd. That rule
is **not in this book** — which is exactly what makes it a check on the book
rather than a restatement of it. It reproduces **148 of the 150 printed cells
exactly**, and it disagrees with the page at precisely the two places the page
is short. A rule that agreed with a defective page would prove nothing; one
that agrees everywhere except where the page has visibly dropped a character
and a column is telling you what the page said before it lost them.
`test/ziwei.test.ts` holds all 150 cells against that arithmetic.

**The second edition then printed both cells whole**: 木三局's 寅 reads
初三 初五 there, and 金四局's 亥 reads 初一 三十. A rule and a witness agreeing
where one page failed, which is as close to settled as a tier-3 quantity gets.
That edition's own grids are defective elsewhere and differently — its labels
are shuffled, so the grid headed 木三局 is in fact 火六局 — which is itself
useful: two copies corrupt in different places narrow the truth where one
cannot.

**And the Ming 南陽堂 block prints them too, along with the other hundred and
forty-eight.** Its five grids stand at leaves 167 to 171, and all 150 cells
were read off the plate and collated against `ZIWEI_BY_DAY` without a
disagreement — 木三局's 寅 reading 「初三　初五」 and 金四局's 亥 reading
「初一　三十」, each read at 600 dpi with the cell cropped, since each turns on
one character. So the repair is retired as a repair. What the two cells stand
on is no longer an unstated arithmetic plus a modern transcription; it is a
Ming woodblock of a different recension that prints them, with the arithmetic
back in its proper place as a check on the page rather than a reconstruction of
it. Read on the plate 2026-08-29.

**And a different work prints them, which is what the 南陽堂 block could not
be.** 《紫微斗數捷覽》 (明刊孤本, 1581) is a witness of this transmission and not
another recension of this book, and its five grids give 木三局's 寅 as
初三 · 初五 and 金四局's 亥 as 初一 · 三十, thirty days once each in both. Every
witness so far had been 《全書》 in one dress or another; this is the first that
is not, and it agrees. Read on the plate 2026-09-10.

The text also checks itself once, in prose: 「如甲生人安命在寅卻起甲己之年丙為
首，是丙寅丁卯爐中火，卻去火局尋某日生期起紫微帝王，如是正月初一生者是火局，
酉宮起初一日」 — a 甲 year with 命宮 at 寅 gives 丙寅, whose 納音 is 爐中火,
whose bureau is 火六局, whose first day sits at 酉. The engine reproduces every
step, and the last of them is a cell of the grid.

### The table of seven grades, which counted itself

The brightness table closing 卷二 is a plain grid, one row a branch and seven
columns of single-character star names. Twenty-one stars carry a grade.
**Eighteen of them appear in all twelve branches and three appear in exactly
eight** — 祿存, 擎羊, 陀羅 — and that is not a gap in the transcription: 祿存
follows the year stem, which never sends it to the four 墓庫, and the other two
flank it. A misread grid does not come out 12 and 8 by accident.

The coarse per-star summaries of 卷三 agree with the fine table where they
overlap, and on the two stars where the agreement is checkable end to end it is
exact: 「擎羊 廟辰戌丑未 陷子午卯酉」 and 「陀羅 廟辰戌丑未 陷巳亥寅申」 name
precisely the廟 and 陷 rows of those two eight-branch entries. 「紫微 廟丑未午
旺寅申卯酉巳亥 平子 無陷」 likewise agrees, and the two branches it does not
mention are the two the fine table grades 得地.

### The comparison, and what it is worth

Two independent runnable references exist, both MIT: **`iztro`** (npm,
TypeScript, maintained) and **`fortel-ziweidoushu`** (npm), the latter of
declared 中州派 lineage. `iztro` was read for its settings before a single
comparison was believed — the kinliuren lesson — and its defaults are
`yearDivide: 'normal'` (the year opening at 正月初一, which is this engine's
default and the reason the two are comparable at all) and `algorithm:
'default'`.

**544 births compared**: 1930 to 2020, six dates a year, four hours apiece,
both sexes — every birth outside a leap month and on a +08:00 clock, for
reasons given below. **Sixty-three quantities were compared and fifty-seven
agreed in every single chart**: the bureau, the 命宮, the 身宮, both masters,
all fourteen main stars, and every auxiliary but four.

The comparison earned its keep before it produced a number. A first run agreed
on only 77.6 % of the main stars, and the divergences fell entirely on boards
whose 命宮 landed on 子 or 丑. The stems of the twelve palaces are dealt out
walking the ring forward from 寅, so the count must be taken mod twelve before
it is taken mod ten — 子 is ten steps along, not two steps back. Two steps back
is a different stem, a different 納音, a different bureau, and therefore a
different position for 紫微 and everything hanging off it. The engine was
wrong; the reference found it; the rule stands.

**The residue was six lines. The second edition took two of them away, and
they were mine.** What follows is the whole of it, after collation.

| Quantity | Agreement | What it turned out to be |
|---|---|---|
| 天魁 · 天鉞 at 丙丁 | was 69.1 % · **now 100 %** | **a correction.** The Wikisource text prints 「丙丁豬**狗**位」 — 狗 is 戌 — and that was carried as this book parting from the modern tables. The second edition prints 豬**雞** (酉) with no emendation noted, and the reference computes 酉. Two independent readings against one, and the one belongs to the lineage documented as carrying several errors to the page |
| 天魁 · 天鉞 at 辛 | was 91.2 % · **now 100 %** | the same correction. 「六辛逢**馬虎**」 puts 魁 on 午 and 鉞 on 寅; Wikisource transposes to 虎馬 |
| 火星 · 鈴星 | 25.0 % | **stands, and both editions agree.** Each takes a seat from the year's triplicity and the birth hour never enters, where the widespread practice counts on from those seats by the hour — which is why agreement is exactly the quarter of the sample whose hour offset is zero. `huoling` names it, and **the Ming 南陽堂 recension is a third witness for both halves**: its 安火鈴二星訣 is a heading and four half-lines of seats with no hour clause after them. The second edition prints 寅午戌人**午**卯方 where the first prints 丑卯, and 丑 is kept: 午 already stands as a triplicity head two characters earlier, the received seats are 丑 and 卯, and the block reads 丑卯 — so the variant is closed and the 午 is that edition's own |
| 解神 | 10.3 % | **stands, both editions agree, and the Ming 南陽堂 recension prints the line a third time character for character.** 「解神從戌上起子，逆數至當生年太歲上是也」 — placed off the **birth year**. What modern software carries under this name is the 月系 star, placed off the month: two quantities wearing one name, and the block is what stops that being an inference. Its 安天德月德解神訣 puts three stars in one section and places the first two 「至流年太歲上」, so 流年 and 當生年 stand three lines apart on one leaf |
| 天府 taking 化科 at 壬 | 0 % | **stands as the default, with two witnesses behind it, and the other side is now a value.** `sihua: zuofu` computes the reading below rather than only recording it; the seat is marked on both sides of the divergence, since a mark on the moved one alone would be this engine calling its own default the plain reading. 2026-08-29. Both editions read 「壬梁紫府武宿是」. Later lineages give 科 to 左輔, and two of them are now on the shelf with names on them — the 中州派 manual above prints 「壬梁紫輔武宿是」, and 《紫微斗數 北派》, 恭鑑老人, uses 左輔 twice in worked examples. **What the second one settles is the size of the divergence, not its side.** Eleven of 北派's cells have been read off its plates, over six stems — 甲忌太陽, 戊忌天機, 己祿武曲, 庚祿太陽·科太陰·忌天同, 癸祿破軍, and 壬's row drawn entire as 天梁祿·紫微權·左輔科·武曲忌 — and every one of them is this book's except that 科. So 北派 is not a different table; it is this table with one cell moved, which is a smaller claim than «a lineage's own 四化» and a sharper one. It contradicts itself there once, writing 「生年壬紫微化科入限」 at 四—二〇〇 where 四—一八八 draws 紫微 with 權 and 左輔 with 科; the reading that appears twice is the drawn one. Read on the plate 2026-08-27 |
| 化科 and 化忌 at 庚 | — | **the one line the two editions disagree about.** This text reads 庚日武**陰同**為首 (科 to 太陰, 忌 to 天同); the second reads 庚日武**同陰**為首, swapping them. That is the famous split at 庚, and it is carried as a variant rather than settled — the reading kept is the one the reference also computes, and the other is written here so nobody rediscovers that the line has two forms. **A third party has since sided with the reading kept**: the 中州派 manual described above prints 「庚日武阴同为首」 and a table to match, which is a school agreeing rather than a witness, and is worth exactly that much. **And the adjudicator has since printed a third form.** The Ming 南陽堂 recension reads 庚日武**同相**為者 — 科 天同, 忌 天相 — siding with the second edition on the 科 and with neither on the 忌, and naming the star 中國絕學 第七冊's 【占驗派】 part also puts the 忌 on. Three readings of one line, each with something behind it, and the shipped one is the only one two voices agree on. **A second modern school has since sided with it too**, and in the form that is hardest to write by accident: 中國絕學 第一冊 works the reading rather than asserting it, printing 「命宮庚使天同化忌入官祿沖夫妻（死亡點）」 under a chart at its p. 103 and heading a section of its own 「庚陽武陰同，癸破巨陰貪，兩個化科，如何區別?」 at p. 821. That is a fourth voice on a line with three readings, and it changes the rung by nothing at all — two schools agreeing is still no transmitted witness — but it is where the count now stands. Read on the plate 2026-08-30 |
| 命宮 in a leap month | excluded | this book counts a leap month as the month **after** it (「凡有閏月俱要依此為例」); `iztro` splits the month at its middle. `leapMonth` names all three readings and implements the book's |

After the two corrections the comparison stands at **fifty-nine of
sixty-three quantities agreeing in every chart**.

**The 四化 run against `iztro` stem by stem, 2026-12-25.** Version 2.7.1, one
birth to each of the ten stems of the year, which is every stem there is: its
forty cells are `sihua: zuofu`'s, forty of forty. `quanshu` agrees on
thirty-nine and parts at 壬 alone, 天府 for 左輔; `tianxiang` parts there and at
庚. So the row of 壬 under `zuofu` and the row of 庚 under `quanshu` stand on
rung 1, where the first said that nothing ran and the second counted voices. It
revises what the table above says of the rung at 庚 and of nothing else there:
a program agreeing is a common implementation agreeing, and the three readings
of that line stay three.

One class of divergence is **not** about this art and is excluded above rather
than explained away: a birth at 00:30 on a Chinese wartime or summer clock
(1944 and 1986 in the sample) falls on the previous day at 120°E, so the lunar
date — and therefore 紫微 — moves by one. The engine is right by its own stated
rule, which is that the lunar calendar is a published artefact reckoned on
120°E and that Chinese wartime and summer clocks do not move it. `iztro` and
`lunar-typescript` both take the civil date. Anybody comparing this engine
against Chinese software on a DST-era birth will meet this, and it is the
calendar rule and not a 紫微斗數 rule.

**Two of the sixty-three have a second kind of check**, which is not a run but
a reading. 天刑 and 天姚 are the only placements 《全書》 shares with the
十八飛星 transmission, and across that gap the two agree character for
character — 酉 起正月順數 and 丑 起正月順數 in both. Everything else on this
board rests on one lineage plus an implementation that could have inherited it;
those two rest on two lineages that agree about nothing else at all. The
transmission and its witnesses are described above.

### The five phases, which this board reads and does not merely file

The drawing tints its cells and inks its names by phase, and that needed
establishing before it could be drawn, because a colour on these sheets is an
assertion. Three passages of 卷二 carry it, and both editions agree on all
three word for word.

**What that agreement is and is not, now that the file says so.** Two editions
agreeing collate the text; they do not make a second transmission out of one, and
what carries the phases is three passages of one juan, the 卷一 case worked
between two stars in a seat, and the 斗數準繩 — one work, redundant about itself.
**So the row stands on rung 4**, one text checking itself: rung 2 asks for two
transmitted sources agreeing, and there are not two. See § "What a second copy
of one text buys".

**The stars have phases, and the book tabulates them.**
「論諸星分屬南北斗化吉凶並分屬五行」 gives one to every star it places bar
thirteen: 紫微屬土, 天機屬木, 太陽屬火, 武曲屬金, 廉貞屬火, 天府屬土,
太陰屬水, 巨門屬水, 天相屬水, 天梁屬土, 破軍屬水, 文昌屬金, 文曲屬水,
祿存屬土, 魁鉞二星屬火, 天馬屬火, 擎羊屬金, 陀羅屬金, 火星鈴星屬火,
天空地劫屬火, 天傷天使屬水, 紅鸞天喜屬水. **Three carry two apiece** —
天同屬水金, 貪狼屬水木, 七殺屬火金 — and both travel, because the book means
both. **輔弼二星屬土 is the second edition's**: the Wikisource text drops the
two characters and prints only 「輔弼二星北斗善住雨令星」, so 左輔 and 右弼
have a colour on the sheet because an editor who collated printed what the other
copy had lost. That is a **lone reading followed**, which § "What a second copy
of one text buys" admits by name and counts as no kind of agreement.

**And the book says what to do with the table**, which is what parts this from
mere filing:

> 星曜全明生剋制化之機，次看落於何宮，如廉貞屬火在寅宮，乃木鄉能生廉貞之火，
> 若武曲金星與廉貞同度，則武曲為財而無用也，餘倣此。
>
> 金入火鄉，火入水鄉，水入土鄉，土入木鄉，俱為受制。

A star's phase is read against the phase of **the palace it fell in**, and the
book's one example is 寅宮乃木鄉, 寅 is wood country. That the other eleven take
their branch's phase is the drawing's reading and not a sentence of the book:
《捷覽》 gives them otherwise (below). The word is
鄉, a country, which is what a tint depicts rather than what a legend lists.
卷一 works the same relation between two stars in one seat
(「廉貞屬火，七殺屬金，是火能制金」, where it treats 七殺 as metal alone), and
its 斗數準繩 makes it the means of the judgement: 「辨生尅制化以定窮通」, read on
the 南陽堂 plate, 卷之一 leaf 六, 2026-12-24.

**What the engine does with it, and what it does not.** `ZiweiStar.elements`
carries the phases; the drawing tints a cell by the palace's phase
(`palacePhase`, below) and inks a name in its phase where there is exactly one. Sixteen names are inked; the three
dual-phase stars are not, because a glyph has one colour and picking one would
be this engine choosing where the book gives two; nor are the thirteen the
list passes over, which is the book being silent rather than the star being
phaseless. **The relation is named and never weighed.** That 太陰 is water in an
earth palace is visible on the sheet, the lens says it as 剋 when a reader asks,
and it is not summed, scored, or reported as a verdict: 受制 is the text's own word for it and stays the reader's to say.

**《捷覽》 has the passage at greater length, and a table of the palaces that is
not the branches'** (read 2026-12-25: the Ming leaf at pdf 56, the 點校本 at pdf
262, which agree). Its 十二宮諸星生尅制化論 opens:

> 寅卯辰屬木，巳申屬土，午未屬火，酉戌屬金，亥子丑屬水，宮分各有所屬。

辰, 巳, 未, 申, 戌 and 丑 part from the phase of their branch, six palaces of
twelve, and 寅, the one the 《全書》 works, is wood in both. Then the rule, whole:

> 金入火鄉，木入金鄉，水入土鄉，火入水鄉，土入木鄉，是爲受制

and its converse, which the 《全書》 lacks: 金入土鄉, 木入水鄉, 水入金鄉, 火入木鄉,
土入火鄉, 「是爲得地，雖陷有用」. **This settles a clause.** The 南陽堂 plate of
the 《全書》 prints 「土入金鄉為受制」 (卷之三, PDF 163), which is no control; the
transcription above has 木鄉, and so has the 《捷覽》, by the block. The 《全書》's 金
is a slip of its plate. The 《捷覽》 is of the same transmission, so the text is
settled and no rung moves.

**A relation between a star and its palace is therefore a divergence before it
is a lens**, and the divergence is `palacePhase`, since 2026-12-25, on the user's
word: `branch`, the default, is the branch's phase in all twelve, and `jielan`
is the table above. The lens reads a star against the one in force and the
drawing tints the cell by it. **The default has one palace of text behind it**:
the 《全書》 works 寅 and states no table, and 寅 is wood in both, so its case does
not choose between them.

The list also gives phases to the 四化 (化祿屬土, 化權屬木, 化科屬水,
化忌屬水) and to the 博士 ring. Neither is carried yet: those ride on a star
or fill every seat, and a second colour on a name already inked would be two
assertions in one glyph.

### 身主, where an induction was made and then withdrawn

The 身主 line reads 「子午人火玲星」, where 玲 is 鈴, **and both editions print
it that way** — so the defect is the work's rather than one copyist's, and the
collation that was expected to resolve it instead confirms there is nothing to
resolve it with — which is the whole of what a collation can do here. Every other line of that
table names **one** star for a pair of opposite branches, in a six-character
slot; this one fills the same slot with 火鈴, which is the name of no star.

The first reading taken here was the compressed one — 火 to 子 and 鈴 to 午 —
and the argument for it was structural: the sibling rule 安命主 pairs ten
branches and leaves 子 and 午 standing alone with *different* stars, so those
two are exactly the pair the tradition treats singly.

**It is withdrawn, and the withdrawal is the point.** The argument rested on
the shape of the line and on nothing else. No worked instance in this book
carries a 身主, so the induction had no instances to be induced *from* — which
is what parts it from 太乙's 參將, where fourteen worked instances agreed
without exception, rather than likening it to it. Against it stands a runnable
reference agreeing with this table in eleven branches of twelve and giving 火星
at 午. One reading with an argument and no witness, one with a witness and no
argument: the witness carries it. The other reading is recorded here rather
than lost, so that an edition printing the line whole overturns this in one
commit.

### Whose each value of a 紫微斗數 board is

Written 2026-10-07, under § "The standard, stated once". It attributes what
the sections above established and establishes nothing: no plate was opened
for it. `packages/core/src/parameters.ts` carries the same attributions as
data, and the rows this section is the argument for are the four at the foot
of the 紫微斗數 block of `sources.tsv`.

**The board is 《紫微斗數全書》's, and that is a line and not the measure.**
Five defaults are that book's and are attributed to it: `sihua: quanshu`,
`leapMonth: following`, `daxian: adjacent`, `changsheng: gender` and
`huoling: fixed`. The last is
attributed for what the book lays — a seat apiece from the year's triplicity,
and no count by the hour in three copies — and the entry above already says
that a silence is what it rests on. Where the sections above call that book's
table «received» and another reading «the widespread practice», they are read
as naming two lines; they are left as written.

| Value | Held by | What the attribution rests on |
|---|---|---|
| `sihua: zuofu` | 《紫微斗數捷覽》 (1581), Aloysius Han's manual of declared 中州派 lineage (2014), 《紫微斗數 北派》 in 《中國絕學》第七冊 (1986), and 李子陽's 一四四訣 (1985) in 第五冊 | the 捷覽 prints the ten stems whole, 「壬梁紫左武」, added 2026-12-29; Han prints the table whole, the 北派 draws 左輔 in a worked example decidable on that reading alone, and 李子陽 prints the ten stems whole, added 2026-12-24 |
| `daxian: ming` | 《紫微斗數捷覽》 (1581), and 《中國絕學》第六冊 p. 437 (1986) | the first works it both ways off one birth, the second states it and draws two boards |
| `changsheng: polarity` | 《紫微斗數捷覽》 (1581) | its 定五局長生例, worked both ways off one bureau; added 2026-12-29 |
| `palacePhase: jielan` | 《紫微斗數捷覽》 (1581) | its 十二宮諸星生尅制化論, 「宮分各有所屬」, the twelve stated whole; added 2026-12-25 |
| `huoling: hour` | 《中國絕學》第六冊 pp. 405–408 (1986) | the count whole, in four diagrams, in the volume's own plotting chapters |

**`daxian: ming` is computed, since 2026-10-07.** One rule serves both values
for the age and the direction — the bureau's number, 陽男陰女 forward and
陰男陽女 back — and the palace the first decade stands in is the whole of what
they part over: the 命宮 itself under this value, the palace beside it under
`daxian: adjacent`. The engine was held to what each witness prints. For the
捷覽, a 命宮 at 子 under 金四局: 子 opens at four and 丑 holds fourteen walking
forward, 亥 holds fourteen walking back. For the manual, a 水二局: 命 2–11 ·
父 12–21 · 福 22–31 forward, 命 2–11 · 兄 12–21 · 妻 22–31 back. The births
those tests lay were chosen to land on those boards; neither text gives a
date. Its row is rung 2: two independent texts, four centuries apart, carrying
one reading.

**`huoling: hour` is computed, since 2026-10-07, and whose it is was read on
the plate first.** Sheets 209 to 211 of the file, printed pp. 404–409, read
2026-10-07. The count stands under a heading of its own, ❹【火星（炎星）、
鈴星】, which opens 「火、鈴之排盤，先依生年支分成四類（如左四圖），再以各圖配合
生時定出火、鈴的宮位」 and then gives a diagram and a rule to each group:

| Year | 火星 from | 鈴星 from | The page says |
|---|---|---|---|
| 子 辰 申 | 寅 | 戌 | p. 405, 「由寅宮起子時…由戌宮起子時」 |
| 丑 巳 酉 | 卯 | 戌 | p. 406, 「由卯宮起子時，順行一宮加一時辰，……數到生時之宮位安火星。由戌宮起子時…安鈴星。火星，一定在鈴星的前五宮位上」 |
| 寅 午 戌 | 丑 | 卯 | p. 407, 「由丑宮起子時，順行數到生時之宮安火星。由卯宮起子時，順行數到生時之宮安鈴星。鈴星，一定在火星的前二宮位上」 |
| 卯 未 亥 | 酉 | 戌 | p. 408, 「由戌宮起子時，順行數到生時之宮安鈴星。由酉宮起子時，順行數到生時之宮安火星」 |

The eight seats are `HUOLING`'s, which is 《全書》's table: the two readings
share every one and part on the count alone. A band of shadow lies across the
foot of pp. 405 and 408 on this scan; the rule on each is legible through it
and the diagram above it is clear, and the closing sentence of p. 408 — how
far apart the two stars stand — is the one clause not read.

**Whose it is.** The volume's 本書特點, its p. 1, says what the chapters are:
「第三書內第一、二篇所敍的排盤方式是專爲初學者及不會掌中排盤的讀者所編排的」.
So the count is taught in 斗數特例命譜, the third of the three books bound
here, as the way a board is plotted, by the compiler of the set and in his own
voice. No school is named for it on those pages, and none is claimed here: the
value is held by that manual, which is what the declaration says.

**And it was run against what runs.** `iztro` over 734 births from 1930 to
2020, at four hours none of which is 子: both stars fall in the reference's
palace in every one under `huoling: hour`, and in none under `huoling: fixed`
— which is the quarter-agreement the comparison above recorded, seen from the
other side, since a sample with no 子 hour has no hour offset of zero in it.
Two further births were left out because the two engines seat 紫微 apart for
them, which is a matter of the calendar and not of these stars. The row is
rung 1 for that run, on one manual's rule.

**A print of 1581 states two of these before any manual**, read 2026-12-29: 「壬梁紫左
武」, which is now named among the holders, and 火星 and 鈴星 counted on by the hour. § "The 114 charts of 卷之六, and what the
捷覽 states for the same seats" has both, and where the second parts by a seat.

**These values are not yet attributed, which is a state and is said.**
`palacePhase: branch`: the 《全書》 works 寅 alone, which both values give as wood.
`yearBoundary: chunjie` and `yearBoundary: lichun`: the book says nothing
either way, the default is the reckoning its own month and day are counted in,
and that it is also the reference's setting makes it nobody's teaching.
`leapMonth: current` and `leapMonth: split`: one is what a program computes
and a program is not a witness; no text on the shelf states either.

**Recorded, with no parameter.**

- **解神 placed off the month.** The book places it off the birth year; what
  boards drawn by modern software carry under the name is a star placed off
  the month. **A manual on the shelf states the second whole**, read on the
  plate 2026-10-07: 《中國絕學》第六冊 p. 399, in the plotting chapters that
  carry `huoling: hour` — 「解神：由申宮起1月、2月，順行陽地支之宮位，每宮安連
  續之兩月（即1、2月在申，3、4月在戌……），數到生月之宮安解神」, with a diagram
  running 申 · 戌 · 子 · 寅 · 辰 · 午, two months to each. So it is no longer
  for want of a text that the row reads `recorded`. **Decided 2026-10-07: they are two
  stars and the board keeps its book's.** A run against `iztro` over 366
  births settles what the two are to each other: that reference carries a 年解
  and a 解神 on one board, the book's rule lands on its 年解 in every one of
  the 366 and the manual's rule on its 解神 in every one, and the two names
  agree in 60. So the star this engine calls 解神 is the one modern boards
  call 年解, and the 10 % agreement this register recorded was two stars
  compared under one name. A program is not a witness and this is not one: it
  checks both transcriptions, and shows the practice keeps the two side by
  side rather than choosing between them. No parameter is declared, since no
  text sets one against the other, and no star is added, since the board
  carries what its book places. The collision is said where a caller reads —
  in `docs/agent-prompt.md` and in the tool's description — on the ground the
  book's 天空 is kept under its name beside the other transmission's 地空.
- **The stars 卷二 does not place**, which modern boards carry: 恩光, 天貴,
  天官, 天福, 咸池, 孤辰, 寡宿, 華蓋, 破碎, 天才, 天壽, 天廚, the year-branch
  大耗 and a 地空 distinct from this book's 天空. Recorded until a manual
  states their placement.
- **王亭之's table at 戊, 庚 and 壬**, named by the 中州派 manual and unread. The six
  volumes sold as his 《紫微斗數全集》 (`texts/ziwei/wangtingzhi-quanji/`) are no
  witness of it: the preface of the first is by an unnamed practitioner who
  names other teachers, the third calls itself 北派, and the verse at pp. 47–48
  of the first is the common one, 「庚日武陰同」 and 「壬梁紫左武」, which is
  `sihua: zuofu`. Its leaves on placing the board, where they were read, state no
  rule for a leap month. Last checked 2026-12-24.
- **李子陽's table prints `sihua: zuofu` whole**, read on the plate 2026-12-24.
  《洛陽易源獨步四化紫微斗數飛星步天通會一四四訣》, the first of the four works of
  《中國絕學》第五冊, sheet 14, p. 22, its preface dated 民國七十四年 (1985) and
  naming 蔡明宏 as the teacher. Forty cells, and every one is this engine's under
  that value (甲's 祿 is cut 「庚貞」, a slip for 廉貞, which 丙 has right): 壬
  梁紫輔武, 庚 日武陰同, 戊 貪陰右機. Page 23 calls it 「本門正宗
  四化」 and lists what 「其他門派」 have, naming none of them: 戊 太陽化科, 庚
  天府化科, 庚 天同化科 太陰化忌, 庚 天相化科, 壬 天府化科. So it is a third
  line for the cell and no holder for any other.

**Declared and computed since 2026-10-07, as `sihua: tianxiang`.** 庚's 忌 to
天相, which the 占驗派 material of 《中國絕學》第七冊 prints at its p. 252: a reading held by a named line, moving one cell,
which is what `sihua: zuofu` is. The swap of 太陰 and 天同 between the two
editions of 《全書》 at the same stem is a different thing and stays where it
is: two copies of one work, settled in the register.

**The 十八飛星 transmission is not in this account.** It is another board
under the same title, with eighteen stars and no 五行局, and what it owes is a
board of its own rather than a value on this one.

### What is not here

**What the second edition confirmed rather than changed**: the 大限 opening in
the palace beside the 命宮 (it drops the words 順行 and 逆行 and keeps
「從命前一宮起 是父母宮」, which is the half that decides where the run opens);
the leap month counted as the month after; 大耗 where the first witness prints
天耗; and 封誥 counted from 寅, where the first witness garbles the line to
「由寅起宮子順數」 and the second notes the transposition and fixes it. The
**starting age of the 大限 is still nowhere stated as a sentence** — not in
either edition, and not in the Ming 南陽堂 block, whose 安大限訣 is two lines
long and gives the palace the run opens in and nothing else. It is carried only
by the opening words of the bureau verses, and remains induced. What the block
changed is that the series those words make is now complete and printed —
二歲行 · 三歲遊 · 四歲花 · 五歲居 · 六歲奇, where both transcriptions break it at
土五 — so the induction has five instances instead of four and still has no
sentence. The reading is above, in the adjudicator's section.

The **flow-year layer** — 流祿, 流羊, 流陀, 喪門, 白虎, 吊客, 官府, 斗君, the
天德 and 月德, the 飛天三殺 — is placement 卷二 states, and it is postponed
rather than refused. Its subject is a year laid on a person, and what such a
thing would be handed over *for* has not been designed. That is phase 20's
ground, and it is a debt.

The **格局 catalogues of 卷一** (定富局, 定貴局, 定貧賤局, 定雜局) define their
patterns precisely enough to compute — 「財蔭夾印 相守命武梁來夾是也」 — and
could travel as `Pattern`s do. Not yet.

The **fu poems of 卷一, the per-palace star readings of 卷二 and the grading
doctrine of 卷三** are declined entirely, on the ground 《果老星宗》 is declined
on: they are prose-verdict doctrine, and a verdict arriving inside an English
gloss is a verdict nothing can test. What travels from this book toward meaning
is what it *names and weighs in one line* — a brightness grade, a
transformation — which is the ground `Pattern.valence` stands on.

The **stars with no rule in 卷二** are absent rather than blank: 恩光, 天貴,
天官, 天福, 咸池, 孤辰, 寡宿, 華蓋, 破碎, 天才, 天壽, 天廚, the year-branch
大耗, and a 地空 distinct from this text's 天空. Modern boards carry them. This
one carries what its book places.

Three of that list — 天貴, 天福, 天壽 — **do have a rule, in the other
transmission**, where they are three of the twelve counted from 未 off the year
branch. That is not a rule this board can borrow: it is stated for a ring of
eighteen that has no 天府 and no bureau, and lifting three names out of it onto
《全書》's fourteen would be the graft refused two paragraphs up, made smaller.
The same reading settles where the missing 地空 comes from. The 1986 editor of
the 全集 notes, in his own voice and not the Ming text's, that 天空 there is
「駕前一位」 — one palace past 太歲, off the year — while 地空 is counted off
the birth hour, and that 俗本 print the second under the first's name. 《全書》
counts its 天空 back from 亥 by the hour, which is to say that the star this
engine calls 天空 is the star that transmission calls 地空. The engine follows
its own book and keeps the name its own book gives; the collision is recorded
because a reader holding the other kind of chart will otherwise think one of
the two is wrong.

The **子時 passage** of 卷三 divides the hour — 「如子時有十刻，上午刻屬昨夜亥
時，下午刻屬今日子時」 — but 上午刻 must be 上五刻, the OCR is corrupt at the
character that carries the arithmetic, and 「屬昨夜亥時」 is doctrinally odd as
printed. The engine takes the plain hour and the day boundary its own
calendrical layer settles. Recorded as a passage read and not used.

---

## What is refused, and why

**Each row gives its reason as it stood on the day the row was last read**,
and the date is in the row. Where one invokes two agreeing witnesses as the
bar a value has not met, it is waiting to be re-read under § "The standard,
stated once", and it is re-read when its value is taken up — an entry is
reopened, never quietly rewritten.

| | Reason |
|---|---|
| the 統宗's 六親 mapping | one late compilation, and it is interpretation from the first character |
| counting the 泊宮 through the palaces | 《遁甲演義》 states it in four characters that admit two readings |
| the month pillar a 春節 almanac prints | 五虎遁 reads the year stem, so `chunjie` moves the month with the year and reports a pillar no lichun almanac carries. Whether an almanac counting by the lunar new year prints that one or the solar one, no source consulted says. The rule is applied as stated and the consequence is pinned by a test, so that changing it has to be deliberate |
| the other cells of 十干克應 | **No longer refused: computed since 2026-10-16**, as `stemPairs: jinhan`, and since 2026-10-25 as `stemPairs: xianji`, each a line's own table; the default lays only what two lines name alike. What follows is the reason as it stood: complete tables exist but each is a single uncited source; two are needed |
| 飛盤 | a whole family. `OPTION_NOT_IMPLEMENTED`. **Computed since 2026-11-05, on 《奇門法竅》**, which states the flight of the stars, the 儀 and the gates, draws 36 boards on it and tabulates its 1080 hours: this row is no longer a refusal, and what follows was written before that reading — § "《奇門法竅》: the hour board flown whole, stated, drawn and tabulated". **Read on the plate on 2026-11-05, the 年家 and the 月家 are turned, in both holders** (「逐年干轉」 and 「逐地下月干轉」 in 《遁甲演義》, 「即以天盤直符加之」 in the 統宗), and the enumeration this row quotes as the month's is 又一本遁月奇法's, a variant copy's method that flies the months' 干支 to place the 奇: § "年家 and 月家 on the plate: the heaven plate is turned". So `plate` is separable from `system` for those two, and what follows was written before that reading. The 年家, 月家 and 日家 boards 《遁甲演義》 states are flown, not turned. **That now has its second witness**: 《奇門遁甲統宗》卷二, printed also as 《御定奇門寶鑑》卷二 and again in 《遁甲集成》第四冊, turns the hour board — 「即以天盤直符加於此宮」 — and flies the others in the same juan, 「順飛九宮」 for the day board's stars and an enumeration for the month's that runs 離九 · 坎一 · 坤二 · 震三 · 巽四 · **中五** · 乾六 · 兌七 · 艮八, which is the Luoshu order through the centre and not a ring of eight. Its day gates 「三日順轉一宮，不入中五」, which is 遁甲演義's 「飛八方，不入中五」 for the same family. So the pairing of the two parameters is stated and no longer inferred; what neither text supplies is a lineage holding one of the competing 三元 readings. **The work whose name most invites being read as this one is not this board at all.** 《諸葛武侯行兵遁甲金函玉鏡》, six 卷 in 故宮珍本叢刊 第427冊 from its p. 251, lays nine stars per day — 「假如甲子日巳上起太乙」, and its diagrams name 太乙, 攝提, 軒轅, 招搖 and 咸池 — where this board's nine are 天蓬 through 天英 turned with the 值符, and what stands beside them is an hour table grading the twelve hours 黃道 and 黑道 by the day gods. **That reading is now one step too long.** 《奇門遁甲秘笈大全》 prints those same nine — 太乙, 攝提, 軒轅, 招搖, 天符, 青龍, 咸池, 太陰, 天乙, from 甲子 at 艮, one palace a day — inside a section headed 日家九星歌訣, and 統宗卷二's day family gives the identical start and motion under the names 天蓬 and 天芮. So this is a candidate witness for `system: rijia` rather than a foreign art. What it is not is a witness for the hour board, which is what this row exists to prevent somebody assuming. **A second recension of that work is now on the shelf and it collates**: 《金函玉鏡奇門遁甲秘笈全書》, 中州古籍 1996 off the 1914 lithograph, 二十八卷, carries the 秘笈大全's 日家 run heading for heading — 日家奇門歌訣 · 八門三奇出行定局 · 日家九星歌訣 · 天八門逐日出行訣 — so the nine stars are not one copyist's leaf. The volume held is the 上冊 and stops at p. 354, where every one of those headings falls past it; the chapters are named on a 目錄 and not read. Surveyed and three leaves read on the plate 2026-08-28; the 秘笈大全 comparison 2026-09-08; the 金函玉鏡 目錄 2026-09-09 **And a Kangxi manuscript flies half the hour board.** 《奇門遁甲折衷》 ([清] 甘國壁) argues 九星飛布不用旋轉 beside 八門旋轉不用飛布, quotes 《極深研幾賦》 for 「星有九必當飛九宮，門有八只可行八面」, and names the party holding the turn — 顧陵岡池本理, the 統宗 line this shelf's other witnesses belong to. It is the first text here that flies the hour board's stars and 儀, and it turns that board's gates, so it is a third arrangement rather than this value; one witness declares nothing and the value is where it was. See the 折衷 section. Read on the plate 2026-09-10. **And the one passage on this shelf that put 飛 and the hour board's nine stars in one place turns out not to lay a board.** 《奇門探索錄》卷三 pp. 33–35, read whole: the 九星轉運歌's 換星不換時 is the work's own account of itself, and its 按 settles it — 「至九星轉運，陽用飛星，陰用伏宮退一法，不過看日前日後於何年月值吉凶生旺者，與都天輔甲不同，不可錯用」 — so it reads a year and a month off a chart already standing. The same chapter's 起訣 does lay a board by flying, and on the hour, but it is a 符經 hand-reckoning carrying 六親, a 身位, twelve 青龍 and three 元 of 值符 stars, which its own 按 measures against 太乙 — a flying hour system and not this board's 起例. See the 探索錄 section. Read on the plate 2026-09-10 |
| 日家 · 月家 · 年家 | **No longer refused: computed**, `system: rijia` since 2026-10-07, `nianjia` since 2026-11-05 and `yuejia` since 2026-11-08. What follows is the reason as it stood. 《遁甲演義》卷一 states all three entire, and they are 飛盤 where the 時家 is 轉盤, so the two parameters move together. The second witness has since arrived — 《遁甲集成》第三冊 — and it puts the 年家's three 元 on palaces 一, 七 and 四 where 遁甲演義 puts them on 一, 四 and 七. Two witnesses disagreeing is neither of the two things the standard accepts, so this is refused on a reading and no longer for want of one. **A third has since arrived and it does not settle it either.** 《御定奇門寶鑑》卷二 states all three families with a worked example and puts the 年家's three 元 on 一, 四 and 七 — two to one for 遁甲演義 — and then prints three competing day methods and two 又一本 variants beside them, and its compiler writes 「諸說紛紜，全無定見。恐是後人附會穿鑿，於理皆有未通，於法皆有不順。姑錄之以俟選擇之用，非奇門所急也」. What blocks the value is now a plural transmission that its own best witness disowns, not a single contradicting table. **The third witness has since turned out to be the second's text**: that juan is 《奇門遁甲統宗》卷二, on this shelf four times, so the count is two works and not three. Against it, 《遁甲釋要》 (徐昂, 1939) reads the older recension arithmetically and prints 一四七 as a phrase — 「分值一四七諸局」 — while naming the 月家's 一七四 as 陽遁 局, which is the polarity's second witness. And the day family carries a divergence of its own: 遁甲釋要 restarts its series from 坎 at 癸亥 where 《奇門探索錄》 anchors the direction on the solstices. See the 年命 section. **The 月家's polarity has since been read on the base text and it goes the other way.** 《遁甲演義》卷一 prints 「俱逆布六儀。順布三奇」 on the 四庫 facsimile, as does the 遁甲釋要's own base text and the 維基文庫 copy; 徐昂's 「昂按順逆二字誤倒」 is conjecture on a premise the text does not give, and 統宗卷二 「用陰遁一局」 and 張志春 both make the month 陰遁. So the 陽遁 reading is a lone parenthesis and not the second witness this file once counted. **And the day family is two boards**: 《日家奇門》 (鮮紅草, 1998) gives all sixty 干支 in both 遁, gates three days to a palace without the centre and the 太乙 nine one palace a day through it — 120 charts, a bench rather than a lineage, so the value stays refused and its tables stop being out of reach. **And the work that table names as its source has been read on the plate**: 《金函玉鏡》下冊 卷十八 p. 372 prints the 九星 訣 with six decade anchors that check its motion, and 卷二十 p. 413 states the anchor in verse — 「冬至艮宮夏坤地，命起甲子順逆行」 — which is a third witness for the solstices against 遁甲釋要's 癸亥. Read 2026-09-09 **And the 一七四 reading has a second copy, older than the first.** 《御定奇門大全》卷二十九, 奇門古本's 論三元甲子, prints the 集成's epoch chain under the same three numbers and works 順治五年 on it, which the hour board's 起例 reproduces: one line in two copies and not two lines, so nothing moves. See § "《御定奇門大全》卷二十八–三十二". Read 2026-10-17 |
| 寄宮 `dun` | **No longer refused: computed since 2026-10-07**, as one of five readings of where the centre lodges, each declared for what its text says — see § "The 折衷 on the plate, chapter by chapter". What follows is the reading as it stood, left as it was written. the parameter exists and the second value is refused rather than guessed. The first witness searched for it does not know it: 《圖解奇門遁甲大全》 states the lodging with no condition on it — 「中宮無位：無論是奇門遁甲圓盤還是方盤，中五宮都無位，所以在中五宮的星和門都寄於坤二宮」 — and then applies it inside 陰遁, in a passage it quotes rather than writes: 「假令陰七局，甲己之日丙寅時 … 值使在五宮寄二宮西南」. A witness that lodges the 值使 in 坤二 in a yin board is evidence for `kun` and none at all for the divergence, which still has no text. Read on the plate 2026-08-27. **A transmitted text has since said the same thing, which is what that row was missing.** 《遁甲符應經》, in 《遁甲集成》第三冊 at its p. 1137 — a volume attribution the series' own 總目錄 contests, see the 奇門 section — derives the lodging from the 洛書 in one clause — 「以靈龜出洛，戴九履一，左三右七，二四為肩，六八為足，五在中央者，土火之子、金之母，**所寄理於西南坤之位也**」 — with no condition on the 遁 and no second position named anywhere near it. So `kun` no longer stands on a divulgation alone, and `dun` is still what nobody states. Read on the plate at 400 dpi 2026-08-28. **And a yin board has since been read with 坤's gate printed in it**: 《奇門遁甲金鏡寶鑑》's 陰遁一局起門訣 names the 直使 of all six decades and gives the centre's — 甲寅癸 — 「死門 甲寅五」, where `dun` would give it 艮八's 生門. That is the first witness for `kun` that is a board rather than a rule, and it is a yin one, which is the half `dun` would change. Read on the plate at 600 dpi 2026-08-28. **And `dun` is no longer what nobody states.** 《御定奇門寶鑑》卷二 起例 prints 「陽遁陰遁俱寄坤宮。一本陰遁寄艮」 — the shipped reading for both dun without a condition, and the refused one named beside it. It does not move the value: 一本 flags a variant copy, and `CLAUDE.md` settles a recension in the register rather than naming a parameter value for it. What it settles is that the 艮 reading is transmitted and that an imperial compiler chose against it. The same juan lodges the centre a second time inside the laying — 「甲辰在中宮，寄於坤二，天禽為本旬直符，死門為本旬直使」 — which is also the counter-witness to 《金鏡寶鑑》's palace 5. Read on the plate at 600 dpi 2026-08-28. **And the same work argues both readings at length, in a section nobody had opened.** 釋虛中合宮, in the 釋義四十四則 of 卷一 — 御定 series p. 7, 遁甲集成 第四冊 series pp. 1733–1734 — derives 坤二 from the 五行 turning left through the five directions, then gives the variant with a derivation of its own: 「一本：陽局中五寄於二，陰局中五合於八。先天巽以一陰生於西南，震以一陽生於東北。冬至一陽生於陰之極，故用陽局而以中五寄坤以始其陰氣；夏至一陰生於陽之極，故用陰局而以中五寄震以復其陽氣」 — 震 being 先天's occupant of the 東北 seat 卷二's note calls 艮. Then the compiler decides: 「其說於理尤為周備，但本多從前說，故遵之」. He judges the two-board lodging the sounder and keeps 坤 for both because the **copies** mostly read that way, which is why the value does not move: 本 is an edition and not a lineage, and an edition can only be preferred. Read on both plates at 600 dpi 2026-08-31 **And a named author argues it down.** 《奇門遁甲折衷》, quoting 《三才發秘》, prints both values in one sentence with their derivations — 「有獨寄於坤宮者，以取坤位為土位之義；有分陰陽而寄於坤艮兩宮者，以艮為陽土，陽遁寄之，又取火土長生在寅之義；坤為陰土，陰遁寄之，又取水土長生在申之義」 — and rejects the pair of them for a lodging that walks all eight palaces three terms at a time. So `dun` is stated a second time and held by nobody, which is what this row has been short of; and 折衷 names 顧陵岡池本理 for `kun`, which is the first attribution the shipped value has. Read on the plate 2026-09-10 |
| 六壬 `yuejiang` `jieqi` · `true` | the 四庫 verse's own table turns the general at the 中氣, both references read it so, and two further transmitted witnesses say it in words — 陳公獻's 增注 to the 《心印賦》 and 《六壬視斯》's 「中氣後過宮」. **The first of those has since been read on the plate and it says it entire**, not in passing: 「以月將加占時之上。月將即日宿太陽也」, and then twelve months enumerated — 正月雨水後日躔娵訾之次入亥宮乃登明將, 二月春分入戌乃河魁, 三月穀雨入酉乃從魁, 四月小滿入申乃傳送, 五月夏至入未乃小吉, 六月大暑入午乃勝光, 七月處暑入巳乃太乙, 八月秋分入辰乃天罡, 九月霜降入卯乃太衝, 十月小雪入寅乃功曹, 十一月冬至入丑乃大吉, 十二月大寒入子乃神后. Twelve 中氣 and not one 節氣, with the 次, the palace and the general's name beside each, which is an enumeration that checks itself against its own order. It is the same witness rather than a new one — the same man, in his own 增注 — and what changed is that it is now a complete procedure on this shelf instead of a phrase cited from elsewhere. Read on the plate 2026-08-27. 《大六壬精解》 prints the 節 and the 氣 of every month side by side, which pins what `jieqi` would be without endorsing it. Nothing yet states it. **`true` is no longer refused: computed since 2026-12-24** on 《景祐六壬神定經》. See the 六壬 section |
| 六壬 `zhouye` `solar` | the divergence is transmitted and the rule is not: 《大六壬精解》 p. 26 gives the branch division with a worked example and then says 「古來亦有更嚴格地准星之出沒或日之出沒而分晝夜者」. That names no text, works no example, and bundles 星之出沒 with 日之出沒 as one option, which they are not. Refused for want of a procedure rather than for want of a school. **《大六壬心鏡》 gives one for the stars**, 「每以星沒為旦，星出為暮」, read 2026-12-24, which is not sunrise. `OPTION_NOT_IMPLEMENTED` |
| the 涉害 復等 clause | **No longer dropped: applied under every value of `shehai`.** It had moved no board while a count of the engine's own decided inside the grade. See § "The 720 boards, read in two works" |
| 二十八宿值日's 宜忌 | 《協紀辨方書》卷三十六 辨訛 rejects the lodge-day selection outright as an import: 來自西域, 並不可從. The count may still travel; the doctrine attached to it may not, and the epoch takes its warrant elsewhere |
| the 宜忌 of the twelve officers | the largest thing in the 協紀 and the clearest refusal here: 宜 and 忌 are advice — ordering days, dating an act — which is `purposes.ts`'s line in a second place |
| the verse's clause order in 涉害 | **No longer refused: a parameter since 2026-10-30**, `shehai: palace` or `depth`, each held by a named work — see § "The order of 涉害 and what it counts, read on the plate". What follows is the reason as it stood, left as it was written. 「孟深仲淺季當休」 read as evaluation order scores 98.19 % where the grouping this engine uses scores 99.58 %. Both references take the deeper 季; the divergence is recorded rather than resolved by preference |
| 紫氣's degree | **No longer refused: given since 2026-12-29**, by the count of either of two calendars, § "紫氣 as two calendars counted it". What follows is the reason as it stood, left as it was written. the body itself is placed, by default, under `ziqi: yinianyisu`; what nothing supplies is a position finer than a palace. **Each half of that placement is one witness.** 《張果星宗》 and the 三辰通載 section the register used to count beside it are one work, read on the plate 2026-09-01, and that work's 總論 gives twenty-nine years where its 算法 gives twenty-eight; the anchor is 《星度指南》's single 1886 chart, good to a palace. Nothing weighs 紫氣's own constant, its two checkable siblings in the same table erring by 0.01 % and 0.11 %. Both halves are rung 5, which is a grade written down rather than a body withheld — the refusal is the degree alone, and the type carries it: 紫氣 arrives as a `PalacePlacement`. See the 四餘 section |
| 七政四餘 `xiudu` `shixian` · `shoushi` | **Neither is refused any longer: both are computed**, `shoushi` on 《授時曆故》's table and its own method — § "The frame, which is twenty-eight stars and not a table" — and `shixian` on the Qing office's two catalogues, since 2026-12-30 — § "The lodges of three Qing almanacs, and the star that opens 奎". What follows is the reason as it stood for both. The boundaries are taken from the 距星 themselves, so no epoch is chosen. The two 曆 tables are declared and refused until one arrives with an epoch that can be cited, and 《曆法通志》's complete eight-曆 table does not. **《授時曆故》 does**: 至元辛巳, said by the work, with the whole 黃道宿次 in its 卷二 and the text's own rule for carrying it — 「依赤道及冬至歲差所在算定 … 各得當時宿度」. So `shoushi` is refused now for a different reason, and a narrower one: **the table checks itself** — the four quadrant sums close against their entries, and against each other on 365.2575, the 曆's own 周天分 — so what is left is transcribing the remaining cells at a resolution that settles them, and giving the option an epoch as well as a table, because the source makes its numbers a function of a moment. `shixian` has an epoch in print since 2026-12-24, 1844, in a catalogue not yet transcribed. See the frame section |
| 七政四餘 `minggong` `ascendant` | 立命 by 加時 is what the texts state and gives a palace. The rising degree is a second method, not a sharper reading of the first. `OPTION_NOT_IMPLEMENTED` |
| 七政四餘 `gong` `ci` | **No longer refused: computed since 2026-11-06**, on the second copy of the 授時 宿度過宮 wheel, the 《張果星宗》's 度數所在過宮圖, and on the user's word. Each palace opens at the table's lodge and degree, counted in whichever frame `xiudu` lays. See § "《星學大成》卷三 起大限's figures, and the 張果星宗's tables of the limits and the 量天尺". What follows is the reason as it stood, left as it was written: the table is on the shelf since 2026-10-08, 《星學大成》卷一's 宿度過宮之圖 in the 授時 frame, with three of its twelve cells miscopied and bounded by the table's own symmetry. Refused still, for those three and for the work's 起例 being unread |
| 留 | a station is a threshold on the daily motion and no source consulted states one. The speed travels in the output instead |
| 紫微斗數 `huoling` `hour` | **No longer refused: computed since 2026-10-07.** The standard this row turned on no longer asks two transmitted witnesses of a value held by a line; the manual it names was read again for whose the reading is — see § "Whose each value of a 紫微斗數 board is". What follows is the reading as it stood, left as it was written. the widespread practice counts 火星 and 鈴星 on from the year's seats by the birth hour. No verse in 卷二 does, and agreement with a reference that does falls to exactly the quarter of a sample whose hour offset is zero. **It now has a witness and it is the wrong kind**: 《中國絕學》第六冊 p. 406 prints it whole — 「年支爲丑、巳、酉時：由卯宮起子時，順行一宮加一時辰，……數到生時之宮位安火星。由戌宮起子時，……安鈴星」 — with a diagram of the count. What that settles is how narrow the divergence is: 丑巳酉 seats 火星 on 卯 and 鈴星 on 戌 in the manual and in `HUOLING` alike, so the two readings share every seat and part only on whether the hour is counted on from it. A 1986 school manual is one modern witness where the standard asks for two transmitted ones, so the value stays refused with `OPTION_NOT_IMPLEMENTED` — but not any longer for want of anybody stating it. Read on the plate 2026-08-27. **A third transmitted recension has since been asked and is silent too**: the Ming 南陽堂 block's 安火鈴二星訣 gives the four seats and stops. Silence is not a statement — both readings share the seats — so what this adds is that nobody transmitted the count, in three recensions now instead of two. Read on the plate 2026-08-28 |
| 紫微斗數 `leapMonth` `current` · `split` | 「凡有閏月俱要依此為例」 counts a leap month as the one after it. The other two readings are other schools' and neither is in this book |
| 紫微斗數 `daxian` `ming` | **No longer refused: computed since 2026-10-07.** The standard this row turned on no longer asks two agreeing witnesses of a value held by a line, and this one has two — see § "Whose each value of a 紫微斗數 board is". What follows is the reading as it stood, left as it was written. 「陽男陰女從命前一宮起順行 是父母宮」 opens the run *beside* the 命宮, in both copies verbatim, and the Ming 南陽堂 block's 安大限訣 is those two lines and no age. The 十八飛星 transmission opens in the 命宮 with a flat ten years on a board with **no 五行局**, so it inherits no starting age and is not the variant this parameter names. **The variant — the 命宮 *and* the bureau's age — is now transmitted**: 《紫微斗數捷覽》 (明刊孤本, 1581), 定大限訣, states it on a board with a 五行局 and works it in both directions off one birth — 「凡命俱以命宮爲主，假如陽男陰女命立子宮，屬金四局，即在子宮起四歲，順行，丑宮爲十四，每十年過一宮」. That retires the argument this row used to turn on, which was that the two halves had never travelled together and the value was a graft; what it does not retire is the count, one transmitted witness where the standard asks for two or for one that checks itself, and an example worked twice off one birth is not that check. Read on the plate 2026-09-10. The modern witness beside it is **《中國絕學》第六冊 p. 437**, which prints it as a procedure and then as two charts: 「由命宮起大限（水二局爲2〜11歲、木三局爲3〜12歲、金四局爲4〜13歲、火六局爲6〜15歲、……）以陽男陰女順行、陰男陽女逆行之方向」, and beside it a 水二局 board drawn twice, 命 2–11 · 父 12–21 · 福 22–31 forward and 命 2–11 · 兄 12–21 · 妻 22–31 back. The rule, its enumeration and both drawings agree with each other, which is internal consistency and not the self-check rung 4 asks for. Refused, and no longer for want of a text or for want of a transmission. Read on the plate 2026-08-27 |
| 紫微斗數 `sihua` | **No longer refused**: `zuofu` and `tianxiang` are computed beside `quanshu`, the second since 2026-10-07. What follows is the reason as it stood. One value, and the divergent lineage now has a name without having a text. A 中州派 manual on the shelf reports that it is **王亭之's branch** that departs from the received table at 戊, 庚 and 壬, and names what it rests on — 『紫微星訣』, unpublished. That manual's *own* table agrees with this book at 戊 and 庚 and parts from it at 壬 alone (科 to 左輔, not 天府), so the three-stem table that would be the second value is still unread. A lineage named is not yet a lineage read: the `tongzong` precedent holds, and what would overturn it is now a findable book rather than a rumour. **A second book now uses the departing cells, it uses both sides of one of them, and it names which school each side is.** 《中國絕學》第七冊 (斗數秘儀四化飛伏斷訣 · 占驗派、南派、北派, 方外人, 臺北金林文化 1986) prints 「大限之疾厄爲庚，天相化忌」 at its p. 252 and 「（流日的）庚天同化忌入夫妻」 at its p. 四—二一〇, with a diagram — 庚's 忌 to 天相 in one part and to 天同, this book's own value, in another. The volume is an anthology and says so on its cover — 斗數秘儀四化飛伏斷訣 · 占驗派 · 南派 · 北派, 京洋圖書股份有限公司 — so that is a divergence between the lineages it collects and not a slip. **Which part is whose has been read off the plates**, because the parts number their own pages: the run carrying 天相 is the plain-numbered one, at its p. 252, under a 【占驗派】 heading, while both of the others are printed 四—一八二 and 四—二一〇, inside a part that opens on a title page of its own — 《紫微斗數 北派》, 恭鑑老人 著. So 庚's 忌 goes to 天相 in the 占驗派 material and to 天同, this book's value, in 北派's, and 壬's 科 goes to 左輔 in 北派's. At 壬, 北派 puts 科 on 左輔 with the 中州派 manual and against this book's 天府 — 「干壬左輔化科入戌照辰」 and 「壬武曲化忌在亥」, p. 四—一八二. **That one is checkable and it checks.** 左輔 is placed from the lunar month alone, 辰 forward, so a 七月 birth puts it in 戌 with no day given; 天府 needs the day, through 紫微 and the 五行局, and the example gives a year, a month and an hour and no day. The worked example is decidable only on the reading it states. **And 北派's table has since been read across six stems and it is this book's table with that one cell moved** — see 「天府 taking 化科 at 壬」 above — which is what closes the question this parameter was opened for. The second value of `sihua` was conceived as a lineage's own ten stems; what the shelf supports is one cell, twice, from two modern schools, against a received reading both editions and the Ming 南陽堂 block carry. Read on the plate 2026-08-27. **That was written down as «not a value to declare», and the criterion has since been corrected rather than the evidence.** Completeness was standing in for the test this project actually states: the board changes at 壬, two practitioners hold opposite sides, and how much of the table they part over is not one of the three questions. So `sihua: zuofu` is declared and computed — named for the cell and not for either school, since two of them hold it and neither's ten stems are here — a value named for the cell rather than for a
school, which is what `yuan: futou` used to be cited as the precedent for. That
precedent has since been withdrawn as an argument for naming and kept as a
warning: `yuan` named a rule and the rule turned out to be a school boundary.
See "The method that was two methods". What a value named for a school must show is in `docs/parameters.md`; what this row already shows is all of it bar the naming. 2026-08-29 |
| the 流年 layer of 紫微斗數 | placement 卷二 states, postponed rather than refused: its subject is a year laid on a person, and what that would be handed over for has not been designed |
| the per-palace readings and fu of 紫微斗數全書 | prose-verdict doctrine, declined on the ground 《果老星宗》 is declined on. What is carried is what the book names and weighs in one line: a brightness grade, a transformation |

`bigfishmarquis-qimen` implements 茅山, 置閏 and all four systems, and is
therefore a candidate reference for several of these. It is five months old
with four commits at the time of writing, which is why nothing here leans on
it alone.

---

## The standard, stated once

A source is usable here when it is **complete** for what it covers,
**unambiguous**, **interrogable in bulk**, **independent** of the sources this
engine already uses, **declared** as to school, **citable**, and **stable**.

**What a transmitted quantity asserts is who carries it and how well it was
transcribed.** These arts are branched and layered as far back as their texts
reach, so no comparison of witnesses recovers one rule standing behind them,
and none is attempted here. A quantity read off a text says «this line carries
it, and here it is transcribed». The engine presents a quantity as *the* answer
only where it was measured or derived — rungs 0, 1 and 3 of
[`notes.md`](notes.md) — and a line with a single witness is the ordinary case
and not a deficiency.

**Two independent sources agreeing is a check and not a threshold.** Each
tests the other's transcription, which is what rung 2 records. It does not
make the reading the art's own, and no quantity waits on it to be carried.

**Where two sources part, each is a reading.** The divergence becomes an
explicit parameter with a declared default where each side can be attributed,
or it is recorded and the absence is written down. It is never resolved by
preference. Two *works* parting are two readings; two copies of one work
parting are not, and [`parameters.md`](parameters.md) § "What is not a
parameter" says what becomes of those.

**A link is not the evidence; the extract is.** Every passage this file leans
on is quoted here in full, because a wiki page can be edited or deleted — one
ctext chapter already answers 該資料已刪除 under its other URL. The links are a
courtesy to a reader who wants the surrounding text, and where the source is
Wikisource one of them is an `oldid`, which names the revision that was read
and cannot change under it. Where a printed edition was consulted, **that** is
the citation: an edition and a page number outlive every URL here.

### What a second copy of one text buys, which is not the second source

Two things can go wrong in a rule that was read rather than measured. The
reading may have been taken down wrongly — a table miscopied, a procedure
misunderstood — and a second, independent work carrying the same reading
answers that. Or the copy in hand may be corrupt, or misread at the character
the rule turns on, and **no number of independent works answers that**, because
none of them is a witness to this text. A second witness *to the same text* is.

So a collation **establishes the text and never the doctrine**. It cannot make
two agreeing sources out of one, and a quantity standing on a single work stays
on rung 4 or rung 5 however many copies of that work have been compared: **a
second copy inherits whatever its archetype got wrong, and an independent work
does not**, which is why the one moves no rung and the other does. What
changes is that the register can now say which of the two risks was retired,
which is a thing it had no way to say: several arguments in this file turn on a
single character — 己 for 巳 in the 六壬大全, 陰同 against 同陰 at 庚, 丑卯
against 午卯 in the 火鈴 seats, 玲 for 鈴 in the 身主 line, a 坤 under a cut slip
— and whether that character was collated is exactly what a reader weighing them
needs.

**This is not the recension rule and does not touch it.**
[`parameters.md`](parameters.md) § "What is not a parameter" settles what a
*disagreement* between witnesses to one text becomes: never a parameter, always
an entry here. This settles what an *agreement* between them is worth. The two
questions are separate and were being answered with one sentence.

**When an edited edition is admissible as a witness to the text.** Three
conditions, and the first is the one that bites.

1. **Its base is not the other witness's lineage**, argued and not assumed. Two
   transcriptions of one recension are one witness — three copies of 遁甲演義 are
   held and two of them are the same recension, which is why this file says a
   copy of a work is not a witness to it.
2. **The intervention is inspectable**: the original printed beside the
   correction, or an apparatus. An edition that emends silently is a copy whose
   errors have been redistributed.
3. **The reading leaned on is named as that edition's**, in the entry.

《紫微斗數全書》(前三卷), 周宣屹 整編 is the worked case. Its 166 notes of the form
「'庚'（古文為'甲'）」 satisfy the second; its 卷四 and its unnoted disagreements
with the Wikisource text satisfy the first; its base edition is unnamed, which is
why the third has to be done by hand in every entry that uses it and why nothing
here rests on it alone.

**A lone reading of such an edition may be followed**, and that is the one thing
this admits which the standard did not. Where an editor has collated and the
other witness has dropped what he prints, following him is preferring the copy
that did the work — not resolving a divergence by preference, which stays
forbidden. It is registered as a lone reading and never counted as an agreement.
輔弼二星屬土 is the instance: the Wikisource text prints
「輔弼二星北斗善住雨令星」 without 屬土, and 左輔 and 右弼 carry 土 in `stars.ts`
on the second edition's authority alone.

### What a value named for a school must show, which is a different claim

The standard above says what every transmitted quantity asserts. A value named
for a school is where that assertion is declared in an input type, and this is
what the shelf owes it. A second agreeing witness is never the condition: a
lineage has one witness by construction, and it is itself.

**What such a value asserts is attribution and transcription.** `sihua:
quanshu` does not say that 《全書》's table is right; it says that this is the
table that work carries and that the engine reproduces it. Both halves are
falsifiable without a second tradition: the lineage is named or misnamed, the
table is copied or miscopied. So what the entry must show is not agreement but
provenance, in four parts:

1. **A witness that is the school's own**, or is stating that school's
   teaching and says so — a manual of the lineage, a printed recension, an
   editor reporting it as theirs. **Its age is not a criterion**; what makes
   it a witness is set out below.
2. **The reading attributed**, in the entry, beside the words the parameter's
   value carries. A value is named for the rule it follows, or for a work
   where the work is the method, and never for a recension; who teaches the
   reading is what the entry says, and it has to be able to say it.
3. **What it moves, exactly** — the cells, the seats, the placement — set
   against what the engine already computes, because a school that agrees
   everywhere but one cell is the ordinary case and the entry is where that
   cell is written down.
4. **The rung it stands on, which weighs the transcription and not the
   doctrine.** Whether the school is right is not a question this file asks or
   could answer; whether its table has been read correctly is, and that is the
   ordinary business of the ladder. [`notes.md`](notes.md) says why attribution
   is not itself a rung.

**What makes a text a line's witness, whatever its age.**

| | A witness | Not a witness |
|---|---|---|
| Who speaks | a named author or lineage, teaching the reading as its own or saying whose it is | an anonymous classification, a handout naming no text, a summary that does not say who teaches it |
| What it says | a procedure or a table sufficient to compute, the better for a worked example | the name of a divergence without its procedure |
| How it is read | at an edition and a page | from an extract, which stays a finding aid — [`scans.md`](scans.md) holds for modern type as it does for a woodblock |
| What it claims of its own origin | travels quoted, as that text's claim | is never said by the engine in its own voice |

**A program that runs is not a witness.** It can check a transcription over a
whole domain, which is rung 1, and it declares no value.

**A source reached through a modern study counts as read**, and the entry
names the study it came through.

**A statement about the five phases made in one of these arts is a witness in
another.** 奇門, 六壬 and 太乙 are the 三式 and stand on one doctrine of the
phases, the seasons and the stems; where a text of one states how a phase is
weighed, it states it for the ground the others are built on. The entry says
which art the text is of, and the statement must be about that shared ground
and not about a board: what a 六壬 manual says of earth's season counts for a
奇門 chart, and what it says of its own twelve generals does not.

**A reading reported only by those who reject it is declarable**, where the
report is enough to reconstruct it without contradiction. The entry says who
reports it, and a holder found later takes the reporter's place.

**Two texts of one line that contradict each other are not a reading**, and
the value stays refused until the line is found to hold one.

**A divergence is in one of three states**, and
[`TODO.md`](../TODO.md) § 1 and [`open.md`](open.md) say which.

| | When |
|---|---|
| computed | it is attributed, it can be reconstructed without contradiction, and its witness has been read |
| declared and refused | it is attributed and what it moves can be said cell by cell, and something in the row above is still short |
| recorded, with no parameter | giving it a shape would be guessing — the reading turns on the matter asked, or asks for a judgement, or nobody holds it by name |

**And it is registered as one school among others.** An entry that argues a
value into existence while leaving the default's own line unnamed would make
the default look like the truth and the alternative like an option, which is
the thing `docs/parameters.md` opens by refusing.
[`parameters.md`](parameters.md) § "What a school value must show" is where the
criterion for declaring one is argued; this is what the shelf owes it.

---

## When a source arrives later

The section above says what to do when two sources disagree **at the moment a
quantity is decided**. This one says what happens when one of them turns up
afterwards, which is now the ordinary case: the engine has stopped gaining
boards and the open edge of this project is the shelf. A source that adds an
element, confirms one already shipped, or contradicts it is a normal change
here and not an emergency.

**It moves four things, and they move together.**

| | |
|---|---|
| the argument | the entry in this file: what the new source says, quoted, and what it settles or unsettles |
| the row | `sources.tsv` — its `checked_against`, and its `rung`, which may **fall** as well as rise |
| the code | a `implemented` flag in `packages/core/src/parameters.ts`, where the source unlocks a value that was declared and refused |
| the date | the last-checked date a written entry shows, once the notes section carries one — see [`notes.md`](notes.md) |

Any one of them moved alone leaves the project claiming two things at once,
which is the failure the register exists to prevent and the reason the four
are listed rather than left to judgement.

**A rung falls without anything being wrong.** A quantity carried on
over-determination that a newly read text contradicts has not become an error:
it has become a divergence, and the section above already says what a
divergence is — an explicit parameter with a declared default, or an absence
written down. What must not happen is the rung staying where it was because
the shipped answer is still the default.

**And a source that only confirms is worth recording.** Two agreeing witnesses
where there was one is the difference between rung 5 and rung 2, and it costs
a row and a paragraph. The register is as much for what got firmer as for what
got shakier.

**A copy that only confirms is a different arrival and moves three things, not
four.** It moves the argument, the `checked_against` and the date; it does not
move the rung, because collating a text is not finding a second one. The section
above says why. What it does move is a reader's ground for trusting the
character the entry turns on, and an entry that leans on a collation says which
edition did it.

**Nothing here is quietly rewritten.** An entry that a later source overturns
says so, in the entry, with what it used to stand on: the reader this file is
for is the one who wants to know how a thing came to be believed, and an
argument silently replaced tells them nothing. The phase that makes the change
says it revises the earlier one — `docs/history/README.md` § "How it went" is
the convention — and the old phase file is left alone.

### What an arrival reopens, which is more than its own entry

The four rows above are the whole change **when the shelf is only larger**. It
rarely is. Most of what is written as closed here was closed *for want of a
text*, and that closure is indexed to the files held on the day it was written:
**a documented negative is a negative about the shelf that was asked.**
《大六壬課經集》 defines neither 晝貴 nor 夜貴, which settles `zhouye` against that
book and against no other.

So the reopening runs both ways, and the second way is the one that gets
forgotten: the questions still standing are put to the arrival, **and the
negatives already closed are put back to it**. The second direction reaches
files that have been read, because a witness to a text already held moves what
stands on that text.

**Three questions, and they are the bound.** A shelf of some seventy files read
at two to four plate-pages a minute cannot be re-read at every arrival, and a
rule that asks for it is a rule that gets skipped.

1. **What is standing?** `docs/open.md` says, per refused value, what would
   move it — a school holding 艮, a text flying the hour board, a lineage
   holding one reading, a 授時 table printing 參, an epoch for 紫氣. Those
   clauses are the query put to the arrival, and they stay there rather than
   being copied here.
2. **What did this class of book already answer?** A negative that named a
   *class* — a 斷 manual presumes the board and will not carry a procedure — is
   either confirmed by an arrival of that class or overturned by it, and either
   is worth a line.
3. **Whom is it a witness to?** A second witness to a text already held moves
   the entries standing on that text and only those: rung 4 or 5 becomes rung 2
   where it agrees, a divergence where it does not. § "What a second copy of one
   text buys" says which of the two an arrival is.

**The closure sentences are the thing to sweep.** `TODO.md` § "Resuming
cold" already names the phrases asserting an unfinished state — «not yet read», «still missing»,
«none opened» — and an arrival falsifies the opposite ones: «this list is
empty», «no file left on this shelf», «nothing here is waiting to be read», «an
acquisition, not a reading». Sweeping those before the session ends is what
keeps a paragraph from outliving the shelf it describes.
