import { beforeAll, describe, expect, it } from 'vitest';
import { computeQimenChart, type QimenChart } from '../src/dunjia/index.js';
import { determineJu } from '../src/dunjia/ju.js';
import { CENTRE_HOST, PALACES, RING_CLOCKWISE, lodge } from '../src/dunjia/palaces.js';
import { GATES, STARS, earthPlate, spiritPlate, spiritRing } from '../src/dunjia/plates.js';
import { ChartError } from '../src/errors.js';
import { initEphemeris, type EphemerisContext } from '../src/ephemeris.js';
import { resolveMoment } from '../src/pillars.js';
import { DEFAULT_OPTIONS, type ChartOptions, type Place } from '../src/types.js';

let context: EphemerisContext;

beforeAll(() => {
  context = initEphemeris();
});

const BEIJING: Place = { latitude: 39.9075, longitude: 116.3972, timezone: 'Asia/Shanghai' };

/** The settings the reference charts below were checked under. */
const CLOCK: ChartOptions = {
  ...DEFAULT_OPTIONS,
  trueSolarTime: false,
  dayBoundary: 'midnight',
};

/**
 * The order a chart is conventionally written out in — three rows of three,
 * south at the top. Not the Luoshu order, which is how the engine keys the
 * palaces; this is only for comparing whole rows at a glance.
 */
const WRITTEN_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6];

/**
 * The method the charts below were checked against, which is not the default.
 *
 * They were verified against `qimen-dunjia` (npm), and that reference reads
 * the yuan from the term's first instant — which is 茅山 and was this engine's
 * default under the name 拆補 until `yuan` was retired. The charts are the
 * same charts and were never wrong; what was wrong was the name on them. Cast
 * them under the declared default now and they would be checked against a
 * reference that does not compute it. → `docs/history/40-the-default-was-maoshan.md`
 */
const MAOSHAN: ChartOptions = { ...CLOCK, method: 'maoshan' };

function cast(date: string, time: string): QimenChart {
  return computeQimenChart(
    resolveMoment({ date, time, timezone: 'Asia/Shanghai' }, BEIJING, MAOSHAN, context),
    MAOSHAN,
  );
}

function row(chart: QimenChart, read: (p: QimenChart['palaces'][number]) => string): string {
  const byNumber = new Map(chart.palaces.map((p) => [p.palace.number, p]));
  return WRITTEN_ORDER.map((n) => read(byNumber.get(n)!)).join('');
}

