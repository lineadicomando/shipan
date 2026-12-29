# 太乙神數 tàiyǐ shénshù — the board of a year (`taiyi`): leads and bibliography

Sections 7 to 9 of [`../disciplines/taiyi.md`](../disciplines/taiyi.md), whose marks and
other sections these go by. For development; a consultation needs none of it.

## 7. Open questions and candidate TODOs

One line each: what, why, the source that would settle it, and whether it is on
the shelf.

- **Acquire or read 《武經總要》後集 卷十九–二十** on a print: Ming 正德 or 嘉靖
  print, or 四庫 子部兵家. It is a dated (1044) third 立成 with generals,
  conditions, 和/不和 labels and verdicts. It is the external check the 立成
  verification lacks, and a sentence for 杜. **Not on the shelf.**
- **掩 of the host's 大將 by 始擊**, which 金鏡 卷三 states (「掩主大將，主人筭和
  吉不和凶」). Not computed. `TaiyiPatternSubject` has the host's general
  (`hostGeneral`), but 掩 is marked on `shiji` alone, with no `partner`. **On the shelf** (金鏡 卷三); read it on the plate before building.
- **地內/天外 and 內宮/外宮.** 卷四 lists 八三四 / 九二七六, with 一 missing in
  the 四庫. 卷三 lists 1–4 / 6–9. Two partitions in one work: a divergence to
  record and perhaps a parameter. Settle it on the 四庫 plate and the 統宗 卷五
  (絕陰絕陽, 九宮所主). **On the shelf.**
- **大遊 順 or 逆.** The 淘金歌 *(web)* walks 七六四三二一九八. The 金鏡 and the
  統宗 walk 順. The 敦本堂 copy ★, read to its end, has no 大遊 section:
  another copy is wanted.
- **The 寶鑑 in twenty juan** (謝路軍/李德潤 facsimile, or the 基本古籍庫 Ming
  manuscript). It answers "one recension?" and gives a second copy of the
  統宗's damaged cells (lunar constants, 天時's seat, 釋提執's broken case).
  **Not on the shelf.**
- **The 時計.** The 統宗, 《太乙遁局》, the 金鏡 and the 淘金歌 count the hours alike, a 甲子 or
  甲午 day opening the round of 360. Built as `ji: shiji` and held to kintaiyi:
  register § "時計, the board of an hour". Wanted: a dated board of an hour.
- **《景祐太乙福應經》** (Song, court): a third lineage for the epoch and the
  conditions, and 楊惟德 is already a witness for 奇門. Not held.
- **曲安京 1998, 《清華學報》 28.2**, the 甲寅太乙曆: it may answer what the 甲寅
  heading on 統宗 p. 110 is. A modern study; not held.
- **Ho Peng Yoke 2003, ch. 2**, and 何丙郁 1996 (BIHP 67.2, pp. 383–413): for
  his palace-favour table and his reading of 《南齊書》's 十九年 entry, which
  has no palace. Not held.
- **四郭固 / 四郭杜 / 提挾 / 執提.** The 武經總要's verdict lines name 挾 per 局
  *(web)*, which would let 提挾 be checked as the 囚 and 關 rows were. Not held.

## 8. Leads against the register

- **The day's half.** The 金鏡 卷一 and the 淘金歌 date three days on the 陽 table
  where 《太乙遁局》 turns to the 陰: `dayTable: yang` and `solstice`, the default.
  Say which laid a day between the solstices: `docs/sources.md` § "《太乙金鏡式經》 in a second copy".

None of these is a correction. Each says where a reading would look.

1. *(settled 2026-12-24: the register cites 《南齊書》卷一, and says 盧央 prints
   《齊書·武帝紀》.)*
2. **The elements and planets of the 五將** — *settled on the plate
   2026-10-25*: the 金鏡 卷二 推五將所主法 and the 統宗 卷五 both give 始擊 火
   熒惑 and 文昌 土 鎮星, as the web text had it; 盧央's reverse is his, after
   a 《淘金》 not held. See the register § "What is not here".
3. **"For 太乙's palace no count is named."** The register (§ "陰陽和不和")
   says this. 金鏡 卷六 推陰陽以占厄會 reads *(web)* 「太乙在陽宮筭得奇為重陽厄在火，
   太乙在陰宮筭得偶為重陰厄在水，若主人得主厄，若客得客厄」. That is each party's
   count against the palace, with the 厄 falling on that party. The register
   read 卷六 leaves 1–6 for the seven 術 boards. This passage (術 15) is
   later in the juan and was apparently not put to the question.
4. **kintaiyi**, *run against the engine 2026-12-24*: register § "kintaiyi, run
   against the engine" (GitHub kentang2017/kintaiyi,
   MIT, since 2020). It offers four bases: 統宗 10 153 917, 金鏡 1 936 557,
   淘金歌 10 154 193 and 太乙局. It is not a witness, and it types in most of the 立成. Its 迫 and 擊
   go against the printed cases.
5. **`epoch: taojin` and 盧央's 元**, *settled 2026-10-23*: the register gives
   the 元 to 盧央, not to the 元法 of 72. Both web figures for the 淘金歌
   (10 154 193 and 10 153 977) differ from the 統宗's by 276 and 60, each
   ≡ 12 mod 24: four palace-steps, consistent with 四宮 → 九宮. Read on
   the 敦本堂 copy 2026-12-24, neither figure is its own, and the value is gone.
