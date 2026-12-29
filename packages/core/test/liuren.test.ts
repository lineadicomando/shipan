import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { LodgeId } from '../src/almanac.js';
import { initEphemeris, rightAscensions, sunCrossing } from '../src/ephemeris.js';
import { BRANCHES, ganzhiOf, type Branch, type Ganzhi } from '../src/ganzhi.js';
import {
  DEFAULT_LIUREN_OPTIONS,
  GENERALS,
  SANTONG_ENTRY,
  liurenBoard,
  liurenRequest,
  lodgingOf,
  sunGeneral,
  yuejiangOf,
  type LiurenOptions,
} from '../src/liuren.js';
import { resolveMoment } from '../src/pillars.js';
import { OLDER_DETERMINATIVE_STARS } from '../src/qizheng.js';
import { toJulianDay } from '../src/time.js';
import { DEFAULT_OPTIONS } from '../src/types.js';
import { SOLAR_TERMS, type SolarTermDefinition, type SolarTermId } from '../src/solar-terms.js';

const term = (id: SolarTermId): SolarTermDefinition =>
  SOLAR_TERMS.find((t) => t.id === id) as SolarTermDefinition;

const day = (hanzi: string): Ganzhi => {
  for (let i = 0; i < 60; i += 1) if (ganzhiOf(i).hanzi === hanzi) return ganzhiOf(i);
  throw new Error(`no pair ${hanzi}`);
};

const branch = (hanzi: string): Branch =>
  BRANCHES.find((b) => b.hanzi === hanzi) as Branch;

const board = (t: SolarTermId, d: string, h: string, options?: Partial<LiurenOptions>) =>
  liurenBoard(
    { term: term(t), day: day(d), hour: branch(h) },
    { ...DEFAULT_LIUREN_OPTIONS, ...options },
  );

const chuan = (t: SolarTermId, d: string, h: string) =>
  board(t, d, h).transmissions.map((x) => x.branch.hanzi).join('');

describe('月將', () => {
  it('seats the general on the 中氣', () => {
    expect(yuejiangOf(term('dongzhi'), DEFAULT_LIUREN_OPTIONS)).toMatchObject({
      id: 'daji',
      hanzi: '大吉',
      pinyin: 'dàjí',
    });
    expect(yuejiangOf(term('dongzhi'), DEFAULT_LIUREN_OPTIONS).branch.hanzi).toBe('丑');
  });

  it('holds it through the 節氣 that follows', () => {
    // 冬至 and 小寒 are one board; 大寒 turns it. This is what `yuejiang:
    // zhongqi` means, and both references read it the same way.
    expect(yuejiangOf(term('xiaohan'), DEFAULT_LIUREN_OPTIONS).branch.hanzi).toBe('丑');
    expect(yuejiangOf(term('dahan'), DEFAULT_LIUREN_OPTIONS).branch.hanzi).toBe('子');
    expect(yuejiangOf(term('lichun'), DEFAULT_LIUREN_OPTIONS).branch.hanzi).toBe('子');
    expect(yuejiangOf(term('yushui'), DEFAULT_LIUREN_OPTIONS).branch.hanzi).toBe('亥');
  });

  it('steps back one branch at each 中氣, over the whole year', () => {
    const qi = SOLAR_TERMS.filter((t) => t.kind === 'qi');
    const seats = qi.map((t) => yuejiangOf(t, DEFAULT_LIUREN_OPTIONS).branch.index);
    expect(new Set(seats).size).toBe(12);
    for (let i = 1; i < seats.length; i += 1) {
      expect(((seats[i - 1] as number) - (seats[i] as number) + 12) % 12).toBe(1);
    }
  });

  it('refuses the readings it does not implement', () => {
    expect(() => yuejiangOf(term('dongzhi'), { ...DEFAULT_LIUREN_OPTIONS, yuejiang: 'jieqi' }))
      .toThrow(/OPTION_NOT_IMPLEMENTED|not implemented/i);
  });
});

describe('寄宮', () => {
  it('lodges each stem where 六壬 puts it', () => {
    // 甲寄寅, 乙寄辰, 丙戊寄巳, 丁己寄未, 庚寄申, 辛寄戌, 壬寄亥, 癸寄丑.
    const lodgings = '甲乙丙丁戊己庚辛壬癸'
      .split('')
      .map((s) => lodgingOf(day(`${s}${s === '甲' || s === '丙' || s === '戊' || s === '庚' || s === '壬' ? '子' : '丑'}`).stem).hanzi);
    expect(lodgings).toEqual(['寅', '辰', '巳', '未', '巳', '未', '申', '戌', '亥', '丑']);
  });
});

