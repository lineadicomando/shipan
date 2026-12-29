import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { LODGES } from '../src/almanac.js';
import { ChartError } from '../src/errors.js';
import {
  bodyPosition,
  initEphemeris,
  sunCrossing,
  sunLongitude,
  type EphemerisContext,
} from '../src/ephemeris.js';
import { BRANCHES, type Branch } from '../src/ganzhi.js';
import { qizhengLabels } from '../src/labels.js';
import {
  CI,
  DEFAULT_QIZHENG_OPTIONS,
  lodgeBoundaries,
  qizhengBoard,
  standingOf,
  aboutDegrees,
  ziqiLongitude,
  ziqiMargin,
  type QizhengOptions,
} from '../src/qizheng.js';
import { SHOUSHI_CIRCLE, shoushiBoundaries } from '../src/shoushi.js';
import { resolveTime } from '../src/time.js';

let context: EphemerisContext;

beforeAll(() => {
  context = initEphemeris();
});

const branch = (hanzi: string): Branch => BRANCHES.find((b) => b.hanzi === hanzi) as Branch;

const at = (date: string, time: string, timezone = 'Asia/Shanghai'): number =>
  resolveTime({ date, time, timezone }).time.julianDayUT;

const board = (julianDay: number, hour: string, options?: Partial<QizhengOptions>) =>
  qizhengBoard(
    { julianDay, hour: branch(hour) },
    { ...DEFAULT_QIZHENG_OPTIONS, ...options },
    context,
  );

const widths = (julianDay: number): number[] => {
  const boundaries = lodgeBoundaries(julianDay, context);
  return boundaries.map((from, index) => {
    const to = boundaries[(index + 1) % boundaries.length] as number;
    return (((to - from) % 360) + 360) % 360;
  });
};

/**
 * The ring of the twenty-eight, which is the whole of the 宿度 frame and the
 * only part of this board that could be silently wrong.
 *
 * Nothing here compares against a published table, because the point of
 * taking the boundaries from the 距星 is that no table is being copied. What
 * it stands on instead is over-determination, the argument the 值日宿 epoch
 * stands on: twenty-eight widths, all of which have a transmitted shape, and
 * one of which — 觜 — is a needle about a degree wide that only the right
 * pair of stars can thread. Get a single 距星 wrong and either the ring runs
 * backwards somewhere or a width doubles.
 */
describe('the ring of the twenty-eight', () => {
  const epochs: [string, number][] = [
    ['1700', at('1700-01-01', '00:00')],
    ['1752', at('1752-01-01', '00:00')],
    ['1900', at('1900-01-01', '00:00')],
    ['2026', at('2026-01-01', '00:00')],
    ['2200', at('2200-01-01', '00:00')],
  ];

  it.each(epochs)('closes on itself at %s', (_year, julianDay) => {
    const sum = widths(julianDay).reduce((total, width) => total + width, 0);
    expect(sum).toBeCloseTo(360, 6);
  });

  it.each(epochs)('runs in the transmitted order at %s', (_year, julianDay) => {
    // A 宿 out of place shows up as a width near a full turn, since the ring
    // is measured forward from each boundary to the next.
    for (const [index, width] of widths(julianDay).entries()) {
      expect(`${LODGES[index]?.hanzi} ${width.toFixed(2)}`).toBe(
        `${LODGES[index]?.hanzi} ${width.toFixed(2)}`,
      );
      expect(width).toBeLessThan(60);
      expect(width).toBeGreaterThan(0);
    }
  });

  it.each(epochs)('keeps 觜 the needle it is at %s', (_year, julianDay) => {
    // The whole of the 觜參 question in one number. Laid with the older
    // φ¹ Ori and δ Ori this is negative and 參 takes 觜's place; laid with
    // 《儀象考成》's λ Ori and ζ Ori it is the degree the tables describe.
    const zi = widths(julianDay)[LODGES.findIndex((lodge) => lodge.id === 'zi')] as number;
    expect(zi).toBeGreaterThan(0.5);
    expect(zi).toBeLessThan(2);
  });

  it('gives 井 the widest and 鬼 among the narrowest', () => {
    const measured = widths(at('2026-01-01', '00:00'));
    const by = (id: string) => measured[LODGES.findIndex((lodge) => lodge.id === id)] as number;
    expect(by('jing')).toBe(Math.max(...measured));
    expect(by('gui')).toBeLessThan(6);
    expect(by('dou')).toBeGreaterThan(20);
  });

  it('moves with the sky and not with the calendar', () => {
    // Precession carries the boundaries forward about a degree and four
    // tenths a century — general precession is 1.397° of that, and Spica's
    // own motion across the sky takes back the rest, which is why this is a
    // measurement and not the textbook figure. The widths, being distances
    // between stars, stay put.
    const early = lodgeBoundaries(at('1900-01-01', '00:00'), context);
    const late = lodgeBoundaries(at('2000-01-01', '00:00'), context);
    expect((late[0] as number) - (early[0] as number)).toBeCloseTo(1.3865, 3);
    expect(widths(at('1900-01-01', '00:00'))[0]).toBeCloseTo(
      widths(at('2000-01-01', '00:00'))[0] as number,
      2,
    );
  });
});

