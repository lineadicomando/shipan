import { LODGES, type Lodge, type LodgeId } from './almanac.js';
import { CONTROLS } from './bazi/relations.js';
import { horseBranch } from './dunjia/horse.js';
import { rightAscensions, type EphemerisContext } from './ephemeris.js';
import { PUNISHES } from './branch-relations.js';
import { BRANCHES, STEMS, decade, type Branch, type Ganzhi, type Stem } from './ganzhi.js';
import { ChartError } from './errors.js';
import { LIUREN_PARAMETERS, requireImplemented } from './parameters.js';
import type { Moment } from './pillars.js';
import { OLDER_DETERMINATIVE_STARS } from './qizheng.js';
import { SOLAR_TERMS, type SolarTermDefinition, type SolarTermId } from './solar-terms.js';
import type { Element } from './types.js';

/**
 * 大六壬 — the second of the 三式, laid on the same instant as the first.
 *
 * Qi Men and Liu Ren are siblings: the same moment, the same 時辰, the same
 * sexagenary substrate, and the same act — a question asked now and answered
 * from the board the asking fell on. What differs is the board. Dunjia turns
 * nine palaces; Liu Ren turns twelve branches, reads four lessons (四課) off
 * the turn, and draws three transmissions (三傳) out of the four by a
 * procedure of nine named rules, the 九宗門.
 *
 * **It is procedure throughout, which is why it belongs here.** Every step
 * below is a rule with a stated condition and a stated precedence; not one of
 * them requires a question to have been asked. What the manuals hang on the
 * result — which transmission is the 用神, what the board says about the
 * matter, when it will happen — is the reader's, exactly as `purposes.ts`
 * declines the same for the gates.
 *
 * The 課體, the named courses, come back the way `Pattern` does: an
 * identifier, the hanzi and the reading. They name a shape of the board and
 * are not a verdict on it.
 *
 * See `docs/history/` phase 13 for the references this was checked against and
 * the two divergences they settled, and the 六壬 section of `docs/sources.md`
 * for 《六壬大全》卷一 入手法 — the verse that states the nine rules, which was
 * read after this was written and is quoted there line against implementation.
 */

/** The divergences of this board. See `docs/parameters.md`. */
export interface LiurenOptions {
  /**
   * When the 太陽 changes palace, which fixes the 月將.
   *
   * `zhongqi` is the classical rule: the general of the month turns at the
   * 中氣 and holds through the 節氣 that follows it, so 雨水 and 驚蟄 both stand
   * at 亥.
   *
   * `true` is the 《景祐六壬神定經》's, and reads the lodge the Sun is in: the
   * twelve stand on stretches of 宿度 (`SANTONG_ENTRY`), 大吉 from 斗 12. It is
   * a different quantity and not a more precise one, **and it slides**. The
   * lodges are stars and the 中氣 are seasons, so precession parts the two by
   * a day in some seventy years: from one day after the 中氣 to nine in the
   * work's own century, from two weeks to three and a half now.
   *
   * `jieqi` turns it half a term earlier, and is declared and refused.
   */
  yuejiang: 'zhongqi' | 'jieqi' | 'true';

  /**
   * Which transmission of the 貴人 verse places the noble.
   *
   * `chou` is the five-group verse — 甲戊庚 together at 丑未, 乙己 at 子申,
   * 丙丁 at 亥酉, 壬癸 at 巳卯, 辛 at 午寅. `wei` stands 甲 apart at 未丑 and
   * splits the pairs the first verse keeps together.
   *
   * The divergence is bounded, and worth knowing before reading a board by
   * it: **it moves the generals and never the transmissions.** The 三傳 are
   * drawn from the four courses, which the noble does not enter.
   */
  guiren: 'chou' | 'wei';

  /**
   * Where the day is cut, for the noble's day and night seats.
   *
   * `branch` cuts it on the hour branch, 卯 to 申 against 酉 to 寅, which is
   * what the verse assumes and the only value implemented. `solar` would cut
   * it at the actual sunrise and sunset of the place, which no source
   * consulted here states, and it stays unimplemented until one does.
   */
  zhouye: 'branch' | 'solar';

  /**
   * Which comes first in 涉害: where a candidate stands, or what it suffered.
   *
   * `palace` grades the candidates by the palace of the 地盤 they stand on —
   * a 孟 (寅申巳亥) before a 仲 (子午卯酉), either before a 季 — and counts
   * nothing. 陳公獻's 增注 to the 《指掌賦》 holds it, 「涉害取地盤孟仲季發用」, and
   * 《六壬經緯》卷一 with the tie-break in words. `depth` counts first and lets the
   * palaces break a tie, 「以受克多者為用。如受克俱多，則以在地盤四孟上者為用」: 《六壬視斯》,
   * which 《大六壬精解》 transcribes, and 《六壬大全》卷五.
   *
   * `depthDay` counts first and asks no palace: a tie goes straight to the
   * day's side, 「涉害最深為用始。有時涉害比相似，剛看日上柔支起」, 《大六壬心鏡》
   * p. 41. The day's side is the last clause of the other two as well.
   *
   * Any two of them open fewer than one 涉害 board in four otherwise, and nothing
   * else on the board moves.
   */
  shehai: 'palace' | 'depth' | 'depthDay';

  /**
   * Where the count comes first, whether the palace a candidate stands on is counted.
   *
   * `next` starts the count one palace on, as the 大全卷五's article, its
   * 訂訛 and its 觀月經 do: 亥 on 丑 suffers five on the 丁卯 board. `seat`
   * counts the palace it stands on as well, as 《六壬視斯》 does: six on the
   * same board. The 《心鏡》 says neither. Under `palace` the count never
   * decides, so this is asked only inside `depth` and `depthDay`.
   */
  shehaiFrom: 'next' | 'seat';