describe('天地盤', () => {
  it('sets the general of the month on the palace of the hour', () => {
    // 月將 丑 on the hour of 巳: every branch stands four palaces on from home.
    const laid = board('dongzhi', '丁未', '巳');
    expect(laid.heaven[5]?.hanzi).toBe('丑');
    expect(laid.heaven[11]?.hanzi).toBe('未');
    expect(laid.heaven.map((b) => b.hanzi).join('')).toBe('申酉戌亥子丑寅卯辰巳午未');
  });

  it('reads the four courses off the lodging and the day branch', () => {
    const laid = board('dongzhi', '丁未', '巳');
    expect(laid.courses.map((c) => c.upper.hanzi)).toEqual(['卯', '亥', '卯', '亥']);
    expect(laid.courses[0].lower.hanzi).toBe('丁');
    expect(laid.courses[0].lowerIsStem).toBe(true);
    expect(laid.courses[2].lower.hanzi).toBe('未');
  });

  it('carries the decade under the transmissions, and its two empty branches', () => {
    // 丁未 is in the decade of 甲辰, which leaves out 寅 and 卯.
    const laid = board('dongzhi', '丁未', '巳');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['卯', '亥', '未']);
    expect(laid.transmissions[0].empty).toBe(true);
    expect(laid.transmissions[0].hiddenStem).toBeUndefined();
    expect(laid.transmissions[1].hiddenStem?.hanzi).toBe('辛');
    expect(laid.transmissions[2].hiddenStem?.hanzi).toBe('丁');
  });
});

describe('十二天將', () => {
  it('lays the noble and the rest around it', () => {
    // 丁 by day seats the noble at 亥, which stands over 卯 — one of the six
    // palaces that rise — so the others are laid forwards from it.
    const laid = board('dongzhi', '丁未', '巳');
    expect(laid.half).toBe('day');
    expect(laid.generals[3]?.hanzi).toBe('貴人');
    expect(laid.generals[5]?.hanzi).toBe('朱雀');
    expect(new Set(laid.generals.map((g) => g.id)).size).toBe(12);
  });

  it('cuts the day on the hour branch, 卯 to 申', () => {
    expect(board('dongzhi', '丁未', '申').half).toBe('day');
    expect(board('dongzhi', '丁未', '酉').half).toBe('night');
    expect(board('dongzhi', '丁未', '寅').half).toBe('night');
    expect(board('dongzhi', '丁未', '卯').half).toBe('day');
  });

  it('moves the generals under the other verse, and never the transmissions', () => {
    // The one thing worth knowing about `guiren` before reading a board by it.
    for (const hour of BRANCHES) {
      const a = board('dahan', '甲子', hour.hanzi);
      const b = board('dahan', '甲子', hour.hanzi, { guiren: 'wei' });
      expect(b.transmissions.map((t) => t.branch.hanzi)).toEqual(
        a.transmissions.map((t) => t.branch.hanzi),
      );
    }
    // And it does move them: 甲 sits at 丑 under one verse and at 未 under the
    // other, which is the whole of the divergence.
    const chou = board('dahan', '甲子', '巳');
    const wei = board('dahan', '甲子', '巳', { guiren: 'wei' });
    expect(chou.generals).not.toEqual(wei.generals);
  });
});

/**
 * One board per rule, and every one of them agrees with **both** references —
 * `kinliuren` 0.1.2.9 and `liuren-ts-lib` 3.1.0. Where those two disagree with
 * each other, which is 17.6 % of the space, nothing is asserted here.
 * See `docs/history/` phase 13.
 */
