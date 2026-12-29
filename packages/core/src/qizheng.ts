import { LODGES, type Lodge, type LodgeId } from './almanac.js';
import {
  bodyPosition,
  starLongitude,
  sunCrossing,
  type EphemerisBody,
  type EphemerisContext,
} from './ephemeris.js';
import { BRANCHES, type Branch } from './ganzhi.js';
import { QIZHENG_PARAMETERS, requireImplemented } from './parameters.js';
import { shixianBoundaries } from './shixian.js';
import { SHOUSHI_CIRCLE, SHOUSHI_CI_ENTRY, SHOUSHI_XIUDU, datongBoundaries, shoushiBoundaries } from './shoushi.js';
import type { Element } from './types.js';

/**
 * 七政四餘 — the seven governors and the four remainders, on the sky itself.
 *
 * The third board here and the second of the 命 arts, and the first whose
 * quantities are read off an ephemeris rather than off a cycle. Where dunjia
 * turns nine palaces by rule and 六壬 twelve by rule, this one asks where the
 * bodies actually are and says which 宿 and which 宮 that falls in. Nothing
 * about it is a count: move the instant a minute and the numbers move.
 *
 * **The frame is the whole of the difficulty, and it is settled here rather
 * than assumed.** A longitude is arithmetic; the 宿 it falls in is a
 * commitment to where the twenty-eight begin, and the tables that state that
 * disagree because they were measured in different centuries. So the
 * boundaries are not tabulated at all: a 宿 begins at its 距星, and
 * `data/sefstars.txt` holds the stars for sweph to place at the
 * instant asked for. The 曆 are declared values of `xiudu` beside it, each
 * laid from its own table with the epoch that table cites.
 *
 * **What it carries, and what it declines.** The twelve 人事宮 — 命宮, 財帛,
 * 兄弟 and the rest — are laid. They follow from the 命宮 by counting, and the
 * direction of the count is carried twice over: by over-determination, with
 * the check written out at `HOUSES` for a reader to run, and by 《星學大成》
 * 卷三, which states it — 「逆數右轉」 — and agrees with the check. What is
 * declined is the step after. A palace is labelled here and
 * never read: the geometry is the 命宮, the twelve 次 the bodies sit in and the
 * name each palace takes, and the doctrine that reads a life off them is the
 * reader's, as it is everywhere else here. See `docs/history/` phase 16 and the
 * 七政四餘 section of `docs/sources.md`.
 */

/** The divergences of this board. See `docs/parameters.md`. */
export interface QizhengOptions {
  /**
   * Where the twenty-eight 宿 begin.
   *
   * `juxing` is the default and takes the boundaries from the
   * 距星 themselves, placed at the instant of the chart with precession and
   * proper motion in them. It commits to no epoch, which is what a table
   * cannot avoid doing: the 黃道宿度 of 《時憲曆》 and of 《授時曆》 differ
   * mostly because they were measured centuries apart, and either shipped as
   * a constant would be right for one century and quietly wrong for the rest.
   *
   * `shoushi` lays the frame by 《授時曆故》's own method from the 黃道宿次 of
   * 至元辛巳 (see `shoushi.ts`).
   *
   * `datong` is the same table as the Ming office used it: the widths held as
   * they were printed for 至元辛巳, and the solstice alone moving among them.
   *
   * `shixian` is the Qing office's: the 距星 as its catalogues of 1744 and of 1844
   * print them, all moved by one amount a year (see `shixian.ts`).
   */
  xiudu: 'juxing' | 'shoushi' | 'datong' | 'shixian';

  /**
   * Whether 紫氣 enters, and by which count.
   *
   * Two state calendars placed it, each by a rule given whole, and each rule
   * lays that calendar's own printed almanacs back.
   *
   * `yinianyisu`, the default, is the 時憲曆's: the count the Qing began again at
   * the winter solstice of 1743, carried round the equinox. `datong` is the
   * 大統曆's, the Ming calendar's, counted in 度 of the lodges and so carried with
   * the stars. They part by three degrees in 1531 and by some twelve in 2026.
   * Both take twenty-eight years to a circuit, 一年一宿. `off` leaves 紫氣 out,
   * and the board then says it carries 三餘.
   *
   * **Why the default carries it.** The art is 七政四餘, and a board printing
   * three by default answered to a name it did not carry. It is placed by rule
   * and not read off the sky, and the line under the board says so. See
   * `docs/sources.md` § "紫氣 as two calendars counted it".
   */
  ziqi: 'off' | 'yinianyisu' | 'datong';

