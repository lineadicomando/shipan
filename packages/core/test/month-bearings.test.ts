import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { almanacAt, monthBearingsOf } from '../src/almanac.js';
import { initEphemeris, type EphemerisContext } from '../src/ephemeris.js';
import { BRANCHES, ganzhiOf, type Branch, type Ganzhi } from '../src/ganzhi.js';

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

const SIXTY = Array.from({ length: 60 }, (_, i) => ganzhiOf(i)) as Ganzhi[];
const branch = (hanzi: string): Ganzhi => SIXTY.find((g) => g.branch.hanzi === hanzi) as Ganzhi;
const column = (year: string, which: 0 | 1): string => run(branch(year), which);
const run = (year: Ganzhi, which: number): string =>
  Array.from({ length: 12 }, (_, m) =>
    monthBearingsOf(year, BRANCHES[(m + 2) % 12] as Branch)[which]?.palace.hanzi).join('');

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

/**
 * The five that fly, leaves 四 to 七 and 五十 to 五十七: thirty-two printed wheels,
 * from 正月 to 十二月, by the years each names.
 */
const FLOWN: Record<string, { by: 'stem' | 'branch'; wheels: Record<string, string> }> = {
  飛天祿: {
    by: 'stem',
    wheels: {
      甲: '中坎離艮兌乾中巽震坤坎離', 乙: '乾中坎離艮兌乾中巽震坤坎',
      丙戊: '艮兌乾中坎離艮兌乾中巽震', 丁己: '離艮兌乾中坎離艮兌乾中巽',
      庚: '坤坎離艮兌乾中坎離艮兌乾', 辛: '震坤坎離艮兌乾中坎離艮兌',
      壬: '中巽震坤坎離艮兌乾中坎離', 癸: '乾中巽震坤坎離艮兌乾中坎',
    },
  },
  飛天馬: {
    by: 'branch',
    wheels: {
      申子辰: '中坎離艮兌乾中巽震坤坎離', 巳酉丑: '中巽震坤坎離艮兌乾中坎離',
      寅午戌: '坤坎離艮兌乾中坎離艮兌乾', 亥卯未: '艮兌乾中坎離艮兌乾中巽震',
    },
  },
  飛天官符: {
    by: 'branch',
    wheels: {
      申子辰: '中巽震坤坎離艮兌乾中兌乾', 巳酉丑: '坤坎離艮兌乾中兌乾中巽震',
      寅午戌: '艮兌乾中兌乾中巽震坤坎離', 亥卯未: '中兌乾中巽震坤坎離艮兌乾',
    },
  },
  飛地官符: {
    by: 'branch',
    wheels: {
      子: '兌乾中兌乾中巽震坤坎離艮', 丑: '艮兌乾中兌乾中巽震坤坎離',
      寅: '離艮兌乾中兌乾中巽震坤坎', 卯: '坎離艮兌乾中兌乾中巽震坤',
      辰: '坤坎離艮兌乾中兌乾中巽震', 巳: '震坤坎離艮兌乾中兌乾中巽',
      午: '巽震坤坎離艮兌乾中兌乾中', 未: '中巽震坤坎離艮兌乾中兌乾',
      申: '乾中巽震坤坎離艮兌乾中兌', 酉: '兌乾中巽震坤坎離艮兌乾中',
      戌: '中兌乾中巽震坤坎離艮兌乾', 亥: '乾中兌乾中巽震坤坎離艮兌',
    },
  },
  飛大煞: {
    by: 'branch',
    wheels: {
      申子辰: '乾中巽震坤坎離艮兌乾中兌', 巳酉丑: '震坤坎離艮兌乾中兌乾中巽',
      寅午戌: '離艮兌乾中兌乾中巽震坤坎', 亥卯未: '乾中兌乾中巽震坤坎離艮兌',
    },
  },
};

describe('the five that fly from the centre', () => {
  it('stand where their thirty-two wheels print them, in all sixty years', () => {
    const names = monthBearingsOf(SIXTY[0] as Ganzhi, BRANCHES[2] as Branch).map(({ hanzi }) => hanzi);
    expect(Object.values(FLOWN).flatMap(({ wheels }) => Object.keys(wheels))).toHaveLength(32);
    for (const [name, { by, wheels }] of Object.entries(FLOWN)) {
      for (const year of SIXTY) {
        const printed = Object.entries(wheels).find(([years]) => years.includes(year[by].hanzi))?.[1];
        expect(run(year, names.indexOf(name)), `${name} ${year.hanzi}`).toBe(printed);
      }
    }
  });

  it('stand where the table of 甲戌 prints them, a second time in the same book', () => {
    // 內府 print, 卷十五: the pillar's rule for the first two, not the branch's.
    const year = SIXTY.find((g) => g.hanzi === '甲戌') as Ganzhi;
    expect([2, 3, 4, 5, 6].map((which) => run(year, which))).toEqual([
      '中坎離艮兌乾中巽震坤坎離', '坤坎離艮兌乾中坎離艮兌乾', '艮兌乾中兌乾中巽震坤坎離',
      '中兌乾中巽震坤坎離艮兌乾', '離艮兌乾中兌乾中巽震坤坎',
    ]);
  });

  it('lays the case the book works, 甲子 and 乙丑 over three months', () => {
    // 「正月丙寅入中宮，即祿馬同在中宮；二月丁卯入中宮……祿馬同在坎宮。乙丑年……二月己卯入中宮
    // ……祿在中宮，馬在巽宮；三月庚辰入中宮……祿在坎宮，馬在震宮」
    const both = (hanzi: string, month: number): string =>
      [2, 3].map((which) => run(SIXTY.find((g) => g.hanzi === hanzi) as Ganzhi, which)[month - 1]).join('');
    expect([both('甲子', 1), both('甲子', 2), both('乙丑', 2), both('乙丑', 3)]).toEqual(['中中', '坎坎', '中巽', '坎震']);
  });
});

describe('the bearings of the month on the page', () => {
  let context: EphemerisContext;
  beforeAll(() => { context = initEphemeris(); });
  afterAll(() => { context.close?.(); });

  it('turn on the date of the 節 with the rest of the page', () => {
    const on = (iso: string): string[] =>
      almanacAt(Date.parse(iso) / 86_400_000 + 2_440_587.5, { shensha: 'xieji' }, context)
        .monthBearings.slice(0, 2).map(({ palace }) => palace.hanzi);
    // 立春 of 2026: the twelfth month of 乙巳 against the first of 丙午.
    expect(on('2026-02-03T23:00:00+08:00')).toEqual(['坤', '離']);
    expect(on('2026-02-04T00:30:00+08:00')).toEqual(['中', '艮']);
  });
});