6. **"The tables' trouble is older than either copy"** (§ "卷三十一"). The
   Wikisource 《武經總要》 立成 *(web)*, parsed against `taiyiJu`, agrees on
   主算 in 139 of 144 rows, 客算 in 126, and 太乙's palace in 140. In **all
   fourteen** of the 金鏡's errata cells it agrees with the engine. 陰局 70
   prints 「十」 beside a 大將 in 二宮, so 32 with two numerals lost in the
   transcription. Its 參將 follow ×3 mod 10 in all but a handful of parsed
   cells. It writes 杜 at every count of 25 (about 24 cells), with 「不利，宜固守」.
   That is a fortune `docs/open-recorded.md` says no source gives. Its 和/不和 labels follow
   none of the three tests cleanly on a first pass. Parsing code and outputs
   were kept outside the repository.
7. **The 統宗's apparatus is 授時 or 庚午元曆.** The register cites 錢大昕
   for 授時. 魯楠, 葉傑 and 李剛 (2025) compare the 寶鑑's three astronomical
   tables to the **庚午元曆** and find them close but differently worded. 王肯堂
   (via the 四庫 提要) gives the 寶鑑's 氣應 as 347 875 分. The register reads
   359 416/446 on pp. 20–21: different quantities, worth putting side by side.
8. **寶鑑 or 大全: one work.** The 四庫 提要 via 王肯堂 quotes the 寶鑑's 積年
   at 大德七年 as **一千零一十五萬五千二百一十九**: the figure the register
   reads on 大全 卷二 p. 19. The 2025 paper treats 故宮 vol. 420 as a version of
   the 寶鑑. This bears on the open line "whether that work and the 《太乙統宗寶
   鑑》 … are one recension".

## 9. Bibliography

**Chinese, primary.**

- 《太乙金鏡式經》, 四庫全書本, Wikisource, 卷一–十:
  https://zh.wikisource.org/wiki/太乙金鏡式經_(四庫全書本). Supports the 起例,
  the triad of 卷四, 卷六's doctrine of counts, the conditions of 卷三, the 五將
  of 卷二, and 大遊 順 in 卷五 (all web transcription).
- 《四庫全書總目提要》卷一百九 (太乙金鏡式經) and 卷一百十一 (太乙統宗寶鑒 二十卷;
  太乙成書; 太乙遁甲專征賦), Wikisource:
  https://zh.wikisource.org/wiki/四庫全書總目提要/卷109 and /卷111. Supports the
  20-juan 寶鑑, 錢曾's appended 淘金歌, 王肯堂's 積年 and 氣應, and the 提要's
  account and critique.
- 《南齊書》卷一 高帝紀上, 史臣曰: https://zh.wikisource.org/wiki/南齊書/卷1.
  Supports the eleven dated positions and the model reading.
- 《武經總要》後集 卷十九–二十: https://zh.wikisource.org/wiki/武經總要/後集/卷十九
  and /卷二十. Supports a third 立成 with verdicts and 杜 (web transcription).
- 《武經總要》 index and 提要: https://zh.wikisource.org/wiki/武經總要. Supports
  the structure of the 後集 (占候, 太乙立成).
- 《太乙淘金歌》, annotated web text by 青羽:
  https://www.guoxueruanjian.com/xuanxue/p/taojinge.html. Supports the verse
  起例, the conditions, 數主陰陽, 三才, 定計, 大遊 逆, 三基 and 陽九 (web
  transcription; the annotations are the poster's).
- 《太乙淘金歌》 holding record, 國家圖書館 抄本:
  https://www.guoxuedashi.com/shumu/714302dl.html. Supports the attribution
  王希明輯 / 丘濬重編.

**Chinese, modern.**

- 何丙郁, 〈太乙術數與《南齊書·高帝本紀上》史臣曰章〉, 《中央研究院歷史語言研究所集刊》
  67.2 (1996): 383–413:
  https://www.ihp.sinica.edu.tw/~bihp/67/67.2/taii.html (abstract seen in
  search results only; the site refused connection). Supports the dating and
  the continuity Tang–Ming.
- 魯楠, 葉傑, 李剛, 〈《太乙統宗寶鑑》中的天文數表校勘〉, 《內蒙古師範大學學報
  (自然科學版)》 54.4 (2025): 427–436:
  https://cjournal.hep.com.cn/1001-8735/CN/10.3969/j.issn.1001-8735.2025.04.014.
  Supports the versions of the 寶鑑 and the 庚午元曆 comparison, and cites
  曲安京 and 邱靖嘉.
- 曲安京, "The First Calendar of Taiyi Method" (甲寅太乙曆), 《清華學報》 28.2
  (1998): https://thjcs.site.nthu.edu.tw/p/16-1452-41436.php?Lang=en (abstract
  only). Supports the 甲寅 epoch and the 大遊 and 五福 periods.
- 盧央, 《中國古代星占學》, 中國科學技術出版社 2007 (★ on the shelf; cited here
  through the register).
- kintaiyi (kentang2017), https://github.com/kentang2017/kintaiyi:
  `src/kintaiyi/kintaiyi.py` (`accnum`) and its `docs/guji.md` (a bibliography of
  太乙 titles). Supports the four 積年 bases, the lunar-year cut, and leads on
  extant editions. A program, not a witness.

**English.**

- Ho Peng Yoke, *Chinese Mathematical Astrology: Reaching Out to the Stars*,
  RoutledgeCurzon (Needham Research Institute Series) 2003; Routledge 2013,
  ISBN 9780415863100. Google Books record:
  https://books.google.it/books/about/Chinese_Mathematical_Astrology.html?id=FHBCyHgKkMwC.
  The chapter list and index terms were seen. The text was not read. One
  search-result excerpt gives the host/guest palace favour (1 3 4 8 / 2 6 7 9)
  and the 天目/地目 labels.
- "Taiyi shenshu", English Wikipedia: https://en.wikipedia.org/wiki/Taiyi_shenshu.
  Background only: the 72 + 72 boards and the host, guest and fixed counts.
- Routledge catalogue: https://www.routledge.com/products/9780415297592. The
  table of contents.
