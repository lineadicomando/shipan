# 八字 bāzì · 子平 zǐpíng · 年命 niánmìng: leads and bibliography

Sections 7 to 9 of [`../disciplines/bazi.md`](../disciplines/bazi.md), whose marks and
other sections these go by. For development; a consultation needs none of it.

## 7. Open questions and candidate TODOs

- **小運 = 行年 in 《三命通會》 卷二 論小運** (「此小運又名行年」; 「古人以男起丙寅順行，女起壬申逆行」).
  - Why: it would be a second witness, from another art, to the openings
    `nianming` derives from the 演義.
  - The 醉醒子 example (birth at 甲子, then 乙丑 at one 歲) bears on
    `count: sui`.
  - Settle on SKQS vol. 810 ★ (plate), the leaf after 論大運.
- **A 旬-dependent 行年/小運 opening** (甲申旬 丙戌/壬辰, …), quoted by
  中国古代算命术 p. 66.
  - It is a divergence `nianming` does not model.
  - Settle on the original it quotes (unnamed). Locate it in 《三命通會》 ★
    or the 淵海 ★ first.
- **土 born at 寅 against 申** in the twelve stages: no holder read for a value.
- **`dayBoundary: zishi` and `yearBoundary: lichun` are still unattributed.**
  - The corpus's 推年法 (中国古代算命术 p. 59, `CAL-03`, `W02243`) states 立春
    「必须严格」: read on the plate 2026-10-31, and the holder of `lichun`
    (`suanmingshu`).
  - ☆ 《星平大成》 for `midnight`.
- **A third 夜子 reading** (the day *and* the hour stem kept on the ending
  day), seen only on web pages. Locate a manual holding it before naming a
  value.
- **The month stem under `chunjie`.** The engine takes it from the 春節 year.
  No witness states it. Same for the **大運 direction** under `chunjie`. Under
  `dongzhi` it follows the turned pillar, by the holder's own rule (《命理新論》 ★
  第十三章, 「年柱天干為陽」; register).
- **大運 rounding at 12 hours** (a third granularity), a web report. 《命理新論》 ★
  does not round: a 時辰 over is ten days in each of its four births.
- **Stem and branch inside a decade** (five plus five, whole, or branch-heavy).
  - It is not a computation but a reading parameter the prompt could state.
  - Holders: 《三命通會》 ★ (branch), 《滴天髓》 (whole), 子平真詮 ★.
- **Surface `annualPillars`** (流年). Its pillars are keyed to Gregorian year
  numbers with no boundary; a surface that dates a 流年 needs the boundary
  (`yearBoundary`) added first, so it is not engine-ready in that sense.
- **The wanted list:**
  - 《窮通寶鑑》/《造化元鑰》 (調候; any print);
  - 《滴天髓徵義》 and 《滴天髓輯要》 (the two other recensions);
  - 《神峰通考》 (病藥);
  - 《命理約言》 (陳素庵);
  - 《五行精紀》 (Song 神煞 sources).

## 8. Leads against the register

- **《星平大成》 is held since 2026-12-24** and read for 子正夜子時辯: it holds
  `dayBoundary: midnight`. Any ☆ above on it is superseded.

- **`luckGranularity: shichen`** is attributed to 《三命通會》 卷二 and to
  《命理新論》 第十三章. The first's
  chapter also states **「蓋大運重地支」 / 「在支則棄天干之物」**. That is a
  reading doctrine the prompt does not carry, and it contradicts the five-plus-
  five teaching the corpus's BZ-04 records from 中国古代算命术. Not a rung
  change; a missing line.
- **`count: sui` has one holder (the 演義).** 《三命通會》 論小運 appears to
  state the same openings for 小運 and calls 小運 行年. If the plate confirms
  it, a transmitted second text exists, from 祿命 and not from 遁甲. Because
  it is another art, it would be another holding and not a collation.

## 9. Bibliography

### Chinese

- 韓愈《殿中侍御史李君墓誌銘》, zh.wikisource.org/zh-hant/殿中侍御史李君墓誌銘
  (web): 李虛中's method in the epitaph.
- 《四庫全書總目提要》卷109, zh.wikisource.org/wiki/四庫全書總目提要/卷109
  (web): the 提要 of 三命通會, 李虛中命書, 珞琭子 and 星學大成.
- 《李虛中命書》提要 excerpt, simplelits.com/books/classical/classical-08966-李虚中命书
  (web): 「四柱，其說實起於宋時」.
- 《三命通會》 論大運, shidianguji.com/zh/book/SK1610/chapter/1kf5v6ol1vhnp
  (web, 四庫 base): direction, 一辰十歲, 約法, 大運重地支.
