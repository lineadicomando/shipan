import type { LodgeId } from './almanac.js';
import { LODGES } from './almanac.js';

/**
 * The 時憲 frame: the lodges as the Qing calendar office laid them.
 *
 * Each lodge opens at its 距星 as the office's own catalogue prints it, and every
 * star moves by one fixed amount a year. 《欽定儀象考成》 gives the places for 1744 and
 * is carried at 51″; 《欽定儀象考成續編》 gives them for 1844 and is carried at 52″. The
 * state almanac of 1833 stands on the first and those of 1887 and 1911 on the second,
 * all twenty-eight lodges to the 分. See `docs/sources.md` § "The lodges of three
 * Qing almanacs, and the star that opens 奎".
 */

/** 宮 as the two catalogues count them, thirty degrees each from 春分. */
const GONG = '戌酉申未午巳辰卯寅丑子亥';

type Place = readonly [gong: string, du: number, fen: number, miao: number];

const longitude = ([gong, du, fen, miao]: Place): number =>
  GONG.indexOf(gong) * 30 + du + fen / 60 + miao / 3600;

/** 黃道經度 of each lodge's 距星: 《儀象考成》 卷二–十三 at 1744, its 續編 卷四–十五 at 1844. */
export const SHIXIAN_PLACES: Record<LodgeId, readonly [at1744: Place, at1844: Place]> = {
  jiao: [['辰', 20, 16, 21], ['辰', 21, 41, 21]],
  kang: [['卯', 0, 55, 40], ['卯', 2, 20, 40]],
  di: [['卯', 11, 31, 40], ['卯', 12, 56, 40]],
  fang: [['卯', 29, 22, 25], ['寅', 0, 47, 25]],
  xin: [['寅', 4, 14, 24], ['寅', 5, 39, 24]],
  wei3: [['寅', 12, 29, 24], ['寅', 13, 54, 24]],
  ji: [['寅', 27, 40, 47], ['寅', 29, 5, 47]],
  dou: [['丑', 6, 35, 42], ['丑', 8, 1, 42]],
  niu: [['子', 0, 28, 57], ['子', 1, 55, 57]],
  nv: [['子', 8, 9, 6], ['子', 9, 36, 6]],
  xu: [['子', 19, 49, 22], ['子', 21, 16, 52]],
  wei1: [['子', 29, 47, 16], ['亥', 1, 14, 46]],
  shi: [['亥', 19, 54, 13], ['亥', 21, 19, 13]],
  bi13: [['戌', 5, 34, 50], ['戌', 6, 59, 50]],
  kui: [['戌', 18, 51, 8], ['戌', 20, 17, 8]],
  lou: [['酉', 0, 22, 59], ['酉', 1, 47, 59]],
  wei4: [['酉', 13, 20, 47], ['酉', 14, 45, 47]],
  mao: [['酉', 25, 50, 21], ['酉', 27, 15, 21]],
  bi18: [['申', 4, 53, 11], ['申', 6, 18, 11]],
  zi: [['申', 20, 7, 18], ['申', 21, 31, 18]],
  shen: [['申', 21, 6, 45], ['申', 22, 30, 45]],
  jing: [['未', 1, 43, 10], ['未', 3, 7, 10]],
  gui: [['午', 2, 9, 44], ['午', 3, 34, 44]],
  liu: [['午', 6, 44, 3], ['午', 8, 9, 3]],
  xing: [['午', 23, 42, 59], ['午', 25, 7, 59]],
  zhang: [['巳', 2, 8, 33], ['巳', 3, 33, 33]],
  yi: [['巳', 20, 11, 43], ['巳', 21, 36, 43]],
  zhen: [['辰', 7, 10, 58], ['辰', 8, 35, 58]],
};

/** 子正 of the day after the winter solstice that opens 乾隆九年: 1743-12-23 at 120°E. */
const EPOCH_JULIAN_DAY = 2358033.166667;
const TROPICAL_YEAR = 365.2422;

/** Years from the first catalogue to the second. */
const BETWEEN = 100;

/** 歲差, in degrees a year: 51″ under the first catalogue, 52″ under the second. */
const RATE_1744 = 51 / 3600;
const RATE_1844 = 52 / 3600;

/**
 * The longitude at which each 宿 begins under `xiudu: shixian`, aligned with `LODGES`.
 *
 * The edges stand still for a year, as the almanacs print them, and step at the winter
 * solstice from which the office counted its epochs. **Two things here are the engine's
 * and no text's**: the second catalogue is taken up at its own epoch, 1844, where a
 * hundred years at 51″ are the 1° 25′ that part most of its places from the first; and
 * the first is carried back before 1744, when the office had another.
 */
export function shixianBoundaries(julianDayUT: number): readonly number[] {
  const years = Math.floor((julianDayUT - EPOCH_JULIAN_DAY) / TROPICAL_YEAR);
  return LODGES.map(({ id }) => {
    const [first, second] = SHIXIAN_PLACES[id];
    const laid =
      years < BETWEEN
        ? longitude(first) + years * RATE_1744
        : longitude(second) + (years - BETWEEN) * RATE_1844;
    return ((laid % 360) + 360) % 360;
  });
}