  /**
   * What the last transmission of a 返吟 is, where the board shows a control.
   *
   * `shang` takes the branch over the middle one, as on every other board, and
   * on a plate turned half that is the first again: 《六壬經緯》卷二 and
   * 《六壬粹言》 print it of all sixty days. `xing` takes what the middle one
   * punishes, and its 冲 where it punishes itself: 「先冲後刑中共末…中若自刑復冲行」,
   * 《御定六壬直指》卷上, and 「理取先冲而后刑」, 《六壬視斯》.
   */
  fanyin: 'shang' | 'xing';

  /**
   * What the middle transmission of a 伏吟 is on the six 乙 days.
   *
   * They open on 辰, which punishes itself. `zhi` crosses to the day's branch
   * and takes what it punishes, as 《六壬大全》卷五 lists day by day. `chong`
   * takes the opening's 冲 and what that punishes, 「六乙還從辰戌未」,
   * 《御定六壬直指》卷上.
   */
  fuyin: 'zhi' | 'chong';
}

export const DEFAULT_LIUREN_OPTIONS: LiurenOptions = Object.freeze({
  yuejiang: 'zhongqi',
  guiren: 'chou',
  zhouye: 'branch',
  shehai: 'palace',
  shehaiFrom: 'next',
  fanyin: 'shang',
  fuyin: 'zhi',
});

/**
 * 月將 — the general of the month, which is the Sun's seat.
 *
 * The twelve are the Sun's twelve palaces read backwards: as the year runs
 * forward through the terms the general steps back one branch at each 中氣.
 * They are names of things and travel as names — 登明 is dēngmíng to every
 * reader — and the branch is what the board is turned by.
 */
export interface Yuejiang {
  id: YuejiangId;
  hanzi: string;
  pinyin: string;
  branch: Branch;
  /** The 中氣 that seated it, under `zhongqi`. */
  term?: SolarTermDefinition;
  /** Where among the lodges the Sun stood, under `true`, which seats it by that. */
  sun?: SunSeat;
}

/** The Sun's 宿度: a lodge, and how many 度 of the equator into it. */
export interface SunSeat {
  lodge: Lodge;
  /** 度, of which the circle has 365¼. */
  du: number;
}

export type YuejiangId =
  | 'dengming' | 'hekui' | 'congkui' | 'chuansong'
  | 'xiaoji' | 'shengguang' | 'taiyi' | 'tiangang'
  | 'taichong' | 'gongcao' | 'daji' | 'shenhou';

/**
 * Which general each 中氣 seats, and on which branch.
 *
 * Keyed by the 中氣 alone: the 節氣 that follows one inherits its general,
 * which is what makes this a table of twelve and not of twenty-four.
 */
const YUEJIANG: Record<string, { id: YuejiangId; hanzi: string; pinyin: string; branch: number }> =
  {
    yushui: { id: 'dengming', hanzi: '登明', pinyin: 'dēngmíng', branch: 11 },
    chunfen: { id: 'hekui', hanzi: '河魁', pinyin: 'hékuí', branch: 10 },
    guyu: { id: 'congkui', hanzi: '從魁', pinyin: 'cóngkuí', branch: 9 },
    xiaoman: { id: 'chuansong', hanzi: '傳送', pinyin: 'chuánsòng', branch: 8 },
    xiazhi: { id: 'xiaoji', hanzi: '小吉', pinyin: 'xiǎojí', branch: 7 },
    dashu: { id: 'shengguang', hanzi: '勝光', pinyin: 'shèngguāng', branch: 6 },
    chushu: { id: 'taiyi', hanzi: '太乙', pinyin: 'tàiyǐ', branch: 5 },
    qiufen: { id: 'tiangang', hanzi: '天罡', pinyin: 'tiāngāng', branch: 4 },
    shuangjiang: { id: 'taichong', hanzi: '太沖', pinyin: 'tàichōng', branch: 3 },
    xiaoxue: { id: 'gongcao', hanzi: '功曹', pinyin: 'gōngcáo', branch: 2 },
    dongzhi: { id: 'daji', hanzi: '大吉', pinyin: 'dàjí', branch: 1 },
    dahan: { id: 'shenhou', hanzi: '神后', pinyin: 'shénhòu', branch: 0 },
  };

/**
 * Where each general is entered under `yuejiang: true`, by branch from 子.
 *
 * The 三統 stretches the 《景祐六壬神定經》 tabulates: 「自南斗十二度至須女七度」
 * is 大吉's and is written here by its first 度. The end of one is the 度 before
 * the next, all the way round.
 */
export const SANTONG_ENTRY: readonly { lodge: LodgeId; du: number }[] = [
  { lodge: 'nv', du: 8 },
  { lodge: 'dou', du: 12 },
  { lodge: 'wei3', du: 10 },
  { lodge: 'di', du: 5 },
  { lodge: 'zhen', du: 12 },
  { lodge: 'zhang', du: 17 },
  { lodge: 'liu', du: 9 },
  { lodge: 'jing', du: 16 },
  { lodge: 'bi18', du: 12 },
  { lodge: 'wei4', du: 7 },
  { lodge: 'kui', du: 5 },
  { lodge: 'wei1', du: 16 },
];

/** 周天, the 度 of a circle. */
const CIRCLE = 365.25;

/** How far forward of `from` a point stands, in 度, on a circle of degrees. */
const duPast = (at: number, from: number): number => ((((at - from) % 360) + 360) % 360) * (CIRCLE / 360);