describe('九宗門', () => {
  it('賊剋 · 元首 — one upper controls its ground', () => {
    const laid = board('dahan', '甲子', '卯');
    expect(laid.rule).toBe('zeike');
    expect(laid.keti).toBe('yuanshou');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['午', '卯', '子']);
  });

  it('賊剋 · 重審 — one ground controls its upper, and outranks the other kind', () => {
    const laid = board('dahan', '甲子', '辰');
    expect(laid.rule).toBe('zeike');
    expect(laid.keti).toBe('zhongshen');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['戌', '午', '寅']);
  });

  it('比用 · 知一 — several, and the day stem keeps one', () => {
    const laid = board('dahan', '甲子', '巳');
    expect(laid.rule).toBe('biyong');
    expect(laid.keti).toBe('zhiyi');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['寅', '酉', '辰']);
  });

  it('涉害 — several alike, and the palace each stands on', () => {
    const laid = board('dahan', '甲子', '寅');
    expect(laid.rule).toBe('shehai');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['戌', '申', '午']);
  });

  it('遙剋 · 蒿矢 — nothing near, and an upper controls the stem', () => {
    const laid = board('dahan', '丁卯', '卯');
    expect(laid.rule).toBe('yaoke');
    expect(laid.keti).toBe('haoshi');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['子', '酉', '午']);
  });

  it('遙剋 · 彈射 — the stem controls an upper instead', () => {
    const laid = board('dahan', '戊辰', '申');
    expect(laid.rule).toBe('yaoke');
    expect(laid.keti).toBe('tanshe');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['子', '辰', '申']);
  });

  it('昴星 · 冬蛇掩目 — nothing at all, on a yin day', () => {
    const laid = board('dahan', '己巳', '亥');
    expect(laid.rule).toBe('maoxing');
    expect(laid.keti).toBe('dongshe');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['申', '申', '午']);
  });

  it('別責 — three courses where there should be four', () => {
    const laid = board('dahan', '戊辰', '亥');
    expect(laid.rule).toBe('bieze');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['寅', '午', '午']);
  });

  it('伏吟 · 自任 — the plate has not moved, on a yang day', () => {
    const laid = board('dahan', '甲子', '子');
    expect(laid.rule).toBe('fuyin');
    expect(laid.keti).toBe('ziren');
    // 甲寄寅, and each transmission punishes the one before it: 寅刑巳, 巳刑申.
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['寅', '巳', '申']);
  });

  it('伏吟 · 自信 — the same, on a yin day, opening at the branch', () => {
    const laid = board('dahan', '己巳', '子');
    expect(laid.rule).toBe('fuyin');
    expect(laid.keti).toBe('zixin');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['巳', '申', '寅']);
  });

  it('伏吟 · 杜傳 — a still plate that still shows a control', () => {
    // 乙 stands on 辰 and controls it, so the board is answered by the
    // ordinary rule. This is why every 乙 and every 癸 day opens at the
    // lodging where 丁, 己 and 辛 open at the branch — a consequence of the
    // stem's phase, not a rule about the stem.
    const laid = board('dahan', '乙丑', '子');
    expect(laid.rule).toBe('fuyin');
    expect(laid.keti).toBe('duchuan');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['辰', '丑', '戌']);
  });

  it('返吟 · 無依 — the plate has turned half, and a control remains', () => {
    const laid = board('dahan', '丙寅', '午');
    expect(laid.rule).toBe('fanyin');
    expect(laid.keti).toBe('wuyi');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['寅', '申', '寅']);
  });

  it('八專 — the stem lodges where the branch already stands', () => {
    // 己寄未 on a 未 day. The rule is reached before 遙剋, because its
    // condition is that no course controls its ground — which a distant
    // control is not.
    const laid = board('dahan', '己未', '寅');
    expect(laid.rule).toBe('bazhuan');
    expect(laid.transmissions.map((t) => t.branch.hanzi)).toEqual(['丑', '巳', '巳']);
  });

  it('takes the degenerate plates by their own condition', () => {
    // 伏吟 when the general falls on its own hour, 返吟 when it faces it.
    expect(board('dahan', '甲子', '子').rule).toBe('fuyin');
    expect(board('dahan', '甲子', '午').rule).toBe('fanyin');
    // 冬至 seats the general at 丑, so it is the hour of 丑 that stills this
    // plate and the hour of 未 that turns it half. Any other hour is an
    // ordinary board.
    expect(board('dongzhi', '甲子', '丑').rule).toBe('fuyin');
    expect(board('dongzhi', '甲子', '未').rule).toBe('fanyin');
    expect(board('dongzhi', '甲子', '寅').rule).not.toBe('fuyin');
    expect(board('dongzhi', '甲子', '寅').rule).not.toBe('fanyin');
  });
});