describe('the nine palaces', () => {
  it('numbers them by the Luoshu', () => {
    expect(PALACES.map((p) => p.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(PALACES.map((p) => p.hanzi).join('')).toBe('坎坤震巽中乾兌艮離');
  });

  it('gives the centre no direction', () => {
    expect(PALACES.find((p) => p.number === 5)?.direction).toBeNull();
    expect(PALACES.filter((p) => p.direction === null)).toHaveLength(1);
  });

  it('draws the eight, and does not draw the centre', () => {
    // The Unicode order is the 先天 one — ☰ 乾, ☱ 兌, ☲ 離, ☳ 震, ☴ 巽, ☵ 坎,
    // ☶ 艮, ☷ 坤 at U+2630 — and this is the assertion the symbols are written
    // out by hand for. Deriving them from this line would make it unfalsifiable.
    const drawn = ['qian', 'dui', 'li', 'zhen', 'xun', 'kan', 'gen', 'kun'];
    for (const p of PALACES) {
      const index = drawn.indexOf(p.id);
      if (index === -1) continue;
      expect(p.symbol, `${p.hanzi} is drawn`).toBe(String.fromCodePoint(0x2630 + index));
    }
    expect(PALACES.filter((p) => p.symbol).map((p) => p.symbol).join('')).toBe('☵☷☳☴☰☱☶☲');
  });

  it('leaves the centre undrawn, because it is not a trigram', () => {
    expect(PALACES.find((p) => p.number === 5)?.symbol).toBeUndefined();
    expect(PALACES.filter((p) => p.symbol === undefined)).toHaveLength(1);
  });

  it('lodges the centre, and leaves the rest alone', () => {
    expect(lodge(5)).toBe(CENTRE_HOST);
    for (const p of PALACES) if (p.number !== 5) expect(lodge(p.number)).toBe(p.number);
  });

  it('rings the eight without passing through the centre', () => {
    expect(RING_CLOCKWISE).toHaveLength(8);
    expect(RING_CLOCKWISE).not.toContain(5);
    expect(new Set(RING_CLOCKWISE).size).toBe(8);
  });
});

describe('the earth plate', () => {
  it('lays nine stems, one to a palace, and never 甲', () => {
    const plate = earthPlate(true, 1);
    const stems = Object.values(plate).map((s) => s.hanzi);

    expect(stems).toHaveLength(9);
    expect(new Set(stems).size).toBe(9);
    // 甲 is the hidden one the whole art is named for: it is on no plate.
    expect(stems).not.toContain('甲');
  });

  it('counts up from the ju in a yang chart', () => {
    // Yang dun, ju nine: 戊 opens at palace nine and the rest follow upward,
    // wrapping through one.
    const plate = earthPlate(true, 9);

    expect(plate[9]?.hanzi).toBe('戊');
    expect(plate[1]?.hanzi).toBe('己');
    expect(plate[2]?.hanzi).toBe('庚');
    expect(plate[8]?.hanzi).toBe('乙');
  });

  it('counts down from the ju in a yin chart', () => {
    const plate = earthPlate(false, 1);

    expect(plate[1]?.hanzi).toBe('戊');
    expect(plate[9]?.hanzi).toBe('己');
    expect(plate[8]?.hanzi).toBe('庚');
    expect(plate[2]?.hanzi).toBe('乙');
  });

  it('reproduces all eighteen published arrangements', () => {
    // Derived, not tabulated: these two lines are the whole rule, and the
    // eighteen tables printed in the manuals fall out of them. Spot-checked
    // here against four of the eighteen, in the written order.
    const written = (yang: boolean, ju: number) =>
      WRITTEN_ORDER.map((n) => earthPlate(yang, ju)[n]?.hanzi).join('');

    expect(written(true, 9)).toBe('壬戊庚辛癸丙乙己丁');
    expect(written(true, 5)).toBe('乙壬丁丙戊庚辛癸己');
    expect(written(true, 6)).toBe('丙辛癸丁乙己庚壬戊');
    expect(written(false, 1)).toBe('丁己乙丙癸辛庚戊壬');
  });
});

describe('a verified chart', () => {
  // 2024-06-15 14:00 in Beijing, cast under 茅山. Checked against an
  // independent implementation, as were the three that follow.
  let chart: QimenChart;

  beforeAll(() => {
    chart = cast('2024-06-15', '14:00');
  });

  it('determines the dun and the ju', () => {
    expect(chart.moment.solarTerm.term.id).toBe('mangzhong');
    expect(chart.ju).toMatchObject({ yang: true, number: 9, yuan: 'xia' });
  });

  it('finds the instrument concealing 甲', () => {
    // The hour is 癸未, in the decade of 甲戌, which 己 stands in for.
    expect(chart.moment.pillars.hour.hanzi).toBe('癸未');
    expect(chart.instrument.hanzi).toBe('己');
  });

  it('finds the chief and the chief gate', () => {
    // The hour's stem 癸 is the one the ju puts in the centre, so this is a
    // chart the two prints answer differently. Under the declared default the
    // pair lodges out to 坤二, which is where the star plate below carries
    // 天蓬 — 《御定奇門寶鑑》's 「寄於坤二」. `travel` stands it in the fifth,
    // and the case is asserted whole under § no school is implicit.
    expect(chart.chief.star.hanzi).toBe('天蓬');
    expect(chart.chief.palace.hanzi).toBe('坤');
    expect(chart.chiefGate.gate.hanzi).toBe('休門');
    expect(chart.chiefGate.palace.hanzi).toBe('坎');
  });

  it('lays the four plates', () => {
    expect(row(chart, (p) => p.earth.hanzi)).toBe('壬戊庚辛癸丙乙己丁');
    expect(row(chart, (p) => p.heaven.hanzi)).toBe('丙丁己庚癸乙戊壬辛');
    expect(row(chart, (p) => p.star.hanzi)).toBe('天柱天心天蓬天芮天禽天任天英天輔天沖');
    expect(row(chart, (p) => p.gate?.hanzi ?? '')).toBe('杜門景門死門傷門驚門生門休門開門');
    expect(row(chart, (p) => p.spirit?.hanzi ?? '')).toBe('九地九天值符朱雀螣蛇勾陳六合太陰');
  });
});

describe('more verified charts', () => {
  it.each([
    ['2000-04-21', '21:00', 'guyu', true, 5, 'shang', '天心', '巽', '開門', '兌'],
    ['1984-02-02', '12:00', 'dahan', true, 6, 'xia', '天英', '離', '景門', '離'],
    ['2025-01-19', '03:00', 'xiaohan', true, 5, 'xia', '天蓬', '坎', '休門', '坎'],
  ])(
    '%s %s',
    (date, time, term, yang, ju, yuan, chief, chiefPalace, gate, gatePalace) => {
      const chart = cast(date as string, time as string);

      expect(chart.moment.solarTerm.term.id).toBe(term);
      expect(chart.ju).toMatchObject({ yang, number: ju, yuan });
      expect(chart.chief.star.hanzi).toBe(chief);
      expect(chart.chief.palace.hanzi).toBe(chiefPalace);
      expect(chart.chiefGate.gate.hanzi).toBe(gate);
      expect(chart.chiefGate.palace.hanzi).toBe(gatePalace);
    },
  );

  it('leaves the plates unturned when the hour stem is already in place', () => {
    // 1984-02-02 12:00: the hour is 甲午, so the hour stem *is* the
    // instrument, and the heaven plate has nowhere to turn to.
    const chart = cast('1984-02-02', '12:00');

    expect(chart.moment.pillars.hour.hanzi).toBe('甲午');
    expect(chart.hourStem.hanzi).toBe('辛');
    expect(row(chart, (p) => p.earth.hanzi)).toBe(row(chart, (p) => p.heaven.hanzi));
  });
});

describe('the yuan under 茅山', () => {
  it('splits the term into three parts of five days', () => {
    // Lichun 2024 fell on 4 February at 16:27. Five days on, the yuan turns,
    // and the day pillar has no say in it.
    expect(cast('2024-02-05', '12:00').ju.yuan).toBe('shang');
    expect(cast('2024-02-10', '12:00').ju.yuan).toBe('zhong');
    expect(cast('2024-02-15', '12:00').ju.yuan).toBe('xia');
  });

  it('steps the ju by six, modulo nine, from one yuan to the next', () => {
    // A regularity of the table, and a check that the three columns of a row
    // belong together.
    const shang = cast('2024-02-05', '12:00').ju.number;
    const zhong = cast('2024-02-10', '12:00').ju.number;
    const xia = cast('2024-02-15', '12:00').ju.number;

    expect(zhong).toBe(((shang + 6 - 1) % 9) + 1);
    expect(xia).toBe(((zhong + 6 - 1) % 9) + 1);
  });

  it('turns from yang to yin at the summer solstice, not at an equinox', () => {
    expect(cast('2024-06-20', '12:00').ju.yang).toBe(true);
    expect(cast('2024-06-22', '12:00').ju.yang).toBe(false);
    expect(cast('2024-12-20', '12:00').ju.yang).toBe(false);
    expect(cast('2024-12-23', '12:00').ju.yang).toBe(true);
  });
});

describe('拆補, which reads the yuan from the futou', () => {
  const FUTOU = CLOCK;

  function futou(date: string, time: string): QimenChart {
    return computeQimenChart(
      resolveMoment({ date, time, timezone: 'Asia/Shanghai' }, BEIJING, FUTOU, context),
      FUTOU,
    );
  }

  /**
   * Charts from fengshui-hacks.com, which reads the yuan this way. Six of 266
   * sampled moments disagree, all inside a 超神 window; these are not among
   * them. See `docs/sources.md`.
   */
  const REFERENCE: [string, string, string, boolean, number][] = [
    ['1999-01-06', '12:00', 'zhong', true, 8],
    ['1984-01-31', '12:00', 'shang', true, 3],
    ['2019-04-06', '12:00', 'zhong', true, 1],
    ['1948-08-02', '02:17', 'xia', false, 4],
    ['2011-05-26', '22:48', 'shang', true, 5],
    ['1961-01-26', '07:05', 'xia', true, 6],
    ['2019-07-25', '17:33', 'xia', false, 4],
  ];

  it.each(REFERENCE)('%s %s is the %s yuan', (date, time, yuan, yang, number) => {
    const { ju } = futou(date, time);
    expect(ju.yuan).toBe(yuan);
    expect(ju.yang).toBe(yang);
    expect(ju.number).toBe(number);
  });

  it('reads the yuan off the day and not off the term', () => {
    // Xiaohan 1999 fell on 5 January. Under 茅山 the first five days are the
    // upper yuan; the 符頭 had already carried the day to the middle. This is
    // the whole of what parts the two methods.
    expect(cast('1999-01-06', '12:00').ju.yuan).toBe('shang');
    expect(futou('1999-01-06', '12:00').ju.yuan).toBe('zhong');
  });

  it('turns the yuan on a futou day and on no other', () => {
    // The stretch runs 甲寅 to 戊午, and 己未 opens the next. Xiaohan began on
    // the 5th and moved nothing.
    const held = ['1999-01-02', '1999-01-03', '1999-01-04', '1999-01-05', '1999-01-06'];
    for (const date of held) expect(futou(date, '12:00').ju.yuan).toBe('zhong');
    expect(futou('1999-01-07', '12:00').ju.yuan).toBe('xia');
    expect(futou('1999-01-07', '12:00').moment.pillars.day.hanzi).toBe('己未');
  });

  it('agrees with the zhirun bookkeeping, which heads its blocks the same way', () => {
    // Both read the 符頭 off the day pillar, so they can differ about which
    // term a day serves but never about where in the three it stands.
    for (const date of ['1999-01-06', '2011-05-26', '2019-07-25', '2024-02-05']) {
      const moment = resolveMoment(
        { date, time: '12:00', timezone: 'Asia/Shanghai' },
        BEIJING,
        FUTOU,
        context,
      );
      const order = ['shang', 'zhong', 'xia'];
      expect(futou(date, '12:00').ju.yuan).toBe(order[moment.zhirun.yuanIndex]);
    }
  });

  it('leaves the term alone: only the yuan moves', () => {
    for (const [date, time] of REFERENCE) {
      expect(futou(date, time).ju.term.id).toBe(cast(date, time).ju.term.id);
    }
  });
});

describe('the centre lodges, and the chart says where', () => {
  const at = (): QimenChart => cast('2020-03-15', '10:00');
  const hostOf = (chart: QimenChart) => chart.palaces.find((cell) => cell.lodged);
  const centreOf = (chart: QimenChart) =>
    chart.palaces.find((cell) => cell.palace.number === 5);

  it('names exactly one host, and it is not the centre', () => {
    const chart = at();

    expect(chart.palaces.filter((cell) => cell.lodged)).toHaveLength(1);
    expect(hostOf(chart)?.palace.number).toBe(CENTRE_HOST);
    expect(centreOf(chart)?.lodged).toBeUndefined();
  });

  it('lodges the centre’s own stem, and leaves it in the centre too', () => {
    const chart = at();

    expect(hostOf(chart)?.lodged?.hanzi).toBe('丙');
    expect(centreOf(chart)?.earth.hanzi).toBe('丙');
    expect(hostOf(chart)?.earth.hanzi).toBe('壬');
  });

  it('lodges wherever the chief gate is read from', () => {
    // Both go through `lodge`, and a chart where they parted would read the
    // centre at one palace and its gate at another.
    for (const date of ['2001-03-07', '2009-08-19', '2017-11-30', '2023-05-05']) {
      const other = cast(date, '13:00');
      expect(other.palaces.find((cell) => cell.lodged)?.palace.number).toBe(lodge(5));
    }
  });

  it('is one stem because the turn never reaches the centre', () => {
    // Under 轉盤 the ring of eight turns and the centre does not, so what the
    // ju put there stands on both plates. Two lodged stems would mean the
    // heaven plate had moved it, which is another school's derivation.
    for (const date of ['2001-03-07', '2009-08-19', '2017-11-30', '2023-05-05']) {
      const other = cast(date, '13:00');
      const its = other.palaces.find((cell) => cell.palace.number === 5);
      expect(its?.heaven.hanzi).toBe(its?.earth.hanzi);
    }
  });
});

describe('what every chart must satisfy', () => {
  const SAMPLES = ['2001-03-07', '2009-08-19', '2017-11-30', '2023-05-05'];

  it.each(SAMPLES)('%s holds together', (date) => {
    for (const hour of ['01:00', '07:00', '13:00', '19:00']) {
      const chart = cast(date, hour);
      const byNumber = new Map(chart.palaces.map((p) => [p.palace.number, p]));

      // Nine palaces, nine distinct stems on each plate, nine distinct stars.
      expect(chart.palaces).toHaveLength(9);
      expect(new Set(chart.palaces.map((p) => p.earth.hanzi)).size).toBe(9);
      expect(new Set(chart.palaces.map((p) => p.heaven.hanzi)).size).toBe(9);
      expect(new Set(chart.palaces.map((p) => p.star.id)).size).toBe(9);

      // Eight gates and eight spirits, and none of them in the centre.
      const gates = chart.palaces.filter((p) => p.gate);
      const spirits = chart.palaces.filter((p) => p.spirit);
      expect(gates).toHaveLength(8);
      expect(spirits).toHaveLength(8);
      expect(byNumber.get(5)?.gate).toBeUndefined();
      expect(byNumber.get(5)?.spirit).toBeUndefined();
      expect(new Set(gates.map((p) => p.gate!.id)).size).toBe(8);
      expect(new Set(spirits.map((p) => p.spirit!.id)).size).toBe(8);

      // The chief gate landed where the chart says it did, and the chief
      // spirit stands over the chief's palace.
      expect(byNumber.get(chart.chiefGate.palace.number)?.gate?.id).toBe(chart.chiefGate.gate.id);
      expect(byNumber.get(lodge(chart.chief.palace.number))?.spirit?.id).toBe('zhifu');

      // The heaven plate carries the instrument to the hour's stem — except
      // where the centre is involved. The turn runs along the ring, which has
      // no centre on it, so a plate whose centre holds the instrument leaves
      // it there and turns what stands at the lodging palace instead.
      const instrumentPalace = chart.palaces.find((p) => p.heaven.id === chart.instrument.id)!;
      const hourStemPalace = chart.palaces.find((p) => p.earth.id === chart.hourStem.id)!;
      if (instrumentPalace.palace.number !== 5 && hourStemPalace.palace.number !== 5) {
        expect(instrumentPalace.palace.number).toBe(hourStemPalace.palace.number);
      }
    }
  });
});

describe('no school is implicit', () => {
  it('refuses a method it has never heard of, and keeps the code', () => {
    // All three declared methods are computed now, so what this holds is the
    // refusal itself: an undeclared value takes no branch by accident. It
    // used to be asserted on maoshan, which the engine was computing by
    // default at the time under another name — the refusal passed and said
    // nothing true. → `docs/history/40-the-default-was-maoshan.md`
    const method = 'tiandiquanshu' as unknown as ChartOptions['method'];
    const moment = resolveMoment(
      { date: '2024-06-15', time: '14:00', timezone: 'Asia/Shanghai' },
      BEIJING,
      CLOCK,
      context,
    );

    expect(() => determineJu(moment, { ...CLOCK, method })).toThrow(ChartError);
    try {
      determineJu(moment, { ...CLOCK, method });
    } catch (error) {
      expect((error as ChartError).code).toBe('METHOD_NOT_IMPLEMENTED');
      expect((error as ChartError).params['method']).toBe(method);
    }
  });

  it('computes all three declared methods, and they disagree', () => {
    // The three are three schools, not three approximations. If two of them
    // ever agreed everywhere, one of them would be misnamed — which is
    // exactly what had happened to 茅山.
    const moment = resolveMoment(
      { date: '2026-09-02', time: '11:00', timezone: 'Asia/Shanghai' },
      BEIJING,
      CLOCK,
      context,
    );
    const ju = (method: ChartOptions['method']) => determineJu(moment, { ...CLOCK, method });

    expect(ju('chaibu')).toMatchObject({ yang: false, number: 1, yuan: 'shang' });
    expect(ju('maoshan')).toMatchObject({ yang: false, number: 7, yuan: 'xia' });
    expect(ju('zhirun')).toMatchObject({ yang: false, number: 9, yuan: 'shang' });
  });

  it('refuses a strength it does not implement, and a family that is not the hour\'s', () => {
    // These exist in the type before they exist in the engine, so that
    // adding them will not break the input model. Ignoring them instead of
    // refusing would hand back a zhuan shijia chart under another name.
    const moment = resolveMoment(
      { date: '2024-06-15', time: '14:00', timezone: 'Asia/Shanghai' },
      BEIJING,
      CLOCK,
      context,
    );

    const unimplemented: Array<Partial<ChartOptions>> = [
      { strengths: 'star' },
      { system: 'rijia' },
      { system: 'yuejia' },
      { system: 'nianjia' },
    ];
    for (const overrides of unimplemented) {
      const options = { ...CLOCK, ...overrides };
      expect(() => computeQimenChart(moment, options)).toThrow(ChartError);
      try {
        computeQimenChart(moment, options);
      } catch (error) {
        const [option, value] = Object.entries(overrides)[0] as [string, string];
        // A family has a board, laid by a function of its own: what is refused
        // is asking this one for it.
        expect(error).toMatchObject(
          option === 'system'
            ? { code: 'FAMILY_WANTED', params: { system: value, wanted: 'shijia' } }
            : { code: 'OPTION_NOT_IMPLEMENTED', params: { option, value } },
        );
      }
    }
  });

  it('stands the 符 and the 使 in the fifth palace, or lodges them out', () => {
    // 《奇門遁甲金鏡寶鑑》 卷之一: 「行活局，符使不必寄於二，徑排入中宮」, against
    // 《御定奇門寶鑑》 卷二: 「甲辰在中宮，寄於坤二」. Two Qing imperial prints,
    // one on each side, which is what makes this a parameter and not a
    // preference. 2024-06-15 14:00 under 茅山 is a chart they answer
    // differently: the hour's stem 癸 is the one 陽遁九局 puts in the centre.
    // The method is named because it decides the ju and the ju is what puts a
    // stem there at all; what parts the two prints is unaffected by it.
    const moment = resolveMoment(
      { date: '2024-06-15', time: '14:00', timezone: 'Asia/Shanghai' },
      BEIJING,
      MAOSHAN,
      context,
    );
    const stay = computeQimenChart(moment, MAOSHAN);
    const travel = computeQimenChart(moment, { ...MAOSHAN, centreTravel: 'travel' });

    expect(stay.chief.palace.number).toBe(CENTRE_HOST);
    expect(travel.chief.palace.number).toBe(5);
    // Which star and which gate is not what parts. Both prints call 天蓬 the
    // 值符 here; they part on where it is read.
    expect(travel.chief.star.hanzi).toBe(stay.chief.star.hanzi);
    expect(travel.chiefGate.gate.hanzi).toBe(stay.chiefGate.gate.hanzi);
  });

  it('moves no plate either way, because 其星寄 is the other half of the clause', () => {
    // The divergence is stated of the moving pair alone — the same leaf lodges
    // the *star* in the same breath. So a board laid under one value and under
    // the other differs in what it names and in nothing it shows, which is why
    // this cost `PalaceContents` no field and the drawing no cell.
    const dates = ['2001-03-07', '2009-08-19', '2017-11-30', '2023-05-05'];
    for (const date of dates) {
      for (const hour of ['01:00', '07:00', '13:00', '19:00']) {
        const moment = resolveMoment(
          { date, time: hour, timezone: 'Asia/Shanghai' },
          BEIJING,
          CLOCK,
          context,
        );
        const stay = computeQimenChart(moment, CLOCK);
        const travel = computeQimenChart(moment, { ...CLOCK, centreTravel: 'travel' });

        expect(travel.palaces).toEqual(stay.palaces);
        expect(travel.patterns).toEqual(stay.patterns);
        // And the two never part anywhere but over the centre.
        expect(lodge(travel.chief.palace.number)).toBe(stay.chief.palace.number);
        expect(lodge(travel.chiefGate.palace.number)).toBe(stay.chiefGate.palace.number);
      }
    }
  });

  it('keeps the options that produced it', () => {
    expect(cast('2024-06-15', '14:00').options).toEqual(MAOSHAN);
  });
});

describe('identifiers', () => {
  it('separates the two gates that collide without tones', () => {
    // 驚門 is jīng and 景門 is jǐng: toneless pinyin cannot tell them apart,
    // so these two, alone in the project, carry the tone number.
    const ids = GATES.map((gate) => gate.id);

    expect(new Set(ids).size).toBe(8);
    expect(ids).toContain('jing1men');
    expect(ids).toContain('jing3men');
    expect(GATES.find((g) => g.id === 'jing1men')?.hanzi).toBe('驚門');
    expect(GATES.find((g) => g.id === 'jing3men')?.hanzi).toBe('景門');
  });

  it('gives every gate and star a home palace', () => {
    expect(new Set(GATES.map((g) => g.home)).size).toBe(8);
    expect(GATES.map((g) => g.home)).not.toContain(5);
    expect(new Set(STARS.map((s) => s.home)).size).toBe(9);
  });
});

/**
 * The three readings of the ring of eight.
 *
 * They part at two seats and only in the name — the star, the gate, the stem
 * and the palace under either are the same — which is why this asserts the two
 * seats and the six around them separately. Both alternates were collated cell
 * by cell before they were laid: `docs/sources.md` § "The printed board, and
 * the one seat it names differently" for 《奇門遁甲全局》, and the 御定 ring
 * quoted in `plates.ts`.
 */
describe('八神 — which fact names the middle pair', () => {
  const ring = (yang: boolean, naming: 'dun' | 'fixed' | 'baihu' | 'huwu') =>
    spiritRing(yang, naming).map((spirit) => spirit.hanzi);

  it('follows the dun by default, renaming both seats in a yang chart', () => {
    expect(ring(true, 'dun')).toEqual(['值符', '螣蛇', '太陰', '六合', '勾陳', '朱雀', '九地', '九天']);
    expect(ring(false, 'dun')).toEqual(['值符', '螣蛇', '太陰', '六合', '白虎', '玄武', '九地', '九天']);
  });

  it('stands the same eight in both dun where 《御定奇門寶鑑》 does', () => {
    // Its yin enumeration reverses the order it counts in and not the names,
    // and against a counterclockwise ring that lands them on these seats.
    expect(ring(true, 'fixed')).toEqual(ring(false, 'fixed'));
    expect(ring(false, 'fixed')).toEqual(ring(true, 'dun'));
  });

  it('keeps 白虎 at the fifth seat in a yang chart, where 《全局》 does', () => {
    // One seat renamed and not two: 白虎 stays and 玄武 becomes 勾陳. Three of
    // its yang charts show the same pair with the 直符 in three palaces.
    expect(ring(true, 'baihu')).toEqual(['值符', '螣蛇', '太陰', '六合', '白虎', '勾陳', '九地', '九天']);
    // Its yin board agrees with this engine on all eight and their order.
    expect(ring(false, 'baihu')).toEqual(ring(false, 'dun'));
  });

  it('keeps the yin names in both dun, where the hour tables of 《御定奇門大全》 do', () => {
    // 陽遁四局 戊戌, 「乙休雖在乾會白虎」, at the fifth seat; 陽遁四局 甲子,
    // 「丁休在火入水池玄武加臨」, at the sixth. The mirror of `fixed`.
    expect(ring(true, 'huwu')).toEqual(['值符', '螣蛇', '太陰', '六合', '白虎', '玄武', '九地', '九天']);
    expect(ring(false, 'huwu')).toEqual(ring(false, 'dun'));
  });

  it('moves nothing but the two names', () => {
    for (const naming of ['fixed', 'baihu', 'huwu'] as const)
      for (const yang of [true, false]) {
        const other = ring(yang, naming);
        const ours = ring(yang, 'dun');

        expect(other.filter((_, seat) => seat !== 4 && seat !== 5)).toEqual(
          ours.filter((_, seat) => seat !== 4 && seat !== 5),
        );
      }
  });

  it('lands them on the same palaces, whichever names them', () => {
    // The plate is the ring: what a value changes is the word in the cell and
    // never the cell it is in.
    const palaces = (naming: 'dun' | 'fixed' | 'baihu' | 'huwu') =>
      Object.keys(spiritPlate(3, true, naming)).sort();

    expect(palaces('fixed')).toEqual(palaces('dun'));
    expect(palaces('baihu')).toEqual(palaces('dun'));
    expect(palaces('huwu')).toEqual(palaces('dun'));
  });
});
