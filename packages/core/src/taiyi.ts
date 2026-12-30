import { GATES, type Gate } from './dunjia/plates.js';
import { PALACES, type Direction, type Palace, type PalaceId } from './dunjia/palaces.js';
import { VALENCE, type Valence } from './dunjia/patterns.js';
import type { EphemerisContext } from './ephemeris.js';
import { BRANCHES, dayGanzhi, ganzhiOf, hourGanzhi, yearGanzhi, type Branch, type Ganzhi } from './ganzhi.js';
import { ChartError } from './errors.js';
import { TAIYI_PARAMETERS, requireImplemented } from './parameters.js';
import { localDayNumber } from './lunar.js';
import { lastCrossingBefore, type Moment } from './pillars.js';
import { fromJulianDay, resolveTime, toJulianDay } from './time.js';
import type { Element } from './types.js';

/**
 * 太乙神數 — the third of the 三式, and the one whose subject is a year.
 *
 * Qi Men is asked a question and 八字 is laid on a birth. This board is laid
 * on neither: 太乙主天, and what it is a function of is the year the world is
 * standing in. Nobody's data enters it, which is why the section that shows it
 * can be linked and cached in public where a chart never can.
 *
 * Everything here comes from 《太乙金鏡式經》 (王希明, 唐, c. 730, 十卷,
 * 四庫全書本), read once for the domains of the gates and read again whole for
 * this. **The text states its own epoch and then checks it**, which is what
 * made this board possible at all: three 上元積年 appear in it, in three
 * different chapters and differing by millions, and all three are congruent
 * modulo 周紀法 三百六十 — the one residue every placement in the 歲計 reduces
 * by. The magnitude is unsettled and irrelevant; the board is not. See the
 * 太乙 section of `docs/sources.md`, where the figures are quoted and the
 * arithmetic is done.
 *
 * **What it refuses is what the received doctrine is mostly made of.** The
 * transmitted readings of this board are dynastic — wars, famines, mutations,
 * dated — which is the class this engine already declines, arriving in a
 * register where it is more dangerous rather than less. And it never says who
 * is 主 and who is 客: identifying host and guest is the first interpretive
 * act the system asks for, and it is the reader's, for the reason the 用神 is.
 * The board names positions and numbers and stops.
 */

/** The divergences of this board. See `docs/parameters.md`. */
export interface TaiyiOptions {
  /**
   * Which 上元積年 the count runs from.
   *
   * `jinjing` is 《太乙金鏡式經》's own, and the only one implemented: the text
   * hands down 一百九十三萬七千二百八十一 at 開元十二年甲子 (724 CE) and two
   * shorter reckonings beside it, and since all three agree modulo 360 they are
   * one epoch for this register. **So is 《太乙數統宗大全》's**, whose 公元基數
   * differs by an exact multiple of 360 and of 24 and therefore lays the
   * identical board: a second witness rather than a second value.
   *
   * And so is 《太乙淘金歌》's, which opens an 上元 at 泰定元年, 1324, in the one
   * manuscript read. 盧央 reports a copy that puts 太乙 in 九宮 where 《南齊書》
   * 卷一 has 四宮; no copy read does. A second value was declared for it until
   * 2026-12-24: `docs/sources.md` § "《太乙淘金歌》 and 《太乙遁局》".
   */
  epoch: 'jinjing';

  /**
   * Which register the board is laid in.
   *
   * `nianji` is the register of the year, which 卷二 assigns to the highest
   * subject — 「王者用嵗計」. **Its name is 歲計 in both witnesses**, which is
   * what the parameter carries; the identifier stays `nianji`, the name the
   * value shipped under and the one in modern circulation, because an
   * identifier is not renamed under a shared link.
   *
   * `riji` is the register of the day, and its board is a type of its own:
   * `TaiyiDayBoard`, laid by `taiyiDayBoard` on a date. It stands on the count
   * four works date alike, one 局 a day without a break, and on 卷一's constants
   * for none of it.
   *
   * `shiji` is the register of the hour: `TaiyiHourBoard`, laid by
   * `taiyiHourBoard` on a moment, and so on a place.
   *
   * 月計 is declared and refused on the user's word of 2026-10-11.
   * 卷一 prints the procedures of all three lower registers, its constants
   * damaged in the 四庫 copy and whole in a Ming manuscript; 《統宗》 states them
   * on its own calendar. See `docs/sources.md` § "《太乙金鏡式經》 in a second
   * copy" and § "《太乙淘金歌》 and 《太乙遁局》".
   */
  ji: 'nianji' | 'yueji' | 'riji' | 'shiji';

  /**
   * Where the counted year begins.
   *
   * It is upstream of everything here: the board is a function of a year, and
   * this is what decides which year an instant is in. `lichun` is the default
   * because the pillars beside it turn there, which is a convention: the
   * 金鏡 states no boundary of its own.
   *
   * `dongzhi` is the 《統宗》's. 卷二十 明太乙歲本論建子為正術 has 「今年子月
   * 自當為明年」, and 卷二 counts its 積年 from one 天正冬至 to the next, so a
   * year of that count opens at the winter solstice before the civil year of
   * its number. Between that solstice and 立春 the two values lay different
   * boards for one instant, and the 太歲 of a `dongzhi` board is then a year
   * ahead of a year pillar cut at 立春.
   *
   * `chunjie` is declared and refused. See `taiyiYearAt`, which is where the
   * option bites: a board laid on a named year is the same board under any
   * of them, and carries the one it was asked under.
   */
  yearBoundary: 'lichun' | 'dongzhi' | 'chunjie';

  /**
   * Whose bodies the condition 格 is marked for.
   *
   * 《太乙金鏡式經》 names one party: 「客目大小將與太乙對宫為格」, the guest's
   * eye and the guest's two generals. `zhuke` marks the host's two generals
   * as well, which is the 《統宗》's reading as 盧央 reproduces it — his board
   * for 124 has 「主大將居九宮，又與太乙相格」.
   */
  geHost: 'ke' | 'zhuke';

  /**
   * What makes a 格: the palace facing 太乙, or a 沖 of branches as well.
   *
   * `gong` is the 金鏡's, the palace across the board. `chong` is the 統宗's
   * as 盧央's board for 940 shows it, 始擊 in 辰 against a 太乙 in 乾 because
   * 「乾宮居戌亥」. Declared and refused: one board is not a rule, and which
   * seats and which bodies it reaches is not stated.
   */
  geChong: 'gong' | 'chong';

  /**
   * What 文昌 standing in 太乙's own palace is called.
   *
   * One arrangement and three names: 囚 in the 金鏡, 「文昌將并主客大小四將，
   * 俱與太乙同宫」; 關 for 樂產, 「文昌與太乙同宮為關」; 掩 in the 統宗's 釋掩,
   * 「文昌加太乙為掩」. The 統宗 carries all three — 囚 as the name of the
   * whole, 關 where its own list sorts the conditions — so it is a holder of
   * each and the 金鏡 of one. The board does not move; the condition it is
   * filed under does.
   */
  wenchangTaiyi: 'qiu' | 'guan' | 'yan';

  /**
   * How the eye of the 大遊 is counted.
   *
   * Both works walk it from 天道 over the sixteen gods with 乾 and 坤 taken
   * twice, and both reduce a 積年 by eighteen last. They part on the count
   * before that. `jinjing` is the 金鏡's, 卷五 推大遊天目所在法: 「置上元以來
   * 積年，以天目元法七十二去之，不盡以天目周法十八去之」. `tongzong` is the
   * 《統宗》's, 卷十一 明大遊天目所主術: 「置上元甲子至所求積年加盈差二百一十六，
   * 以大遊天目大周法一百八十八法除之，不盡以小周法十八去之」. The two put the eye
   * on one seat in one year in nine, and neither work dates a seat.
   */
  dayouEye: 'jinjing' | 'tongzong';

  /**
   * Under `ji: riji`, which table the days between the solstices are read in.
   *
   * `solstice` turns to the 陰 table on the day after 夏至 and back on the day
   * after 冬至, as 《太乙遁局》 dates it: 「閏五月初一日庚寅，接用陰二十七局」.
   * `yang` keeps the 陽 table all year: 「惟時計夏至後用陰局」, 《統宗》卷三, and
   * the days 《太乙金鏡式經》 and 《太乙淘金歌》 date in the other half are drawn
   * on it. The number of the 局 is the same under both.
   */
  dayTable: 'solstice' | 'yang';
}

export const DEFAULT_TAIYI_OPTIONS: TaiyiOptions = Object.freeze({
  epoch: 'jinjing',
  ji: 'nianji',
  yearBoundary: 'lichun',
  geHost: 'ke',
  geChong: 'gong',
  wenchangTaiyi: 'qiu',
  dayouEye: 'jinjing',
  dayTable: 'solstice',
});

/**
 * The year the epoch is anchored on: 大唐開元十二年甲子, 724 CE.
 *
 * 「自上元混沌甲子之嵗至今大唐開元十二年甲子嵗積得一百九十三萬七千二百八十
 * 一筭」, and then the line that makes the figure usable at all: 「上考往古每
 * 年减一筭，下檢將来每年加一筭」.
 */
const ANCHOR_YEAR = 724;

