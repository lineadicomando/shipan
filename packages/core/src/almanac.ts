import { sunCrossing, type EphemerisContext } from './ephemeris.js';
import { nayin } from './bazi/nayin.js';
import { faces, harms, joins, PUNISHES } from './branch-relations.js';
import {
  dayGanzhi,
  decade,
  hourGanzhi,
  monthGanzhi,
  yearGanzhi,
  BRANCHES,
  STEMS,
  type Branch,
  type Ganzhi,
  type Stem,
} from './ganzhi.js';
import { palace, PALACES, type Palace } from './dunjia/palaces.js';
import { CHART_PARAMETERS, requireImplemented } from './parameters.js';
import { VALENCE, unmetHour, type Valence, type ValenceId } from './dunjia/patterns.js';
import { calendarDayNumber, CALENDAR_ZONE } from './lunar.js';
import { fromJulianDay } from './time.js';
import { jieAt, solarTermAt, SOLAR_TERMS, type SolarTermDefinition } from './solar-terms.js';
import type { ChartOptions } from './types.js';

/**
 * 曆注 — what a printed almanac puts under a date.
 *
 * The layer dunjia was always read beside. A chart chooses an hour and a
 * direction; the almanac is the page that choice was weighed against, and a
 * reader of one who cannot see the other is missing the half the tradition
 * printed first.
 *
 * **It is not a board.** Nothing is laid, nothing is asked, and the same page
 * belongs to everybody who opens it on the same day — which is why it takes no
 * options, sits in no consultation, and enters no prompt. See
 * `docs/history/` phase 15.
 *
 * **And it stops where the rest of this engine stops.** The 協紀 hands every
 * one of these down inside its 宜忌 — this day suits, this day forbids — and a
 * 宜忌 is advice: ordering days, dating an act, telling somebody what to do.
 * What travels here is the name of the day's officer and the arithmetic that
 * put it there. What each officer is *for* stays in the book.
 */

export type OfficerId =
  | 'jian' | 'chu' | 'man' | 'ping'
  | 'ding' | 'zhi' | 'po' | 'wei'
  | 'cheng' | 'shou' | 'kai' | 'bi';

export interface Officer {
  id: OfficerId;
  hanzi: string;
  pinyin: string;
}

/**
 * 建除十二神, in the order they run.
 *
 * The order is the rule: 建 opens on the day whose branch is the month's, and
 * the other eleven follow it round the twelve branches. 《協紀辨方書》卷四,
 * quoting the 厯書: 「厯家以建除滿平定執破危成收開閉凡十二日周而復始……其法從
 * 月建上起建，與斗杓所指相應。如正月建寅則寅日起建，順行十二辰是也」.
 */
export const OFFICERS: readonly Officer[] = [
  { id: 'jian', hanzi: '建', pinyin: 'jiàn' },
  { id: 'chu', hanzi: '除', pinyin: 'chú' },
  { id: 'man', hanzi: '滿', pinyin: 'mǎn' },
  { id: 'ping', hanzi: '平', pinyin: 'píng' },
  { id: 'ding', hanzi: '定', pinyin: 'dìng' },
  { id: 'zhi', hanzi: '執', pinyin: 'zhí' },
  { id: 'po', hanzi: '破', pinyin: 'pò' },
  { id: 'wei', hanzi: '危', pinyin: 'wēi' },
  { id: 'cheng', hanzi: '成', pinyin: 'chéng' },
  { id: 'shou', hanzi: '收', pinyin: 'shōu' },
  { id: 'kai', hanzi: '開', pinyin: 'kāi' },
  { id: 'bi', hanzi: '閉', pinyin: 'bì' },
];


export type LodgeId =
  | 'jiao' | 'kang' | 'di' | 'fang' | 'xin' | 'wei3' | 'ji'
  | 'dou' | 'niu' | 'nv' | 'xu' | 'wei1' | 'shi' | 'bi13'
  | 'kui' | 'lou' | 'wei4' | 'mao' | 'bi18' | 'zi' | 'shen'
  | 'jing' | 'gui' | 'liu' | 'xing' | 'zhang' | 'yi' | 'zhen';

export interface Lodge {
  id: LodgeId;
  hanzi: string;
  pinyin: string;
  /** The one of the 七政 the lodge carries, which is what locks it to a weekday. */
  planet: { hanzi: string; pinyin: string };
}

/**
 * The 七政, in the order the lodges take them.
 *
 * Seven, against twenty-eight lodges, which is four weeks — so the planet a
 * lodge carries is fixed and the tradition wrote the check into the names.
 * See `LODGES` for what that buys.
 */
const PLANETS: readonly { hanzi: string; pinyin: string }[] = [
  { hanzi: '木', pinyin: 'mù' },
  { hanzi: '金', pinyin: 'jīn' },
  { hanzi: '土', pinyin: 'tǔ' },
  { hanzi: '日', pinyin: 'rì' },
  { hanzi: '月', pinyin: 'yuè' },
  { hanzi: '火', pinyin: 'huǒ' },
  { hanzi: '水', pinyin: 'shuǐ' },
];

/**
 * 二十八宿, in the order they hold the days.
 *
 * **Three identifiers are not bare pinyin, and both reasons are the rule.**
 * 尾 wěi, 危 wēi and 胃 wèi drop to one syllable, so they keep their tone
 * numbers, as 驚門 and 景門 do. 壁 and 畢 are both bì — the same syllable in
 * the same tone — where a tone number has nothing left to say, so they take
 * the one thing the cycle already orders them by: their place in it, `bi13`
 * and `bi18`.
 *
 * **No 禽象.** The animal each lodge is given — 鬼金羊, 角木蛟 — is not here.
 * 《協紀辨方書》卷一 calls the images 「近代方有之」 and then explains how they
 * were built, by taking the four cardinal lodges as rat, hare, horse and cock
 * and fitting the rest around them by resemblance: 附會, the source's word.
 * A construction a source dates late and shows the workings of is not a
 * transmission, and it is left out.
 */
export const LODGES: readonly Lodge[] = (
  [
    ['jiao', '角', 'jiǎo'], ['kang', '亢', 'kàng'], ['di', '氐', 'dī'],
    ['fang', '房', 'fáng'], ['xin', '心', 'xīn'], ['wei3', '尾', 'wěi'],
    ['ji', '箕', 'jī'], ['dou', '斗', 'dǒu'], ['niu', '牛', 'niú'],
    ['nv', '女', 'nǚ'], ['xu', '虛', 'xū'], ['wei1', '危', 'wēi'],
    ['shi', '室', 'shì'], ['bi13', '壁', 'bì'], ['kui', '奎', 'kuí'],
    ['lou', '婁', 'lóu'], ['wei4', '胃', 'wèi'], ['mao', '昴', 'mǎo'],
    ['bi18', '畢', 'bì'], ['zi', '觜', 'zī'], ['shen', '參', 'shēn'],
    ['jing', '井', 'jǐng'], ['gui', '鬼', 'guǐ'], ['liu', '柳', 'liǔ'],
    ['xing', '星', 'xīng'], ['zhang', '張', 'zhāng'], ['yi', '翼', 'yì'],
    ['zhen', '軫', 'zhěn'],
  ] as const
).map(([id, hanzi, pinyin], index) => ({
  id: id as LodgeId,
  hanzi,
  pinyin,
  planet: PLANETS[index % 7] as { hanzi: string; pinyin: string },
}));

/**
 * Where the count is anchored, as an offset on the day number itself.
 *
 * The whole content of this block is this one number: the cycle is a count of
 * days and nothing about a date enters it. `(dayNumber + 11) % 28` puts 井 on
 * 2026-01-01, which is what the reference gives.
 *
 * **And the epoch is over-determined, which is why one reference is enough
 * for it.** Twenty-eight is four sevens, so each lodge keeps a fixed weekday
 * for ever, and the tradition wrote that into the names: the planet in the
 * full name 鬼金羊 is 金, and every 鬼 day is a Friday. An epoch wrong by any
 * amount that is not a multiple of seven breaks every one of the
 * twenty-eight names at once. A test walks four hundred days and checks it.
 *
 * The count crosses a 節 unbroken, where 建除 doubles. The two blocks
 * disagree about what a boundary is and both are right: one counts days, the
 * other reads a month.
 */
const LODGE_EPOCH_OFFSET = 11;

/** The lodge holding a day, by the day number alone. */
export function lodgeOn(dayNumber: number): Lodge {
  return LODGES[(dayNumber + LODGE_EPOCH_OFFSET) % 28] as Lodge;
}


export type DayGodId =
  | 'siming' | 'gouchen' | 'qinglong' | 'mingtang'
  | 'tianxing' | 'zhuque' | 'jingui' | 'baoguang'
  | 'baihu' | 'yutang' | 'tianlao' | 'xuanwu';

export interface DayGod {
  id: DayGodId;
  hanzi: string;
  pinyin: string;
  /**
   * 黃道 or 黑道, which the source says is only another name for this.
   *
   * 《協紀辨方書》卷七 refuses to let the pair mean more than it does:
   * 「黄道為日行躔度，無只以子午卯酉寅未為黄道之理；若黑道之説葢不見經傳……
   * 然則此所為黄黑道云者，亦即吉凶之别名而非有深義決矣」 — the yellow path
   * and the black path are a second name for 吉 and 凶 and nothing further.
   * So the valence is carried and the two words are not: naming a day 黃道
   * would be this engine repeating a term its own source empties.
   *
   * It travels for the reason `Pattern`'s does — named and weighed in one
   * line of one text, six and six, an attribute of the god and never of
   * anybody's situation. What the 神樞經 hangs on it in the same passage —
   * 「所值之日皆宜興衆務」, 「皆不可興土功營屋舍移徙逺行嫁娶出軍」 — is 宜忌
   * and does not travel.
   */
  valence: Valence;
}