describe('入宿度', () => {
  it('is measured from the 距星 of the 宿 it names', () => {
    const julianDay = at('2026-08-15', '12:00');
    const boundaries = lodgeBoundaries(julianDay, context);
    for (const placement of qizhengBoard(
      { julianDay, hour: branch('午') },
      DEFAULT_QIZHENG_OPTIONS,
      context,
    ).governors) {
      const index = LODGES.findIndex((lodge) => lodge.id === placement.lodge.id);
      const from = boundaries[index] as number;
      expect((from + placement.lodgeDegree) % 360).toBeCloseTo(placement.longitude, 9);
      expect(placement.lodgeDegree).toBeGreaterThanOrEqual(0);
      expect(placement.lodgeDegree).toBeLessThan(35);
    }
  });

  it('puts a longitude in the 宿 whose 距星 is nearest behind it', () => {
    const boundaries = lodgeBoundaries(at('2026-01-01', '00:00'), context);
    const spica = boundaries[0] as number;
    expect(standingOf(spica + 0.0001, boundaries).lodge.id).toBe('jiao');
    expect(standingOf(spica - 0.0001, boundaries).lodge.id).toBe('zhen');
    expect(standingOf(spica + 0.0001, boundaries).lodgeDegree).toBeCloseTo(0.0001, 6);
  });
});

describe('the twelve 宮', () => {
  it('cuts at every thirtieth degree, running backwards against the branches', () => {
    const boundaries = lodgeBoundaries(at('2026-01-01', '00:00'), context);
    expect(standingOf(0, boundaries).palace.hanzi).toBe('戌');
    expect(standingOf(29.99, boundaries).palace.hanzi).toBe('戌');
    expect(standingOf(30, boundaries).palace.hanzi).toBe('酉');
    expect(standingOf(330, boundaries).palace.hanzi).toBe('亥');
    expect(standingOf(359.99, boundaries).palace.hanzi).toBe('亥');
  });

  it('names each palace by its 次', () => {
    const boundaries = lodgeBoundaries(at('2026-01-01', '00:00'), context);
    // 春分 opens 降婁, 冬至 falls in 星紀, 大暑 in 鶉火 — the three the tables
    // name most often, and enough to fix the ring's phase and direction.
    expect(standingOf(0, boundaries).ci.hanzi).toBe('降婁');
    expect(standingOf(275, boundaries).ci.hanzi).toBe('星紀');
    expect(standingOf(125, boundaries).ci.hanzi).toBe('鶉火');
    expect(CI).toHaveLength(12);
  });

  it('agrees with the 月將 of a 六壬 board, which is the same fact', () => {
    // The Sun's palace is what seats the general of the month, so the two
    // boards share this one and it is one datum however many times it is
    // printed. 冬至 seats 大吉 at 丑, and the Sun at 270° stands in 丑.
    const boundaries = lodgeBoundaries(at('2026-01-01', '00:00'), context);
    expect(standingOf(270, boundaries).palace.hanzi).toBe('丑');
    expect(standingOf(330, boundaries).palace.hanzi).toBe('亥');
  });
});

describe('立命', () => {
  const julianDay = at('2026-08-15', '12:00');

  it('gives the Sun its own palace at 卯時, which is sunrise', () => {
    const laid = board(julianDay, '卯');
    expect(laid.minggong.palace.hanzi).toBe((laid.governors[0] as { palace: Branch }).palace.hanzi);
  });

  it('gives the opposite palace at 酉時, which is sunset', () => {
    const laid = board(julianDay, '酉');
    const sun = (laid.governors[0] as { palace: Branch }).palace.index;
    expect(laid.minggong.palace.index).toBe((sun + 6) % 12);
  });

  it('walks one palace back for each 時辰 of the day', () => {
    // Counting the hour forward to 卯 moves the 命宮 backwards through the
    // branches, which is forwards through the sky. Twelve hours, twelve
    // palaces, and the ring closes.
    const seen = BRANCHES.map((hour) => board(julianDay, hour.hanzi).minggong.palace.index);
    expect(new Set(seen).size).toBe(12);
    expect((seen[1] as number)).toBe(((seen[0] as number) + 11) % 12);
  });
});

/**
 * The twelve 人事宮, and the direction that took the longest to settle.
 *
 * No source states it in terms that could be held against another, so what
 * carries it is over-determination, and this is where that argument is
 * written out rather than asserted. It is the 值日宿 epoch's argument: a
 * structure with more constraints than degrees of freedom, so a wrong answer
 * breaks many things at once and the right one breaks none.
 */