/**
 * The counts the text anchors at 開元十二年, each with its own 上元.
 *
 * They are not one number scaled: 卷一's is the count the 歲計 proper runs on,
 * 卷四's 小遊 count and 卷五's 五福, 大遊 and 三基 counts each come from a
 * different epoch, and the text states each separately. Every one of them is
 * quoted in `docs/sources.md`.
 */
const ACCUMULATED_AT_ANCHOR = {
  /** 卷一 推上元積年. 卷三's 三萬一筭 and 卷一's 四萬八百一筭 agree with it mod 360. */
  taiyi: 1_937_281,
  /** 卷四 推三門具不具, 「與小遊同」 — and 卷五's 小遊 count, 三千三百六十一. */
  xiaoyou: 3_361,
  /** 卷五 推五福太乙法 and 推大遊太乙, both 一萬三千三百三十一. */
  wufu: 13_331,
  /** 卷五 推積年法, 二十八萬五千一十一 — with 六百十一 from 漢安帝元初甲寅 beside it. */
  sanji: 285_011,
} as const;

/* ── The eight palaces, in this board's own numbering ─────────────────── */

/**
 * 太乙式九宮 — the palaces, which are **not** numbered as the 洛書 numbers them.
 *
 * 卷二: 「黄帝又命風后為太乙式，九宫皆差一位」, and the text gives the whole
 * map — 「一宫在乾…二宫在離…三宫在艮…四宫在震…六宫在兑…七宫在坤…八宫在坎…
 * 九宫在巽」. Each number has moved one seat anticlockwise from where the 洛書
 * puts it, so that 一 reaches 乾: 「所以差一宫以就乾位」.
 *
 * This is the first thing to hold on to when reading this board beside a Qi
 * Men chart, because the two figures look identical and agree nowhere. 一宮
 * here is the north-west, not the north; 九宮 is the south-east, not the
 * south. A reader who carries the chart's numbering across gets every palace
 * wrong by one seat and no output anywhere will contradict them.
 */
export interface TaiyiPalace {
  /** The number this board counts with, 1 to 9. 太乙 never enters 5. */
  number: number;
  /** Toneless pinyin of the trigram, as in a chart. */
  id: PalaceId;
  hanzi: string;
  /** The trigram said aloud, e.g. `qián`. */
  pinyin: string;
  /** The trigram drawn, e.g. ☰. Absent for the centre, which is not one. */
  symbol?: string;
  /** Compass direction. The centre has none. */
  direction: Direction | null;
}

/**
 * The map 卷二 gives, and the whole of what this board changes: which trigram
 * each number reaches. What 乾 is called, how it is said and which way it
 * faces are the same facts a chart reads, so they are taken from `PALACES`
 * rather than written down a second time — the number is the difference, and
 * a second copy of the other three would be three ways to drift apart from a
 * table that is not in dispute.
 */
const TAIYI_TRIGRAMS: readonly PalaceId[] = [
  'qian', 'li', 'gen', 'zhen', 'zhong', 'dui', 'kun', 'kan', 'xun',
];

export const TAIYI_PALACES: readonly TaiyiPalace[] = TAIYI_TRIGRAMS.map((id, index) => {
  const { hanzi, pinyin, symbol, direction } = PALACES.find((one) => one.id === id) as Palace;
  return { number: index + 1, id, hanzi, pinyin, ...(symbol ? { symbol } : {}), direction };
});

export function taiyiPalace(number: number): TaiyiPalace {
  const found = TAIYI_PALACES.find((candidate) => candidate.number === number);
  if (!found) throw new Error(`no taiyi palace numbered ${number}`);
  return found;
}

/**
 * The order 太乙 walks: 「命起一宫，順行八宫，不遊中五」.
 *
 * The numbers in order, not the compass in order — 卷三's 立成 of seventy-two
 * settles it, giving 太乙 in 一宮 for 局 1 to 3, 二宮 for 4 to 6 and so on to
 * 九宮 at 22 to 24. The walk therefore zigzags across the board exactly as
 * 順飛 does in dunjia, and 不遊中五 is what makes it eight and not nine.
 */
const WALK: readonly number[] = [1, 2, 3, 4, 6, 7, 8, 9];

/**
 * The same eight in compass order, clockwise from 乾.
 *
 * 卷一: 「順歴乾坎艮震四卦八宫」 for the yang half and 「巽離坤兑」 for the
 * yin. It is the ring the sixteen gods are seated on, and the ring the 參將
 * is found on.
 */
const RING: readonly number[] = [1, 8, 3, 4, 9, 2, 7, 6];

/**
 * 陽宮 and 陰宮: 卷二, 「八三四九為陽，二七六一為隂」.
 *
 * A flat property of the palace, repeated identically in 卷五 and 卷六 — and
 * not a verdict, though every use the text puts it to is one.
 */
const YANG_PALACES: readonly number[] = [3, 4, 8, 9];

/* ── The sixteen gods ─────────────────────────────────────────────────── */

export type TaiyiGodId =
  | 'dizhu' | 'yangde' | 'hede' | 'lushen'
  | 'gaocong' | 'taiyang' | 'taijiong' | 'taishen'
  | 'dawei' | 'tiandao' | 'dawu' | 'wude'
  | 'taicu' | 'yinzhu' | 'yinde' | 'dayi';

/**
 * 十六神 — the ring the whole board is read on.
 *
 * Twelve branches and the four corner trigrams, each under a name of its own,
 * and 卷二 推十六神所主法 gives all sixteen with the reason for each name:
 * 「子神曰地主…丑神曰陽徳…艮神曰和徳…」 down to 「亥神曰大義」. Eight of
 * them sit at a palace (正宮) and eight sit between palaces (間神), and that
 * difference is not decoration — it decides what a count opens on.
 *
 * The element is the seat's own. 卷六 states it for thirteen of the sixteen
 * in one passage — 「假今髙叢木，以吕申、大炅同類為旺；以大義、地主為相；
 * 武徳、太蔟為死；和徳、大武、太陽、天道為囚；大神、大威為休」 — and every
 * one of them is the element of the branch or trigram it stands on, so the
 * remaining three follow rather than being guessed at.
 */
export interface TaiyiGod {
  id: TaiyiGodId;
  hanzi: string;
  /** The name said aloud, e.g. `dìzhǔ`. */
  pinyin: string;
  /** Where it sits: a branch, or a corner trigram. */
  seat: { kind: 'branch'; branch: Branch } | { kind: 'trigram'; palace: TaiyiPalace };
  /** The palace it stands at, or `undefined` for the eight 間神. */
  palace?: number;
  element: Element;
}

/**
 * The sixteen seats, clockwise from 子.
 *
 * The array index *is* the seat, and everything on this board is counted by
 * stepping it: the gods, the palaces, the counts, and every adjacency the
 * named conditions test.
 */
const SEATS: readonly {
  id: TaiyiGodId;
  hanzi: string;
  pinyin: string;
  branch?: number;
  palace?: number;
  element: Element;
}[] = [
  { id: 'dizhu', hanzi: '地主', pinyin: 'dìzhǔ', branch: 0, palace: 8, element: 'shui' },
  { id: 'yangde', hanzi: '陽德', pinyin: 'yángdé', branch: 1, element: 'tu' },
  { id: 'hede', hanzi: '和德', pinyin: 'hédé', palace: 3, element: 'tu' },
  { id: 'lushen', hanzi: '呂申', pinyin: 'lǚshēn', branch: 2, element: 'mu' },
  { id: 'gaocong', hanzi: '高叢', pinyin: 'gāocóng', branch: 3, palace: 4, element: 'mu' },
  { id: 'taiyang', hanzi: '太陽', pinyin: 'tàiyáng', branch: 4, element: 'tu' },
  { id: 'taijiong', hanzi: '太炅', pinyin: 'tàijiǒng', palace: 9, element: 'mu' },
  { id: 'taishen', hanzi: '太神', pinyin: 'tàishén', branch: 5, element: 'huo' },
  { id: 'dawei', hanzi: '大威', pinyin: 'dàwēi', branch: 6, palace: 2, element: 'huo' },
  { id: 'tiandao', hanzi: '天道', pinyin: 'tiāndào', branch: 7, element: 'tu' },
  { id: 'dawu', hanzi: '大武', pinyin: 'dàwǔ', palace: 7, element: 'tu' },
  { id: 'wude', hanzi: '武德', pinyin: 'wǔdé', branch: 8, element: 'jin' },
  { id: 'taicu', hanzi: '太蔟', pinyin: 'tàicù', branch: 9, palace: 6, element: 'jin' },
  { id: 'yinzhu', hanzi: '陰主', pinyin: 'yīnzhǔ', branch: 10, element: 'tu' },
  { id: 'yinde', hanzi: '陰德', pinyin: 'yīndé', palace: 1, element: 'jin' },
  { id: 'dayi', hanzi: '大義', pinyin: 'dàyì', branch: 11, element: 'shui' },
];

/** Which seat a branch takes on the ring of sixteen. */
const BRANCH_SEAT: readonly number[] = [0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15];

export const TAIYI_GODS: readonly TaiyiGod[] = SEATS.map((_, index) => buildGod(index));

/**
 * The god on a seat, which is the ring counted in either direction.
 *
 * Every walk on this board overshoots sixteen or steps back past nought, so
 * the modulo is here rather than at each of them. The sixteen themselves are
 * built once: a god is a name and a seat, identical at every year, and one
 * that arrived freshly allocated could not be compared by identity with the
 * one the board is carrying.
 */