/**
 * 十二神, seated on the branches they *are*.
 *
 * 《協紀辨方書》卷七 gives this list after rejecting the two accounts it
 * inherited — 曹震圭's derivation from 納甲, which it calls 荒唐不經, and
 * 邵泰衢's attempt to pair the twelve with 建除, which it says cannot work
 * because six are yang and six are yin. What it puts in their place is
 * 「今按司命即是子，勾陳即是丑，青龍即是寅，明堂即是卯，天刑即是辰，朱雀即是
 * 巳，金匱即是午，天德即是未，白虎即是申，玉堂即是酉，天牢即是戌，元武即是
 * 亥」 — each god simply *is* a branch — 「其法以天罡加於建上」.
 *
 * **天德 in that list is 寶光 here, and the book renames it itself.** 天德 is also
 * a virtue of the month, so the same 卷七 ends on 「此黃道亦名天德，以無別為嫌……
 * 故取名寶光，以別於天德云」, and its table of the hours and its 月表 print 寶光.
 *
 * The 四庫 text writes 元武, avoiding the 玄 of the reigning emperor's name.
 * The god is 玄武, as the 六壬 board already has it.
 */
const DAY_GODS: readonly DayGod[] = (
  [
    ['siming', '司命', 'sīmìng', 'ji'], ['gouchen', '勾陳', 'gōuchén', 'xiong'],
    ['qinglong', '青龍', 'qīnglóng', 'ji'], ['mingtang', '明堂', 'míngtáng', 'ji'],
    ['tianxing', '天刑', 'tiānxíng', 'xiong'], ['zhuque', '朱雀', 'zhūquè', 'xiong'],
    ['jingui', '金匱', 'jīnguì', 'ji'], ['baoguang', '寶光', 'bǎoguāng', 'ji'],
    ['baihu', '白虎', 'báihǔ', 'xiong'], ['yutang', '玉堂', 'yùtáng', 'ji'],
    ['tianlao', '天牢', 'tiānláo', 'xiong'], ['xuanwu', '玄武', 'xuánwǔ', 'xiong'],
  ] as const
).map(([id, hanzi, pinyin, valence]) => ({
  id: id as DayGodId,
  hanzi,
  pinyin,
  valence: VALENCE[valence] as Valence,
}));

/**
 * The god a day stands under, from the month's branch and the day's.
 *
 * 「其法以天罡加於建上」. The 天罡 is the 厭對, the branch facing the 月厭, so
 * it is `(6 − month)`; laying it on the 建 turns the seated twelve by
 * `month − 天罡`, and a day branch then reads whichever god that turn has
 * brought to it. Two multiplications of the month branch is the whole of it,
 * and the source's own worked months fall out — 卯 and 酉 stand still, which
 * it calls 伏吟, and 子 and 午 turn half way, which it calls 反吟.
 */
export function dayGodOf(monthBranch: Branch, dayBranch: Branch): DayGod {
  const seat = (((dayBranch.index - 2 * monthBranch.index + 6) % 12) + 12) % 12;
  return DAY_GODS[seat] as DayGod;
}

export const DAY_GOD_LIST: readonly DayGod[] = DAY_GODS;

export type HourMarkId =
  | 'guiren' | 'tianguan' | 'fuxing' | 'xishen' | 'rilu'
  | 'rijian' | 'ripo' | 'rihe' | 'rihai' | 'rixing'
  | 'wubuyu' | 'xunkong' | 'jielu';

/** What an hour is flagged with, read off the day's pillar and nothing else. */
export interface HourMark {
  id: HourMarkId;
  hanzi: string;
  pinyin: string;
  /**
   * Carried where the entry says it and nowhere else.
   *
   * 五不遇時 is weighed in its own rule, 「則為凶時」; the 祿 is 「定為吉時」; and
   * of the five relations 「建合則吉，而破刑害則凶也」. 截路空亡 has none because
   * the 協紀's own 按 argues the name down — 「若以行路遇水為截，則方之舟之可矣，
   * 何截之有」 — and 旬中空亡 none because its 按 will not have it settled:
   * 「未可盡以為凶」. The entries of the three nobles and of 喜神 weigh nothing.
   */
  valence?: Valence;
}

/** In the order 卷七 enters them, which is the order an hour's marks come in. */
const HOUR_MARKS: Record<HourMarkId, HourMark> = {
  guiren: { id: 'guiren', hanzi: '天乙貴人', pinyin: 'tiānyǐguìrén' },
  tianguan: { id: 'tianguan', hanzi: '天官貴人', pinyin: 'tiānguānguìrén' },
  fuxing: { id: 'fuxing', hanzi: '福星貴人', pinyin: 'fúxīngguìrén' },
  xishen: { id: 'xishen', hanzi: '喜神', pinyin: 'xǐshén' },
  rilu: { id: 'rilu', hanzi: '日祿', pinyin: 'rìlù', valence: VALENCE.ji },
  rijian: { id: 'rijian', hanzi: '日建', pinyin: 'rìjiàn', valence: VALENCE.ji },
  ripo: { id: 'ripo', hanzi: '日破', pinyin: 'rìpò', valence: VALENCE.xiong },
  rihe: { id: 'rihe', hanzi: '日合', pinyin: 'rìhé', valence: VALENCE.ji },
  rihai: { id: 'rihai', hanzi: '日害', pinyin: 'rìhài', valence: VALENCE.xiong },
  rixing: { id: 'rixing', hanzi: '日刑', pinyin: 'rìxíng', valence: VALENCE.xiong },
  wubuyu: { id: 'wubuyu', hanzi: '五不遇時', pinyin: 'wǔbùyùshí', valence: VALENCE.xiong },
  xunkong: { id: 'xunkong', hanzi: '旬中空亡', pinyin: 'xúnzhōngkōngwáng' },
  jielu: { id: 'jielu', hanzi: '截路空亡', pinyin: 'jiélùkōngwáng' },
};

export const HOUR_MARK_LIST: readonly HourMark[] = Object.values(HOUR_MARKS);

/**
 * The two branches 天乙貴人 takes on a day, by the day's stem.
 *
 * **Both seats and neither named.** Which of the two is the 陽貴 is where the
 * tables part — `liuren.guiren` is that divergence — and every table on the
 * shelf seats the same pair under a stem, the 協紀's 起例 in 卷七 included. So
 * the pair is what those texts hand down together, and an hour is flagged for
 * standing on either. Whether a 陽貴 counts by night is a step of a reading.
 *
 * One verse in circulation seats 庚 with 辛, on 寅 and 午 — 「庚辛逢馬虎」 — and
 * the table of 《日家奇門》 follows it. No text held states it, so it is
 * recorded and not a value.
 */
const GUIREN_SEATS: readonly (readonly [number, number])[] = [
  [1, 7], [0, 8], [9, 11], [9, 11], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5],
];

/**
 * Where 喜神 stands on a day, and the hour that is its own.
 *
 * 「甲己日艮方寅時，乙庚日乾方戌時，丙辛日坤方申時，丁壬日離方午時，戊癸日巽方
 * 辰時」, 《協紀辨方書》卷七. The hour comes first and the bearing off it:
 * 「喜神者見丙也。假令甲己之干用五虎元起丙寅，寅為艮，故在艮也」.
 */
const XISHEN: readonly { palace: number; hour: number }[] = [
  { palace: 8, hour: 2 },
  { palace: 6, hour: 10 },
  { palace: 2, hour: 8 },
  { palace: 9, hour: 6 },
  { palace: 4, hour: 4 },
];

export interface Xishen {
  hanzi: string;
  pinyin: string;
  /** The bearing, as the palace of its trigram. */
  palace: Palace;
  /** The hour the bearing is read off. */
  hour: Branch;
}

export function xishenOf(dayStem: Stem): Xishen {
  const seat = XISHEN[dayStem.index % 5] as { palace: number; hour: number };
  return {
    hanzi: HOUR_MARKS.xishen.hanzi,
    pinyin: HOUR_MARKS.xishen.pinyin,
    palace: PALACES.find((palace) => palace.number === seat.palace) as Palace,
    hour: BRANCHES[seat.hour] as Branch,
  };
}

/**
 * The hours 天官貴人 takes, by the day's stem: the branch whose 藏干 is the
 * stem's 官.
 *
 * 「日隨干官星曰天官貴人」, and the 按 of 卷七 walks the ten: 「酉中有辛，甲之官
 * 也，故甲日酉」. **The stem inside the branch and not the hour's own** —
 * 「不取五鼠遁者，伏藏者為貴為官，顯露者為剋為伐也」 — so this is a table and not
 * a rule over `ganzhi`. The two earths are each held by two branches.
 */
const TIANGUAN_SEATS: readonly (readonly number[])[] = [
  [9], [8], [0], [11], [3], [2], [6], [5], [1, 7], [4, 10],
];

/** The hour of the day's 祿, 八祿 by the head of 卷七 and 日祿 by the 立成. */
const RILU_SEATS: readonly number[] = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];

/**
 * 截路空亡 of an hour already laid: 「遇壬癸也」, whichever board asks.
 */
export const roadCutOff = (hour: Ganzhi): boolean => hour.stem.index >= 8;

/** One of the twelve hours of a day, with what the day's pillar puts on it. */
export interface DayHour {
  /** The hour's pair, its stem by 五鼠遁 off the day's. */
  ganzhi: Ganzhi;
  /** The god the hour treads, as a day treads one under its month. */
  god: DayGod;
  marks: HourMark[];
}

