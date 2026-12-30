import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { initEphemeris } from '../src/ephemeris.js';
import { yearGanzhi } from '../src/ganzhi.js';
import { resolveMoment } from '../src/pillars.js';
import { resolveTime } from '../src/time.js';
import { DEFAULT_OPTIONS } from '../src/types.js';
import {
  DEFAULT_TAIYI_OPTIONS,
  TAIYI_GODS,
  taiyiBoard,
  taiyiDayBoard,
  taiyiHourBoard,
  taiyiJu,
  taiyiPatternName,
  taiyiYearAt,
  type TaiyiOptions,
} from '../src/taiyi.js';

/**
 * 太乙 is checked against the text that states it, and now against more.
 *
 * There is no `lunar-javascript` here. One open program lays this board,
 * kintaiyi; it was run against this on 2026-12-24 and types in the tables this
 * computes (`docs/sources.md` § "kintaiyi, run against the engine"). The closed
 * ones disagree with each other. So the reference is
 * 《太乙金鏡式經》 itself, which happens to be unusually well equipped to be
 * one. 卷三 prints a 立成 of seventy-two rows twice over, 卷一, 卷六 and 卷九
 * work individual boards, and 卷二 lists twenty-six datable 甲子 years against
 * the 紀 each falls in. That is the tradition auditing itself rather than an
 * independent implementation, and it is **weaker evidence** than the pillars
 * have — every surface says so — but it is evidence over the whole domain: the
 * tables below cover all one hundred and forty-four rows of both 局, and every
 * quantity in them is produced by the same code the year board is.
 *
 * **What is no longer true is that nothing else can.** The last describe block
 * here is checked against evidence written by nobody teaching the method — a
 * dynastic annal's eleven dated positions, three Song acts of state, and a
 * modern study that works six boards from the other lineage's count.
 */

const options: TaiyiOptions = DEFAULT_TAIYI_OPTIONS;

/**
 * 卷三 陽局天目地目計神主客大小將立成, all seventy-two rows.
 *
 * Each row is 太乙宮, 天目, 主算, 客目 (始擊), 客算, 計神 — the columns the
 * table prints for every row. 大將 and 參將 it prints only for the first,
 * which is why those are checked from the worked boards further down.
 */
const YANG_JU = `
1  乾 武德 7  大武 13 寅
2  乾 太蔟 6  陰主 1  丑
3  乾 陰主 1  大義 40 子
4  離 陰德 25 陽德 17 亥
5  離 陰德 25 呂申 14 戌
6  離 大義 25 太陽 10 酉
7  艮 地主 8  太神 25 申
8  艮 陽德 1  大武 22 未
9  艮 和德 3  太蔟 15 午
10 震 呂申 1  陰德 12 巳
11 震 高叢 4  陽德 4  辰
12 震 太陽 37 呂申 1  卯
13 兌 太炅 18 太陽 19 寅
14 兌 太神 10 大威 9  丑
15 兌 大威 9  大武 7  子
16 坤 天道 1  太蔟 33 亥
17 坤 大武 7  大義 27 戌
18 坤 大武 7  地主 26 酉
19 坎 武德 8  和德 32 申
20 坎 太蔟 7  太陽 26 未
21 坎 陰主 2  太神 17 午
22 巽 陰德 16 天道 30 巳
23 巽 陰德 16 武德 23 辰
24 巽 大義 16 陰主 17 卯
25 乾 地主 39 大義 40 寅
26 乾 陽德 32 和德 31 丑
27 乾 和德 31 高叢 28 子
28 離 呂申 14 太炅 9  亥
29 離 高叢 13 天道 39 戌
30 離 太陽 10 武德 32 酉
31 艮 太炅 33 陰主 10 申
32 艮 太神 25 地主 8  未
33 艮 大威 24 和德 3  午
34 震 天道 26 高叢 4  巳
35 震 大武 25 太神 28 辰
36 震 大武 25 大威 27 卯
37 兌 武德 1  大武 7  寅
38 兌 太蔟 6  陰主 35 丑
39 兌 陰主 25 大義 34 子
40 坤 陰德 27 陽德 19 亥
41 坤 陰德 27 呂申 16 戌
42 坤 大義 27 太陽 12 酉
43 坎 地主 8  太神 17 申
44 坎 陽德 33 大武 14 未
45 坎 和德 32 太蔟 7  午
46 巽 呂申 5  陰德 16 巳
47 巽 高叢 4  陽德 8  辰
48 巽 太陽 1  呂申 5  卯
49 乾 太炅 24 太陽 25 寅
50 乾 太神 6  大威 15 丑
51 乾 大威 15 大武 13 子
52 離 天道 39 太蔟 31 亥
53 離 大武 38 大義 25 戌
54 離 大武 38 地主 24 酉
55 艮 武德 16 和德 3  申
56 艮 太蔟 15 太陽 34 未
57 艮 陰主 10 太神 25 午
58 震 陰德 12 天道 26 巳
59 震 陰德 12 武德 19 辰
60 震 大義 12 陰主 13 卯
61 兌 地主 33 大義 34 寅
62 兌 陽德 26 和德 25 丑
63 兌 和德 25 高叢 22 子
64 坤 呂申 16 太炅 11 亥
65 坤 高叢 15 天道 1  戌
66 坤 太陽 12 武德 34 酉
67 坎 太炅 25 陰主 2  申
68 坎 太神 17 地主 8  未
69 坎 大威 16 和德 32 午
70 巽 天道 30 高叢 4  巳
71 巽 大武 29 太神 32 辰
72 巽 大武 29 大威 31 卯
`;

/** 卷三 隂局天目地目計神主客大小將立成, the same seventy-two counted backwards. */
const YIN_JU = `
1  巽 呂申 5  大武 29 申
2  巽 高叢 4  陰主 17 未
3  巽 太陽 1  大義 16 午
4  坎 太炅 25 陽德 33 巳
5  坎 太炅 25 呂申 30 辰
6  坎 太神 17 太陽 26 卯
7  坤 大威 2  太神 3  寅
8  坤 天道 1  大武 7  丑
9  坤 大武 7  太蔟 33 子
10 兌 武德 1  陰德 34 亥
11 兌 太蔟 6  陽德 36 戌
12 兌 陰主 35 呂申 23 酉
13 震 陰德 12 太陽 37 申
14 震 大義 12 大威 27 未
15 震 地主 11 大武 29 午
16 艮 陽德 1  太蔟 15 巳
17 艮 和德 3  大義 9  辰
18 艮 和德 3  地主 8  卯
19 離 呂申 14 和德 16 寅
20 離 高叢 13 太陽 10 丑
21 離 太陽 10 太神 1  子
22 乾 太炅 24 天道 14 亥
23 乾 太炅 24 武德 7  戌
24 乾 太神 16 陰主 1  酉
25 巽 大威 21 大義 16 申
26 巽 天道 31 和德 7  未
27 巽 大武 39 高叢 4  午
28 坎 武德 8  太炅 25 巳
29 坎 太蔟 7  天道 15 辰
30 坎 陰主 2  武德 8  卯
31 坤 陰德 27 陰主 28 寅
32 坤 大義 27 地主 26 丑
33 坤 地主 26 和德 18 子
34 兌 陽德 26 高叢 22 亥
35 兌 和德 25 太神 10 戌
36 兌 和德 25 大威 9  酉
37 震 呂申 1  大威 25 申
38 震 高叢 4  陰主 13 未
39 震 太陽 37 大義 12 午
40 艮 太炅 33 陽德 1  巳
41 艮 太炅 33 呂申 38 辰
42 艮 太神 25 太陽 34 卯
43 離 大威 2  大武 38 寅
44 離 天道 39 太蔟 31 丑
45 離 大武 38 太蔟 31 子
46 乾 武德 7  陰德 2  亥
47 乾 太蔟 6  陽德 32 戌
48 乾 陰主 1  呂申 29 酉
49 巽 陰德 16 太陽 1  申
50 巽 大義 16 大威 31 未
51 巽 地主 15 大武 29 午
52 坎 陽德 33 太蔟 7  巳
53 坎 和德 32 大義 1  辰
54 坎 和德 32 地主 8  卯
55 坤 呂申 16 和德 18 寅
56 坤 高叢 15 太陽 12 丑
57 坤 太陽 12 太神 3  子
58 兌 太炅 18 天道 8  亥
59 兌 太炅 18 武德 1  戌
60 兌 太神 10 陰主 35 酉
61 震 大威 27 大義 12 申
62 震 天道 26 和德 3  未
63 震 大武 25 高叢 4  午
64 艮 武德 16 太炅 33 巳
65 艮 太蔟 15 天道 23 辰
66 艮 陰主 10 武德 16 卯
67 離 陰德 25 陰主 26 寅
68 離 大義 25 地主 24 丑
69 離 地主 24 和德 16 子
70 乾 陽德 22 高叢 28 亥
71 乾 和德 31 太神 16 戌
72 乾 和德 31 大威 15 酉
`;

interface Row {
  ju: number;
  palace: string;
  wenchang: string;
  hostCount: number;
  shiji: string;
  guestCount: number;
  jishen: string;
}

function rows(table: string): Row[] {
  return table
    .trim()
    .split('\n')
    .map((line) => {
      const [ju, palace, wenchang, host, shiji, guest, jishen] = line.trim().split(/\s+/) as string[];
      return {
        ju: Number(ju),
        palace: palace as string,
        wenchang: wenchang as string,
        hostCount: Number(host),
        shiji: shiji as string,
        guestCount: Number(guest),
        jishen: jishen as string,
      };
    });
}

/**
 * Where the printed tables and the procedure they print disagree.
 *
 * Fourteen cells out of eight hundred and sixty-four, across twelve rows, and
 * **thirteen of them are settled by the text against itself**: the same
 * configuration — the same eye,
 * on the same seat, with 太乙 in the same palace — is printed elsewhere in one
 * of the two tables with the value the procedure gives, so the odd cell is a
 * copying error and the witness is named beside it. They are kept here rather
 * than corrected in the fixture above, because a fixture quietly edited to
 * agree with the code under test has stopped being evidence.
 *
 * The fourteenth, 隂局 46, has no parallel row. It is the only place either
 * table shows a 正宮 eye standing in 太乙's own palace at 一宮, and 陽局 43
 * shows the same case at 八宮 — 地主 for 天目, 太乙 in 八宮, 主算 八 — which
 * is the rule 「至太乙宫止」 applied to a walk of no length. One is what that
 * rule gives at 一宮; the table prints 二.
 */
const ERRATA: readonly {
  dun: 'yang' | 'yin';
  ju: number;
  column: keyof Row;
  computed: string | number;
  witness: string;
}[] = [
  { dun: 'yang', ju: 39, column: 'hostCount', computed: 35, witness: '隂局 60, and 陽局 38 beside it' },
  { dun: 'yang', ju: 50, column: 'hostCount', computed: 16, witness: '隂局 24' },
  { dun: 'yin', ju: 11, column: 'guestCount', computed: 26, witness: '陽局 62' },
  { dun: 'yin', ju: 15, column: 'guestCount', computed: 25, witness: '陽局 35 and 隂局 63' },
  { dun: 'yin', ju: 25, column: 'hostCount', computed: 31, witness: '隂局 50' },
  { dun: 'yin', ju: 26, column: 'hostCount', computed: 30, witness: '陽局 70' },
  { dun: 'yin', ju: 27, column: 'hostCount', computed: 29, witness: '卷一 推太乙當時法, which states 主筭得二十九' },
  { dun: 'yin', ju: 37, column: 'shiji', computed: '大武', witness: '隂局 1, on the same 天目 and 計神' },
  { dun: 'yin', ju: 43, column: 'shiji', computed: '太神', witness: '隂局 21' },
  { dun: 'yin', ju: 43, column: 'guestCount', computed: 1, witness: '隂局 21' },
  { dun: 'yin', ju: 44, column: 'shiji', computed: '大武', witness: '陽局 53 and 54' },
  { dun: 'yin', ju: 44, column: 'guestCount', computed: 38, witness: '陽局 53 and 54' },
  { dun: 'yin', ju: 46, column: 'guestCount', computed: 1, witness: '陽局 43, the same case at 八宮' },
  { dun: 'yin', ju: 70, column: 'hostCount', computed: 32, witness: '陽局 26' },
];

