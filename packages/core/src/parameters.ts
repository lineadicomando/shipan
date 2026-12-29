import type { MessageKey } from '@shipan/i18n';
import { ChartError } from './errors.js';
import type { LiurenOptions } from './liuren.js';
import type { BaziOptions } from './bazi/index.js';
import type { NianmingOptions } from './nianming.js';
import type { QizhengOptions } from './qizheng.js';
import type { TaiyiOptions } from './taiyi.js';
import type { ChartOptions } from './types.js';
import { holdingOf, type WitnessId } from './witnesses.js';
import type { ZiweiOptions } from './ziwei/index.js';

/**
 * Every school divergence, declared once: its values, which of them this
 * engine computes, and what it assumes when a caller says nothing.
 *
 * `docs/parameters.md` states the rule this file serves — no school is
 * implicit, so every divergence is a parameter with a declared default,
 * present in the input type from the start, and a value the engine has not
 * implemented is **refused rather than substituted**. What the rule did not
 * say is where the answer to «which values are implemented» is kept, and the
 * answer was: in five places at once. Each board spelled it out at its own
 * `throw` — `implemented: 'zhongqi'` — the table in `docs/parameters.md` said
 * it again in prose, `apps/web/src/lib/vocabulary.ts` said it a third time as
 * the list a form may offer, the CLI's help a fourth as the words after a
 * flag, and the MCP tool schema a fifth as an enum an agent is handed. The
 * only one of the five the compiler could see was the literal inside the
 * throw, which is the copy nobody reads. `docs/parameters.md` had already
 * drifted by a whole board.
 *
 * **A value moving from refused to implemented is one fact and is now one
 * edit here.** The refusals read this table, so a `false` turned `true`
 * without the code behind it fails the board's own tests rather than
 * answering with the wrong chart. The four surfaces above keep lists of their
 * own, because what each *offers* is a choice — a form and a tool schema name
 * only what can be computed, since an option that can only come back as an
 * error is not a choice, while the page names every declared value because a
 * reader weighing a school needs to know the others exist. What they no
 * longer keep is the fact: each is asserted against this table by a test, so
 * a list that falls behind fails rather than misinforms.
 *
 * **It is a description and not a validator.** Nothing here checks that a
 * caller's string is one of the declared values: TypeScript does that for a
 * caller in this repository, and a surface taking a value off a URL refuses
 * an unknown one with `UNKNOWN_IDENTIFIER` before the engine is reached —
 * which is a different error, meaning «no school is called that» rather than
 * «that school is not computed here». Both survive: an undeclared value
 * reaches `requireImplemented` as a value no entry matches, and is refused as
 * unimplemented, which is the true statement about it.
 */

/** Which layer of the engine a divergence belongs to. */
export type ParameterBoard =
  | 'qimen'
  /** 八字, which shares the pillars' three and decides three things for itself. */
  | 'bazi'
  | 'liuren'
  | 'qizheng'
  | 'taiyi'
  | 'ziwei'
  | 'almanac'
  | 'nianming'
  /**
   * The calendrical layer under every board, which is why it is a board here
   * and is not one anywhere else.
   *
   * `trueSolarTime`, `yearBoundary` and `dayBoundary` are declared in
   * `ChartOptions` beside dunjia's own, because that is the type a chart
   * carries, and they are not dunjia's: they say how an *instant* is read
   * into pillars, and 八字, 六壬 and every board built on those pillars
   * inherits the answer. Filed under `qimen` they would make 八字 a board
   * with no divergences at all, which is false — it has three and shares
   * every one of them.
   */
  | 'pillars';

/**
 * One value a parameter can take.
 *
 * `name` is present where the value **names** something — a method, a
 * register, a book, a boundary — and absent where the identifier is already
 * an English word for a rule (`midnight`, `ascendant`, `off`).
 *
 * **It is a pair and never a glyph alone.** The identifier is not the
 * reading, however often it looks like one: `xieji` is 協紀辨方書 and says
 * two of its five syllables, `quanshu` is 紫微斗數全書 and says two of six,
 * `zhuan` is 轉盤 and says one of two. A reader who does not read Chinese
 * meets a shape they cannot pronounce, look up, or ask anybody about —
 * which is precisely the reader every surface here is built for. So the
 * reading travels with the glyph as it does for every other named thing in
 * this engine, and `pinyin.test.ts` holds these to the same structural check
 * as the gates and the stars: one toned syllable per character, one word,
 * lower case.
 */
export interface ParameterValue<V> {
  readonly id: V;
  /**
   * What this value is called, where the parameter carries a `label`.
   *
   * One per implemented value: what a surface offers is a choice, and a value
   * that can only come back a 501 is not one.
   */
  readonly says?: MessageKey;
  /**
   * A line a form prints under the control, when this value is chosen.
   *
   * It weighs the readings against each other, «the first» and «the second»,
   * so it is read where the options stand listed and nowhere else. A
   * transcript carries the value in force alone, and leaves the note out.
   */
  readonly note?: MessageKey;
  readonly name?: { readonly hanzi: string; readonly pinyin: string };
  /**
   * Whether the engine computes it.
   *
   * `false` is not a promise that it one day will, and `true` is not always
   * a promise kept the way the entry reads. A refused value is here for the
   * reason every other one is: the parameter has to exist before there is a
   * second value, or adding it breaks the API, the MCP tools, the CLI and
   * every shared URL at once.
   *
   * **`maoshan` is the value that shows what this flag cannot catch.** It sat
   * here `false`, refused as having no reference in the world, while the
   * engine computed it by default under another value's name — because the
   * rule was shipped as `yuan: 'term'`, a divergence supposedly inside 拆補.
   * This table says which values are *offered*; nothing in it can say that
   * two entries name one rule. What caught it was a year of hours run against
   * an outside implementation: 100 % against 茅山, 47.66 % against 拆補.
   * → `docs/history/40-the-default-was-maoshan.md`
   */
  readonly implemented: boolean;
  /**
   * The witnesses that hold this value, by their key in `WITNESSES`.
   *
   * Absent says «not yet attributed», which is a state and not a blank:
   * `holdingOf` reads it, and a board laid on such a value says so rather
   * than passing for one some text lays. It is filled an art at a time, as
   * each is read for who holds what — `docs/sources.md` § "What a value named
   * for a school must show" is what an attribution has to show first.
   *
   * It is not `name`: a value is named for its rule, so that a second line
   * found holding the same reading does not find it named for the first.
   */
  readonly heldBy?: readonly WitnessId[];
  /**
   * The witnesses that state this value and reject it, where none holds it.
   *
   * A reading its only witnesses argue against is declarable when what they
   * report is enough to reconstruct it without contradiction. A holder found
   * later goes in `heldBy`, and `holdingOf` then reads that instead.
   */
  readonly reportedBy?: readonly WitnessId[];
}

export interface Parameter<V> {
  readonly board: ParameterBoard;
  /**
   * What the divergence is called, where a reader can be offered a choice.
   *
   * Present on the parameters the engine computes **more than one** value of,
   * and absent on the rest: a divergence declared and refused is not a choice,
   * and a word for it would be a word nobody is shown. `docs/parameters.md`
   * § "A declared default is not a hidden school" is why it is here at all —
   * the value in force travels on every surface, so the words for it belong to
   * the declaration and not to one of them.
   *
   * A key and not a string, because the engine does not localise: the catalogs
   * hold the wording and this holds which wording.
   */
  readonly label?: MessageKey;
  /**
   * A divergence *inside* another one, in force only where that one stands on
   * a value.
   *
   * It is doctrine rather than presentation: `leap` divides 置閏, so under
   * 拆補 or 茅山 nothing is repeated and where the repetition goes decides
   * nothing. Reported beside those boards it would name a choice the method
   * never had to make. `centreStem` divides the turned plate the same way,
   * since nothing lodges on the flown one, and `centreTravel` both plates
   * whose 直使 can reach the centre, which 飛盤's never does. A list names
   * every value the divergence is in force under.
   */
  readonly inside?: { readonly id: string; readonly value: string | readonly string[] };
  /**
   * The family of 奇門 a parameter belongs to, where it belongs to one.
   *
   * A family is a board of its own: a day board has no plate of stems to turn
   * and no centre to lodge, and the hour board has no gates of a day. Naming
   * the hour board's method beside a day board would report a choice that
   * board was never laid by. Absent on `system` itself and on every other
   * art's parameters.
   *
   * **A list where several families read one parameter.** The year and month
   * boards are the hour board's procedure on another pillar, so how a turned
   * plate treats its centre and names its spirits is read on all three;
   * `readsOn` is the one test.
   */
  readonly family?: Family | readonly Family[];
  readonly values: readonly ParameterValue<V>[];
  /** What the engine assumes when a caller says nothing. */
  readonly default: V;
  /**
   * The code a refusal carries, where it is not `OPTION_NOT_IMPLEMENTED`.
   *
   * One parameter has its own, and it is the ju's `method`:
   * `METHOD_NOT_IMPLEMENTED` shipped before any other divergence had been
   * declared, it is part of the API a caller reads and a surface translates,
   * and folding it into the general code to tidy this table would change
   * what every existing client sees for the most divisive option here. It is
   * a fact about the parameter, so it is recorded on the parameter.
   */
  readonly refusal?: 'METHOD_NOT_IMPLEMENTED';
}

/**
 * The parameters of one options type, keyed by the option itself.
 *
 * Mapped over `keyof O` rather than written as a list, and that is the whole
 * guard: an option added to an interface without an entry here does not
 * compile. A registry that could silently miss a divergence would be worse
 * than no registry, because it would be read as complete.
 */
export type ParameterSet<O> = { readonly [K in keyof O]-?: Parameter<O[K]> };

