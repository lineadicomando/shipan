/**
 * The options that make a chart reproducible.
 *
 * Different schools produce different charts from identical input. Every such
 * divergence is a parameter here, with a declared default, and it is present
 * from the first release even where only one value is implemented yet:
 * adding one later would break the API, the MCP tools, the CLI and every
 * shared URL at once.
 *
 * No function in the engine reads a global default. Options travel as
 * arguments and a chart carries them in its own output, so that a chart saved
 * today reproduces identically tomorrow.
 */
export interface ChartOptions {
  /**
   * How the ju number is established: 拆補, 置閏 or 茅山.
   *
   * The most divisive parameter of the whole engine. Two practitioners of
   * different schools, given the same instant, will lay out different plates
   * and neither is making a mistake.
   *
   * **It used to have a `yuan` beside it, and that parameter was the seam
   * between two of these three.** `yuan` offered `term` — cut the term into
   * three fives from the instant it began — as a divergence *inside* 拆補,
   * and it was the default. It is not inside 拆補: it is 茅山, which is what
   * 拆補 stops being the moment the 符頭 is not read. 劉文元 parts the two on
   * exactly that point (「其與拆補法不同的是……根本不去考慮日支的子午卯酉為
   * 上元」), 唐頤 says the method 「打破了根據日干支符頭確定三元的規律」, and
   * 神奇之門 defines 拆補 by both conditions at once — the three yuan inside
   * the term *and* the 甲己 cycle. A 拆補 with no 符頭 has nothing to split
   * and nothing to patch. So the seam is a method boundary, the two values
   * are two methods, and `yuan` is gone rather than kept as a second way of
   * saying `method`. → `docs/parameters.md`, `docs/history/40-the-default-was-maoshan.md`
   */
  method: 'chaibu' | 'zhirun' | 'maoshan';

  /**
   * How the heaven plate is derived: rotating (轉盤) or flying (飛盤).
   *
   * `xingfei` is a third arrangement and not a mixture of the two: the nine
   * stars and the 奇儀 are flown through nine palaces and the eight gates are
   * turned round eight, on the hour board. 《奇門遁甲折衷》 argues it from
   * 《極深研幾賦》 — 「星有九必當飛九宮，門有八只可行八面」 — and works two
   * hours of it. `fei` flies the gates as well: 《奇門法竅》 carries the earth
   * plate whole to the hour stem in both dun and the eight gates over the
   * eight outer palaces, its 直使 waiting before the centre rather than
   * entering it, and draws and tabulates the board hour by hour.
   */
  plate: 'zhuan' | 'fei' | 'xingfei';

  /**
   * How many seats the gates of 飛盤 are carried over. Read under `plate: fei`
   * and nowhere else.
   *
   * `eight` is 《奇門法竅》's: the eight gates carried over the eight outer
   * palaces, the 直使 waiting on the palace before the centre the hour its
   * count would reach it. `nine` is 《奇門遁甲鳴法》's and 《奇門旨歸》's: nine
   * seats in their home order, 休死傷杜中開驚生景, the fifth a gate the 旨歸
   * prints as 「中」 and the 鳴法 as 五 with no gate, all nine carried by the
   * 直使 counted through the nine palaces — 「直使為五人罕知」 — so 中 and the
   * 直使 may stand anywhere, the centre included.
   */
  gateSeats: 'eight' | 'nine';

  /**
   * How many spirits 飛盤 lays, and how. Read under `plate: fei` and nowhere
   * else.
   *
   * `eight` is 《奇門法竅》's: the ring of eight round the 卦 from the 直符's
   * palace, 「不用飛宮」, started from the lodging when the 直符 is in the
   * centre. `nine` is 《奇門遁甲鳴法》's and 《奇門旨歸》's: 太常 seated between
   * the fifth and the sixth, and the nine flown through the nine palaces from
   * the 直符's, forward under yang and back under yin — 「九神…陽遁順飛，陰遁
   * 逆飛，與奇儀無殊」. Which names the middle pair takes is `spirits`, under
   * both.
   */
  spiritRing: 'eight' | 'nine';