describe('the 立成 of seventy-two', () => {
  for (const [dun, table] of [
    ['yang', YANG_JU],
    ['yin', YIN_JU],
  ] as const) {
    it(`reproduces every row of the ${dun} 局`, () => {
      const printed = rows(table);
      expect(printed).toHaveLength(72);

      // The printed table with its known errata applied, each one carrying the
      // row elsewhere in the text that settles it.
      const expected = printed.map((row) => {
        const amended = { ...row };
        for (const erratum of ERRATA) {
          if (erratum.dun !== dun || erratum.ju !== row.ju) continue;
          (amended[erratum.column] as string | number) = erratum.computed;
        }
        return amended;
      });

      const produced = printed.map((row) => {
        const board = taiyiJu(row.ju, dun, options);
        return {
          ju: row.ju,
          palace: board.taiyi.palace.hanzi,
          wenchang: board.wenchang.hanzi,
          hostCount: board.host.count,
          shiji: board.shiji.hanzi,
          guestCount: board.guest.count,
          jishen: board.jishen.hanzi,
        };
      });

      expect(produced).toEqual(expected);
    });
  }

  it('diverges from the printed tables in those cells and no others', () => {
    const diverging = (['yang', 'yin'] as const).flatMap((dun) =>
      rows(dun === 'yang' ? YANG_JU : YIN_JU).flatMap((row) => {
        const board = taiyiJu(row.ju, dun, options);
        const produced: Record<string, string | number> = {
          palace: board.taiyi.palace.hanzi,
          wenchang: board.wenchang.hanzi,
          hostCount: board.host.count,
          shiji: board.shiji.hanzi,
          guestCount: board.guest.count,
          jishen: board.jishen.hanzi,
        };
        return Object.keys(produced)
          .filter((column) => produced[column] !== row[column as keyof Row])
          .map((column) => `${dun} ${row.ju} ${column}`);
      }),
    );

    expect(new Set(diverging)).toEqual(
      new Set(ERRATA.map((erratum) => `${erratum.dun} ${erratum.ju} ${erratum.column}`)),
    );
  });

  it('walks three years to a palace and twenty-four to the circuit', () => {
    const walked = Array.from({ length: 24 }, (_, index) => taiyiJu(index + 1, 'yang', options));
    expect(walked.map((board) => board.taiyi.palace.number)).toEqual([
      1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9,
    ]);
    expect(walked.map((board) => board.taiyi.year)).toEqual([
      1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3,
    ]);
  });
});

/**
 * The boards the text works out in words, each naming its own 局.
 *
 * These are the only place 大將 and 參將 are printed often enough to check,
 * and they are what settled the 參將 before a second witness stated it: this
 * text never states the step, and fourteen worked instances put it a quarter
 * turn clockwise from the 大將 without a single exception. The rule that says
 * so in words is checked further down, against 《統宗》.
 */
describe('the worked boards', () => {
  const worked = [
    // 卷六 推白雲捲空術三 — 「太乙在一宫，武徳為天目，主筭七，大將七，參將
    // 一，寅為計神，始擊将臨大武，客筭十三，大將三，參將九」. The chapter
    // calls it 第二局 and prints the first; the 局 is what the values fit.
    { ju: 1, dun: 'yang', host: [7, 7, 1], guest: [13, 3, 9] },
    // 卷六 推雷公入水術五 — 第一甲子元十三局.
    { ju: 13, dun: 'yang', host: [18, 8, 4], guest: [19, 9, 7] },
    // 卷六 推白龍得雲術六 — 第一甲子元二十二局.
    { ju: 22, dun: 'yang', host: [16, 6, 8], guest: [30, 3, 9] },
    // 卷六 推逥軍無言術七 — 第一紀第一甲子元二十八局.
    { ju: 28, dun: 'yang', host: [14, 4, 2], guest: [9, 9, 7] },
    // 卷九 推敵使言虚實 — 陽遁第一紀二十五局, 「客筭四十，大將四宫，參將二
    // 宫」. The count that settles how a whole number of tens reduces.
    { ju: 25, dun: 'yang', guest: [40, 4, 2] },
    // 卷九 推敵國有無間諜 — 陽遁第一紀第二局, 「客計得一，客大將一」.
    { ju: 2, dun: 'yang', guest: [1, 1, 3] },
    // 卷九 推敵國動靜 — 隂遁第三紀第五十二局, 「客計得七，大将七，參将一」.
    { ju: 52, dun: 'yin', guest: [7, 7, 1] },
    // 卷一 推太乙當時法 — 隂遁第六紀壬子元二十七局, 「太乙在九宫，大武為天
    // 目，午為計神，巳為合神，主筭得二十九，主大將在九宫，主參將在七宫…客
    // 筭得單四，客大將在四宫，參將在二宫」. The one worked board that states
    // a 主算 the 立成 prints differently, and it agrees with the procedure.
    { ju: 27, dun: 'yin', host: [29, 9, 7], guest: [4, 4, 2] },
  ] as const;

  for (const board of worked) {
    it(`agrees with the ${board.dun} board at 局 ${board.ju}`, () => {
      const cast = taiyiJu(board.ju, board.dun, options);
      for (const [side, expected] of [
        ['host', 'host' in board ? board.host : undefined],
        ['guest', 'guest' in board ? board.guest : undefined],
      ] as const) {
        if (!expected) continue;
        const party = cast[side];
        expect([party.count, party.general.number, party.assistant.number]).toEqual([...expected]);
      }
    });
  }

  it('reads the guest count of 卷九 第八局 off the board', () => {
    // 「陽遁第一紀第八局…太乙在三宫…陽徳為天目，未為計神，始擊將在大武，
    // 客筭二十二」.
    const cast = taiyiJu(8, 'yang', options);
    expect(cast.taiyi.palace.number).toBe(3);
    expect(cast.wenchang.hanzi).toBe('陽德');
    expect(cast.jishen.hanzi).toBe('未');
    expect(cast.shiji.hanzi).toBe('大武');
    expect(cast.guest.count).toBe(22);
  });
});

/**
 * 開元十二年甲子, the year the whole epoch is anchored on.
 *
 * The text states the board of this year piece by piece across four chapters,
 * and it is the one year every count in it can be checked at once.
 */
describe('開元十二年 (724)', () => {
  const board = taiyiBoard({ year: 724 }, options);

  it('is 甲子, which is what the count of 積年 has to yield', () => {
    // 「置上元甲子積年，以三百六十去之，不盡以六十去之，又不盡，命甲子筭外」.
    expect(board.sui.hanzi).toBe('甲子');
    expect(board.accumulated.taiyi).toBe(1_937_281);
  });

  it('stands in the third 紀, which 卷二 says it does', () => {
    // 「大唐開元十二年甲子入第三紀」.
    expect(board.liuji).toEqual({ number: 3, year: 1 });
  });

  it('stands in the second 元, the one 丙子 opens', () => {
    // 121 into the 周紀: one 元 of seventy-two gone, and 49 into the next.
    expect(board.yuan.number).toBe(2);
    expect(board.yuan.head.hanzi).toBe('丙子');
  });

  it('falls on 局 49 and opens the walk of 太乙', () => {
    expect(board.ju).toBe(49);
    expect(board.taiyi.palace.number).toBe(1);
    expect(board.taiyi.palace.hanzi).toBe('乾');
    expect(board.taiyi.year).toBe(1);
  });

  it('seats the two eyes and the two counts as the 立成 prints them', () => {
    expect(board.wenchang.hanzi).toBe('太炅');
    expect(board.shiji.hanzi).toBe('太陽');
    expect(board.host.count).toBe(24);
    expect(board.guest.count).toBe(25);
    expect(board.jishen.hanzi).toBe('寅');
    // 卷一 推六紀月建法: 「太乙在一宫，武徳為天目，計神寅，合神丑」.
    expect(board.heshen.hanzi).toBe('丑');
  });

  it('takes 開門 as its 直使, which 卷一 checks against a date', () => {
    // 「假令今開元十二年甲子，即開門為直使，至三十一年甲午嵗即休門為直使」.
    expect(board.gate.gate.hanzi).toBe('開門');
    expect(board.gate.year).toBe(1);
    expect(taiyiBoard({ year: 754 }, options).gate.gate.hanzi).toBe('休門');
    expect(taiyiBoard({ year: 753 }, options).gate.gate.hanzi).toBe('開門');
  });

  it('puts 五福 in 遼東 in its eleventh year, which the text says outright', () => {
    // 「今開元十二年甲子在遼東十一年也」 — 黃始宮, 在遼東之艮地.
    expect(board.wufu.palace.hanzi).toBe('黃始宮');
    expect(board.wufu.palace.palace.hanzi).toBe('艮');
    expect(board.wufu.year).toBe(11);
  });

  it('has 大遊 three hundred and seventy-one years into its era', () => {
    // 「今從晉穆帝永和十年甲寅為上元，至今開元十二年甲子計三百七十一年也，
    // 不足以紀法除之，即為入上元第一紀三百七十一年」.
    expect(board.accumulated.wufu % 4320).toBe(371);
  });

  /**
   * 卷五 gives the three bases three different periods over the same ring of
   * twelve, and the period travels beside the count because the count alone is
   * unreadable in a way that does not look unreadable.
   *
   * 民基 is the one that shows why. It moves a fief every year, so its count is
   * the constant 1 and can never say anything else — and printed as a bare `1`
   * beside a sovereign at `23` it was read as a base newly begun, which is a
   * reading of something nobody computed. The invariant is the point: whatever
   * the year, the people are 1 of 1.
   */
  /**
   * The sentence that earns the fortune, carried beside it.
   *
   * 卷三 states each condition three times over — an 經曰 giving the trigger, a
   * 之義 or 者…也 saying what the shape *is*, and 若… / 嵗計遇之… clauses saying
   * what will befall the realm. Only the middle kind travels, for the reason
   * `Pattern.valence` travels. What is asserted here is the line between the
   * two: the characterisation is in, the omen is out, and neither is this
   * engine's words.
   */
  it('carries what 卷三 says each condition is, and none of what it foretells', () => {
    const clauses = new Map(
      (['yan', 'ji', 'po', 'qiu', 'guan', 'ge'] as const).map((id) => [
        id,
        taiyiPatternName(id).meaning,
      ]),
    );

    expect(clauses.get('yan')).toBe('掩襲刼殺之義');
    expect(clauses.get('qiu')).toBe('囚者，簒戮之義也');
    expect(clauses.get('ge')).toBe('言政事上下格也');

    for (const [id, clause] of clauses) {
      expect(clause, id).toBeDefined();
      // The omens the chapter puts around each one. A clause that grew to
      // include any of these would be the dynastic layer arriving inside the
      // quantity that was admitted precisely because it is not that.
      for (const omen of ['嵗計遇', '王綱失序', '人君慎之', '大凶', '必敗', '禳']) {
        expect(clause, `${id} carries the omen ${omen}`).not.toContain(omen);
      }
    }
  });

  /**
   * 對 has no such sentence, and the absence is the entry rather than a gap
   * somebody forgot to fill. 卷三 gives it a trigger and then a 若…皆為… list of
   * events — 「大臣懐二心，君逐良將…」 — and nothing that says what 對 *is*.
   * Where the sources say nothing, the silence travels; a seventh line invented
   * so the table looked even would be this engine founding a school.
   */
  it('leaves 對 without one, because 卷三 gives it none', () => {
    expect(taiyiPatternName('dui').meaning).toBeUndefined();
    expect(taiyiPatternName('dui').valence).toBeDefined();
  });

  it('carries the period of each base, so a constant cannot read as news', () => {
    expect(board.sanji.jun.period).toBe(30);
    expect(board.sanji.chen.period).toBe(3);
    expect(board.sanji.min.period).toBe(1);

    for (const year of [1, 724, 1644, 2026, 9999]) {
      const other = taiyiBoard({ year }, DEFAULT_TAIYI_OPTIONS);
      expect(other.sanji.min.year).toBe(1);
      expect(other.sanji.jun.year).toBeLessThanOrEqual(other.sanji.jun.period);
      expect(other.sanji.chen.year).toBeLessThanOrEqual(other.sanji.chen.period);
    }
  });
});