/** The parameters `ChartOptions` carries: dunjia's, the pillars' and the almanac's. */
export const CHART_PARAMETERS: ParameterSet<ChartOptions> = {
  method: {
    board: 'qimen',
    family: 'shijia',
    label: 'form.qimen.method',
    values: [
      {
        id: 'chaibu',
        name: { hanzi: '拆補', pinyin: 'chāibǔ' },
        says: 'form.qimen.method.chaibu',
        note: 'cli.note.method',
        implemented: true,
        // The 法竅 states it three times and works two cases: the term changes
        // at its instant, the 元 is the day's 符頭 — 「專以交節之時刻日支而定三元，
        // 以甲、己為符頭」 (卷二 論時奇法).
        heldBy: ['shenqi', 'faqiao'],
      },
      {
        id: 'zhirun',
        name: { hanzi: '置閏', pinyin: 'zhìrùn' },
        says: 'form.qimen.method.zhirun',
        note: 'cli.note.method',
        implemented: true,
        heldBy: ['tongzong', 'qimendaquan'],
      },
      {
        id: 'maoshan',
        name: { hanzi: '茅山', pinyin: 'máoshān' },
        says: 'form.qimen.method.maoshan',
        note: 'cli.note.method',
        implemented: true,
        heldBy: ['qiwu', 'tujie'],
      },
    ],
    default: 'chaibu',
    refusal: 'METHOD_NOT_IMPLEMENTED',
  },
  plate: {
    board: 'qimen',
    family: 'shijia',
    // How what stands over the palaces is moved. Three readings are computed
    // and each is a board somebody lays: turned, flown whole, or flown above
    // and turned below.
    label: 'form.qimen.plate',
    values: [
      {
        id: 'zhuan',
        name: { hanzi: '轉盤', pinyin: 'zhuànpán' },
        says: 'form.qimen.plate.zhuan',
        note: 'form.qimen.plate.note',
        implemented: true,
        // 《御定奇門大全》卷五–十 turns it in every one of its 1080 hours.
        heldBy: ['tongzong', 'qimendaquan'],
      },
      // The earth plate carried whole to the hour stem, the gates carried over
      // the eight and their 直使 waiting before the centre: 《奇門法竅》's, stated
      // in 卷二 and 卷五, drawn on 36 boards and tabulated over 1080 hours.
      {
        id: 'fei',
        name: { hanzi: '飛盤', pinyin: 'fēipán' },
        says: 'form.qimen.plate.fei',
        note: 'form.qimen.plate.note',
        implemented: true,
        heldBy: ['faqiao'],
      },
      // The stars and the 儀 flown, the gates turned: the 折衷's, argued from
      // 《極深研幾賦》 and worked hour by hour in its own pages.
      {
        id: 'xingfei',
        name: { hanzi: '星飛門轉', pinyin: 'xīngfēiménzhuàn' },
        says: 'form.qimen.plate.xingfei',
        note: 'form.qimen.plate.note',
        implemented: true,
        heldBy: ['zhezhong'],
      },
    ],
    default: 'zhuan',
  },
  gateSeats: {
    board: 'qimen',
    family: 'shijia',
    // Two 飛盤 parting over the gates: eight carried over eight, the 直使 never
    // in the centre, or nine seats carried over nine with 中 the fifth. See
    // `docs/sources.md` § "《奇門遁甲鳴法》" and § "《奇門旨歸》".
    label: 'form.qimen.gateSeats',
    inside: { id: 'plate', value: 'fei' },
    values: [
      {
        id: 'eight',
        says: 'form.qimen.gateSeats.eight',
        note: 'form.qimen.gateSeats.note',
        implemented: true,
        // 「陽遁休死傷杜開驚生景，順飛八宮，不入中五」, 卷二 論直使, drawn on 36
        // boards and marked over the 1080 hours of 卷七–八.
        heldBy: ['faqiao'],
      },
      {
        id: 'nine',
        says: 'form.qimen.gateSeats.nine',
        note: 'form.qimen.gateSeats.note',
        implemented: true,
        // 「八門休死傷與杜，五開驚生景俱足」 and 「直使為五人罕知」, worked on two
        // drawn hours; and 1080 drawn boards with 中 the ninth gate.
        heldBy: ['mingfa', 'zhigui'],
      },
    ],
    default: 'eight',
  },
  spiritRing: {
    board: 'qimen',
    family: 'shijia',
    // Two 飛盤 parting over the spirits: eight round the 卦, or nine flown
    // through the nine palaces with 太常 the sixth. The names of the middle
    // pair are `spirits` under both.
    label: 'form.qimen.spiritRing',
    inside: { id: 'plate', value: 'fei' },
    values: [
      {
        id: 'eight',
        says: 'form.qimen.spiritRing.eight',
        implemented: true,
        // 「八神不用飛宮」, 卷二 論八神, and every drawing of 卷五.
        heldBy: ['faqiao'],
      },
      {
        id: 'nine',
        says: 'form.qimen.spiritRing.nine',
        implemented: true,
        // 「九神順逆隨遁轉…陽遁順飛，陰遁逆飛」, and the same nine flown on the
        // 旨歸's 1080 boards.
        heldBy: ['mingfa', 'zhigui'],
      },
    ],
    default: 'eight',
  },
  centreLodging: {
    board: 'qimen',
    family: ['shijia', 'yuejia', 'nianjia'],
    // Five readings of which palace the centre is read in. Four are held and
    // one, `siyu`, is known only from a text that sets the reading out and argues
    // it down, which `reportedBy` says and a board laid on it repeats.
    // See `docs/sources.md` § "The 折衷 on the plate, chapter by chapter".
    label: 'form.qimen.centreLodging',
    values: [
      {
        id: 'kun',
        says: 'form.qimen.centreLodging.kun',
        note: 'form.qimen.centreLodging.note',
        implemented: true,
        // The 符應經 works it in both dun: 「六戊在五宮，寄坤二」 on a yang board
        // and 「直使在五宮，寄坤二西南」 on a yin one. 《御定奇門大全》卷五–十
        // lays all eighteen 局 on it, hour by hour.
        heldBy: ['tongzong', 'fuyingjing', 'qimendaquan'],
      },
      // Yang to 坤, yin to 艮: the imperial print's 一本, and the 《漢陰居士歌》's
      // own rule — 「任生艮土寄陰禽…坤寄陽禽」 — with a 陰遁三局 board worked on it.
      {
        id: 'dun',
        says: 'form.qimen.centreLodging.dun',
        note: 'form.qimen.centreLodging.note',
        implemented: true,
        heldBy: ['hanyinjushi'],
        reportedBy: ['baojian'],
      },
      // Yang to 艮, yin to 坤: 「元經又謂陽遁寄艮，陰遁寄坤」, as the 折衷 quotes,
      // and every board the 法竅 prints — 「中五寄艮」, 「中五寄坤」.
      {
        id: 'dunni',
        says: 'form.qimen.centreLodging.dunni',
        note: 'form.qimen.centreLodging.note',
        implemented: true,
        heldBy: ['faqiao'],
        reportedBy: ['zhezhong'],
      },
      // Through the eight palaces with the eight 節, three terms to each.
      {
        id: 'bajie',
        name: { hanzi: '八節', pinyin: 'bājié' },
        says: 'form.qimen.centreLodging.bajie',
        note: 'form.qimen.centreLodging.note',
        implemented: true,
        heldBy: ['zhezhong'],
      },
      // Through the four corners with the four seasons: 耕山陳氏's, which the
      // 折衷 sets out and finds too narrow. The 法竅's 論寄宮 goes round the same
      // corners a season on — 立春 艮, 立夏 巽, 立秋 坤, 立冬 乾 — and is not this.
      {
        id: 'siyu',
        name: { hanzi: '四隅', pinyin: 'sìyú' },
        says: 'form.qimen.centreLodging.siyu',
        note: 'form.qimen.centreLodging.note',
        implemented: true,
        reportedBy: ['zhezhong'],
      },
    ],
    default: 'kun',
  },
  earthPlate: {
    board: 'qimen',
    family: 'shijia',
    // One plate a 元, or one a decade — 六戊還原. The 折衷 states the second
    // twice, agreeing palace for palace, and says it is its own reasoning from
    // a phrase of 豫章張氏.
    label: 'form.qimen.earthPlate',
    values: [
      {
        id: 'yuan',
        name: { hanzi: '元', pinyin: 'yuán' },
        says: 'form.qimen.earthPlate.yuan',
        note: 'form.qimen.earthPlate.note',
        implemented: true,
        heldBy: ['tongzong', 'qimendaquan'],
      },
      {
        id: 'xun',
        name: { hanzi: '旬', pinyin: 'xún' },
        says: 'form.qimen.earthPlate.xun',
        note: 'form.qimen.earthPlate.note',
        implemented: true,
        heldBy: ['zhezhong'],
      },
    ],
    default: 'yuan',
  },
  system: {
    board: 'qimen',
    // What the board is laid off: the hour, the day or the year. The day is a
    // board of its own with its own stars, sharing the eight gates and nothing
    // else; the year is the hour's procedure laid on the year pillar.
    label: 'form.qimen.system',
    values: [
      {
        id: 'shijia',
        name: { hanzi: '時家', pinyin: 'shíjiā' },
        says: 'form.qimen.system.shijia',
        note: 'form.qimen.system.note',
        implemented: true,
        heldBy: ['tongzong'],
      },
      {
        id: 'rijia',
        name: { hanzi: '日家', pinyin: 'rìjiā' },
        says: 'form.qimen.system.rijia',
        note: 'form.qimen.system.note',
        implemented: true,
        heldBy: ['yanyi', 'tongzong', 'jinhan'],
      },
      {
        id: 'yuejia',
        name: { hanzi: '月家', pinyin: 'yuèjiā' },
        says: 'form.qimen.system.yuejia',
        note: 'form.qimen.system.note',
        implemented: true,
        heldBy: ['yanyi', 'tongzong', 'faqiao'],
      },
      {
        id: 'nianjia',
        name: { hanzi: '年家', pinyin: 'niánjiā' },
        says: 'form.qimen.system.nianjia',
        note: 'form.qimen.system.note',
        implemented: true,
        heldBy: ['yanyi', 'tongzong'],
      },
    ],
    default: 'shijia',
  },
  dayGates: {
    board: 'qimen',
    family: 'rijia',
    // How the seven other gates follow 休門 on a day board. Two works lay it
    // and they part; the second says it is drawn from the first.
    label: 'form.qimen.dayGates',
    values: [
      {
        id: 'fei',
        name: { hanzi: '飛', pinyin: 'fēi' },
        says: 'form.qimen.dayGates.fei',
        note: 'form.qimen.dayGates.note',
        implemented: true,
        // 八門三奇出行定局, 卷十八: eight rows, every gate in every one.
        heldBy: ['jinhan'],
      },
      {
        id: 'zhuan',
        name: { hanzi: '轉', pinyin: 'zhuàn' },
        says: 'form.qimen.dayGates.zhuan',
        note: 'form.qimen.dayGates.note',
        implemented: true,
        heldBy: ['rijiaqimen'],
      },
      // 寶鏡圖's sixty wheels: the seven with the sun on every day.
      {
        id: 'shun',
        name: { hanzi: '順', pinyin: 'shùn' },
        says: 'form.qimen.dayGates.shun',
        note: 'form.qimen.dayGates.note',
        implemented: true,
        heldBy: ['baojingtu'],
      },
    ],
    default: 'fei',
  },
  dayDun: {
    board: 'qimen',
    family: 'rijia',
    label: 'form.qimen.dayDun',
    values: [
      {
        id: 'solstice',
        name: { hanzi: '二至', pinyin: 'èrzhì' },
        says: 'form.qimen.dayDun.solstice',
        note: 'form.qimen.dayDun.note',
        implemented: true,
        // 「冬至艮宮夏坤地」, 卷二十; 「每年從冬至節開始，到翌年交夏至節止，為陽」.
        heldBy: ['jinhan', 'rijiaqimen'],
      },
      // One board to a day all year, every one the yang count: the 統宗's
      // 附日奇門起例 states it, 「其起九星八門之法，不必復分陰遁陽遁」, and
      // 寶鏡圖 lays it.
      {
        id: 'yang',
        name: { hanzi: '陽遁', pinyin: 'yángdùn' },
        says: 'form.qimen.dayDun.yang',
        note: 'form.qimen.dayDun.note',
        implemented: true,
        heldBy: ['tongzong', 'baojingtu'],
      },
    ],
    default: 'solstice',
  },
  dayRest: {
    board: 'qimen',
    family: 'rijia',
    // Which palace 休門's count opens from at 甲子. One work holds both, the
    // 定局 naming no term and the 大八門逐日出行訣 dividing the year in six.
    label: 'form.qimen.dayRest',
    values: [
      {
        id: 'kan',
        name: { hanzi: '坎', pinyin: 'kǎn' },
        says: 'form.qimen.dayRest.kan',
        note: 'form.qimen.dayRest.note',
        implemented: true,
        // 「甲子日休門起坎一，三日順轉一宮，不入中五」.
        heldBy: ['jinhan', 'tongzong', 'baojingtu', 'rijiaqimen'],
      },
      {
        id: 'siqi',
        name: { hanzi: '四氣', pinyin: 'sìqì' },
        says: 'form.qimen.dayRest.siqi',
        note: 'form.qimen.dayRest.note',
        implemented: true,
        // 大八門逐日出行訣, 卷十八 pp. 372–373: six verses, four terms to each.
        heldBy: ['jinhan'],
      },
    ],
    default: 'kan',
  },
  xishenHour: {
    board: 'qimen',
    family: 'rijia',
    // Which hours 喜神 marks. The day's bearing is the first rule's under both.
    label: 'form.qimen.xishenHour',
    values: [
      {
        id: 'wuhu',
        name: { hanzi: '五虎遁', pinyin: 'wǔhǔdùn' },
        says: 'form.qimen.xishenHour.wuhu',
        note: 'form.qimen.xishenHour.note',
        implemented: true,
        // 「喜神者見丙也。假令甲己之干用五虎元起丙寅」, 卷七.
        heldBy: ['xieji'],
      },
      {
        id: 'wushu',
        name: { hanzi: '五鼠遁', pinyin: 'wǔshǔdùn' },
        says: 'form.qimen.xishenHour.wushu',
        note: 'form.qimen.xishenHour.note',
        implemented: true,
        // 「其說載於神煞起例，以五鼠遁取日干遁支…得丙丁則為喜神」: reported by the
        // 協紀, which computes the other.
        reportedBy: ['xieji'],
      },
    ],
    default: 'wuhu',
  },
  yearYuan: {
    board: 'qimen',
    family: 'nianjia',
    // Which 局 the three 元 of a year board take. Two lines lay the same three
    // numbers in two orders. `docs/sources.md` § "The three systems the same
    // juan states, and what they are made of".
    label: 'form.qimen.yearYuan',
    values: [
      {
        id: 'yisiqi',
        name: { hanzi: '一四七', pinyin: 'yīsìqī' },
        says: 'form.qimen.yearYuan.yisiqi',
        note: 'form.qimen.yearYuan.note',
        implemented: true,
        // 「上元六十年以陰遁一局加之，中元六十年以陰遁四局加之，下元六十年以陰遁七局加之」;
        // the 統宗's 附年奇門起例 in the same order.
        heldBy: ['yanyi', 'tongzong'],
      },
      {
        id: 'yiqisi',
        name: { hanzi: '一七四', pinyin: 'yīqīsì' },
        says: 'form.qimen.yearYuan.yiqisi',
        note: 'form.qimen.yearYuan.note',
        implemented: true,
        // 「以一七四為法」, and the 大全's 奇門古本 working 順治五年 on it.
        heldBy: ['nianjiadingju', 'qimendaquan'],
      },
    ],
    default: 'yisiqi',
  },
  monthYuan: {
    board: 'qimen',
    family: 'yuejia',
    // Which 局 a month board takes, by the branch of the 甲 or 己 year that
    // opens its five. Named for the branches: 《奇門法竅》 calls 子午卯酉 「四孟」
    // where its own 卷七 calls them 四仲. `docs/sources.md` § "年家 and 月家 on
    // the plate: the heaven plate is turned".
    label: 'form.qimen.monthYuan',
    values: [
      {
        id: 'ziwu',
        name: { hanzi: '子午卯酉', pinyin: 'zǐwǔmǎoyǒu' },
        says: 'form.qimen.monthYuan.ziwu',
        note: 'form.qimen.monthYuan.note',
        implemented: true,
        // 「甲子至戊辰…為上元二十年用陰遁一局，己巳至癸酉…為中元二十年用陰遁四局」;
        // 論月奇法, 「上元一局起坎宮」 for the spans opened by 甲子, 甲午, 己卯, 己酉.
        heldBy: ['tongzong', 'faqiao'],
      },
      {
        id: 'yinshen',
        name: { hanzi: '寅申巳亥', pinyin: 'yínshēnsìhài' },
        says: 'form.qimen.monthYuan.yinshen',
        note: 'form.qimen.monthYuan.note',
        implemented: true,
        // 「甲己遇四孟為上元。在一宮起甲子。甲己遇四仲為中元。在七宮起甲子」.
        heldBy: ['yanyi'],
      },
      {
        id: 'yiqisi',
        name: { hanzi: '一七四', pinyin: 'yīqīsì' },
        says: 'form.qimen.monthYuan.yiqisi',
        note: 'form.qimen.monthYuan.note',
        implemented: true,
        // 「甲己臨子午卯酉四仲年…以陰遁一局」, 「寅申巳亥…以陰遁七局」,
        // 「辰戌丑未…以陰遁四局」, and every entry laid so.
        heldBy: ['yuejiadingju'],
      },
      {
        id: 'yuejian',
        name: { hanzi: '月建', pinyin: 'yuèjiàn' },
        // 「甲己加四仲月為上元…亦冬至用陽遁，夏至用陰遁」: no 局 is named.
        implemented: false,
        heldBy: ['tongzong'],
      },
    ],
    default: 'ziwu',
  },
  monthTurn: {
    board: 'qimen',
    family: 'yuejia',
    // Where the five years a month board counts by turn. The 統宗 and the 演義
    // enumerate years and say nothing of the two months between.
    label: 'form.qimen.monthTurn',
    values: [
      {
        id: 'nianzhu',
        name: { hanzi: '年柱', pinyin: 'niánzhù' },
        says: 'form.qimen.monthTurn.nianzhu',
        note: 'form.qimen.monthTurn.note',
        implemented: true,
      },
      {
        id: 'jiazi',
        name: { hanzi: '甲子月', pinyin: 'jiǎzǐyuè' },
        says: 'form.qimen.monthTurn.jiazi',
        note: 'form.qimen.monthTurn.note',
        implemented: true,
        // 「康熙二十七年戊辰十一月甲子交二十八年己巳中元符頭」.
        heldBy: ['yuejiadingju'],
      },
    ],
    default: 'nianzhu',
  },
  trueSolarTime: {
    board: 'pillars',
    label: 'form.pillars.trueSolarTime',
    // The one parameter here whose values are not identifiers: a correction is
    // applied or it is not. That one of them is taught is said by who holds it.
    values: [
      // 「定時應以出生地點的真正太陽時為準」, 《命理新論》 第九章.
      {
        id: true,
        implemented: true,
        says: 'form.pillars.trueSolarTime.true',
        heldBy: ['xinlun'],
      },
      { id: false, implemented: true, says: 'form.pillars.trueSolarTime.false' },
    ],
    default: true,
  },
  yearBoundary: {
    board: 'pillars',
    label: 'form.pillars.yearBoundary',
    values: [
      {
        id: 'lichun',
        name: { hanzi: '立春', pinyin: 'lìchūn' },
        says: 'form.pillars.yearBoundary.lichun',
        implemented: true,
        // 「推年…都必須嚴格劃定以農曆的立春作為一年的界限」, 《中國古代算命術》
        // p. 59, a birth before 立春 in 正月 and one after it in 十二月 worked.
        heldBy: ['suanmingshu'],
      },
      {
        id: 'chunjie',
        name: { hanzi: '正月初一', pinyin: 'zhēngyuèchūyī' },
        says: 'form.pillars.yearBoundary.chunjie',
        implemented: true,
      },
      // 《命理新論》 第九章: a birth after 冬至 takes the next year's pillar,
      // and the month pillar stays.
      {
        id: 'dongzhi',
        name: { hanzi: '冬至', pinyin: 'dōngzhì' },
        says: 'form.pillars.yearBoundary.dongzhi',
        implemented: true,
        heldBy: ['xinlun'],
      },
    ],
    default: 'lichun',
  },
  dayBoundary: {
    board: 'pillars',
    label: 'form.pillars.dayBoundary',
    values: [
      {
        id: 'zishi',
        name: { hanzi: '子時', pinyin: 'zǐshí' },
        says: 'form.pillars.dayBoundary.zishi',
        implemented: true,
      },
      // 「以半夜正子為前後兩日的交換點」, 《命理新論》 第九章: the day turns at
      // midnight and the hour before it is the 夜子 of the day that is ending.
      // 沈義方 in 《星平大成》, 例 leaf 五: 「夜子者，今日之夜，非今日之蚤也」.
      // A headnote of 《淵海子平》卷一, over 論起大運法: 「上四刻仍作去年十二月夜子時」.
      {
        id: 'midnight',
        says: 'form.pillars.dayBoundary.midnight',
        implemented: true,
        heldBy: ['xinlun', 'xingpingdacheng', 'yuanhai'],
      },
    ],
    default: 'zishi',
  },
  spirits: {
    board: 'qimen',
    family: ['shijia', 'yuejia', 'nianjia'],
    // Three readings of one ring, parting at two seats and only in the name.
    // What is *not* a value here is the fourth answer — the names following
    // what is being divined — which is a licence to read: see
    // `docs/refusals.md` § "The middle pair named by the matter".
    label: 'form.qimen.spirits',
    values: [
      {
        id: 'dun',
        name: { hanzi: '陰陽異名', pinyin: 'yīnyángyìmíng' },
        says: 'form.qimen.spirits.dun',
        implemented: true,
        // Sheet 79 of the 折衷, citing 來子授書: 勾陳 and 朱雀 walking forward
        // under yang, 白虎 and 玄武 walking back under yin.
        heldBy: ['zhezhong'],
      },
      { id: 'fixed', says: 'form.qimen.spirits.fixed', implemented: true, heldBy: ['baojian'] },
      {
        id: 'baihu',
        name: { hanzi: '白虎', pinyin: 'báihǔ' },
        says: 'form.qimen.spirits.baihu',
        implemented: true,
        heldBy: ['quanju'],
      },
      // The yin names in both dun: 「乙休雖在乾會白虎」 and 「乙休在兌…會玄武」 on
      // the yang boards of 《御定奇門大全》卷五–十, which name 勾陳 and 朱雀 nowhere.
      // Named after the pair 《金鏡寶鑑》 calls them by, 「換虎、武用」.
      {
        id: 'huwu',
        name: { hanzi: '虎武', pinyin: 'hǔwǔ' },
        says: 'form.qimen.spirits.huwu',
        implemented: true,
        heldBy: ['qimendaquan'],
      },
    ],
    default: 'dun',
  },
  spiritSeat: {
    board: 'qimen',
    family: 'shijia',
    // Where the ring of the eight spirits starts, and nothing else: the order,
    // the direction and the names are `spirits` and the dun under both values.
    // See `docs/sources.md` § "《御定奇門大全》卷四十三–四十八".
    label: 'form.qimen.spiritSeat',
    values: [
      {
        id: 'tianpan',
        name: { hanzi: '天盤', pinyin: 'tiānpán' },
        says: 'form.qimen.spiritSeat.tianpan',
        note: 'form.qimen.spiritSeat.note',
        implemented: true,
        // 「小值符加大值符法：以最上盤之值符加於九星值符所臨之宮，次即騰蛇以至
        // 九天，陽順陰逆」, 《奇門遁甲統宗》卷二, printed again in 《御定奇門大全》
        // 卷四十九; and the same compilation's 卷五–十 lay 38 of the 39 spirit
        // claims that tell the two seats apart, at a 己 to 癸 hour.
        heldBy: ['tongzong', 'qimendaquan'],
      },
      // 「如遇己庚辛壬癸五時為陰者，看地盤直符坐何宮，即於何宮起直符」, the
      // 奇門秘訣's commentary on the 釣叟歌, 《御定奇門大全》卷四十七.
      {
        id: 'yinshi',
        name: { hanzi: '陰時', pinyin: 'yīnshí' },
        says: 'form.qimen.spiritSeat.yinshi',
        note: 'form.qimen.spiritSeat.note',
        implemented: true,
        heldBy: ['qimenmijue'],
      },
    ],
    default: 'tianpan',
  },
  spiritPhase: {
    board: 'qimen',
    // The year's and the month's boards lay the hour's eight spirits, and a
    // spirit's phase is the spirit's and not the hour's: the parameter reads
    // wherever those eight are laid (the user's word, 2026-11-08).
    family: ['shijia', 'yuejia', 'nianjia'],
    // Whether a lens may relate the eight spirits, and by which phase. It
    // moves nothing on the board. See `docs/sources.md` § "The phases of the
    // eight spirits".
    label: 'form.qimen.spiritPhase',
    values: [
      {
        id: 'none',
        says: 'form.qimen.spiritPhase.none',
        note: 'form.qimen.spiritPhase.note',
        implemented: true,
        // 「八神因是陰性物質…預測中亦不按五行屬性參與生克制化」, 幺學聲 2005 p. 7.
        heldBy: ['xiandaiyingyong'],
      },
      // 「八神所屬之五行：直符即天乙貴神屬土，螣蛇即巳屬火…」, the 奇門秘訣,
      // 《御定奇門大全》卷四十七, sheet 1086.
      {
        id: 'branch',
        name: { hanzi: '所屬', pinyin: 'suǒshǔ' },
        says: 'form.qimen.spiritPhase.branch',
        note: 'form.qimen.spiritPhase.note',
        implemented: true,
        heldBy: ['qimenmijue'],
      },
      // 「值符者…其體屬火」, 「螣蛇者，丁火之化氣，其實屬陰土」, 九神主論章,
      // 《奇門遁甲秘笈大全》卷六, read in the 省思堂 woodblock.
      {
        id: 'huaqi',
        name: { hanzi: '化氣', pinyin: 'huàqì' },
        says: 'form.qimen.spiritPhase.huaqi',
        note: 'form.qimen.spiritPhase.note',
        implemented: true,
        heldBy: ['mijidaquan'],
      },
      // 「太陰水」, 九神五行, 《奇門旨歸》卷一 leaf 五: a copy of the list above with
      // one phase changed. An exception to the rule that a variant of a copy is
      // no value, on the user's word of 2026-12-24.
      {
        id: 'taiyinshui',
        name: { hanzi: '太陰水', pinyin: 'tàiyīnshuǐ' },
        says: 'form.qimen.spiritPhase.taiyinshui',
        note: 'form.qimen.spiritPhase.note',
        implemented: true,
        heldBy: ['zhigui'],
      },
    ],
    // `branch` since 2026-10-25, on the user's word: the table two texts carry.
    default: 'branch',
  },
  leap: {
    board: 'qimen',
    family: 'shijia',
    label: 'form.qimen.leap',
    values: [
      {
        id: 'solstice',
        says: 'form.qimen.leap.solstice',
        note: 'form.qimen.leap.note',
        implemented: true,
        heldBy: ['tongzong', 'qimendaquan'],
      },
      {
        id: 'runyue',
        name: { hanzi: '閏月', pinyin: 'rùnyuè' },
        says: 'form.qimen.leap.runyue',
        note: 'form.qimen.leap.note',
        implemented: true,
        heldBy: ['jinjingbaojian'],
      },
    ],
    default: 'solstice',
    // Inside 置閏, and the one parameter that passes that test: under 拆補 and
    // under 茅山 nothing is repeated, so there is no block to place and this
    // decides nothing.
    inside: { id: 'method', value: 'zhirun' },
  },
  strengths: {
    board: 'qimen',
    family: 'shijia',
    values: [
      // Sheets 72–73 of the 折衷 tabulate the nine stars by the season against
      // each star's own phase, under two other names: 廢 for 囚, 沒 for 死.
      { id: 'season', implemented: true, heldBy: ['zhezhong'] },
      { id: 'star', implemented: false, heldBy: ['jinjingbaojian'] },
    ],
    default: 'season',
  },
  earth: {
    board: 'qimen',
    family: 'shijia',
    // Where earth's season begins. The default has no text named for it; the
    // other reading is a 六壬 manual's statement about the phases, which
    // counts here because the 三式 stand on one doctrine of them.
    label: 'form.qimen.earth',
    values: [
      {
        id: 'quarters',
        says: 'form.qimen.earth.quarters',
        note: 'form.qimen.earth.note',
        implemented: true,
      },
      // 「惟土守中宫，分旺四季，每季前各旺十八日」, 《大六壬精解》 p. 214.
      {
        id: 'eighteen',
        says: 'form.qimen.earth.eighteen',
        note: 'form.qimen.earth.note',
        implemented: true,
        heldBy: ['jingjie'],
      },
    ],
    default: 'quarters',
  },
  centreTravel: {
    board: 'qimen',
    family: ['shijia', 'yuejia', 'nianjia'],
    // Where the 值符 and the 值使 are read when the count puts them on the
    // centre, and nothing else: 《金鏡寶鑑》 states the pair apart from the
    // star in one clause — 其星寄 against 符使不必寄於二 — so neither value
    // moves a plate. See `docs/sources.md`. Not under 飛盤, whose 值符 stands
    // in the centre as a star among nine and whose 直使 never comes there.
    label: 'form.qimen.centreTravel',
    inside: { id: 'plate', value: ['zhuan', 'xingfei'] },
    values: [
      {
        id: 'stay',
        says: 'form.qimen.centreTravel.stay',
        implemented: true,
        // The 統宗 states it as well: 「甲辰在中宮，寄於坤二，天禽為符，死門為使」,
        // and the 符應經 reads the 值使 of a yin board there: 「直使在五宮，寄坤二」.
        heldBy: ['baojian', 'tongzong', 'fuyingjing'],
      },
      {
        id: 'travel',
        says: 'form.qimen.centreTravel.travel',
        implemented: true,
        heldBy: ['jinjingbaojian'],
      },
    ],
    default: 'stay',
  },
  centreStem: {
    board: 'qimen',
    family: ['shijia', 'yuejia', 'nianjia'],
    // Whether the centre's stem rides the heaven plate with its host's. Nothing
    // lodges on the flown plate, so this divides the turned one alone. See
    // `docs/sources.md` § "《御定奇門大全》卷五–十, the eighteen 局 hour by hour".
    label: 'form.qimen.centreStem',
    inside: { id: 'plate', value: 'zhuan' },
    values: [
      {
        id: 'centre',
        says: 'form.qimen.centreStem.centre',
        note: 'form.qimen.centreStem.note',
        implemented: true,
        // Argued, not held: the 《奇門探索錄》's 夾注 puts the centre's 乙 in the
        // centre against its own text — 「中宮天禽帶乙奇，此云天芮帶到，於理不合」.
      },
      {
        id: 'host',
        says: 'form.qimen.centreStem.host',
        note: 'form.qimen.centreStem.note',
        implemented: true,
        // The 大全's hour tables, and the 演義's 刑格 and 飛干格 boards, which
        // the 大全's 景祐秘纂 卷二 copies.
        heldBy: ['qimendaquan', 'yanyi'],
      },
    ],
    default: 'centre',
  },
  dingTomb: {
    board: 'qimen',
    family: 'shijia',
    // One cell of 入墓, and two works that part on it: 丁 in 艮, or in 乾 with
    // 丙. See `docs/sources.md` § "《遁甲符應經》 from 三甲 to its 後序".
    label: 'form.qimen.dingTomb',
    values: [
      {
        id: 'gen',
        name: { hanzi: '艮', pinyin: 'gèn' },
        says: 'form.qimen.dingTomb.gen',
        note: 'form.qimen.dingTomb.note',
        implemented: true,
        // The 統宗's 四十格, 「丁奇艮宮」; the 吉凶格解's verse, 「更忌丁奇居艮上」,
        // 《御定奇門大全》卷五十八; the same verse in the 秘笈大全, 「丁奇一位臨艮
        // 上」; 奇門秘訣's 三璋, 「六丁星奇下臨八宮」; and the 法竅's tables of
        // 卷七–八, which mark 奇墓 where 丁 stands over 艮 and never over 乾.
        heldBy: ['tongzong', 'jixionggejie', 'mijidaquan', 'qimenmijue', 'faqiao'],
      },
      {
        id: 'qian',
        name: { hanzi: '乾', pinyin: 'qián' },
        says: 'form.qimen.dingTomb.qian',
        note: 'form.qimen.dingTomb.note',
        implemented: true,
        // 「六丙月奇、六丁星奇在六宮」 under 璋曰; and 《金鏡寶鑑》卷一,
        // 「三奇入墓不可為乙二丙丁到六宮」, with its reason, 「故丁不墓于丑而亦墓于戌」.
        heldBy: ['fuyingjing', 'jinjingbaojian'],
      },
    ],
    default: 'gen',
  },
  yiTomb: {
    board: 'qimen',
    family: 'shijia',
    // The other cell of 入墓 texts part on: 乙 in 坤, against the twelve
    // stages, or in 乾 with 丙. An axis apart from `dingTomb`, since each text
    // names each 奇. See `docs/sources.md` § "《御定奇門大全》卷五十八–五十九".
    label: 'form.qimen.yiTomb',
    values: [
      {
        id: 'kun',
        name: { hanzi: '坤', pinyin: 'kūn' },
        says: 'form.qimen.yiTomb.kun',
        note: 'form.qimen.yiTomb.note',
        implemented: true,
        // 「乙奇坤宮」, 「六乙日奇臨二宮」 under 璋曰, 「六乙臨坤請避之」, and the
        // 金鏡寶鑑's 「乙二」. The 統宗's 卷十一 also has 「入墓丁艮乙丙乾」, so
        // it holds this cell in its 四十格 and the other in a verse. The 法竅's
        // tables mark 奇墓 where 乙 stands over 坤 and never over 乾.
        heldBy: ['tongzong', 'fuyingjing', 'jixionggejie', 'jinjingbaojian', 'faqiao'],
      },
      {
        id: 'qian',
        name: { hanzi: '乾', pinyin: 'qián' },
        says: 'form.qimen.yiTomb.qian',
        note: 'form.qimen.yiTomb.note',
        implemented: true,
        // 「乙丙臨乾請避之」, 《奇門遁甲秘笈大全》卷十五; and 「三璋謂六乙日奇下臨
        // 六宮…以二為墓者，非」, 奇門秘訣, 《御定奇門大全》卷四十七.
        heldBy: ['mijidaquan', 'qimenmijue'],
      },
    ],
    default: 'kun',
  },
  menpo: {
    board: 'qimen',
    family: 'shijia',
    // Which relation of control carries the name 門迫: the cells and the
    // relation each palace reports are the same under both. See
    // `docs/sources.md` § "《御定奇門大全》卷五十八–五十九".
    label: 'form.qimen.menpo',
    values: [
      {
        id: 'menzhigong',
        name: { hanzi: '門制宮', pinyin: 'ménzhìgōng' },
        says: 'form.qimen.menpo.menzhigong',
        note: 'form.qimen.menpo.note',
        implemented: true,
        // The 統宗卷一's 迫, eleven of the thirteen; the 符應經's cells, all
        // thirteen; 「驚開三四休臨九…吉門被迫吉不就」, 秘笈大全卷十五.
        heldBy: ['tongzong', 'fuyingjing', 'mijidaquan'],
      },
      // 「門迫宮制門，宮迫門制宮」, and thirteen cells on each, 《吉凶格解》.
      {
        id: 'gongzhimen',
        name: { hanzi: '宮制門', pinyin: 'gōngzhìmén' },
        says: 'form.qimen.menpo.gongzhimen',
        note: 'form.qimen.menpo.note',
        implemented: true,
        heldBy: ['jixionggejie'],
      },
    ],
    default: 'menzhigong',
  },
  deshi: {
    board: 'qimen',
    family: 'shijia',
    // What makes a 奇 得使: the transmitted pairing with the decades, or the
    // 值使 gate. See `docs/sources.md` § "三奇得使 re-read".
    label: 'form.qimen.deshi',
    values: [
      {
        id: 'liuyi',
        name: { hanzi: '六儀', pinyin: 'liùyí' },
        says: 'form.qimen.deshi.liuyi',
        note: 'form.qimen.deshi.note',
        implemented: true,
        // 「乙奇加甲午甲戌　丙奇加甲子甲申　丁奇加甲寅甲辰」, the 統宗's 四十格;
        // 「甲戌甲午乙為使…」 under 葛洪 in the 符應經 and in the 演義, which
        // works three cases the engine lays; 「乙奇臨甲午甲戌…」, 吉凶格解.
        heldBy: ['tongzong', 'fuyingjing', 'yanyi', 'jixionggejie'],
      },
      // 「乙、丙、丁三奇在天盤，無論地盤六儀如何，只要門盤是值使門，就為三奇
      // 得使」, 《奇門遁甲開悟之門》 p. 120.
      {
        id: 'zhishi',
        name: { hanzi: '值使', pinyin: 'zhíshǐ' },
        says: 'form.qimen.deshi.zhishi',
        note: 'form.qimen.deshi.note',
        implemented: true,
        heldBy: ['kaiwuzhimen'],
      },
    ],
    default: 'liuyi',
  },
  // 十干克應, the stem above over the stem below. Three lines carry the
  // eighty-one, and they name them differently: a whole table is a line's, and
  // which one a board lays is a choice. The default is the sixteen cells two
  // lines name alike, which nobody's table is. See `docs/sources.md` § 十干克應.
  stemPairs: {
    board: 'qimen',
    family: 'shijia',
    label: 'form.qimen.stemPairs',
    values: [
      {
        id: 'shared',
        says: 'form.qimen.stemPairs.shared',
        note: 'form.qimen.stemPairs.note',
        implemented: true,
      },
      {
        id: 'jinhan',
        name: { hanzi: '金函', pinyin: 'jīnhán' },
        says: 'form.qimen.stemPairs.jinhan',
        note: 'form.qimen.stemPairs.note',
        implemented: true,
        heldBy: ['jinhan'],
      },
      {
        id: 'xianji',
        name: { hanzi: '仙機', pinyin: 'xiānjī' },
        says: 'form.qimen.stemPairs.xianji',
        note: 'form.qimen.stemPairs.note',
        implemented: true,
        heldBy: ['qimenxianji'],
      },
    ],
    default: 'shared',
  },
  shensha: {
    board: 'almanac',
    values: [
      {
        id: 'xieji',
        name: { hanzi: '協紀辨方書', pinyin: 'xiéjìbiànfāngshū' },
        implemented: true,
        heldBy: ['xieji'],
      },
    ],
    default: 'xieji',
  },
};