  /**
   * Which node bears the name 羅睺, the other taking 計都.
   *
   * `descending` is the default because it is what the art does, not what the
   * calendar office concluded. 羅睺 began as the ascending node, moved to the
   * descending one in the late Tang, and was moved back by 湯若望's reform for
   * the 時憲曆 — and the 星命家 did not follow, keeping 羅睺 at the descending
   * node as 火餘 and 計都 at the ascending one as 土餘. A chart cast the other
   * way is not wrong; it is a calendar's chart rather than an astrologer's,
   * and the two names swap places on it.
   */
  luohou: 'descending' | 'ascending';

  /**
   * How the 命宮 is found.
   *
   * `yuejiang` is 立命 by 加時, which the texts state: the hour of the birth
   * is laid on the palace the Sun stands in and the palaces are counted
   * forward to 卯. It yields a palace and no degree, which is what the method
   * has to give. `ascendant` is the degree actually rising, which modern
   * practice uses and which needs the latitude; it is declared and refused.
   */
  minggong: 'yuejiang' | 'ascendant';

  /**
   * Where the twelve 宮 begin.
   *
   * `zhongqi` cuts them at the 中氣, which is to say every thirtieth degree of
   * the Sun's own longitude — 春分 opens 降婁 at 戌 and the rest follow. It is
   * what every modern 排盤 lays, and the ring the 六壬 texts turn the 月將 on
   * at the 中氣; no 七政四餘 text is named in `docs/sources.md` for cutting
   * the palaces there.
   *
   * `ci` takes the older definition, where a 次 is a stretch of 宿度, and so
   * rides the stars rather than the seasons. Each palace is entered at the
   * lodge and degree the 授時 table `SHOUSHI_CI_ENTRY` gives — 星紀 at 斗三度
   * 七十六分八十五秒 — counted from that lodge's opening in whichever frame
   * `xiudu` lays. The palaces are unequal on the ecliptic, from about 28 to
   * about 33 degrees, because they were cut equal on the equator. The two cuts
   * were one thing once, and precession has parted them by weeks. 《星學大成》
   * 卷一 and 《張果星宗》 卷567 print the table, and both works open the limits
   * on it.
   */
  gong: 'zhongqi' | 'ci';

  /**
   * How the age the 大限 opens at is counted, three to a year and ten added.
   *
   * `du` counts degrees from the 命度 back to the edge of the 相貌宮, and a
   * part of three counts as a whole: 《張果星宗》 卷567 定限度法 and
   * 《御定五星精義》 起大限法 state it — 「隔三度以內為十一歲出限…隔三十度以內則
   * 為二十歲出限」 — and 《星學大成》卷三 起大限 counts it on the 宿. It gives a
   * whole year, eleven to twenty.
   *
   * `ri` counts days from the 中氣 before the birth, as 《星度指南》 does —
   * 「查曆書逆尋至霜降中氣止…計歷十三日四時，折為四歲尚多一百六十日…又加起限
   * 十歲」 — and gives a fraction of a year. The Sun runs a little faster or
   * slower than a degree a day, so the two can part by a year.
   *
   * Under `gong: ci` the palaces are unequal, and `du` counts thirtieths of
   * the 命宮 rather than degrees: the 《張果星宗》's 量天尺, 卷569 授時過宮度,
   * lays every palace in thirty columns, each a thirtieth of it, and its ages
   * count those columns three to a year, twenty to eleven, alike for all
   * twelve. `ri` is not counted there and the limits are left null: its text
   * cuts the palaces at the 中氣, where a palace and the days since its 中氣
   * are one span, and under the 次 they part by some fifteen degrees with no
   * text saying which the count follows.
   *
   * `ming` counts nothing. The 命宮 holds its fifteen years whole, so the 相貌宮
   * is entered at sixteen by everybody, under either `gong`: 《星學大成》卷七
   * 洞微百六限起例, 「命宮十五貌宮十」, whose walk of the palaces gives the ages.
   */
  qixian: 'du' | 'ri' | 'ming';
}

export const DEFAULT_QIZHENG_OPTIONS: QizhengOptions = Object.freeze({
  xiudu: 'juxing',
  ziqi: 'yinianyisu',
  luohou: 'descending',
  minggong: 'yuejiang',
  gong: 'zhongqi',
  qixian: 'du',
});

export type GovernorId =
  | 'taiyang' | 'taiyin' | 'shuixing' | 'jinxing' | 'huoxing' | 'muxing' | 'tuxing';

export type RemainderId = 'luohou' | 'jidu' | 'yuebei' | 'ziqi';

export type QizhengBodyId = GovernorId | RemainderId;