/**
 * The twelve hours of a day, from 子, read off the day pillar alone.
 *
 * All of it is 《協紀辨方書》卷七. The god is the day's own rule one cycle
 * down — 「視其日、其時所履之神」, the 天罡 laid on the day's branch as it is
 * laid on the month's. 截路空亡 is the hour whose stem is 壬 or 癸, 「截路空亡，
 * 遇壬癸也」, which is two hours on eight stems and four on 戊 and 癸: 「戊癸日
 * 子丑戌亥時」. 五不遇時 is `unmetHour`, the hour board's.
 *
 * 福星貴人 is 「日干生時干」, the hour's stem that the day's begets with its own
 * polarity, 「皆本日日干之食神」. The five relations take the day's branch as
 * lord, 「以本日地支為主而以時參之」, so the 刑 is what the day punishes and not
 * what punishes it. On 辰午酉亥 the day punishes itself and one hour is 建 and
 * 刑 at once, as the 立成 of 卷九 prints it.
 *
 * What 卷七 enters and this leaves out needs the 月將 besides the day: 四大吉時,
 * 貴登天門時 and 九醜. → `docs/sources.md`
 *
 * Which hours 喜神 marks is `xishenHour`: its own one, or every hour of 丙 or 丁.
 *
 * The 子 hour is the one the day opens on, whichever way the day turns over.
 */
export function dayHoursOf(day: Ganzhi, xishenHour: ChartOptions['xishenHour']): DayHour[] {
  const nobles = GUIREN_SEATS[day.stem.index] as readonly [number, number];
  const xishen = XISHEN[day.stem.index % 5] as { palace: number; hour: number };
  const lord = day.branch.index;
  const { empty } = decade(day);
  return BRANCHES.map((branch) => {
    const ganzhi = hourGanzhi(day.stem.index, branch.index);
    const at = branch.index;
    const stands: Record<HourMarkId, boolean> = {
      guiren: nobles.includes(at),
      tianguan: (TIANGUAN_SEATS[day.stem.index] as readonly number[]).includes(at),
      // Two stems on, within the ten: the 食神 has the day's own polarity.
      fuxing: ganzhi.stem.index === (day.stem.index + 2) % 10,
      xishen: xishenHour === 'wushu'
        ? ganzhi.stem.id === 'bing' || ganzhi.stem.id === 'ding'
        : at === xishen.hour,
      rilu: at === RILU_SEATS[day.stem.index],
      rijian: at === lord,
      ripo: faces(lord, at),
      rihe: joins(lord, at),
      rihai: harms(lord, at),
      rixing: PUNISHES[lord] === at,
      wubuyu: unmetHour(day.stem, ganzhi),
      xunkong: empty.some((branch) => branch.index === at),
      jielu: roadCutOff(ganzhi),
    };
    const marks = HOUR_MARK_LIST.filter((mark) => stands[mark.id]);
    return { ganzhi, god: dayGodOf(day.branch, branch), marks };
  });
}


export type YearGodId =
  | 'taisui' | 'suipo' | 'dajiangjun' | 'taiyin' | 'huangfan' | 'baowei'
  | 'sangmen' | 'diaoke' | 'baihu' | 'bingfu' | 'sifu' | 'dasha'
  | 'jiesha' | 'zaisha' | 'suisha'
  | 'dahao' | 'xiaohao' | 'suizhide'
  | 'suide' | 'suidehe' | 'suilu'
  | 'zoushu' | 'boshi' | 'lishi' | 'canshi' | 'pobaiwugui'
  | 'jinshen'
  | 'tianguanfu' | 'jiutui' | 'xunshanluohou' | 'duhuo'
  | 'futiankongwang' | 'yinfutaisui';

/**
 * Where a 年神 stands — and it is not always a branch.
 *
 * Most of 卷三 seats its gods on the twelve branches, but 歲德 and its 合 are
 * given as **stems**: 「甲年在己，乙年在乙，丙年在辛……」. The two are reported
 * as what the source says they are and are not converted into one another. A
 * 二十四山 compass does seat eight of the ten stems, but it seats neither 戊
 * nor 己 — and 己 is in that very table — so any mapping to a direction would
 * be this file inventing the part the source left out.
 *
 * The third kind is a **trigram**: 破敗五鬼 is given by 厯例 as 「甲壬年在巽，
 * 乙癸年在艮，丙年在坤，丁年在震，戊年在離，己年在坎，庚年在兑，辛年在乾」,
 * and the four corner gods stand on 乾坤艮巽. A trigram is reported as the
 * palace it is, which is the one place this layer touches dunjia's own
 * vocabulary — and it touches it because the source's word *is* 艮, not
 * «northeast».
 *
 * **A 山 is not a stem.** 巡山羅睺 and 浮天空亡 of 卷八 stand on the 二十四山,
 * where eight of the ten stems *are* bearings, two to a cardinal palace beside
 * its trigram: the same juan prints the three together, 「庚兌辛三位」. So such a
 * seat carries the palace as well, which the seat of 歲德 cannot.
 */
export type YearGodSeat =
  | { kind: 'branch'; branch: Branch }
  | { kind: 'stem'; stem: Stem }
  | { kind: 'trigram'; trigram: Palace }
  /** One of the 二十四山 named for a stem, with the palace it lies in. */
  | YearGodMountain
  /** Several at once. Only 金神, which is not one bearing but a set of them. */
  | { kind: 'branches'; branches: readonly Branch[] }
  /** Two bearings held together: 浮天空亡 and 陰府太歲. */
  | { kind: 'pair'; seats: readonly (YearGodMountain | { kind: 'trigram'; trigram: Palace })[] };

export interface YearGodMountain {
  kind: 'mountain';
  stem: Stem;
  palace: Palace;
}

export interface YearGod {
  id: YearGodId;
  hanzi: string;
  pinyin: string;
  /** Where it stands. A bearing or a stem, never a date. */
  seat: YearGodSeat;
}

/**
 * The 年神 that stand on a direction, from the branch of the year.
 *
 * **The number is a boundary rather than a set.** These are the gods of
 * 《協紀辨方書》卷三, and seven of 卷八, whose position it states outright and
 * completely, in the entry itself, without leaning on a god defined elsewhere — each was read one
 * at a time and each of the source's own enumerations is asserted in the
 * tests. `YEAR_GOD_IDS` is the list; what 卷三 carries beyond it, and why it
 * stays out, is in `docs/sources.md`.
 *
 * **災煞 is the one here without an entry of its own**, and it is carried
 * anyway: 卷三 names it only inside the 考原 discussion of the 三煞, but that
 * discussion states the rule for all three at once and 李鼎祚's enumeration
 * pins it. Splitting a group the source states as a group would be worse than
 * the asymmetry, which is written down instead.
 *
 * **Seats are shared, on purpose, and the source states the principle twice.**
 * 太陰 and 弔客 both stand on 歲後二辰, and the 總論 raises exactly that
 * objection — 「然太隂之方又為弔客者何歟」 — before answering it: 「隂陽之義，
 * 美惡不嫌同位，各從其所用耳」. The 歲枝德 entry says it again in general terms,
 * 「美惡不嫌同位，吉凶不嫌同名」, of a branch that is 死符 and 小耗 and 歲枝德
 * at once; and 大耗 stands where 歲破 does. Good and ill are not embarrassed to
 * share a bearing, each being read for what it is read for. A table that
 * quietly deduplicated them would be reporting a tidiness nobody transmitted,
 * and which of the names applies is a question about somebody's undertaking —
 * which is the part this engine does not answer.
 *
 * **What is left behind is most of what the source says about them.** Nearly
 * every entry is 宜忌 — 「其地不可興造移徙嫁娶逺行」, 「所理之地不可興修」 —
 * and none of that travels. What remains is a name and a bearing, which is
 * what the engine says of a gate or a star and for the same reason.
 */