describe('the twelve 人事宮', () => {
  const julianDay = at('2026-08-15', '12:00');
  const laid = () => board(julianDay, '午');

  it('numbers them from the 命宮 and covers every palace once', () => {
    const houses = laid().houses;
    expect(houses).toHaveLength(12);
    expect(houses[0]?.house.hanzi).toBe('命宮');
    expect(houses[0]?.palace.hanzi).toBe(laid().minggong.palace.hanzi);
    expect(new Set(houses.map((seat) => seat.palace.index)).size).toBe(12);
  });

  it('puts the axis where an axis has to be', () => {
    const houses = laid().houses;
    const ming = houses[0]?.palace.index as number;
    // 夫妻 opposite 命, which is the one pair a reversal cannot disturb and
    // therefore the one pair that proves nothing on its own.
    expect(houses[6]?.palace.index).toBe((ming + 6) % 12);
  });

  it('climbs against the branches, which is forwards through the sky', () => {
    const houses = laid().houses;
    const ming = houses[0]?.palace.index as number;
    expect(houses[1]?.palace.index).toBe((ming + 11) % 12);
    // 田宅 a quarter turn along in longitude, where the sky is deepest, and
    // 官祿 three quarters, where it is highest.
    expect(houses[3]?.palace.index).toBe((ming + 9) % 12);
    expect(houses[9]?.palace.index).toBe((ming + 3) % 12);
  });

  it('breaks exactly ten of twelve if it is laid the other way', () => {
    // The check the direction rests on, run rather than described. Reversing
    // the ring sends each house to the palace of its mirror about the 命宮 —
    // 田宅, the home, to where 官祿, the office, belongs and back again. Only
    // 命 and 夫妻 survive, because those two are the axis it turns about.
    const houses = laid().houses;
    const ming = houses[0]?.palace.index as number;
    const reversed = houses.map((_, number) => (ming + number) % 12);
    const moved = houses.filter(
      (seat, number) => seat.palace.index !== (reversed[number] as number),
    );
    expect(moved).toHaveLength(10);
    expect(houses.filter((seat, number) => seat.palace.index === reversed[number]).map(
      (seat) => seat.house.hanzi,
    )).toEqual(['命宮', '夫妻宮']);
  });

  it('is the Hellenistic list and not 紫微斗數的', () => {
    // The other half of the argument, pinned so that a future edit of the
    // names has to face it: wealth second and siblings third is 果老's order,
    // where 紫微斗數 puts siblings second and spouse third.
    expect(laid().houses.map((seat) => seat.house.hanzi)).toEqual([
      '命宮', '財帛宮', '兄弟宮', '田宅宮', '男女宮', '奴僕宮',
      '夫妻宮', '疾厄宮', '遷移宮', '官祿宮', '福德宮', '相貌宮',
    ]);
  });
});

describe('the four remainders', () => {
  const julianDay = at('2026-08-15', '12:00');

  it('stands 羅睺 and 計都 half a turn apart, both retrograde', () => {
    const [luohou, jidu] = board(julianDay, '午').remainders;
    const gap = ((((jidu?.longitude as number) - (luohou?.longitude as number)) % 360) + 360) % 360;
    expect(gap).toBeCloseTo(180, 9);
    expect(luohou?.motion).toBe('ni');
    expect(jidu?.motion).toBe('ni');
  });

  it('swaps the two names and nothing else when the option flips', () => {
    const kept = board(julianDay, '午').remainders;
    const flipped = board(julianDay, '午', { luohou: 'ascending' }).remainders;
    expect(flipped[0]?.longitude).toBeCloseTo(kept[1]?.longitude as number, 9);
    expect(flipped[1]?.longitude).toBeCloseTo(kept[0]?.longitude as number, 9);
    expect(flipped[0]?.body.hanzi).toBe('羅睺');
    expect(flipped[2]?.longitude).toBeCloseTo(kept[2]?.longitude as number, 9);
  });

  it('carries four by default, and 紫氣 comes last', () => {
    const laid = board(julianDay, '午');
    expect(laid.remainders).toHaveLength(4);
    expect(laid.remainders.map((r) => r.body.hanzi)).toEqual(['羅睺', '計都', '月孛', '紫氣']);
  });

  it('carries three when 紫氣 is switched off, and drops only that one', () => {
    const laid = board(julianDay, '午', { ziqi: 'off' });
    expect(laid.remainders).toHaveLength(3);
    expect(laid.remainders.map((r) => r.body.hanzi)).toEqual(['羅睺', '計都', '月孛']);
  });

  it('runs 月孛 forward, which a mean apogee always does', () => {
    expect(board(julianDay, '午').remainders[2]?.motion).toBe('shun');
  });

  it('gives each remainder the phase the tradition gave it', () => {
    // 火餘, 土餘, 水餘, 木餘 — and 金 has none, which is the tradition's own
    // arrangement and the reason this list is four and not five.
    const laid = board(julianDay, '午');
    expect(laid.remainders.map((r) => r.body.element)).toEqual(['huo', 'tu', 'shui', 'mu']);
  });
});

