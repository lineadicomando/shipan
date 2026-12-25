import { STEMS, type Branch, type Stem } from '../ganzhi.js';

/**
 * The rank a hidden stem holds inside its branch.
 *
 * `ben` is the branch's own nature. `yu` (餘氣) is what remains of the season
 * that is ending, or the earth of 寅, 巳 and 申; `zhong` (中氣) is the other one:
 * the stem born in the branch, the one its tomb stores, 己 in 午. A rank is a
 * name and not a place in the order: see `ranksOf`. Three branches hold one
 * stem only.
 */
export type HiddenRank = 'ben' | 'zhong' | 'yu';

export interface HiddenStem {
  stem: Stem;
  rank: HiddenRank;
}

/**
 * The stems each branch conceals (藏干), in descending weight.
 *
 * The twelve sets are 《淵海子平》's, 地支藏遁歌. The tables of 人元司令 are another
 * thing, the days of a month each stem governs, and name other stems: 戊 in 亥,
 * 丙 in 午. The same work prints both. → `docs/sources.md` § "The stems a
 * branch hides, and the days a stem governs".
 */
const HIDDEN: Record<number, [number, number?, number?]> = {
  0: [9], //  子 — 癸
  1: [5, 9, 7], //  丑 — 己 癸 辛
  2: [0, 2, 4], //  寅 — 甲 丙 戊
  3: [1], //  卯 — 乙
  4: [4, 1, 9], //  辰 — 戊 乙 癸
  5: [2, 6, 4], //  巳 — 丙 庚 戊
  6: [3, 5], //  午 — 丁 己
  7: [5, 3, 1], //  未 — 己 丁 乙
  8: [6, 8, 4], //  申 — 庚 壬 戊
  9: [7], //  酉 — 辛
  10: [4, 7, 3], // 戌 — 戊 辛 丁
  11: [8, 0], // 亥 — 壬 甲
};

/**
 * The names of the three, in the order of the table.
 *
 * In the four tombs 丑辰未戌 the second stem is the 餘氣, 乙 in 辰 and 丁 in 未,
 * and weighs more than the stem the tomb stores: 《子平真詮》 says both. In the
 * other branches the second is the stem born there.
 */
function ranksOf(branch: Branch): readonly HiddenRank[] {
  const tomb = branch.index % 3 === 1;
  return tomb ? ['ben', 'yu', 'zhong'] : ['ben', 'zhong', 'yu'];
}

/** The stems concealed in a branch, strongest first. */
export function hiddenStems(branch: Branch): HiddenStem[] {
  const indices = HIDDEN[branch.index] as number[];
  const ranks = ranksOf(branch);
  return indices.map((stemIndex, position) => ({
    stem: STEMS[stemIndex] as Stem,
    rank: ranks[position] as HiddenRank,
  }));
}

export type TwelveStageId =
  | 'changsheng' | 'muyu' | 'guandai' | 'linguan' | 'diwang' | 'shuai'
  | 'bing' | 'si' | 'mu' | 'jue' | 'tai' | 'yang';

export interface TwelveStage {
  id: TwelveStageId;
  hanzi: string;
  /** The stage said aloud, e.g. `chángshēng` — 長 is cháng, the long. */
  pinyin: string;
  /** Position in the cycle, 0 at 長生. */
  index: number;
}

/**
 * The ring itself, in order from 長生.
 *
 * Exported because 紫微斗數 walks the same twelve, from a seat its bureau
 * names rather than from a day master; one list, two callers, and no chance
 * of the readings drifting apart.
 */
export const TWELVE_STAGES: readonly TwelveStage[] = [
  { id: 'changsheng', hanzi: '長生', pinyin: 'chángshēng', index: 0 },
  { id: 'muyu', hanzi: '沐浴', pinyin: 'mùyù', index: 1 },
  { id: 'guandai', hanzi: '冠帶', pinyin: 'guāndài', index: 2 },
  { id: 'linguan', hanzi: '臨官', pinyin: 'línguān', index: 3 },
  { id: 'diwang', hanzi: '帝旺', pinyin: 'dìwàng', index: 4 },
  { id: 'shuai', hanzi: '衰', pinyin: 'shuāi', index: 5 },
  { id: 'bing', hanzi: '病', pinyin: 'bìng', index: 6 },
  { id: 'si', hanzi: '死', pinyin: 'sǐ', index: 7 },
  { id: 'mu', hanzi: '墓', pinyin: 'mù', index: 8 },
  { id: 'jue', hanzi: '絕', pinyin: 'jué', index: 9 },
  { id: 'tai', hanzi: '胎', pinyin: 'tāi', index: 10 },
  { id: 'yang', hanzi: '養', pinyin: 'yǎng', index: 11 },
];

/** The branch at which each stem is born, indexed by stem. */
const BIRTH_BRANCH = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

/**
 * How a yin stem is counted through the twelve stages.
 *
 * `yinni` runs it backward from a birth of its own (陽順陰逆), `tongsheng`
 * gives it the stages of the yang stem of its element (陰陽同生同死). A yang stem
 * is counted alike under both.
 */
export type YinStages = 'yinni' | 'tongsheng';

/**
 * Where a stem stands in the twelve stages, seen from a branch (十二長生).
 *
 * A yang stem runs forward. A yin one runs backward by default, the two
 * halves of a phase being held to rise and fall in opposite directions: that
 * is 《三命通會》's and 沈孝瞻's. 任鐵樵 denies it, and `rule` lays his reading
 * (`docs/sources.md` § "The twelve stages of a yin stem, and who denies them").
 *
 * Note that the stage `mu` (墓) and the element `mu` (木) are the same three
 * letters once the tones are dropped. They never meet in one field.
 */
export function twelveStage(
  stem: Stem,
  branch: Branch,
  rule: YinStages = 'yinni',
): TwelveStage {
  const forward = stem.yang || rule === 'tongsheng';
  // The stems pair off by element, the yang one first: 甲 0 and 乙 1 are wood.
  const counted = forward && !stem.yang ? stem.index - 1 : stem.index;
  const birth = BIRTH_BRANCH[counted] as number;
  const steps = forward ? branch.index - birth : birth - branch.index;
  const index = ((steps % 12) + 12) % 12;
  return TWELVE_STAGES[index] as TwelveStage;
}