/**
 * The Sun's 宿度 at an instant, and the general it seats.
 *
 * **On the equator and by the stars.** The work prints the Sun's place at the
 * twenty-four 氣, and those places are 赤道 度: held to the sky of 1034 on the
 * equator they part by a smooth yearly wave of about three 度, and on the
 * ecliptic by up to ten, in jumps at the lodges. A lodge opens at its 距星 at
 * the instant, and 奎 at the older of its two stars, ζ And, which the work's places
 * stand nearer than the Qing one of the 七政四餘 board.
 */
export function sunGeneral(
  julianDayUT: number,
  context: EphemerisContext,
): { branch: Branch; sun: SunSeat } {
  const { sun, stars } = rightAscensions(
    LODGES.map((lodge) => OLDER_DETERMINATIVE_STARS[lodge.id]),
    julianDayUT,
    context,
  );
  const past = stars.map((star) => duPast(sun, star));
  const lodge = past.indexOf(Math.min(...past));

  const since = SANTONG_ENTRY.map((entry) => {
    const star = stars[LODGES.findIndex((one) => one.id === entry.lodge)] as number;
    return duPast(sun, star + (entry.du * 360) / CIRCLE);
  });
  return {
    branch: BRANCHES[since.indexOf(Math.min(...since))] as Branch,
    sun: { lodge: LODGES[lodge] as Lodge, du: past[lodge] as number },
  };
}

/**
 * The general in force under a solar term.
 *
 * A 節氣 carries the general of the 中氣 before it, so a term of that kind is
 * stepped back 15° rather than looked up. No ephemeris is consulted: the term
 * in force already answers this. Under `true` the term answers nothing, and
 * the Sun's seat is what the caller brings (`liurenRequest`).
 */
export function yuejiangOf(
  term: SolarTermDefinition,
  options: LiurenOptions,
  seated?: ReturnType<typeof sunGeneral>,
): Yuejiang {
  requireImplemented(LIUREN_PARAMETERS, options, 'yuejiang');
  if (options.yuejiang === 'true') {
    if (!seated) throw new ChartError('SUN_LODGE_NEEDED');
    const { id, hanzi, pinyin } = Object.values(YUEJIANG).find(
      (general) => general.branch === seated.branch.index,
    ) as (typeof YUEJIANG)[string];
    return { id, hanzi, pinyin, branch: seated.branch, sun: seated.sun };
  }
  const qi =
    term.kind === 'qi'
      ? term
      : (SOLAR_TERMS.find((t) => t.longitude === (term.longitude + 345) % 360) as SolarTermDefinition);
  const seat = YUEJIANG[qi.id] as (typeof YUEJIANG)[string];
  return { ...seat, branch: BRANCHES[seat.branch] as Branch, term: qi };
}

/** 十二天將 — the twelve generals, in the order they are laid from the noble. */
export type GeneralId =
  | 'guiren' | 'tengshe' | 'zhuque' | 'liuhe'
  | 'gouchen' | 'qinglong' | 'tiankong' | 'baihu'
  | 'taichang' | 'xuanwu' | 'taiyin' | 'tianhou';

export interface General {
  id: GeneralId;
  hanzi: string;
  pinyin: string;
}

export const GENERALS: readonly General[] = [
  { id: 'guiren', hanzi: '貴人', pinyin: 'guìrén' },
  { id: 'tengshe', hanzi: '螣蛇', pinyin: 'téngshé' },
  { id: 'zhuque', hanzi: '朱雀', pinyin: 'zhūquè' },
  { id: 'liuhe', hanzi: '六合', pinyin: 'liùhé' },
  { id: 'gouchen', hanzi: '勾陳', pinyin: 'gōuchén' },
  { id: 'qinglong', hanzi: '青龍', pinyin: 'qīnglóng' },
  { id: 'tiankong', hanzi: '天空', pinyin: 'tiānkōng' },
  { id: 'baihu', hanzi: '白虎', pinyin: 'báihǔ' },
  { id: 'taichang', hanzi: '太常', pinyin: 'tàicháng' },
  { id: 'xuanwu', hanzi: '玄武', pinyin: 'xuánwǔ' },
  { id: 'taiyin', hanzi: '太陰', pinyin: 'tàiyīn' },
  { id: 'tianhou', hanzi: '天后', pinyin: 'tiānhòu' },
];

/**
 * 寄宮 — the palace a stem lodges in.
 *
 * A stem has no palace of its own, so the board reads it at the branch it
 * lodges in: 甲寄寅, 乙寄辰, 丙戊寄巳, 丁己寄未, 庚寄申, 辛寄戌, 壬寄亥,
 * 癸寄丑. **This is not the 寄宮 of dunjia**, where the question is which
 * palace the centre is read at; the two words name two different detours.
 */
const LODGING: readonly number[] = [2, 4, 5, 7, 5, 7, 8, 10, 11, 1];

/** The stems lodged at each branch, by branch index. */
const LODGED: readonly (readonly Stem[])[] = BRANCHES.map((branch) =>
  STEMS.filter((stem) => LODGING[stem.index] === branch.index),
);

export function lodgingOf(stem: Stem): Branch {
  return BRANCHES[LODGING[stem.index] as number] as Branch;
}

/**
 * 遁干, by the decade of the day (旬遁): the stem that covers a branch, or
 * nothing over the two branches the decade leaves empty.
 */
export function coveringStem(day: Ganzhi, branch: Branch): Stem | undefined {
  return STEMS[(branch.index - decade(day).head.branch.index + 12) % 12];
}

