# 紫微斗數 zǐwēi dǒushù — board `ziwei`: leads and bibliography

Sections 7 to 9 of [`../disciplines/ziwei.md`](../disciplines/ziwei.md), whose marks and
other sections these go by. For development; a consultation needs none of it.

## 7. Open questions and candidate TODOs

- **王亭之's table** (戊 科 太陽, 庚 科 天府 · 忌 天同, 壬 科 天府; 輔弼 never
  transform). The web says it agrees with `quanshu` at 壬, which turns «named
  and unread» into one value moving 戊 and 庚. Settles: his 《安星法及推斷實例》
  (1986) or 中州派 初級講義. ☆ not on the shelf. The six volumes ★ sold as his
  《紫微斗數全集》 are not his and carry the common verse.
- **`leapMonth: split`**. 王亭之 and a 中州派 講義 hold it (web). Settles: the
  same 講義 — the one text that could lift a refused value in `TODO.md` § 1. Not
  on the shelf.
- **`leapMonth: current`**. No text found stating it; one chart, 丙申年閏十二月, is
  drawn on it in the 捷覽 and in the 南陽堂. iztro's `fixLeap: false`
  is a program.
- **A third holder of `daxian: ming`** and a second of `huoling: hour`: the
  中州派 講義, `大限由命宮起` (web). Would add 中州派 to `heldBy`. Not on the
  shelf.
- **Is 《全集》 卷三–六 on the shelf?** Read the 全集's own 目錄 in
  `ziwei/shiba-feixing-…-juexue05.pdf` (pp. 240–305). If the fourteen-star
  juan are there with 「壬梁紫輔武」, `sihua: zuofu` gains a second
  **transmitted** witness beside the 捷覽 of 1581; if not, buy the
  集文書局 (1999) or 大元書局 (2012, 630 pp.) reprint. On the shelf, unread for
  this question.
- **The other schools' 四化 cells** that ★ 第五冊 sheet 14 lists (戊 太陽化科, 庚
  天府化科, 庚 天同化科 太陰化忌, 庚 天相化科, 壬 天府化科) are under 「其他門派」
  with no name (plate, 2026-12-24). Each needs a holder from elsewhere.
- **天傷 / 天使 swap** for 陰男陽女 (中州派). A divergence between practitioners
  that changes two seats; needs the 講義's text, then a parameter. Not on the
  shelf.
- **命主 off the year branch** (iztro 中州 mode). Needs any text; likely a
  program's reading.
- **Flow-year boundaries** (大限 / 流年 at 立春 or 正月初一; 小限 at the birthday)
  — to declare when the flow layer is built, not before.
- **文光堂 recension** (心一堂) and 潘國森's collation: a fourth recension of
  《全書》. Worth buying only if a 《全書》 reading reopens.

## 8. Leads against the register

- **«《全集》» is filed as the 十八飛星 work only.** zh.wikipedia, a pixnet table
  and a bookseller-quoted survey treat 《紫微斗數全集》 as a fourteen-star text
  (四化 「壬梁紫輔武」, 「庚陽武陰同」), and describe the six-juan
  《十八飛星策天紫微斗數全集》 as 道藏 text in 卷一–二 plus fourteen-star material
  in 卷三–六. If so, Han's 「『全書』和『全集』」 pairing, read in the register as
  confirming the two classics, refers to that second half, and `sihua: zuofu`
  may stand on that block beside the 捷覽.
- **Which recension reads 陰同 at 庚.** zh.wikipedia and the pixnet table give
  《全書》 同陰 and 《全集》 陰同; the register has the Wikisource 《全書》 reading
  陰同 and the 周宣屹 edition 同陰. The web's «全書» may be the 坊本 lineage the
  周宣屹 edition shares; worth one sentence in the register on which 全書 the
  web means.
- **北派 at 庚.** Web tables (pixnet, lius.cc) give 北派 「陽武同相」; the register
  reads 恭鑑老人's 北派 as 太陰 科 · 天同 忌 and gives 天相 to the 占驗派 of the
  same volume. Either the web conflates the two parts of 第七冊, or another 北派
  exists; check before `tianxiang`'s `heldBy` is cited outside the register.
- **王亭之 at 壬.** The register and `docs/open-recorded.md` file 王亭之's departures at «戊,
  庚 and 壬» (from Han). Two web sources give his 壬 as 天府 — the 《全書》
  reading — so he would be a holder of `quanshu`'s contested cell, departing
  from 陸斌兆's table at 壬 rather than from 《全書》.