describe('the board as a whole', () => {
  // A minute of CPU to itself and it takes a second; run beside five other
  // workspaces it does not, and the default five seconds is a limit on the
  // machine's load rather than on the engine. The point of the test is that
  // it is the *whole* space, so it is given room instead of being sampled.
  it('answers on every input the space holds', { timeout: 60_000 }, () => {
    // Twenty-four terms by sixty pairs by twelve branches is the whole space a
    // board can occupy, and nothing in it may throw or come back short.
    let boards = 0;
    for (const t of SOLAR_TERMS) {
      for (let d = 0; d < 60; d += 1) {
        for (const hour of BRANCHES) {
          const laid = liurenBoard(
            { term: t, day: ganzhiOf(d), hour },
            DEFAULT_LIUREN_OPTIONS,
          );
          expect(laid.transmissions).toHaveLength(3);
          expect(laid.courses).toHaveLength(4);
          expect(laid.generals).toHaveLength(12);
          boards += 1;
        }
      }
    }
    expect(boards).toBe(24 * 60 * 12);
  });

  it('carries the options that produced it', () => {
    expect(board('dahan', '甲子', '巳').options).toEqual(DEFAULT_LIUREN_OPTIONS);
  });

  it('names every general with a reading', () => {
    for (const general of GENERALS) {
      expect(general.hanzi).toMatch(/^[一-鿿]+$/);
      expect(general.pinyin).toMatch(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/);
    }
  });
});

describe('涉害, under each school', () => {
  const opening = (t: SolarTermId, d: string, h: string, options?: Partial<LiurenOptions>) =>
    board(t, d, h, options).transmissions.map((x) => x.branch.hanzi).join('');

  it('grades by the palace by default, as 陳公獻 does', () => {
    // 正月丁卯日丑時亥將: 丑 on 卯 is a 仲, 亥 on 丑 a 季, and the grade takes 丑.
    expect(board('yushui', '丁卯', '丑').rule).toBe('shehai');
    expect(opening('yushui', '丁卯', '丑')).toBe('丑亥酉');
  });

  it('opens the 視斯\'s and the 大全\'s worked case on depth', () => {
    // 《大六壬精解》 p. 11 and 《六壬大全》卷五 both open 亥, the deeper: six
    // against two counting the seat, five against one starting one palace on.
    expect(opening('yushui', '丁卯', '丑', { shehai: 'depth' })).toBe('亥酉未');
    expect(opening('yushui', '丁卯', '丑', { shehai: 'depth', shehaiFrom: 'seat' })).toBe('亥酉未');
  });

  it('opens the 觀月經\'s case on depth, against the palace', () => {
    // 甲辰日亥將卯時: 子 on 辰 meets four, 戌 on 寅 two; 「用戌者非也」.
    expect(opening('yushui', '甲辰', '卯').startsWith('戌')).toBe(true);
    expect(opening('yushui', '甲辰', '卯', { shehai: 'depth' }).startsWith('子')).toBe(true);
  });

  it('counts what the candidate controls on an 上剋下 board', () => {
    // 《六壬大全》卷五's 四月庚子日戌時申將: 午加庚 meets 酉 and the 辛 at 戌, two, and
    // 戌加子 the 癸 at 丑, one. Both orders open 午.
    for (const shehai of ['palace', 'depth'] as const) {
      expect(opening('xiaoman', '庚子', '戌', { shehai }).startsWith('午')).toBe(true);
    }
  });

  it('gives a tie in depth to the day\'s side under depthDay, and asks no palace', () => {
    // 《大六壬心鏡》 p. 41 works no case. 甲辰, the pair the count leaves level: 寅
    // stands on a 孟 and `depth` takes it; the day is yang and the stem's side has 子.
    expect(opening('dahan', '甲辰', '未', { shehai: 'depth' })).toBe('寅未子');
    expect(opening('dahan', '甲辰', '未', { shehai: 'depthDay' })).toBe('子巳戌');
    // Where the count parts the candidates the two orders are one.
    expect(opening('yushui', '丁卯', '丑', { shehai: 'depthDay' })).toBe('亥酉未');
    expect(opening('yushui', '甲辰', '卯', { shehai: 'depthDay' }).startsWith('子')).toBe(true);
  });

  it('gives two candidates level on the stem\'s side to the hour that comes first', () => {
    // 返吟 of 戊辰 and 戊戌, 亥 on 巳 and 巳 on 亥, each on a 孟. 《六壬經緯》卷一,
    // 「取干兩課屬日中先見之時為初傳」; its table, 《六壬粹言》's, the 畢法賦 and a case
    // of 陳公獻's print 巳亥巳. The texts that count name the seat over the stem.
    for (const d of ['戊辰', '戊戌']) {
      expect(opening('dahan', d, '午')).toBe('巳亥巳');
      expect(opening('dahan', d, '午', { shehai: 'depth' })).toBe('亥巳亥');
      expect(opening('dahan', d, '午', { shehai: 'depth', shehaiFrom: 'seat' })).toBe('亥巳亥');
    }
  });

  it('asks the starting palace only where the count is first', () => {
    // Under the grade no count decides, so the two counts lay one board.
    expect(opening('yushui', '甲辰', '卯', { shehaiFrom: 'seat' })).toBe(opening('yushui', '甲辰', '卯'));
  });
});