/** Where the noble sits by day and by night, under each verse. */
const GUIREN: Record<LiurenOptions['guiren'], readonly (readonly [number, number])[]> = {
  // 甲戊庚牛羊, 乙己鼠猴鄉, 丙丁豬雞位, 壬癸蛇兔藏, 六辛逢馬虎 — by stem index,
  // day seat first.
  chou: [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [5, 3], [5, 3]],
  // The finer table, which stands 甲 apart and splits the pairs the verse
  // above keeps together.
  wei: [[7, 1], [8, 0], [9, 11], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [5, 3]],
};

/**
 * The names of the four lessons and the three transmissions.
 *
 * Positions, and Chinese ones, so they travel as names: 初傳 is chūchuán to
 * every reader and the catalog supplies the gloss beside it. They are here
 * rather than in a surface for the same reason `NIANMING_NAMES` is.
 */
export const COURSE_NAMES = [
  { hanzi: '一課', pinyin: 'yīkè' },
  { hanzi: '二課', pinyin: 'èrkè' },
  { hanzi: '三課', pinyin: 'sānkè' },
  { hanzi: '四課', pinyin: 'sìkè' },
] as const;

export const TRANSMISSION_NAMES = {
  chu: { hanzi: '初傳', pinyin: 'chūchuán' },
  zhong: { hanzi: '中傳', pinyin: 'zhōngchuán' },
  mo: { hanzi: '末傳', pinyin: 'mòchuán' },
} as const;

/** One of the four lessons (課). */
export interface Course {
  /** 一課 to 四課, as the tradition numbers them. */
  number: 1 | 2 | 3 | 4;
  /** The 天盤 branch standing over the ground. */
  upper: Branch;
  /** What it stands on: the day stem for 一課, a branch otherwise. */
  lower: Branch | Stem;
  /** True when `lower` is the day stem, which is read at its 寄宮. */
  lowerIsStem: boolean;
  general: General;
}

/** One of the three transmissions (傳). */
export interface Transmission {
  /** 初傳, 中傳, 末傳. */
  position: 'chu' | 'zhong' | 'mo';
  branch: Branch;
  general: General;
  /**
   * The stem covering the branch in the day's decade (遁干, by the 旬遁).
   *
   * Absent when the branch is one of the two the decade leaves out, which is
   * the same fact as `empty`.
   */
  hiddenStem?: Stem;
  /** 空亡 — the branch falls outside the day's decade. */
  empty: boolean;
}

/** Which of the 九宗門 drew the transmissions. */
export type LiurenRuleId =
  | 'zeike' | 'biyong' | 'shehai' | 'yaoke' | 'maoxing'
  | 'bieze' | 'bazhuan' | 'fuyin' | 'fanyin';

export const LIUREN_RULES: Record<LiurenRuleId, { hanzi: string; pinyin: string }> = {
  zeike: { hanzi: '賊剋', pinyin: 'zéikè' },
  biyong: { hanzi: '比用', pinyin: 'bǐyòng' },
  shehai: { hanzi: '涉害', pinyin: 'shèhài' },
  yaoke: { hanzi: '遙剋', pinyin: 'yáokè' },
  maoxing: { hanzi: '昴星', pinyin: 'mǎoxīng' },
  bieze: { hanzi: '別責', pinyin: 'biézé' },
  bazhuan: { hanzi: '八專', pinyin: 'bāzhuān' },
  fuyin: { hanzi: '伏吟', pinyin: 'fúyín' },
  fanyin: { hanzi: '返吟', pinyin: 'fǎnyín' },
};

/**
 * The named course (課體) the board turned out to be.
 *
 * A name of a shape, carried the way a `Pattern` is. Where the sources name a
 * shape in one word this reports it; where they disagree or where this engine
 * has no witness, it reports nothing rather than choosing.
 */
export type KetiId =
  | 'yuanshou' | 'zhongshen' | 'zhiyi' | 'shehai'
  | 'haoshi' | 'tanshe' | 'hushi' | 'dongshe'
  | 'bieze' | 'bazhuan' | 'ziren' | 'zixin' | 'duchuan' | 'wuyi' | 'jinglan';

export const KETI: Record<KetiId, { hanzi: string; pinyin: string }> = {
  yuanshou: { hanzi: '元首', pinyin: 'yuánshǒu' },
  zhongshen: { hanzi: '重審', pinyin: 'zhòngshěn' },
  zhiyi: { hanzi: '知一', pinyin: 'zhīyī' },
  shehai: { hanzi: '涉害', pinyin: 'shèhài' },
  haoshi: { hanzi: '蒿矢', pinyin: 'hāoshǐ' },
  tanshe: { hanzi: '彈射', pinyin: 'tánshè' },
  hushi: { hanzi: '虎視', pinyin: 'hǔshì' },
  dongshe: { hanzi: '冬蛇掩目', pinyin: 'dōngshéyǎnmù' },
  bieze: { hanzi: '別責', pinyin: 'biézé' },
  bazhuan: { hanzi: '八專', pinyin: 'bāzhuān' },
  ziren: { hanzi: '自任', pinyin: 'zìrèn' },
  zixin: { hanzi: '自信', pinyin: 'zìxìn' },
  duchuan: { hanzi: '杜傳', pinyin: 'dùchuán' },
  wuyi: { hanzi: '無依', pinyin: 'wúyī' },
  jinglan: { hanzi: '井欄', pinyin: 'jǐnglán' },
};

