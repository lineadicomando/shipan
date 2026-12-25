import { beforeAll, describe, expect, it } from 'vitest';
import { computeQimenChart, type QimenChart } from '../src/dunjia/index.js';
import { palace } from '../src/dunjia/palaces.js';
import { DAY_LAYERS, DAY_LENS_LAYERS, DAY_STAR_PHASES, LENS_LAYERS, LINKS, QIMEN_LAYERS, dayLens, qimenLens, wuhePartner } from '../src/dunjia/lens.js';
import { DAY_STARS, computeDayChart, type DayChart } from '../src/dunjia/rijia.js';
import { computeMonthChart, computeYearChart, type MonthChart, type YearChart } from '../src/dunjia/nianjia.js';
import { RELATION_IDS, relationOf } from '../src/dunjia/relation.js';
import { initEphemeris, type EphemerisContext } from '../src/ephemeris.js';
import { STEMS } from '../src/ganzhi.js';
import { resolveMoment } from '../src/pillars.js';
import { DEFAULT_OPTIONS, type ChartOptions, type Element, type Place } from '../src/types.js';

let context: EphemerisContext;

beforeAll(() => {
  context = initEphemeris();
});

const BEIJING: Place = { latitude: 39.9075, longitude: 116.3972, timezone: 'Asia/Shanghai' };
// `spiritPhase: none` pinned: the tests below describe the board with the
// spirits outside every relation, and the block on `spiritPhase` lays the rest.
const CLOCK: ChartOptions = { ...DEFAULT_OPTIONS, trueSolarTime: false, dayBoundary: 'midnight', spiritPhase: 'none' };
const ELEMENTS: Element[] = ['mu', 'huo', 'tu', 'jin', 'shui'];

function cast(date: string, time: string): QimenChart {
  return computeQimenChart(
    resolveMoment({ date, time, timezone: 'Asia/Shanghai' }, BEIJING, CLOCK, context),
    CLOCK,
  );
}