export const LIUREN_PARAMETERS: ParameterSet<LiurenOptions> = {
  yuejiang: {
    board: 'liuren',
    label: 'form.liuren.yuejiang',
    values: [
      {
        id: 'zhongqi',
        name: { hanzi: '中氣', pinyin: 'zhōngqì' },
        says: 'form.liuren.yuejiang.zhongqi',
        note: 'form.liuren.yuejiang.note',
        implemented: true,
        // 程樹勳: 「太陽即於交中氣日時過宮，便換月將，此正合天之妙」.
        heldBy: ['liurendaquan', 'jingjie', 'jingwei', 'zhizhi', 'zhinan', 'shisi', 'suoji'],
      },
      { id: 'jieqi', name: { hanzi: '節氣', pinyin: 'jiéqì' }, implemented: false },
      // 「至二十一日在南斗十二度，於辰在丑方，用大吉為月將」: the lodge the Sun is
      // in, by the 三統 stretches, and not the 中氣 the month carries.
      {
        id: 'true',
        name: { hanzi: '太陽實躔', pinyin: 'tàiyángshíchán' },
        says: 'form.liuren.yuejiang.true',
        note: 'form.liuren.yuejiang.note',
        implemented: true,
        heldBy: ['shendingjing'],
      },
    ],
    default: 'zhongqi',
  },
  guiren: {
    board: 'liuren',
    label: 'form.liuren.guiren',
    values: [
      {
        id: 'chou',
        name: { hanzi: '丑', pinyin: 'chǒu' },
        says: 'form.liuren.guiren.chou',
        note: 'form.liuren.guiren.note',
        implemented: true,
        // 陳公獻's 125 cases in 《大六壬指南》卷四 seat the noble by this verse
        // on every day-hour case that can tell, and state no verse.
        heldBy: ['liurendaquan', 'jingjie', 'jingwei', 'zhizhi', 'zhinan'],
      },
      {
        id: 'wei',
        name: { hanzi: '未', pinyin: 'wèi' },
        says: 'form.liuren.guiren.wei',
        note: 'form.liuren.guiren.note',
        implemented: true,
        // 《御定六壬直指》's two verses, 陽貴 and 陰貴: this table cell for cell.
        // 《協紀辨方書》卷七's 天乙貴人 起例 seats the same twenty, derived from
        // the 干德 and its 合 rather than recited.
        heldBy: ['zhizhi', 'xieji'],
      },
    ],
    default: 'chou',
  },
  zhouye: {
    board: 'liuren',
    values: [
      {
        id: 'branch',
        implemented: true,
        // 陳公獻's cases cut by the hour's branch by day without exception and
        // two nights in three: a practice read off boards, held by the user's
        // word of 2026-10-30 that a run of cases unanimous on the question
        // makes a holder.
        heldBy: ['jingjie', 'jingwei', 'zhizhi', 'zhinan'],
      },
      { id: 'solar', implemented: false },
    ],
    default: 'branch',
  },
  shehai: {
    board: 'liuren',
    label: 'form.liuren.shehai',
    values: [
      {
        id: 'palace',
        says: 'form.liuren.shehai.palace',
        note: 'form.liuren.shehai.note',
        implemented: true,
        // 陳公獻's 增注 to the 《指掌賦》, 「涉害取地盤孟仲季發用」: the grade by
        // the earth palace. 《六壬經緯》卷一 三傳: 「先取寅申巳亥位上為初傳…則取子午卯酉
        // 位上」, and a tie to the day's side. Neither counts.
        heldBy: ['zhinan', 'jingwei'],
      },
      {
        id: 'depth',
        says: 'form.liuren.shehai.depth',
        note: 'form.liuren.shehai.note',
        implemented: true,
        // 《六壬視斯》, and 《大六壬精解》 pp. 10–11, which teaches it as its own
        // rule in the 視斯's words; and 《六壬大全》卷五: the article, the 訂訛,
        // the 觀月經 and the 袖中金.
        heldBy: ['shisi', 'jingjie', 'liurendaquan'],
      },
      {
        id: 'depthDay',
        says: 'form.liuren.shehai.depthDay',
        note: 'form.liuren.shehai.note',
        implemented: true,
        // 「涉害復等，剛日以日上，柔日以辰上為用」, 《大六壬心鏡》 p. 41: no 孟 · 仲 ·
        // 季 between the depth and the day.
        heldBy: ['xinjing'],
      },
    ],
    default: 'palace',
  },
  shehaiFrom: {
    board: 'liuren',
    label: 'form.liuren.shehaiFrom',
    // The count decides only where depth comes first.
    inside: { id: 'shehai', value: ['depth', 'depthDay'] },
    values: [
      {
        id: 'next',
        says: 'form.liuren.shehaiFrom.next',
        implemented: true,
        heldBy: ['liurendaquan'],
      },
      {
        id: 'seat',
        says: 'form.liuren.shehaiFrom.seat',
        implemented: true,
        heldBy: ['shisi', 'jingjie'],
      },
    ],
    default: 'next',
  },
  fanyin: {
    board: 'liuren',
    label: 'form.liuren.fanyin',
    values: [
      {
        id: 'shang',
        says: 'form.liuren.fanyin.shang',
        note: 'form.liuren.fanyin.note',
        implemented: true,
        // 《六壬經緯》卷二 draws all sixty; 陳公獻's 46T2, a 丙子 day, prints 午子午;
        // 《六壬大全》's rule 90 has the first and the last meet; and the 精解's
        // editor, under the other rule, says of this one 「可從」. 《大六壬心鏡》 p. 47
        // states it, 「來去相冲初共末」, and the 析義 draws it on the eight days that tell.
        heldBy: ['liurendaquan', 'jingwei', 'zhinan', 'jingjie', 'xinjing', 'xiyi'],
      },
      {
        id: 'xing',
        says: 'form.liuren.fanyin.xing',
        note: 'form.liuren.fanyin.note',
        implemented: true,
        // 《御定六壬直指》卷上 leaves 四 and 五; 《六壬視斯》, which 《大六壬精解》 p. 21
        // transcribes and teaches.
        heldBy: ['zhizhi', 'shisi', 'jingjie'],
      },
    ],
    default: 'shang',
  },
  fuyin: {
    board: 'liuren',
    label: 'form.liuren.fuyin',
    values: [
      {
        id: 'zhi',
        says: 'form.liuren.fuyin.zhi',
        note: 'form.liuren.fuyin.note',
        implemented: true,
        // 《六壬大全》卷五 and 《六壬經緯》卷一 list the six days; 陳公獻's 39B2 is one;
        // the 精解's gloss, p. 18, states the rule; 《大六壬心鏡》 p. 46 works 乙丑 by it,
        // and the 析義 draws all six.
        heldBy: ['liurendaquan', 'jingwei', 'zhinan', 'jingjie', 'xinjing', 'xiyi'],
      },
      {
        id: 'chong',
        says: 'form.liuren.fuyin.chong',
        note: 'form.liuren.fuyin.note',
        implemented: true,
        // 「六乙還從辰戌未」, 卷上, with its note. The 視斯's verse has the line and
        // its gloss the other rule, so it holds neither.
        heldBy: ['zhizhi'],
      },
    ],
    default: 'zhi',
  },
};