export interface LiurenBoard {
  /** The general of the month, and the branch the board was turned by. */
  yuejiang: Yuejiang;
  /** The day pillar the courses are read from. */
  day: Ganzhi;
  /** The branch of the hour the general was laid on. */
  hour: Branch;
  /**
   * The 天盤, by palace of the 地盤: `heaven[i]` stands over branch `i`.
   *
   * The 地盤 is not stored, because it is not a result: branch `i` is at
   * palace `i` and has been since before the board was turned.
   */
  heaven: readonly Branch[];
  /** The general over each palace of the 地盤, in the same order. */
  generals: readonly General[];
  /** Whether the noble was seated by its day or its night rule. */
  half: 'day' | 'night';
  /** The four lessons, 一課 first. */
  courses: readonly [Course, Course, Course, Course];
  /** The three transmissions, 初傳 first. */
  transmissions: readonly [Transmission, Transmission, Transmission];
  /** Which of the 九宗門 drew them. */
  rule: LiurenRuleId;
  /** The named course, where this engine has a witness for the name. */
  keti?: KetiId;
  options: LiurenOptions;
}

/** What a board is laid from. */
export interface LiurenRequest {
  term: SolarTermDefinition;
  day: Ganzhi;
  hour: Branch;
  /** The general the Sun's lodge seats: read, and needed, under `yuejiang: true` alone. */
  seated?: ReturnType<typeof sunGeneral>;
}

/** A resolved moment as a board takes it, the sky asked only where the options read it. */
export function liurenRequest(
  moment: Moment,
  options: LiurenOptions,
  context: EphemerisContext,
): LiurenRequest {
  return {
    term: moment.solarTerm.term,
    day: moment.pillars.day,
    hour: moment.hourBranch,
    ...(options.yuejiang === 'true' ? { seated: sunGeneral(moment.julianDayUT, context) } : {}),
  };
}

/**
 * Lays the board for a moment already resolved into pillars.
 *
 * It takes the term and the pillars rather than an instant, because those are
 * what the board is built from and this engine already computes them. Nothing
 * here reaches for an ephemeris: `liurenRequest` does, where an option asks.
 */
export function liurenBoard(
  request: LiurenRequest,
  options: LiurenOptions,
): LiurenBoard {
  // The noble as well as the day's cut, though both of the noble's verses are
  // computed: `GUIREN` is indexed by the value, so one nobody declared came
  // out as a missing row and a TypeError further down rather than as the
  // refusal it is.
  requireImplemented(LIUREN_PARAMETERS, options, 'zhouye', 'guiren', 'shehai', 'shehaiFrom', 'fanyin', 'fuyin');

  const yuejiang = yuejiangOf(request.term, options, request.seated);
  const { day, hour } = request;

  // 月將加時: the general is set on the palace of the hour, and the rest of
  // the branches follow it round. Every branch therefore stands a constant
  // step from where it lives, which is the one fact the whole board turns on.
  const step = (yuejiang.branch.index - hour.index + 12) % 12;
  const heavenAt = (palace: number): Branch =>
    BRANCHES[(palace + step + 12) % 12] as Branch;
  const palaceUnder = (branch: Branch): number => (branch.index - step + 12) % 12;

  const heaven = BRANCHES.map((_, palace) => heavenAt(palace));

  // The noble, and from it the other eleven. Its seat is a branch of the
  // 天盤; the palace that branch stands over decides which way the rest are
  // laid — forward from the six palaces that rise, backward from the six
  // that fall.
  const half: 'day' | 'night' = hour.index >= 3 && hour.index <= 8 ? 'day' : 'night';
  const seats = GUIREN[options.guiren][day.stem.index] as readonly [number, number];
  const nobleBranch = seats[half === 'day' ? 0 : 1];
  const noblePalace = palaceUnder(BRANCHES[nobleBranch] as Branch);
  const forward = noblePalace >= 11 || noblePalace <= 4;
  const generalOver = (branch: Branch): General => {
    const distance = forward
      ? (branch.index - nobleBranch + 12) % 12
      : (nobleBranch - branch.index + 12) % 12;
    return GENERALS[distance] as General;
  };
  const generals = heaven.map(generalOver);

  const courses = fourCourses(day, heavenAt, generalOver);
  const drawn = threeTransmissions({ options, day, hour, yuejiang, courses, heavenAt, palaceUnder });

  const { empty } = decade(day);
  const emptyBranches = new Set(empty.map((branch) => branch.index));
  const positions = ['chu', 'zhong', 'mo'] as const;
  const transmissions = drawn.branches.map((branch, index) => {
    const transmission: Transmission = {
      position: positions[index] as 'chu' | 'zhong' | 'mo',
      branch,
      general: generalOver(branch),
      empty: emptyBranches.has(branch.index),
    };
    const covering = coveringStem(day, branch);
    if (covering) transmission.hiddenStem = covering;
    return transmission;
  }) as unknown as readonly [Transmission, Transmission, Transmission];

  const board: LiurenBoard = {
    yuejiang,
    day,
    hour,
    heaven,
    generals,
    half,
    courses,
    transmissions,
    rule: drawn.rule,
    options,
  };
  if (drawn.keti) board.keti = drawn.keti;
  return board;
}

/**
 * The four lessons.
 *
 * 一課 stands the 天盤 over the stem's lodging; 二課 stands it over what 一課
 * found; 三課 and 四課 do the same from the day's branch. The board is read
 * from the stem's side and then from the branch's, which is why the person and
 * the matter are two pairs and not one.
 */
function fourCourses(
  day: Ganzhi,
  heavenAt: (palace: number) => Branch,
  generalOver: (branch: Branch) => General,
): readonly [Course, Course, Course, Course] {
  const lodging = lodgingOf(day.stem);
  const first = heavenAt(lodging.index);
  const second = heavenAt(first.index);
  const third = heavenAt(day.branch.index);
  const fourth = heavenAt(third.index);
  return [
    { number: 1, upper: first, lower: day.stem, lowerIsStem: true, general: generalOver(first) },
    { number: 2, upper: second, lower: first, lowerIsStem: false, general: generalOver(second) },
    { number: 3, upper: third, lower: day.branch, lowerIsStem: false, general: generalOver(third) },
    { number: 4, upper: fourth, lower: third, lowerIsStem: false, general: generalOver(fourth) },
  ];
}