/**
 * One of the eleven, named and weighed.
 *
 * `element` is absent for the Sun and the Moon and present for everything
 * else, which is the tradition's own arrangement rather than a gap: the five
 * planets *are* the five phases and the four remainders were each given one
 * — 羅睺 火餘, 計都 土餘, 月孛 水餘, 紫氣 木餘 — while 太陽 and 太陰 stand
 * outside that count as 陰陽.
 */
export interface QizhengBody {
  id: QizhengBodyId;
  hanzi: string;
  pinyin: string;
  element?: Element;
}

const GOVERNORS: readonly (QizhengBody & { body: EphemerisBody })[] = [
  { id: 'taiyang', hanzi: '太陽', pinyin: 'tàiyáng', body: 'sun' },
  { id: 'taiyin', hanzi: '太陰', pinyin: 'tàiyīn', body: 'moon' },
  { id: 'shuixing', hanzi: '水星', pinyin: 'shuǐxīng', element: 'shui', body: 'mercury' },
  { id: 'jinxing', hanzi: '金星', pinyin: 'jīnxīng', element: 'jin', body: 'venus' },
  { id: 'huoxing', hanzi: '火星', pinyin: 'huǒxīng', element: 'huo', body: 'mars' },
  { id: 'muxing', hanzi: '木星', pinyin: 'mùxīng', element: 'mu', body: 'jupiter' },
  { id: 'tuxing', hanzi: '土星', pinyin: 'tǔxīng', element: 'tu', body: 'saturn' },
];

const REMAINDERS: Record<RemainderId, QizhengBody> = {
  luohou: { id: 'luohou', hanzi: '羅睺', pinyin: 'luóhóu', element: 'huo' },
  jidu: { id: 'jidu', hanzi: '計都', pinyin: 'jìdū', element: 'tu' },
  yuebei: { id: 'yuebei', hanzi: '月孛', pinyin: 'yuèbèi', element: 'shui' },
  ziqi: { id: 'ziqi', hanzi: '紫氣', pinyin: 'zǐqì', element: 'mu' },
};

/**
 * The eleven, in the order a board lists them: the seven, then the four.
 *
 * 紫氣 is in this list whichever value of `ziqi` is in force: the name is
 * part of the vocabulary the surfaces have to carry — a catalog has to be able
 * to say it, a reader under `ziqi: 'off'` has to be able to find out why it is
 * missing — while `ziqi` decides whether anything is placed under it, and
 * under the other two it is placed to a degree, like the rest.
 */
export const QIZHENG_BODIES: readonly QizhengBody[] = [
  ...GOVERNORS.map(({ body, ...named }) => named),
  REMAINDERS.luohou,
  REMAINDERS.jidu,
  REMAINDERS.yuebei,
  REMAINDERS.ziqi,
];

/** Which way a body runs, from the sign of its daily motion. */
export type MotionId = 'shun' | 'ni';

export const MOTIONS: Record<MotionId, { hanzi: string; pinyin: string }> = {
  shun: { hanzi: '順', pinyin: 'shùn' },
  ni: { hanzi: '逆', pinyin: 'nì' },
};

export type CiId =
  | 'xuanxiao' | 'xingji' | 'ximu' | 'dahuo' | 'shouxing' | 'chunwei'
  | 'chunhuo' | 'chunshou' | 'shichen' | 'daliang' | 'jianglou' | 'juzi';

/** One of the twelve 次, which is a palace of the ring under its own name. */
export interface Ci {
  id: CiId;
  hanzi: string;
  pinyin: string;
  branch: Branch;
}

/**
 * The twelve 次, indexed by the branch of the palace they name.
 *
 * They run backwards against the branches, because they are named for where
 * the Sun *is* and the Sun crosses them in the order the seasons do: 春分
 * opens 降婁 at 戌, 穀雨 大梁 at 酉, and so down to 娵訾 at 亥. The same
 * backwards ring is what seats the 月將 of a 六壬 board, and for the same
 * reason — see `yuejiangOf` in `liuren.ts`, which reads it off the 中氣 where
 * this reads it off the Sun. Where the two agree it is one fact twice.
 */
export const CI: readonly Ci[] = (
  [
    ['xuanxiao', '玄枵', 'xuánxiāo'], ['xingji', '星紀', 'xīngjì'],
    ['ximu', '析木', 'xīmù'], ['dahuo', '大火', 'dàhuǒ'],
    ['shouxing', '壽星', 'shòuxīng'], ['chunwei', '鶉尾', 'chúnwěi'],
    ['chunhuo', '鶉火', 'chúnhuǒ'], ['chunshou', '鶉首', 'chúnshǒu'],
    ['shichen', '實沈', 'shíchén'], ['daliang', '大梁', 'dàliáng'],
    ['jianglou', '降婁', 'jiànglóu'], ['juzi', '娵訾', 'jūzī'],
  ] as const
).map(([id, hanzi, pinyin], index) => ({
  id: id as CiId,
  hanzi,
  pinyin,
  branch: BRANCHES[index] as Branch,
}));

