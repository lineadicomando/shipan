import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LODGES } from '../src/almanac.js';
import {
  SHOUSHI_CI_ENTRY,
  SHOUSHI_CIRCLE,
  SHOUSHI_DERIVED,
  SHOUSHI_EQUATOR,
  SHOUSHI_QUADRANTS,
  SHOUSHI_XIUDU,
  datongBoundaries,
  shoushiBoundaries,
  shoushiWidths,
} from '../src/shoushi.js';

/**
 * The 授時 table checking itself.
 *
 * 《授時曆故》卷二 prints a sum under each quadrant, and the four sums are the
 * 曆's own 周天分. A transcription that closes on all five was read right, and
 * that is the whole of what stands behind these numbers: one text, checking
 * itself — which is what found 虛's 「九　七十五秒」 in the first place.
 */
describe('授時曆 黃道宿次', () => {
  const total = (lodges: readonly string[]) =>
    lodges.reduce((sum, id) => sum + SHOUSHI_XIUDU[id as keyof typeof SHOUSHI_XIUDU], 0);

  it('gives a width to every lodge', () => {
    expect(Object.keys(SHOUSHI_XIUDU).sort()).toEqual(LODGES.map((lodge) => lodge.id).sort());
  });

  it.each(SHOUSHI_QUADRANTS)('closes a quadrant on the sum the text prints: $sum', (quadrant) => {
    expect(quadrant.lodges).toHaveLength(7);
    expect(total(quadrant.lodges)).toBeCloseTo(quadrant.sum, 4);
  });

  it('closes the four sums on the 周天分', () => {
    expect(SHOUSHI_QUADRANTS.reduce((sum, quadrant) => sum + quadrant.sum, 0)).toBeCloseTo(
      SHOUSHI_CIRCLE,
      4,
    );
    expect(total(Object.keys(SHOUSHI_XIUDU))).toBeCloseTo(SHOUSHI_CIRCLE, 4);
  });

  it('marks the one width the print does not carry', () => {
    // 參 is what the western sum leaves once the six printed are taken off,
    // so that quadrant closes by construction and proves nothing about it.
    expect(SHOUSHI_DERIVED).toEqual(['shen']);
    const printed = SHOUSHI_QUADRANTS[2]!.lodges.filter((id) => id !== 'shen');
    expect(total(printed)).toBeCloseTo(73.67, 4);
    expect(SHOUSHI_XIUDU.shen).toBeCloseTo(83.95 - 73.67, 4);
  });

  it('opens 斗 where the worked step puts it', () => {
    // 「共得二十三度八三三六，以前宿黃道積度箕宿三六八一減之，餘為斗二十三度
    // 四六五五」 — the table prints it rounded to the 分.
    expect(23.8336 - 0.3681).toBeCloseTo(23.4655, 4);
    expect(SHOUSHI_XIUDU.dou).toBeCloseTo(23.4655, 2);
  });
});

/**
 * The frame laid by the work's own method.
 *
 * 《授時曆故》 does not ask to be believed about its ecliptic table: it prints
 * the equatorial widths, the method that turns them into ecliptic ones, and
 * the result. So the method is implemented and held to the result — which is
 * the strongest check a single text can give of itself, and the only one this
 * value has.
 */