/**
 * 卷二 推帝王年紀法 — twenty-six 甲子 years, each with the 紀 it enters.
 *
 * The longest check the text offers, and the only one that reaches outside the
 * Tang: it spans 837 BCE to 724 CE and every entry is a datable reign year.
 * One is transposed in the transmitted text — 周惠王二十一年 and 周桓王三年
 * stand in each other's place, and 桓王三年 is the 甲子 that belongs third —
 * so the list here carries the years the sequence requires, and the wrinkle is
 * written down in `docs/sources.md` rather than smoothed away.
 */
describe('the five 元 of a 周紀', () => {
  it('opens each on the year whose 太歲 is the 子 it is named for, and on 局 1', () => {
    const opened = [];
    for (let year = 724; year < 724 + 360; year += 1) {
      const board = taiyiBoard({ year }, options);
      // 局 runs on inside its 元, and the two together are the place in the 周紀.
      expect((board.yuan.number - 1) * 72 + board.ju).toBe(((year - 724 + 120) % 360) + 1);
      if (board.ju === 1) {
        expect(board.yuan.head.hanzi).toBe(board.sui.hanzi);
        opened.push(`${board.yuan.number}${board.yuan.head.hanzi}`);
      }
    }
    expect(opened.sort()).toEqual(['1甲子', '2丙子', '3戊子', '4庚子', '5壬子']);
  });
});

describe('the twenty-six reigns of 卷二', () => {
  it('enters the 紀 the text assigns, at every one of them', () => {
    const first = 724 - 1560; // 周厲王三十七年甲子, 837 BCE in astronomical numbering.
    const entered = Array.from({ length: 26 }, (_, index) => {
      const year = first + index * 60;
      const board = taiyiBoard({ year }, options);
      expect(board.sui.hanzi).toBe('甲子');
      expect(board.liuji.year).toBe(1);
      return board.liuji.number;
    });

    // 第一紀 through 第六紀, over and over, for twenty-six sixties.
    expect(entered).toEqual([
      1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6, 1, 2,
    ]);
  });
});

/**
 * The checks that do not come from 《太乙金鏡式經》 — the first this board has.
 *
 * Everything above is the text auditing itself, which is what the 太乙 section
 * of `docs/sources.md` says it is worth. These are not: **中國古代星占學**
 * (盧央, 中國科學技術出版社 2007) 第五章 lays this board out from the two
 * surviving lineages, quotes eleven dated positions out of a dynastic history,
 * works six boards through every step, and reads the 五福 against three acts of
 * the Song government. None of that was written to check an implementation,
 * which is exactly what makes it one.
 *
 * The years are astronomical: 207 BCE is −206.
 */
describe('the checks that come from outside the text', () => {
  /** A year before the era, in the numbering `taiyiBoard` counts in. */
  const bce = (year: number) => 1 - year;

  /**
   * 《南齊書》卷一 — eleven years, each with the palace 太乙 stood in.
   *
   * 蕭子顯 records them for reigns from 漢 to 宋, and 盧央 quotes the passage
   * whole at p. 468 to adjudicate between the three 上元積年 in circulation:
   * 《金鏡》 and 《統宗》 give the palace the history gives, 《太乙淘金歌》 is
   * out by a 元 (his word, and not this board's 元法 of 72, which is a whole
   * number of 24-year rounds and would move nothing) and gives nine where the history says four,
   * 「故不能採納」.
   *
   * **This is the only evidence on this board that was not written by somebody
   * teaching the method.** A court astronomer's figure, entered in an annal for
   * a dated year, and this engine reproduces all eleven — with the 太歲 of each
   * agreeing with the reign year that names it, which is what shows the years
   * were converted right and not merely the palaces guessed.
   */
  const ANNALS: readonly { reign: string; year: number; palace: number; sui?: string }[] = [
    { reign: '漢高五年', year: bce(202), palace: 4, sui: '己亥' },
    { reign: '晉元興二年', year: 403, palace: 7 },
    { reign: '晉元興三年', year: 404, palace: 7 },
    { reign: '宋元嘉元年', year: 424, palace: 6, sui: '甲子' },
    { reign: '宋元嘉七年', year: 430, palace: 8 },
    { reign: '宋元嘉十八年', year: 441, palace: 2 },
    { reign: '宋泰始元年', year: 465, palace: 2, sui: '乙巳' },
    { reign: '宋泰始二年', year: 466, palace: 3 },
    { reign: '宋元徽二年', year: 474, palace: 6 },
    { reign: '宋元徽四年', year: 476, palace: 7 },
    { reign: '宋升明元年', year: 477, palace: 7, sui: '丁巳' },
  ];

  it.each(ANNALS)('stands where 《南齊書》 puts it in $reign', ({ year, palace, sui }) => {
    const board = taiyiBoard({ year }, options);
    expect(board.taiyi.palace.number).toBe(palace);
    if (sui) expect(board.sui.hanzi).toBe(sui);
  });

  /**
   * The boards 盧央 works step by step, each from a stated 積年.
   *
   * 589 is the fullest — pp. 469 to 477 run one year through all eight steps of
   * the 布式 and print the finished figure as 圖 5-7 — and the others come out
   * of 太乙式格局, where each is worked to name a configuration. `era` is the
   * 元 the sources address a board by, 「第五壬子元 58 局」: five 元 of seventy-
   * two to a 周紀, and the engine carries the 紀 and the 局 without ever naming
   * the 元, so the test derives it from the count the board hands over.
   */
  const WORKED: readonly {
    what: string;
    year: number;
    era: number;
    ju: number;
    palace: number;
    wenchang: string;
    jishen?: string;
    shiji?: string;
    host?: readonly [number, number, number];
    guest?: readonly [number, number, number];
  }[] = [
    // 陳後主禎明三年己酉 (589), 第五壬子元 58 局 — the whole 布式, 圖 5-7.
    // 「主算…1＋8＋3＝12」, 「客算…1＋7＋6＋1＋8＋3＝26」.
    {
      what: '陳禎明三年 (589)',
      year: 589,
      era: 5,
      ju: 58,
      palace: 4,
      wenchang: '陰德',
      jishen: '巳',
      shiji: '天道',
      host: [12, 2, 6],
      guest: [26, 6, 8],
    },
    // 唐文宗太和四年庚戌 (830), 第四庚子元 11 局 — 關囚. The 天目 stands in
    // 太乙's own palace, so the count is the opening term alone: 「主算得 4」.
    // It is the case that settles 陰局 46 of the 立成 from outside the text.
    {
      what: '唐太和四年 (830)',
      year: 830,
      era: 4,
      ju: 11,
      palace: 4,
      wenchang: '高叢',
      jishen: '辰',
      shiji: '陽德',
      host: [4, 4, 2],
      guest: [4, 4, 2],
    },
    // 漢安帝延光三年甲子 (124), 第四庚子元 25 局 — 外辰擊, and the one case
    // that puts a whole number of tens to the test: 「客算得 40，客大將居四宮」.
    {
      what: '漢延光三年 (124)',
      year: 124,
      era: 4,
      ju: 25,
      palace: 1,
      wenchang: '地主',
      jishen: '寅',
      shiji: '大義',
      host: [39, 9, 7],
      guest: [40, 4, 2],
    },
    // 秦始皇三十七年辛卯 (210 BCE), 第四庚子元 52 局 — three 迫 on one board.
    {
      what: '秦始皇三十七年 (210 BCE)',
      year: bce(210),
      era: 4,
      ju: 52,
      palace: 2,
      wenchang: '天道',
      host: [39, 9, 7],
    },
    // 後晉天福五年庚子 (940), 第五壬子元 49 局 — 格對, and the 客算 25 that
    // seats both of the guest's generals in the centre. See 杜塞 below.
    {
      what: '後晉天福五年 (940)',
      year: 940,
      era: 5,
      ju: 49,
      palace: 1,
      wenchang: '太炅',
      shiji: '太陽',
      guest: [25, 5, 5],
    },
  ];

  it.each(WORKED)('lays $what as 中國古代星占學 works it', (worked) => {
    const board = taiyiBoard({ year: worked.year }, options);
    // 元 — five of seventy-two to a 周紀, counted 筭外 like everything here.
    expect(Math.floor((((board.accumulated.taiyi - 1) % 360) % 360) / 72) + 1).toBe(worked.era);
    expect(board.ju).toBe(worked.ju);
    expect(board.taiyi.palace.number).toBe(worked.palace);
    expect(board.wenchang.hanzi).toBe(worked.wenchang);
    if (worked.jishen) expect(board.jishen.hanzi).toBe(worked.jishen);
    if (worked.shiji) expect(board.shiji.hanzi).toBe(worked.shiji);
    for (const [side, expected] of [
      ['host', worked.host],
      ['guest', worked.guest],
    ] as const) {
      if (!expected) continue;
      const party = board[side];
      expect([party.count, party.general.number, party.assistant.number]).toEqual([...expected]);
    }
  });

  /**
   * 秦二世三年甲午 (207 BCE) — the sixth board, and the one that does not close.
   *
   * Everything on it comes out: 局 55, 太乙 in 三宮, 天目 on 武德, 計神 on the
   * same seat — which is why the page says 「計神與文昌同位」 — 始擊 carried to
   * 和德 in 太乙's own palace, so 掩; and the guest's 3, which the page states.
   * The one number that does not is the 主算, printed 二十三 where the
   * procedure the same chapter gives yields sixteen. 盧央 works no arithmetic
   * for it, and it is the only one of his six that fails to recompute.
   *
   * It is kept as an erratum rather than dropped, on the principle the 立成
   * already stands on: a fixture edited into agreement has stopped being
   * evidence, and a divergence written down is worth more than a case removed.
   */
  it('agrees with 秦二世三年 (207 BCE) except at the 主算 the page prints', () => {
    const board = taiyiBoard({ year: bce(207) }, options);
    expect(board.ju).toBe(55);
    expect(board.taiyi.palace.number).toBe(3);
    expect(board.wenchang.hanzi).toBe('武德');
    expect(board.jishen.hanzi).toBe('申');
    expect(board.shiji.hanzi).toBe('和德');
    expect(board.patterns.some((pattern) => pattern.id === 'yan')).toBe(true);
    expect([board.guest.count, board.guest.general.number]).toEqual([3, 3]);
    // Printed 二十三; the procedure gives sixteen, and nothing in the chapter
    // reaches the printed figure.
    expect(board.host.count).toBe(16);
  });

  /**
   * 五福太乙 against three acts of the Song government.
   *
   * 周琮's memorial of 1071, in 《宋史·禮志六》: 「五福太乙自國朝雍熙元年
   * （984）甲申歲入東南巽宮時，修東太乙宮；天聖七年（1029）己巳歲五福太乙入
   * 西南坤位，修西太乙宮」, and since the 五福 would enter the centre in 1074
   * he asked for a third temple in the capital. It was built.
   *
   * So three dated entries into a palace, ninety years apart, recorded as
   * decisions of state rather than as worked examples — and the 45-year period
   * this engine counts with puts the body in each of the three on the year the
   * archive names.
   */
  it.each([
    { year: 724, palace: '黃始宮', seat: '艮', at: 11 },
    { year: 984, palace: '黃室宮', seat: '巽', at: 1 },
    { year: 1029, palace: '黃庭宮', seat: '坤', at: 1 },
    { year: 1074, palace: '玄師宮', seat: '中', at: 1 },
  ])('moves 五福 into $palace in $year', ({ year, palace, seat, at }) => {
    const board = taiyiBoard({ year }, options);
    expect(board.wufu.palace.hanzi).toBe(palace);
    expect(board.wufu.palace.palace.hanzi).toBe(seat);
    expect(board.wufu.year).toBe(at);
  });

  /**
   * 三基 against three dates, which the text this engine reads gives none of.
   *
   * 卷五's 甲寅 count is the one figure on this board 《金鏡》 never checks
   * against a year, and `docs/sources.md` said so. 盧央 pp. 501–504 checks all
   * three bases: 君基 entering 午邦 in 714, the year after 玄宗's accession;
   * 臣基 entering 午邦 in 642; 民基 in 未邦 in 627 — the last recovered from a
   * truncated 歲積 by the result the page itself states.
   */
  it.each([
    { year: 714, base: 'jun' as const, branch: '午', at: 1 },
    { year: 642, base: 'chen' as const, branch: '午', at: 1 },
    { year: 627, base: 'min' as const, branch: '未', at: 1 },
  ])('puts the $base base in $branch in $year', ({ year, base, branch, at }) => {
    const fief = taiyiBoard({ year }, options).sanji[base];
    expect(fief.branch.hanzi).toBe(branch);
    expect(fief.year).toBe(at);
  });

  /**
   * The other 上元, and what it turns out not to change.
   *
   * 《太乙統宗大全》 counts from a 上元 of its own — 公元基數 10 153 917, so
   * that 940 CE is 歲積 10 154 857, which is the figure 盧央 works that board
   * from — and 《金鏡》's is 1 936 557. The two differ by 8 217 360, which is
   * 22 826 × 360 and 342 390 × 24, and every count on this board is taken mod
   * one or the other. **So a second lineage eight million years away lays the
   * same board**, and the parameter `epoch` still has one implemented value —
   * now because the other agrees rather than because nobody had read it.
   *
   * It is also what the teaching handout of `docs/sources.md` § "A second
   * 上元" was counting from: 10 153 917 + 1864 is its own 10 155 781.
   */
  it('lays the same board from 《統宗》 as from 《金鏡》', () => {
    const TONGZONG = 10_153_917;
    for (const year of [bce(207), 124, 589, 724, 830, 940, 1303, 1864, 1984, 2026, 2044]) {
      const mine = taiyiBoard({ year }, options).accumulated.taiyi;
      const theirs = TONGZONG + year;
      expect((theirs - mine) % 360, `${year} mod 360`).toBe(0);
      expect((theirs - mine) % 24, `${year} mod 24`).toBe(0);
    }
  });

  /**
   * 參將 — the step 《金鏡》 never states, and 《統宗》 does.
   *
   * `docs/sources.md` had it induced off fourteen worked boards, which put it a
   * quarter turn clockwise from the 大將 without exception. 盧央 p. 476 gives
   * the rule in words: 「主大將宮數乘以 3，再以 10 除之，所得餘數即為主參將所
   * 在宮」. The two are the same rule — ×3 mod 10 is that quarter turn on all
   * eight seats of the ring — so the induction is now transmitted.
   *
   * **Where they parted was the centre, and the stated rule answers there.** A
   * count ending in five seats the 大將 in 五宮, which stands on no ring, and no
   * board of 《金鏡》 reaches the case; ×3 mod 10 gives five again, and both of
   * the boards the second witness works that reach it say so — 「主大小將均入中
   * 宮，是為杜塞」, 「客算得二十五，所以客大小將杜塞」. So the 參將 is always
   * seated, and where it is seated at the centre it enters no condition, which
   * is what the ring of eight already said about its 大將.
   */
  it('seats every 參將 where ×3 mod 10 puts it, the centre included', () => {
    let centred = 0;
    for (const dun of ['yang', 'yin'] as const) {
      for (let ju = 1; ju <= 72; ju += 1) {
        const board = taiyiJu(ju, dun, options);
        for (const side of [board.host, board.guest]) {
          expect(side.assistant.number, `${dun} ${ju}`).toBe((side.general.number * 3) % 10);
          if (side.general.number !== 5) continue;
          centred += 1;
          // Both of them in 五宮, and in no condition but 杜. 太乙 never stands
          // there, so there is nothing for them to be at a distance from, and
          // two bodies meeting there are not 關.
          expect(side.assistant.number).toBe(5);
          for (const pattern of board.patterns) {
            if (pattern.palace === 5) expect(pattern.id, `${dun} ${ju}`).toBe('du');
          }
        }
      }
    }
    expect(centred).toBeGreaterThan(0);
  });
});