  /**
   * How often the earth plate is laid anew.
   *
   * `yuan` lays one plate for the sixty hours of a 元, the six 儀 pinned to
   * the six 甲 — 甲子戊, 甲戌己 and on — which is what every other text on
   * the shelf does. `xun` lays one at the head of every decade, 六戊還原:
   * the ordinary layout begun from the palace that decade's 甲 stands in, so
   * that 甲 is always concealed under 戊. 《奇門遁甲折衷》 states it twice,
   * agreeing palace for palace — 「如陽遁一局第二旬首甲戌在坤二宮，即從坤二上
   * 起甲，逆宮而佈」 — and says everything else is 「仍照常例」. The first
   * decade of a 元 is the same plate under both.
   */
  earthPlate: 'yuan' | 'xun';

  /**
   * Whether to correct clock time to true solar time at the place.
   *
   * The correction has two parts: the longitude's offset from the meridian
   * that defines the zone, and the equation of time. Together they reach a
   * little over an hour, which is more than the width of an hour pillar.
   */
  trueSolarTime: boolean;

  /**
   * Where the year of the pillars begins: at Lichun (立春) or at the lunar
   * new year (正月初一).
   *
   * Lichun is the near-universal choice for the Four Pillars. The lunar new
   * year exists here because some almanac traditions count by it, and because
   * a chart cast between the two dates differs by a full year pillar.
   *
   * **It moves the month pillar with it, and that is not a second decision.**
   * The month branch is the solar term's in either case, but its *stem* comes
   * from the year stem by 五虎遁, so a year pillar that turned at a different
   * instant hands the mnemonic a different stem. Between the two dates
   * `chunjie` therefore reports a month pillar no lichun almanac prints —
   * 2024-02-06 is 癸卯年甲寅月 under it and 甲辰年丙寅月 under lichun.
   * Which of the two an almanac counting by the lunar new year would itself
   * print is a question no source consulted here answers, so the rule is
   * applied as stated rather than special-cased. See `docs/sources.md`.
   *
   * `dongzhi` turns the year pillar at the winter solstice and leaves the
   * month pillar where 立春's year puts it: 《命理新論》 works a birth after
   * 冬至 as 「年柱應為下一年的干支…月柱仍為甲子」. So it moves one pillar for
   * the six weeks between the solstice and 立春, and nothing else.
   */
  yearBoundary: 'lichun' | 'chunjie' | 'dongzhi';

  /**
   * Where the day pillar turns over.
   *
   * `zishi` turns it at 23:00, when the hour of the Rat opens; `midnight`
   * holds it to the civil date. They disagree only for births in that one
   * hour, and there they disagree about the day pillar — a quarter of the
   * chart, changing nothing else.
   *
   * The hour pillar is *not* in dispute: from 23:00 its stem is read from the
   * day the hour of the Rat opens, under either setting. That is what the
   * doctrine of the late hour of the Rat says, and it is why `midnight` is
   * not simply "everything stays put".
   */
  dayBoundary: 'zishi' | 'midnight';

  /**
   * Which family of Qi Men chart: hour, day, month or year.
   *
   * A family is a board of its own and not the hour board reground. `rijia`
   * lays eight gates and nine stars of its own off the day and has no plate of
   * stems, so it is answered by `computeDayChart` and reads `dayGates` and
   * `dayDun` where the hour board reads everything else here. `nianjia` is the
   * hour board's procedure laid on the year pillar, always 陰遁, and is
   * answered by `computeYearChart`: it reads `yearYuan` and, of the hour
   * board's, the four that say how a turned plate treats its centre and names
   * its spirits — `centreLodging`, `centreTravel`, `centreStem`, `spirits`.
   * `yuejia` is the same procedure laid on the month pillar, answered by
   * `computeMonthChart`, and reads `monthYuan` where the year reads `yearYuan`.
   */
  system: 'shijia' | 'rijia' | 'yuejia' | 'nianjia';