export const QIZHENG_PARAMETERS: ParameterSet<QizhengOptions> = {
  xiudu: {
    board: 'qizheng',
    // The frame every body on this board is stood against. The default takes
    // it from the stars and is the engine's own; `shoushi` is the first a
    // line holds, laid by the 《授時曆故》's method from its equatorial widths.
    label: 'form.qizheng.xiudu',
    values: [
      {
        id: 'juxing',
        name: { hanzi: '距星', pinyin: 'jùxīng' },
        says: 'form.qizheng.xiudu.juxing',
        note: 'form.qizheng.xiudu.note',
        implemented: true,
        heldBy: ['engine'],
      },
      {
        id: 'shoushi',
        name: { hanzi: '授時曆', pinyin: 'shòushílì' },
        says: 'form.qizheng.xiudu.shoushi',
        note: 'form.qizheng.xiudu.note',
        implemented: true,
        // The second by its cases: the forty wheels of its 鄭氏星案 are drawn in it.
        heldBy: ['shoushiligu', 'xingzong'],
      },
      {
        id: 'datong',
        name: { hanzi: '大統曆', pinyin: 'dàtǒnglì' },
        says: 'form.qizheng.xiudu.datong',
        note: 'form.qizheng.xiudu.note',
        implemented: true,
        // The procedure of its 卷三十五, and the state almanac of 1531 for the widths held.
        heldBy: ['mingshi'],
      },
      {
        id: 'shixian',
        name: { hanzi: '時憲曆', pinyin: 'shíxiànlì' },
        says: 'form.qizheng.xiudu.shixian',
        note: 'form.qizheng.xiudu.note',
        implemented: true,
        // The office's two catalogues, and its almanacs of 1833, 1887 and 1911 for the rule.
        heldBy: ['yixiangkaocheng', 'yixiangxubian'],
      },
    ],
    default: 'juxing',
  },
  ziqi: {
    board: 'qizheng',
    label: 'form.qizheng.ziqi',
    values: [
      { id: 'off', says: 'form.qizheng.ziqi.off', implemented: true },
      {
        id: 'yinianyisu',
        name: { hanzi: '一年一宿', pinyin: 'yīniányīxiù' },
        says: 'form.qizheng.ziqi.yinianyisu',
        note: 'form.qizheng.ziqi.note',
        implemented: true,
        heldBy: ['qingshigao'],
      },
      {
        id: 'datong',
        name: { hanzi: '大統曆', pinyin: 'dàtǒnglì' },
        says: 'form.qizheng.ziqi.datong',
        note: 'form.qizheng.ziqi.note',
        implemented: true,
        // The second by its cases: 紫氣 on the wheels of its 鄭氏星案 stands on this count.
        heldBy: ['mingshi', 'xingzong'],
      },
    ],
    default: 'yinianyisu',
  },
  luohou: {
    board: 'qizheng',
    label: 'form.qizheng.luohou',
    values: [
      {
        id: 'descending',
        says: 'form.qizheng.luohou.descending',
        note: 'form.qizheng.luohou.note',
        implemented: true,
        heldBy: ['xingduzhinan', 'xingzong'],
      },
      {
        id: 'ascending',
        says: 'form.qizheng.luohou.ascending',
        note: 'form.qizheng.luohou.note',
        implemented: true,
        // The memorials at its head, 1740, report the 《新法算書》 laying it so
        // and undo it: 「《新法算書》以中交為羅睺…應俱依古改正」.
        reportedBy: ['xieji'],
      },
    ],
    default: 'descending',
  },
  minggong: {
    board: 'qizheng',
    values: [
      // Not 《三命通會》's: its 論坐命宮, 「將所生之時加於所生之月」, lays the hour
      // on the month's palace and not on the Sun's.
      {
        id: 'yuejiang',
        name: { hanzi: '月將', pinyin: 'yuèjiàng' },
        implemented: true,
        heldBy: ['xingxuedacheng', 'xingzong'],
      },
      { id: 'ascendant', implemented: false },
    ],
    default: 'yuejiang',
  },
  gong: {
    board: 'qizheng',
    label: 'form.qizheng.gong',
    values: [
      {
        id: 'zhongqi',
        name: { hanzi: '中氣', pinyin: 'zhōngqì' },
        says: 'form.qizheng.gong.zhongqi',
        note: 'form.qizheng.gong.note',
        implemented: true,
      },
      // The 授時 宿度過宮 table, printed in both works and read on the plate
      // in both; each opens the limits on it. See `SHOUSHI_CI_ENTRY`.
      {
        id: 'ci',
        name: { hanzi: '次', pinyin: 'cì' },
        says: 'form.qizheng.gong.ci',
        note: 'form.qizheng.gong.note',
        implemented: true,
        heldBy: ['xingxuedacheng', 'xingzong'],
      },
    ],
    default: 'zhongqi',
  },
  qixian: {
    board: 'qizheng',
    label: 'form.qizheng.qixian',
    values: [
      // 定限度法 「如命躔星五度，在星盤中午宮第五行上，則是十五歲行限」; 起大限法
      // 「隔三度以內為十一歲出限」; 起大限 「交三度起一歲」. Under `gong: ci`
      // the 張果星宗's 卷569 table counts its thirty columns, twenty to eleven.
      {
        id: 'du',
        name: { hanzi: '度', pinyin: 'dù' },
        says: 'form.qizheng.qixian.du',
        note: 'form.qizheng.qixian.note',
        implemented: true,
        heldBy: ['xingzong', 'wuxingjingyi', 'xingxuedacheng'],
      },
      // 「查曆書逆尋至霜降中氣止…計歷十三日四時，折為四歲尚多一百六十日」.
      {
        id: 'ri',
        name: { hanzi: '日', pinyin: 'rì' },
        says: 'form.qizheng.qixian.ri',
        note: 'form.qizheng.qixian.note',
        implemented: true,
        heldBy: ['xingduzhinan'],
      },
      // 「命宮十五貌宮十」, 洞微百六限起例, 卷七, whose ages enter 相貌 at sixteen.
      {
        id: 'ming',
        name: { hanzi: '命宮', pinyin: 'mìnggōng' },
        says: 'form.qizheng.qixian.ming',
        note: 'form.qizheng.qixian.note',
        implemented: true,
        heldBy: ['xingxuedacheng'],
      },
    ],
    default: 'du',
  },
};