describe('the relations a lens may show on a 奇門 board', () => {
  it('lays out the five relations for every pair of phases, from the first', () => {
    const { phases } = qimenLens(cast('2024-06-15', '14:00'));
    for (const mine of ELEMENTS) {
      for (const other of ELEMENTS) {
        expect(phases[mine][other]).toBe(relationOf(mine, other).id);
      }
    }
    // Spelled out, so that a table read the wrong way round fails here: metal
    // cuts wood, wood is cut by metal, water feeds wood.
    expect(phases.jin.mu).toBe('woke');
    expect(phases.mu.jin).toBe('kewo');
    expect(phases.shui.mu).toBe('wosheng');
    expect(phases.mu.shui).toBe('shengwo');
    expect(phases.tu.tu).toBe('bihe');
  });

  it('refuses a chart that names no reading of the spirits, rather than choose one', () => {
    const chart = cast('2024-06-15', '14:00');
    const { spiritPhase: _, ...options } = chart.options;
    expect(() => qimenLens({ ...chart, options } as typeof chart)).toThrowError(
      expect.objectContaining({ code: 'OPTION_NOT_IMPLEMENTED' }),
    );
  });

  it('describes the board as the drawing marks it: nine seats, six layers, five with a phase', () => {
    const lens = qimenLens(cast('2024-06-15', '14:00'));
    expect(lens.board).toBe('qimen');
    expect(lens.seats).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
    expect(lens.layers).toEqual(QIMEN_LAYERS);
    expect(lens.phased).toEqual(LENS_LAYERS);
    expect(lens.linkIds).toEqual(['duigong', 'wuhe']);
  });

  it('links each of the eight outer palaces to the one facing it, once, and the centre to none', () => {
    const { links } = qimenLens(cast('2024-06-15', '14:00'));
    const facing = links.filter((link) => link.relation === 'duigong');
    expect(facing.every((link) => link.between === 'seats')).toBe(true);
    expect(facing.map((link) => [link.a, link.b])).toEqual(
      [
        ['1', '9'],
        ['2', '8'],
        ['3', '7'],
        ['4', '6'],
      ].map(([a, b]) => [
        { seat: a, layer: 'palace' },
        { seat: b, layer: 'palace' },
      ]),
    );
  });

  it('pairs the stems 甲己 · 乙庚 · 丙辛 · 丁壬 · 戊癸, each both ways', () => {
    const pairs = [
      ['jia', 'ji'],
      ['yi', 'geng'],
      ['bing', 'xin'],
      ['ding', 'ren'],
      ['wu', 'gui'],
    ] as const;
    for (const [a, b] of pairs) {
      expect(wuhePartner(a)).toBe(b);
      expect(wuhePartner(b)).toBe(a);
    }
    expect(new Set(STEMS.map((stem) => wuhePartner(stem.id))).size).toBe(STEMS.length);
  });

  it('links every two stems of the plates that are each other\'s 五合, and no others', () => {
    for (const [date, time] of [
      ['2024-06-15', '14:00'],
      ['2024-12-21', '03:30'],
    ] as const) {
      const { links, things } = qimenLens(cast(date, time));
      const stems = things.filter((thing) => thing.layer === 'heaven' || thing.layer === 'earth');
      const expected = new Set<string>();
      stems.forEach((one, i) =>
        stems.forEach((other, j) => {
          if (i < j && wuhePartner(one.id as never) === other.id) {
            expected.add(`${one.seat}:${one.layer}-${other.seat}:${other.layer}`);
          }
        }),
      );
      const found = links
        .filter((link) => link.relation === 'wuhe')
        .map((link) => `${link.a.seat}:${link.a.layer}-${link.b.seat}:${link.b.layer}`);
      expect(found.length).toBe(expected.size);
      expect(new Set(found)).toEqual(expected);
      expect(expected.size).toBeGreaterThan(0);
    }
  });

  it('lists every thing that has a phase, as the chart places it, and no spirit', () => {
    for (const [date, time] of [
      ['2024-06-15', '14:00'],
      ['2024-12-21', '03:30'],
      ['2025-03-05', '23:10'],
    ] as const) {
      const chart = cast(date, time);
      const { things } = qimenLens(chart);
      expect(new Set(things.map((thing) => thing.layer))).toEqual(new Set(LENS_LAYERS));

      for (const contents of chart.palaces) {
        const seat = String(contents.palace.number);
        const here = things.filter((thing) => thing.seat === seat);
        const at = (layer: string) => here.find((thing) => thing.layer === layer);
        expect(at('heaven')).toEqual({ seat, layer: 'heaven', id: contents.heaven.id, element: contents.heaven.element });
        expect(at('earth')).toEqual({ seat, layer: 'earth', id: contents.earth.id, element: contents.earth.element });
        expect(at('palace')).toEqual({ seat, layer: 'palace', id: contents.palace.id, element: contents.palace.element });
        expect(at('star')).toEqual({ seat, layer: 'star', id: contents.star.id, element: palace(contents.star.home).element });
        // The centre has no gate, and nothing is invented for it.
        expect(at('gate')?.id).toBe(contents.gate?.id);
      }
    }
  });

  it("lists the centre's stem in the palace that hosts it as well, on each plate that carries it there", () => {
    // 陽遁六局: 乙 in the centre, 癸 in 坤, and 坤's stem over 巽 at this hour.
    const at = (centreStem: ChartOptions['centreStem']) => {
      const options: ChartOptions = { ...CLOCK, centreStem };
      return qimenLens(
        computeQimenChart(
          resolveMoment({ date: '2026-01-30', time: '02:00', timezone: 'Asia/Shanghai' }, BEIJING, options, context),
          options,
        ),
      );
    };
    const lodged = (lens: ReturnType<typeof at>) => lens.things.filter((thing) => thing.lodged);

    const still = at('centre');
    expect(lodged(still)).toEqual([{ seat: '2', layer: 'earth', id: 'yi', element: 'mu', lodged: true }]);
    expect(still.crowded).toEqual(['earth']);

    const ridden = at('host');
    expect(lodged(ridden)).toEqual([
      { seat: '2', layer: 'earth', id: 'yi', element: 'mu', lodged: true },
      { seat: '4', layer: 'heaven', id: 'yi', element: 'mu', lodged: true },
    ]);
    expect(ridden.crowded).toEqual(['heaven', 'earth']);

    // 乙 and 庚: every 庚 is linked to every place 乙 is read in, and each end
    // on a crowded plate says which of the two stems it is.
    const seats = (layer: string) =>
      ridden.things.filter((thing) => thing.layer === layer && thing.id === 'yi').map((thing) => thing.seat);
    const ends = ridden.links
      .filter((link) => link.relation === 'wuhe')
      .flatMap((link) => [link.a, link.b]);
    expect(ends.every((end) => end.id !== undefined)).toBe(true);
    for (const layer of ['heaven', 'earth']) {
      expect(seats(layer)).toHaveLength(2);
      for (const seat of seats(layer)) {
        expect(ends.filter((end) => end.seat === seat && end.layer === layer && end.id === 'yi')).toHaveLength(2);
      }
    }
  });

  it('agrees with 門宮 and 星宮 where the two things share a palace', () => {
    // The lens reads the same relation between any two things that the chart
    // already reports between a gate or star and its own palace. Were the two
    // to part, the board and its lens would say different things about one
    // pair.
    const chart = cast('2024-06-15', '14:00');
    const { phases, things } = qimenLens(chart);
    for (const contents of chart.palaces) {
      const ground = contents.palace.element;
      const element = (layer: string) =>
        things.find((thing) => thing.seat === String(contents.palace.number) && thing.layer === layer)?.element;
      expect(phases[element('star') as Element][ground]).toBe(contents.starRelation.id);
      if (contents.gateRelation) {
        expect(phases[element('gate') as Element][ground]).toBe(contents.gateRelation.id);
      }
    }
  });

  it('names every relation it can show, and every phase, with its reading', () => {
    expect(RELATION_IDS).toHaveLength(5);
    const { names } = qimenLens(cast('2024-06-15', '14:00'));
    expect(names.relations.woke).toEqual({ hanzi: '我剋', pinyin: 'wǒkè' });
    expect(names.relations.duigong).toEqual({ hanzi: '對宮', pinyin: 'duìgōng' });
    expect(names.elements.shui).toEqual({ hanzi: '水', pinyin: 'shuǐ' });
    expect(Object.keys(names.relations)).toHaveLength(7);
    for (const link of Object.values(LINKS)) {
      expect(link.hanzi).toMatch(/^\p{Script=Han}+$/u);
      expect(link.pinyin).toMatch(/^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+$/);
    }
  });
});