/**
 * What 《太乙數統宗大全》 dates on its own leaves.
 *
 * The block above reaches that work through 盧央. These were read on the
 * plate of 故宮珍本叢刊 第420冊 — `docs/sources.md` § "《太乙數統宗大全》
 * mapped by its juan" — and each is a year the work names beside what the
 * board holds in it. It prints its count two ways, the years elapsed in 卷二
 * and the year counted in from 卷十 on, so the figures below say which.
 */
describe('the years 《太乙數統宗大全》 dates', () => {
  it('walks the gates of 求歲計入門略例, one to thirty years for seven centuries', () => {
    // 卷三, series pp. 31–32: 宋太祖乾德二年甲子開門值事 … 清康熙二十三年甲子
    // 開門值事, twenty-five 甲子 and 甲午 years, with the 門盈差 the section
    // names refused in it — 「故不取焉」.
    const printed = '開休生傷杜景死驚開休生傷杜景死驚開休生傷杜景死驚開';
    const gates = Array.from({ length: 25 }, (_, index) => {
      const board = taiyiBoard({ year: 964 + index * 30 }, options);
      expect(board.sui.hanzi).toBe(index % 2 === 0 ? '甲子' : '甲午');
      expect(board.gate.year).toBe(1);
      return board.gate.gate.hanzi.charAt(0);
    });
    expect(gates.join('')).toBe(printed);
  });

  it('enters the 元 and the 局 the work states for three dated counts', () => {
    // 卷二 p. 19, the years elapsed: 大德七年癸卯 and 景泰二年辛未. 卷三十一
    // p. 307, the year counted in: 康熙丙午, 「至壬子元五十五局為入局」.
    const dated = [
      { year: 1303, count: 10_155_219 + 1, head: '壬子', ju: 52 },
      { year: 1451, count: 10_155_367 + 1, head: '丙子', ju: 56 },
      { year: 1666, count: 10_155_583, head: '壬子', ju: 55 },
    ];
    for (const { year, count, head, ju } of dated) {
      const board = taiyiBoard({ year }, options);
      expect((count - board.accumulated.taiyi) % 360, `${year}`).toBe(0);
      expect(board.yuan.head.hanzi, `${year}`).toBe(head);
      expect(board.ju, `${year}`).toBe(ju);
    }
  });

  it('lays the year board 卷四 works for 崇禎甲戌', () => {
    // P. 37: 「太乙在九宮，文昌在一宮…甲戌合神在卯」. 一宮 is 乾, where 陰德
    // stands. The 定計目 and the count laid from it are a third count this
    // engine does not carry.
    const board = taiyiBoard({ year: 1634 }, options);
    expect(board.sui.hanzi).toBe('甲戌');
    expect(board.taiyi.palace.number).toBe(9);
    expect(board.wenchang.hanzi).toBe('陰德');
    expect(board.heshen.hanzi).toBe('卯');
  });

  it('puts 大遊 in 七宮 in 930 and 五福 in the centre in 624', () => {
    // 卷十一 p. 109: 「後唐明宗長〔興〕元年庚寅歲大遊入…宮梁益分…蓋大遊在七
    // 宮」. 卷十 p. 104: 「唐高祖武德七年甲申歲積一千零一十五萬四千五百四十一
    // 年，五福入玄宮中宮」, the year counted in.
    const dayou = taiyiBoard({ year: 930 }, options);
    expect(dayou.sui.hanzi).toBe('庚寅');
    expect(dayou.dayou.station.palace.number).toBe(7);
    expect(dayou.dayou.station.year).toBe(1);

    const wufu = taiyiBoard({ year: 624 }, options);
    expect(wufu.sui.hanzi).toBe('甲申');
    expect((10_154_541 - wufu.accumulated.taiyi) % 360).toBe(0);
    expect(wufu.wufu.palace.id).toBe('xuanshi');
    expect(wufu.wufu.year).toBe(1);
  });

  /**
   * The eye of the 大遊, counted the two ways the two works count it.
   *
   * Neither work dates a seat, so what holds the 《統宗》's count is the one
   * numeral it prints whole: 「初甲寅之歲積」 for 正德庚辰, 1520,
   * 四十二萬四千五百一十七. The count here is the 積年 太乙 is counted on with
   * the 盈差 of 216 added, and it leaves on 188 what that figure leaves. Walked
   * by hand from that figure — thirteen past 188, thirteen past 18, from 天道
   * with 陰德 and 大武 taken twice — the eye is on 呂申.
   */
  it('counts the eye of the 大遊 as either work counts it', () => {
    const tongzong: TaiyiOptions = { ...options, dayouEye: 'tongzong' };
    const year1520 = taiyiBoard({ year: 1520 }, tongzong);
    expect(year1520.sui.hanzi).toBe('庚辰');
    expect((year1520.accumulated.taiyi + 216 - 424_517) % 188).toBe(0);
    expect(year1520.dayou.wenchang.hanzi).toBe('呂申');
    expect(taiyiBoard({ year: 1520 }, options).dayou.wenchang.hanzi).toBe('太陽');

    // The palace of the 大遊 is the same count under both: only the eye moves.
    expect(year1520.dayou.station).toEqual(taiyiBoard({ year: 1520 }, options).dayou.station);
  });

  it('puts the two eyes of the 大遊 on one god in one year in nine', () => {
    // 72 and 188 meet every 3384 years, so that span is the whole of how the
    // two counts stand to each other, and they agree in 376 of its years.
    let agreeing = 0;
    for (let year = 0; year < 3384; year += 1) {
      const a = taiyiBoard({ year }, options).dayou.wenchang.id;
      const b = taiyiBoard({ year }, { ...options, dayouEye: 'tongzong' }).dayou.wenchang.id;
      if (a === b) agreeing += 1;
    }
    expect(agreeing).toBe(376);
  });

  it('lays the three boards 卷七 dates under 釋提挾 and the two 四郭', () => {
    // Series pp. 70–72, each naming the bodies and the conditions they stand
    // in: 漢獻帝建安十八年癸巳, 「客大在二宮離內迫，客參在六宮外迫」 and 主大
    // 「又囚」; 魏齊王嘉平六年, 「文昌在卯囚」 and 「客大在四宮亦囚」; and the
    // 甲申 that 苻堅 fell in, 「主參在八宮」 囚, 「始擊在和德艮外宮擊」, 客大
    // 格 and 客參 「在六宮與主大同關」. The print dates the third 建安二十年
    // where it is 建元, and its count of that year is a different year's, so
    // no count is held to it; the first is printed 四十三局 beside a 太乙 in
    // 七宮, which is 42.
    const dated = [
      {
        year: 213,
        sui: '癸巳',
        count: 10_154_130,
        ju: 42,
        bodies: [7, '大義', '太陽', 27, 7, 1, 12, 2, 6],
        marks: ['po:guestGeneral', 'po:guestAssistant', 'qiu:hostGeneral'],
      },
      {
        year: 254,
        sui: '甲戌',
        count: 10_154_171,
        ju: 11,
        bodies: [4, '高叢', '陽德', 4, 4, 2, 4, 4, 2],
        marks: ['qiu:wenchang', 'qiu:guestGeneral'],
      },
      {
        year: 384,
        sui: '甲申',
        ju: 69,
        bodies: [8, '大威', '和德', 16, 6, 8, 32, 2, 6],
        marks: ['ji:shiji', 'qiu:hostAssistant', 'guan:hostGeneral', 'ge:guestGeneral'],
      },
    ];
    for (const { year, sui, count, ju, bodies, marks } of dated) {
      const board = taiyiBoard({ year }, options);
      expect(board.sui.hanzi, `${year}`).toBe(sui);
      if (count !== undefined) {
        expect((count - board.accumulated.taiyi) % 360, `${year}`).toBe(0);
      }
      expect(board.ju, `${year}`).toBe(ju);
      expect(
        [
          board.taiyi.palace.number,
          board.wenchang.hanzi,
          board.shiji.hanzi,
          board.host.count,
          board.host.general.number,
          board.host.assistant.number,
          board.guest.count,
          board.guest.general.number,
          board.guest.assistant.number,
        ],
        `${year}`,
      ).toEqual(bodies);
      const said = board.patterns.map((pattern) => `${pattern.id}:${pattern.subject}`);
      for (const mark of marks) {
        expect(said, `${year}`).toContain(mark);
      }
    }
  });
});