export const TAIYI_PARAMETERS: ParameterSet<TaiyiOptions> = {
  // Three places where 《太乙金鏡式經》 and the 《統宗》 part on a condition.
  // They are two works and not two copies, so each owes a parameter; the
  // 統宗's readings reach the register through 盧央's study. See
  // `docs/sources.md` § "Whose each value of a 太乙 board is".
  geHost: {
    board: 'taiyi',
    label: 'form.taiyi.geHost',
    values: [
      {
        id: 'ke',
        name: { hanzi: '客', pinyin: 'kè' },
        says: 'form.taiyi.geHost.ke',
        note: 'form.taiyi.geHost.note',
        implemented: true,
        heldBy: ['jinjing'],
      },
      {
        id: 'zhuke',
        name: { hanzi: '主客', pinyin: 'zhǔkè' },
        says: 'form.taiyi.geHost.zhuke',
        note: 'form.taiyi.geHost.note',
        implemented: true,
        heldBy: ['taiyitongzong'],
      },
    ],
    default: 'ke',
  },
  geChong: {
    board: 'taiyi',
    values: [
      { id: 'gong', name: { hanzi: '對宮', pinyin: 'duìgōng' }, implemented: true, heldBy: ['jinjing'] },
      { id: 'chong', name: { hanzi: '沖', pinyin: 'chōng' }, implemented: false, heldBy: ['taiyitongzong'] },
    ],
    default: 'gong',
  },
  wenchangTaiyi: {
    board: 'taiyi',
    label: 'form.taiyi.wenchangTaiyi',
    values: [
      {
        id: 'qiu',
        name: { hanzi: '囚', pinyin: 'qiú' },
        says: 'form.taiyi.wenchangTaiyi.qiu',
        note: 'form.taiyi.wenchangTaiyi.note',
        implemented: true,
        // The 統宗 has it too, as the name of the whole: 「文昌主客四將與太乙同宮
        // 總名曰囚」, 卷七 釋囚.
        heldBy: ['jinjing', 'taiyitongzong'],
      },
      // 樂產's word. The 統宗 quotes it as his in 釋囚 and files 文昌 under it
      // in its own list of the conditions, 卷七: 「文昌與太乙同宮為關」.
      {
        id: 'guan',
        name: { hanzi: '關', pinyin: 'guān' },
        says: 'form.taiyi.wenchangTaiyi.guan',
        note: 'form.taiyi.wenchangTaiyi.note',
        implemented: true,
        heldBy: ['taiyitongzong'],
      },
      // The same work under 釋掩: 「文昌加太乙為掩，始擊加太乙宮亦為掩」.
      {
        id: 'yan',
        name: { hanzi: '掩', pinyin: 'yǎn' },
        says: 'form.taiyi.wenchangTaiyi.yan',
        note: 'form.taiyi.wenchangTaiyi.note',
        implemented: true,
        heldBy: ['taiyitongzong'],
      },
    ],
    default: 'qiu',
  },
  // The eye of the 大遊 walks the same ring in both works and is counted two
  // ways before it walks. The values are named for the works, as `epoch` is;
  // the name beside each is the word its count turns on. Neither work dates a
  // seat. See `docs/sources.md` § "What is not here", under 大遊.
  dayouEye: {
    board: 'taiyi',
    // The day's board has no 大遊 and cuts no year: see `TaiyiDayBoard`.
    inside: { id: 'ji', value: 'nianji' },
    label: 'form.taiyi.dayouEye',
    values: [
      {
        id: 'jinjing',
        name: { hanzi: '元法', pinyin: 'yuánfǎ' },
        says: 'form.taiyi.dayouEye.jinjing',
        note: 'form.taiyi.dayouEye.note',
        implemented: true,
        heldBy: ['jinjing'],
      },
      {
        id: 'tongzong',
        name: { hanzi: '盈差', pinyin: 'yíngchā' },
        says: 'form.taiyi.dayouEye.tongzong',
        note: 'form.taiyi.dayouEye.note',
        implemented: true,
        heldBy: ['taiyitongzong'],
      },
    ],
    default: 'jinjing',
  },
  // The counts differ by millions and lay one board: 《統宗》's is congruent with
  // 《金鏡》's modulo both 360 and 24, and 《太乙淘金歌》 opens an 上元 at 1324,
  // which is the same phase. Each is a witness of one value rather than a value
  // of its own. A second one would have to be incongruent, which is what 盧央
  // reports of a copy of the 歌 nobody here has read. See `docs/sources.md` § 太乙.
  epoch: {
    board: 'taiyi',
    values: [
      {
        id: 'jinjing',
        name: { hanzi: '太乙金鏡式經', pinyin: 'tàiyǐjīnjìngshìjīng' },
        implemented: true,
        heldBy: ['jinjing', 'taiyitongzong', 'taojin'],
      },
    ],
    default: 'jinjing',
  },
  // Four registers, 四計, and three computed: the year's, the day's on a date
  // (`TaiyiDayBoard`) and the hour's on a moment (`TaiyiHourBoard`), each a board
  // of its own. 月計 waits on the user's word. See `docs/open.md`.
  ji: {
    board: 'taiyi',
    label: 'form.taiyi.ji',
    values: [
      {
        id: 'nianji',
        name: { hanzi: '歲計', pinyin: 'suìjì' },
        says: 'form.taiyi.ji.nianji',
        note: 'form.taiyi.ji.note',
        implemented: true,
        heldBy: ['jinjing', 'taiyitongzong', 'taojin'],
      },
      {
        id: 'yueji',
        name: { hanzi: '月計', pinyin: 'yuèjì' },
        implemented: false,
        heldBy: ['jinjing', 'taiyitongzong'],
      },
      {
        id: 'riji',
        name: { hanzi: '日計', pinyin: 'rìjì' },
        says: 'form.taiyi.ji.riji',
        note: 'form.taiyi.ji.note',
        implemented: true,
        // Four works date the count on one phase; the table the 局 is read in
        // is `dayTable`. See `docs/sources.md` § "《太乙金鏡式經》 in a second copy".
        heldBy: ['taiyitongzong', 'dunju', 'jinjing', 'taojin'],
      },
      {
        id: 'shiji',
        name: { hanzi: '時計', pinyin: 'shíjì' },
        says: 'form.taiyi.ji.shiji',
        note: 'form.taiyi.ji.note',
        implemented: true,
        heldBy: ['jinjing', 'taiyitongzong', 'dunju', 'taojin'],
      },
    ],
    default: 'nianji',
  },
  // The 《統宗》 prints both: 卷三十六 p. 386 turns the day at 夏至, 卷三 p. 30 has
  // 「惟時計夏至後用陰局」.
  dayTable: {
    board: 'taiyi',
    inside: { id: 'ji', value: 'riji' },
    label: 'form.taiyi.dayTable',
    values: [
      {
        id: 'solstice',
        name: { hanzi: '二至', pinyin: 'èrzhì' },
        says: 'form.taiyi.dayTable.solstice',
        note: 'form.taiyi.dayTable.note',
        implemented: true,
        heldBy: ['dunju', 'taiyitongzong'],
      },
      {
        id: 'yang',
        name: { hanzi: '陽局', pinyin: 'yángjú' },
        says: 'form.taiyi.dayTable.yang',
        note: 'form.taiyi.dayTable.note',
        implemented: true,
        heldBy: ['jinjing', 'taojin', 'taiyitongzong'],
      },
    ],
    default: 'solstice',
  },
  // The default has no holder and is a convention: the pillars beside the
  // board turn at 立春 and the 金鏡 names no boundary. `dongzhi` has one — the
  // 《統宗》, 卷二十 「今年子月自當為明年」 and 卷二's count from one 天正冬至 to
  // the next. See `docs/sources.md` § "《太乙數統宗大全》卷二 again".
  yearBoundary: {
    board: 'taiyi',
    inside: { id: 'ji', value: 'nianji' },
    label: 'form.taiyi.yearBoundary',
    values: [
      {
        id: 'lichun',
        name: { hanzi: '立春', pinyin: 'lìchūn' },
        says: 'form.taiyi.yearBoundary.lichun',
        note: 'form.taiyi.yearBoundary.note',
        implemented: true,
      },
      {
        id: 'dongzhi',
        name: { hanzi: '冬至', pinyin: 'dōngzhì' },
        says: 'form.taiyi.yearBoundary.dongzhi',
        note: 'form.taiyi.yearBoundary.note',
        implemented: true,
        heldBy: ['taiyitongzong'],
      },
      { id: 'chunjie', name: { hanzi: '正月初一', pinyin: 'zhēngyuèchūyī' }, implemented: false },
    ],
    default: 'lichun',
  },
};