  /**
   * How a day board's seven other gates follow 休門. `system: rijia` alone.
   *
   * `fei` flies them over the eight palaces in the order of their numbers, as
   * the 金函玉鏡's 八門三奇出行定局 enumerates, and counts the same way the
   * whole year, that 定局 naming no half. `zhuan` turns them round the eight,
   * with the sun on the day of a yang stem and against it on a yin one, and
   * mirrors the count in the yin half: 《日家奇門》's table. `shun` turns them
   * round the eight with the sun on every day, whatever the stem: the sixty
   * day boards of 寶鏡圖, 《御定奇門大全》卷六十一–六十四. It mirrors the count
   * in the yin half as `zhuan` does, which that work, laying no yin half,
   * never shows.
   */
  dayGates: 'fei' | 'zhuan' | 'shun';

  /**
   * Where a day board's year divides into its yang and yin halves.
   *
   * `solstice` at 冬至 and 夏至. `yang` does not divide it: every day is
   * counted as yang, one board to a day of the sixty all year, as the 統宗
   * states, 「其起九星八門之法，不必復分陰遁陽遁」, and 寶鏡圖 prints them.
   */
  dayDun: 'solstice' | 'yang';

  /**
   * Which palace a day board's count of 休門 opens from at 甲子. `system:
   * rijia` alone. It moves the gates and never the stars.
   *
   * `kan` opens it at 坎, every work's 日家 but one verse's; under a turned
   * reading of `dayGates` the yin half opens it at 離 and runs back. `siqi`
   * opens it at a palace for every four terms, 坎 兌 巽 from 冬至 and 離 震 乾
   * from 夏至, and runs it forward the whole year: the 大八門逐日出行訣 of the
   * 金函玉鏡, 「冬至四氣…乃休門在坎也」. The verses place 休門 alone, so the
   * seven behind it stand as `dayGates` says.
   */
  dayRest: 'kan' | 'siqi';

  /**
   * Which hours of a day board 喜神 marks. `system: rijia` alone. The bearing
   * of the day does not move with it.
   *
   * `wuhu` marks one hour a day, the 丙 counted from 寅 by 五虎遁: the entry
   * 《協紀辨方書》卷七 gives 喜神, 「甲己之干用五虎元起丙寅，寅為艮，故在艮也」.
   * `wushu` marks every hour whose own stem, by 五鼠遁, is 丙 or 丁, two to four
   * a day: the 神煞起例, which the same juan reports, 「得丙丁則為喜神」.
   */
  xishenHour: 'wuhu' | 'wushu';

  /**
   * Which 局 each 元 of a year board takes, in a round of a hundred and eighty
   * years. `system: nianjia` alone; always 陰遁.
   *
   * `yisiqi` lays the 上元 on 一局, the 中元 on 四局 and the 下元 on 七局:
   * 《遁甲演義》卷一, 「上元六十年以陰遁一局加之，中元六十年以陰遁四局加之，下元六十年
   * 以陰遁七局加之」, and 《奇門遁甲統宗》卷二's 附年奇門起例 in the same order.
   * `yiqisi` lays them on 一, 七 and 四: the 年家定局 of 遁甲集成 第三冊,
   * 「以一七四為法」, and 《御定奇門大全》卷二十九's 奇門古本, which works 1648 on it.
   */
  yearYuan: 'yisiqi' | 'yiqisi';