/**
 * 紫氣, which is the one body here placed by a rule instead of by the sky.
 *
 * These are the checks that need no reference at all: an implementation that
 * fails one is wrong whatever the sources say. The one that carries the whole
 * argument for the 大數 is the last — the transmitted layer that says
 * twenty-nine is gradeable against the two remainders that have a referent,
 * and it fails by three palaces on both.
 */
describe('紫氣, placed by rule and with a margin', () => {
  /** 1886-11-06 寅時 at Peking, the board 《星度指南》 第七篇 works. */
  const ANCHOR = 2410216.3438;
  const laid = (julianDay: number) =>
    qizhengBoard(
      { julianDay, hour: branch('寅') },
      { ...DEFAULT_QIZHENG_OPTIONS, ziqi: 'yinianyisu' },
      context,
    );

  const ziqi = (julianDay: number) =>
    laid(julianDay).remainders.find((one) => one.body.id === 'ziqi');

  it('gives a lodge and a degree, and never without a margin', () => {
    const one = ziqi(at('2026-08-15', '12:00'));
    if (one?.resolution !== 'margin') throw new Error('紫氣 came without a margin');
    expect(one.longitude).toBeCloseTo(ziqiLongitude(at('2026-08-15', '12:00')), 9);
    expect(one.margin).toBeGreaterThan(4.9);
    expect(one.margin).toBeLessThan(5);
    const others = [...laid(ANCHOR).governors, ...laid(ANCHOR).remainders.slice(0, 3)];
    for (const other of others) expect(other.resolution).toBe('degree');
  });

  it('takes its margin from the board of 1886 and the distance from it, either way', () => {
    expect(ziqiMargin(ANCHOR)).toBe(3);
    expect(ziqiMargin(ANCHOR + 36525) - 3).toBeCloseTo(1.397, 2);
    expect(ziqiMargin(ANCHOR - 36525)).toBe(ziqiMargin(ANCHOR + 36525));
  });

  it('writes whole degrees and rounds the margin up', () => {
    expect(aboutDegrees(19.96, 4.21)).toBe('19±5°');
  });

  it('runs forward and never stations, which is what 無伏見遲留 says', () => {
    expect(ziqi(at('2026-08-15', '12:00'))?.motion).toBe('shun');
    expect(ziqiLongitude(ANCHOR + 1) - ziqiLongitude(ANCHOR)).toBeCloseTo(360 / 10228, 12);
  });

  it('returns to the same degree after one 大數 of 10228 days', () => {
    for (const offset of [0, 1234.5, 90000]) {
      expect(ziqiLongitude(ANCHOR + offset + 10228)).toBeCloseTo(
        ziqiLongitude(ANCHOR + offset),
        9,
      );
    }
  });

  it('takes 28.00 years of 365.25 days to a circuit, which is 一年一宿', () => {
    // The 度 the rule is stated in is ¹⁄₃₆₅.₂₅ of the circle, not ¹⁄₃₆₀, and
    // the whole 一年一宿 reading depends on reading it that way: one lodge a
    // year is 365.25 ⁄ 28 days a 度, and that is the 大數 divided by 28.
    expect(10228 / 365.25).toBeCloseTo(28.0, 2);
    expect(10228 / 28).toBeCloseTo(365.25, 0);
  });

  /**
   * The 1886 regression, which is the whole of what the anchor is worth.
   *
   * 《星度指南》 puts 羅 and 孛 in 亥, 計 and 炁 in 巳. Three of those four are
   * computed from an ephemeris and were already true; the fourth is what this
   * parameter added.
   */
  it('reproduces 《星度指南》\u2019s 1886 board on all four remainders', () => {
    const found = new Map(
      laid(ANCHOR).remainders.map((one) => [one.body.id, one.palace.hanzi]),
    );
    expect(found.get('luohou')).toBe('亥');
    expect(found.get('yuebei')).toBe('亥');
    expect(found.get('jidu')).toBe('巳');
    expect(found.get('ziqi')).toBe('巳');
    // The prose of the same case meets 炁 at 井 十七之十六, twenty degrees into 未 and
    // so into 巳, and 計 at 星八, where the plate has it.
    const jing = lodgeBoundaries(ANCHOR, context)[LODGES.findIndex((one) => one.hanzi === '井')] as number;
    expect(Math.abs(ziqiLongitude(ANCHOR) - (jing + 16.5 + 60))).toBeLessThan(1);
    const jidu = laid(ANCHOR).remainders.find((one) => one.body.id === 'jidu');
    expect(jidu?.resolution === 'degree' && jidu.lodge.hanzi).toBe('星');
    expect(jidu?.resolution === 'degree' && Math.ceil(jidu.lodgeDegree)).toBe(8);
  });

  /**
   * Why the 大數 and not the round-number table, in the one form that can be
   * checked: run both layers on the two remainders that have a referent.
   *
   * 《張果星宗》 gives 紫氣 a 大數 of 10228 in its 算法 and twenty-nine years in
   * its 總論 two columns away, and the same round layer gives 月孛 nine years
   * for 8.85 and the nodes eighteen for 18.6. Propagated from 1886 to 2026 it
   * misses by most of a quadrant on both. Nothing weighs 紫氣's own constant —
   * that is the residue the default `off` stands on — but taking the fourth
   * body's rate from the layer that fails on the other three would be the
   * inconsistency. See `docs/sources.md` § 四餘.
   */
  it('grades the two layers on the bodies that have a referent', () => {
    const then = ANCHOR;
    const now = at('2026-01-01', '12:00');

    // How far a constant misses by, propagating the true position at 1886
    // forward with a period of `days` and comparing against the sky in 2026.
    const missBy = (body: 'meanNode' | 'meanApogee', days: number): number => {
      const from = bodyPosition(body, then, context);
      const to = bodyPosition(body, now, context);
      const turns = Math.sign(from.speed) * 360 * ((now - then) / days);
      const error = (((from.longitude + turns - to.longitude) % 360) + 360) % 360;
      return Math.min(error, 360 - error);
    };

    const YEAR = 365.25;
    const apogee = { dashu: missBy('meanApogee', 3235), round: missBy('meanApogee', 9 * YEAR) };
    const node = { dashu: missBy('meanNode', 6794), round: missBy('meanNode', 18 * YEAR) };

    // The 大數 hold to within a palace over 140 years; the round numbers do
    // not hold to within three.
    expect(apogee.dashu).toBeLessThan(30);
    expect(node.dashu).toBeLessThan(30);
    expect(apogee.round).toBeGreaterThan(60);
    expect(node.round).toBeGreaterThan(60);

    // And the margin is what the argument rests on, not the direction.
    expect(apogee.round / apogee.dashu).toBeGreaterThan(5);
    expect(node.round / node.dashu).toBeGreaterThan(50);
  });
});