/**
 * The 距星 of each 宿, by the nomenclature name Swiss Ephemeris knows it as.
 *
 * The list is 《儀象考成》's, and parts from the older tables at three lodges. 奎
 * opens at η And, not at ζ And, 1°50′ behind it. 觜 and 參 are λ Ori and
 * ζ Ori, not φ¹ Ori and δ Ori. Precession had driven the width of 觜 through zero, so
 * the two came out in the wrong order and the needle of the twenty-eight took
 * its neighbour's width; the Qing office restored the transmitted order in
 * 1752 by moving the two distances. See `data/sefstars.txt`, which carries
 * the stars and the same note, and the test that walks the ring.
 */
export const DETERMINATIVE_STARS: Record<LodgeId, string> = {
  jiao: 'alVir', kang: 'kaVir', di: 'al-2Lib', fang: 'piSco',
  xin: 'siSco', wei3: 'mu-1Sco', ji: 'gaSgr', dou: 'phSgr',
  niu: 'beCap', nv: 'epAqr', xu: 'beAqr', wei1: 'alAqr',
  shi: 'alPeg', bi13: 'gaPeg', kui: 'etAnd', lou: 'beAri',
  wei4: '35Ari', mao: '17Tau', bi18: 'epTau', zi: 'laOri',
  shen: 'zeOri', jing: 'muGem', gui: 'thCnc', liu: 'deHya',
  xing: 'alHya', zhang: 'up-1Hya', yi: 'alCrt', zhen: 'gaCrv',
};

/**
 * The same list with 奎 at ζ And, for what is measured against a work older than
 * the Qing: the Sun of the 《景祐六壬神定經》, 1034, stands nearer this star. 六壬 reads it.
 */
export const OLDER_DETERMINATIVE_STARS: Record<LodgeId, string> = {
  ...DETERMINATIVE_STARS,
  kui: 'zeAnd',
};

export type HouseId =
  | 'ming' | 'caibo' | 'xiongdi' | 'tianzhai' | 'nannv' | 'nupu'
  | 'fuqi' | 'jie' | 'qianyi' | 'guanlu' | 'fude' | 'xiangmao';

/** One of the twelve 人事宮, which is a palace under what it is asked about. */
export interface House {
  id: HouseId;
  hanzi: string;
  pinyin: string;
}

/**
 * The twelve 人事宮, from the 命宮 in the order they are numbered.
 *
 * **They ascend against the branches, which is forwards through the sky**, and
 * that direction was the last thing this board settled. It is carried the way
 * the 值日宿 epoch is carried: by over-determination, with the check written
 * down so a reader can run it. One text states it outright — 《星學大成》卷三,
 * 「逆數右轉」 — and was read after the check was made.
 *
 * The check is the names. These twelve are the Hellenistic houses in the
 * Hellenistic order, position for position — wealth second, siblings third,
 * home fourth, children fifth, servants sixth, spouse seventh, illness
 * eighth, travel ninth, office tenth — and they are *not* 紫微斗數's twelve,
 * which run 命 兄弟 夫妻 子女 財帛 and are the list one would fear a Chinese
 * ring of branches had been contaminated by. Lay them the other way round and
 * 田宅, the home, lands on the tenth place and 官祿, the office, on the
 * fourth: ten of the twelve come out wrong, and only 命 and 夫妻 survive,
 * because those two are the axis a reversal turns about. One direction fits
 * ten names and the other fits none.
 *
 * What is transmitted independently, and agrees, is the 運限: the limits walk
 * from 命宮 to 相貌 to 福德 to 官祿, which is the numbering descending. A
 * source that says the limits run 順行 「西洋占星逆行」 is therefore saying
 * that the *numbering* climbs the other way — zodiacally — which is this.
 *
 * See the 七政四餘 section of `docs/sources.md`, and `test/qizheng.test.ts`,
 * where the reversal is asserted to break exactly the ten it should.
 */