describe('the year board', () => {
  it('agrees with the year pillar for two centuries either side of now', () => {
    // The 太歲 the count yields is the year pillar every almanac prints, and
    // if the epoch were wrong by a year this would be the first thing to say
    // so. It was the only check here that did not come from the text until the
    // eleven annal years above arrived beside it.
    for (let year = 1800; year <= 2200; year += 1) {
      expect(taiyiBoard({ year }, options).sui.index).toBe(yearGanzhi(year).index);
    }
  });

  it('carries the options that produced it', () => {
    expect(taiyiBoard({ year: 2026 }, options).options).toBe(options);
  });

  it('refuses an epoch and a register it has not read', () => {
    expect(() => taiyiBoard({ year: 2026 }, { ...options, epoch: 'tongzong' as 'jinjing' })).toThrow(
      /OPTION_NOT_IMPLEMENTED|not implemented/i,
    );
    expect(() => taiyiBoard({ year: 2026 }, { ...options, ji: 'yueji' as 'nianji' })).toThrow(
      /OPTION_NOT_IMPLEMENTED|not implemented/i,
    );
  });

  it('refuses every boundary it has not implemented, and not only the one', () => {
    // 春節 was declared beside 冬至 and only 冬至 threw, so a board asked for
    // the lunar boundary was answered by the 立春 rule and recorded the option
    // it had not used. The guard is one refusal now, so a fourth boundary
    // cannot arrive quietly answered by this one.
    const context = initEphemeris();
    for (const yearBoundary of ['chunjie'] as const) {
      expect(() => taiyiYearAt(2461000, { ...options, yearBoundary }, context)).toThrow(
        /OPTION_NOT_IMPLEMENTED|not implemented/i,
      );
      expect(() => taiyiBoard({ year: 2026 }, { ...options, yearBoundary })).toThrow(
        /OPTION_NOT_IMPLEMENTED|not implemented/i,
      );
    }
  });

  it('answers «now» from 立春 and not from the calendar', () => {
    const context = initEphemeris();
    // 立春 2026 falls on 4 February. The whole of the divergence this settles
    // is the month between New Year and it: every surface asked for the year
    // being lived has to answer 2025 there, and the civil calendar answers
    // 2026.
    const at = (date: string) =>
      taiyiYearAt(resolveTime({ date, time: '12:00', timezone: 'UTC' }).time.julianDayUT, options, context);
    expect(at('2026-01-15')).toBe(2025);
    expect(at('2026-02-03')).toBe(2025);
    expect(at('2026-02-10')).toBe(2026);
    expect(at('2026-12-31')).toBe(2026);
  });

  /**
   * 《太乙數統宗大全》卷二十: 「今夜子時為明日，今年子月自當為明年」, and 卷二
   * counts its 積年 from one 天正冬至 to the next. So the year named 2026 opens
   * at the solstice of December 2025 — the 21st — and closes at the next.
   *
   * No board in the work is dated in the weeks the two boundaries part on, so
   * what this holds is the rule as stated and not a case of it.
   */
  it('answers «now» from 冬至 where the 《統宗》 is followed', () => {
    const context = initEphemeris();
    const dongzhi: TaiyiOptions = { ...options, yearBoundary: 'dongzhi' };
    const at = (date: string) =>
      taiyiYearAt(resolveTime({ date, time: '12:00', timezone: 'UTC' }).time.julianDayUT, dongzhi, context);
    expect(at('2025-12-20')).toBe(2025);
    expect(at('2025-12-23')).toBe(2026);
    expect(at('2026-01-15')).toBe(2026);
    expect(at('2026-02-10')).toBe(2026);
    expect(at('2026-12-20')).toBe(2026);
    expect(at('2026-12-23')).toBe(2027);
  });

  it('lays one board for a named year under either boundary, and says which', () => {
    const dongzhi: TaiyiOptions = { ...options, yearBoundary: 'dongzhi' };
    const { options: asked, ...board } = taiyiBoard({ year: 2026 }, dongzhi);
    const { options: byDefault, ...same } = taiyiBoard({ year: 2026 }, options);
    expect(board).toEqual(same);
    expect(asked.yearBoundary).toBe('dongzhi');
    expect(byDefault.yearBoundary).toBe('lichun');
  });
});

/**
 * 陰陽和不和, the eye's test: 《太乙金鏡式經》卷二 推陰陽和不和 quoting 張良經,
 * and 《太乙數統宗大全》卷六 in the same terms.
 *
 * No worked board in either work names one of these, so what is held here is
 * the sentence, over every 局 of both tables, and not a case of it.
 */
describe('the count against the seat of its eye', () => {
  it('doubles 陽 on a palace seat with an odd count and 陰 between palaces with an even one', () => {
    const seen = new Set<string>();
    for (const dun of ['yang', 'yin'] as const) {
      for (let ju = 1; ju <= 72; ju += 1) {
        const board = taiyiJu(ju, dun, options);
        for (const side of [board.host, board.guest]) {
          // 「下目立正宫為陽，立間神為隂」.
          const onPalace = side.from.palace !== undefined;
          const odd = side.count % 2 === 1;
          const expected = onPalace && odd ? '重陽' : !onPalace && !odd ? '重陰' : '和';
          expect(side.accord.hanzi, `${dun} ${ju}`).toBe(expected);
          seen.add(side.accord.id);
        }
      }
    }
    expect([...seen].sort()).toEqual(['chongyang', 'chongyin', 'he']);
  });

  it('reads the first 局 of the 立成 as the table seats it', () => {
    // 陽局 1: 文昌 on 武德, between palaces, 主算 七 — 陰 with an odd count.
    // 始擊 on 大武, which is 坤 and a palace, 客算 十三 — 陽 with an odd count.
    const board = taiyiJu(1, 'yang', options);
    expect(board.host.from.hanzi).toBe('武德');
    expect(board.host.count).toBe(7);
    expect(board.host.accord.hanzi).toBe('和');
    expect(board.guest.from.hanzi).toBe('大武');
    expect(board.guest.count).toBe(13);
    expect(board.guest.accord.hanzi).toBe('重陽');
  });
});

describe('the ring of sixteen', () => {
  it('seats eight gods at palaces and eight between them', () => {
    expect(TAIYI_GODS).toHaveLength(16);
    const atPalaces = TAIYI_GODS.filter((god) => god.palace !== undefined);
    expect(atPalaces.map((god) => god.palace).sort((a, b) => (a as number) - (b as number))).toEqual([
      1, 2, 3, 4, 6, 7, 8, 9,
    ]);
    // 卷二 gives the four corners to the trigrams and the rest to the branches.
    expect(TAIYI_GODS.filter((god) => god.seat.kind === 'trigram')).toHaveLength(4);
  });

  it('takes the element of each god from the seat it stands on', () => {
    // 卷六: 「假今髙叢木，以吕申、大炅同類為旺；以大義、地主為相；武徳、太蔟
    // 為死；和徳、大武、太陽、天道為囚；大神、大威為休」.
    const element = (hanzi: string) =>
      TAIYI_GODS.find((god) => god.hanzi === hanzi)?.element as string;
    expect(['高叢', '呂申', '太炅'].map(element)).toEqual(['mu', 'mu', 'mu']);
    expect(['大義', '地主'].map(element)).toEqual(['shui', 'shui']);
    expect(['武德', '太蔟'].map(element)).toEqual(['jin', 'jin']);
    expect(['和德', '大武', '太陽', '天道'].map(element)).toEqual(['tu', 'tu', 'tu', 'tu']);
    expect(['太神', '大威'].map(element)).toEqual(['huo', 'huo']);
  });
});