- **A second named holder for 同相**: 吳師青's 鐵版神算 manuscript, 「陽武同相」,
  per the xuanmen.com.cn 王亭之 article (web). That is the 南陽堂 reading (科
  天同), not `tianxiang` (科 太陰): it would hold `tianxiang`'s 忌 cell only.
- *(settled on the plate on 2026-12-24: 「辨生尅制化以定窮通」 is the 斗數準繩's,
  南陽堂 卷之一 leaf 六.)*

## 9. Bibliography

### Chinese

- 《紫微斗數全書》, Wikisource, https://zh.wikisource.org/wiki/紫微斗數全書 —
  juan structure, 卷一 fu, 格局 definitions quoted in § 4.
- ★ The shelf's 《全書》 recensions, 捷覽, 續道藏, 全集 and 中國絕學 volumes — via
  `docs/sources.md` and `texts/README.md`, which this file follows.
- ★ 《中國絕學》第五冊, OCR extract `texts/ziwei/.txt/shiba-feixing-…-juexue05.txt`,
  sheet 9 — 南派/北派 definition (finding aid only); sheet 14 read on the plate.
- 紫微斗數, zh.wikipedia, https://zh.wikipedia.org/zh-tw/紫微斗數 — dates
  (1550 preface, 1581, 1607), schools, 四化 by 全集 vs 全書.
- 王亭之, zh.wikipedia, https://zh.wikipedia.org/wiki/王亭之 — dates,
  bibliography, teacher.
- 「王亭之谈星（03）」, xuanmen.com.cn, https://www.xuanmen.com.cn/archives/1105.html
  — 庚 readings by holder, 輔弼 不化, 閏月 split, «北派全書» 大限 (web).
- 中洲派初階講義（四）, pixnet, https://vlee0610.pixnet.net/blog/posts/3036341986
  — 中州派 plotting: 大限 from 命宮, 火鈴 by hour, 四化, 閏月, 天傷天使 swap (web).
- 紫微斗數 不同版本的四化表, https://abonk68.pixnet.net/blog/posts/11401252024 —
  四化 by 全集/陸斌兆/欽天, 全書/閩派, 王亭之, 北派 (web).
- 紫微斗數源流考, 鼎稔道學館, https://lius.cc/n/custom/紫微斗數源流考_… — editions,
  preface forgery, schools and lineages, caveats on self-accounts (web).
- 紫微斗數源流考, starkami.com, https://starkami.com/articles/history-of-ziwei —
  modern bibliography (梁湘潤, 紫雲, 陸斌兆, 王亭之) (web).
- 王亭之谈斗数, dushu.com, https://www.dushu.com/guoxue/105517/1146555.html —
  閩派 天同不化忌; 中州派 vs 閩派 (web).
- 陳昭吟, 〈道經中署名羅洪先之著作考辨〉, 《成大中文學報》75 (2021): 33–74,
  https://lawdata.com.tw/tw/detail.aspx?no=459393 — the 全書 preface not 羅洪先's.
- 廖維駿, Fo Guang University thesis on Tang–Song sources of 《全書》,
  https://ndltd.ncl.edu.tw/r/5eq57j — 羅洪先 preface under 陳摶's name (abstract).
- 潘國森 on the 文光堂 woodblock, eslite listing
  https://www.eslite.com/product/1001265462788357 — a further recension (blurb).
- 十八飛星策天紫微斗數全集精鈔本 listings (books.com.tw 0010538169, sanmin) —
  six juan, 同治九年 base (blurb).
- iztro 2.6.3 (npm, MIT), `lib/data/types/astro.d.ts`, `star/location.js`,
  `astro/palace.js`, `astro/astro.js` — its options (`yearDivide`,
  `horoscopeDivide`, `ageDivide`, `fixLeap`, `algorithm: 'zhongzhou'`), 大限
  from 命宮, 天傷天使 swap, 命主 by year, 地盤/人盤. A program, not a witness.

### English

- Ho Peng Yoke, *Chinese Mathematical Astrology* (Routledge 2003), pp. 74–77,
  as cited in *Mediterranean Archaeology and Archaeometry* 16.4 (2016),
  https://www.maajournal.com/index.php/maa/article/download/743/670/1302 — the
  board as numerological, not astronomical.
- ★ Aloysius Han, *Zi Wei Dou Shu*, 5th rev. (2014) — via `docs/sources.md`.
- Zi Wei Dou Shu, en.wikipedia, https://en.wikipedia.org/wiki/Zi_Wei_Dou_Shu —
  general; attribution to 陳摶 unverifiable.
- Calvin Yap (2020), Y.M. Lim (2013), Hieu Nguyen Minh — practitioner books,
  listings on goodreads / MIT Press bookstore; not read.