function godAt(index: number): TaiyiGod {
  return TAIYI_GODS[((index % 16) + 16) % 16] as TaiyiGod;
}

function buildGod(index: number): TaiyiGod {
  const seat = SEATS[index] as (typeof SEATS)[number];
  const { id, hanzi, pinyin, element, palace } = seat;
  const where =
    seat.branch === undefined
      ? ({ kind: 'trigram', palace: taiyiPalace(palace as number) } as const)
      : ({ kind: 'branch', branch: BRANCHES[seat.branch] as Branch } as const);
  return palace === undefined
    ? { id, hanzi, pinyin, seat: where, element }
    : { id, hanzi, pinyin, seat: where, palace, element };
}

/** Where each of the sixteen sits, and which of the nine sits where. */
const GOD_SEAT = Object.fromEntries(SEATS.map((seat, index) => [seat.id, index])) as Record<
  TaiyiGodId,
  number
>;
const PALACE_SEAT = new Map(
  SEATS.flatMap((seat, index) => (seat.palace === undefined ? [] : [[seat.palace, index] as const])),
);

/** The seat a god occupies, which is its index in the ring of sixteen. */
function seatOf(god: TaiyiGod): number {
  return GOD_SEAT[god.id];
}

/** The seat a palace occupies on the same ring. Eight of the sixteen are these. */
function seatOfPalace(palace: number): number {
  const seat = PALACE_SEAT.get(palace);
  if (seat === undefined) throw new Error(`palace ${palace} has no seat on the ring of sixteen`);
  return seat;
}

/* ── The board ────────────────────────────────────────────────────────── */

/** A body that walks the palaces, with how far into its palace it stands. */
export interface TaiyiStation {
  palace: TaiyiPalace;
  /** Years elapsed in this palace, counted inclusively — 入宮以來年數. */
  year: number;
}

/**
 * 陰陽和不和 — whether a count agrees with the seat its eye stands on.
 *
 * 張良經's test, as 《太乙金鏡式經》卷二 推陰陽和不和 quotes it and 《太乙數統宗
 * 大全》卷六 repeats it: 「下目立正宫為陽，立間神為隂，立陽筭得竒為重陽，立隂
 * 筭得偶為重隂，則不和…若在陽筭得偶，隂筭得竒，為隂陽和」. An eye on one of
 * the eight palace seats is 陽 and one between them is 陰; an odd count from
 * the first doubles the 陽, an even count from the second doubles the 陰, and
 * the two crossed pairings are 和.
 *
 * **It is this test and neither of the two the sources set beside it.** The
 * same passage reads a count against 太乙's own palace without saying which
 * count, and 王希明's lists class a count by its digits and stand differently
 * in every print read. Both are in `docs/sources.md` and neither is here.
 *
 * An identifier and a name, with no `valence`: the passage says 「和則吉」 of
 * the pairing, and what a count that is not 和 portends is the reader's.
 */
export type TaiyiAccordId = 'he' | 'chongyang' | 'chongyin';

export interface TaiyiAccord {
  id: TaiyiAccordId;
  hanzi: string;
  /** The name said aloud, e.g. `chóngyáng`. */
  pinyin: string;
}

export const TAIYI_ACCORDS: Readonly<Record<TaiyiAccordId, TaiyiAccord>> = Object.freeze({
  he: { id: 'he', hanzi: '和', pinyin: 'hé' },
  chongyang: { id: 'chongyang', hanzi: '重陽', pinyin: 'chóngyáng' },
  chongyin: { id: 'chongyin', hanzi: '重陰', pinyin: 'chóngyīn' },
});

/** One of the two parties: a count, and the two generals it seats. */
export interface TaiyiSide {
  /** 主算 or 客算 — the number the whole board exists to produce. */
  count: number;
  /** Which god the count was taken from: 文昌 for the host, 始擊 for the guest. */
  from: TaiyiGod;
  /** 大將, the palace the count reduces to. */
  general: TaiyiPalace;
  /**
   * 參將 — the 大將's palace number times three, the tens dropped.
   *
   * On the ring of eight that is a quarter turn clockwise, which is how this
   * engine first had it: 《太乙金鏡式經》 never states the step, and fourteen
   * worked instances in 卷一, 卷六 and 卷九 put it a quarter turn on without
   * exception. 《太乙統宗大全》 states it — 大將宮數 × 3 mod 10 — and the two
   * are one rule on all eight seats.
   *
   * **Where they parted was the centre, and the stated rule answers there.**
   * A count ending in five seats the 大將 in 五宮, which stands on no ring, and
   * no board of 《金鏡》 reaches that case; ×3 mod 10 gives five again, and both
   * of the boards the second witness works that reach it seat the 參將 beside
   * its 大將 and call the standing 杜塞 — the generals shut into the one palace
   * neither 太乙 nor either eye can enter. So the field is always present.
   * The standing is in `patterns` as 杜, which is the 統宗's own word for it:
   * its 立成 of 卷三十一 writes 杜 where the generals of such a count stand.
   */
  assistant: TaiyiPalace;
  /** 和, 重陽 or 重陰 — the count against the seat of the eye it was taken from. */
  accord: TaiyiAccord;
}

/** A body seated on the twelve 邦, which are the branches from 戌. */
export interface TaiyiFief {
  branch: Branch;
  /** Years elapsed in this fief, counted inclusively. */
  year: number;
  /**
   * How many years a fief lasts for this base — thirty, three, or one.
   *
   * Carried beside the count rather than left to the reader, because the count
   * alone is unreadable and reads as though it were readable. 卷五 gives the
   * three bases three different periods over the same ring of twelve, so 民基
   * standing at 1 is not a base that has just begun: it is a base that moves
   * every year and can never say anything else. Printed as `1/1`, the figure
   * says so; printed as `1` beside a sovereign at `23`, it was read as two
   * structures newly started under an old one, which is a fact nobody
   * computed.
   */
  period: number;
}

export type TaiyiPatternId = 'yan' | 'ji' | 'po' | 'qiu' | 'guan' | 'ge' | 'dui' | 'du';

/**
 * A condition the board has fallen into.
 *
 * Each is checkable off the placements — that the 始擊 stands in 太乙's palace
 * is something anyone can verify — and each is named and weighed in one line
 * of 卷三, which is why the fortune travels with it exactly as `Pattern`'s
 * does. Seven here are the seven 卷三 states as relations between the bodies
 * this engine places. The eighth, 杜, is the 《統宗》's: the word its 立成 of
 * 卷三十一 writes where both generals of one party stand in the centre, with
 * no fortune and no sentence. 四郭固, 四郭杜, 執提 and 提挾 are stated there
 * too and are not computed: each needs the three gates and the five generals
 * read together, and the text's account of them turns on which party is which
 * — which is the question this board does not ask.
 */
export interface TaiyiPattern {
  id: TaiyiPatternId;
  hanzi: string;
  /** The name said aloud, e.g. `yǎn`. */
  pinyin: string;
  /**
   * 吉 or 凶, as 卷三 hands it down: 凶, wherever it gives one outright.
   *
   * Absent on 杜, which no source read weighs: the 統宗 marks the standing in
   * a table and says nothing of it, and a fortune supplied here would be this
   * engine's. Absent too on 掩 over the host's 大將, which 卷三 calls 吉 or 凶 as
   * the host's count is 和 or not, without saying by which test.
   */
  valence?: Valence;
  /**
   * What 卷三 says the condition **is**, in its own words — where it says it.
   *
   * Quoted, never paraphrased and never this engine's. It travels for the
   * reason `valence` travels and is the sentence that earns it: 掩 *is*
   * 掩襲刼殺之義. The omens the chapter puts around it stay out, and 對 has no
   * such sentence at all and so has no `meaning`. See `PATTERNS`.
   */
  meaning?: string;
  /** Which body fell into it. */
  subject: TaiyiPatternSubject;
  /** The other body, where the condition is a meeting of two: 關, 杜, and 掩 over the host's 大將. */
  partner?: TaiyiPatternSubject;
  /** Where, when the condition names a palace. */
  palace?: number;
  /**
   * Which of the named kinds, where 卷三 distinguishes them.
   *
   * 前 and 後 are ahead of and behind 太乙 on the ring, and 辰 and 宮 are the
   * two distances the text separates: 「宫迫災㣲緩，辰迫災急疾」.
   */
  kind?: 'qianchen' | 'houchen' | 'qiangong' | 'hougong';
}

export type TaiyiPatternSubject =
  | 'wenchang' | 'shiji'
  | 'hostGeneral' | 'hostAssistant'
  | 'guestGeneral' | 'guestAssistant';