describe('the relations a lens may show on a board of the day', () => {
  const DAY: ChartOptions = { ...CLOCK, system: 'rijia' };
  const lay = (date: string, options: Partial<ChartOptions> = {}): DayChart =>
    computeDayChart(
      resolveMoment({ date, time: '12:00', timezone: 'Asia/Shanghai' }, BEIJING, { ...DAY, ...options }, context),
      { ...DAY, ...options },
    );

  it('describes the board as the drawing marks it: a palace, a star and a gate, each with a phase', () => {
    const lens = dayLens(lay('2024-01-01'));
    expect(lens.board).toBe('qimen');
    expect(lens.layers).toEqual(DAY_LAYERS);
    expect(lens.phased).toEqual(DAY_LENS_LAYERS);
    // Every layer the day board draws is one the hour board's drawing knows.
    for (const layer of DAY_LAYERS) expect(QIMEN_LAYERS).toContain(layer);
    // No plate of stems, so no 五合.
    expect(lens.linkIds).toEqual(['duigong']);
    expect(Object.keys(lens.names.relations)).toHaveLength(6);
  });

  it('lists the names as the board places them, a gate by its home and a star by its own phase', () => {
    for (const [date, options] of [
      ['2024-01-01', {}],
      ['2024-08-28', { dayGates: 'zhuan' }],
      ['2024-08-28', { dayGates: 'shun', dayDun: 'yang' }],
    ] as const) {
      const day = lay(date, options);
      const { things } = dayLens(day);
      for (const contents of day.palaces) {
        const seat = String(contents.palace.number);
        const here = things.filter((thing) => thing.seat === seat);
        expect(here.find((thing) => thing.layer === 'palace')).toEqual({
          seat,
          layer: 'palace',
          id: contents.palace.id,
          element: contents.palace.element,
        });
        expect(here.find((thing) => thing.layer === 'star')).toEqual({
          seat,
          layer: 'star',
          id: contents.star.id,
          element: DAY_STAR_PHASES[contents.star.id],
        });
        const gate = here.find((thing) => thing.layer === 'gate');
        // The centre has no gate on a day board either.
        expect(gate?.id).toBe(contents.gate?.id);
        if (contents.gate) expect(gate?.element).toBe(palace(contents.gate.home).element);
      }
    }
  });

  it('gives the nine stars the phases of the palaces they are numbered by', () => {
    // The 舊唐書's memorial of 842 gives 太一 to 天一 the palaces one to nine, each
    // with its phase: a list from outside the text the phases are read in.
    DAY_STARS.forEach((star, index) => {
      expect([star.hanzi, DAY_STAR_PHASES[star.id]]).toEqual([star.hanzi, palace(index + 1).element]);
    });
  });

  it('gives a gate the phase it has on the board of an hour', () => {
    // The same eight gates: a gate on the day board stands to a palace as it
    // would on the hour board, whatever palace it has come to.
    const hour = qimenLens(cast('2024-06-15', '14:00'));
    const day = dayLens(lay('2024-06-15'));
    for (const gate of day.things.filter((thing) => thing.layer === 'gate')) {
      expect(hour.things.find((thing) => thing.layer === 'gate' && thing.id === gate.id)?.element).toBe(gate.element);
    }
  });

  it('links the palaces facing each other as the hour board does', () => {
    const day = dayLens(lay('2024-01-01'));
    const hour = qimenLens(cast('2024-06-15', '14:00'));
    expect(day.links).toEqual(hour.links.filter((link) => link.relation === 'duigong'));
  });
});