export const HOUSES: readonly House[] = [
  { id: 'ming', hanzi: '命宮', pinyin: 'mìnggōng' },
  { id: 'caibo', hanzi: '財帛宮', pinyin: 'cáibógōng' },
  { id: 'xiongdi', hanzi: '兄弟宮', pinyin: 'xiōngdìgōng' },
  { id: 'tianzhai', hanzi: '田宅宮', pinyin: 'tiánzháigōng' },
  { id: 'nannv', hanzi: '男女宮', pinyin: 'nánnǚgōng' },
  { id: 'nupu', hanzi: '奴僕宮', pinyin: 'núpúgōng' },
  { id: 'fuqi', hanzi: '夫妻宮', pinyin: 'fūqīgōng' },
  // 疾厄 is the one name here where what the identifier drops is not a tone
  // but the syllable break: toneless, jí-è is `jie`, which reads as one
  // syllable and is not. The reading is where it comes back — and it comes
  // back without the apostrophe standard pinyin would use, because the
  // convention this project already keeps does the same work: one tone mark
  // to a syllable, so `jíè` is two and `jié` would be one. See
  // `docs/sources.md`.
  { id: 'jie', hanzi: '疾厄宮', pinyin: 'jíègōng' },
  { id: 'qianyi', hanzi: '遷移宮', pinyin: 'qiānyígōng' },
  { id: 'guanlu', hanzi: '官祿宮', pinyin: 'guānlùgōng' },
  { id: 'fude', hanzi: '福德宮', pinyin: 'fúdégōng' },
  { id: 'xiangmao', hanzi: '相貌宮', pinyin: 'xiàngmàogōng' },
];

/** A 人事宮 and the palace of the ring it came to stand on. */
export interface HouseSeat {
  house: House;
  palace: Branch;
  ci: Ci;
  /**
   * The ages, in years from the birth, this seat's 大限 runs between.
   *
   * The 命宮 holds the years before the first limit. 相貌 to 妻妾 follow at
   * 10, 11, 15, 8, 7 and 11 years, as 《張果星宗》, 《御定五星精義》 and
   * 《星度指南》 all give them. The other five are null: there the witnesses
   * part, 奴僕 four and a half years in one and five in another. All twelve
   * are null under `gong: ci`.
   */
  limit: { from: number; to: number } | null;
}

/** The years the 命宮 holds whole, under `qixian: ming`: 「命宮十五」. */
const MING_YEARS = 15;

/** The years each 大限 holds, from 相貌, where the witnesses agree. */
export const LIMIT_YEARS: readonly { house: HouseId; years: number }[] = [
  { house: 'xiangmao', years: 10 },
  { house: 'fude', years: 11 },
  { house: 'guanlu', years: 15 },
  { house: 'qianyi', years: 8 },
  { house: 'jie', years: 7 },
  { house: 'fuqi', years: 11 },
];

/**
 * A palace of the ring and nothing finer, which is all some rules give.
 *
 * 立命 by 加時 gives this, because counting hours around a ring of twelve
 * cannot produce a thirteenth thing.
 */
export interface PalaceStanding {
  /** The palace of the ring, as a branch. */
  palace: Branch;
  /** That palace under its own name. */
  ci: Ci;
}

/** Where something stands, said in both of the frames the board uses. */
export interface Standing extends PalaceStanding {
  /** Apparent geocentric ecliptic longitude, degrees from the equinox. */
  longitude: number;
  /** The 宿 it falls in. */
  lodge: Lodge;
  /** 入宿度 — degrees past that 宿's 距星. */
  lodgeDegree: number;
  /**
   * 宮度 — degrees into the palace: 0 to 30 under `gong: zhongqi`, and up to
   * the palace's own width under `gong: ci`.
   */
  palaceDegree: number;
}

/** What every placement carries, however finely it is known. */
interface Placed {
  body: QizhengBody;
  /** Degrees a day of ecliptic longitude, signed. */
  speed: number;
  /** 順 or 逆, which is the sign of `speed` and nothing more. */
  motion: MotionId;
}

/**
 * One of the eleven, placed to a degree: ten because the sky was asked, and 紫氣
 * because a calendar's rule was. `ziqi` in the options says which.
 */
export interface Placement extends Standing, Placed {
  resolution: 'degree';
}

export interface QizhengBoard {
  /** The instant the sky was asked about, as a Julian Day in UT. */
  julianDay: number;
  /** The seven, in the transmitted order 日月水金火木土. */
  governors: readonly Placement[];
  /**
   * The remainders this board carries, which is four unless 紫氣 was switched
   * off. `ziqi: 'off'` makes it 三餘, and the board says so.
   */
  remainders: readonly Placement[];
  /** 命宮, which under 加時 is a palace and carries no degree. */
  minggong: { palace: Branch; ci: Ci };
  /**
   * 命度, the degree of the 命宮 that stands on the Sun's row of the 量天尺.
   *
   * A row is a share of the palace, so this is the point the same share into
   * the 命宮 as the Sun is into its own palace. Under `gong: zhongqi` every
   * palace is thirty degrees and the share is a distance: 《星度指南》's
   * 「同絡之度」, and its case, 氐初 in 卯 to 軫四 in 辰. Under `gong: ci` the
   * palaces are unequal and the share is a fraction: the 《張果星宗》's
   * 授時過宮度, a column to a thirtieth of each palace.
   */
  mingdu: Standing;
  /**
   * The age the first 大限 opens at, counted as `qixian` says. A whole year
   * under `du` and `ming`, a fraction under `ri`. Null under `gong: ci` with `qixian: ri`,
   * which no text counts across the 次.
   */
  limitStart: number | null;
  /**
   * The twelve 人事宮, numbered from the 命宮, each on the palace it fell on.
   *
   * A labelling of the same twelve palaces and not a thirteenth thing: what
   * each one is *asked* about is the reader's, as everywhere here.
   */
  houses: readonly HouseSeat[];
  options: QizhengOptions;
}