interface Drawn {
  branches: readonly [Branch, Branch, Branch];
  rule: LiurenRuleId;
  keti?: KetiId;
}

interface Context {
  options: LiurenOptions;
  day: Ganzhi;
  hour: Branch;
  yuejiang: Yuejiang;
  courses: readonly [Course, Course, Course, Course];
  heavenAt: (palace: number) => Branch;
  palaceUnder: (branch: Branch) => number;
}

/**
 * The 九宗門, in the order they are tried.
 *
 * The order is the method. 賊剋 asks the plainest question — does anything on
 * this board control anything under it — and each rule below it exists because
 * the one above returned nothing or returned too much. The two degenerate
 * boards are taken first, because on them the ordinary question is malformed
 * rather than merely unanswered: when the 天盤 has not moved, or has moved
 * exactly half a turn, the four courses stop being four independent readings.
 */
function threeTransmissions(context: Context): Drawn {
  const { day, yuejiang, hour } = context;
  if (yuejiang.branch.index === hour.index) return fuyin(context);
  if ((yuejiang.branch.index - hour.index + 12) % 12 === 6) return fanyin(context);

  const byControl = zeike(context);
  if (byControl) return byControl;

  // 八專 comes in **before** the board is read at a distance, because its
  // condition is 「如無上下相剋」 and a 遙剋 is not a control between a course
  // and its ground — it is what the board is asked once no such control
  // exists. A day whose stem lodges where its branch already stands has fewer
  // than four distinct courses because of the day itself, and that fact is
  // settled before anything is looked for outside them.
  if (lodgingOf(day.stem).index === day.branch.index) return bazhuan(context);

  const distant = yaoke(context);
  if (distant) return distant;

  const distinct = new Set(context.courses.map((course) => `${course.upper.index}`));
  if (distinct.size === 3) return bieze(context);

  return maoxing(context);
}

/** Whether `a` controls `b`. */
const controls = (a: Element, b: Element): boolean => CONTROLS[a] === b;

/** The element a course stands on: a stem's own, or a branch's. */
const groundOf = (course: Course): Element => course.lower.element;

/**
 * 賊剋 — the first and plainest question.
 *
 * 「先取下賊上，無下賊上則取上剋下」. A lower controlling its upper is 賊 and
 * outranks an upper controlling its lower, which is 剋. One of either kind
 * settles the 初傳 outright: 重審 for the first, 元首 for the second. Several
 * of one kind is not a failure of the rule but its next clause, and goes to
 * 比用.
 */
function zeike(context: Context): Drawn | undefined {
  const robbed = context.courses.filter((course) => controls(groundOf(course), course.upper.element));
  const controlled = context.courses.filter((course) =>
    controls(course.upper.element, groundOf(course)),
  );

  const candidates = robbed.length > 0 ? robbed : controlled;
  if (candidates.length === 0) return undefined;

  if (candidates.length === 1) {
    const only = candidates[0] as Course;
    return {
      branches: chain(context, only.upper),
      rule: 'zeike',
      keti: robbed.length > 0 ? 'zhongshen' : 'yuanshou',
    };
  }
  return biyong(context, candidates, robbed.length > 0 ? 'zei' : 'ke');
}

/**
 * 比用 — several controls, and the day stem chooses between them.
 *
 * 「俱比則取比，不比則涉害」. The upper that shares the day stem's yin or yang
 * is the one taken; where that leaves one candidate the board is 知一, and
 * where it leaves none or several the question passes to 涉害.
 */
function biyong(context: Context, candidates: readonly Course[], kind: 'zei' | 'ke'): Drawn {
  const alike = candidates.filter((course) => course.upper.yang === context.day.stem.yang);
  if (alike.length === 1) {
    const only = alike[0] as Course;
    return { branches: chain(context, only.upper), rule: 'biyong', keti: 'zhiyi' };
  }
  return shehai(context, alike.length > 1 ? alike : candidates, kind);
}

/**
 * 涉害 — the deepest wading wins.
 *
 * Each candidate stands somewhere that is not its own palace, and the rule
 * counts what lies on its way home, walking the 地盤 forward. **What is
 * counted is settled by the texts, and they agree**: a palace's branch and
 * the stems lodged there both count (乙 at 辰, 戊 at 巳, 己 at 未), and the
 * control runs the way the candidate's own course runs — on a 下賊上 board
 * what controls the candidate, on an 上剋下 board what the candidate
 * controls. 《大六壬精解》's 今按 at p. 15 says so, and 《六壬大全》卷五's 庚子
 * case counts 午加庚 so. The home palace is where the count stops.
 *
 * **Which comes first is a school**, `shehai`. Under `palace` the candidates
 * are graded by where they stand — 見機 a 孟, then 察微 a 仲 — and nothing is
 * counted; under `depth` the count decides and the palaces break a tie; under
 * `depthDay` the count decides and no palace is asked. Whether the palace a
 * candidate stands on is counted is the second divergence, `shehaiFrom`, and
 * it is asked only where there is a count.
 *
 * A tie that survives is 綴瑕, 亦名復等: 「陽日取干上神，陰日取支上神」, the
 * stem's side on a yang day and the branch's on a yin one. Under `palace` two
 * candidates still stand on that side on the 返吟 of 戊辰 and of 戊戌, and the
 * one whose hour comes first in the day is taken: 《六壬經緯》卷之一, 「陽日干則取
 * 干兩課屬日中先見之時為初傳」. It gives 巳亥巳, as four works print it
 * (`docs/sources.md` § "The 720 boards, read in two works"). The texts that
 * count name the seat over the stem or the branch, the first lesson of its side.
 */