/**
 * 紫微斗數's divergences, `gender` apart.
 *
 * `gender` is declared in `ZiweiOptions` beside these and is not one of them:
 * it is input, not a school — what a board is laid *for*, the way a date is,
 * and a board laid without it is the same board with four rings left out
 * rather than a different school's board. Omitted from the type this set is
 * mapped over so that the omission is stated once and checked, rather than
 * being an entry here explaining that it does not belong.
 */
export const ZIWEI_PARAMETERS: ParameterSet<Omit<ZiweiOptions, 'gender'>> = {
  leapMonth: {
    board: 'ziwei',
    values: [
      { id: 'following', implemented: true, heldBy: ['quanshu'] },
      { id: 'current', implemented: false },
      { id: 'split', implemented: false },
    ],
    default: 'following',
  },
  sihua: {
    board: 'ziwei',
    // The first value named under the standard rather than under the old
    // reading of it: what the shelf carries is one cell, held by a print of
    // 1581 and by modern schools against a reading both editions and the Ming recension print.
    // A lineage's whole ten stems was being asked for where the test is
    // whether two practitioners would draw different boards. See
    // `docs/parameters.md` § "What a school value must show".
    label: 'form.ziwei.sihua',
    values: [
      {
        id: 'quanshu',
        name: { hanzi: '紫微斗數全書', pinyin: 'zǐwēidǒushùquánshū' },
        says: 'form.ziwei.sihua.quanshu',
        implemented: true,
        heldBy: ['quanshu'],
      },
      {
        id: 'zuofu',
        name: { hanzi: '左輔', pinyin: 'zuǒfǔ' },
        says: 'form.ziwei.sihua.zuofu',
        note: 'form.ziwei.sihua.note',
        implemented: true,
        heldBy: ['jielan', 'han', 'beipai', 'yisisijue'],
      },
      // 庚's 忌 to 天相: the 占驗派 material of the anthology's seventh volume.
      {
        id: 'tianxiang',
        name: { hanzi: '天相', pinyin: 'tiānxiàng' },
        says: 'form.ziwei.sihua.tianxiang',
        note: 'form.ziwei.sihua.note',
        implemented: true,
        heldBy: ['juexue7'],
      },
    ],
    default: 'quanshu',
  },
  huoling: {
    board: 'ziwei',
    // The same two seats under both values, off the year's triplicity. The
    // book states them and stops; a manual of 1986 takes each as where the 子
    // hour stands and counts on to the hour of birth. See `docs/sources.md`
    // § "Whose each value of a 紫微斗數 board is".
    label: 'form.ziwei.huoling',
    values: [
      {
        id: 'fixed',
        says: 'form.ziwei.huoling.fixed',
        note: 'form.ziwei.huoling.note',
        implemented: true,
        heldBy: ['quanshu'],
      },
      {
        id: 'hour',
        says: 'form.ziwei.huoling.hour',
        note: 'form.ziwei.huoling.note',
        implemented: true,
        heldBy: ['juexue6'],
      },
    ],
    default: 'fixed',
  },
  daxian: {
    board: 'ziwei',
    // Two lines and one palace between them: 《全書》 opens the run beside the
    // 命宮 and the 捷覽 of 1581 opens it in the 命宮, with the same age and the
    // same direction. See `docs/sources.md` § "Whose each value of a 紫微斗數
    // board is".
    label: 'form.ziwei.daxian',
    values: [
      {
        id: 'adjacent',
        says: 'form.ziwei.daxian.adjacent',
        note: 'form.ziwei.daxian.note',
        implemented: true,
        heldBy: ['quanshu'],
      },
      {
        id: 'ming',
        name: { hanzi: '命宮', pinyin: 'mìnggōng' },
        says: 'form.ziwei.daxian.ming',
        note: 'form.ziwei.daxian.note',
        implemented: true,
        heldBy: ['jielan', 'juexue6'],
      },
    ],
    default: 'adjacent',
  },
  changsheng: {
    board: 'ziwei',
    // One seat to start from and two ways to walk: by the sex alone, which is
    // the sentence of the 《全書》, or by the polarity of the year with it, which
    // the 捷覽 states and the charts of both books draw. See `docs/sources.md`
    // § "The 114 charts of 卷之六, and what the 捷覽 states for the same seats".
    label: 'form.ziwei.changsheng',
    values: [
      {
        id: 'gender',
        says: 'form.ziwei.changsheng.gender',
        note: 'form.ziwei.changsheng.note',
        implemented: true,
        heldBy: ['quanshu'],
      },
      {
        id: 'polarity',
        says: 'form.ziwei.changsheng.polarity',
        note: 'form.ziwei.changsheng.note',
        implemented: true,
        heldBy: ['jielan'],
      },
    ],
    default: 'gender',
  },
  palacePhase: {
    board: 'ziwei',
    // Which phase a star is read against where it fell, and the tint of the
    // cell. The default has no holder: the 《全書》 works 寅 alone, which is wood
    // under both. See `docs/sources.md` § "Whose each value of a 紫微斗數 board
    // is".
    label: 'form.ziwei.palacePhase',
    values: [
      {
        id: 'branch',
        says: 'form.ziwei.palacePhase.branch',
        note: 'form.ziwei.palacePhase.note',
        implemented: true,
      },
      {
        id: 'jielan',
        name: { hanzi: '紫微斗數捷覽', pinyin: 'zǐwēidǒushùjiélǎn' },
        says: 'form.ziwei.palacePhase.jielan',
        note: 'form.ziwei.palacePhase.note',
        implemented: true,
        heldBy: ['jielan'],
      },
    ],
    default: 'branch',
  },
  yearBoundary: {
    board: 'ziwei',
    // Both values are implemented. The book says nothing either way and the
    // two lay different boards for a birth in the weeks between them, so
    // neither could be chosen on its behalf.
    label: 'form.ziwei.yearBoundary',
    values: [
      {
        id: 'lichun',
        name: { hanzi: '立春', pinyin: 'lìchūn' },
        says: 'form.ziwei.yearBoundary.lichun',
        note: 'form.ziwei.yearBoundary.note',
        implemented: true,
      },
      {
        id: 'chunjie',
        name: { hanzi: '正月初一', pinyin: 'zhēngyuèchūyī' },
        says: 'form.ziwei.yearBoundary.chunjie',
        note: 'form.ziwei.yearBoundary.note',
        implemented: true,
      },
    ],
    default: 'chunjie',
  },
};