  /**
   * Which 局 a month board takes, by the five years it falls in. `system:
   * yuejia` alone; always 陰遁. A 元 of the month is five years, sixty months,
   * opened by a 甲 or a 己 year, and the branch of that year decides the 局.
   * The values are named for the branches and not for 孟 and 仲, which one
   * holder labels the other way round.
   *
   * `ziwu` lays the five years opened on 子午卯酉 on 一局, those on 寅申巳亥 on
   * 四局 and those on 辰戌丑未 on 七局: 《奇門遁甲統宗》卷二 附月奇門起例,
   * 「甲子至戊辰…為上元二十年用陰遁一局，己巳至癸酉…為中元二十年用陰遁四局，
   * 甲戌至戊寅…為下元二十年用陰遁七局」, and 《奇門法竅》's 論月奇法 enumerating
   * the same twenty years of each. `yinshen` lays those on 寅申巳亥 on 一局,
   * 子午卯酉 on 七局 and 辰戌丑未 on 四局: 《遁甲演義》卷一, 「甲己遇四孟為上元。
   * 在一宮起甲子。甲己遇四仲為中元。在七宮起甲子。甲己遇四季為下元。在四宮起甲子」.
   * `yiqisi` lays the 統宗's three groups on 一局, 七局 and 四局: 月家奇門定局,
   * in 遁甲集成 第三冊, 「甲己臨仲上元…以陰遁一局」, 「甲己臨孟作中元…以陰遁七局」,
   * 「臨季下元為定局…以陰遁四局」.
   * `yuejian` takes the 元 from the month pillar itself, 陽 after 冬至 and 陰
   * after 夏至: the 統宗's second rule, 「甲己加四仲月為上元，加四孟月為中元，加四季月
   * 為下元，亦冬至用陽遁，夏至用陰遁」, which names no 局 and is refused.
   */
  monthYuan: 'ziwu' | 'yinshen' | 'yiqisi' | 'yuejian';

  /**
   * Where the five years of a month board turn into the next. `system: yuejia`
   * alone.
   *
   * `nianzhu` turns them with the year pillar, at 立春 unless `yearBoundary`
   * moves it. `jiazi` turns them at the 甲子 month, the eleventh of a 戊 or a
   * 癸 year, so that sixty months run from 甲子 to 癸亥 whole: 月家奇門定局,
   * 「康熙二十七年戊辰十一月甲子交二十八年己巳中元符頭」. The two part on two
   * months in sixty, 甲子 and 乙丑.
   */
  monthTurn: 'nianzhu' | 'jiazi';

  /**
   * Where the centre lodges (寄宮).
   *
   * The centre has no direction, no gate and no spirit, so whatever the ju
   * puts there has to be read somewhere else. `kun` sends it to the palace of
   * Kun always, which is the 《奇門遁甲統宗》's. `dun` sends it to Kun in a
   * yang chart and to Gen in a yin one, as 《御定奇門寶鑑》 reports of a variant
   * copy; `dunni` the other way round, to Gen under yang and Kun under yin,
   * which the 《奇門遁甲折衷》 reports a 《元經》 as saying. `bajie` walks it
   * through all eight palaces with the eight 節, three terms to each, which
   * the 折衷 holds; `siyu` through the four corners, six terms to each, which
   * it reports of 耕山陳氏.
   *
   * Under any of them the centre takes everything its host has: 「有宮寄則有
   * 門」 — the gate it is read by is the host's.
   *
   * It is a parameter and not a constant for the reason every divergence here
   * is one: the palace the centre lodges in decides which palace the chief and
   * the chief gate are read from, so two schools cast measurably different
   * charts from it. It was a hardcoded 2 until the parameter existed, which
   * made this engine's school implicit — the one thing this project says it
   * will not do.
   */
  centreLodging: 'kun' | 'dun' | 'dunni' | 'bajie' | 'siyu';