export interface TaiyiBoard {
  /** The year the board is laid on, in astronomical numbering. */
  year: number;
  /** 太歲 — the pillar of the year, read out of the count itself. */
  sui: Ganzhi;
  /** 上元積年 — how far into each of the text's counts this year stands. */
  accumulated: Record<keyof typeof ACCUMULATED_AT_ANCHOR, number>;
  /**
   * 入六紀 — which of the six 紀 the year stands in, and how far into it.
   *
   * Named for the 紀 and not for `options.ji`, which is a different word: this
   * is one of the six sixties a 周紀 is cut into, and that is which register
   * the board is laid in. 卷二 推帝王年紀法 lists twenty-six datable 甲子
   * years against this number, which is the longest check the text offers.
   */
  liuji: { number: number; year: number };
  /**
   * 入元 — which of the five 元 the year stands in, and the year that heads it.
   *
   * The same count cut the other way: 「先以周紀法三百六十去之，餘以七十二約之，
   * 不盡為入元局數也」, 卷三 五子元積年立成法. The quotient is the 元 and the
   * remainder the 局, so five 元 of seventy-two fill a 周紀, and each is named
   * for the year it opens on — 甲子, 丙子, 戊子, 庚子, 壬子, the 五子元 of the
   * heading. Both witnesses address a board by the two together, 「第五壬子元
   * 五十八局」.
   */
  yuan: { number: number; head: Ganzhi };
  /** 局 — the row of the 立成 of seventy-two this year falls on. */
  ju: number;
  /** 太乙 itself, which is also the 小遊: 卷五 says so and the counts agree. */
  taiyi: TaiyiStation;
  /** Whether that palace is one of 八三四九 or one of 二七六一. */
  yang: boolean;
  /** 文昌, the 下目, which is 主's. */
  wenchang: TaiyiGod;
  /** 始擊, the 上目, which is 客's. */
  shiji: TaiyiGod;
  /**
   * The sixteen, in ring order from 子.
   *
   * A constant of the board rather than a result of the year, and carried in
   * the output all the same: it is the ring everything else here is seated on,
   * so a board that travelled without it would be a set of names with no
   * figure — and `packages/plate`, which may not reach into the engine, would
   * have to keep a second copy of the seats to draw one.
   */
  gods: readonly TaiyiGod[];
  /** 計神. */
  jishen: Branch;
  /** 合神, the 六合 of the 太歲. */
  heshen: Branch;
  /** 主: the count taken from 文昌, and its two generals. */
  host: TaiyiSide;
  /** 客: the count taken from 始擊, and its two generals. */
  guest: TaiyiSide;
  /**
   * 定計目 and 定算 — the 《太乙數統宗大全》's third eye and third count.
   *
   * 卷四 求四計定計目計大計參所在術 states it under 「淘金訣法」 and works it for
   * 崇禎甲戌: count from the 合神 to 文昌, inclusive, on the ring of sixteen —
   * 「順所在文昌得十一」 — and that many seats on from the 太歲 is the eye,
   * 「以加太歲神位順數至巳為定計目」; then count from it to 太乙's palace as 主算
   * and 客算 are counted, 「又算至太乙前得三十二算」. The 金鏡 has no third
   * count. Held to the work's 144 drawn boards, 卷三十二–三十五, it seats the
   * eye of 134 and gives the count of 118; `docs/sources.md` says where the
   * rest part.
   *
   * Its two generals are seated as the host's and the guest's are, off the
   * units and ×3 mod 10. The leaf reads its own case otherwise — 三十二 to
   * 「計大將在三宮」, the tens — and the boards do not: 133 of the 144 draw
   * 定大 and 定參 where the units put them, and ten of the other eleven where
   * the units of the 定算 *they* print put them.
   */
  ding: { eye: TaiyiGod; count: number; general: TaiyiPalace; assistant: TaiyiPalace };
  /** 八門直使 — one gate every thirty years, and how far into it. */
  gate: { gate: Gate; year: number };
  /** 三基 — 君基, 臣基, 民基, on the twelve fiefs from 戌. */
  sanji: { jun: TaiyiFief; chen: TaiyiFief; min: TaiyiFief };
  /** 五福太乙 — one of five named palaces, forty-five years each. */
  wufu: { palace: TaiyiWufuPalace; year: number };
  /** 大遊太乙, with the 天目 of its own count. */
  dayou: { station: TaiyiStation; wenchang: TaiyiGod };
  /** Every condition the board has fallen into. Nothing here is ranked. */
  patterns: TaiyiPattern[];
  options: TaiyiOptions;
}

/**
 * The board of a day, 日計: a type of its own beside the board of a year.
 *
 * It holds what the works that lay it draw. Every 局 of 《太乙遁局》 is a page
 * with 太乙, 計神, the two eyes, the two counts and their four generals; the
 * 合神, the 定目 and the 定算 are the 《統宗》's, whose 卷四 states them of the
 * four 計 together.
 *
 * **The 八門直使, the 三基, the 五福 and the 大遊 are not on it.** They walk
 * periods of 240, 225, 288 and 360 from a first year each text dates. For the
 * day the works date the 局, which settles the count after 360 and no further,
 * and the figures they give for the whole of it do not agree.
 *
 * `taiyi.year`, `liuji.year` and the rest of the names shared with the year's
 * board count days here, the unit of the register.
 */
export interface TaiyiDayBoard
  extends Omit<TaiyiBoard, 'year' | 'sui' | 'accumulated' | 'gate' | 'sanji' | 'wufu' | 'dayou'> {
  /** The civil date the board is laid on, `YYYY-MM-DD`, Gregorian. */
  date: string;
  /** The pair of that day, read out of the count itself. */
  day: Ganzhi;
  /** 陽遁 from the day after the winter solstice, 陰遁 from the day after the summer one. */
  dun: 'yang' | 'yin';
}

/**
 * The board of an hour, 時計: what the day's holds, laid on a double hour.
 *
 * `taiyi.year`, `liuji.year` and the rest of the names shared with the year's
 * board count double hours here. The instant and the place are the moment's,
 * which travels beside the board as it does beside every board of an hour.
 */
export interface TaiyiHourBoard extends Omit<TaiyiDayBoard, 'date'> {
  /** The pair of the hour, which is what the count is read against. */
  hour: Ganzhi;
}

/** A board of any register this engine lays. */
export type AnyTaiyiBoard = TaiyiBoard | TaiyiDayBoard | TaiyiHourBoard;

/** Whether a board is the day's. */
export function isTaiyiDay(board: AnyTaiyiBoard): board is TaiyiDayBoard {
  return 'date' in board;
}

/** Whether a board is the hour's. */
export function isTaiyiHour(board: AnyTaiyiBoard): board is TaiyiHourBoard {
  return 'hour' in board;
}

/**
 * 五福太乙's five stations, which are named palaces rather than numbers.
 *
 * 卷五: 「其一曰黄秘宫，在西河之乾地，西北方也；其二曰黄始宫，在遼東之艮
 * 地…其三曰黄室宫，在東吴之巽地…其四曰黄庭宫，在西蜀之坤地…其五曰𤣥師宫，
 * 在京都洛陽之地，中原也」. Four corners and the centre, forty-five years
 * each, two hundred and twenty-five to the circuit.
 */
export interface TaiyiWufuPalace {
  id: 'huangmi' | 'huangshi3' | 'huangshi4' | 'huangting' | 'xuanshi';
  hanzi: string;
  pinyin: string;
  palace: TaiyiPalace;
}

export const TAIYI_WUFU_PALACES: readonly TaiyiWufuPalace[] = [
  { id: 'huangmi', hanzi: '黃祕宮', pinyin: 'huángmìgōng', palace: taiyiPalace(1) },
  { id: 'huangshi3', hanzi: '黃始宮', pinyin: 'huángshǐgōng', palace: taiyiPalace(3) },
  { id: 'huangshi4', hanzi: '黃室宮', pinyin: 'huángshìgōng', palace: taiyiPalace(9) },
  { id: 'huangting', hanzi: '黃庭宮', pinyin: 'huángtínggōng', palace: taiyiPalace(7) },
  { id: 'xuanshi', hanzi: '玄師宮', pinyin: 'xuánshīgōng', palace: taiyiPalace(5) },
];

/**
 * The gates in the order the 直使 walks them.
 *
 * 卷一: 「命起開門，次休生，左行八門，周而復始」, which is the compass ring
 * from 乾 — 乾開, 坎休, 艮生, 震傷, 巽杜, 離景, 坤死, 兌驚, the same eight
 * seats 卷二 推八門所主法 gives. Thirty years each.
 */
const GATE_ORDER: readonly Gate[] = (
  ['kaimen', 'xiumen', 'shengmen', 'shangmen', 'dumen', 'jing3men', 'simen', 'jing1men'] as const
).map((id) => GATES.find((gate) => gate.id === id) as Gate);

/* ── Casting ──────────────────────────────────────────────────────────── */

/**
 * Lays the 歲計 board for a year.
 *
 * The year is the whole of the input. There is no place, no hour and nobody's
 * date of birth in it, which is what lets the section that shows it be cached
 * in public — the board of 2026 is the same board for everybody standing in
 * 2026.
 */