/**
 * 八字's, in two rows.
 *
 * **The board with three divergences it shares and three of its own.** The
 * pillars' `trueSolarTime`, `yearBoundary` and `dayBoundary` are declared with
 * `ChartOptions`, where they belong: they say how an instant is read into the
 * four, and every board built on them inherits the answer. What is here is what
 * 八字 decides for itself: how the distance to the term is measured when the
 * run of decades is placed, how the twelve stages are counted for a yin day
 * master, and whose days divide a month among the stems that govern it.
 *
 * The first existed on `BaziOptions` before it existed here, with a declared default
 * and both readings computed, so no chart was ever cast without a caller being
 * able to say which produced it. What it was missing was the second half of
 * the rule — `docs/parameters.md` § "Three questions", the third of them: an
 * option can sit on an input type and still be absent from `PARAMETERS`, and
 * then the chart can say what produced it and nothing a surface builds can.
 */
export const BAZI_PARAMETERS: ParameterSet<Pick<BaziOptions, 'luckGranularity' | 'yinStages' | 'siling'>> = {
  luckGranularity: {
    board: 'bazi',
    label: 'form.bazi.luckGranularity',
    values: [
      {
        id: 'shichen',
        name: { hanzi: '時辰', pinyin: 'shíchén' },
        says: 'form.bazi.luckGranularity.shichen',
        implemented: true,
        // 《三命通會》卷二 論大運: 「正得五日三時…過六十三時折除，計六百三十日」.
        // 《命理新論》 第十三章 works four births to the 時辰.
        heldBy: ['santong', 'xinlun'],
      },
      {
        id: 'minute',
        says: 'form.bazi.luckGranularity.minute',
        note: 'form.bazi.luckGranularity.note',
        implemented: true,
      },
    ],
    default: 'shichen',
  },
  yinStages: {
    board: 'bazi',
    label: 'form.bazi.yinStages',
    values: [
      {
        id: 'yinni',
        name: { hanzi: '陽順陰逆', pinyin: 'yángshùnyīnnì' },
        says: 'form.bazi.yinStages.yinni',
        note: 'form.bazi.yinStages.note',
        implemented: true,
        // 《三命通會》卷二 論天干陰陽生死, stem by stem; 沈孝瞻's 論陰陽生死:
        // 「陽之所生，即陰之所死」; 《淵海子平》's 陰陽順逆生旺死絕之圖.
        heldBy: ['santong', 'zhenquan', 'yuanhai'],
      },
      {
        id: 'tongsheng',
        name: { hanzi: '陰陽同生同死', pinyin: 'yīnyángtóngshēngtóngsǐ' },
        says: 'form.bazi.yinStages.tongsheng',
        note: 'form.bazi.yinStages.note',
        implemented: true,
        // 任鐵樵 on 干支總論: 「古法只有四長生，從無子午卯酉為陰長生之說」.
        heldBy: ['chanwei'],
      },
    ],
    default: 'yinni',
  },
  siling: {
    board: 'bazi',
    label: 'form.bazi.siling',
    values: [
      {
        id: 'yuanhai',
        name: { hanzi: '淵海子平', pinyin: 'yuānhǎizǐpíng' },
        says: 'form.bazi.siling.yuanhai',
        note: 'form.bazi.siling.note',
        implemented: true,
        // 又論節氣歌, month by month: 「寅宮戊丙各七朝，十六甲木方堪器」. The 原注 the
        // 闡微 prints has the days of 寅, and 任鐵樵 the first ten of 子. One chart
        // of his parts from it: the tenth day of 巳 to 戊, where the song has 庚.
        heldBy: ['yuanhai', 'chanwei'],
      },
      {
        id: 'sanming',
        name: { hanzi: '三命通會', pinyin: 'sānmìngtōnghuì' },
        says: 'form.bazi.siling.sanming',
        note: 'form.bazi.siling.note',
        implemented: true,
        // 卷二 論人元司事: 「寅中有艮土用事五日，丙火長生五日，甲木二十日」.
        heldBy: ['santong'],
      },
    ],
    default: 'yuanhai',
  },
};

export const NIANMING_PARAMETERS: ParameterSet<NianmingOptions> = {
  count: {
    board: 'nianming',
    values: [
      {
        id: 'sui',
        name: { hanzi: '虛歲', pinyin: 'xūsuì' },
        implemented: true,
        heldBy: ['yanyi'],
      },
      { id: 'turns', implemented: true },
    ],
    default: 'sui',
  },
};

/** A parameter with its own name on it, for a caller reading the lot. */
/** The families of 奇門 a parameter can belong to: the boards `system` lays. */
export type Family = 'shijia' | 'rijia' | 'yuejia' | 'nianjia';

/**
 * Whether a parameter is read on the board a `system` lays.
 *
 * True of every parameter that names no family, and of one that names this
 * family among its own.
 */