/**
 * The line a drawing carries under the ring, which is about the board drawn.
 *
 * It was a constant for as long as three remainders was all the engine could
 * draw, and a constant here is a caption that contradicts the rows above it
 * on half the boards.
 */
describe('what the drawing is told to say under the ring', () => {
  const julianDay = at('2026-08-15', '12:00');
  const words = (options?: Partial<QizhengOptions>) =>
    qizhengLabels(
      ((key: string) => key) as Parameters<typeof qizhengLabels>[0],
      board(julianDay, '午', options),
    ).remainders;

  it('says four where four were drawn', () => {
    expect(words()).toBe('cli.value.fourRemainders');
  });

  it('says three where 紫氣 was switched off', () => {
    expect(words({ ziqi: 'off' })).toBe('cli.value.threeRemainders');
  });
});

describe('the seven governors', () => {
  const julianDay = at('2026-08-15', '12:00');

  it('stands where the sky puts them', () => {
    // Checked against the engine's own solar terms rather than against a
    // recalled longitude: 立秋 is 135° by definition, so the Sun's longitude
    // at the instant the term begins is the one number here that a source
    // states rather than an ephemeris computes.
    const lichun = sunCrossing(135, at('2026-07-01', '00:00'), context);
    expect(sunLongitude(lichun, context)).toBeCloseTo(135, 6);
    const boundaries = lodgeBoundaries(lichun, context);
    expect(standingOf(135, boundaries).palace.hanzi).toBe('午');
  });

  it('names the seven in the transmitted order', () => {
    expect(board(julianDay, '午').governors.map((g) => g.body.hanzi)).toEqual([
      '太陽', '太陰', '水星', '金星', '火星', '木星', '土星',
    ]);
  });

  it('leaves the Sun and the Moon outside the five phases', () => {
    const [sun, moon, mercury] = board(julianDay, '午').governors;
    expect(sun?.body.element).toBeUndefined();
    expect(moon?.body.element).toBeUndefined();
    expect(mercury?.body.element).toBe('shui');
  });

  it('reads 順 and 逆 off the daily motion and nothing else', () => {
    // Saturn is retrograde from mid-July to late November 2026, and the Sun
    // never is.
    const laid = board(at('2026-09-01', '12:00'), '午');
    expect(laid.governors[6]?.motion).toBe('ni');
    expect(laid.governors[6]?.speed).toBeLessThan(0);
    expect(laid.governors[0]?.motion).toBe('shun');
    expect(board(at('2026-03-01', '12:00'), '午').governors[6]?.motion).toBe('shun');
  });

  it('places them, one instant held against itself', () => {
    const laid = board(julianDay, '午');
    const said = laid.governors.map(
      (g) => `${g.body.hanzi} ${g.lodge.hanzi}${g.lodgeDegree.toFixed(2)} ${g.palace.hanzi}`,
    );
    expect(said).toEqual([
      '太陽 柳11.70 午',
      '太陰 翼0.13 巳',
      '水星 鬼3.47 午',
      '金星 翼14.19 辰',
      '火星 參7.46 未',
      '木星 鬼3.99 午',
      '土星 壁4.90 戌',
    ]);
  });
});