describe('yuejiang: true, the general by the lodge the Sun is in', () => {
  const context = initEphemeris();
  const bySun = { ...DEFAULT_LIUREN_OPTIONS, yuejiang: 'true' } as const;

  it('refuses to seat the general without the lodge it is read off', () => {
    expect(() => yuejiangOf(term('dongzhi'), bySun)).toThrowError(
      expect.objectContaining({ code: 'SUN_LODGE_NEEDED' }),
    );
  });

  // 《景祐六壬神定經》, 「釋月將」: 「自南斗十二度至須女七度」 and the other eleven.
  // The end of each stretch is the 度 before the next begins.
  it('stands the twelve on the stretches the work tabulates', () => {
    expect(SANTONG_ENTRY.map(({ lodge, du }) => `${lodge} ${du}`)).toEqual([
      'nv 8', 'dou 12', 'wei3 10', 'di 5', 'zhen 12', 'zhang 17',
      'liu 9', 'jing 16', 'bi18 12', 'wei4 7', 'kui 5', 'wei1 16',
    ]);
  });

  // The Sun at the twenty-four 氣 as the work prints it, from 冬至 of 景祐甲戌.
  // 小雪 is printed 危 and can only be 尾. The 度 are the equator's: on the
  // ecliptic the worst of them is ten out, and here none is four.
  it('measures the Sun on the circle the work measures it on', () => {
    const printed: [LodgeId, number][] = [
      ['dou', 6.26], ['dou', 22.22], ['nv', 6.77], ['wei1', 0.97], ['wei1', 16.53], ['shi', 14.2],
      ['kui', 2.5], ['lou', 0.4], ['wei4', 2.4], ['mao', 1.52], ['bi18', 6.28], ['shen', 3.89],
      ['jing', 9.13], ['jing', 23.66], ['liu', 5.48], ['xing', 5.98], ['zhang', 13.86], ['yi', 10.12],
      ['zhen', 6.01], ['jiao', 2.54], ['kang', 4.98], ['di', 11.05], ['wei3', 1.48], ['ji', 0.3],
    ];
    let at = toJulianDay(1034, 12, 1, 0);
    printed.forEach(([lodge, du], index) => {
      at = sunCrossing((270 + 15 * index) % 360, at, context);
      const { sun, stars } = rightAscensions([OLDER_DETERMINATIVE_STARS[lodge]], at, context);
      const past = ((((sun - (stars[0] as number) + 540) % 360) - 180) * 365.25) / 360;
      expect(Math.abs(past - du), `${lodge} ${du}`).toBeLessThan(4);
    });
  });

  // 「假令十一月十五日冬至，日在南斗六度，至二十一日在南斗十二度…用大吉為月將。若二十
  // 日以前…猶用功曹」: 功曹 five days past the solstice still, 大吉 from 斗 12. The
  // calendar the case is worked on had the Sun two and a half 度 further on than
  // the sky did, so the sky turns the general a day or two after the case does.
  it('turns to 大吉 where the worked case does, the solstice past and not at it', () => {
    const solstice = sunCrossing(270, toJulianDay(1034, 12, 1, 0), context);
    expect(sunGeneral(solstice + 5, context).branch.hanzi).toBe('寅');
    let days = 5;
    while (sunGeneral(solstice + days, context).branch.hanzi === '寅') days += 0.25;
    expect(days).toBeGreaterThan(6);
    expect(days).toBeLessThan(9);
    const { sun } = sunGeneral(solstice + days, context);
    expect(sun.lodge.id).toBe('dou');
    expect(sun.du).toBeGreaterThanOrEqual(12);
  });

  it('comes after the 中氣 by two weeks and more in this century', () => {
    for (let index = 0; index < 12; index += 1) {
      const qi = sunCrossing((270 + 30 * index) % 360, toJulianDay(2025, 12, 1, 0) + 30 * index, context);
      const entered = BRANCHES[(13 - index) % 12] as { hanzi: string };
      expect(sunGeneral(qi + 13, context).branch.hanzi).not.toBe(entered.hanzi);
      expect(sunGeneral(qi + 25, context).branch.hanzi).toBe(entered.hanzi);
    }
  });

  it('carries the lodge in place of the term, and moves the ring one branch', () => {
    const place = { latitude: 31.23, longitude: 121.47, timezone: 'Asia/Shanghai' };
    const moment = resolveMoment(
      { date: '2026-12-24', time: '15:00', timezone: 'Asia/Shanghai' },
      place,
      DEFAULT_OPTIONS,
      context,
    );
    const board = liurenBoard(liurenRequest(moment, bySun, context), bySun);
    expect(board.yuejiang).toMatchObject({ id: 'gongcao', sun: { lodge: { id: 'ji' } } });
    expect(board.yuejiang.term).toBeUndefined();
    const byTerm = liurenBoard(
      liurenRequest(moment, DEFAULT_LIUREN_OPTIONS, context),
      DEFAULT_LIUREN_OPTIONS,
    );
    expect(byTerm.yuejiang).toMatchObject({ id: 'daji', term: { id: 'dongzhi' } });
    expect((board.heaven[0]!.index - byTerm.heaven[0]!.index + 12) % 12).toBe(1);
  });
});