describe('the named conditions', () => {
  it('finds 掩 where the guest eye stands on 太乙', () => {
    // 卷三: 「始擊將臨太乙宫謂之掩」.
    const found = [...Array(72).keys()]
      .map((index) => taiyiJu(index + 1, 'yang', options))
      .filter((board) => board.patterns.some((pattern) => pattern.id === 'yan'));
    for (const board of found) {
      const over = board.patterns.some((pattern) => pattern.id === 'yan' && !pattern.partner);
      expect(over).toBe(board.shiji.palace === board.taiyi.palace.number);
    }
    expect(found.length).toBeGreaterThan(0);
  });

  /**
   * 卷三: 「掩主大將，主人筭和吉，不和凶」. The notes of the 《統宗》卷三十一 print 掩主大將
   * at 陽局 1, 10 and 54 and nowhere else. On the 陰 table they write 關主大將
   * for the same standing at 14, 外擊宮 at 10, and nothing at 26.
   */
  it('finds 掩 of the host’s 大將 where the 統宗 prints it, and gives it no fortune', () => {
    const at = (dun: 'yang' | 'yin') =>
      [...Array(72).keys()]
        .map((index) => index + 1)
        .filter((ju) =>
          taiyiJu(ju, dun, options).patterns.some(
            (pattern) => pattern.id === 'yan' && pattern.partner === 'hostGeneral',
          ),
        );
    expect(at('yang')).toEqual([1, 10, 54]);
    expect(at('yin')).toEqual([10, 14, 26]);

    const mark = taiyiJu(1, 'yang', options).patterns.find((pattern) => pattern.id === 'yan');
    expect(mark).toMatchObject({ subject: 'shiji', partner: 'hostGeneral', palace: 7 });
    expect(mark).not.toHaveProperty('valence');
  });

  /**
   * The Ming manuscript of the 金鏡 works each condition of 卷三 on a dated year
   * the 四庫 copy leaves out, sheets 44 to 48. Two more of its cases do not lay:
   * `docs/sources.md` § "The dated years of the Ming manuscript".
   */
  it('names the condition each dated year of the Ming manuscript is given for', () => {
    const cases = [
      // year, 局, 太乙, 文昌, 始擊, the mark
      [311, 68, 8, '太神', '地主', 'yan:shiji'],
      [618, 15, 6, '大威', '大武', 'ji:shiji'],
      [830, 11, 4, '高叢', '陽德', 'guan:hostGeneral'],
      [858, 39, 6, '陰主', '大義', 'ge:guestGeneral'],
      [940, 49, 1, '太炅', '太陽', 'dui:wenchang'],
    ] as const;
    for (const [year, ju, palace, wenchang, shiji, name] of cases) {
      const laid = taiyiBoard({ year }, options);
      expect([laid.ju, laid.taiyi.palace.number, laid.wenchang.hanzi, laid.shiji.hanzi]).toEqual([
        ju, palace, wenchang, shiji,
      ]);
      expect(laid.patterns.map((pattern) => `${pattern.id}:${pattern.subject}`)).toContain(name);
    }
  });

  it('names 撃 and 迫 by the four distances 卷三 separates', () => {
    const kinds = new Set(
      [...Array(72).keys()]
        .flatMap((index) => taiyiJu(index + 1, 'yang', options).patterns)
        .filter((pattern) => pattern.id === 'ji' || pattern.id === 'po')
        .map((pattern) => pattern.kind),
    );
    expect(kinds).toEqual(new Set(['qianchen', 'houchen', 'qiangong', 'hougong']));
  });

  it('keeps 格 to the guest, which is the only party 卷三 names in it', () => {
    // 「客目大小將與太乙對宫為格」. The chapter writes 主客 where it means both
    // sides — 主客大小四將 at 囚, 主客大小將 at 關 — so the 客 here qualifies
    // the generals after it. A 格 on the host's would be a condition reported
    // for a configuration the source states for nobody.
    const subjects = new Set(
      (['yang', 'yin'] as const).flatMap((dun) =>
        [...Array(72).keys()]
          .flatMap((index) => taiyiJu(index + 1, dun, options).patterns)
          .filter((pattern) => pattern.id === 'ge')
          .map((pattern) => pattern.subject),
      ),
    );
    expect(subjects.size).toBeGreaterThan(0);
    for (const subject of subjects) {
      expect(['shiji', 'guestGeneral', 'guestAssistant']).toContain(subject);
    }
  });

  it('weighs every condition 卷三 weighs outright', () => {
    // 掩 over the host's 大將 turns on the host's 和, and carries no fortune.
    const patterns = [...Array(72).keys()]
      .flatMap((index) => taiyiJu(index + 1, 'yang', options).patterns)
      .filter((pattern) => pattern.id !== 'du')
      .filter((pattern) => !(pattern.id === 'yan' && pattern.partner === 'hostGeneral'));
    expect(patterns.length).toBeGreaterThan(0);
    for (const pattern of patterns) {
      expect(pattern.valence?.hanzi).toBe('凶');
      expect(pattern.hanzi).toBeTruthy();
    }
  });

  /**
   * 杜 is the 《統宗》's, from its 立成 of 卷三十一, series pp. 298–307: after a
   * count ending in five it writes 杜 where the two generals stand, and prints
   * no 參將. Forty-two counts of the two tables end in five; the print writes
   * 杜 after thirty-nine of them and drops it after 陽局 39 主算, 陰局 1 主算
   * and 陰局 16 客算, which are 三十五, 五 and 十五 like the rest.
   */
  it('marks 杜 once for a party whose count ends in five, and nowhere else', () => {
    let marked = 0;
    for (const dun of ['yang', 'yin'] as const) {
      for (let ju = 1; ju <= 72; ju++) {
        const board = taiyiJu(ju, dun, options);
        for (const [side, subject, partner] of [
          [board.host, 'hostGeneral', 'hostAssistant'],
          [board.guest, 'guestGeneral', 'guestAssistant'],
        ] as const) {
          const du = board.patterns.filter(
            (pattern) => pattern.id === 'du' && pattern.subject === subject,
          );
          if (side.count % 10 === 5) {
            expect(du).toEqual([
              expect.objectContaining({ hanzi: '杜', pinyin: 'dù', partner, palace: 5 }),
            ]);
            marked += 1;
          } else {
            expect(du).toEqual([]);
          }
        }
      }
    }
    expect(marked).toBe(42);
  });

  it('carries no fortune and no sentence with 杜, since its source gives neither', () => {
    expect(taiyiPatternName('du')).toEqual({ hanzi: '杜', pinyin: 'dù' });
  });
});

/**
 * Where 《太乙金鏡式經》 and the 《統宗》 part on a condition.
 *
 * Two works and not two copies, so each reading is a value. The 統宗's reach
 * this register through 盧央's 《中國古代星占學》, pp. 480–484, and what is
 * asserted is what he prints of it. `docs/sources.md` § "Whose each value of a
 * 太乙 board is".
 */
describe('the conditions two works name differently', () => {
  const said = (year: number, moved: Partial<TaiyiOptions> = {}) =>
    taiyiBoard({ year }, { ...DEFAULT_TAIYI_OPTIONS, ...moved }).patterns.map(
      (pattern) => `${pattern.id}:${pattern.subject}`,
    );

  it('marks 格 on the host’s great general in 盧央’s board for 124, under the 統宗', () => {
    // 「主大將居九宮，又與太乙相格」: 太乙 in the first palace, the host's great
    // general in the ninth, facing it.
    const board = taiyiBoard({ year: 124 }, DEFAULT_TAIYI_OPTIONS);
    expect(board.taiyi.palace.number).toBe(1);
    expect(board.host.general.number).toBe(9);

    expect(said(124)).not.toContain('ge:hostGeneral');
    expect(said(124, { geHost: 'zhuke' })).toContain('ge:hostGeneral');
    // And nothing else on the board moves for it.
    expect(said(124, { geHost: 'zhuke' }).filter((mark) => mark !== 'ge:hostGeneral')).toEqual(
      said(124),
    );
  });

  it('files 文昌 in 太乙’s own palace under the name the reading gives it', () => {
    // 囚 in the 金鏡, 「文昌與太乙同宮為關」 for 樂產, 「文昌加太乙為掩」 for the
    // 統宗. 1908 is a year the arrangement stands in.
    expect(said(1908)).toContain('qiu:wenchang');
    expect(said(1908, { wenchangTaiyi: 'guan' })).toContain('guan:wenchang');
    expect(said(1908, { wenchangTaiyi: 'yan' })).toContain('yan:wenchang');
    for (const wenchangTaiyi of ['guan', 'yan'] as const) {
      expect(said(1908, { wenchangTaiyi })).not.toContain('qiu:wenchang');
      // One mark renamed and the same number of marks.
      expect(said(1908, { wenchangTaiyi })).toHaveLength(said(1908).length);
    }
  });

  it('refuses a 格 by a clash of branches, which one board states and no rule does', () => {
    expect(() => taiyiBoard({ year: 940 }, { ...DEFAULT_TAIYI_OPTIONS, geChong: 'chong' })).toThrow(
      expect.objectContaining({ code: 'OPTION_NOT_IMPLEMENTED' }),
    );
  });
});

/**
 * The 《統宗》's 定計目 and 定算, against the work's own leaf and its drawn boards.
 *
 * 卷四 p. 37 works the rule for 崇禎甲戌, 1634; 卷三十二–三十五 draw a board
 * for every 局 of both tables with the 定目 on the ring and the 定算 in the
 * margin, read on 2026-10-15 (`texts/taiyi/tongzong-juan32-35-boards/`). The
 * tables below are those boards: 局, the seat of 定目, the 定算. Where a
 * board and the rule part, the cell is listed with both, and the test holds
 * the list both ways, as the 立成's errata are held above — so a change to
 * the rule that fixed one board and broke another would not pass. 陽局 23's
 * board is the one cut under the title 三十三; its 戌 years say which it is.
 */