  /**
   * What decides the two names the fifth and sixth spirits wear.
   *
   * The ring is the same ring under every answer: eight seats, and the middle
   * pair differs in the **name** and in nothing else — same star, same gate,
   * same stem, same palace. What the schools part over is which fact selects
   * the name.
   *
   * `dun` is the 陰陽異名 convention this engine follows: 勾陳 and 朱雀
   * preside while the yang half of the year runs, 白虎 and 玄武 while the yin
   * half does. `fixed` is 《御定奇門寶鑑》's — the eight names stand in both
   * dun and only the order they are counted in reverses. `baihu` is the
   * seating 《奇門遁甲全局》 holds, 白虎 at the fifth seat and 勾陳 at the
   * sixth. `huwu` is the yin names standing in both dun, 白虎 fifth and 玄武
   * sixth, as the hour tables of 《御定奇門大全》卷五–十 name them on yang
   * boards — the mirror of `fixed`.
   *
   * **One more answer exists and is deliberately not a value here.**
   * 《奇門遁甲金鏡寶鑑》 keys the choice to what is being divined —
   * 「如占病、占賊，則勾、雀二神可換虎、武用」 — which is a licence granted to
   * the reader at the moment of reading and not a rule that lays a different
   * board. `docs/refusals.md` § "The middle pair named by the matter" argues
   * it: a chart is a function of its instant, the question enters at the 用神,
   * and a parameter here would be that first interpretive act computed.
   */
  spirits: 'dun' | 'fixed' | 'baihu' | 'huwu';

  /**
   * Where the 值符 spirit is seated, which the other seven follow round.
   *
   * `tianpan` seats it where the heaven-plate 值符 lands, at every hour: the
   * palace of the hour's stem on the earth plate. 《奇門遁甲統宗》卷二 states it
   * as a rule, 「以最上盤之值符加於九星值符所臨之宮」, and the hour tables of
   * 《御定奇門大全》卷五–十 lay it — of the 39 spirit claims there that tell the
   * two seats apart, 38 stand where this value puts them.
   *
   * `yinshi` keeps that seat at a 甲 to 戊 hour and moves it at a 己 to 癸
   * hour to the palace the decade's instrument stands in on the earth plate,
   * and to that palace whatever the hour when the heaven-plate 值符 lands in
   * the centre. It is the 奇門秘訣's, 《御定奇門大全》卷四十七, commenting on
   * the 煙波釣叟歌: 「如遇己庚辛壬癸五時為陰者，看地盤直符坐何宮，即於何宮起
   * 直符；如直符入中宮，無論陰陽，俱從地盤起符」. Its 陰 and 陽 are the five
   * stems either side of 戊, not the stems' own polarity: 庚 and 壬 are yin
   * hours here.
   *
   * It moves where the ring starts and nothing else. The order of the eight,
   * which way they run and what the middle pair is called are `spirits` and
   * the dun, as the same commentary has them — 「陽符順…陰符逆布」.
   */
  spiritSeat: 'tianpan' | 'yinshi';

  /**
   * Whether the eight spirits have a phase, and which: what a lens may relate
   * them by. It moves no seat and no name, and nothing on the board but the
   * lens.
   *
   * `none` gives them none, and a lens keeps them by their kind and relates
   * them to nothing. 幺學聲 《奇門遁甲現代應用技術》 (2005) lists a phase for
   * each and then refuses it any part in 生剋: 「預測中亦不按五行屬性參與生克
   * 制化，只代表自身的信息含義」.
   *
   * `branch` gives each spirit the phase of the branch or trigram it is
   * identified with — 直符 is 天乙貴神 and earth, 螣蛇 is 巳 and fire, 太陰 酉
   * metal, 六合 卯 wood, 白虎 申 metal, 玄武 子 water, 九地 坤 earth, 九天 乾
   * metal, and in the edition's note 勾陳 earth and 朱雀 fire. The 奇門秘訣's,
   * 《御定奇門大全》卷四十七, under 「八神所屬之五行」.
   *
   * `huaqi` is 《奇門遁甲秘笈大全》卷六's 九神主論章, which parts from it at
   * two spirits: 值符 is fire, 「其體屬火」, and 螣蛇 earth, 「丁火之化氣，其實
   * 屬陰土」. The other eight agree.
   *
   * `taiyinshui` is `huaqi` with 太陰 as water, the list 《奇門旨歸》卷一 prints
   * under 「九神五行」. That list is a copy of the 秘笈大全's, and a variant of a
   * copy is not a school: the value stands as an exception, on the user's word.
   */
  spiritPhase: 'none' | 'branch' | 'huaqi' | 'taiyinshui';