/**
 * The longitude at which each 宿 begins, aligned with `LODGES`.
 *
 * Twenty-eight star positions at one instant, which is what the frame costs.
 * They are not cached across instants on purpose: the whole point of taking
 * the boundaries from the stars is that they move.
 */
export function lodgeBoundaries(
  julianDayUT: number,
  context: EphemerisContext,
): readonly number[] {
  return LODGES.map((lodge) =>
    starLongitude(DETERMINATIVE_STARS[lodge.id], julianDayUT, context),
  );
}

/**
 * 紫氣 as the 時憲曆 counts it, `ziqi: yinianyisu`.
 *
 * 《清史稿》 卷五十, 紫氣用數: 「紫氣日行一百二十六秒，小餘七二〇七七七」, 「紫氣應
 * 七宮十七度五十分十四秒五十三微」, at 子正 of the day after the winter solstice that
 * opens 乾隆九年, which is 1743-12-23 at Peking. The 宮 are counted from the
 * solstice: the lunar apogee and the node of the same leaves, read so, stand
 * within a tenth of a degree of the sky.
 *
 * The state almanacs of 1833, 1887 and 1911 print it every ten days, and this
 * gives them back to 0.11°.
 */
const SHIXIAN_ZIQI = {
  /** 子正 of 1743-12-23 at 120°E. */
  julianDay: 2358033.166667,
  longitude: 270 + 7 * 30 + 17 + 50 / 60 + (14 + 53 / 60) / 3600,
  speed: 126.720777 / 3600,
} as const;

/**
 * 紫氣 as the 大統曆 counts it, `ziqi: datong`.
 *
 * 《明史》 卷三十六, 步四餘: 周日 10227.1792 days, 度率 twenty-eight days to a 度, and
 * 至後策 8194.9623 days already run at the solstice that opens 洪武十七年, counted
 * from the first 度 of 箕. The solstice is that work's 氣應, 55.0375, in the winter
 * of 1383. The place is a 度 of the lodges and not a longitude, so the count
 * closes on the stars.
 *
 * The state almanac of 1531 prints 紫氣 on fourteen days of the year, and this
 * gives each of the fourteen back to the day.
 */
const DATONG_ZIQI = {
  /** 氣應, from the midnight at 120°E that opens the solstice's day. */
  julianDay: 2226545.204167,
  /** 至後策, days run since 箕 was entered. */
  run: 8194.9623,
  /** 周日, days to a circuit. */
  circuit: 10227.1792,
  /** 度率, days to a 度. */
  daysToDu: 28,
} as const;

/** 歲周, the days of the 大統曆's year and the 度 the Sun goes in it. */
const DATONG_YEAR = 365.2425;

/** 紫氣's longitude at an instant under one of the two counts. */
export function ziqiLongitude(
  julianDayUT: number,
  count: 'yinianyisu' | 'datong' = 'yinianyisu',
  boundaries: readonly number[] = shoushiBoundaries(julianDayUT),
): number {
  if (count === 'yinianyisu') {
    const { julianDay, longitude, speed } = SHIXIAN_ZIQI;
    return mod360(longitude + speed * (julianDayUT - julianDay));
  }
  const { julianDay, run, circuit, daysToDu } = DATONG_ZIQI;
  const days = julianDayUT - julianDay + run;
  let du = (days - Math.floor(days / circuit) * circuit) / daysToDu;
  const from = LODGES.findIndex((lodge) => lodge.id === 'ji');
  for (let step = 0; ; step += 1) {
    const index = (from + step) % 28;
    const width = SHOUSHI_XIUDU[(LODGES[index] as Lodge).id];
    // The calendar's own table says when a lodge ends; its 度 is laid from where
    // the lodge opens that year, and never past where the next one does.
    if (du < width || step === 27) {
      const opens = boundaries[index] as number;
      const stretch = mod360((boundaries[(index + 1) % 28] as number) - opens);
      return mod360(opens + Math.min((du * 360) / DATONG_YEAR, stretch));
    }
    du -= width;
  }
}

