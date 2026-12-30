import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { almanacAt, monthBearingsOf } from '../src/almanac.js';
import { initEphemeris, type EphemerisContext } from '../src/ephemeris.js';
import { BRANCHES, type Branch } from '../src/ganzhi.js';

/**
 * 小月建 and 大月建, 《欽定協紀辨方書》 卷八 leaves 五十八 to 六十三, read on the
 * 四庫 plate on 2026-12-30. The strings are the five printed wheels, copied off
 * the leaf and not off the rule, from 正月 to 十二月.
 */
const SMALL: Record<string, string> = {
  子寅辰午申戌: '中乾兌艮離坎坤震巽中乾兌',
  丑卯巳未酉亥: '離坎坤震巽中乾兌艮離坎坤',
};
const GREAT: Record<string, string> = {
  子午卯酉: '艮兌乾中巽震坤坎離艮兌乾',
  辰戌丑未: '中巽震坤坎離艮兌乾中巽震',
  寅申巳亥: '坤坎離艮兌乾中巽震坤坎離',
};

/**
 * The same two in the 年表 of the 內府 print, 卷十五 and 卷十八: three years on
 * which the 選擇宗鏡's rule by the stem would open 大月建 elsewhere.
 */
const YEARS: readonly (readonly [string, string, string])[] = [
  ['甲戌', '中乾兌艮離坎坤震巽中乾兌', '中巽震坤坎離艮兌乾中巽震'],
  ['乙亥', '離坎坤震巽中乾兌艮離坎坤', '坤坎離艮兌乾中巽震坤坎離'],
  ['丙午', '中乾兌艮離坎坤震巽中乾兌', '艮兌乾中巽震坤坎離艮兌乾'],
];

const branch = (hanzi: string): Branch => BRANCHES.find((b) => b.hanzi === hanzi) as Branch;
const column = (year: string, which: 0 | 1): string =>
  Array.from({ length: 12 }, (_, m) =>
    monthBearingsOf(branch(year), BRANCHES[(m + 2) % 12] as Branch)[which]?.palace.hanzi).join('');

describe('小月建 and 大月建', () => {
  it('stand where the five wheels print them, every year and month', () => {
    let seen = 0;
    for (const [wheels, which] of [[SMALL, 0], [GREAT, 1]] as const) {
      for (const [years, printed] of Object.entries(wheels)) {
        for (const year of years) {
          expect(column(year, which), year).toBe(printed);
          seen += 1;
        }
      }
    }
    expect(seen).toBe(24);
  });

  it('stand where the tables of 甲戌, 乙亥 and 丙午 print them', () => {
    for (const [year, small, great] of YEARS) {
      expect(column(year[1] as string, 0), year).toBe(small);
      expect(column(year[1] as string, 1), year).toBe(great);
    }
  });
});

describe('the bearings of the month on the page', () => {
  let context: EphemerisContext;
  beforeAll(() => { context = initEphemeris(); });
  afterAll(() => { context.close?.(); });

  it('turn on the date of the 節 with the rest of the page', () => {
    const on = (iso: string): string[] =>
      almanacAt(Date.parse(iso) / 86_400_000 + 2_440_587.5, { shensha: 'xieji' }, context)
        .monthBearings.map(({ palace }) => palace.hanzi);
    // 立春 of 2026: the twelfth month of 乙巳 against the first of 丙午.
    expect(on('2026-02-03T23:00:00+08:00')).toEqual(['坤', '離']);
    expect(on('2026-02-04T00:30:00+08:00')).toEqual(['中', '艮']);
  });
});
