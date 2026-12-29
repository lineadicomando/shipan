# 大六壬 dà liùrén — board `liuren`: leads and bibliography

Sections 7 to 9 of [`../disciplines/liuren.md`](../disciplines/liuren.md), whose marks and
other sections these go by. For development; a consultation needs none of it.

## 7. Open questions and candidate TODOs

Each line gives what, why, what would settle it, and whether that is on the
shelf.

1. **`yuejiang: true`**: built 2026-12-24 on 《景祐六壬神定經》 ★. See § 3.2.
2. **`yuejiang: jieqi` — whether 沈括's report of the 合神 practice counts as
   attribution.**
   - 《夢溪筆談》 卷七 describes it and rejects it.
   - It is held through 盧央 ★ (LR-01); the full text ☆.
   - A practitioner text using the 節 as its own rule is still wanted.
3. **`zhouye: solar` — a procedure.**
   - 神定經 釋日出沒 (a 崇天曆 sunrise/sunset table by term).
   - 程樹勳 quoting 《六壬心鏡注》.
   - All ★ and read. The 心鏡 has the stars' limit; no text states sunrise as
     its own. The user decides.
4. **Order of 涉害, and its count.** Built on 2026-10-30 as `shehai` and
   `shehaiFrom`. See § 3, item 3.
5. *(merged into 4.)*
6. **Direction of the generals.** The rule has witnesses (精解 ★, 增注 ★,
   神定經 ☆) and no row in `docs/sources.tsv`. Add one. 陳公獻's 125 cases
   lay the generals the engine's way wherever the noble's seat is right
   (`texts/liuren/zhinan-cases/`), which is his practice beside his 增注.
7. **The 通書 clause 「冬至後用之 / 夏至後用之」** on 陽/陰貴 (星曆考原 卷五 ☆,
   協紀 卷七 ★). Read 卷七 to see whether it repeats the clause and whether it
   is a seasonal divider (a candidate `zhouye` value). 陳公獻's cases are
   the one practice on the shelf that looks seasonal: nine of the ten nights
   he reads by the day seat (陽貴) fall between 小滿 and 秋分, against one of
   eighteen outside. That runs the other way from 「陰貴…夏至後」, so it is a
   lead for a rule and not a witness to the 通書's (`docs/sources.md` §
   "陳公獻's cases, read for the noble and the day's cut").
8. **The 比用 by element harmony** in 大全卷五 (六 named days). Check on the
   plate whether it is a doctrine or a gloss; a possible divergence of 比.
9. **課體 beyond the nine.** 大全卷一 課目 (64) and 卷五's definitions ★, and
   心鏡 ☆. Each 課體 is a `Pattern`-like shape. Some definitions disagree
   between sources (三奇: 子戌 vs 旬奇), and those owe silence.
10. **年命 on the 六壬 board.** LR-07 has two constructions, modern fixed
    丙寅/壬申 against the old 旬-dependent one. That is a divergence to
    declare before building.
11. **占時: 正時 against 活時.** Probably out of scope (the engine is an
    instant); say so in `docs/refusals.md` if a surface ever offers a drawn
    branch.
12. **五子元遁 as a second stem** on the transmissions. Held by two texts beside
    the 旬遁 and not against it; recorded, on the user's word
    (`docs/open-recorded.md`).
13. **Works to acquire** ☆:
    - 《畢法集覽》, 程樹勳.
    - 《黃帝金匱玉衡經》 and 《龍首經》 (道藏).
    - 《六壬斷案》 (邵彥和).
    - 《六壬視斯》.
    - 《御定星曆考原》 卷五.
    - 《夢溪筆談》 (any critical edition).
    - Ho Peng Yoke 2003 ch. 5; Kalinowski BEFEO 1983.

## 8. Leads against the register