/**
 * The 授時 frame on a board.
 *
 * `shoushi.test.ts` holds the frame to the text; this says what it does to a
 * board. Nothing about a body moves — the sky is the sky — and what changes is
 * the lodge it is stood in and the degree it is read at.
 */
describe('a board laid in the 授時 frame', () => {
  const julianDay = at('2026-08-15', '12:00');

  it('leaves every body where the sky has it, and its palace with it', () => {
    const stars = board(julianDay, '午');
    const shoushi = board(julianDay, '午', { xiudu: 'shoushi' });
    expect(shoushi.governors.map((g) => g.longitude)).toEqual(stars.governors.map((g) => g.longitude));
    expect(shoushi.governors.map((g) => g.palace.id)).toEqual(stars.governors.map((g) => g.palace.id));
    expect(shoushi.options.xiudu).toBe('shoushi');
  });

  it('stands a body in another lodge, or at another degree of the same one', () => {
    const stars = board(julianDay, '午');
    const shoushi = board(julianDay, '午', { xiudu: 'shoushi' });
    const standing = (laid: typeof stars) =>
      laid.governors.map((g) => `${g.lodge.hanzi}${g.lodgeDegree.toFixed(1)}`);
    expect(standing(shoushi)).not.toEqual(standing(stars));
    // Seven bodies, each in one of twenty-eight lodges and within its width.
    for (const governor of shoushi.governors) {
      expect(governor.lodgeDegree).toBeGreaterThanOrEqual(0);
      expect(governor.lodgeDegree).toBeLessThan(35);
    }
  });
});

describe('the options it does not implement', () => {
  const julianDay = at('2026-08-15', '12:00');
  const refused: [keyof QizhengOptions, string][] = [
    ['xiudu', 'shixian'],
    ['minggong', 'ascendant'],
  ];

  it.each(refused)('refuses %s = %s rather than substituting one', (option, value) => {
    expect(() => board(julianDay, '午', { [option]: value })).toThrowError(ChartError);
    try {
      board(julianDay, '午', { [option]: value } as Partial<QizhengOptions>);
    } catch (error) {
      expect((error as ChartError).code).toBe('OPTION_NOT_IMPLEMENTED');
      expect((error as ChartError).params).toMatchObject({ option, value });
    }
  });

  it('carries the options it was cast with', () => {
    expect(board(julianDay, '午').options).toEqual(DEFAULT_QIZHENG_OPTIONS);
    expect(board(julianDay, '午', { luohou: 'ascending' }).options.luohou).toBe('ascending');
  });
});

/** Where a wheel's 紫氣 leaves the line the others keep, by more than a degree and a half. */
const ZIQI_APART = ['59a', '63a', '71a', '72b'];

/**
 * Clear on the plate and off the sky. Five are the plate against itself: 羅 on
 * 62c, 63c and 70b is not opposite its own 計, and 64a has the degrees of 火 and
 * 土 exchanged. Twelve are Mercury. Nobody has explained the rest, of which 66a
 * and 71c, twenty days apart in one autumn, are the worst.
 */
const APART = [
  '57a 水婁8', '57b 水虛6', '58a 水斗11', '58a 木胃6', '58b 水角9', '58b 孛井10',
  '60a 水女10', '60a 孛井9', '60b 水奎3', '61b 月角6', '61b 水奎11', '61c 土奎5',
  '62b 金尾9', '62c 金胃2', '62c 羅斗15', '62c 孛昴2', '63a 水室14', '63a 孛井4',
  '63c 月胃0', '63c 羅斗15', '64a 火翼0', '64a 土翼13', '64c 孛斗9', '65b 水參3',
  '65c 水軫14', '66a 金軫10', '66a 火氐6', '68b 孛張8', '69a 月尾3', '69b 木翼8',
  '70b 月柳4', '70b 羅女4', '70c 日軫4', '71a 水張3', '71b 日尾7', '71c 月張6',
  '71c 金角7', '71c 火亢5', '71c 木虛3', '72a 月角2', '72b 月危14', '72b 水斗0',
];

/**
 * `xingan-40.txt` is the 鄭氏星案 of 《張果星宗》: forty births laid by somebody
 * else, on paper, in the fourteenth century. It prints four pillars and no year,
 * so the year is found here, by the pillars and the bodies, before anything is
 * compared.
 */