const YEAR_GODS: readonly {
  id: YearGodId;
  hanzi: string;
  pinyin: string;
  /** By the year's branch, unless `byStem`. */
  seat: (year: number) => number;
  /** Read from the year's stem rather than its branch. */
  byStem?: true;
  /** The seat is a trigram, given as a palace number. */
  byTrigram?: true;
  /** Read from the year's stem and seated on a branch. */
  stemToBranch?: true;
}[] = [
  // 太歲 stands on the year's own branch.
  { id: 'taisui', hanzi: '太歲', pinyin: 'tàisuì', seat: (y) => y },
  // 「歲破者，太歲所衝之辰也……子年在午，順行十二辰是也」.
  { id: 'suipo', hanzi: '歲破', pinyin: 'suìpò', seat: (y) => (y + 6) % 12 },
  // 「常居四正之位而從歲君之後：寅夘辰歲在東方則居正北，巳午未歲在南方則居正
  // 東，申酉戌歲在西方則居正南，亥子丑歲在北方則居正西也」.
  { id: 'dajiangjun', hanzi: '大將軍', pinyin: 'dàjiāngjūn', seat: (y) => [9, 9, 0, 0, 0, 3, 3, 3, 6, 6, 6, 9][y] as number },
  // 「常居太歲後二辰……子年則在戌，丑年則在亥，寅年則在子是也」.
  { id: 'taiyin', hanzi: '太陰', pinyin: 'tàiyīn', seat: (y) => (y + 10) % 12 },
  // 「常居三合墓辰……寅午戌歲在戌，申子辰歲在辰，亥夘未歲在未，巳酉丑歲在丑」.
  { id: 'huangfan', hanzi: '黃幡', pinyin: 'huángfān', seat: (y) => [4, 1, 10, 7, 4, 1, 10, 7, 4, 1, 10, 7][y] as number },
  // 「常居黄幡對衝」.
  { id: 'baowei', hanzi: '豹尾', pinyin: 'bàowěi', seat: (y) => ([4, 1, 10, 7, 4, 1, 10, 7, 4, 1, 10, 7][y] as number + 6) % 12 },
  // 「喪門者……常居歲前二辰」. The 總論 adds that this seat is also 朱雀's:
  // 「喪門之位又為朱雀，則以前朱雀後𤣥武，而以太歲前二位為朱雀耳」.
  { id: 'sangmen', hanzi: '喪門', pinyin: 'sāngmén', seat: (y) => (y + 2) % 12 },
  // 「弔客者……常居歲後二辰」 — the same seat as 太陰, which the source raises
  // as a question and answers rather than tidies away. See `yearGodsOf`.
  { id: 'diaoke', hanzi: '弔客', pinyin: 'diàokè', seat: (y) => (y + 10) % 12 },
  // 「白虎者歲中凶神也，常居歲後四辰」.
  { id: 'baihu', hanzi: '白虎', pinyin: 'báihǔ', seat: (y) => (y + 8) % 12 },
  // 「病符主災病，常居歲後一辰」.
  { id: 'bingfu', hanzi: '病符', pinyin: 'bìngfú', seat: (y) => (y + 11) % 12 },
  // 「死符者……常居歲前五辰」.
  { id: 'sifu', hanzi: '死符', pinyin: 'sǐfú', seat: (y) => (y + 5) % 12 },
  // 「大煞子年在子，丑年在酉，寅年在午，夘年在夘，辰年又在子，如是逆行四正」,
  // and the reason given with it: 「申子辰三合為水，水旺於子」 and so round —
  // the cardinal the year's own triad prospers in.
  { id: 'dasha', hanzi: '大煞', pinyin: 'dàshà', seat: (y) => [0, 9, 6, 3][y % 4] as number },
  // The 三煞, and they are one rule rather than three. 考原:「劫煞災煞歲煞是為
  // 三煞……三合五行絕胎養之位也」 — the 絕, the 胎 and the 養 of the phase the
  // year's own triad belongs to. 李鼎祚 enumerates the last of them and so
  // checks the other two: 「寅午戌煞在丑，巳酉丑煞在辰，申子辰煞在未，亥夘未
  // 煞在戌」, which is also why 歲煞「常居四季」 — 丑辰未戌 are the four 季.
  { id: 'jiesha', hanzi: '劫煞', pinyin: 'jiéshà', seat: (y) => [5, 2, 11, 8][y % 4] as number },
  { id: 'zaisha', hanzi: '災煞', pinyin: 'zāishà', seat: (y) => [6, 3, 0, 9][y % 4] as number },
  { id: 'suisha', hanzi: '歲煞', pinyin: 'suìshà', seat: (y) => [7, 4, 1, 10][y % 4] as number },
  // 「太歲所衝為大耗」 — the seat 歲破 already holds, and the 小耗 entry leans
  // on it: 「小耗常居大耗後一辰」.
  { id: 'dahao', hanzi: '大耗', pinyin: 'dàhào', seat: (y) => (y + 6) % 12 },
  // 「小耗常居大耗後一辰」, and again from the other side, 「舊歲破為小耗」 —
  // last year's 歲破, which is this year's 歲前五辰. The two statements meet.
  { id: 'xiaohao', hanzi: '小耗', pinyin: 'xiǎohào', seat: (y) => (y + 5) % 12 },
  // 「歲枝德者，謂甲既在子則巳上必己，己甲之合也，其所合之神所居之枝則亦必吉
  // 矣」 — the branch where 歲德's 五合 partner stands. The entry then says
  // where that lands: 「其辰又為死符，又為小耗」, which is 歲前五辰.
  { id: 'suizhide', hanzi: '歲枝德', pinyin: 'suìzhīdé', seat: (y) => (y + 5) % 12 },
  // The two that stand on a stem, and on the year's stem rather than its
  // branch. Each is enumerated whole, in a different quotation of the same
  // entry: 廣聖厯 「甲德在甲，乙德在庚，丙德在丙，丁德在壬，戊德在戊，己德在
  // 甲，庚德在庚，辛德在丙，壬德在壬，癸德在戊」, and 考原 「歲德合者，歲德五
  // 合之干是也：甲年在己，乙年在乙，丙年在辛……」. The second is the 五合 of
  // the first, which is a third statement of the same fact.
  { id: 'suide', hanzi: '歲德', pinyin: 'suìdé', byStem: true, seat: (g) => [0, 6, 2, 8, 4, 0, 6, 2, 8, 4][g] as number },
  { id: 'suidehe', hanzi: '歲德合', pinyin: 'suìdéhé', byStem: true, seat: (g) => [5, 1, 7, 3, 9, 5, 1, 7, 3, 9][g] as number },
  // 卷八, and the one entry of that juan seated as those of 卷三 are: 「甲年在寅，
  // 乙年在卯，丙戊年在巳，丁己年在午，庚年在申，辛年在酉，壬年在亥，癸年在子」,
  // 「歲祿者，歲干臨官方也」. The day's 祿 is the same table asked of a day.
  { id: 'suilu', hanzi: '歲祿', pinyin: 'suìlù', stemToBranch: true, seat: (g) => RILU_SEATS[g] as number },
  // 破敗五鬼, from 厯例 and enumerated whole: 「甲壬年在巽，乙癸年在艮，丙年在
  // 坤，丁年在震，戊年在離，己年在坎，庚年在兑，辛年在乾」. Ten stems, ten
  // answers, nothing derived. Palace numbers: 巽4 艮8 坤2 震3 離9 坎1 兌7 乾6.
  { id: 'pobaiwugui', hanzi: '破敗五鬼', pinyin: 'pòbàiwǔguǐ', byStem: true, byTrigram: true, seat: (g) => [4, 8, 2, 3, 9, 1, 7, 6, 4, 8][g] as number },
  // The four that stand on the corners, by the year's quarter. 奏書
  // 「常居近歲後維方……初起於乾」; 博士 「常與奏書對衝，如奏書在艮，博士在坤
  // 也」; 力士 「在太歲之前隅」; 蠶室 「與力士對衝」. See `yearGodsOf` for the
  // enumeration that checks the four against each other.
  { id: 'zoushu', hanzi: '奏書', pinyin: 'zòushū', byTrigram: true, seat: (y) => cornerOf(y, 0) },
  { id: 'boshi', hanzi: '博士', pinyin: 'bóshì', byTrigram: true, seat: (y) => cornerOf(y, 2) },
  { id: 'lishi', hanzi: '力士', pinyin: 'lìshì', byTrigram: true, seat: (y) => cornerOf(y, 1) },
  { id: 'canshi', hanzi: '蠶室', pinyin: 'cánshì', byTrigram: true, seat: (y) => cornerOf(y, 3) },
  // The one that holds several bearings at once. See `jinshenSeats`.
  { id: 'jinshen', hanzi: '金神', pinyin: 'jīnshén', byStem: true, seat: (g) => g },
];

/** One of the 二十四山 by its character: a trigram, or a stem in its palace. */
function mountain(hanzi: string): YearGodMountain | { kind: 'trigram'; trigram: Palace } {
  const trigram = PALACES.find((p) => p.hanzi === hanzi);
  if (trigram) return { kind: 'trigram', trigram };
  const stem = STEMS.find((s) => s.hanzi === hanzi) as Stem;
  // 甲乙 in 震, 丙丁 in 離, 庚辛 in 兌, 壬癸 in 坎. 戊 and 己 are no 山.
  const number = { mu: 3, huo: 9, jin: 7, shui: 1, tu: 5 }[stem.element];
  return { kind: 'mountain', stem, palace: palace(number) };
}

/**
 * The six of 卷八 that hold a bearing for a year, each as its entry prints it.
 *
 * 天官符 is the 臨官 of the phase the year's triad belongs to and 灸退 its 死,
 * 「三合死方也」. 巡山羅睺 is the 山 just ahead of 太歲, 「太歲前一位」; it takes the
 * Buddha's son's name and is not the node 羅睺 of a 七政四餘 board. 獨火 is the
 * trigram facing the year's own with its lowest line changed. 浮天空亡 is the
 * trigram the year's stem is 納 to with its middle line changed, and the stem
 * that one takes in turn. 陰府太歲 is the two trigrams the year's 化氣 overcomes.
 *
 * Each is a table here and a derivation in `juan-eight-gods.test.ts`.
 */
const JUAN_EIGHT_GODS: readonly {
  id: YearGodId;
  hanzi: string;
  pinyin: string;
  at: (year: Ganzhi) => YearGodSeat;
}[] = [
  // 「申子辰年屬水，水臨官在亥，故以亥為天官符」, and 申 for 巳酉丑, 巳 for 寅午戌, 寅
  // for 亥卯未 in the same words.
  {
    id: 'tianguanfu', hanzi: '天官符', pinyin: 'tiānguānfú',
    at: ({ branch }) => ({ kind: 'branch', branch: BRANCHES[[11, 8, 5, 2][branch.index % 4] as number] as Branch }),
  },
  // 「申子辰年在卯，巳酉丑年在子，寅午戌年在酉，亥卯未年在午」.
  {
    id: 'jiutui', hanzi: '灸退', pinyin: 'jiǔtuì',
    at: ({ branch }) => ({ kind: 'branch', branch: BRANCHES[[3, 0, 9, 6][branch.index % 4] as number] as Branch }),
  },
  // 「子年在癸，丑年在艮，寅年在甲，卯年在乙，辰年在巽，巳年在丙，午年在丁，未年在坤，
  // 申年在庚，酉年在辛，戌年在乾，亥年在壬」.
  {
    id: 'xunshanluohou', hanzi: '巡山羅睺', pinyin: 'xúnshānluóhóu',
    at: ({ branch }) => mountain('癸艮甲乙巽丙丁坤庚辛乾壬'[branch.index] as string),
  },
  // The wheel of leaf 四十一.
  {
    id: 'duhuo', hanzi: '獨火', pinyin: 'dúhuǒ',
    at: ({ branch }) => mountain('艮震震坎巽巽兌離離坤乾乾'[branch.index] as string),
  },
  // 「甲年離壬，乙年坎癸，丙年巽辛，丁年震庚，戊年坤乙，己年乾甲，庚年兌丁，辛年艮丙，
  // 壬年乾甲，癸年坤乙」.
  {
    id: 'futiankongwang', hanzi: '浮天空亡', pinyin: 'fútiānkōngwáng',
    at: ({ stem }) => pairOf(['離壬', '坎癸', '巽辛', '震庚', '坤乙', '乾甲', '兌丁', '艮丙', '乾甲', '坤乙'][stem.index] as string),
  },
  // 「甲己年艮巽，乙庚年兌乾，丙辛年坎坤，丁壬年乾離，戊癸年坤震」.
  {
    id: 'yinfutaisui', hanzi: '陰府太歲', pinyin: 'yīnfǔtàisuì',
    at: ({ stem }) => pairOf(['艮巽', '兌乾', '坎坤', '乾離', '坤震'][stem.index % 5] as string),
  },
];