describe('the phases of the eight spirits, by `spiritPhase`', () => {
  const castWith = (spiritPhase: ChartOptions['spiritPhase'], date: string, time: string): QimenChart => {
    const options: ChartOptions = { ...CLOCK, spiritPhase };
    return computeQimenChart(
      resolveMoment({ date, time, timezone: 'Asia/Shanghai' }, BEIJING, options, context),
      options,
    );
  };
  const spirits = (chart: QimenChart) => qimenLens(chart).things.filter((thing) => thing.layer === 'spirit');

  it('gives the spirits no phase by default, and keeps them out of what is related', () => {
    const lens = qimenLens(castWith('none', '2024-06-15', '14:00'));
    expect(lens.things.some((thing) => thing.layer === 'spirit')).toBe(false);
    expect(lens.phased).not.toContain('spirit');
    expect(lens.layers).toContain('spirit');
  });

  it("gives each spirit the phase the 奇門秘訣 lists under `branch`, on both dun", () => {
    // 「八神所屬之五行：直符即天乙貴神屬土，螣蛇即巳屬火，太陰即酉屬金，六合即卯
    // 屬木，白虎即申屬金一本作勾陳屬土，玄武即子屬水一本作朱雀屬火，九地即坤屬土，
    // 九天即乾屬金」, 《御定奇門大全》卷四十七, sheet 1086.
    const expected: Record<string, Element> = {
      zhifu: 'tu', tengshe: 'huo', taiyin: 'jin', liuhe: 'mu', baihu: 'jin',
      xuanwu: 'shui', gouchen: 'tu', zhuque: 'huo', jiudi: 'tu', jiutian: 'jin',
    };
    // A yang chart and a yin one, so both middle pairs are met.
    for (const [date, time] of [['2024-03-15', '10:00'], ['2024-09-15', '10:00']] as const) {
      const chart = castWith('branch', date, time);
      const found = spirits(chart);
      expect(found).toHaveLength(8);
      for (const thing of found) expect(thing.element).toBe(expected[thing.id]);
      for (const contents of chart.palaces) {
        if (!contents.spirit) continue;
        expect(found.find((thing) => thing.seat === String(contents.palace.number))?.id).toBe(contents.spirit.id);
      }
      expect(qimenLens(chart).phased).toContain('spirit');
    }
  });

  it('parts from `branch` under `huaqi` at 值符 and 螣蛇, and nowhere else', () => {
    // 「值符者…其體屬火」 and 「螣蛇者，丁火之化氣，其實屬陰土」, 九神主論章,
    // 《奇門遁甲秘笈大全》卷六.
    for (const [date, time] of [['2024-03-15', '10:00'], ['2024-09-15', '10:00']] as const) {
      const branch = spirits(castWith('branch', date, time));
      const huaqi = spirits(castWith('huaqi', date, time));
      for (const thing of huaqi) {
        const other = branch.find((one) => one.id === thing.id) as (typeof branch)[number];
        if (thing.id === 'zhifu') expect([other.element, thing.element]).toEqual(['tu', 'huo']);
        else if (thing.id === 'tengshe') expect([other.element, thing.element]).toEqual(['huo', 'tu']);
        else expect(thing.element).toBe(other.element);
      }
    }
  });

  it('parts from `huaqi` under `taiyinshui` at 太陰, and nowhere else', () => {
    // 「太陰水」, 九神五行, 《奇門旨歸》卷一 leaf 五.
    for (const [date, time] of [['2024-03-15', '10:00'], ['2024-09-15', '10:00']] as const) {
      const huaqi = spirits(castWith('huaqi', date, time));
      const water = spirits(castWith('taiyinshui', date, time));
      expect(water).toHaveLength(8);
      for (const thing of water) {
        const other = huaqi.find((one) => one.id === thing.id) as (typeof huaqi)[number];
        if (thing.id === 'taiyin') expect([other.element, thing.element]).toEqual(['jin', 'shui']);
        else expect(thing.element).toBe(other.element);
      }
    }
  });

  it('moves nothing on the board', () => {
    const plain = castWith('none', '2024-06-15', '14:00');
    for (const value of ['branch', 'huaqi', 'taiyinshui'] as const) {
      expect(castWith(value, '2024-06-15', '14:00').palaces).toEqual(plain.palaces);
    }
  });
});