export function taiyiBoard(request: { year: number }, options: TaiyiOptions): TaiyiBoard {
  // The boundary is refused here as well as in `taiyiYearAt`, though the year
  // arrives already decided and this function never cuts one: a board carries
  // the options that produced it, and one that recorded a boundary nothing
  // here can compute would be a board saying it was cut somewhere it was not.
  requireImplemented(
    TAIYI_PARAMETERS,
    options,
    'epoch',
    'ji',
    'yearBoundary',
    'geHost',
    'geChong',
    'wenchangTaiyi',
    'dayouEye',
  );
  // The day's board is a function of a date, and a year is not one: laid all
  // the same, this would be the year's board under the day's name.
  requireRegister(options, 'nianji');

  const { year } = request;
  const elapsed = year - ANCHOR_YEAR;
  const accumulated = {
    taiyi: ACCUMULATED_AT_ANCHOR.taiyi + elapsed,
    xiaoyou: ACCUMULATED_AT_ANCHOR.xiaoyou + elapsed,
    wufu: ACCUMULATED_AT_ANCHOR.wufu + elapsed,
    sanji: ACCUMULATED_AT_ANCHOR.sanji + elapsed,
  };

  // 「置上元甲子積年，以三百六十去之，不盡以六十去之，又不盡，命甲子筭外，
  // 即太嵗所在辰也」. The count is inclusive, so a remainder of one is 甲子
  // itself — which is what makes 開元十二年 come out 甲子, as the text says.
  const sui = ganzhiOf(inclusive(accumulated.taiyi, 60) - 1);

  const { liuji, yuan, ju } = cycleOf(inclusive(accumulated.taiyi, 360));

  const board = taiyiJu(ju, 'yang', options);

  return {
    year,
    sui,
    accumulated,
    liuji,
    yuan,
    ju,
    ...board,
    heshen: heshenOf(sui),
    gate: gateOf(accumulated.xiaoyou),
    sanji: sanjiOf(accumulated.sanji),
    wufu: wufuOf(accumulated.wufu),
    dayou: dayouOf(accumulated, options.dayouEye),
    options,
  };
}

/** Where a count stands in the 周紀 of 360: the 紀 of sixty, the 元 and the 局 of seventy-two. */
function cycleOf(intoCycle: number): Pick<TaiyiBoard, 'liuji' | 'yuan' | 'ju'> {
  const number = Math.floor((intoCycle - 1) / 72) + 1;
  return {
    liuji: { number: Math.floor((intoCycle - 1) / 60) + 1, year: inclusive(intoCycle, 60) },
    // Opened 72 × (n − 1) into the 周紀, whose pair is a 子 every time.
    yuan: { number, head: ganzhiOf((72 * (number - 1)) % 60) },
    ju: inclusive(intoCycle, 72),
  };
}

/**
 * 合神 — 「假令太嵗在子，合神在丑」, which is the 六合 of what is counted: 子丑,
 * 寅亥, 卯戌, 辰酉, 巳申, 午未, each pair summing to thirteen on the wheel.
 */
function heshenOf(counted: Ganzhi): Branch {
  return BRANCHES[(13 - counted.branch.index) % 12] as Branch;
}

/**
 * The day the 日計 is anchored on: 正德庚午正月初七日甲子, 25 February 1510 in
 * the proleptic Gregorian calendar.
 *
 * 《太乙數統宗大全》 names it 上元第一紀 twice, in the notes of 卷二 and 卷三.
 * 《太乙遁局》 dates 局 1 to 嘉靖四十年五月初五日甲子, 28 May 1561, which is
 * 18 720 days later and so fifty-two whole cycles of 360. The count 卷二 of the
 * first work states puts its own anchor on 局 25; the two dates are followed.
 */
const DAY_ANCHOR = toJulianDay(1510, 2, 25, 12);

/** The meridian the calendar is reckoned on, 120°E, as days ahead of UT. */
const CALENDAR_MERIDIAN = 8 / 24;

/**
 * Lays the 日計 board for a date.
 *
 * 「每一日用一局順去，至冬至後復接用陽局，周而復始」, 《太乙遁局》: one 局 a day,
 * in order and without a break, the half of the year changing only which of the
 * two tables the 局 is read in. Its case has the 陽 half still on 己丑, the day
 * of the summer solstice, at 局 26, and the 陰 half on the day after at 局 27.
 * The winter solstice is read the same way, the leaf having 「冬至後」. Under
 * `dayTable: yang` neither turns it, and every day is read in the 陽 table.
 *
 * **A date is the whole of the input**, and no hour or place: where a day
 * opens is not asked, because the caller names the day. The solstice is dated
 * on 120°E, where the calendar is reckoned, so one date has one board
 * everywhere.
 */
export function taiyiDayBoard(
  request: { date: string },
  options: TaiyiOptions,
  context: EphemerisContext,
): TaiyiDayBoard {
  requireImplemented(TAIYI_PARAMETERS, options, 'ji', 'dayTable', 'geHost', 'geChong', 'wenchangTaiyi');
  requireRegister(options, 'riji');

  // The noon of the date, by its calendar fields and not by an instant: the
  // zone is UTC only so that no clock change can touch it.
  const { time } = resolveTime({ date: request.date, time: '12:00', timezone: 'UTC' });
  const noon = time.julianDayUT;
  const elapsed = Math.round(noon - DAY_ANCHOR);

  const day = ganzhiOf(((elapsed % 60) + 60) % 60);
  const cycle = cycleOf(inclusive(elapsed + 1, 360));

  // Which solstice was the last to fall on a day before this one.
  const opens = noon - 0.5 - CALENDAR_MERIDIAN;
  const dun =
    options.dayTable === 'solstice' &&
    lastCrossingBefore(90, opens, context) > lastCrossingBefore(270, opens, context)
      ? 'yin'
      : 'yang';

  return {
    date: request.date,
    day,
    dun,
    ...cycle,
    ...taiyiJu(cycle.ju, dun, options),
    heshen: heshenOf(day),
    options,
  };
}

/** What the board of each register is laid on, said where it was given another. */
const REGISTER_WANTS = {
  nianji: 'REGISTER_WANTS_YEAR',
  riji: 'REGISTER_WANTS_DATE',
  shiji: 'REGISTER_WANTS_HOUR',
} as const;

function requireRegister(options: TaiyiOptions, laid: keyof typeof REGISTER_WANTS): void {
  if (options.ji === laid) return;
  throw new ChartError(REGISTER_WANTS[options.ji as keyof typeof REGISTER_WANTS], {
    register: options.ji,
  });
}

/**
 * Lays the 時計 board for a moment.
 *
 * One 局 a double hour, in order and without a break, the 子 hour of a 甲子 or a
 * 甲午 day opening the round of 360: 「甲子甲午日子時起甲子元」, 《太乙遁局》, and
 * the count from the epoch in the 《統宗》卷三 falls on the same hours, thirty
 * days being 360 of them. So the 局 is read off two pairs, the day's and the
 * hour's, and no epoch enters.
 *
 * **`dayBoundary` does not move the 局.** The hour from 23:00 opens the next day
 * in the hour pillar of either school, and counted on from the day it closes it
 * is the same hour of the round. What the option moves is the day pillar the
 * board names, as on every board of an hour.
 *
 * The 陰 table is read from the day after the summer solstice, 「惟時計夏至後用陰
 * 局」, and the 陽 from the day after the winter one, the turn the board of a day
 * makes. The leaf of the 《太乙遁局》 can be read as waiting for the first 甲子 day
 * after the solstice; it works no hour that would say so. The days are the
 * chart's own, on its zone, since it is a clock there the hour was read on.
 */
export function taiyiHourBoard(
  moment: Moment,
  options: TaiyiOptions,
  context: EphemerisContext,
): TaiyiHourBoard {
  requireImplemented(TAIYI_PARAMETERS, options, 'ji', 'geHost', 'geChong', 'wenchangTaiyi');
  requireRegister(options, 'shiji');

  const { day, hour } = moment.pillars;
  // Under `dayBoundary: midnight` the hour from 23:00 carries the next day's
  // stem beside this day's pillar, and it is the next day it opens.
  const opensNext = hourGanzhi(day.stem.index, hour.branch.index).index === hour.index ? 0 : 1;
  const opened = (day.index + opensNext) % 60;
  const cycle = cycleOf((opened % 30) * 12 + hour.branch.index + 1);

  // The number of that day. The correction to solar time and the late 子 hour
  // move it from the clock's by two at the most.
  const { timezone } = moment.input;
  const civil = localDayNumber(moment.julianDayUT, timezone);
  const number = [0, 1, -1, 2].map((by) => civil + by).find((one) => dayGanzhi(one).index === opened) as number;

  /** The last crossing to fall on a day before that one. */
  const crossed = (target: number): number => {
    const last = lastCrossingBefore(target, moment.julianDayUT + 1, context);
    return localDayNumber(last, timezone) < number ? last : lastCrossingBefore(target, last - 1, context);
  };
  const dun = crossed(90) > crossed(270) ? 'yin' : 'yang';

  return {
    day,
    hour,
    dun,
    ...cycle,
    ...taiyiJu(cycle.ju, dun, options),
    heshen: heshenOf(hour),
    options,
  };
}

/**
 * The date a clock on the calendar's meridian shows, for a caller who names none.
 */
export function taiyiDateAt(julianDayUT: number): string {
  return fromJulianDay(julianDayUT, 'Etc/GMT-8').toISODate() as string;
}

/**
 * Everything the 立成 of seventy-two holds, for one of its rows.
 *
 * Split out because 卷三 prints the table twice — 陽局 and 陰局 — and the two
 * are the same procedure counted from opposite seats. The 歲計 uses the yang
 * table alone; the 日計 reads the yin one from the day after the summer
 * solstice, and the text's own worked boards in 卷六 and 卷九 are checked
 * against it.
 */
export function taiyiJu(
  ju: number,
  dun: 'yang' | 'yin',
  // The conditions are named as the options say, and a caller always says.
  options: TaiyiOptions,
): Pick<
  TaiyiBoard,
  'taiyi' | 'gods' | 'yang' | 'wenchang' | 'shiji' | 'jishen' | 'host' | 'guest' | 'ding' | 'patterns'