function pairOf(two: string): YearGodSeat {
  return { kind: 'pair', seats: [...two].map(mountain) };
}

/**
 * 金神, which is not one bearing but several, and is found by running the
 * calendar rather than by looking anything up.
 *
 * 「以年幹五虎元厯之逢庚辛及納音金之位者是也。假如甲己之年起丙寅順行，得庚午
 * 辛未，又壬申癸酉納音為劍鋒金，故甲己年午未申酉為金神也」 — lay the twelve
 * month pillars of the year by 五虎遁, and take the branch of every month whose
 * **stem is 庚 or 辛**, and of every month whose **納音 is metal**. Both are
 * machinery this engine already has and has already checked; nothing here is a
 * table. The source's one worked year comes back 午未申酉, and a test says so.
 */
function jinshenSeats(yearStem: number): readonly Branch[] {
  const seats: Branch[] = [];
  for (let step = 0; step < 12; step += 1) {
    // The year's months open at 寅, which is where 五虎遁 starts.
    const monthBranch = (2 + step) % 12;
    const pillar = monthGanzhi(yearStem, monthBranch);
    const metalStem = pillar.stem.hanzi === '庚' || pillar.stem.hanzi === '辛';
    if (metalStem || nayin(pillar).element === 'jin') {
      seats.push(BRANCHES[monthBranch] as Branch);
    }
  }
  return seats;
}

/**
 * The four corners a year's quarter puts its gods on, as palace numbers.
 *
 * The quarters run 亥子丑 · 寅夘辰 · 巳午未 · 申酉戌, and the corner immediately
 * behind each is 乾 · 艮 · 巽 · 坤 — which is what 「常居近歲後維方」 and
 * 「初起於乾」 say between them. `step` walks a quarter turn at a time: 0 is
 * that corner, 1 the one ahead (力士 「在太歲之前隅」), 2 the one opposite
 * (博士 「常與奏書對衝」), 3 the remaining one (蠶室 「與力士對衝」).
 */
function cornerOf(yearBranch: number, step: number): number {
  const CORNERS = [6, 8, 4, 2]; // 乾 · 艮 · 巽 · 坤
  const quarter = Math.floor(((yearBranch + 1) % 12) / 3);
  return CORNERS[(quarter + step) % 4] as number;
}

export const YEAR_GOD_IDS: readonly YearGodId[] =
  [...YEAR_GODS, ...JUAN_EIGHT_GODS].map((g) => g.id);

/** Where each of them stands, for a year. */
export function yearGodsOf(year: Ganzhi): readonly YearGod[] {
  const listed: YearGod[] = YEAR_GODS.map(({ id, hanzi, pinyin, seat, byStem, byTrigram, stemToBranch }) => ({
    id,
    hanzi,
    pinyin,
    seat: id === 'jinshen'
      ? ({ kind: 'branches', branches: jinshenSeats(year.stem.index) } as const)
      : byTrigram
      ? ({
          kind: 'trigram',
          trigram: PALACES.find(
            (p) => p.number === seat(byStem ? year.stem.index : year.branch.index),
          ) as Palace,
        } as const)
      : byStem
        ? ({ kind: 'stem', stem: STEMS[seat(year.stem.index)] as Stem } as const)
        : ({
            kind: 'branch',
            branch: BRANCHES[seat(stemToBranch ? year.stem.index : year.branch.index)] as Branch,
          } as const),
  }));
  return [
    ...listed,
    ...JUAN_EIGHT_GODS.map(({ id, hanzi, pinyin, at }) => ({ id, hanzi, pinyin, seat: at(year) })),
  ];
}

export type NineStarId =
  | 'yibai' | 'erhei' | 'sanbi' | 'silv' | 'wuhuang'
  | 'liubai' | 'qichi' | 'babai' | 'jiuzi';

/** One of the 三元九星, which are numbers wearing colours: 一白 to 九紫. */
export interface NineStar {
  id: NineStarId;
  hanzi: string;
  pinyin: string;
  /** 1 to 9, the palace of the 洛書 it is at home in. */
  number: number;
}

/**
 * The nine by number.
 *
 * Not the nine stars of a dunjia plate, 天蓬 to 天英, which share the count and
 * the palaces and are laid by the 局. These are named for a number and a
 * colour, and are laid by the year and the month alone.
 */
export const NINE_STARS: readonly NineStar[] = (
  [
    ['yibai', '一白', 'yībái'], ['erhei', '二黑', 'èrhēi'], ['sanbi', '三碧', 'sānbì'],
    ['silv', '四綠', 'sìlǜ'], ['wuhuang', '五黃', 'wǔhuáng'], ['liubai', '六白', 'liùbái'],
    ['qichi', '七赤', 'qīchì'], ['babai', '八白', 'bābái'], ['jiuzi', '九紫', 'jiǔzǐ'],
  ] as const
).map(([id, hanzi, pinyin], index) => ({ id, hanzi, pinyin, number: index + 1 }));

export interface NineStarSeat {
  palace: Palace;
  star: NineStar;
}

/** The nine laid for a year and for a month, each in the order of the 洛書. */
export interface NineStarPlates {
  year: readonly NineStarSeat[];
  month: readonly NineStarSeat[];
}

/** 1 to 9, for a count that has run past either end. */
const wrapNine = (count: number): number => ((((count - 1) % 9) + 9) % 9) + 1;

/**
 * The star that enters the centre in a year: 三元年九星入中宮.
 *
 * 《協紀辨方書》卷八: 「康熙二十三年甲子為上元」, and 「上元甲子中宮起一白，中元甲子
 * 起四綠，下元甲子起七赤，三元一百八十年而一週」, one star back a year. Sixty years
 * back from 一 is 四 and sixty more is 七, so the three 元 are one count and
 * nothing here asks which of them a year stands in.
 *
 * It takes the number of the year and not its pillar, because a pillar comes
 * round in sixty and this in a hundred and eighty.
 */
export function yearStarOf(sexagenaryYear: number): NineStar {
  return NINE_STARS[wrapNine(1 - (sexagenaryYear - 1684)) - 1] as NineStar;
}

/**
 * The star that enters the centre in a month: 三元月九星入中宮.
 *
 * The first month opens on 八白 in a 子午卯酉 year, 五黃 in a 辰戌丑未 one and
 * 二黑 in a 寅申巳亥 one, 「逐月逆轉」.
 *
 * The book's 按 disputes what the three groups of years are called and not
 * where the stars stand: a true 元 of months is five years, and counted that
 * way the table comes back the same. So it keeps the table, and no 元 is
 * named here.
 */
export function monthStarOf(yearBranch: Branch, monthBranch: Branch): NineStar {
  const first = 8 - 3 * (yearBranch.index % 3);
  const step = (monthBranch.index - 2 + 12) % 12;
  return NINE_STARS[wrapNine(first - step) - 1] as NineStar;
}

/**
 * The nine laid out from the one at the centre: 「以其年所值星入中宮，順布九宮」.
 *
 * Forward through the palaces from 中 to 乾, 兌 and on, which in numbers is one
 * addition: every palace is as far from its own star as the centre is from 五.
 */
export function nineStarsFrom(centre: NineStar): readonly NineStarSeat[] {
  return NINE_STARS.map(({ number }) => ({
    palace: palace(number),
    star: NINE_STARS[wrapNine(centre.number + number - 5) - 1] as NineStar,
  }));
}

export type MonthGodId = 'tiande' | 'tiandehe' | 'yuede' | 'yuedehe';

/**
 * Where a 月德 sits, which is narrower than where a 年神 does.
 *
 * A virtue of the month stands on a stem or on a corner trigram and on nothing
 * else — 「四仲之月天徳居四維」, and `monthGodsOf` produces those two seats
 * alone. A 年神 may also stand on a branch, or on a set of them for 金神.
 *
 * Declared apart rather than borrowing `YearGodSeat` whole, because a union
 * wider than what the function can return hands two impossible arms to every
 * surface that reads one. A surface then either answers them — markup for a
 * case the source excludes — or assumes them away, which is what the interface
 * did: it tested for `stem` and read `trigram` off the else, so a seat on a
 * branch would have been a bearing printed as a trigram it does not have.
 * Unreachable today, and unreachable by the type from here.
 */
export type MonthGodSeat = Extract<YearGodSeat, { kind: 'stem' } | { kind: 'trigram' }>;

export interface MonthGod {
  id: MonthGodId;
  hanzi: string;
  pinyin: string;
  /**
   * Where it sits for this month, or `undefined` where it has none.
   *
   * Only 天德合 is ever absent: 「四仲之月天徳居四維，故無合也」 — in the four
   * 仲 months the 天德 stands on a corner trigram, and a trigram has no 五合.
   */
  seat?: MonthGodSeat;
  /**
   * Whether **this day** carries it, which is the seat and the day agreeing.
   *
   * A god seated on a stem is carried by the day of that stem: 「所值之日」.
   * One seated on a trigram is a bearing only — 「所理之方」 — and no day can
   * carry it, which is why the four 仲 months have a 天德 and no 天德日.
   */
  onDay: boolean;
}

/**
 * The four virtues, by the branch of the month.
 *
 * Each is enumerated whole, and each pair checks the other: 月德合 and 天德合
 * are the 五合 of their own 德, which the source says outright — 「月徳合者，
 * 即各以月徳所合之干為之」 — so the four tables are really two, stated twice.
 *
 * 歴例 for 月德: 「正五九月在丙，二六十月在甲，三七十一月在壬，四八十二月在
 * 庚」, and 曹震圭 gives the reason, 「寅午戌三合為火，以丙為徳」 — the yang
 * stem of the phase the month's own triad belongs to.
 *
 * 堪輿經 for 天德: 「正月丁，二月坤，三月壬，四月辛，五月乾，六月甲，七月癸，
 * 八月艮，九月丙，十月乙，十一月巽，十二月庚」 — eight stems and, in the four
 * 仲 months, the four corner trigrams.
 */