function shehai(context: Context, candidates: readonly Course[], kind: 'zei' | 'ke'): Drawn {
  const { shehai: order, shehaiFrom } = context.options;
  const first = order !== 'palace' && shehaiFrom === 'seat' ? 0 : 1;
  const counts = (element: Element, course: Course): boolean =>
    kind === 'zei' ? controls(element, course.upper.element) : controls(course.upper.element, element);

  const depth = (course: Course): number => {
    const from = context.palaceUnder(course.upper);
    const steps = (course.upper.index - from + 12) % 12;
    let harms = 0;
    for (let step = first; step < steps; step += 1) {
      const passed = (from + step) % 12;
      if (counts((BRANCHES[passed] as Branch).element, course)) harms += 1;
      for (const stem of LODGED[passed] as readonly Stem[]) if (counts(stem.element, course)) harms += 1;
    }
    return harms;
  };
  const grade = (course: Course): number => context.palaceUnder(course.upper) % 3;
  // 寅申巳亥 are 2 mod 3, 子午卯酉 0, 辰戌丑未 1.
  const byGrade = (pool: readonly Course[]): readonly Course[] => {
    for (const wanted of [2, 0]) {
      const at = pool.filter((course) => grade(course) === wanted);
      if (at.length > 0) return at;
    }
    return pool;
  };
  const deepest = (pool: readonly Course[]): readonly Course[] => {
    const most = Math.max(...pool.map(depth));
    return pool.filter((course) => depth(course) === most);
  };

  let pool: readonly Course[];
  if (order === 'palace') pool = byGrade(candidates);
  else if (order === 'depth') pool = byGrade(deepest(candidates));
  else pool = deepest(candidates);
  if (pool.length > 1) {
    const side = pool.filter((course) => (context.day.stem.yang ? course.number <= 2 : course.number >= 3));
    if (side.length > 0) pool = side;
  }
  const earliest = (first: Course, course: Course): Course =>
    course.upper.index < first.upper.index ? course : first;
  const chosen = order === 'palace' ? pool.reduce(earliest) : (pool[0] as Course);
  return { branches: chain(context, chosen.upper), rule: 'shehai', keti: 'shehai' };
}

/**
 * 遙剋 — nothing near, so the board is read at a distance.
 *
 * With no control anywhere among the four courses, the rule looks past the
 * ground each upper stands on and asks how it stands to the *day stem*. An
 * upper controlling the stem is 蒿矢, an arrow already loosed, and outranks
 * the stem controlling an upper, which is 彈射. Several of a kind are settled
 * by 比, as they are above.
 */
function yaoke(context: Context): Drawn | undefined {
  const stem = context.day.stem;
  const shooting = context.courses.filter((course) => controls(course.upper.element, stem.element));
  const shot = context.courses.filter((course) => controls(stem.element, course.upper.element));

  const candidates = shooting.length > 0 ? shooting : shot;
  if (candidates.length === 0) return undefined;

  const keti: KetiId = shooting.length > 0 ? 'haoshi' : 'tanshe';
  const alike = candidates.filter((course) => course.upper.yang === stem.yang);
  const chosen = (alike.length === 1 ? alike[0] : candidates[0]) as Course;
  return { branches: chain(context, chosen.upper), rule: 'yaoke', keti };
}

/**
 * 昴星 — nothing controls anything, near or far.
 *
 * The board has stopped answering, so the rule reads it at a fixed place
 * instead: 酉, the gate the tradition falls back to. A yang day takes what
 * stands over it — 虎視, the tiger looking out — and a yin day takes what it
 * stands on, 冬蛇掩目, the winter snake with its eyes covered. The two remaining
 * transmissions are the branch's seat and the stem's, in the order the day's
 * own polarity gives them.
 */
function maoxing(context: Context): Drawn {
  const { day, heavenAt, palaceUnder, courses } = context;
  const overStem = courses[0].upper;
  const overBranch = courses[2].upper;

  if (day.stem.yang) {
    const first = heavenAt(9);
    return { branches: [first, overBranch, overStem], rule: 'maoxing', keti: 'hushi' };
  }
  const first = BRANCHES[palaceUnder(BRANCHES[9] as Branch)] as Branch;
  return { branches: [first, overStem, overBranch], rule: 'maoxing', keti: 'dongshe' };
}

/**
 * 別責 — three courses where there should be four.
 *
 * A duplicate has collapsed the board, so the 初傳 is fetched from outside it:
 * a yang day takes what stands over the lodging of the stem its own stem pairs
 * with (甲己合, 乙庚合 …), a yin day takes the branch three places on from its
 * own, which is the near corner of its triangle. Both remaining transmissions
 * are the stem's seat, because the board has nothing else left to say.
 */
function bieze(context: Context): Drawn {
  const { day, heavenAt, courses } = context;
  const overStem = courses[0].upper;
  const first = day.stem.yang
    ? heavenAt(lodgingOf(STEMS[(day.stem.index + 5) % 10] as Stem).index)
    : (BRANCHES[(day.branch.index + 4) % 12] as Branch);
  return { branches: [first, overStem, overStem], rule: 'bieze', keti: 'bieze' };
}