  /**
   * Where the repeated block goes under 置閏.
   *
   * `solstice` is 《奇門遁甲統宗》's placement, which this engine computes: the
   * block repeated to pay off the drift is 芒種 or 大雪. `runyue` is
   * 《奇門遁甲金鏡寶鑑》's, which repeats instead whichever term the year's
   * leap month falls under and rejects the solstice placement as a
   * convenience — 「於理法都不是」.
   *
   * A divergence genuinely **inside** 置閏, and declared as one rather than as
   * a fourth `method`: what parts these two is not how the ju is established
   * but where one method puts its own repetition — both read the yuan from the
   * 符頭 and both carry the drift, which is what makes them one method. That
   * test is worth stating because `yuan` failed it and was a `method`
   * boundary written as a divergence for a whole phase.
   */
  leap: 'solstice' | 'runyue';

  /**
   * What the five seasonal states are read from.
   *
   * `season` is the ordinary 五行 statement and what this engine computes:
   * what the season generates is 相, what generates it 休, what controls it
   * 囚, what it controls 死. `star` is 《奇門遁甲金鏡寶鑑》卷之四's, which reads
   * the same four from the star instead and tabulates all nine that way —
   * swapping 相 with 休 and 囚 with 死, and leaving only 旺 in common.
   *
   * It is reported for every star and every gate on every board, so the two
   * readings part on nearly every cell of the answer.
   */
  strengths: 'season' | 'star';

  /**
   * Where earth's season begins.
   *
   * `quarters` gives the four months that close the seasons — 辰, 未, 戌, 丑 —
   * to earth entire, which is what `seasonElement` computes. `eighteen` gives
   * earth only the last eighteen days of each and leaves the first two-thirds
   * to the season that is ending.
   *
   * It feeds the states above, so it decides 旺相休囚死 for every star and
   * every gate on the board, and the two answers part for two-thirds of each
   * of those four months.
   */
  earth: 'quarters' | 'eighteen';

  /**
   * Whether the lodged stem and star travel with their host.
   *
   * Where the 符頭 stands in the centre, `stay` leaves the centre's stem and
   * star where they are and `travel` carries them to the hour's palace with
   * the host — which is the same board seen from outside as «天禽 merged with
   * 天芮 and the centre starless». The outer eight agree either way.
   *
   * Both sides are in print. 《奇門遁甲金鏡寶鑑》 tabulates all eighteen 局
   * with the centre travelling; 《御定奇門寶鑑》 lodges the centre's decade out
   * — 「甲辰在中宮，寄於坤二」. This engine computes the second and declares
   * the first.
   */
  centreTravel: 'stay' | 'travel';

  /**
   * Where the centre's stem stands on the heaven plate, when the plate turns.
   *
   * Under 中宮寄坤 the palace that hosts the centre holds two stems on the
   * earth plate, its own and the centre's (`PalaceContents.lodged`), and the
   * turn carries the host's away to another palace. `centre` leaves the
   * centre's stem where it is, so the turn carries the host's alone. `host`
   * carries the centre's with it, so the palace the host's stem comes to holds
   * both, and the second is `PalaceContents.heavenLodged`.
   *
   * 《御定奇門大全》卷五–十 reads every hour the second way: in 陽遁六局, 乙 is
   * the centre's stem, and at 乙丑 the host's 癸 comes to 巽 and the table
   * reads 「乙景在巽」. 《奇門探索錄》卷三 reads one board the same way and
   * its own 夾注 objects — 「中宮天禽帶乙奇，此云天芮帶到，於理不合」. No text
   * is named for the first, which this engine computes by default.
   *
   * It moves no star, no gate and no spirit: one stem rides a second palace,
   * and the 格 a stem makes over the one below are read there too. On the
   * flown plate nothing lodges, so it is in force on the turned plate alone.
   */
  centreStem: 'centre' | 'host';