describe('the last transmission of 返吟 and the 乙 days of 伏吟, under each school', () => {
  const S = '甲乙丙丁戊己庚辛壬癸';
  const Z = '子丑寅卯辰巳午未申酉戌亥';
  const days = Array.from({ length: 60 }, (_, i) => `${S[i % 10]}${Z[i % 12]}`);
  // Under the default general of 大寒, 子: the hour 午 turns the plate half round, 子 leaves it.
  const laid = (d: string, h: string, options?: Partial<LiurenOptions>) =>
    board('dahan', d, h, options).transmissions.map((x) => x.branch.hanzi).join('');
  const moved = (h: string, value: Partial<LiurenOptions>, school: Partial<LiurenOptions> = {}) =>
    days.filter((d) => laid(d, h, { ...school, ...value }) !== laid(d, h, school));

  it('takes the 末傳 of a 返吟 by 刑, and by 冲 where the 中傳 punishes itself', () => {
    // 《御定六壬直指》卷上: 「中傳所刑者是末傳」, 「遇辰午酉亥則取相冲」.
    expect(laid('丙子', '午')).toBe('午子午'); // 陳公獻's 46T2
    expect(laid('丙子', '午', { fanyin: 'xing' })).toBe('午子卯');
    expect(laid('癸未', '午', { fanyin: 'xing' })).toBe('未丑戌');
    expect(laid('甲子', '午', { fanyin: 'xing' })).toBe('寅申寅');
    expect(laid('癸卯', '午', { fanyin: 'xing' })).toBe('卯酉卯');
    expect(moved('午', { fanyin: 'xing' }).sort()).toEqual(
      ['丙子', '壬午', '戊子', '丙午', '壬子', '戊午', '癸未', '癸丑'].sort(),
    );
    // Depth opens 戊辰 and 戊戌 on 亥, whose 中傳 巳 punishes 申.
    for (const shehai of ['depth', 'depthDay'] as const)
      expect(moved('午', { fanyin: 'xing' }, { shehai })).toHaveLength(10);
    // A board without a control is the 井欄 under either.
    expect(laid('丁丑', '午', { fanyin: 'xing' })).toBe('亥未丑');
  });

  it('gives the 伏吟 of every 乙 day as 辰戌未 under chong, and no other day', () => {
    expect(laid('乙酉', '子')).toBe('辰酉卯'); // 陳公獻's 39B2
    const six = days.filter((d) => d.startsWith('乙'));
    for (const d of six) expect(laid(d, '子', { fuyin: 'chong' })).toBe('辰戌未');
    expect(moved('子', { fuyin: 'chong' })).toEqual(six);
  });

  it('moves no board but its own', () => {
    for (const h of [...Z].filter((x) => x !== '子' && x !== '午'))
      expect(moved(h, { fanyin: 'xing', fuyin: 'chong' })).toEqual([]);
  });
});