const MONTH_GODS: readonly { id: MonthGodId; hanzi: string; pinyin: string }[] = [
  { id: 'tiande', hanzi: '天德', pinyin: 'tiāndé' },
  { id: 'tiandehe', hanzi: '天德合', pinyin: 'tiāndéhé' },
  { id: 'yuede', hanzi: '月德', pinyin: 'yuèdé' },
  { id: 'yuedehe', hanzi: '月德合', pinyin: 'yuèdéhé' },
];

/** 天德 by month branch, 子 first. A stem index, or a palace number negated. */
const TIANDE: readonly number[] = [-4, 6, 3, -2, 8, 7, -6, 0, 9, -8, 2, 1];

/** 月德 by month branch, 子 first: the yang stem of the triad's phase. */
const YUEDE: readonly number[] = [8, 6, 2, 0, 8, 6, 2, 0, 8, 6, 2, 0];

/** The 五合 partner of a stem: 甲己, 乙庚, 丙辛, 丁壬, 戊癸. */
const heOf = (stem: number): number => (stem + 5) % 10;

/** The four virtues for a month, and whether this day carries each. */
export function monthGodsOf(monthBranch: Branch, day: Ganzhi): readonly MonthGod[] {
  const tiande = TIANDE[monthBranch.index] as number;
  const yuede = YUEDE[monthBranch.index] as number;

  const stemSeat = (index: number): MonthGodSeat => ({
    kind: 'stem',
    stem: STEMS[index] as Stem,
  });
  const seats: Record<MonthGodId, MonthGodSeat | undefined> = {
    tiande:
      tiande >= 0
        ? stemSeat(tiande)
        : { kind: 'trigram', trigram: PALACES.find((p) => p.number === -tiande) as Palace },
    tiandehe: tiande >= 0 ? stemSeat(heOf(tiande)) : undefined,
    yuede: stemSeat(yuede),
    yuedehe: stemSeat(heOf(yuede)),
  };

  return MONTH_GODS.map(({ id, hanzi, pinyin }) => {
    const seat = seats[id];
    return {
      id,
      hanzi,
      pinyin,
      ...(seat ? { seat } : {}),
      onDay: seat?.kind === 'stem' && seat.stem.index === day.stem.index,
    };
  });
}


export type ShenshaId =
  | 'tianshe' | 'sixiang' | 'jieshen' | 'jiukong' | 'wuxu' | 'wuhe' | 'wuli'
  | 'sanhe' | 'linri'
  | 'liuhe' | 'dashi' | 'youhuo' | 'tiancang' | 'guiji' | 'yinde'
  | 'yaoan' | 'jintang' | 'puhu' | 'shengxin' | 'xushi'
  | 'yangde' | 'tianma' | 'bingjin' | 'tufu' | 'yuesha' | 'dinang'
  | 'yuehai' | 'tianli' | 'sili' | 'sijue';

export interface Shensha {
  id: ShenshaId;
  hanzi: string;
  pinyin: string;
  /**
   * 吉 or 凶, as the source's own opening words give it.
   *
   * Each entry in 卷五 names what kind of thing it is in its first clause —
   * 解神「月中善神也」, 九空「月内殺神也」, 五合「月内良日也」 — which is the
   * case `Pattern`'s valence was written for: named and weighed in one line,
   * an attribute of the god and not of anybody's day. What follows in the same
   * sentence is 宜忌 — 「其日忌修造倉庫出入貨財」 — and does not travel.
   */
  valence: Valence;
  /** Whether this day is one. These are day qualities and hold no bearing. */
  onDay: boolean;
}

/**
 * The 神煞 a day either carries or does not.
 *
 * Each is stated in 《協紀辨方書》, by enumeration, by rule or both, and keyed to
 * the month's branch, to the season, or to nothing at all. The first of them,
 * with the words they rest on — the rest carry theirs at the entry:
 *
 * - **天赦** 「春戊寅，夏甲午，秋戊申，冬甲子是也」 — a whole day pillar, and
 *   the rarest thing this layer reports.
 * - **四相** 「春丙丁，夏戊己，秋壬癸，冬甲乙」, the phase the season's own
 *   phase produces. It has no 庚辛 and the source says why:
 *   「惟庚辛者金也，能殺萬物，故不用」.
 * - **解神** 「正二月申，三四月戌，五六月子，七八月寅，九十月辰，十一月
 *   十二月午也」 — one branch to each pair of months.
 * - **九空** 「正月在辰，逆行四季」, and 曹震圭 gives it as a triad instead —
 *   「寅午戌月火庫在戌，辰能衝散也」 — the branch that clashes with the 墓 of
 *   the month's own triad. The two readings agree on all twelve.
 * - **五虛** 「春巳酉丑，夏申子辰，秋亥卯未，冬寅午戌」, the triad the season's
 *   phase is 絕 in: 「春木旺，巳酉丑金絶也」.
 * - **五合 · 五離** 「五合者寅夘日也」, and 五離 its opposite pair, 申酉, which
 *   the 按 settles: 「反此則為申酉」. Neither looks at the month at all.
 * - **三合** 「各與其月建㑹成三合局也」 — the other two of the month's triad.
 *   卷六 enumerates it too, and **one cell of the enumeration contradicts the
 *   rule**: the twelfth month reads 丑巳, the eighth month's entry repeated,
 *   where the rule gives 巳酉. The slip is the printed list's: the ring drawn
 *   on the leaf before it and the table of 卷九 both print 巳酉.
 * - **臨日** 「陽建之月在三合前辰，隂建之月在三合後辰」, which the 按 names as
 *   the 定 day and the 成 day. That reproduces all twelve of the enumeration.
 */