> {
  // 「以太乙小周法二十四除之，又不盡，以三約之為宫數，不滿為入宫以来年數，
  // 其宫數命起一宫，順行八宫，不遊中五」. Three years to a palace, twenty-four
  // to the circuit. The yin table runs the same walk backwards from 九宮.
  const intoCircuit = inclusive(ju, 24);
  const steps = Math.floor((intoCircuit - 1) / 3);
  const order = dun === 'yang' ? WALK : [...WALK].reverse();
  const palace = order[steps] as number;
  const taiyi = { palace: taiyiPalace(palace), year: inclusive(intoCircuit, 3) };

  const wenchang = tianmuOf(ju, dun);
  const jishen = jishenOf(ju, dun);
  const shiji = shijiOf(wenchang, jishen);

  const host = sideOf(wenchang, palace);
  const guest = sideOf(shiji, palace);
  const ding = dingOf(ju, wenchang, palace);

  return {
    taiyi,
    gods: TAIYI_GODS,
    yang: YANG_PALACES.includes(palace),
    wenchang,
    shiji,
    jishen,
    host,
    guest,
    ding,
    patterns: findTaiyiPatterns({ palace, wenchang, shiji, host, guest }, options),
  };
}

/**
 * 天目 — 文昌, the 下目, which is the host's eye.
 *
 * 「置上元積年，以周紀法去之，不盡以元法七十二去之，又不盡以天目周法十八去
 * 之，不滿者命起武徳，順行十六神，遇隂徳、大武重留一，筭外即天目所在」.
 *
 * Sixteen gods and a period of eighteen, because two seats are held twice.
 * 卷一 says which two and why: 「乾坤二宫二時一移宫，乾為天門，坤為人門，
 * 吉凶之主，天目鬼星之使，至於此門施法奉令，故二時一移」 — the eye pauses at
 * the gate of heaven and the gate of man. The yin table counts from 呂申, the
 * seat facing 武德, and pauses at the other pair of corners, 太炅 and 和德,
 * which are the gate of wind and the gate of ghosts.
 */
function tianmuOf(ju: number, dun: 'yang' | 'yin'): TaiyiGod {
  return godAt(
    eyeSeat(inclusive(ju, 18), dun === 'yang' ? 11 : 3, dun === 'yang' ? YANG_HELD : YIN_HELD),
  );
}

/** The two corners each eye pauses at, which is why the period is eighteen. */
const YANG_HELD: readonly number[] = [14, 10];
const YIN_HELD: readonly number[] = [6, 2];

/**
 * Where a count of years leaves an eye on the ring of sixteen.
 *
 * 「遇隂徳、大武重留一」 — two seats take two years each, so sixteen seats
 * spend eighteen. Two eyes walk this: 天目 from 武德 or 呂申 by the year's own
 * count, and the eye of the 大遊 from 天道 by its own. They differ in where
 * they open and in nothing else, which is why the walk is written once — the
 * pause is the subtle part of this board, and two hand-kept copies of it are
 * two places for it to be corrected in one.
 */
function eyeSeat(count: number, start: number, held: readonly number[]): number {
  let remaining = count;
  for (let step = 0; step < 16; step += 1) {
    const seat = (start + step) % 16;
    remaining -= held.includes(seat) ? 2 : 1;
    if (remaining <= 0) return seat;
  }
  throw new Error(`the eye left the ring after ${count}`);
}

/**
 * 計神 — counted backwards from 寅, one branch a year.
 *
 * 「置積年，以紀法六十去之，不盡，命起寅宫，逆行十二辰，筭外即計神所在也」.
 * The yin table starts from 申, the branch facing it. Sixty and seventy-two
 * are both multiples of twelve, so the row of the 立成 gives the same answer
 * the accumulated count does.
 */
function jishenOf(ju: number, dun: 'yang' | 'yin'): Branch {
  const start = dun === 'yang' ? 2 : 8;
  return BRANCHES[(((start - (ju - 1)) % 12) + 12) % 12] as Branch;
}

/**
 * 始擊 — the 上目, which is the guest's eye.
 *
 * 卷二 states it as a turn of the ring rather than a count: 「詳何神為始擊，
 * 以計神加和徳宫，求文昌所臨宫，以艮為鬼門方求幽冥吉凶，故加和徳而計之」.
 * The 計神 is set on the seat of 和德 — the north-east corner, the gate of
 * ghosts — and the whole ring turns with it; 始擊 is the seat 文昌 has been
 * carried to.
 */
function shijiOf(wenchang: TaiyiGod, jishen: Branch): TaiyiGod {
  const shift = seatOfPalace(3) - (BRANCH_SEAT[jishen.index] as number);
  return godAt(seatOf(wenchang) + shift);
}

/**
 * 主算 and 客算, and the two generals each seats.
 *
 * 卷二 states the count in one sentence and then works it: 「各視天目所在宫而
 * 行筭，若天目在正宫則按本數，若天目間神則加一數而行筭，至太乙宫止矣」, and
 * 「假令太乙在九宫，大義為天目，後大義一筭，地主八筭，和徳三，髙叢四，計得
 * 十六」.
 *
 * So: open on the eye's own palace number if it stands at one, and on one if
 * it stands between two; then walk the ring clockwise adding the number of
 * every palace passed, and stop on reaching 太乙's. An eye already standing in
 * 太乙's palace has walked nowhere and its count is the opening term alone —
 * which is what 局 43 of the yang table prints, 地主 for 天目 with 太乙 in
 * 八宮 and 主算 八.
 *
 * The 大將 is the count with its tens dropped: 「若得十置一，若得二十四棄二十
 * 置四，餘皆以例而推之」 — and a count that is a whole number of tens gives
 * the tens, which is what 「若得十置一」 says and what 卷九's 客筭四十大將四宫
 * confirms.
 */
function sideOf(from: TaiyiGod, taiyi: number): TaiyiSide {
  const own = SEATS[seatOf(from)]?.palace;
  const count = countFrom(seatOf(from), taiyi);

  const general = generalOf(count);
  // 「主大將宮數乘以三，再以十除之，所得餘數即為主參將所在宮」. On the eight
  // seats of the ring this is the quarter turn the worked boards induce; at
  // the centre, which those boards never reach, it returns the centre.
  const assistant = (general * 3) % 10;

  // 正宮 is 陽 and 間神 is 陰; like with like is the doubling, and the rest 和.
  const odd = count % 2 === 1;
  const accord =
    own !== undefined && odd ? 'chongyang' : own === undefined && !odd ? 'chongyin' : 'he';

  return {
    count,
    from,
    general: taiyiPalace(general),
    assistant: taiyiPalace(assistant),
    accord: TAIYI_ACCORDS[accord],
  };
}

/**
 * 八門直使 — one gate every thirty years.
 *
 * 卷四: 「置演紀上元甲子所求積年，與小遊同，以二百四十去之，不盡以三十約之
 * 為直門數，不盡筭外即直門所入年，命起開門，次休生，左行八門，周而復始」,
 * and 卷一 checks it against a date — 「假令今開元十二年甲子，即開門為直使,
 * 至三十一年甲午嵗即休門為直使」.
 */
function gateOf(xiaoyou: number): { gate: Gate; year: number } {
  const into = inclusive(xiaoyou, 240);
  return {
    gate: GATE_ORDER[Math.floor((into - 1) / 30)] as Gate,
    year: inclusive(into, 30),
  };
}

/**
 * 三基 — 君基, 臣基, 民基, on the twelve fiefs counted from 戌.
 *
 * Three periods over one ring: 卷五 gives the sovereign thirty years to a
 * fief, the minister three, and the people one. All three run on the 甲寅
 * count of 卷五's opening, which is the one count in this board the text
 * never checks against a date; the section says so.
 */
function sanjiOf(accumulated: number): TaiyiBoard['sanji'] {
  const into = inclusive(accumulated, 360);
  const intoMinister = inclusive(into, 36);
  return {
    // 「以三十除之為邦數，不滿為入邦以來年數，其邦數命起戍邦，順行十二邦」.
    jun: fief(Math.floor((into - 1) / 30), inclusive(into, 30), 30),
    // 「以小周法三十六除之…又以三約之為邦數」 — twelve fiefs, three years each.
    chen: fief(Math.floor((intoMinister - 1) / 3), inclusive(intoMinister, 3), 3),
    // 「又以小周十二去之…命起戌邦，順行十二邦，筭外」 — a fief a year, so the
    // remainder is the seat itself and the people are never more than one year
    // into anywhere. Which is why the period travels: this one is always 1/1.
    min: fief(inclusive(into, 12) - 1, 1, 1),
  };
}

/** A seat on the twelve fiefs, which start at 戌 and run forward. */
function fief(steps: number, year: number, period: number): TaiyiFief {
  return { branch: BRANCHES[(10 + steps) % 12] as Branch, year, period };
}

/**
 * 五福太乙 — forty-five years to a palace, two hundred and twenty-five to the
 * circuit, over the four corners and the centre.
 *
 * The text checks this one itself: 「今開元十二年甲子在遼東十一年也」, the
 * eleventh year in 黃始宮, which is what the count gives.
 */
function wufuOf(accumulated: number): TaiyiBoard['wufu'] {
  const into = inclusive(accumulated, 225);
  return {
    palace: TAIYI_WUFU_PALACES[Math.floor((into - 1) / 45)] as TaiyiWufuPalace,
    year: inclusive(into, 45),
  };
}

