import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { almanacAt, monthStarOf, nineStarsFrom, NINE_STARS, yearStarOf } from '../src/almanac.js';
import { initEphemeris, type EphemerisContext } from '../src/ephemeris.js';
import { BRANCHES, yearGanzhi, type Branch } from '../src/ganzhi.js';

/**
 * 三元九星, 《欽定協紀辨方書》 卷八 leaves 二十四 to 三十, read on the 四庫 plate
 * on 2026-12-30. Both tables are copied from the leaf and not from the rule.
 */

/** 上元, 中元, 下元, and the years of the sixty the row serves. */
const YEARS: readonly (readonly [string, string])[] = [
  ['一四七', '甲子 癸酉 壬午 辛卯 庚子 己酉 戊午'],
  ['九三六', '乙丑 甲戌 癸未 壬辰 辛丑 庚戌 己未'],
  ['八二五', '丙寅 乙亥 甲申 癸巳 壬寅 辛亥 庚申'],
  ['七一四', '丁卯 丙子 乙酉 甲午 癸卯 壬子 辛酉'],
  ['六九三', '戊辰 丁丑 丙戌 乙未 甲辰 癸丑 壬戌'],
  ['五八二', '己巳 戊寅 丁亥 丙申 乙巳 甲寅 癸亥'],
  ['四七一', '庚午 己卯 戊子 丁酉 丙午 乙卯'],
  ['三六九', '辛未 庚辰 己丑 戊戌 丁未 丙辰'],
  ['二五八', '壬申 辛巳 庚寅 己亥 戊申 丁巳'],
];

/** 正月 to 十二月, by the group of the year's branch. */
const MONTHS: Record<string, string> = {
  子午卯酉: '八七六五四三二一九八七六',
  辰戌丑未: '五四三二一九八七六五四三',
  寅申巳亥: '二一九八七六五四三二一九',
};

describe('三元九星', () => {
  it('enters the centre as the table of years prints, over the 180 from 1684', () => {
    let seen = 0;
    for (let year = 1684; year < 1864; year += 1) {
      const pillar = yearGanzhi(year).hanzi;
      const row = YEARS.find(([, years]) => years.split(' ').includes(pillar));
      const yuan = Math.floor((year - 1684) / 60);
      expect(yearStarOf(year).hanzi[0], `${year} ${pillar}`).toBe(row?.[0][yuan]);
      seen += 1;
    }
    expect(seen).toBe(180);
    expect(YEARS.flatMap(([, years]) => years.split(' '))).toHaveLength(60);
  });

  it('comes round in a hundred and eighty years, on either side of 1684', () => {
    for (const year of [1504, 1864, 2044]) expect(yearStarOf(year).id).toBe('yibai');
    expect(yearStarOf(1984).id).toBe('qichi');
  });

  it('enters the centre as the table of months prints', () => {
    for (const [years, column] of Object.entries(MONTHS)) {
      for (const hanzi of years) {
        const year = BRANCHES.find((b) => b.hanzi === hanzi) as Branch;
        [...column].forEach((star, month) => {
          const branch = BRANCHES[(month + 2) % 12] as Branch;
          expect(monthStarOf(year, branch).hanzi[0], `${hanzi}年 ${month + 1}月`).toBe(star);
        });
      }
    }
  });

  it('lays the eight round 一白 as the book works 1684 out', () => {
    // 「一白入中宮，二黑在乾，三碧在兌，四綠在艮，五黃在離，六白在坎，七赤在坤，
    // 八白在震，九紫在巽」
    const laid = Object.fromEntries(
      nineStarsFrom(yearStarOf(1684)).map(({ palace, star }) => [palace.hanzi, star.hanzi]),
    );
    expect(laid).toEqual({
      中: '一白', 乾: '二黑', 兌: '三碧', 艮: '四綠', 離: '五黃',
      坎: '六白', 坤: '七赤', 震: '八白', 巽: '九紫',
    });
  });

  it('puts every star at home when 五黃 is at the centre', () => {
    for (const { palace, star } of nineStarsFrom(NINE_STARS[4]!)) {
      expect(star.number).toBe(palace.number);
    }
  });
});

describe('the nine stars on the page', () => {
  let context: EphemerisContext;
  beforeAll(() => { context = initEphemeris(); });
  afterAll(() => { context.close?.(); });

  const centres = (iso: string): string[] => {
    const page = almanacAt(Date.parse(iso) / 86_400_000 + 2_440_587.5, { shensha: 'xieji' }, context);
    return [page.nineStars.year, page.nineStars.month].map(
      (seats) => seats.find((seat) => seat.palace.number === 5)!.star.hanzi,
    );
  };

  it('turns year and month on the date of 立春, from its first hour', () => {
    // The Sun reaches 315° later that day; the page has it from midnight.
    // 2025 is 乙巳, whose twelfth month closes on 九紫.
    expect(centres('2026-02-03T23:00:00+08:00')).toEqual(['二黑', '九紫']);
    expect(centres('2026-02-04T00:30:00+08:00')).toEqual(['一白', '八白']);
  });
});