1. *(read on the page on 2026-10-30: § 3.7, and `docs/sources.md` § "The phases
   of the twelve generals, read in 《六壬大全》卷二".)*
2. *(settled on the page on 2026-12-24: 無親 is a second name of the 井欄射 and
   無依 the 返吟's, 訂訛 of 大全卷五; `docs/sources.md` § "What the text settled,
   once it was measured".)*
3. *(settled on the plate on 2026-10-30: § 3, item 3.)*
4. *(the same.)*
5. **`guiren: wei` holders.**
   - 《六壬大全》卷一 ★ (the 貴神 passage after the 課目) carries the
     derivation and calls it 「其說甚有理而近不用」. That is the 大全
     attesting the reading as known and set aside, which is attribution of a
     practice.
   - 星曆考原 卷五 ☆ rules for it explicitly against 曹震圭 (Wikisource; the
     shelf holds 卷一 only, so not yet a held witness).
   - Neither is in the `guiren: wei` row of `sources.tsv`.
6. **`zhouye: solar` — "neither with a procedure".** See § 7.3.
   神定經's sunrise table is a procedure printed in a 六壬 work.
7. `yuejiang: jieqi` — "None found". 沈括 describes it
   as a current practice (LR-01 already quotes this; the register's row does
   not).
8. **返吟 「六日」.** The register checks the engine against 卷一's six days.
   大全卷五 and 《金匱經》 say four, with 丁未 and 己未 as 八專. Transmissions
   are identical, so the effect is on the name only.
9. **The direction of the generals has no register row** (§ 7.6).

## 9. Bibliography

**Chinese — primary, online (all web transcriptions)**
- 《六壬大全》 四庫全書本, 卷01–08, zh.wikisource:
  https://zh.wikisource.org/wiki/六壬大全_(四庫全書本)/卷01 (and /卷02, /卷05).
  - 卷01: 入手法, 課目, the 貴神 derivation.
  - 卷02: the generals' 家 and phases.
  - 卷05: 課經 with 訂訛 (涉害 order, 無依/無親, 返吟 four days).
- 《六壬指南》 卷一 注釋心印賦, zh.wikisource:
  https://zh.wikisource.org/wiki/六壬指南/1 — 月將 by 中氣, 涉害 孟→仲,
  the generals' direction, 無依/無親/井欄.
- 《壬學瑣記》, 程樹勳, zh.wikisource: https://zh.wikisource.org/wiki/壬学琐记
  — 月將 after the 中氣, 貴人 derivations and lineage, 旦暮, 銀河棹, 王牧夫.
- 《易學象數論》 卷六 六壬一/二, 黃宗羲:
  https://zh.wikisource.org/wiki/易學象數論/六壬一 — 沈括 and 周述學 on the
  月將, and 冷州鳩.
- 《夢溪筆談》 卷七, 沈括: https://zh.wikisource.org/wiki/夢溪筆談/卷07 — 合神
  against 太陽過宮; the generals as 11.
- 《御定星曆考原》 卷五 四庫本:
  https://zh.wikisource.org/wiki/御定星厯考原_(四庫全書本)/卷5 — 天乙 by
  曹震圭 against the 通書; the 冬至/夏至 clause.
- 《景祐六壬神定經》, simplelits:
  https://simplelits.com/books/classical/classical-08345-景祐六壬神定经 (/2, /3)
  — 月將 by 宿度, 日出沒, the generals, the 金匱經 procedure, 次客.
- 《大六壬心鏡》 (鄭天民 校), simplelits:
  https://simplelits.com/books/classical/classical-08196-大六壬心镜 — 涉害,
  the generals with 家, 行人.
- 《注解大六壬指南》 catalogue, simplelits:
  https://simplelits.com/books/classical/classical-06985-注解大六壬指南 — the
  book's structure.
- zh.wikipedia 大六壬: https://zh.wikipedia.org/wiki/大六壬 — 正時/活時,
  the canonical-work list (tertiary).

**Chinese — on the shelf ★** (read for this file through their text layers in
`texts/liuren/.txt/`)
- 精校本六壬大全: 提要 (俗例, 曹震圭, 吳越春秋) and 畢法 list.
- 大六壬精解: 涉害 section with worked cases.
- 大六壬指南 (OCR unreadable at the 增注).
- `texts/rules/LR-01`–`LR-09` (finding aids over 精解, 盧央, 金口訣).

**English / French**
- Harper, "The Han Cosmic Board (Shih)", *Early China* 4 (1978–79); and the
  reply in *Early China* 6.
  https://resolve.cambridge.org/core/journals/early-china/article/han-cosmic-board-shih/2F2DFDBE0194DAA0FB4D16E9A06812B7
- Cullen, "Some Further Points on the Shih", *Early China* 6 (1980–81).
  https://resolve.cambridge.org/core/journals/early-china/article/some-further-points-on-the-shih/51924983EEEA581F317FF2833A9FFC4A
- Kalinowski, "Les instruments astro-calendériques des Han et la méthode liu
  ren", *BEFEO*, 1983 (volume per EFEO listing; not confirmed):
  https://ikgf.fau.de/people/index.shtml/marc-kalinowski.shtml
- Kalinowski, *Early China* article on 式 in Qin–Han calendrical astrology:
  https://cambridge.org/core/journals/early-china/article/notion-of-shi-and-some-related-terms-in-qinhan-calendrical-astrology/9902CD3C342AB764ACA286971C80B09C
- Ho Peng Yoke, *Chinese Mathematical Astrology* (2003), ch. 5 "Liuren":
  https://www.routledge.com/Chinese-Mathematical-Astrology-Reaching-Out-to-the-Stars/Yoke/p/book/9780415863100
- Wikipedia, "Shuanggudui" (the 165 BCE 式盤): https://en.wikipedia.org/wiki/Shuanggudui

**Not verified this session.** The web-search budget ran out. Not confirmed:
- 嚴敦傑 「式盤綜述」 (考古學報, 1985).
- 李零 《中國方術考》 on the 式.
- Modern 六壬 authors after 1995.
- Kalinowski's exact volume numbers.