  /**
   * The palace 丁 is buried in (入墓).
   *
   * One cell of the four `TOMB` holds, and the only one two texts part on.
   * `gen` is 《奇門遁甲統宗》's 奇門四十格 — 「丁奇艮宮」. `qian` is
   * 《遁甲符應經》's, under 璋曰 and in both its copies: 「六丙月奇、六丁星奇在
   * 六宮」, 丁 with the 奇 whose phase it shares. 乙 in 坤 and 丙 in 乾 are the
   * same under both.
   *
   * It moves one mark on a board and no plate: a 丁 on the heaven plate over
   * 艮 is 入墓 under the first and not under the second, and over 乾 the other
   * way about.
   */
  dingTomb: 'gen' | 'qian';

  /**
   * The palace 乙 is buried in (入墓).
   *
   * `kun` is the 統宗's 「乙奇坤宮」, the 符應經's 「六乙日奇臨二宮」 and the verse
   * of 《吉凶格解》, 「六乙臨坤請避之」: the cell that parts from the twelve
   * stages. `qian` is the same verse as 《奇門遁甲秘笈大全》卷十五 prints it,
   * 「乙丙臨乾請避之」, and 奇門秘訣's 三璋, who rejects 乙 in 二 for a stem
   * buried by its own polarity: 乙 with 丙 in 乾, where the twelve stages put
   * the tomb of 乙 at 戌.
   *
   * It moves one mark and no plate, as `dingTomb` does, and the two are axes
   * apart: each text names the palace of each 奇.
   */
  yiTomb: 'kun' | 'qian';

  /**
   * Which relation of a gate to its palace is named 門迫.
   *
   * `menzhigong` is the gate controlling its palace, the thirteen cells
   * `menpo` derives: the 統宗卷一's list, the cells of 《遁甲符應經》 and the
   * verse of 《奇門遁甲秘笈大全》卷十五, 「驚開三四休臨九…吉門被迫吉不就」.
   * `gongzhimen` is 《吉凶格解》's, 《御定奇門大全》卷五十八–五十九: 「門迫宮制門，
   * 宮迫門制宮」. Under it the palace controlling its gate is 門迫, and the
   * gate controlling its palace is marked too, as 宮迫, which the same work
   * calls 宮迫制格 and gives 「主百事不吉」.
   *
   * It moves marks and no plate: the relation each palace reports is the same
   * under both, and only the name it carries changes.
   */
  menpo: 'menzhigong' | 'gongzhimen';

  /**
   * What makes a 奇 得使 (三奇得使).
   *
   * `liuyi` is the transmitted rule: the 奇 on the heaven plate over the 儀 of
   * one of its two decades on the earth plate — 乙 over 己 or 辛, 丙 over 戊 or
   * 庚, 丁 over 壬 or 癸. 《奇門遁甲統宗》's 四十格 prints it as 「乙奇加甲午
   * 甲戌　丙奇加甲子甲申　丁奇加甲寅甲辰」, and 《遁甲符應經》, 《遁甲演義》
   * and 《吉凶格解》 state it alike. `zhishi` is 張志春's, 《奇門遁甲開悟之門》
   * p. 120: a 奇 on the heaven plate in the palace the 值使 gate stands in,
   * 「無論地盤六儀如何」, which the same author calls a provisional opinion.
   *
   * Both mark it 吉, as every text that names it does. Three of the six cells
   * of `liuyi` are also 凶 pairings the board marks in their own right, which
   * the 演義 calls 「尚有微疵不吉」: the two marks stand side by side.
   */
  deshi: 'liuyi' | 'zhishi';