describe('the 定算 of the 《統宗》', () => {
  const YANG_DING = `
  1 坤 13  2 戌 1  3 丑 32  4 辰 10  5 巳 1  6 申 32
  7 亥 9  8 艮 3  9 巽 33  10 坤 25  11 戌 15  12 卯 4
  13 辰 19  14 午 9  15 酉 6  16 子 26  17 寅 16  18 巽 11
  19 坤 14  20 乾 2  21 丑 32  22 辰 1  23 巳 33  24 申 23
  25 亥 40  26 艮 31  27 巽 24  28 坤 8  29 戌 26  30 丑 17
  31 巽 34  32 午 24  33 酉 25  34 子 11  35 寅 1  36 巽 -
  37 坤 7  38 戌 25  39 丑 26  40 辰 12  41 巳 3  42 申 34
  43 亥 1  44 艮 32  45 辰 25  46 坤 29  47 戌 17  48 丑 8
  49 辰 15  50 午 15  51 酉 15  52 子 24  53 寅 14  54 巽 9
  55 坤 22  56 戌 10  57 丑 21  58 辰 37  59 巳 28  60 申 19
  61 亥 34  62 艮 25  63 巽 18  64 坤 17  65 戌 28  66 丑 19
  67 辰 26  68 午 16  69 酉 7  70 子 15  71 寅 5  72 巽 9
  `;

  const YIN_DING = `
  1 艮 7  2 辰 1  3 未 31  4 戌 2  5 亥 2  6 寅 30
  7 巳 3  8 申 7  9 乾 27  10 艮 25  11 辰 19  12 未 8
  13 戌 23  14 子 11  15 卯 4  16 午 24  17 申 16  18 乾 9
  19 艮 16  20 巽 10  21 未 39  22 戌 1  23 亥 40  24 寅 39
  25 巳 32  26 坤 29  27 乾 16  28 艮 32  29 辰 26  30 未 15
  31 乾 28  32 子 20  33 卯 15  34 午 9  35 - 1  36 乾 34
  37 艮 3  38 辰 37  39 未 22  40 戌 10  41 亥 9  42 寅 38
  43 巳 1  44 坤 38  45 戌 5  46 艮 31  47 辰 1  48 未 4
  49 戌 17  50 子 15  51 卯 4  52 午 16  53 申 8  54 乾 1
  55 艮 18  56 辰 12  57 未 1  58 戌 35  59 亥 12  60 寅 23
  61 巳 8  62 坤 7  63 乾 20  64 艮 23  65 辰 34  66 未 23
  67 戌 26  68 戌 26  69 卯 13  70 午 15  71 申 7  72 乾 1
  `;

  const DING_SLIPS: readonly string[] = [
    'yang 11 count', // board 15, rule 13
    'yang 12 eye', // board 卯, rule 丑
    'yang 20 eye', // board 乾, rule 戌
    'yang 21 count', // board 32, rule 33
    'yang 23 count', // board 33, rule 32
    'yang 28 count', // board 8, rule 38
    'yang 31 eye', // board 巽, rule 辰
    'yang 33 count', // board 25, rule 15
    'yang 36 count', // board -, rule 36
    'yang 38 count', // board 25, rule 35
    'yang 45 eye', // board 辰, rule 巽
    'yang 49 count', // board 15, rule 25
    'yang 51 count', // board 15, rule 6
    'yang 57 count', // board 21, rule 1
    'yang 64 count', // board 17, rule 7
    'yin 3 count', // board 31, rule 30
    'yin 5 count', // board 2, rule 1
    'yin 8 eye', // board 申, rule 坤
    'yin 13 count', // board 23, rule 13
    'yin 20 eye', // board 巽, rule 辰
    'yin 24 count', // board 39, rule 29
    'yin 31 eye', // board 乾, rule 戌
    'yin 32 count', // board 20, rule 26
    'yin 35 eye', // board -, rule 申
    'yin 39 count', // board 22, rule 26
    'yin 45 eye', // board 戌, rule 乾
    'yin 45 count', // board 5, rule 25
    'yin 47 count', // board 1, rule 25
    'yin 48 count', // board 4, rule 14
    'yin 59 count', // board 12, rule 34
    'yin 61 count', // board 8, rule 28
    'yin 62 count', // board 7, rule 25
    'yin 63 count', // board 20, rule 12
    'yin 64 count', // board 23, rule 3
    'yin 68 eye', // board 戌, rule 子
    'yin 68 count', // board 26, rule 24
  ];

  const read = (table: string) =>
    table
      .trim()
      .split(/\s{2,}|\n/)
      .map((cell) => cell.trim().split(/\s+/))
      .map(([ju, eye, count]) => ({ ju: Number(ju), eye, count: count === '-' ? undefined : Number(count) }));

  it('lays the case 卷四 works: 太歲 甲戌, 文昌 in 一宮, 太乙 in 九宮', () => {
    // 「文昌在一宮便以甲戌合神在卯順所在文昌得十一算，即以加太歲神位順數至巳為
    // 定計目，又算至太乙前得三十二算」. 1634 is a 甲戌 year with 太乙 in 九宮.
    const board = taiyiBoard({ year: 1634 }, options);
    expect(board.sui.hanzi).toBe('甲戌');
    expect(board.taiyi.palace.number).toBe(9);
    expect(board.wenchang.seat).toMatchObject({ kind: 'trigram', palace: { number: 1 } });
    expect(board.heshen.hanzi).toBe('卯');
    expect(board.ding.eye.seat).toMatchObject({ kind: 'branch', branch: { hanzi: '巳' } });
    expect(board.ding.count).toBe(32);
  });

  it('parts from the 144 boards in the listed cells and nowhere else', () => {
    const seat = (god: { seat: { kind: string; branch?: { hanzi: string }; palace?: { hanzi: string } } }) =>
      god.seat.kind === 'branch' ? god.seat.branch?.hanzi : god.seat.palace?.hanzi;
    const parting: string[] = [];
    for (const [dun, table] of [
      ['yang', YANG_DING],
      ['yin', YIN_DING],
    ] as const) {
      const boards = read(table);
      expect(boards.map((board) => board.ju)).toEqual(Array.from({ length: 72 }, (_, i) => i + 1));
      for (const board of boards) {
        const { ding } = taiyiJu(board.ju, dun, options);
        if (seat(ding.eye) !== board.eye) parting.push(`${dun} ${board.ju} eye`);
        if (ding.count !== board.count) parting.push(`${dun} ${board.ju} count`);
      }
    }
    expect(new Set(parting)).toEqual(new Set(DING_SLIPS));
    // What the reading claims: the seat on 134 boards and the count on 118.
    expect(DING_SLIPS.filter((slip) => slip.endsWith('eye'))).toHaveLength(10);
    expect(DING_SLIPS.filter((slip) => slip.endsWith('count'))).toHaveLength(26);
  });

  /**
   * 定大 and 定參 as the boards draw them, read on 2026-10-15: a seat, or 中
   * for the centre, or - where the label is not on the board. Ten of the
   * slips follow the board's own misprinted 定算 by the same rule, so the
   * board is consistent with itself and not with the count.
   */
  const YANG_DING_GENERALS = `
  1 艮 巽  2 乾 艮  3 午 酉  4 乾 艮  5 乾 艮  6 午 酉
  7 巽 坤  8 艮 巽  9 艮 巽  10 中 中  11 中 中  12 卯 午
  13 巽 坤  14 巽 坤  15 酉 子  16 酉 子  17 酉 子  18 乾 艮
  19 卯 午  20 午 酉  21 午 酉  22 乾 艮  23 午 酉  24 艮 巽
  25 卯 午  26 乾 艮  27 卯 午  28 子 卯  29 酉 子  30 坤 乾
  31 卯 午  32 卯 午  33 中 中  34 乾 艮  35 乾 艮  36 酉 子
  37 坤 乾  38 中 中  39 酉 子  40 午 酉  41 艮 巽  42 卯 午
  43 乾 艮  44 午 酉  45 中 中  46 巽 坤  47 坤 乾  48 子 卯
  49 中 中  50 中 中  51 中 中  52 卯 午  53 卯 午  54 巽 坤
  55 午 酉  56 乾 艮  57 乾 艮  58 坤 乾  59 子 卯  60 巽 坤
  61 卯 午  62 中 中  63 子 卯  64 坤 乾  65 子 卯  66 巽 坤
  67 酉 子  68 酉 子  69 坤 乾  70 中 中  71 中 中  72 巽 坤
  `;

  const YIN_DING_GENERALS = `
  1 坤 乾  2 乾 艮  3 乾 艮  4 午 酉  5 午 酉  6 艮 巽
  7 艮 巽  8 坤 乾  9 坤 乾  10 中 中  11 巽 坤  12 子 卯
  13 艮 巽  14 乾 艮  15 卯 午  16 卯 午  17 酉 子  18 巽 坤
  19 酉 子  20 乾 艮  21 巽 坤  22 乾 艮  23 卯 午  24 巽 坤
  25 午 酉  26 巽 坤  27 酉 子  28 午 酉  29 酉 子  30 中 中
  31 子 卯  32 酉 子  33 中 中  34 巽 坤  35 乾 艮  36 卯 午
  37 艮 巽  38 - 乾  39 午 酉  40 乾 艮  41 巽 坤  42 子 卯
  43 乾 艮  44 子 卯  45 中 中  46 乾 艮  47 乾 艮  48 卯 午
  49 坤 乾  50 中 中  51 卯 午  52 酉 子  53 子 卯  54 乾 艮
  55 子 卯  56 午 酉  57 乾 艮  58 中 中  59 午 酉  60 艮 巽
  61 子 卯  62 坤 乾  63 午 酉  64 艮 巽  65 卯 午  66 艮 巽
  67 酉 子  68 酉 子  69 艮 巽  70 中 中  71 坤 乾  72 乾 艮
  `;

  const DING_GENERAL_SLIPS: readonly string[] = [
    'yang 11 general', // board 中, rule 艮 from 13
    'yang 11 assistant', // board 中, rule 巽 from 13
    'yang 21 general', // board 午, rule 艮 from 33
    'yang 21 assistant', // board 酉, rule 巽 from 33
    'yang 51 general', // board 中, rule 酉 from 6
    'yang 51 assistant', // board 中, rule 子 from 6
    'yin 3 general', // board 乾, rule 艮 from 30
    'yin 3 assistant', // board 艮, rule 巽 from 30
    'yin 5 general', // board 午, rule 乾 from 1
    'yin 5 assistant', // board 酉, rule 艮 from 1
    'yin 38 general', // board -, rule 坤 from 37
    'yin 39 general', // board 午, rule 酉 from 26
    'yin 39 assistant', // board 酉, rule 子 from 26
    'yin 47 general', // board 乾, rule 中 from 25
    'yin 47 assistant', // board 艮, rule 中 from 25
    'yin 59 general', // board 午, rule 卯 from 34
    'yin 59 assistant', // board 酉, rule 午 from 34
    'yin 62 general', // board 坤, rule 中 from 25
    'yin 62 assistant', // board 乾, rule 中 from 25
    'yin 68 general', // board 酉, rule 卯 from 24
    'yin 68 assistant', // board 子, rule 午 from 24
  ];

  it('seats the generals as the host’s are, from the units, and the boards draw them there', () => {
    const PALACE_SEAT: Record<number, string> = { 1: '乾', 2: '午', 3: '艮', 4: '卯', 5: '中', 6: '酉', 7: '坤', 8: '子', 9: '巽' };
    const parting: string[] = [];
    for (const [dun, table] of [
      ['yang', YANG_DING_GENERALS],
      ['yin', YIN_DING_GENERALS],
    ] as const) {
      const boards = table
        .trim()
        .split(/\s{2,}|\n/)
        .map((cell) => cell.trim().split(/\s+/) as [string, string, string]);
      expect(boards).toHaveLength(72);
      for (const [number, general, assistant] of boards) {
        const ju = Number(number);
        const { ding } = taiyiJu(ju, dun, options);
        expect(ding.assistant.number).toBe((ding.general.number * 3) % 10);
        if (PALACE_SEAT[ding.general.number] !== general) parting.push(`${dun} ${ju} general`);
        if (PALACE_SEAT[ding.assistant.number] !== assistant) parting.push(`${dun} ${ju} assistant`);
      }
    }
    expect(new Set(parting)).toEqual(new Set(DING_GENERAL_SLIPS));
  });
});

/**
 * A table of the 144 that shares none of the 金鏡's errata, and the years a third
 * work dates. `docs/sources.md` § "The 144 pages of the 遁局, and the years of the 歌".
 */
describe('the 144 pages of 《太乙遁局》', () => {
  const COLUMNS = [
    '太乙', '計神', '文昌', '主算', '主大將', '主參將', '始擊', '客算', '客大將', '客參將',
  ];
  /** The manuscript's writing of three of the sixteen. */
  const WRITTEN: Record<string, string> = { 太簇: '太蔟', 大神: '太神', 大炅: '太炅' };
  const plate = readFileSync(new URL('./dunju-144.txt', import.meta.url), 'utf8');
  const parted: Record<string, [string, string]> = {};
  let read = 0;
  let dun: 'yang' | 'yin' = 'yang';
  for (const line of plate.split('\n').filter((l) => l && !l.startsWith('#'))) {
    if (line === '陽' || line === '陰') {
      dun = line === '陽' ? 'yang' : 'yin';
      continue;
    }
    const [ju, ...cells] = line.split(' ') as [string, ...string[]];
    const one = taiyiJu(Number(ju), dun, options);
    // The 計神 is listed by its god, and the engine names its branch.
    const jishen = TAIYI_GODS.find(
      ({ seat }) => seat.kind === 'branch' && seat.branch.hanzi === one.jishen.hanzi,
    );
    const laid = [
      one.taiyi.palace.number,
      jishen?.hanzi,
      one.wenchang.hanzi,
      one.host.count,
      one.host.general.number,
      one.host.assistant.number,
      one.shiji.hanzi,
      one.guest.count,
      one.guest.general.number,
      one.guest.assistant.number,
    ].map(String);
    cells.forEach((cell, i) => {
      read += 1;
      const bare = cell.replace('?', '');
      const printed = WRITTEN[bare] ?? bare;
      if (printed !== laid[i]) parted[`${dun} ${ju} ${COLUMNS[i]}`] = [printed, laid[i] as string];
    });
  }

  it('agree with the board in every cell but eleven', () => {
    expect(read).toBe(1440);
    expect(parted).toEqual({
      // Ten the prose of the same page writes as the engine computes them.
      'yang 7 文昌': ['武德', '地主'],
      'yang 7 始擊': ['太炅', '太神'],
      'yang 20 始擊': ['太炅', '太陽'],
      'yang 20 客算': ['36', '26'],
      'yang 53 始擊': ['陽德', '大義'],
      'yang 58 文昌': ['陰主', '陰德'],
      'yang 67 始擊': ['陽主', '陰主'],
      'yang 68 主參將': ['3', '1'],
      'yin 40 主算': ['32', '33'],
      'yin 54 客算': ['1', '8'],
      // One the prose repeats; 陽 12, the same eye and palace, has 37.
      'yin 39 主算': ['27', '37'],
    });
  });

  it('share none of the errata of the 金鏡', () => {
    for (const { dun: half, ju, column } of ERRATA) {
      const name = { hostCount: '主算', guestCount: '客算', shiji: '始擊' }[column as string];
      expect(name).toBeDefined();
      expect(parted).not.toHaveProperty([`${half} ${ju} ${name}`]);
    }
  });
});