describe('the forty wheels of the 鄭氏星案', () => {
  const STEMS = [...'甲乙丙丁戊己庚辛壬癸'];
  const SEATS = [...'子丑寅卯辰巳午未申酉戌亥'];
  const LODGE = LODGES.map((lodge) => lodge.hanzi);
  const BODY: Record<string, string> = {
    日: '太陽', 月: '太陰', 水: '水星', 金: '金星', 火: '火星', 木: '木星', 土: '土星',
    羅: '羅睺', 計: '計都', 孛: '月孛',
  };
  /** One 度 in degrees: the wheels count 365.2575 of them to the circle. */
  const DU = 360 / SHOUSHI_CIRCLE;
  const FRAME = { xiudu: 'shoushi', gong: 'ci' } as const;

  const signed = (angle: number): number => ((((angle + 180) % 360) + 360) % 360) - 180;
  const median = (values: number[]): number =>
    [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
  const sexagenary = (pillar: string): number =>
    Array.from({ length: 60 }, (_, n) => n).find(
      (n) => STEMS[n % 10] + SEATS[n % 12] === pillar,
    ) as number;

  interface Placed {
    name: string;
    lodge: string;
    du: number;
    doubtful: boolean;
    text: string;
  }
  const wheels = readFileSync(new URL('./xingan-40.txt', import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => /^\d/.test(line))
    .map((line) => {
      const [id, pillars, year, ming, bodies] = line.split('|').map((part) => part.trim());
      const placed: Placed[] = bodies
        .split(' ')
        .filter((text) => !text.includes('-'))
        .map((text) => ({
          name: text[0],
          lodge: text[1],
          du: parseInt(text.slice(2), 10),
          doubtful: text.includes('?'),
          text,
        }));
      return { id, pillars: pillars.split(' '), year: Number(year), ming, placed };
    });
  type Wheel = (typeof wheels)[number];

  /** Where the wheel puts a body, as a longitude of the date. */
  const longitudeOf = (julianDay: number, lodge: string, du: number): number =>
    shoushiBoundaries(julianDay)[LODGE.indexOf(lodge)] + du * DU;

  const lay = (wheel: Wheel, julianDay: number, options: Partial<QizhengOptions> = {}) =>
    board(julianDay, wheel.pillars[3][1], { ...FRAME, ...options });

  /** Wheel less engine, in 度, for every body of the wheel but 紫氣. */
  const gaps = (wheel: Wheel, julianDay: number, options: Partial<QizhengOptions> = {}) => {
    const laid = lay(wheel, julianDay, options);
    const starts =
      options.xiudu === 'juxing' ? lodgeBoundaries(julianDay, context) : shoushiBoundaries(julianDay);
    const all = [...laid.governors, ...laid.remainders];
    return wheel.placed
      .filter((placed) => placed.name !== '炁')
      .map((placed) => {
        const body = all.find((one) => one.body.hanzi === BODY[placed.name]) as { longitude: number };
        const drawn = starts[LODGE.indexOf(placed.lodge)] + placed.du * DU;
        return { ...placed, id: wheel.id, gap: signed(drawn - body.longitude) / DU };
      });
  };

  /**
   * Every day from 1000 to 1700 with the wheel's year, month and day pillars, and
   * the mean distance of its undoubted bodies there. The month is held to its
   * thirty degrees of the Sun with four each side, the calendar having cut its
   * terms by mean time.
   */
  const candidates = (wheel: Wheel): { year: number; julianDay: number; mean: number }[] => {
    const [year, month, day] = wheel.pillars.map(sexagenary);
    const hour = SEATS.indexOf(wheel.pillars[3][1]);
    const found: { year: number; julianDay: number; mean: number }[] = [];
    for (let y = 1000; y < 1700; y++) {
      if ((y + 56) % 60 !== year) continue;
      const opens = Math.round(1721058 + 365.25 * y);
      for (let noon = opens + 15; noon < opens + 420; noon++) {
        if ((noon + 49) % 60 !== day) continue;
        const julianDay = noon - 0.5 + (hour * 2 - 7.7) / 24;
        const middle = 330 + ((month + 10) % 12) * 30;
        if (Math.abs(signed(sunLongitude(julianDay, context) - middle)) > 19) continue;
        const sure = gaps(wheel, julianDay).filter((one) => !one.doubtful);
        const mean = sure.reduce((sum, one) => sum + Math.min(30, Math.abs(one.gap)), 0) / sure.length;
        found.push({ year: y, julianDay, mean });
      }
    }
    return found.sort((a, b) => a.mean - b.mean);
  };

  const dated = new Map<string, number>();
  const instant = (wheel: Wheel): number => dated.get(wheel.id) as number;

  beforeAll(() => {
    context = initEphemeris();
    for (const wheel of wheels) dated.set(wheel.id, candidates(wheel)[0].julianDay);
  });

  /** Read before the engine was asked, and not in doubt: what the figures below are taken on. */
  const blind = (placed: Placed): boolean => !placed.doubtful && !placed.text.endsWith('*');

  const spread = (name: string, xiudu: QizhengOptions['xiudu']): number =>
    median(
      wheels
        .flatMap((wheel) => gaps(wheel, instant(wheel), { xiudu }))
        .filter((one) => blind(one) && one.name === name)
        .map((one) => Math.abs(one.gap)),
    );

  it('dates every wheel to one year, and to the one the fixture carries', () => {
    expect(wheels).toHaveLength(40);
    for (const wheel of wheels) {
      const [first, second] = candidates(wheel);
      expect(first.year, wheel.id).toBe(wheel.year);
      // Two readings chance to agree at twenty degrees and more: 71c is the closest call.
      expect(second.mean - first.mean, wheel.id).toBeGreaterThan(5);
    }
    expect(Math.min(...wheels.map((wheel) => wheel.year))).toBe(1312);
    expect(Math.max(...wheels.map((wheel) => wheel.year))).toBe(1376);
  });

  it('lays the 命度 of all forty under `gong: ci`, and fewer under the 中氣', () => {
    const off = (gong: QizhengOptions['gong']): number[] =>
      wheels.map((wheel) => {
        const julianDay = instant(wheel);
        const laid = lay(wheel, julianDay, { gong }).mingdu as { longitude: number };
        const drawn = longitudeOf(julianDay, wheel.ming[0], parseInt(wheel.ming.slice(1), 10));
        return Math.abs(signed(drawn - laid.longitude)) / DU;
      });
    expect(Math.max(...off('ci'))).toBeLessThan(3.1);
    expect(off('ci').filter((gap) => gap < 2)).toHaveLength(37);
    expect(off('zhongqi').filter((gap) => gap < 2)).toHaveLength(22);
  });

  it('stands nearer in the 授時 frame than among the stars, Mercury excepted', () => {
    for (const name of [...'日火木土羅計']) expect(spread(name, 'shoushi'), name).toBeLessThan(1.3);
    for (const name of [...'日月金火木土羅計孛']) {
      expect(spread(name, 'shoushi'), name).toBeLessThan(spread(name, 'juxing'));
    }
    expect(spread('水', 'shoushi')).toBeGreaterThan(5);
  });

  it('puts 羅睺 at the descending node on every wheel that prints one', () => {
    for (const wheel of wheels) {
      // A doubtful reading strays seventeen; the other node would be a hundred and eighty.
      const luo = gaps(wheel, instant(wheel)).find((one) => one.name === '羅');
      if (luo !== undefined) expect(Math.abs(luo.gap), wheel.id).toBeLessThan(20);
    }
  });

  it('moves 紫氣 once round in twenty-eight years, and off the line of the 1886 board', () => {
    const drawn = wheels.flatMap((wheel) =>
      wheel.placed
        .filter((placed) => placed.name === '炁' && blind(placed))
        .map((placed) => {
          const julianDay = instant(wheel);
          return { id: wheel.id, julianDay, at: longitudeOf(julianDay, placed.lodge, placed.du) };
        }),
    );
    const ahead = drawn.map((one) => ({ ...one, by: signed(one.at - ziqiLongitude(one.julianDay)) }));
    const middle = median(ahead.map((one) => one.by));
    expect(middle).toBeGreaterThan(4);
    expect(middle).toBeLessThan(5);
    // Five centuries and more from the anchor, and inside the margin given there.
    for (const { julianDay } of drawn) expect(ziqiMargin(julianDay)).toBeGreaterThan(middle);
    expect(ahead.filter((one) => Math.abs(one.by - middle) > 1.5).map((one) => one.id)).toEqual(
      ZIQI_APART,
    );

    // The rule of twenty-nine, laid through the same wheels at its own best origin.
    const strays = (days: number): number => {
      const origins = drawn.map((one) => one.at - (360 * (one.julianDay - 2210000)) / days);
      return Math.min(
        ...origins.map((origin) => median(origins.map((one) => Math.abs(signed(one - origin))))),
      );
    };
    expect(strays(10228)).toBeLessThan(0.6);
    expect(strays(29 * 365.25)).toBeGreaterThan(3);

    // Carried to 1886 as the engine carries it, round the equinox, the line stands
    // some four degrees past the 170° the 《星度指南》 gives, and in its palace.
    // Carried round the stars, as the 大數 of the nodes was, it would leave the palace.
    const in1886 = ziqiLongitude(at('1886-11-06', '04:00')) + middle;
    expect(in1886).toBeGreaterThan(173);
    expect(in1886).toBeLessThan(176);
  });

  it('parts from the sky by more than five 度 at these readings and no others', () => {
    const apart = wheels
      .flatMap((wheel) => gaps(wheel, instant(wheel)))
      .filter((one) => !one.doubtful && Math.abs(one.gap) > 5)
      .map((one) => `${one.id} ${one.text}`);
    expect(apart).toEqual(APART);
  });
});
