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
  ciEntries,
  DEFAULT_QIZHENG_OPTIONS,
  LIMIT_YEARS,
  lodgeBoundaries,
  qizhengBoard,
  standingOf,
  ziqiLongitude,
  type QizhengOptions,
} from '../src/qizheng.js';
import { SHOUSHI_CIRCLE, shoushiBoundaries } from '../src/shoushi.js';
import { lunarDate } from '../src/lunar.js';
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

/** One 度 in degrees of longitude, by the year of the Sun the two calendars divide. */
const TO_DEGREES = 360 / 365.2425;

/**
 * 紫氣, which is the one body here placed by a rule instead of by the sky, so what
 * it is held to is what the two calendar offices printed.
 */
describe('紫氣, by the count of two calendars', () => {
  /** 1886-11-06 寅時 at Peking, the board 《星度指南》 第七篇 works. */
  const ANCHOR = 2410216.3438;
  const COUNTS = ['yinianyisu', 'datong'] as const;
  const signed = (angle: number): number => ((((angle + 180) % 360) + 360) % 360) - 180;
  const laid = (julianDay: number, options: Partial<QizhengOptions> = {}) =>
    board(julianDay, '寅', options);
  const lines = readFileSync(new URL('./siyu-almanacs.txt', import.meta.url), 'utf8').split('\n');
  const lodge = (hanzi: string): number => LODGES.findIndex((one) => one.hanzi === hanzi);

  /** Midnight at Peking of every lunar day of a year, by month and day. */
  const kept = new Map<number, Map<string, number>>();
  const daysOf = (year: number): Map<string, number> => {
    const known = kept.get(year);
    if (known !== undefined) return known;
    const days = new Map<string, number>();
    kept.set(year, days);
    const opens = Math.round(1721058 + 365.2425 * year) + 0.5 - 8 / 24;
    for (let midnight = opens; midnight < opens + 420; midnight++) {
      // Asked once a month: the days between follow the first by counting.
      const date = lunarDate(midnight + 0.5, context);
      const next = lunarDate(midnight + 29.5, context);
      const long = next.day === 30 ? 30 : 29;
      if (date.day !== 1) continue;
      for (let day = 1; date.year === year && day <= long; day++) {
        days.set(`${date.leap ? 'L' : ''}${date.month} ${day}`, midnight + day - 1);
      }
      midnight += long - 1;
    }
    return days;
  };

  it('places it to a degree under either count, the default being the Qing one', () => {
    const now = at('2026-08-15', '12:00');
    const place = (options: Partial<QizhengOptions>) =>
      laid(now, options).remainders.find((one) => one.body.id === 'ziqi');
    expect(place({})?.longitude).toBeCloseTo(ziqiLongitude(now, 'yinianyisu'), 9);
    expect(place({ ziqi: 'datong' })?.longitude).toBeCloseTo(ziqiLongitude(now, 'datong'), 9);
    expect(place({})?.resolution).toBe('degree');
    const apart = signed(ziqiLongitude(now, 'datong') - ziqiLongitude(now));
    expect(apart).toBeGreaterThan(12);
    expect(apart).toBeLessThan(13);
  });

  it('runs forward and never stations, which is what 無伏見遲留 says', () => {
    for (const count of COUNTS) {
      expect(laid(ANCHOR, { ziqi: count }).remainders[3]?.motion).toBe('shun');
      // The Ming count can wait at the end of a lodge that is narrower now than in its
      // table, some days and never a month, and it never goes back.
      const least = (stride: number): number => {
        let found = Infinity;
        for (let day = 0; day < 10300; day += stride) {
          const ahead = ziqiLongitude(ANCHOR + day + stride, count);
          found = Math.min(found, signed(ahead - ziqiLongitude(ANCHOR + day, count)));
        }
        return found;
      };
      expect(least(7), count).toBeGreaterThanOrEqual(0);
      expect(least(30), count).toBeGreaterThan(0.5);
    }
  });

  it('closes the Qing circuit on the equinox and the Ming one on the stars', () => {
    const circuit = 10227.2;
    const over = (count: (typeof COUNTS)[number]): number =>
      signed(ziqiLongitude(ANCHOR + 5 * circuit, count) - ziqiLongitude(ANCHOR, count));
    expect(Math.abs(over('yinianyisu'))).toBeLessThan(0.01);
    // 140 years of 授時's own 歲差, a hundredth and a half of a 度 a year.
    expect(over('datong')).toBeGreaterThan(1.8);
    expect(over('datong')).toBeLessThan(2.6);
  });

  it('gives back the almanac of 1531 to the day under `datong`, and not under the default', () => {
    const days = daysOf(1531);
    // The print's leap month is the sixth and the engine's the fifth: the same thirteen moons.
    const own = (month: string): string => (month === '6' ? 'L5' : month === 'L6' ? '6' : month);
    const rows = lines.filter((line) => line.startsWith('1531 ziqi')).map((line) => line.split(' '));
    expect(rows).toHaveLength(14);
    for (const [, , month, day, name, du] of rows) {
      const midnight = days.get(`${own(month)} ${day}`) as number;
      const boundaries = shoushiBoundaries(midnight);
      const target = boundaries[lodge(name)] + Number(du) * TO_DEGREES;
      const past = (instant: number, count: (typeof COUNTS)[number]): number =>
        signed(ziqiLongitude(instant, count) - target);
      // The 度 is entered between one midnight and the next: a day is 0.035°.
      expect(past(midnight, 'datong'), `${month} ${day}`).toBeLessThan(0.002);
      expect(past(midnight + 1, 'datong'), `${month} ${day}`).toBeGreaterThan(-0.002);
      expect(past(midnight, 'yinianyisu'), `${month} ${day}`).toBeLessThan(-3);
    }
  });

  it('gives back the almanacs of 1833, 1887 and 1911 to a ninth of a degree by default', () => {
    let read = 0;
    for (const year of [1833, 1887, 1911]) {
      const days = daysOf(year);
      for (const line of lines.filter((one) => one.startsWith(`${year} `))) {
        const [head, places] = line.split('|').map((part) => part.trim());
        places.split(' ').forEach((place, tenth) => {
          if (place.includes('?')) return;
          const midnight = days.get(`${head.split(' ')[1]} ${1 + tenth * 10}`) as number;
          const [degrees, minutes] = place.slice(1).split('.').map(Number);
          const printed = lodgeBoundaries(midnight, context)[lodge(place[0])] + degrees + minutes / 60;
          expect(Math.abs(signed(printed - ziqiLongitude(midnight))), `${line} ${tenth}`).toBeLessThan(0.115);
          read += 1;
        });
      }
    }
    expect(read).toBe(62);
  });

  it('finds 羅睺 at the descending node in all four almanacs', () => {
    const apart: number[] = [];
    for (const year of [1833, 1887, 1911]) {
      const days = daysOf(year);
      for (const line of lines.filter((one) => one.startsWith(`${year} `))) {
        const [head, , node] = line.split('|').map((part) => part.trim());
        const midnight = days.get(`${head.split(' ')[1]} 1`) as number;
        const [degrees, minutes] = node.slice(1).split('.').map(Number);
        const printed = lodgeBoundaries(midnight, context)[lodge(node[0])] + degrees + minutes / 60;
        apart.push(Math.abs(signed(printed - (laid(midnight).remainders[0]?.longitude as number))));
      }
    }
    // The Qing print takes the true node, which swings a degree and three quarters off the mean.
    expect(apart).toHaveLength(21);
    expect(Math.max(...apart)).toBeLessThan(1.8);

    const days = daysOf(1531);
    const own = (month: string): string => (month === '6' ? 'L5' : month === 'L6' ? '6' : month);
    const ming = lines.filter((line) => line.startsWith('1531 luohou')).map((line) => line.split(' '));
    expect(ming).toHaveLength(22);
    for (const [, , month, day, name, du] of ming) {
      const midnight = days.get(`${own(month)} ${day}`) as number;
      const printed = shoushiBoundaries(midnight)[lodge(name)] + (Number(du) + 0.5) * TO_DEGREES;
      const node = laid(midnight + 0.5).remainders[0]?.longitude as number;
      expect(Math.abs(signed(printed - node)), `${month} ${day}`).toBeLessThan(1.2);
    }
  });

  /** 《星度指南》 puts 羅 and 孛 in 亥, 計 and 炁 in 巳, for a birth of 1886. */
  it('reproduces the palaces of 《星度指南》\u2019s 1886 board, some four degrees past its 炁', () => {
    const found = new Map(
      laid(ANCHOR).remainders.map((one) => [one.body.id, one.palace.hanzi]),
    );
    expect(found.get('luohou')).toBe('亥');
    expect(found.get('yuebei')).toBe('亥');
    expect(found.get('jidu')).toBe('巳');
    expect(found.get('ziqi')).toBe('巳');
    // The prose of the same case meets 炁 at 井 十七之十六, twenty degrees into 未 and
    // so into 巳, and 計 at 星八, where the plate has it.
    const jing = lodgeBoundaries(ANCHOR, context)[lodge('井')] as number;
    const past = signed(ziqiLongitude(ANCHOR) - (jing + 16.5 + 60));
    expect(past).toBeGreaterThan(3.5);
    expect(past).toBeLessThan(5.5);
    const jidu = laid(ANCHOR).remainders.find((one) => one.body.id === 'jidu');
    expect(jidu?.lodge.hanzi).toBe('星');
    expect(Math.ceil(jidu?.lodgeDegree as number)).toBe(8);
  });

  /**
   * Why the 大數 and not the round-number table, in the one form that can be
   * checked: run both layers on the two remainders that have a referent.
   *
   * 《張果星宗》 gives 紫氣 a 大數 of 10228 in its 算法 and twenty-nine years in
   * its 總論 two columns away, and the same round layer gives 月孛 nine years
   * for 8.85 and the nodes eighteen for 18.6. Propagated from 1886 to 2026 it
   * misses by most of a quadrant on both. Both calendars take twenty-eight.
   * See `docs/sources.md` § 四餘.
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

describe('a board laid in the 大統 frame', () => {
  it('stands 紫氣 where the almanac of 1531 prints it, on the frame it was printed in', () => {
    // 斗十一度 on the eighteenth of the first month, which is day 2280290; midnight at 120°E, and an hour.
    const laid = board(2280291 - 0.5 - 8 / 24 - 1 / 24, '子', { xiudu: 'datong', ziqi: 'datong' });
    const ziqi = laid.remainders.find((one) => one.body.id === 'ziqi');
    expect(ziqi?.lodge.hanzi).toBe('斗');
    expect(ziqi?.lodgeDegree).toBeGreaterThan(11 * TO_DEGREES);
    expect(ziqi?.lodgeDegree).toBeLessThan(12 * TO_DEGREES);
  });

  it('moves the lodges and no body the sky places', () => {
    const julianDay = at('2026-08-15', '12:00');
    const stars = board(julianDay, '午');
    const datong = board(julianDay, '午', { xiudu: 'datong' });
    expect(datong.governors.map((g) => g.longitude)).toEqual(stars.governors.map((g) => g.longitude));
    expect(datong.options.xiudu).toBe('datong');
    // The caption says what the lodges were laid by, on each of the three.
    const caption = (laid: typeof stars) =>
      qizhengLabels(((key: string) => key) as Parameters<typeof qizhengLabels>[0], laid).frame;
    expect(caption(stars)).toBe('cli.value.qizhengFrame');
    expect(caption(datong)).toBe('cli.value.qizhengFrame.datong');
    expect(caption(board(julianDay, '午', { xiudu: 'shoushi' }))).toBe('cli.value.qizhengFrame.shoushi');
    expect(caption(board(julianDay, '午', { xiudu: 'shixian' }))).toBe('cli.value.qizhengFrame.shixian');
  });
});

describe('the options it does not implement', () => {
  const julianDay = at('2026-08-15', '12:00');
  const refused: [keyof QizhengOptions, string][] = [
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

  it('stands 紫氣 on the count of the 大統曆, two centuries before its own print', () => {
    const drawn = wheels.flatMap((wheel) =>
      wheel.placed
        .filter((placed) => placed.name === '炁' && blind(placed))
        .map((placed) => {
          const julianDay = instant(wheel);
          return { id: wheel.id, julianDay, at: longitudeOf(julianDay, placed.lodge, placed.du) };
        }),
    );
    const off = (count: 'datong' | 'yinianyisu') =>
      drawn.map((one) => ({ id: one.id, by: signed(one.at - ziqiLongitude(one.julianDay, count)) }));
    // A wheel writes the 度 passed, so half a 度 behind is where an exact one stands.
    const ming = off('datong');
    const middle = median(ming.map((one) => one.by));
    expect(middle).toBeGreaterThan(-0.9);
    expect(middle).toBeLessThan(-0.4);
    expect(ming.filter((one) => Math.abs(one.by - middle) > 1.5).map((one) => one.id)).toEqual(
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
  });

  /** The companion fixture: the ages printed in the ring, and the age at the writing. */
  const rings = new Map(
    readFileSync(new URL('./xingan-40-limits.txt', import.meta.url), 'utf8')
      .split('\n')
      .filter((line) => /^\d/.test(line))
      .map((line) => {
        const [id, ages, span] = line.split('|').map((part) => part.trim());
        const read = ages.split(' ').map((age) => (/^\d+$/.test(age) ? Number(age) : null));
        const [from, to] = span.split(' ').map((age) => (age === '-' ? null : Number(age)));
        return [id, { read, from, to }] as const;
      }),
  );
  /** Years from the opening of 相貌 to the opening of each house after it. */
  const SINCE = [0, ...LIMIT_YEARS.map((_, n) =>
    LIMIT_YEARS.slice(0, n + 1).reduce((sum, one) => sum + one.years, 0),
  )];
  /** The age 相貌 opens at, as most of the ring's undoubted ages have it. */
  const opening = (id: string): number | null => {
    const back = (rings.get(id)?.read ?? []).flatMap((age, n) => (age === null ? [] : [age - SINCE[n]]));
    const votes = (value: number): number => back.filter((one) => one === value).length;
    return back.length === 0 ? null : back.reduce((a, b) => (votes(b) > votes(a) ? b : a));
  };

  it('prints the years of the 大限 the engine lays, but for five slips', () => {
    const slips = wheels.flatMap(({ id }) =>
      (rings.get(id)?.read ?? []).flatMap((age, n) =>
        age === null || age === (opening(id) as number) + SINCE[n] ? [] : [`${id} ${n} ${age}`],
      ),
    );
    expect(slips).toEqual(['61b 4 63', '62c 3 50', '62c 5 69', '65c 0 18', '70c 5 56']);
    // 57a's one legible age is in doubt.
    expect(wheels.filter(({ id }) => opening(id) === null).map(({ id }) => id)).toEqual(['57a']);
  });

  it('opens 相貌 as `qixian: du` counts it from the 命度 the wheel prints', () => {
    const starts = shoushiBoundaries(2210000);
    const entries = ciEntries(starts);
    const turn = (angle: number): number => ((angle % 360) + 360) % 360;
    /** The ages open to a 命度 written as a whole 度: the degree's two ends. */
    const counted = (ming: string): number[] =>
      [0, 0.999].map((part) => {
        const du = parseInt(ming.slice(1), 10) + part;
        const at = starts[LODGE.indexOf(ming[0])] + du * DU;
        for (let palace = 0; palace < 12; palace++) {
          const width = turn(entries[(palace + 11) % 12] - entries[palace]);
          const into = turn(at - entries[palace]);
          if (into < width) return 10 + Math.max(1, Math.ceil((into / width) * 10));
        }
        throw new Error(ming);
      });
    const judged = wheels.filter(({ id }) => opening(id) !== null);
    const apart = judged.filter(({ id, ming }) => !counted(ming).includes(opening(id) as number));
    expect(judged).toHaveLength(39);
    expect(apart.map(({ id }) => id)).toEqual(['69c']);
    // 「命宮十五」, sixteen for everybody, is not what they were laid by.
    expect(judged.filter(({ id }) => opening(id) === 16)).toHaveLength(2);
  });

  it('opens 相貌 within a year of the engine on every wheel, and at its age on twenty-nine', () => {
    const off = wheels.flatMap((wheel) => {
      const printed = opening(wheel.id);
      const start = lay(wheel, instant(wheel), { qixian: 'du' }).limitStart as number;
      return printed === null ? [] : [{ id: wheel.id, by: printed - start }];
    });
    expect(off.filter((one) => one.by === 0)).toHaveLength(29);
    expect(off.filter((one) => Math.abs(one.by) > 1)).toEqual([]);
  });

  it('was written in 1376, by the age every person has in the text', () => {
    for (const { id, year } of wheels) {
      const { from, to } = rings.get(id) as { from: number | null; to: number | null };
      if (from !== null) expect(1376 - year + 1, id).toBeGreaterThanOrEqual(from);
      if (to !== null) expect(1376 - year + 1, id).toBeLessThanOrEqual(to);
    }
    // 57b and 60b name it, 丙辰, and are of 丙子 and 丙戌.
    expect((1376 + 56) % 60).toBe(sexagenary('丙辰'));
  });

  it('finds the transits 61b foretells in 1377, and in no other year from 1320 to 1440', () => {
    // 「七月念一日後，木到亢金；念八九，火入井」.
    const lodge = (julianDay: number, body: string): string =>
      (board(julianDay, '午', FRAME).governors.find((one) => one.body.hanzi === body) as {
        lodge: { hanzi: string };
      }).lodge.hanzi;
    const enters = (body: string, into: string, from: number): number[] => {
      const days = Array.from({ length: 95 }, (_, n) => from + n);
      // A lodge entered is still held five days later, so the days are walked only then.
      if (!days.some((day, n) => n % 5 === 4 && lodge(day, body) === into)) return [];
      return days.filter((day) => lodge(day, body) === into && lodge(day - 1, body) !== into);
    };
    const met: { year: number; jupiter: number; mars: number }[] = [];
    for (let year = 1320; year <= 1440; year++) {
      const from = Math.round(1721058 + 365.25 * year) + 196;
      for (const jupiter of enters('木星', '亢', from)) {
        for (const mars of enters('火星', '井', from)) {
          if (Math.abs(mars - jupiter) < 30) met.push({ year, jupiter, mars });
        }
      }
    }
    expect(met.map((one) => one.year)).toEqual([1377]);
    const lunar = [met[0].jupiter, met[0].mars].map((day) => lunarDate(day, context));
    expect(lunar.map(({ month, day }) => [month, day])).toEqual([[7, 20], [7, 26]]);
  }, 30_000);

  it('parts from the sky by more than five 度 at these readings and no others', () => {
    const apart = wheels
      .flatMap((wheel) => gaps(wheel, instant(wheel)))
      .filter((one) => !one.doubtful && Math.abs(one.gap) > 5)
      .map((one) => `${one.id} ${one.text}`);
    expect(apart).toEqual(APART);
  });
});