const SHENSHA: readonly {
  id: ShenshaId;
  hanzi: string;
  pinyin: string;
  valence: ValenceId;
  /** Whether this day carries it, given the month branch and the day. */
  holds: (monthBranch: Branch, day: Ganzhi) => boolean;
}[] = [
  {
    id: 'tianshe', hanzi: '天赦', pinyin: 'tiānshè', valence: 'ji',
    holds: (m, d) =>
      `${d.stem.hanzi}${d.branch.hanzi}` ===
      (['戊寅', '甲午', '戊申', '甲子'][seasonOf(m)] as string),
  },
  {
    id: 'sixiang', hanzi: '四相', pinyin: 'sìxiàng', valence: 'ji',
    holds: (m, d) => (['丙丁', '戊己', '壬癸', '甲乙'][seasonOf(m)] as string).includes(d.stem.hanzi),
  },
  {
    id: 'jieshen', hanzi: '解神', pinyin: 'jiěshén', valence: 'ji',
    // 寅卯→申, 辰巳→戌, 午未→子, 申酉→寅, 戌亥→辰, 子丑→午.
    holds: (m, d) => d.branch.index === (8 + 2 * Math.floor(((m.index + 10) % 12) / 2)) % 12,
  },
  {
    id: 'jiukong', hanzi: '九空', pinyin: 'jiǔkōng', valence: 'xiong',
    // The branch clashing with the 墓 of the month's triad: 寅午戌→辰,
    // 亥卯未→丑, 申子辰→戌, 巳酉丑→未.
    holds: (m, d) => d.branch.index === ([10, 7, 4, 1][m.index % 4] as number),
  },
  {
    id: 'wuxu', hanzi: '五虛', pinyin: 'wǔxū', valence: 'xiong',
    // The triad the season's phase is 絕 in: 春巳酉丑, 夏申子辰, 秋亥卯未,
    // 冬寅午戌 — each a triad, so a third of all days.
    holds: (m, d) => d.branch.index % 4 === ([1, 0, 3, 2][seasonOf(m)] as number),
  },
  { id: 'wuhe', hanzi: '五合', pinyin: 'wǔhé', valence: 'ji', holds: (_m, d) => d.branch.index === 2 || d.branch.index === 3 },
  { id: 'wuli', hanzi: '五離', pinyin: 'wǔlí', valence: 'xiong', holds: (_m, d) => d.branch.index === 8 || d.branch.index === 9 },
  {
    id: 'sanhe', hanzi: '三合', pinyin: 'sānhé', valence: 'ji',
    // 考原:「三合者，各與其月建㑹成三合局也」 — the other two of the month's
    // own triad, so two days in twelve. See `SHENSHA` for the one cell of the
    // enumeration that contradicts this and why the rule is what ships.
    holds: (m, d) =>
      d.branch.index === (m.index + 4) % 12 || d.branch.index === (m.index + 8) % 12,
  },
  // Derived, each from a rule the source states and a second statement that
  // agrees with it. By the month's branch, 子 first.
  { id: 'liuhe', hanzi: '六合', pinyin: 'liùhé', valence: 'ji', holds: byMonth([1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]) },
  { id: 'tiancang', hanzi: '天倉', pinyin: 'tiāncāng', valence: 'ji', holds: byMonth([4, 3, 2, 1, 0, 11, 10, 9, 8, 7, 6, 5]) },
  // By the month's triad: 大時 the 沐浴 of its phase, 遊禍 the 臨官.
  { id: 'dashi', hanzi: '大時', pinyin: 'dàshí', valence: 'xiong', holds: (m, d) => d.branch.index === ([9, 6, 3, 0][m.index % 4] as number) },
  { id: 'youhuo', hanzi: '遊禍', pinyin: 'yóuhuò', valence: 'xiong', holds: (m, d) => d.branch.index === ([11, 8, 5, 2][m.index % 4] as number) },
  // 「孟月丑，仲月寅，季月子」.
  { id: 'guiji', hanzi: '歸忌', pinyin: 'guījì', valence: 'xiong', holds: (m, d) => d.branch.index === ([2, 0, 1][m.index % 3] as number) },
  // 「正月起酉，逆行六隂辰」 — the six yin branches walked backward.
  { id: 'yinde', hanzi: '隂德', pinyin: 'yīndé', valence: 'ji', holds: byMonth([1, 11, 9, 7, 5, 3, 1, 11, 9, 7, 5, 3]) },
  // The five of 卷六's 「自要安至續世凡九神」 that it enumerates outright, each
  // walking the six yang branches in a yang month and the six yin in a yin one:
  // 「陽建之月歴寅夘辰巳午未，隂建之月歴申酉戌亥子丑」.
  { id: 'yaoan', hanzi: '要安', pinyin: 'yàoān', valence: 'ji', holds: byMonth([7, 1, 2, 8, 3, 9, 4, 10, 5, 11, 6, 0]) },
  { id: 'jintang', hanzi: '金堂', pinyin: 'jīntáng', valence: 'ji', holds: byMonth([9, 3, 4, 10, 5, 11, 6, 0, 7, 1, 8, 2]) },
  { id: 'puhu', hanzi: '普護', pinyin: 'pǔhù', valence: 'ji', holds: byMonth([1, 7, 8, 2, 9, 3, 10, 4, 11, 5, 0, 6]) },
  { id: 'shengxin', hanzi: '聖心', pinyin: 'shèngxīn', valence: 'ji', holds: byMonth([4, 10, 11, 5, 0, 6, 1, 7, 2, 8, 3, 9]) },
  { id: 'xushi', hanzi: '續世', pinyin: 'xùshì', valence: 'ji', holds: byMonth([6, 0, 1, 7, 2, 8, 3, 9, 4, 10, 5, 11]) },
  // Three walked round the six yang branches from a stated head: 陽德
  // 「正月起戌，順行六陽辰」, 天馬 「正月起午，順行六陽辰」, 兵禁 「正月起寅，
  // 逆行六陽辰」. None of the three can fall on a yin branch.
  { id: 'yangde', hanzi: '陽德', pinyin: 'yángdé', valence: 'ji', holds: byMonth([6, 8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4]) },
  { id: 'tianma', hanzi: '天馬', pinyin: 'tiānmǎ', valence: 'ji', holds: byMonth([2, 4, 6, 8, 10, 0, 2, 4, 6, 8, 10, 0]) },
  // **兵禁 is the one table of this layer no reference carries.** The book
  // states it in 卷六, tabulates it in 卷九 and gives it its 忌 in 卷十, and its
  // own 月表 leaves it out, as `lunar-javascript` does after them.
  { id: 'bingjin', hanzi: '兵禁', pinyin: 'bīngjìn', valence: 'xiong', holds: byMonth([6, 4, 2, 0, 10, 8, 6, 4, 2, 0, 10, 8]) },
  // 土符, enumerated month by month, and 曹震圭 gives the same thing by season:
  // 「春三月歴巳酉丑……夏三月歴寅午戌」 — a season's three months take a triad.
  { id: 'tufu', hanzi: '土符', pinyin: 'tǔfú', valence: 'xiong', holds: byMonth([8, 0, 1, 5, 9, 2, 6, 10, 3, 7, 11, 4]) },
  // 月煞, also called 月虛: 「正月起丑，逆行四季」, and the 按 says it is the
  // year's own 歲煞 read on the month — 「在嵗為嵗煞，在月為月煞，無二義也」 —
  // which is why this is the same [7, 4, 1, 10] the year god uses.
  { id: 'yuesha', hanzi: '月煞', pinyin: 'yuèshà', valence: 'xiong', holds: (m, d) => d.branch.index === ([7, 4, 1, 10][m.index % 4] as number) },
  // 地囊, two whole day pillars to a month, as 卷六's 按 states them. The list
  // printed above it is the 歷例's, which the 按 calls corrupt in twenty-three
  // characters of forty-eight and derives again from the 納甲 of the season's
  // trigrams: 「今推其義而改正之」. `docs/sources.md` § "神煞 — what a day
  // carries or does not".
  {
    id: 'dinang', hanzi: '地囊', pinyin: 'dìnáng', valence: 'xiong',
    // Two whole pillars to a month, so they are matched as pillars: a
    // substring test over a run of them finds pairs straddling the join —
    // '辛未辛酉' contains '未辛', which is not a day the source names.
    holds: (m, d) =>
      (
        [
          ['辛卯', '辛酉'], ['癸酉', '乙卯'], ['庚子', '庚午'], ['乙未', '癸丑'],
          ['甲子', '壬午'], ['己卯', '己酉'], ['壬戌', '甲辰'], ['丙辰', '丙戌'],
          ['丁巳', '丁亥'], ['丙寅', '丙申'], ['辛丑', '辛未'], ['戊寅', '戊申'],
        ][m.index] as readonly string[]
      ).includes(`${d.stem.hanzi}${d.branch.hanzi}`),
  },
  // 「正月起巳，逆行十二辰」, which 曹震圭 gives as the 六害 of the month's own
  // branch: 「寅巳相害者……」. 子未, 丑午, 寅巳, 卯辰, 申亥, 酉戌.
  { id: 'yuehai', hanzi: '月害', pinyin: 'yuèhài', valence: 'xiong', holds: (m, d) => d.branch.index === (19 - m.index) % 12 },
  // 「正月起酉，逆行四仲」, and 「三合五行死氣之位」 — the 死 of the month's
  // triad, which is the pair to 大時's 沐浴 and 遊禍's 臨官.
  { id: 'tianli', hanzi: '天吏', pinyin: 'tiānlì', valence: 'xiong', holds: (m, d) => d.branch.index === ([3, 0, 9, 6][m.index % 4] as number) },
  {
    id: 'linri', hanzi: '臨日', pinyin: 'línrì', valence: 'ji',
    // 「陽建之月在三合前辰，隂建之月在三合後辰」, which the 按 names: 三合前辰
    // 為定日, 三合後辰為成日. So a yang month takes its 定 day and a yin month
    // its 成 — and that reproduces all twelve of 歴例's own list. The 按 weighs
    // it 吉, 「其義尤吉」, and calls the 《樞要歷》's 忌 a mistake.
    holds: (m, d) => d.branch.index === (m.index + (m.index % 2 === 0 ? 4 : 8)) % 12,
  },
];

/** One branch to each month, given as a table indexed by the month's own. */
function byMonth(table: readonly number[]): (m: Branch, d: Ganzhi) => boolean {
  return (m, d) => d.branch.index === (table[m.index] as number);
}

/** Which quarter a month branch falls in: 0 春, 1 夏, 2 秋, 3 冬. */
function seasonOf(monthBranch: Branch): number {
  return Math.floor(((monthBranch.index + 10) % 12) / 3);
}

/**
 * The two that are calendrical rather than tabular, and the only ones here.
 *
 * 四絕 is 「四立前一辰也」 — the day before each of the four 立 — and 四離 is
 * the day before each of 冬至, 夏至, 春分 and 秋分: 「冬至前一日水離，夏至前一
 * 日火離，春分前一日陽體分而木亦離也，秋分前一日隂體分而金亦離也」. Neither
 * is a table at all: they are read off the sky the layer's own day grain
 * already reads, and each falls on exactly four days a year.
 *
 * `eve` is the term that opens tomorrow, if one does. The next term is always
 * 15° on from the one in force, so this costs one crossing rather than eight.
 *
 * **No 神煞 reference carries either of them**, as none carries 兵禁 — but the
 * three are not in the same position, and the register says which is which.
 * 兵禁 rests on a table nothing checks. These two rest on one clause of the
 * source and on the solar terms underneath it, which are the best-verified
 * quantity in this project: tier 1, checked against published astronomy. The
 * rule has no room to be wrong in that a table has.
 */
function termOpeningTomorrow(
  julianDayUT: number,
  dayNumber: number,
  context: EphemerisContext,
): SolarTermDefinition | undefined {
  const current = solarTermAt(julianDayUT, context);
  const nextLongitude = (current.term.longitude + 15) % 360;
  const definition = SOLAR_TERMS.find(
    (term) => term.longitude === nextLongitude,
  ) as SolarTermDefinition;
  const crossing = sunCrossing(definition.longitude, current.julianDayUT + 1, context);
  return calendarDayNumber(crossing) === dayNumber + 1 ? definition : undefined;
}

/** The longitudes of the four 立, and of the two 分 and two 至. */
const SIJUE_TERMS: readonly number[] = [315, 45, 135, 225];
const SILI_TERMS: readonly number[] = [0, 90, 180, 270];

/** The 神煞 this day carries and does not. */
export function shenshaOf(
  monthBranch: Branch,
  day: Ganzhi,
  eve?: SolarTermDefinition,
): readonly Shensha[] {
  const tabular = SHENSHA.map(({ id, hanzi, pinyin, valence, holds }) => ({
    id,
    hanzi,
    pinyin,
    valence: VALENCE[valence] as Valence,
    onDay: holds(monthBranch, day),
  }));

  return [
    ...tabular,
    {
      id: 'sijue' as ShenshaId,
      hanzi: '四絕',
      pinyin: 'sìjué',
      valence: VALENCE.xiong as Valence,
      onDay: eve !== undefined && SIJUE_TERMS.includes(eve.longitude),
    },
    {
      id: 'sili' as ShenshaId,
      hanzi: '四離',
      pinyin: 'sìlí',
      valence: VALENCE.xiong as Valence,
      onDay: eve !== undefined && SILI_TERMS.includes(eve.longitude),
    },
  ];
}

export type MonthBearingId =
  | 'xiaoyuejian' | 'dayuejian'
  | 'feitianlu' | 'feitianma' | 'feitianguanfu' | 'feidiguanfu' | 'feidasha';

/** A bearing held for a month: the palace it stands in, which may be the centre. */
export interface MonthBearing {
  id: MonthBearingId;
  hanzi: string;
  pinyin: string;
  palace: Palace;
}