describe('授時曆 黃道宿次, recomputed from the equator', () => {
  /** The winter solstice before 至元辛巳. */
  const EPOCH = 2188925.2465;

  it('closes the equatorial widths on the same circle', () => {
    const quadrant = (ids: readonly string[]) =>
      ids.reduce((sum, id) => sum + SHOUSHI_EQUATOR[id as keyof typeof SHOUSHI_EQUATOR], 0);
    // 「右東方七宿七十九度二十分」, 「右北方七宿九十三度八十分七十五秒」,
    // 「右西方七宿八十三度八十五分」; the south is what is left.
    expect(quadrant(SHOUSHI_QUADRANTS[0]!.lodges)).toBeCloseTo(79.2, 4);
    expect(quadrant(SHOUSHI_QUADRANTS[1]!.lodges)).toBeCloseTo(93.8075, 4);
    expect(quadrant(SHOUSHI_QUADRANTS[2]!.lodges)).toBeCloseTo(83.85, 4);
    expect(quadrant(Object.keys(SHOUSHI_EQUATOR))).toBeCloseTo(SHOUSHI_CIRCLE, 4);
  });

  it('gives the printed table back at the epoch, every lodge within a 分', () => {
    const computed = shoushiWidths(EPOCH);
    for (const lodge of LODGES) {
      expect(
        Math.abs(computed[lodge.id] - SHOUSHI_XIUDU[lodge.id]),
        `${lodge.hanzi}: ${computed[lodge.id].toFixed(4)} against ${SHOUSHI_XIUDU[lodge.id]}`,
      ).toBeLessThan(0.01);
    }
  });

  it('gives 參 by the method what the western sum left for it', () => {
    // The one width this copy does not print: 10.28 by subtraction, and the
    // method reaches it from the equatorial 參十一度一十分 on its own.
    expect(shoushiWidths(EPOCH).shen).toBeCloseTo(10.28, 2);
  });

  it('opens 斗 三十六分八十一秒 past the solstice', () => {
    // 「即為冬至後黃道積度三六八一」. In degrees: 270° and that much of a year.
    const dou = LODGES.findIndex((lodge) => lodge.id === 'dou');
    expect(shoushiBoundaries(EPOCH)[dou]).toBeCloseTo(270 + (0.3681 * 360) / 365.2425, 3);
  });

  it('lets the solstice fall back a 度 in sixty-six years and some', () => {
    // 「積六十六年有奇而日退一度」: the lodges move forward against the
    // solstice by that much, here read at 斗.
    const dou = LODGES.findIndex((lodge) => lodge.id === 'dou');
    const later = shoushiBoundaries(EPOCH + 66.67 * 365.2425)[dou] as number;
    const moved = ((later - (shoushiBoundaries(EPOCH)[dou] as number)) * 365.2425) / 360;
    // A 度 of equator is a little less of ecliptic this close to a solstice.
    expect(moved).toBeGreaterThan(0.9);
    expect(moved).toBeLessThan(1.0);
  });

  it('keeps twenty-eight lodges in order round the whole circle, at any date', () => {
    for (const julianDay of [EPOCH - 400 * 365.2425, EPOCH, 2460310.5]) {
      const starts = shoushiBoundaries(julianDay);
      const steps = starts.map((start, index) => {
        const next = starts[(index + 1) % 28] as number;
        return (((next - start) % 360) + 360) % 360;
      });
      expect(steps.every((step) => step > 0 && step < 35)).toBe(true);
      expect(steps.reduce((sum, step) => sum + step, 0)).toBeCloseTo(360, 6);
    }
  });
});


/**
 * The Sun of a state almanac, laid by the 曆's own numbers.
 *
 * The 欽天監 cast 1531 by the 大統曆, which is the 授時's procedure. Laid from that
 * procedure the print comes back, on one condition: that the ecliptic widths stay as
 * they were at the epoch and only the solstice moves among them. `xiudu: shoushi` does
 * what the text says instead, 「各得當時宿度」, and works the widths again for the date;
 * `xiudu: datong` is the office's.
 */
