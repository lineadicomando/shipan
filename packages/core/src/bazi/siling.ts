import { STEMS, type Stem } from '../ganzhi.js';
import { localDayNumber } from '../lunar.js';
import type { Moment } from '../pillars.js';
import type { SolarTerm } from '../solar-terms.js';

/**
 * Whose division of the month's days is read.
 *
 * `yuanhai` is the song of 《淵海子平》卷一, 又論節氣歌; `sanming` the first table of
 * 《三命通會》卷二, 論人元司事. They part in days and in stems.
 */
export type SilingTable = 'yuanhai' | 'sanming';

/**
 * What governs a stretch of the month.
 *
 * A stem, but for the first five days of 寅 and of 申 in the 三命通會, which gives
 * them to 艮土 and 坤土: earth named by a trigram, and no stem said. `stem` is
 * null there rather than one chosen for it.
 */
export interface Governor {
  id: string;
  hanzi: string;
  pinyin: string;
  element: Stem['element'];
  stem: Stem | null;
}

export interface Siling {
  governor: Governor;
  /** The day of the birth in its month, the date of the 節 being the first. */
  day: number;
  /** The first day this governor has. */
  from: number;
  /** The last, or null for the last governor, who holds what is left. */
  to: number | null;
  /** The 節 the days are counted from. */
  jie: SolarTerm;
}

const EARTH: Record<'艮' | '坤', Governor> = {
  艮: { id: 'gentu', hanzi: '艮土', pinyin: 'gèntǔ', element: 'tu', stem: null },
  坤: { id: 'kuntu', hanzi: '坤土', pinyin: 'kūntǔ', element: 'tu', stem: null },
};

/**
 * The twelve months, indexed by branch, in the order the days run.
 *
 * The last of each has no number: 「餘」 in the song, and the only rule either
 * work gives for a solar month that is not thirty days. The 三命通會 numbers it,
 * and there the open end is this engine's extension of the same rule.
 * → `docs/sources.md` § "The stems a branch hides, and the days a stem governs".
 */
const TABLES: Record<SilingTable, readonly string[]> = {
  yuanhai: [
    '壬10 癸', '癸9 辛3 己', '戊7 丙7 甲', '甲10 乙', '乙9 癸3 戊', '戊5 庚9 丙',
    '丙10 己9 丁', '丁9 乙3 己', '己7 戊3 壬3 庚', '庚10 辛', '辛9 丁3 戊', '戊7 甲5 壬',
  ],
  sanming: [
    '壬7 癸', '癸7 庚5 己', '艮5 丙5 甲', '甲7 乙', '乙7 壬5 戊', '戊7 庚5 丙',
    '丙7 丁', '丁7 甲5 己', '坤5 壬5 庚', '庚7 辛', '辛7 丙5 戊', '戊5 甲5 壬',
  ],
};

function governorOf(glyph: string): Governor {
  if (glyph === '艮' || glyph === '坤') return EARTH[glyph];
  const stem = STEMS.find(({ hanzi }) => hanzi === glyph) as Stem;
  const { id, hanzi, pinyin, element } = stem;
  return { id, hanzi, pinyin, element, stem };
}

/** Who governs a day of the month a branch names, the first day being 1. */
export function silingOn(
  branch: number,
  day: number,
  table: SilingTable,
): Pick<Siling, 'governor' | 'from' | 'to'> {
  const spans = (TABLES[table][branch] as string).split(' ');
  let from = 1;
  for (const span of spans) {
    const days = Number(span.slice(1));
    const governor = governorOf(span.charAt(0));
    if (days === 0) return { governor, from, to: null };
    if (day < from + days) return { governor, from, to: from + days - 1 };
    from += days;
  }
  throw new Error(`No governor for branch ${branch}, day ${day}`);
}

/**
 * The stem that governs the day of a birth in its month (人元司令).
 *
 * The days are dates of the chart's own calendar and the date of the 節 is the
 * first, as the texts count them, 「初一至初十」. An hour before the 節 strikes
 * on that date still stands in the month before, as its pillar does.
 *
 * It says who governs and nothing of what that is worth: the 三命通會 calls it
 * the 用神 of the month, and the engine names none.
 */
export function siling(moment: Moment, table: SilingTable): Siling {
  const { timezone } = moment.input;
  const day =
    localDayNumber(moment.julianDayUT, timezone) -
    localDayNumber(moment.jie.julianDayUT, timezone) +
    1;
  return {
    ...silingOn(moment.pillars.month.branch.index, day, table),
    day,
    jie: moment.jie,
  };
}