/** Degrees a day. 紫氣 never stations and never turns. */
const ZIQI_SPEED = {
  yinianyisu: SHIXIAN_ZIQI.speed,
  datong: 360 / DATONG_ZIQI.circuit,
} as const;

/** The longitude a palace opens at under the 中氣 cut. */
function palaceOpening(palace: Branch): number {
  return mod12(10 - palace.index) * 30;
}

/** The palace a longitude falls in: every thirtieth degree, running backwards. */
function palaceOfLongitude(longitude: number): Branch {
  const index = (10 - Math.floor(longitude / 30) + 12) % 12;
  return BRANCHES[index] as Branch;
}

/**
 * Places a longitude in both frames at once.
 *
 * The 宿 is the one whose 距星 is nearest behind the longitude, which is the
 * least of the twenty-eight distances measured forward from a boundary. Put
 * that way there is no gap to fall through and no width to compare against:
 * a longitude has exactly one nearest boundary behind it, wherever the stars
 * have drifted to.
 */
export function standingOf(
  longitude: number,
  boundaries: readonly number[],
  palaceEntries?: readonly number[],
): Standing {
  let lodgeIndex = 0;
  let lodgeDegree = Number.POSITIVE_INFINITY;
  boundaries.forEach((boundary, index) => {
    const past = mod360(longitude - boundary);
    if (past < lodgeDegree) {
      lodgeIndex = index;
      lodgeDegree = past;
    }
  });

  // The palace, by the same rule: the entry nearest behind. With no entries
  // the palaces are every thirtieth degree of longitude.
  let palace = palaceOfLongitude(longitude);
  let palaceDegree = longitude % 30;
  if (palaceEntries) {
    palaceDegree = Number.POSITIVE_INFINITY;
    palaceEntries.forEach((entry, index) => {
      const past = mod360(longitude - entry);
      if (past < palaceDegree) {
        palace = BRANCHES[index] as Branch;
        palaceDegree = past;
      }
    });
  }
  return {
    longitude,
    lodge: LODGES[lodgeIndex] as Lodge,
    lodgeDegree,
    palace,
    ci: CI[palace.index] as Ci,
    palaceDegree,
  };
}

/**
 * Where each palace is entered under `gong: ci`, as longitudes indexed by
 * branch, 子 first.
 *
 * Each entry is a lodge's opening in the frame laid, plus the 授時 table's
 * 度 turned into degrees of a circle of 360. The 次 ride the lodges, so the
 * frame `xiudu` lays decides where they fall: by the stars themselves, or by
 * the 授時曆's own lodges carried to the instant.
 */
export function ciEntries(boundaries: readonly number[]): readonly number[] {
  return SHOUSHI_CI_ENTRY.map(({ lodge, du }) => {
    const index = LODGES.findIndex((one) => one.id === lodge);
    return mod360((boundaries[index] as number) + (du * 360) / SHOUSHI_CIRCLE);
  });
}

/** Where the twenty-eight 宿 begin at an instant, in the frame `xiudu` names. */
function frameAt(
  xiudu: QizhengOptions['xiudu'],
  julianDay: number,
  context: EphemerisContext,
): readonly number[] {
  if (xiudu === 'shoushi') return shoushiBoundaries(julianDay);
  if (xiudu === 'datong') return datongBoundaries(julianDay);
  if (xiudu === 'shixian') return shixianBoundaries(julianDay);
  return lodgeBoundaries(julianDay, context);
}

/**
 * Lays the board for an instant already resolved.
 *
 * It takes a Julian Day and the branch of the hour, because those are what
 * the board is built from: the sky answers the first and 立命 needs the
 * second. The ephemeris arrives as an argument like everything else.
 */