/**
 * The whole space against a printed table. `cuiyan-720.txt` is the plate of
 * 《六壬粹言》 read cell by cell; `docs/sources.md` § "The 720 boards, read in two
 * works" says how, and what 《六壬經緯》卷二 prints where this plate slips.
 */
describe('the 720 boards of 《六壬粹言》', () => {
  const Z = '子丑寅卯辰巳午未申酉戌亥';
  // Under the default general of 大寒, 子, the hour alone turns the plate.
  const engine = (d: string, top: string): string => {
    const turn = (Z.indexOf(top) - lodgingOf(day(d).stem).index + 12) % 12;
    return chuan('dahan', d, Z[(12 - turn) % 12] as string);
  };
  const printed = new Map<string, string>();
  let stem = '';
  const plate = readFileSync(new URL('./cuiyan-720.txt', import.meta.url), 'utf8');
  for (const line of plate.split('\n').filter((l) => l && !l.startsWith('#'))) {
    if (line.length === 1) {
      stem = line;
      continue;
    }
    const days = [...Z].filter((_, i) => i % 2 === '甲乙丙丁戊己庚辛壬癸'.indexOf(stem) % 2);
    const left = new Set(days);
    for (const entry of line.slice(2).split('|')) {
      const [which, three] = entry.trim().split(' ') as [string, string];
      for (const b of which === '*' ? [...left] : [...which]) {
        left.delete(b);
        printed.set(`${stem}${b}/${line[0]}`, three);
      }
    }
  }

  // Seven cells the plate misprints, six of them by a day set over the wrong
  // column or left out. The second work prints what stands here.
  const SLIPS: Record<string, string> = {
    '甲寅/亥': '丑亥亥',
    '己未/亥': '亥卯未',
    '辛巳/卯': '卯申丑',
    '辛酉/卯': '未子巳',
    '辛巳/子': '寅辰午',
    '辛卯/子': '巳未酉',
    '辛丑/子': '卯巳未',
  };

  it('open as the engine opens them, the plate\'s own slips apart', () => {
    expect(printed.size).toBe(719);
    const parted = [...printed].filter(([cell, three]) => engine(cell.slice(0, 2), cell[3] as string) !== three);
    expect(parted.map(([cell]) => cell).sort()).toEqual(
      Object.keys(SLIPS).filter((cell) => cell !== '辛丑/子').sort(),
    );
    for (const [cell, three] of Object.entries(SLIPS)) {
      expect(engine(cell.slice(0, 2), cell[3] as string), cell).toBe(three);
    }
  });
});

/**
 * The whole space against a third plate. `docs/sources.md` § "The 720 boards of
 * the 析義, and two rules of the 心鏡".
 */
describe('the 720 boards of 《御定六壬直指析義》', () => {
  const Z = '子丑寅卯辰巳午未申酉戌亥';
  const plate = readFileSync(new URL('./xiyi-720.txt', import.meta.url), 'utf8');
  const parted = new Map<string, [string, string]>();
  let read = 0;
  for (const line of plate.split('\n').filter((l) => l && !l.startsWith('#'))) {
    const [d, ...boards] = line.split(' ') as [string, ...string[]];
    boards.forEach((printed, i) => {
      if (printed === '???') return;
      read += 1;
      const laid = chuan('dahan', d, Z[i] as string);
      if (laid !== printed) parted.set(`${d}/${i + 1}`, [printed, laid]);
    });
  }

  it('open as the engine opens them on all but five', () => {
    expect(read).toBe(718);
    expect(Object.fromEntries(parted)).toEqual({
      // Two slips: its own commentary says 寅卯辰, and its own lessons seat 申 on 子.
      '丙子/12': ['寅辰卯', '寅卯辰'],
      '丙辰/5': ['子辰申', '子申辰'],
      // Three it means: its commentary reads the opening it prints.
      '戊辰/7': ['亥巳亥', '巳亥巳'],
      '丁亥/5': ['卯亥未', '未卯亥'],
      '辛卯/3': ['亥酉未', '丑亥酉'],
    });
  });
});