export function readsOn(parameter: Pick<ParameterEntry, 'family'>, system: string): boolean {
  const { family } = parameter;
  if (family === undefined) return true;
  return typeof family === 'string' ? family === system : family.includes(system as Family);
}

/** The families a parameter names, as a list. Empty where it names none. */
export function familiesOf(parameter: Pick<ParameterEntry, 'family'>): readonly Family[] {
  const { family } = parameter;
  if (family === undefined) return [];
  return typeof family === 'string' ? [family] : family;
}

export interface ParameterEntry extends Parameter<string | boolean> {
  /** The key it is passed under, which is its name everywhere it is written. */
  readonly id: string;
}

const entriesOf = <O>(set: ParameterSet<O>): ParameterEntry[] =>
  Object.entries(set).map(([id, parameter]) => ({
    ...(parameter as Parameter<string | boolean>),
    id,
  }));

/**
 * Every parameter of every board, flat.
 *
 * The sets above are keyed by option because that is how a refusal
 * reaches one; this is the same table as a list, because that is how a
 * surface prints one. Neither is the copy: both are the sets, and this is
 * built from them.
 *
 * An `id` is unique only within its board — `yearBoundary` is three
 * parameters here, one of the pillars and one apiece on 太乙 and 紫微斗數,
 * with different values and different defaults. Anything keying on the name
 * alone is keying on half of it.
 */
export const PARAMETERS: readonly ParameterEntry[] = [
  ...entriesOf(CHART_PARAMETERS),
  ...entriesOf(LIUREN_PARAMETERS),
  ...entriesOf(QIZHENG_PARAMETERS),
  ...entriesOf(TAIYI_PARAMETERS),
  ...entriesOf(ZIWEI_PARAMETERS),
  ...entriesOf(BAZI_PARAMETERS),
  ...entriesOf(NIANMING_PARAMETERS),
];

/** The values of a parameter the engine computes, in the order it declares them. */
export function implementedValues<V>(parameter: Parameter<V>): V[] {
  return parameter.values.filter((value) => value.implemented).map((value) => value.id);
}

/**
 * Refuses an option this engine declares and does not compute.
 *
 * Called at the top of whatever the option reaches first, for every option
 * that function reads — including the ones with nothing refusable in them
 * today. A parameter whose values are all implemented costs one comparison
 * and buys the guarantee the rule asks for: when a value is added to the
 * type, the board that has no branch for it refuses it instead of answering
 * by the nearest rule it does have. `yuan` was exactly that case — an
 * unrecognised value fell through to `term` and produced a chart nobody had
 * asked for.
 *
 * The message says which values *are* computed, joined as the surfaces
 * already printed them, because a refusal that only says no leaves a caller
 * to find the list in a table they may not have.
 */
export function requireImplemented<O extends object, K extends keyof O & string>(
  set: ParameterSet<O>,
  options: Pick<O, K>,
  ...ids: readonly K[]
): void {
  for (const id of ids) {
    // One cast, here: the set is keyed to its own options type so that the
    // declaration cannot drift, and reading it back through a loop is the
    // one place that precision cannot be carried through.
    const parameter = set[id] as unknown as Parameter<string | boolean>;
    const value = options[id] as unknown as string | boolean;
    if (parameter.values.some((candidate) => candidate.id === value && candidate.implemented)) {
      continue;
    }

    if (parameter.refusal === 'METHOD_NOT_IMPLEMENTED') {
      throw new ChartError('METHOD_NOT_IMPLEMENTED', {
        method: String(value),
        implemented: implementedValues(parameter).map(String).join(', '),
      });
    }
    throw new ChartError('OPTION_NOT_IMPLEMENTED', {
      option: id,
      value: String(value),
      implemented: implementedValues(parameter).map(String).join(', '),
    });
  }
}

/**
 * Refuses a 奇門 option given beside a family that does not read it.
 *
 * A family is a board of its own, and the hour board's options and the day
 * board's travel in one type: `method` beside `system: rijia` was accepted and
 * laid without, and a board that ignores what it was asked for looks exactly
 * like one that honoured it. So this reads **what the caller gave**, never the
 * options with the defaults filled in — a default nobody moved was not asked
 * for — keyed by the parameter's own name. `name` is the word the surface asked
 * for it by, which is the word the refusal has to say.
 *
 * A `system` the engine does not compute is left to `requireImplemented`, which
 * names that refusal; reading the family of a board that is not laid would be
 * answering a question nobody can ask yet.
 */
export function refuseOtherFamily(
  given: Readonly<Record<string, unknown>>,
  name: (parameter: ParameterEntry) => string = (parameter) => parameter.id,
): void {
  const system = String(given.system ?? CHART_PARAMETERS.system.default);
  const families = new Set(PARAMETERS.flatMap((parameter) => familiesOf(parameter)));
  if (!families.has(system as Family)) return;

  for (const parameter of PARAMETERS) {
    if (parameter.board !== 'qimen' || parameter.family === undefined) continue;
    if (readsOn(parameter, system) || given[parameter.id] === undefined) continue;
    throw new ChartError('OPTION_NOT_READ', { option: name(parameter), system });
  }
}

/**
 * Refuses a 太乙 option given beside a register that does not read it.
 *
 * `refuseOtherFamily`'s bargain for the other board that has two of itself: the
 * board of a year has one table and the board of a day cuts no year, and an
 * option laid without looks like one that was honoured. Read off `inside`,
 * which is where the declaration says whose each is, and off what the caller
 * gave.
 */
export function refuseOtherRegister(
  given: Readonly<Record<string, unknown>>,
  name: (parameter: ParameterEntry) => string = (parameter) => parameter.id,
): void {
  const register = String(given.ji ?? TAIYI_PARAMETERS.ji.default);
  for (const parameter of PARAMETERS) {
    if (parameter.board !== 'taiyi' || parameter.inside?.id !== 'ji') continue;
    if (given[parameter.id] === undefined || insideHolds(parameter, { ji: register })) continue;
    throw new ChartError('OPTION_NOT_READ_BY_REGISTER', { option: name(parameter), register });
  }
}

/**
 * The divergences in force on a board, in the words a reader is owed.
 *
 * Every parameter of that board and of the layers under it that the engine
 * computes **more than one** value of — which is what makes it a choice
 * somebody made rather than the only thing this engine can do. The value is
 * looked for in the board's own options first and in the moment's after, since
 * a board carries its own and stands on the pillars'.
 *
 * **The board is a string and not a `ParameterBoard`**, because the boards
 * that have divergences and the boards that are laid are two lists that nearly
 * agree: `nianming` and the layers declare parameters and are laid by no
 * section, and a board that declared nothing would still stand on the layers'.
 *
 * `docs/parameters.md` § "A declared default is not a hidden school" is the
 * rule: what is in force travels whether or not anybody moved it, because a
 * default nobody moved is still the school the board was laid by. What a
 * surface does with the list is the surface's business; that there is one, and
 * that it is derived from the declaration rather than written per board, is
 * how a school landing later gets said without anybody remembering to say it.
 */
/** Whether a divergence nested `inside` another stands in force on this bag. */
function insideHolds(parameter: ParameterEntry, bag: Record<string, unknown>): boolean {
  if (!parameter.inside) return true;
  const { id, value } = parameter.inside;
  // A bag that does not say stands on the outer one's default, as a board does.
  const outer = PARAMETERS.find((one) => one.board === parameter.board && one.id === id);
  const chosen = bag[id] ?? outer?.default;
  return typeof value === 'string' ? chosen === value : value.includes(chosen as string);
}

export function divergencesInForce(
  board: string,
  options: object,
  // `null` for a board that stands on no instant — 太乙, whose subject is a
  // year: no hour was read into pillars for it, and naming where the day
  // begins would be answering about a calendar that board never opened.
  layers: object | null = options,
): readonly { parameter: ParameterEntry; value: ParameterValue<string | boolean> }[] {
  // One cast, here, for the reason `requireImplemented` has one: an options
  // type is keyed to its own board so that a declaration cannot drift, and
  // reading it back by the parameter's name is the one place that precision
  // cannot be carried through.
  const bag = options as Record<string, unknown>;
  const under = (layers ?? {}) as Record<string, unknown>;

  const inForce = [];
  for (const parameter of PARAMETERS) {
    if (parameter.label === undefined) continue;
    if (parameter.board !== board && parameter.board !== 'pillars') continue;
    if (parameter.board === 'pillars' && layers === null) continue;
    if (implementedValues(parameter).length < 2) continue;
    if (!insideHolds(parameter, bag)) continue;
    if (!readsOn(parameter, String(bag.system ?? 'shijia'))) continue;

    // Read out of the bag the parameter belongs to, and never out of both.
    // `yearBoundary` is the pillars' and 紫微斗數's at once, and a board that
    // carries its own would answer for the layer's under a merge — which is
    // the collision the wire names apart, arriving from the inside.
    const from = parameter.board === 'pillars' ? under : bag;
    const chosen = from[parameter.id] ?? parameter.default;
    const value = parameter.values.find((candidate) => candidate.id === chosen);
    if (value?.says !== undefined) inForce.push({ parameter, value });
  }
  return inForce;
}

/**
 * Who lays the combination a board stands on.
 *
 * Axes are independent here and lines hold them together: every parameter
 * added multiplies the boards no text ever laid, and a board cast on such a
 * combination looks exactly like one a school teaches. This reads the answer
 * off the declaration, so that it can be said under every board rather than
 * left for a reader to work out.
 *
 * Three answers, and the third is not a failure of the first two:
 *
 * - `together` — one or more witnesses hold every value in force;
 * - `apart` — every value has a text behind it and none holds them all, so
 *   the combination is this engine's;
 * - `unattributed` — at least one value is a convention with no text named
 *   for it yet. `together` then says who holds all the *others*, which is
 *   usually what a reader wants next, and `attributed` whether there are any
 *   others: an empty `together` beside it means they have texts and no one
 *   text among them.
 *
 * **Every parameter of the board counts, a single-valued one included**: a
 * value nobody could have moved is still somebody's. **The layers under the
 * board do not**: how an instant is cut into pillars is a reckoning shared by
 * every board laid on it, and what is asked here is whose the board is.
 *
 * A value only *reported*, by texts that reject it, has a text behind it and
 * no holder, so it can never be part of `together`.
 *
 * `docs/parameters.md` § "A declared default is not a hidden school".
 */
export type Combination =
  | { readonly state: 'together'; readonly by: readonly WitnessId[] }
  | { readonly state: 'apart' }
  | {
      readonly state: 'unattributed';
      readonly attributed: boolean;
      readonly together: readonly WitnessId[];
    };

export function combinationOf(board: string, options: object): Combination | undefined {
  const bag = options as Record<string, unknown>;

  let shared: WitnessId[] | undefined;
  let unattributed = false;
  let counted = 0;

  for (const parameter of PARAMETERS) {
    if (parameter.board !== board) continue;
    if (!insideHolds(parameter, bag)) continue;
    if (!readsOn(parameter, String(bag.system ?? 'shijia'))) continue;

    const chosen = bag[parameter.id] ?? parameter.default;
    const value = parameter.values.find((candidate) => candidate.id === chosen);
    if (value === undefined) continue;
    counted += 1;

    const holding = holdingOf(value);
    if (holding.state === 'unattributed') {
      unattributed = true;
      continue;
    }
    const holders = holding.state === 'held' ? holding.by : [];
    shared = shared === undefined ? [...holders] : shared.filter((id) => holders.includes(id));
  }

  // A board with no parameter of its own has no combination to speak of.
  if (counted === 0) return undefined;
  if (unattributed) {
    return { state: 'unattributed', attributed: shared !== undefined, together: shared ?? [] };
  }
  return shared !== undefined && shared.length > 0
    ? { state: 'together', by: shared }
    : { state: 'apart' };
}