/**
 * 大遊太乙 — thirty-six years to a palace, from 七宮 rather than from 一宮.
 *
 * 「一考三十六年，十二年治天，十二年治地，十二年治人…二百八十八年一周」, and
 * the eye of this count starts from 天道 where the year's starts from 武德,
 * pausing at the same two corners.
 */
function dayouOf(
  accumulated: TaiyiBoard['accumulated'],
  eye: TaiyiOptions['dayouEye'],
): TaiyiBoard['dayou'] {
  const intoEra = inclusive(accumulated.wufu, 4320);
  const intoCircuit = inclusive(intoEra, 288);
  const steps = Math.floor((intoCircuit - 1) / 36);
  const from = WALK.indexOf(7);

  return {
    station: {
      palace: taiyiPalace(WALK[(from + steps) % 8] as number),
      year: inclusive(intoCircuit, 36),
    },
    // The same walk 天目 makes, opening on 天道 rather than on 武德 and
    // pausing at the same two corners. See `eyeSeat`.
    wenchang: godAt(eyeSeat(inclusive(dayouEyeCount(accumulated, eye), 18), 9, YANG_HELD)),
  };
}

/**
 * What the eye of the 大遊 has left to walk, before the eighteen.
 *
 * The 金鏡 reduces the 大遊's own 積年 by its 元法 of seventy-two. The 《統宗》
 * adds a 盈差 of 216 to the 積年 太乙 itself is counted on and reduces by 188.
 * Its 卷十一 prints that count for 正德庚辰, 1520, as 四十二萬四千五百一十七,
 * which leaves on 188 what the 金鏡's 積年 for 1520 leaves with 216 added — one
 * coincidence in 188 if the reading were wrong, and the one numeral this value
 * is held to. The figure it prints for 1644 is eleven over.
 */
function dayouEyeCount(accumulated: TaiyiBoard['accumulated'], eye: TaiyiOptions['dayouEye']): number {
  return eye === 'tongzong'
    ? inclusive(accumulated.taiyi + DAYOU_YINGCHA, 188)
    : inclusive(inclusive(accumulated.wufu, 4320), 72);
}

/** The 《統宗》's 盈差 for the eye of the 大遊: the 金鏡's 周率, 十二乘十八. */
const DAYOU_YINGCHA = 216;

/* ── The named conditions ─────────────────────────────────────────────── */

/**
 * The seven of 卷三, each with what the chapter says it **is** — where it says
 * it — and 杜, which comes from another work and with nothing beside its name.
 *
 * `meaning` is the source's own characterisation, quoted, and it travels for
 * the reason `valence` travels: 掩 *is* 掩襲刼殺之義, named and weighed in one
 * line of one chapter, and it belongs to the configuration rather than to
 * anybody's situation. It is not this engine interpreting. Half of it was
 * already written down in the comment below this table, as the justification
 * for carrying the fortune; carrying the fortune and dropping the sentence that
 * earns it left a reader with 凶 and a glyph, which is an invitation to read the
 * character instead — and a model handed 囚 alone glosses it «a person in an
 * enclosure» with complete fluency.
 *
 * **What is quoted and what is not**, because the chapter gives both and they
 * are not the same kind of sentence. It states each condition three times over:
 * an 經曰 that gives the trigger, a 之義 or 者…也 that says what the shape is,
 * and then 若… and 嵗計遇之… clauses that say what will befall the realm. Only
 * the middle one is here. 「嵗計遇之，王綱失序，臣張君弱，宜修徳以禳之」 is a
 * dated omen with a remedy attached and is exactly the class this engine
 * declines; so is 「嵗計遇迫，人君慎之」. See the 太乙 section of
 * `docs/sources.md`, where both kinds are quoted side by side.
 *
 * Three judgements were made and are recorded rather than buried:
 *
 * - **迫 has no 之義.** What it has is a paired characterisation of the two
 *   distances — 「宫迫災㣲緩，辰迫災急疾」 — which says what each *is* rather
 *   than what will happen, and which the engine already distinguishes in
 *   `kind`. Carried on that ground.
 * - **關's line is 王希明's own**, not the 經's: 「王希明曰，闗之為義…」. The
 *   register says so; the transcript does not, because a name in every row
 *   would be provenance printed as content.
 * - **格 has a second clause**, 「若格太乙者，盜侮其君」, describing the
 *   sub-case where 太乙 itself is the body blocked. It is left out:
 *   `TaiyiPatternSubject` admits no 太乙, so the engine cannot tell that
 *   sub-case apart, and a sentence about it would attach to configurations
 *   that are not it.
 *
 * **對 has none, and the absence is the entry.** The chapter gives it a trigger
 * and then 「若下目相對之時，皆為大臣懐二心，君逐良將，兇奸生，下臣欺上」 — a
 * 若…皆為… list of events and nothing else. There is no sentence saying what 對
 * *is*, so it carries its fortune and stops. Where the sources say nothing, the
 * silence travels; inventing a line for the seventh so the table looked even is
 * the one thing this table must not do.
 */
const PATTERNS: Record<
  TaiyiPatternId,
  { hanzi: string; pinyin: string; valence?: Valence; meaning?: string }
> = {
  yan: { hanzi: '掩', pinyin: 'yǎn', valence: VALENCE.xiong, meaning: '掩襲刼殺之義' },
  ji: {
    hanzi: '擊',
    pinyin: 'jī',
    valence: VALENCE.xiong,
    meaning: '所為撃者，臣凌君，卑凌尊，下凌上，僭也',
  },
  po: { hanzi: '迫', pinyin: 'pò', valence: VALENCE.xiong, meaning: '宫迫災㣲緩，辰迫災急疾' },
  qiu: { hanzi: '囚', pinyin: 'qiú', valence: VALENCE.xiong, meaning: '囚者，簒戮之義也' },
  guan: {
    hanzi: '關',
    pinyin: 'guān',
    valence: VALENCE.xiong,
    meaning: '闗之為義，但將相怕忌之事，不及於君也',
  },
  ge: { hanzi: '格', pinyin: 'gé', valence: VALENCE.xiong, meaning: '言政事上下格也' },
  // No 之義 in 卷三 — only an omen list. See above.
  dui: { hanzi: '對', pinyin: 'duì', valence: VALENCE.xiong },
  // Not 卷三's: the 《統宗》卷三十一 立成 writes 杜 for the two generals of a
  // count ending in five, and carries no fortune and no 之義 with it.
  du: { hanzi: '杜', pinyin: 'dù' },
};

export const TAIYI_PATTERN_IDS = Object.keys(PATTERNS) as readonly TaiyiPatternId[];

/** The name and the fortune of a condition, without waiting for one to occur. */
export function taiyiPatternName(id: TaiyiPatternId): {
  hanzi: string;
  pinyin: string;
  valence?: Valence;
  meaning?: string;
} {
  return PATTERNS[id];
}

/**
 * Every condition 卷三 states as a relation between the bodies placed above.
 *
 * Nothing here is ranked and nothing is a reading. 掩 *is* 掩襲刼殺之義 and 囚
 * *is* 簒戮之義 — named and weighed in one line of one chapter — and a table
 * that carried the names without the weights would report half of what it
 * read. What happens next is the reader's, and it is where the received
 * doctrine goes somewhere this engine does not follow.
 */