- 《三命通會》 論空亡, shidianguji.com/zh/book/SK1610/chapter/1kutiho2qv2fn
  (web): the day 旬, 真空亡, 截路, 四大空亡.
- ★ 《三命通會》 modern typesetting, `texts/bazi/sanming-tonghui.pdf` (finding
  aid): 論天干陰陽生死, 論人元司事, 論胎元, 論坐命宮, 論小運, 論太歲,
  論天乙貴人.
- ★ 《三命通會》 SKQS vol. 810 (plate, register 2026-10-07):
  `luckGranularity: shichen`.
- ★ 《子平真詮評註》 modern typesetting, `texts/bazi/ziping-zhenquan-pingzhu.pdf`
  (finding aid): 論用神 (five methods), 相神, 行運, 六親, 陰陽生死, the
  人元司令 table, 得時不旺.
- 《子平真詮》 論用神 / 論行運, ykzhong.substack.com, blog.udn.com/DejaVu
  (web): the 「專求月令」 wording and its variants.
- ★ 《滴天髓》原文, `texts/bazi/ditiansui-yuanwen.pdf`, and
  zh.wikisource.org/wiki/滴天髓 (web): 衰旺, 中和, 通隔, 寒暖, 月令, 歲運,
  體用, 從化, 陰陽順逆.
- ★ 《滴天髓闡微》 1947 via `texts/rules/BZ-02.md`: hidden stems, 本氣為主,
  寅申沖.
- 《窮通寶鑑》, zh.wikisource.org/zh-hant/穷通宝鉴 (web): 正月甲木 and 論木.
- `texts/rules/BZ-01…BZ-09.md` and `texts/localcat/bazi.md`: the corpus (淵海
  子平 ★, 中国古代算命术, 子平真詮 ★, 闡微 ★).
- ★ 《命理新論》 via `docs/sources.md` § calendrical layer: true solar time,
  midnight, dongzhi.
- ★ 《遁甲演義》 via `docs/sources.md` § 年命: 本命 and 行年.
- Korean edition study of 滴天髓, koreascience.or.kr/article/JAKO202123861767325.do
  (web): the recensions and their reprints.
- NCCU repository bibliography, nccur.lib.nccu.edu.tw/ir/handle/140.119/95588
  (web, abstract only): 梁湘潤's titles and 窮通寶鑑 editions.
- 子時 debate pages: uptogo.com.tw, vocus.cc (web): reports of three 子-hour
  practices.
- 大運 pages: lius.cc/n/concept/da_yun, zhuanlan.zhihu.com/p/620756670,
  kknews.cc/astrology/bn38o.html (web): 三日一歲 and the 12-hour rounding.
- 干支各管五年 pages: sohu.com/a/480626923_120557164,
  zhuanlan.zhihu.com/p/683069960 (web): positions attributed to 沈孝瞻,
  任鐵樵, 萬民英 and 邵偉華.
- 土長生 pages: k.sina.cn/article_2983961700_b1dba46402700goh2.html,
  bilibili opus 568152034992880192 (web): 火土 against 水土 同宮.
- 人元司令 pages: zhuanlan.zhihu.com/p/641890940, 64gua.com (web): day
  tables and their variants.
- 藏干 rank pages: zhuanlan.zhihu.com/p/672997915 (web): 「生本氣者為中氣」.
- True-solar-time pages: zhuanlan.zhihu.com/p/629095631, vocus.cc (web): the
  practitioners' dispute and DST 1986–91.
- 盲派 syllabus: bilibili.com/cheese/play/ss677106968 (web): 賓主, 體用, 功神,
  廢神.
- 新派 note: bilibili.com/opus/495680144121178678 (web): stems for 六親.

### English

- Wikipedia, "Four Pillars of Destiny" (web): the received three-to-four-
  pillar story and its sources.
- Richard J. Smith, *Fortune-tellers and Philosophers* (Westview 1991): social
  history of 算命.
- Ho Peng Yoke, *Chinese Mathematical Astrology* (Routledge 2003; TOC checked
  online): the 三式 only, with no 子平.
- Marc Kalinowski in Lagerwey & Kalinowski eds., *Early Chinese Religion I*
  (Brill 2010): the precursors (not re-checked this session).
- Michael Lackner ed., *Fate and Prognostication in the Chinese Literary
  Imagination* (Brill 2020): fate as a cultural notion.
- Joey Yap, *BaZi: The Destiny Code* (2004/05; goodreads, abebooks): the
  modern 扶抑 manual.
- Derek Walters, *Chinese Astrology* (1987); Raymond Lo, *Four Pillars of
  Destiny*; Lily Chung, *The Path to Good Fortune* (1997); Jerry King (titles
  unverified): practitioner literature, no witness value.