  /**
   * Which table of 十干克應 names the stem of the heaven plate over the stem
   * below it.
   *
   * The table has eighty-one cells and the lines that carry it name them
   * differently. `shared` lays the sixteen that two independent lines name
   * alike — the 煙波釣叟歌 and the tables — which is a convention of this
   * engine and the choice no line makes. `jinhan` lays 《金函玉鏡》卷二
   * 十干克應訣 whole, bar the one cell that would collide with the board's own
   * 伏吟, with that text's fortune where it gives one outright. `xianji` lays
   * 奇門仙機's 干論, a line that names each cell by an image of the stem above:
   * seventy-seven cells, the four its print leaves unnamed left out, with its
   * fortune where it states one that nothing after it changes. It moves marks and no plate.
   */
  stemPairs: 'shared' | 'jinhan' | 'xianji';

  /**
   * Which register of 神煞 the almanac's page carries (曆注).
   *
   * `xieji` is the only value implemented: what 《協紀辨方書》 ratifies, cut to
   * what bears on the quality of a day and the bearing of a direction. There
   * are hundreds of 神煞 and they diverge by lineage far more than the schools
   * of dunjia do, so a second register must be able to arrive without breaking
   * a shared link — which is why this exists before there is anything to
   * choose.
   *
   * **It is the one option the page reads, and the exception proves the rule
   * it lives by.** `dayBoundary` and `trueSolarTime` say how an *instant* is
   * read and never reach the almanac, because a page belongs to a date and the
   * same date is the same page for everybody. This says which *book* was
   * copied out, which is a fact about the page itself — the parallel of
   * `method` in dunjia, not of `dayBoundary`.
   */
  shensha: 'xieji';
}

/**
 * What the engine assumes when a surface says nothing.
 *
 * Read this only where a surface builds its own defaults. Passing it into the
 * engine is the caller's job, never the engine's. Frozen, because a surface
 * that could write to it would change what "default" means for every caller
 * after it: spread it and set the copy.
 */
export const DEFAULT_OPTIONS: ChartOptions = Object.freeze({
  method: 'chaibu',
  plate: 'zhuan',
  gateSeats: 'eight',
  spiritRing: 'eight',
  trueSolarTime: true,
  yearBoundary: 'lichun',
  dayBoundary: 'zishi',
  system: 'shijia',
  dayGates: 'fei',
  dayDun: 'solstice',
  dayRest: 'kan',
  xishenHour: 'wuhu',
  yearYuan: 'yisiqi',
  monthYuan: 'ziwu',
  monthTurn: 'nianzhu',
  centreLodging: 'kun',
  earthPlate: 'yuan',
  spirits: 'dun',
  spiritSeat: 'tianpan',
  spiritPhase: 'branch',
  leap: 'solstice',
  strengths: 'season',
  earth: 'quarters',
  centreTravel: 'stay',
  centreStem: 'centre',
  dingTomb: 'gen',
  yiTomb: 'kun',
  menpo: 'menzhigong',
  deshi: 'liuyi',
  stemPairs: 'shared',
  shensha: 'xieji',
});

/** Where on Earth the chart is cast. */
export interface Place {
  /** Decimal degrees, positive north. */
  latitude: number;
  /** Decimal degrees, positive east. */
  longitude: number;
  /** IANA identifier, e.g. `Asia/Shanghai`. */
  timezone: string;
}

/** The five phases. Toneless pinyin, as everywhere the domain is Chinese. */
export type Element = 'mu' | 'huo' | 'tu' | 'jin' | 'shui';

export const ELEMENT_HANZI: Record<Element, string> = {
  mu: '木',
  huo: '火',
  tu: '土',
  jin: '金',
  shui: '水',
};

/** The five phases said aloud, beside `ELEMENT_HANZI`. */
export const ELEMENT_PINYIN: Record<Element, string> = {
  mu: 'mù',
  huo: 'huǒ',
  tu: 'tǔ',
  jin: 'jīn',
  shui: 'shuǐ',
};