/**
 * 八專 — the stem and the branch keep one palace.
 *
 * On the eight days whose stem lodges where its branch already is, the first
 * and third courses read the same place and the board cannot be four things.
 * A yang day counts three forward from what stands over the stem, a yin day
 * three back from the fourth course, and the rest is the stem's seat twice.
 */
function bazhuan(context: Context): Drawn {
  const { day, courses } = context;
  const overStem = courses[0].upper;
  const first = day.stem.yang
    ? (BRANCHES[(overStem.index + 2) % 12] as Branch)
    : (BRANCHES[(courses[3].upper.index - 2 + 12) % 12] as Branch);
  return { branches: [first, overStem, overStem], rule: 'bazhuan', keti: 'bazhuan' };
}

/**
 * 伏吟 — the 天盤 has not moved.
 *
 * When the general of the month falls on its own hour, every branch stands at
 * home and the board is silent. The rule reads the 刑 instead of the 剋: a
 * yang day opens at the stem's seat and a yin day at the branch's — 自任 and
 * 自信, the board taking its own word for it — and each transmission punishes
 * the one before it. A branch that punishes itself has nothing to hand on, and
 * the tradition sends the board to the branch's seat instead.
 */
function fuyin(context: Context): Drawn {
  const { day, courses } = context;
  const lodging = lodgingOf(day.stem);

  // A 伏吟 board can still show one control, and only one: the branches of the
  // second, third and fourth courses stand on themselves, so nothing there can
  // control anything. What is left is the first, the lodging over the stem —
  // and where it controls or is controlled, the board is answered by the
  // ordinary rule and named 杜傳 rather than for its own silence.
  const struck = courses.find(
    (course) =>
      controls(groundOf(course), course.upper.element) ||
      controls(course.upper.element, groundOf(course)),
  );

  const opening = struck ? struck.upper : day.stem.yang ? lodging : day.branch;
  const keti: KetiId = struck ? 'duchuan' : day.stem.yang ? 'ziren' : 'zixin';

  // Each transmission punishes the one before it. Two things break that chain.
  // For the first the verse has an answer: a branch that punishes itself hands
  // on nothing, so the board crosses to its other seat — 「若也自刑為發用，次傳
  // 顛倒日辰併」, the stem's if it was standing on the branch's and the
  // branch's if the stem's — and where the middle punishes itself in turn the
  // last is its opposite, 「次傳更復自刑者，冲取末傳不論刑」.
  //
  // The second is 《六壬大全》卷五's: a punishment that leads back to the opening
  // is no advance either, and is taken the same way. 「子卯兩刑，不復再傳，以子冲
  // 午為末傳」, said of 丁卯, 己卯 and 辛卯, the days it arises on.
  const other = opening.index === lodging.index ? day.branch : lodging;
  const punished = punishment(opening);
  // The six 乙 days are the one place where a struck opening punishes itself, and
  // `fuyin: chong` answers them by the 冲: 辰, 戌, 未.
  const crossed = struck && context.options.fuyin === 'chong' ? facing(opening) : other;
  const middle = punished.index === opening.index ? crossed : punished;

  const third = punishment(middle);
  const revisits = third.index === middle.index || third.index === opening.index;
  const last = revisits ? facing(middle) : third;

  return { branches: [opening, middle, last], rule: 'fuyin', keti };
}

/**
 * 返吟 — the 天盤 has turned exactly half.
 *
 * Every branch faces its opposite, and nothing stands where it belongs. Where
 * the board still shows a control the ordinary rule is applied to it and the
 * course is 無依 — 「返吟有尅亦為用」; where it shows none, the tradition puts
 * the 驛馬 in front and follows it with the branch's seat and the stem's.
 * What the last transmission is under a control is a school, `fanyin`.
 *
 * `kinliuren` defines a `fanyin` and never dispatches to it; `liuren-ts-lib`
 * lays the rule, and so do two printed tables of the 720 boards.
 *
 * The text checks it over its whole domain. 《六壬大全》卷一 does not
 * carry the formula 「返吟無剋以馬推」 this comment used to cite; it enumerates
 * instead — 「若知六日該無尅，丑未同干丁己辛，丑日登眀未太乙」 — and the six
 * days it names are the six this engine produces, opening on 亥 and 巳, which
 * are the 驛馬 of 丑 and of 未. Enumeration and derivation meet exactly.
 *
 * The 課體 is the verse's own: 「無尅别有井欄名」. 無親 is a second name for the
 * same board, in the 訂訛 of 《六壬大全》卷五. See `docs/sources.md`.
 */
function fanyin(context: Context): Drawn {
  const byControl = zeike(context);
  if (byControl) {
    const [first, middle, over] = byControl.branches;
    const punished = punishment(middle);
    const last =
      context.options.fanyin === 'shang'
        ? over
        : punished.index === middle.index
          ? facing(middle)
          : punished;
    return { branches: [first, middle, last], rule: 'fanyin', keti: 'wuyi' };
  }
  const { day, courses } = context;
  return {
    branches: [horseBranch(day.branch), courses[2].upper, courses[0].upper],
    rule: 'fanyin',
    keti: 'jinglan',
  };
}

/** The 冲 of a branch, six palaces off. */
function facing(branch: Branch): Branch {
  return BRANCHES[(branch.index + 6) % 12] as Branch;
}

function punishment(branch: Branch): Branch {
  return BRANCHES[PUNISHES[branch.index] as number] as Branch;
}

/**
 * The two transmissions that follow the first.
 *
 * Each is what stands over the one before it. The board is being read upward
 * twice, which is why the three are a chain and not three separate findings.
 */
function chain(context: Context, first: Branch): readonly [Branch, Branch, Branch] {
  const middle = context.heavenAt(first.index);
  return [first, middle, context.heavenAt(middle.index)];
}