describe('the lens of a board of the year and of the month', () => {
  const layWith = (
    system: 'nianjia' | 'yuejia',
    spiritPhase: ChartOptions['spiritPhase'],
    date: string,
  ): YearChart | MonthChart => {
    const options: ChartOptions = { ...CLOCK, system, spiritPhase };
    const moment = resolveMoment({ date, time: '12:00', timezone: 'Asia/Shanghai' }, BEIJING, options, context);
    return system === 'yuejia' ? computeMonthChart(moment, options) : computeYearChart(moment, options);
  };

  for (const system of ['nianjia', 'yuejia'] as const) {
    describe(system, () => {
      it("reads the board's six layers as the hour board's lens does, with no plate weighed", () => {
        const lens = qimenLens(layWith(system, 'none', '2024-06-15'));
        expect(lens.board).toBe('qimen');
        expect(lens.seats).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
        expect(lens.layers).toEqual(QIMEN_LAYERS);
        expect(lens.phased).toEqual(LENS_LAYERS);
        expect(lens.linkIds).toEqual(['duigong', 'wuhe']);
      });

      it('lists every stem, palace, star and gate where the board lays it, a star and a gate by their home', () => {
        const chart = layWith(system, 'none', '2024-06-15');
        const { things } = qimenLens(chart);
        for (const contents of chart.palaces) {
          const seat = String(contents.palace.number);
          const at = (layer: string) => things.find((thing) => thing.seat === seat && thing.layer === layer);
          expect(at('heaven')).toMatchObject({ id: contents.heaven.id, element: contents.heaven.element });
          expect(at('earth')).toMatchObject({ id: contents.earth.id, element: contents.earth.element });
          expect(at('palace')).toMatchObject({ id: contents.palace.id, element: contents.palace.element });
          expect(at('star')).toMatchObject({ id: contents.star.id, element: palace(contents.star.home).element });
          if (contents.gate) {
            expect(at('gate')).toMatchObject({ id: contents.gate.id, element: palace(contents.gate.home).element });
          } else expect(at('gate')).toBeUndefined();
        }
      });

      it('links the palaces facing each other as the hour board does, and the plates by 五合', () => {
        const chart = layWith(system, 'none', '2024-06-15');
        const lens = qimenLens(chart);
        const hour = qimenLens(cast('2024-06-15', '14:00'));
        expect(lens.links.filter((link) => link.relation === 'duigong')).toEqual(
          hour.links.filter((link) => link.relation === 'duigong'),
        );
        for (const link of lens.links.filter((one) => one.relation === 'wuhe')) {
          // The palace that hosts the centre holds two, and the link says which.
          const stemAt = (end: { seat: string; layer: string; id?: string }) =>
            lens.things.find(
              (thing) => thing.seat === end.seat && thing.layer === end.layer && (!end.id || thing.id === end.id),
            )?.id;
          expect(wuhePartner(stemAt(link.a) as never)).toBe(stemAt(link.b));
        }
      });

      it('relates the spirits by `spiritPhase`, which reads on this board as on the hour', () => {
        const chart = layWith(system, 'branch', '2024-06-15');
        const lens = qimenLens(chart);
        expect(lens.phased).toContain('spirit');
        const found = lens.things.filter((thing) => thing.layer === 'spirit');
        expect(found).toHaveLength(8);
        const huaqi = qimenLens(layWith(system, 'huaqi', '2024-06-15')).things.filter(
          (thing) => thing.layer === 'spirit',
        );
        expect(huaqi.find((thing) => thing.id === 'zhifu')?.element).toBe('huo');
        expect(found.find((thing) => thing.id === 'zhifu')?.element).toBe('tu');
        expect(layWith(system, 'huaqi', '2024-06-15').palaces).toEqual(chart.palaces);
      });
    });
  }
});