function findTaiyiPatterns(input: {
  palace: number;
  wenchang: TaiyiGod;
  shiji: TaiyiGod;
  host: TaiyiSide;
  guest: TaiyiSide;
}, options: TaiyiOptions): TaiyiPattern[] {
  const { palace, wenchang, shiji, host, guest } = input;
  const found: TaiyiPattern[] = [];
  const seat = seatOfPalace(palace);
  const facing = RING[(RING.indexOf(palace) + 4) % 8] as number;

  // A general or an adjutant that reduced to the centre stands off the ring of
  // eight and enters none of 卷三's conditions: every one of them is a distance
  // measured on that ring or a palace 太乙 could stand in, and the centre is
  // neither — 太乙 never enters it, so nothing there can be 囚 or 迫 or 格, and
  // two bodies meeting there are 杜 and not 關.
  //
  // Kept as two sides rather than four bodies because 卷三 keeps them so: it
  // writes 主客 wherever both parties are meant — 主客大小四將 at 囚,
  // 主客大小將 at 關 — and names one party where one is meant, which is what
  // decides who enters 格.
  const hostGenerals: { subject: TaiyiPatternSubject; palace: number | undefined }[] = [
    { subject: 'hostGeneral', palace: onRing(host.general.number) },
    { subject: 'hostAssistant', palace: onRing(host.assistant.number) },
  ];
  const guestGenerals: { subject: TaiyiPatternSubject; palace: number | undefined }[] = [
    { subject: 'guestGeneral', palace: onRing(guest.general.number) },
    { subject: 'guestAssistant', palace: onRing(guest.assistant.number) },
  ];
  const generals = [...hostGenerals, ...guestGenerals];

  // The two eyes, seated once: every condition below is a distance from one of
  // them, and the ring does not turn between them.
  const lower = seatOf(wenchang);
  const upper = seatOf(shiji);

  // 掩 — 「始擊將臨太乙宫謂之掩」. The guest's eye standing where 太乙 stands.
  if (upper === seat) {
    found.push(mark('yan', 'shiji', { palace }));
  }

  // 「掩主大將，主人筭和吉，不和凶」 — the same eye standing where the host's
  // 大將 does. The chapter names that general and no other. The fortune turns
  // on whether the host's count is 和, and three tests of 和 are handed down,
  // so none is carried.
  const covered = host.general.number;
  if (onRing(covered) !== undefined && upper === seatOfPalace(covered)) {
    const { valence: _conditional, ...rest } = mark('yan', 'shiji', {
      partner: 'hostGeneral',
      palace: covered,
    });
    found.push(rest);
  }

  // 擊 — 「客目在太乙前一辰為前擊，在太乙後一辰為後撃，在太乙前一宫為外宫
  // 擊，在太乙後一宫為内宫撃」. 前 is ahead of 太乙 on the ring.
  const struck = adjacency(upper, seat);
  if (struck) found.push(mark('ji', 'shiji', { kind: struck }));

  // 迫 — the same four distances, but 「上目無迫」: only the lower eye and the
  // four generals can press. 「宫迫災㣲緩，辰迫災急疾」.
  const pressed = adjacency(lower, seat);
  if (pressed) found.push(mark('po', 'wenchang', { kind: pressed }));
  for (const { subject, palace: at } of generals) {
    if (at === undefined) continue;
    const kind = adjacency(seatOfPalace(at), seat);
    if (kind) found.push(mark('po', subject, { kind }));
  }

  // 囚 — 「若文昌將并主客大小四將，俱與太乙同宫，總名曰囚」. Reported for each
  // body that stands there rather than only when all five do: 總名曰囚 reads as
  // the collective name for these standings, and the stricter reading of 俱
  // would suppress the condition at almost every year there has ever been. The
  // judgement is recorded in `docs/sources.md`, since it is one.
  // 文昌 there is 囚 in this text, 關 in 樂產's words and 掩 in the 統宗's:
  // `wenchangTaiyi` says which name the board carries.
  if (lower === seat) found.push(mark(options.wenchangTaiyi, 'wenchang', { palace }));
  for (const { subject, palace: at } of generals) {
    if (at === palace) found.push(mark('qiu', subject, { palace }));
  }

  // 關 — 「主客大小將同宫數齊皆為闗」. A general of one party standing where a
  // general of the other does. It is the one condition here that is a meeting
  // rather than a distance, so both sides of it travel.
  for (const mine of hostGenerals) {
    for (const theirs of guestGenerals) {
      if (mine.palace === undefined || mine.palace !== theirs.palace) continue;
      found.push(mark('guan', mine.subject, { partner: theirs.subject, palace: mine.palace }));
    }
  }

  // 格 — 「客目大小將與太乙對宫為格」. The palace facing 太乙 across the board,
  // and **the guest's bodies alone**: the 客 qualifies the eye and the two
  // generals after it, which is how the chapter writes a one-party condition.
  // It says 主客 in the two places it means all four, three lines above and
  // three below, so a 格 marked on the host's generals would be this engine
  // stating a condition where its source names none.
  const facingSeat = seatOfPalace(facing);
  if (upper === facingSeat) {
    found.push(mark('ge', 'shiji', { palace: facing }));
  }
  // `geHost: zhuke` is the 統宗's reading and marks the host's two as well.
  const opposed = options.geHost === 'zhuke' ? [...hostGenerals, ...guestGenerals] : guestGenerals;
  for (const { subject, palace: at } of opposed) {
    if (at === facing) found.push(mark('ge', subject, { palace: facing }));
  }

  // 對 — 「下目文昌將與太乙衝而相當者為對」. The lower eye alone, facing.
  if (lower === facingSeat) {
    found.push(mark('dui', 'wenchang', { palace: facing }));
  }

  // 杜 — the 統宗's 立成 writes it after every count ending in five, in place of
  // the generals: one party's two, together in the centre. A count seats both
  // there or neither, so the condition is the party's and is marked once.
  if (host.general.number === 5) {
    found.push(mark('du', 'hostGeneral', { partner: 'hostAssistant', palace: 5 }));
  }
  if (guest.general.number === 5) {
    found.push(mark('du', 'guestGeneral', { partner: 'guestAssistant', palace: 5 }));
  }

  return found;
}

/**
 * 「若天目在正宫則按本數，若天目間神則加一數而行筭，至太乙宫止矣」: open on the
 * seat's own palace number, or on one between two palaces; walk the ring
 * clockwise adding every palace passed; stop on reaching 太乙's.
 */
function countFrom(seat: number, taiyi: number): number {
  const own = SEATS[seat]?.palace;
  let count = own ?? 1;
  if (own === taiyi) return count;
  for (let step = 1; step < 16; step += 1) {
    const passed = SEATS[(seat + step) % 16]?.palace;
    if (passed === undefined) continue;
    if (passed === taiyi) break;
    count += passed;
  }
  return count;
}

/**
 * The 《統宗》's 定計目 and 定算, by 卷四's 淘金訣.
 *
 * The 太歲 and 合神 are the 局's own: seventy-two is a whole number of twelves,
 * so every year — or hour — on one 局 has one branch, which is why each drawn
 * board lists five 干支 of a single branch. Both counts are inclusive, as
 * every count of this art is: from 合神 卯 to 文昌 on 乾 is eleven seats, and
 * eleven from 太歲 戌 is 巳, which is the case the leaf works.
 */
function dingOf(ju: number, wenchang: TaiyiGod, taiyi: number): TaiyiBoard['ding'] {
  const sui = (ju - 1) % 12;
  const he = (13 - sui) % 12;
  const seatOfBranch = (branch: number) => SEATS.findIndex((seat) => seat.branch === branch);
  const steps = (((seatOf(wenchang) - seatOfBranch(he)) % 16) + 16) % 16;
  const eye = (seatOfBranch(sui) + steps) % 16;
  const count = countFrom(eye, taiyi);
  const general = generalOf(count);
  return { eye: godAt(eye), count, general: taiyiPalace(general), assistant: taiyiPalace((general * 3) % 10) };
}

/** 「若得十置一，若得二十四棄二十置四」: the units, or the tens of a whole ten. */
function generalOf(count: number): number {
  const units = count % 10;
  return units === 0 ? count / 10 : units;
}

/** A palace number, unless it is the centre, which is on no ring. */
function onRing(palace: number): number | undefined {
  return palace === 5 ? undefined : palace;
}

function mark(
  id: TaiyiPatternId,
  subject: TaiyiPatternSubject,
  rest: { partner?: TaiyiPatternSubject; palace?: number; kind?: TaiyiPattern['kind'] } = {},
): TaiyiPattern {
  return { id, ...PATTERNS[id], subject, ...rest };
}

/**
 * How close a seat stands to 太乙's, in the four distances 卷三 separates.
 *
 * One seat ahead or behind is 辰; two seats, which is the next palace, is 宮.
 * Anything further is nothing, and standing on 太乙 itself is 掩 or 囚 rather
 * than this.
 */
function adjacency(seat: number, taiyi: number): TaiyiPattern['kind'] | undefined {
  const gap = (((seat - taiyi) % 16) + 16) % 16;
  if (gap === 1) return 'qianchen';
  if (gap === 15) return 'houchen';
  if (gap === 2) return 'qiangong';
  if (gap === 14) return 'hougong';
  return undefined;
}

/**
 * A remainder counted the way this text counts: 筭外, one-based and inclusive.
 *
 * Every count here is of the form 「以X去之，不盡」, and the remainder names a
 * position rather than an offset — which is why a remainder of one is the
 * starting seat and a remainder of zero is the last. Getting this wrong moves
 * the whole board by one and nothing in the output complains.
 */
function inclusive(count: number, modulus: number): number {
  return ((((count - 1) % modulus) + modulus) % modulus) + 1;
}

/**
 * The year being lived, for a caller holding an instant rather than a year.
 *
 * This is the ordinary case — nobody named a year — and it is a question about
 * the sky rather than about a calendar: the counted year is the one whose 立春
 * the instant is standing after, so the answer is the year of the last time the
 * Sun reached 315°. It asks the crossing and not the year pillar, which arrives
 * with a place, an hour and three other pillars attached, none of them on this
 * board, and which may have been cut at another boundary than this one's.
 *
 * **Every surface has to answer «now» with this and not with its own clock.**
 * A 歲計 board is a function of the year and of nothing else, so a page reading
 * the browser's calendar year and a command reading the pillars would lay two
 * different boards for one instant every January — and the one served in
 * public would be cached that way for a week.
 *
 * The crossing is dated in UTC, and the zone is not a choice being made here:
 * 立春 falls on the third, fourth or fifth of February in every zone there is,
 * so no zone disagrees about which civil year contains it. Nor about 冬至,
 * ten days short of New Year: under `dongzhi` the counted year is the one
 * after the civil year of the last time the Sun reached 270°.
 */
export function taiyiYearAt(
  julianDayUT: number,
  options: TaiyiOptions,
  context: EphemerisContext,
): number {
  requireImplemented(TAIYI_PARAMETERS, options, 'yearBoundary');
  if (options.yearBoundary === 'dongzhi') {
    return fromJulianDay(lastCrossingBefore(270, julianDayUT, context), 'UTC').year + 1;
  }
  return fromJulianDay(lastCrossingBefore(315, julianDayUT, context), 'UTC').year;
}