/**
 * The bearings a month holds in 《協紀辨方書》卷八.
 *
 * **小月建** goes forward a palace a month, from the centre in a 陽 year and from
 * 離 in a 陰 one: 「子寅辰午申戌為陽年，正月起中宮；丑卯巳未酉亥為陰年，正月起離
 * 九，俱順飛九宮」.
 *
 * **大月建** goes back a palace a month, 「子午卯酉年正月起艮八，辰戌丑未年正月起中
 * 五，寅申巳亥年正月起坤二」, and that is the count of `monthStarOf`: it stands in
 * the palace the month's central star is at home in, 「其月到某宮，則其宮之星即入中宮而用事」. It is
 * asked of that function rather than counted again, because the book makes them
 * one thing. The rule by the year's stem that the 選擇宗鏡 gives is printed there
 * and corrected; `docs/sources.md` records it.
 *
 * **The five that fly** are one procedure: 「以月建入中宮，順飛九宮」, the month at the
 * centre and a step forward to each palace, until the thing sought is met.
 * 飛天祿 and 飛天馬 seek a whole pillar, the one the year's 五虎遁 gives the branch
 * of its 祿 or its 馬, so the count runs on the sixty: 「丙寅為真祿馬……二月丁卯入中宮，
 * 順數丙寅在坎一」. The other three seek a branch, and run on the twelve.
 *
 * What any of them forbids or favours is 宜忌 and stays in the book.
 */
export function monthBearingsOf(year: Ganzhi, monthBranch: Branch): readonly MonthBearing[] {
  const born = year.branch.index;
  const month = monthGanzhi(year.stem.index, monthBranch.index);
  const small = wrapNine((born % 2 === 0 ? 5 : 9) + ((monthBranch.index - 2 + 12) % 12));
  const toPillar = (branch: number): Palace =>
    palace(wrapNine(5 + ((monthGanzhi(year.stem.index, branch).index - month.index + 60) % 60)));
  const toBranch = (branch: number): Palace =>
    palace(wrapNine(5 + ((branch - monthBranch.index + 12) % 12)));
  const triad = (four: readonly number[]): number => four[born % 4] as number;
  return [
    { id: 'xiaoyuejian', hanzi: '小月建', pinyin: 'xiǎoyuèjiàn', palace: palace(small) },
    {
      id: 'dayuejian',
      hanzi: '大月建',
      pinyin: 'dàyuèjiàn',
      palace: palace(monthStarOf(year.branch, monthBranch).number),
    },
    {
      id: 'feitianlu',
      hanzi: '飛天祿',
      pinyin: 'fēitiānlù',
      palace: toPillar(RILU_SEATS[year.stem.index] as number),
    },
    // 歲馬 by the triad: 寅 for 申子辰, 亥 for 巳酉丑, 申 for 寅午戌, 巳 for 亥卯未.
    { id: 'feitianma', hanzi: '飛天馬', pinyin: 'fēitiānmǎ', palace: toPillar(triad([2, 11, 8, 5])) },
    // The year's own 天官符, flown: 「即本年天官符逐月飛弔之位」.
    {
      id: 'feitianguanfu',
      hanzi: '飛天官符',
      pinyin: 'fēitiānguānfú',
      palace: toBranch(triad([11, 8, 5, 2])),
    },
    // 「太歲前五位為地官符」, the year's own branch counted: 子年在辰.
    { id: 'feidiguanfu', hanzi: '飛地官符', pinyin: 'fēidìguānfú', palace: toBranch((born + 4) % 12) },
    // The year's own 大煞, flown.
    { id: 'feidasha', hanzi: '飛大煞', pinyin: 'fēidàshà', palace: toBranch(triad([0, 9, 6, 3])) },
  ];
}

export interface Almanac {
  /** The officer holding the day. */
  officer: Officer;
  /** The day the page describes, reckoned on the calendar's own meridian. */
  day: Ganzhi;
  /** The branch of the solar month the count opened from. */
  monthBranch: Branch;
  /** The 節 that opened that month. */
  jie: SolarTermDefinition;
  /** 二十八宿值日 — the lodge holding the day, a count and never a date. */
  lodge: Lodge;
  /** 十二神 — the god the day stands under, by 天罡加建. */
  god: DayGod;
  /**
   * The year the page belongs to, turned at 立春 on the date.
   *
   * The chart's `yearBoundary` never reaches here, as `dayBoundary` does not:
   * an almanac turns its year at 立春 and gives the whole of that day to the
   * new year, exactly as it gives the whole of a 節's day to the new month.
   */
  year: Ganzhi;
  /** The 年神 that stand on a bearing, from the pillar of that year. */
  yearGods: readonly YearGod[];
  /** 三元九星, the 紫白: the nine laid by that year, and by the month of the page. */
  nineStars: NineStarPlates;
  /** 小月建, 大月建 and the five that fly, each in its palace for the month of the page. */
  monthBearings: readonly MonthBearing[];
  /** The four virtues of the month, and whether this day carries each. */
  monthGods: readonly MonthGod[];
  /** The 神煞 this day carries, and the ones it does not. */
  shensha: readonly Shensha[];
  /**
   * True on the second of the two days a 交節 gives the same officer.
   *
   * 《協紀辨方書》卷四: 「每月交節則疊兩值日」. It is not a second rule and
   * nothing here special-cases it — the month branch advances on the same day
   * the day branch does, so the difference between them, which is the officer,
   * stands still. The flag is reported because a reader who sees 執 twice
   * should be able to tell a doubling from a mistake.
   */
  doubled: boolean;
}

/**
 * The officer a day carries, from the month's branch and the day's.
 *
 * The whole rule, and it is subtraction: 建 stands where the two branches
 * meet and the count runs forward from there.
 */
export function officerOf(monthBranch: Branch, dayBranch: Branch): Officer {
  const step = (dayBranch.index - monthBranch.index + 12) % 12;
  return OFFICERS[step] as Officer;
}

/**
 * The almanac's page for an instant.
 *
 * It takes an instant and **one** option, and which one is the whole of what
 * makes this a page rather than a chart. `dayBoundary` and `trueSolarTime`
 * move the hour and the day a chart is read at, and they never reach here: an
 * almanac belongs to a date, and the same date is the same page for everybody
 * who opens it. `shensha` is not of that kind — it says which register was
 * copied out, which is a fact about the page rather than about the reader, and
 * it is the parallel of dunjia's `method`.
 */
export function almanacAt(
  julianDayUT: number,
  options: Pick<ChartOptions, 'shensha'>,
  context: EphemerisContext,
): Almanac {
  requireImplemented(CHART_PARAMETERS, options, 'shensha');

  const dayNumber = calendarDayNumber(julianDayUT);
  const jie = monthOpeningOn(julianDayUT, dayNumber, context);
  const day = dayGanzhi(dayNumber);
  const monthBranch = BRANCHES[jie.term.monthBranch as number] as Branch;
  const sexagenaryYear = sexagenaryYearOn(julianDayUT, dayNumber, context);
  const year = yearGanzhi(sexagenaryYear);

  return {
    officer: officerOf(monthBranch, day.branch),
    lodge: lodgeOn(dayNumber),
    god: dayGodOf(monthBranch, day.branch),
    day,
    monthBranch,
    jie: jie.term,
    doubled: calendarDayNumber(jie.julianDayUT) === dayNumber,
    year,
    yearGods: yearGodsOf(year),
    nineStars: {
      year: nineStarsFrom(yearStarOf(sexagenaryYear)),
      month: nineStarsFrom(monthStarOf(year.branch, monthBranch)),
    },
    monthBearings: monthBearingsOf(year, monthBranch),
    monthGods: monthGodsOf(monthBranch, day),
    shensha: shenshaOf(monthBranch, day, termOpeningTomorrow(julianDayUT, dayNumber, context)),
  };
}

/**
 * The 節 whose month this **day** belongs to, which is not always the one the
 * instant belongs to.
 *
 * This is the difference between the almanac and the pillars, and it is the
 * whole of it. A month pillar turns at the instant the Sun reaches the 節; a
 * page turns on the date, so the whole of the 節's day belongs to the new
 * month — a chart cast at nine in the morning of a 節 that strikes at eight in
 * the evening carries the old month pillar and the new month's officer, and
 * both are right about different questions.
 *
 * That the doubling falls out of this rather than being written into it is the
 * reason to compute it this way: 「每月交節則疊兩值日」 is a description of
 * what the day grain does, not an extra clause to remember.
 */
function monthOpeningOn(
  julianDayUT: number,
  dayNumber: number,
  context: EphemerisContext,
): { term: SolarTermDefinition; julianDayUT: number } {
  const current = jieAt(julianDayUT, context);
  if (calendarDayNumber(current.julianDayUT) === dayNumber) return current;

  // The instant may still be sitting in the hours of a 節's own day before the
  // Sun reaches it. Only the next one can be on this date; anything later is a
  // month away.
  const nextLongitude = (current.term.longitude + 30) % 360;
  const definition = SOLAR_TERMS.find(
    (term) => term.longitude === nextLongitude,
  ) as SolarTermDefinition;
  const next = sunCrossing(definition.longitude, current.julianDayUT + 1, context);

  return calendarDayNumber(next) === dayNumber
    ? { term: definition, julianDayUT: next }
    : current;
}

/**
 * Which sexagenary year the **day** falls in, turned at 立春.
 *
 * The same day grain as the month, one term up: the whole of 立春's date
 * belongs to the year it opens, so a page never disagrees with itself about
 * which year printed it. `resolveMoment` asks the same question of the
 * *instant*, and under `yearBoundary: 'chunjie'` it asks a different question
 * entirely — neither reaches here, because a page carries no options.
 */
function sexagenaryYearOn(
  julianDayUT: number,
  dayNumber: number,
  context: EphemerisContext,
): number {
  // 立春 is the Sun at 315°. The crossing solver searches forward, so this
  // starts a little over a year back and takes the last one whose own date has
  // arrived.
  let latest = sunCrossing(315, julianDayUT - 400, context);
  for (;;) {
    const next = sunCrossing(315, latest + 1, context);
    if (calendarDayNumber(next) > dayNumber) break;
    latest = next;
  }
  return fromJulianDay(latest, CALENDAR_ZONE).year;
}