describe('the years 《太乙淘金歌》 dates', () => {
  // Sheets 9 to 34. Year, 局, 太乙, 文昌, 主算, 始擊, 客算; null where the leaf is silent.
  it.each([
    [-596, 25, 1, '地主', null, '大義', null],
    [-624, 69, 8, '大威', null, null, null],
    [-452, 25, 1, null, null, '大義', null],
    [4, 49, 1, null, null, null, null],
    [83, null, 3, '太蔟', null, null, null],
    [187, 16, 7, '天道', 1, null, null],
    [196, 25, 1, '地主', 39, null, null],
    [245, null, 1, '太蔟', 6, null, null],
    [287, 44, 8, '陽德', 33, null, null],
    [385, 70, 9, null, null, null, null],
    [396, null, 3, '和德', null, null, null],
    [404, 17, 7, '大武', 7, null, null],
    [547, null, 7, '天道', null, null, null],
    [549, null, 7, '大武', null, null, null],
    [613, null, 4, null, null, null, null],
    [617, 14, 6, '太神', 10, null, null],
    [619, 16, 7, '天道', 1, null, null],
    [635, 32, 3, '太神', 25, '地主', 8],
    [734, 59, 4, '陰德', 12, null, null],
    [964, null, 1, '武德', null, null, null],
    [980, 17, 7, '大武', 7, '大義', 27],
    // 元鼎三年: the leaf writes the unit of the count, 五, and calls it 杜塞.
    [-113, 4, 2, '陰德', 25, '陽德', 17],
  ] as const)('are laid as it draws them: %i', (year, ...drawn) => {
    const board = taiyiBoard({ year }, options);
    const laid = [
      board.ju,
      board.taiyi.palace.number,
      board.wenchang.hanzi,
      board.host.count,
      board.shiji.hanzi,
      board.guest.count,
    ];
    expect(laid.map((field, i) => (drawn[i] === null ? null : field))).toEqual(drawn);
  });

  // Three whose own year and board part. The second is the board of 134 BCE.
  it.each([
    [-493, 8, 3],
    [-131, 3, 4],
    [-257, 3, 2],
  ])('and three it does not date by one count: %i', (year, drawn, laid) => {
    const { palace } = taiyiBoard({ year }, options).taiyi;
    expect([palace.number === drawn, palace.number]).toEqual([false, laid]);
  });
});

describe('日計, the board of a day', () => {
  const context = initEphemeris();
  const ofDay = { ...options, ji: 'riji' } as const;
  const lay = (date: string) => taiyiDayBoard({ date }, ofDay, context);

  // 《太乙遁局》 sheet 2, a Ming manuscript: 「四十年五月初五日甲子，用陽一局；至三十日
  // 己丑，用陽二十六局；閏五月初一日庚寅，接用陰二十七局」. And the note of the
  // 《統宗》, 正德庚午正月初七日甲子 上元第一紀.
  it.each([
    ['1561-05-28', '甲子', 'yang', 1],
    ['1561-06-22', '己丑', 'yang', 26],
    ['1561-06-23', '庚寅', 'yin', 27],
    ['1510-02-25', '甲子', 'yang', 1],
  ])('lays %s where its source dates it', (date, day, dun, ju) => {
    const board = lay(date);
    expect([board.day.hanzi, board.dun, board.ju]).toEqual([day, dun, ju]);
  });

  // Three days two other works date and draw on the 陽 table: 《太乙金鏡式經》卷一,
  // 梁天監三年六月八日甲申; 《太乙淘金歌》, the 甲寅 opening the eleventh month before
  // 天禧四年 and the winter solstice of 景泰元年. Proleptic Gregorian dates.
  it.each([
    ['0504-07-08', '甲申', 45, [8, '和德']],
    ['1019-12-06', '甲寅', 15, [6, '大威', 9, '大武', 7]],
    ['1450-12-22', '庚戌', 59, [4, '陰德', 12, '武德', 19]],
  ] as const)('lays %s as its source draws it under dayTable: yang', (date, day, ju, drawn) => {
    const board = taiyiDayBoard({ date }, { ...ofDay, dayTable: 'yang' }, context);
    expect([board.day.hanzi, board.ju, board.dun]).toEqual([day, ju, 'yang']);
    const fields = [
      board.taiyi.palace.number,
      board.wenchang.hanzi,
      board.host.count,
      board.shiji.hanzi,
      board.guest.count,
    ];
    expect(fields.slice(0, drawn.length)).toEqual(drawn);
    // The count is the default's too, and the table is not.
    expect(lay(date)).toMatchObject({ ju, dun: 'yin' });
  });

  it('runs one 局 a day without a break, and turns the half on the day after a solstice', () => {
    let before = lay('2025-12-01');
    const turns: string[] = [];
    for (let at = Date.UTC(2025, 11, 2); at <= Date.UTC(2027, 0, 5); at += 86_400_000) {
      const board = lay(new Date(at).toISOString().slice(0, 10));
      expect(board.ju).toBe((before.ju % 72) + 1);
      expect(board.day.index).toBe((before.day.index + 1) % 60);
      if (board.dun !== before.dun) turns.push(`${board.date} ${board.dun}`);
      before = board;
    }
    // The solstices of 2025 and 2026 on 120°E: 21 December, 21 June, 22 December.
    expect(turns).toEqual(['2025-12-22 yang', '2026-06-22 yin', '2026-12-23 yang']);
  });

  it('has the pair of the day the pillars have', () => {
    for (const date of ['1968-03-12', '2026-12-24', '1700-01-01']) {
      const moment = resolveMoment(
        { date, time: '12:00', timezone: 'Asia/Shanghai' },
        { latitude: 31.23, longitude: 121.47, timezone: 'Asia/Shanghai' },
        DEFAULT_OPTIONS,
        context,
      );
      expect(lay(date).day.hanzi).toBe(moment.pillars.day.hanzi);
    }
  });

  it('carries no circuit of years, and refuses a year', () => {
    const board = lay('2026-12-24');
    for (const absent of ['year', 'sui', 'accumulated', 'gate', 'sanji', 'wufu', 'dayou'])
      expect(board).not.toHaveProperty(absent);
    expect(() => taiyiBoard({ year: 2026 }, ofDay)).toThrow(
      expect.objectContaining({ code: 'REGISTER_WANTS_DATE' }),
    );
    expect(() => taiyiDayBoard({ date: '2026-12-24' }, options, context)).toThrow(
      expect.objectContaining({ code: 'REGISTER_WANTS_YEAR' }),
    );
    expect(() => lay('2026-13-01')).toThrow(expect.objectContaining({ code: 'INVALID_DATE' }));
  });
});

describe('時計, the board of an hour', () => {
  const context = initEphemeris();
  const ofHour = { ...options, ji: 'shiji' } as const;
  const ROME = { latitude: 41.89, longitude: 12.51, timezone: 'Europe/Rome' };
  const at = (date: string, time: string, chart = {}) =>
    resolveMoment(
      { date, time, timezone: ROME.timezone },
      ROME,
      { ...DEFAULT_OPTIONS, trueSolarTime: false, ...chart },
      context,
    );
  const lay = (date: string, time: string, chart = {}) =>
    taiyiHourBoard(at(date, time, chart), ofHour, context);
  const day = (from: number, by: number) =>
    new Date(from + by * 86_400_000).toISOString().slice(0, 10);

  // 《太乙金鏡式經》卷一, sheet 24 of the Ming manuscript: 十月五日庚申時加寅, the
  // sixth 紀, the 壬子 元, 陰遁 局 27. No year is given, so any 庚申 day of the 陰
  // half stands for it.
  it('lays the hour the 金鏡 works', () => {
    const board = lay('2026-10-13', '04:00');
    expect([board.day.hanzi, board.hour.hanzi]).toEqual(['庚申', '戊寅']);
    expect(board).toMatchObject({ dun: 'yin', ju: 27, liuji: { number: 6 }, yuan: { head: { hanzi: '壬子' } } });
  });

  // 《太乙遁局》 sheet 3, 時記起例: the ten days whose 子 hour opens a 元.
  it('opens the five 元 on the ten days the 遁局 lists', () => {
    const heads: Record<string, string> = {
      甲子: '甲子', 甲午: '甲子', 庚子: '丙子', 庚午: '丙子', 丙子: '戊子',
      丙午: '戊子', 壬子: '庚子', 壬午: '庚子', 戊子: '壬子', 戊午: '壬子',
    };
    const opened: Record<string, string> = {};
    for (let by = 0; by < 60; by += 1) {
      const board = lay(day(Date.UTC(2026, 0, 1), by), '00:30');
      if (board.ju === 1) opened[board.day.hanzi] = board.yuan.head.hanzi;
    }
    expect(opened).toEqual(heads);
  });

  // 《太乙淘金歌》, sheets 24, 29 and 30: three hours by their 干支, drawn in full.
  it.each([
    ['yin', '丁卯', '06:00', ['甲子', 40, 3, '巳', '太炅', 33, '陽德']],
    ['yang', '戊子', '00:30', ['壬子', 1, 1, '寅', '武德', 7, '大武']],
    ['yin', '庚子', '04:00', ['丙子', 3, 9, '午', '太陽', 1, '大義']],
  ] as const)('lays the hour the 歌 works, %s %s %s', (dun, pair, time, drawn) => {
    const from = dun === 'yin' ? Date.UTC(2026, 6, 1) : Date.UTC(2026, 0, 1);
    const board = Array.from({ length: 60 }, (_, by) => lay(day(from, by), time)).find(
      (one) => one.day.hanzi === pair,
    );
    expect(board?.dun).toBe(dun);
    expect([
      board?.yuan.head.hanzi,
      board?.ju,
      board?.taiyi.palace.number,
      board?.jishen.hanzi,
      board?.wenchang.hanzi,
      board?.host.count,
      board?.shiji.hanzi,
    ]).toEqual(drawn);
  });

  it.each(['zishi', 'midnight'] as const)(
    'runs one 局 a double hour without a break under dayBoundary: %s',
    (dayBoundary) => {
      let before = lay('2026-06-10', '00:30', { dayBoundary }).ju;
      for (let by = 0; by < 40; by += 1) {
        const date = day(Date.UTC(2026, 5, 10), by);
        // From the hour after midnight's to the one that opens at 23:00, which
        // is the same double hour as the next day's 00:30.
        for (let hour = 2; hour <= 24; hour += 2) {
          const { ju } = lay(date, hour === 24 ? '23:30' : `${String(hour).padStart(2, '0')}:00`, { dayBoundary });
          expect(ju, `${date} ${hour}`).toBe((before % 72) + 1);
          before = ju;
        }
        expect(lay(day(Date.UTC(2026, 5, 10), by + 1), '00:30', { dayBoundary }).ju).toBe(before);
      }
    },
  );

  it('moves the day pillar and nothing else with the boundary of the day', () => {
    const { day: rat, options: _a, ...first } = lay('2026-03-05', '23:30', { dayBoundary: 'zishi' });
    const { day: civil, options: _b, ...second } = lay('2026-03-05', '23:30', { dayBoundary: 'midnight' });
    expect(rat.index).toBe((civil.index + 1) % 60);
    expect(first).toEqual(second);
  });

  // The solstices of 2026 in Rome: 21 June and 21 December.
  it('turns the table with the day after a solstice, at its first hour', () => {
    expect(lay('2026-06-21', '22:30').dun).toBe('yang');
    expect(lay('2026-06-21', '23:30').dun).toBe('yin');
    expect(lay('2026-12-21', '22:30').dun).toBe('yin');
    expect(lay('2026-12-21', '23:30').dun).toBe('yang');
  });

  it('carries no circuit of years, and each register refuses another', () => {
    const board = lay('2026-12-28', '14:30');
    for (const absent of ['year', 'date', 'sui', 'accumulated', 'gate', 'sanji', 'wufu', 'dayou'])
      expect(board).not.toHaveProperty(absent);
    expect(board.heshen.index).toBe((13 - board.hour.branch.index) % 12);
    const wants = (code: string) => expect.objectContaining({ code });
    expect(() => taiyiBoard({ year: 2026 }, ofHour)).toThrow(wants('REGISTER_WANTS_HOUR'));
    expect(() => taiyiDayBoard({ date: '2026-12-28' }, ofHour, context)).toThrow(wants('REGISTER_WANTS_HOUR'));
    expect(() => taiyiHourBoard(at('2026-12-28', '14:30'), options, context)).toThrow(wants('REGISTER_WANTS_YEAR'));
  });
});