export function qizhengBoard(
  request: { julianDay: number; hour: Branch },
  options: QizhengOptions,
  context: EphemerisContext,
): QizhengBoard {
  requireImplemented(QIZHENG_PARAMETERS, options, 'xiudu', 'ziqi', 'minggong', 'gong', 'luohou', 'qixian');

  const { julianDay, hour } = request;
  // The stars themselves, placed at the instant, or the 授時曆's lodges
  // carried from its epoch by its own method. Either way a list of longitudes
  // aligned with `LODGES`, and everything below reads it the same.
  const boundaries = frameAt(options.xiudu, julianDay, context);
  const entries = options.gong === 'ci' ? ciEntries(boundaries) : undefined;
  const place = (body: QizhengBody, longitude: number, speed: number): Placement => ({
    ...standingOf(longitude, boundaries, entries),
    body,
    speed,
    motion: speed < 0 ? 'ni' : 'shun',
    resolution: 'degree',
  });

  const governors = GOVERNORS.map(({ body, ...named }) => {
    const { longitude, speed } = bodyPosition(body, julianDay, context);
    return place(named, longitude, speed);
  });

  // 羅睺 and 計都 are the two ends of one line, so one call settles both, and
  // `luohou` only decides which end wears which name. sweph returns the
  // ascending node; the descending one is half a turn away and runs with it.
  const node = bodyPosition('meanNode', julianDay, context);
  const descending = mod360(node.longitude + 180);
  const apogee = bodyPosition('meanApogee', julianDay, context);
  const luohouLongitude = options.luohou === 'ascending' ? node.longitude : descending;
  const jiduLongitude = options.luohou === 'ascending' ? descending : node.longitude;

  const remainders: Placement[] = [
    place(REMAINDERS.luohou, luohouLongitude, node.speed),
    place(REMAINDERS.jidu, jiduLongitude, node.speed),
    place(REMAINDERS.yuebei, apogee.longitude, apogee.speed),
  ];

  // 紫氣 enters last. The count the surfaces print — 三餘 or 四餘 — follows
  // this array rather than a constant, so a board laid with it switched off
  // says three and means it.
  if (options.ziqi !== 'off') {
    remainders.push(
      place(
        REMAINDERS.ziqi,
        // On the Ming office's own lodges its count needs no carrying into another frame.
        options.xiudu === 'datong'
          ? ziqiLongitude(julianDay, options.ziqi, boundaries)
          : ziqiLongitude(julianDay, options.ziqi),
        ZIQI_SPEED[options.ziqi],
      ),
    );
  }

  // 立命: the hour of the birth is laid on the palace the Sun stands in, and
  // the palaces are counted forward from there to 卯. What 卯 lands on is the
  // 命宮 — a palace, and no degree, which is the whole of what the rule gives.
  const sun = governors[0] as Placement;
  const steps = mod12(BRANCHES[3]!.index - hour.index);
  const minggongPalace = BRANCHES[mod12(sun.palace.index + steps)] as Branch;

  // The twelve climb against the branches, which is forwards through the sky:
  // 夫妻 lands opposite 命, 田宅 a quarter turn along where the sky is
  // deepest, 官祿 where it is highest. See `HOUSES` for why this direction and
  // not the other.
  // The 命度 and the limits. The row of the 量天尺 is the share of its palace
  // the Sun has crossed, in thirtieths, and the same row in the 命宮 is the
  // 命度; the thirtieths from there back to the edge of the 相貌宮 are the
  // same number again, which is what `du` counts. Under the 中氣 cut a
  // thirtieth is a degree.
  const width = (palace: Branch): number =>
    entries
      ? mod360((entries[mod12(palace.index - 1)] as number) - (entries[palace.index] as number))
      : 30;
  const opening = (palace: Branch): number =>
    entries ? (entries[palace.index] as number) : palaceOpening(palace);
  const row = (sun.palaceDegree / width(sun.palace)) * 30;
  const mingdu: Standing = standingOf(
    opening(minggongPalace) + (row / 30) * width(minggongPalace),
    boundaries,
    entries,
  );
  let limitStart: number | null = null;
  if (options.qixian === 'ming') {
    limitStart = MING_YEARS;
  } else if (options.qixian === 'du') {
    limitStart = 10 + Math.max(1, Math.ceil(row / 3));
  } else if (options.gong === 'zhongqi') {
    const zhongqi = sunCrossing(sun.longitude - sun.palaceDegree, julianDay - 33, context);
    limitStart = 10 + (julianDay - zhongqi) / 3;
  }

  const limits = new Map<HouseId, { from: number; to: number }>();
  if (limitStart !== null) {
    limits.set('ming', { from: 0, to: limitStart });
    let from = limitStart;
    for (const { house, years } of LIMIT_YEARS) {
      limits.set(house, { from, to: from + years });
      from += years;
    }
  }

  const houses = HOUSES.map((house, number) => {
    const palace = BRANCHES[mod12(minggongPalace.index - number)] as Branch;
    return { house, palace, ci: CI[palace.index] as Ci, limit: limits.get(house.id) ?? null };
  });

  return {
    julianDay,
    governors,
    remainders,
    minggong: { palace: minggongPalace, ci: CI[minggongPalace.index] as Ci },
    mingdu,
    limitStart,
    houses,
    options,
  };
}

function mod360(degrees: number): number {
  const value = degrees % 360;
  return value < 0 ? value + 360 : value;
}

function mod12(value: number): number {
  return ((value % 12) + 12) % 12;
}