describe('the Sun of 1531, day by day', () => {
  /** 冬至 of the year before, from 氣應 五十五日〇三七五 and 歲周: 己酉, 0.685 of a day in. */
  const SOLSTICE = 2280236.685;
  /** 丙戌, the first of the first month, as a day number that turns at midnight. */
  const FIRST = 2280273;
  const YEAR = 365.2425;
  const ORDER = [...LODGES.slice(6), ...LODGES.slice(0, 6)];
  const text = readFileSync(new URL('./sun-1531.txt', import.meta.url), 'utf8');

  /** 盈縮: the Sun's 黃道 way from the solstice, by the 三差 of 《授時曆故》 卷二, leaves 一 and 二. */
  const travelled = (day: number): number => {
    const past = (((day - SOLSTICE) % YEAR) + YEAR) % YEAR;
    const half = YEAR / 2;
    const ying = (x: number) => ((5133200 - (24600 + 31 * x) * x) * x) / 1e8;
    const suo = (x: number) => ((4870600 - (22100 + 27 * x) * x) * x) / 1e8;
    if (past < half) return past + (past <= 88.909225 ? ying(past) : suo(half - past));
    const into = past - half;
    return past - (into <= 93.712025 ? suo(into) : ying(half - into));
  };

  const opens = new Map<string, number>();
  let sum = 0;
  for (const lodge of ORDER) {
    opens.set(lodge.hanzi, sum);
    sum += SHOUSHI_XIUDU[lodge.id];
  }
  const signed = (du: number): number =>
    ((((du + SHOUSHI_CIRCLE / 2) % SHOUSHI_CIRCLE) + SHOUSHI_CIRCLE) % SHOUSHI_CIRCLE) -
    SHOUSHI_CIRCLE / 2;

  /** An instant inside the year the almanac covers, in universal time. */
  const instant = FIRST - 0.5 - 8 / 24;
  const starts = datongBoundaries(instant);
  /**
   * Where `xiudu: datong` puts the solstice in 箕. The equator gives 10 度 less 250 years
   * at 一分五十秒, 6.25, and the 曆's own table makes that 5.757 on the ecliptic.
   */
  const DERIVED = ((270 - (starts[6] as number)) * YEAR) / 360;

  const days: { lodge: string; du: number; day: number }[] = [];
  const entries: { branch: number; day: number; hour: string }[] = [];
  let first = FIRST;
  for (const line of text.split('\n').filter((one) => one !== '' && !one.startsWith('#'))) {
    const [places = '', entry] = line.split(' | ');
    const cells = places.split(' ').slice(1);
    cells.forEach((cell, index) => {
      const before = days.at(-1);
      const read = /^(\D?)(\d+)$/.exec(cell);
      days.push({
        lodge: read?.[1] || (before?.lodge as string),
        du: read ? Number(read[2]) : (before?.du as number),
        day: first + index,
      });
    });
    if (entry !== undefined) {
      const [day, branch, hour] = entry.split(' ') as [string, string, string];
      entries.push({
        branch: '子丑寅卯辰巳午未申酉戌亥'.indexOf(branch),
        day: first + Number(day) - 1,
        hour,
      });
    }
    first += cells.length;
  }

  const kept = (past: (one: (typeof days)[number]) => number): number =>
    days.filter((one) => past(one) >= one.du && past(one) < one.du + 1).length;
  const onPrintedWidths = (solstice: number): number =>
    kept((one) => signed(travelled(one.day) + solstice - (opens.get(one.lodge) as number)));

  it('gives the print back on the printed widths, held as they were at the epoch', () => {
    expect(days).toHaveLength(354);
    expect(DERIVED).toBeCloseTo(5.757, 3);
    expect(onPrintedWidths(DERIVED)).toBe(353);
  });

  it('holds the printed widths at any date, and lets the solstice alone move', () => {
    for (const julianDay of [2211980, instant, 2461400]) {
      const now = datongBoundaries(julianDay);
      LODGES.forEach((lodge, index) => {
        const next = now[(index + 1) % 28] as number;
        const wide = ((((next - (now[index] as number)) % 360) + 360) % 360) * (YEAR / 360);
        // 尾 closes the circle, which is a 歲差 longer than the Sun's year.
        expect(Math.abs(wide - SHOUSHI_XIUDU[lodge.id]), lodge.hanzi).toBeLessThan(0.0151);
      });
    }
    // A year's step is a 分 and a half, and none is a jump, 1947 among them.
    for (let year = 1900; year < 2000; year += 1) {
      const at = 2188926 + (year - 1281) * YEAR;
      const step = (datongBoundaries(at + YEAR)[6] as number) - (datongBoundaries(at)[6] as number);
      expect(step, String(year)).toBeGreaterThan(0.012);
      expect(step, String(year)).toBeLessThan(0.016);
    }
  });

  it('does not give it back on the widths worked again for the date', () => {
    const boundaries = shoushiBoundaries(FIRST);
    const laid = kept((one) => {
      const start = boundaries[LODGES.findIndex((lodge) => lodge.hanzi === one.lodge)] as number;
      const past = 270 + (travelled(one.day) * 360) / YEAR - start;
      return (((((past + 180) % 360) + 360) % 360) - 180) * (YEAR / 360);
    });
    expect(laid).toBeGreaterThan(230);
    expect(laid).toBeLessThan(260);
  });

  it('enters the 宮 where the 宿度過宮 table opens them, within twenty-one minutes', () => {
    expect(entries).toHaveLength(11);
    for (const { branch, day, hour } of entries) {
      const cell = SHOUSHI_CI_ENTRY[branch] as (typeof SHOUSHI_CI_ENTRY)[number];
      const name = LODGES.find((lodge) => lodge.id === cell.lodge)?.hanzi as string;
      const past = (instant: number): number =>
        signed(travelled(instant) + DERIVED - (opens.get(name) as number) - cell.du);
      // The Sun is within a day of the edge, so its own rate finds the instant.
      const rate = past(day + 1) - past(day);
      const instant = -past(day) / rate;
      const [sign, half, quarter] = [...hour] as [string, string, string];
      const at = '子丑寅卯辰巳午未申酉戌亥'.indexOf(sign) * 2 + (half === '正' ? 0 : -1);
      // 子初 closes the day it is printed on.
      const hours = at < 0 ? at + 24 : at;
      const middle =
        quarter === '?' ? hours / 24 + 1 / 48 : hours / 24 + ('初一二三四'.indexOf(quarter) + 0.5) / 100;
      // Twenty-one minutes, and the hour itself where the 刻 is blotted.
      const allowed = quarter === '?' ? 1 / 48 : 0.0146;
      expect(Math.abs(instant - middle), `${name} ${hour}: ${instant.toFixed(4)}`).toBeLessThan(allowed);
    }
  });
});
