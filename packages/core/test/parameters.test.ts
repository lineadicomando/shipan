import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { beforeAll } from 'vitest';
import { createTranslator } from '@shipan/i18n';
import { computeQimenChart } from '../src/dunjia/index.js';
import { initEphemeris, type EphemerisContext } from '../src/ephemeris.js';
import { resolveMoment, type Moment } from '../src/pillars.js';
import {
  BAZI_PARAMETERS,
  BRANCHES,
  CHART_PARAMETERS,
  DEFAULT_LIUREN_OPTIONS,
  DEFAULT_NIANMING_OPTIONS,
  DEFAULT_OPTIONS,
  DEFAULT_QIZHENG_OPTIONS,
  DEFAULT_TAIYI_OPTIONS,
  DEFAULT_ZIWEI_OPTIONS,
  LIUREN_PARAMETERS,
  NIANMING_PARAMETERS,
  PARAMETERS,
  QIZHENG_PARAMETERS,
  SOLAR_TERMS,
  TAIYI_PARAMETERS,
  ZIWEI_HOUSES,
  ZIWEI_PARAMETERS,
  almanacAt,
  computeBazi,
  computeDayChart,
  computeMonthChart,
  computeYearChart,
  computeZiwei,
  familiesOf,
  formatMoment,
  implementedValues,
  liurenBoard,
  qizhengBoard,
  refuseOtherFamily,
  refuseOtherRegister,
  requireImplemented,
  taiyiBoard,
  taiyiDayBoard,
  taiyiHourBoard,
  yearsLived,
  type ChartOptions,
} from '../src/index.js';

/**
 * The registry against the two things it is supposed to have replaced: the
 * defaults each board ships, and the page that describes them.
 *
 * `docs/parameters.md` used to be the only statement of what the values of a
 * parameter are, and nothing read it. It had drifted by a whole board — the
 * five divergences of 紫微斗數 landed with the sixth board and never reached
 * the page, and 年命's `count` had never been on it at all — which is the
 * failure this suite exists to make loud. What is asserted is the facts a
 * reader looks up: that every parameter is named, that its values are listed,
 * and that the default written down is the default the engine ships.
 *
 * What is deliberately **not** asserted is the prose. A row may argue what a
 * value names, in whatever words the page finds; the test reads the row for
 * the identifiers in it and leaves the sentence alone. A test that held the
 * documentation to a shape would be a page written for its test.
 */
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

const PAGE = readFileSync(join(ROOT, 'docs/parameters.md'), 'utf8');


/**
 * The lines of the page that could be a given parameter's row.
 *
 * A name is unique only within its board: `yearBoundary` is three parameters,
 * one of the pillars and one apiece on 太乙 and 紫微斗數, with different
 * values and different defaults. So the row is not looked up by name — every
 * line naming the parameter is a candidate, and the assertion is that **one
 * of them** states this parameter completely. That is enough to catch a
 * parameter with no row and a row that has fallen behind its values, and it
 * cannot be confused by two rows that share a name.
 */
const rowsNaming = (id: string): string[] =>
  PAGE.split('\n').filter((line) => line.includes(`\`${id}\``));

describe('the parameters the engine declares', () => {
  it('cover every option of every board, and only through the sets', () => {
    // The sets are mapped over their own options types, so a missing entry is
    // a compile error rather than a test failure — what this checks is the
    // flattening, which is hand-written in one line per set and is the one
    // place a whole board could go missing.
    expect(PARAMETERS.map((parameter) => parameter.id)).toEqual([
      ...Object.keys(CHART_PARAMETERS),
      ...Object.keys(LIUREN_PARAMETERS),
      ...Object.keys(QIZHENG_PARAMETERS),
      ...Object.keys(TAIYI_PARAMETERS),
      ...Object.keys(ZIWEI_PARAMETERS),
      ...Object.keys(BAZI_PARAMETERS),
      ...Object.keys(NIANMING_PARAMETERS),
    ]);

    // Six boards, the calendrical layer under them, the almanac beside them,
    // and the birth placed inside a chart of a moment. 八字 was absent from
    // this list for as long as its one divergence was on its options type and
    // in no registry: it stands on `pillars` entire *and* decides how finely
    // the distance to the 節 is counted when its decades are placed.
    expect([...new Set(PARAMETERS.map((parameter) => parameter.board))].sort()).toEqual([
      'almanac',
      'bazi',
      'liuren',
      'nianming',
      'pillars',
      'qimen',
      'qizheng',
      'taiyi',
      'ziwei',
    ]);
  });

  it('declares at least one value it computes, for every one of them', () => {
    // A parameter with nothing implemented would be an option that can only
    // ever come back as an error, which is not a choice — and every default
    // below would be refusing itself.
    for (const parameter of PARAMETERS) {
      expect(implementedValues(parameter).length, parameter.id).toBeGreaterThan(0);
    }
  });

  it('names the default among its own values, and computes it', () => {
    for (const parameter of PARAMETERS) {
      const chosen = parameter.values.find((value) => value.id === parameter.default);
      expect(chosen, `${parameter.board}.${parameter.id}`).toBeDefined();
      // A default the engine refuses would make every caller that says
      // nothing an error, which no amount of documentation could rescue.
      expect(chosen?.implemented, `${parameter.board}.${parameter.id}`).toBe(true);
    }
  });

  it('are the defaults the boards actually ship', () => {
    // The registry states a default and each board froze one before the
    // registry existed. Two statements of one fact, and this is the seam:
    // `DEFAULT_OPTIONS` is what a surface spreads, so a registry disagreeing
    // with it would describe a chart nobody casts.
    const shipped: Array<[Record<string, unknown>, Record<string, { default: unknown }>]> = [
      [DEFAULT_OPTIONS, CHART_PARAMETERS],
      [DEFAULT_LIUREN_OPTIONS, LIUREN_PARAMETERS],
      [DEFAULT_QIZHENG_OPTIONS, QIZHENG_PARAMETERS],
      [DEFAULT_TAIYI_OPTIONS, TAIYI_PARAMETERS],
      [DEFAULT_ZIWEI_OPTIONS, ZIWEI_PARAMETERS],
      [DEFAULT_NIANMING_OPTIONS, NIANMING_PARAMETERS],
    ];

    for (const [defaults, set] of shipped) {
      for (const [id, parameter] of Object.entries(set)) {
        expect(defaults[id], id).toBe(parameter.default);
      }
      // And nothing shipped that the registry has not heard of. `gender` is
      // the one key of an options type that is not a parameter, and it is
      // absent from `DEFAULT_ZIWEI_OPTIONS` for the same reason it is absent
      // from the registry: a board is laid for a person or without one, and
      // neither is a school.
      expect(Object.keys(defaults).sort()).toEqual(Object.keys(set).sort());
    }
  });
});

describe('what refuses an option the engine does not compute', () => {
  it('says which values are computed, in the order they are declared', () => {
    const options: ChartOptions = { ...DEFAULT_OPTIONS, strengths: 'star' };

    try {
      requireImplemented(CHART_PARAMETERS, options, 'strengths');
      expect.unreachable('a strength the engine does not weigh should be refused');
    } catch (error) {
      expect((error as { code: string }).code).toBe('OPTION_NOT_IMPLEMENTED');
      expect((error as { params: Record<string, string> }).params).toEqual({
        option: 'strengths',
        value: 'star',
        implemented: 'season',
      });
    }
  });

  it('joins them where a parameter computes more than one', () => {
    try {
      requireImplemented(ZIWEI_PARAMETERS, { yearBoundary: 'nonsense' } as never, 'yearBoundary');
      expect.unreachable('an undeclared boundary should be refused');
    } catch (error) {
      expect((error as { params: Record<string, string> }).params.implemented).toBe(
        'lichun, chunjie',
      );
    }
  });

  it('keeps the ju method on the code it shipped with', () => {
    // `METHOD_NOT_IMPLEMENTED` is part of the API a client reads and a surface
    // translates. Folding it into the general code to tidy the registry would
    // change what every existing caller sees for the most divisive option
    // here, so the parameter records its own. All three declared methods are
    // computed, so what carries the code now is a value nobody declared.
    const method = 'tiandiquanshu' as unknown as ChartOptions['method'];
    const options: ChartOptions = { ...DEFAULT_OPTIONS, method };

    try {
      requireImplemented(CHART_PARAMETERS, options, 'method');
      expect.unreachable('a method nobody declared should be refused');
    } catch (error) {
      expect((error as { code: string }).code).toBe('METHOD_NOT_IMPLEMENTED');
      expect((error as { params: Record<string, string> }).params).toEqual({
        method,
        implemented: 'chaibu, zhirun, maoshan',
      });
    }
  });

  it('refuses a value nobody declared, which is the true statement about it', () => {
    // An unknown string is not a school this engine has chosen not to compute;
    // it is not a school at all. A surface reading one off a URL says so with
    // `UNKNOWN_IDENTIFIER` before the engine is reached. Here, where the
    // engine has only the value, «not computed» is what can honestly be said.
    try {
      requireImplemented(LIUREN_PARAMETERS, { yuejiang: 'banana' } as never, 'yuejiang');
      expect.unreachable('an undeclared general should be refused');
    } catch (error) {
      expect((error as { code: string }).code).toBe('OPTION_NOT_IMPLEMENTED');
      expect((error as { params: Record<string, string> }).params.value).toBe('banana');
    }
  });
});

let context: EphemerisContext;

beforeAll(() => {
  context = initEphemeris();
});

const moment = (): Moment =>
  resolveMoment(
    { date: '2024-06-15', time: '14:00', timezone: 'Asia/Shanghai' },
    { latitude: 39.9075, longitude: 116.3972, timezone: 'Asia/Shanghai' },
    DEFAULT_OPTIONS,
    context,
  );

describe('a value nobody declared', () => {
  let context: EphemerisContext;
  beforeAll(() => {
    context = initEphemeris();
  });

  const at = (options: object): Moment =>
    resolveMoment(
      { date: '1968-03-12', time: '14:30', timezone: 'Asia/Shanghai' },
      { latitude: 31.23, longitude: 121.47, timezone: 'Asia/Shanghai' } as never,
      { ...DEFAULT_OPTIONS, ...options },
      context,
    );

  const qimen = (options: object): unknown => {
    const moment = at(options);
    const { system } = moment.options;
    if (system === 'rijia') return computeDayChart(moment, moment.options);
    if (system === 'yuejia') return computeMonthChart(moment, moment.options);
    if (system === 'nianjia') return computeYearChart(moment, moment.options);
    return computeQimenChart(moment, moment.options);
  };

  /** What lays each board, or the layer, that a parameter can belong to. */
  const LAID: Record<string, (options: object) => unknown> = {
    qimen,
    pillars: at,
    almanac: (options) =>
      almanacAt(at({}).julianDayUT, { ...DEFAULT_OPTIONS, ...options }, context),
    bazi: (options) => computeBazi(at({}), { gender: 'male', ...options }, context),
    ziwei: (options) => computeZiwei(at({}), { ...DEFAULT_ZIWEI_OPTIONS, ...options }),
    taiyi: (options) =>
      'ji' in options && options.ji === 'riji'
        ? taiyiDayBoard({ date: '2026-01-05' }, { ...DEFAULT_TAIYI_OPTIONS, ...options }, context)
        : 'ji' in options && options.ji === 'shiji'
          ? taiyiHourBoard(at({}), { ...DEFAULT_TAIYI_OPTIONS, ...options }, context)
          : taiyiBoard({ year: 2026 }, { ...DEFAULT_TAIYI_OPTIONS, ...options }),
    liuren: (options) => {
      const moment = at({});
      return liurenBoard(
        { term: moment.solarTerm.term, day: moment.pillars.day, hour: moment.hourBranch },
        { ...DEFAULT_LIUREN_OPTIONS, ...options },
      );
    },
    qizheng: (options) => {
      const moment = at({});
      return qizhengBoard(
        { julianDay: moment.julianDayUT, hour: moment.hourBranch },
        { ...DEFAULT_QIZHENG_OPTIONS, ...options },
        context,
      );
    },
    nianming: (options) => yearsLived(at({}), at({}), { ...DEFAULT_NIANMING_OPTIONS, ...options }),
  };

  // Read off the declaration, so that a parameter added tomorrow is asked too.
  it.each(PARAMETERS.map((parameter) => [parameter.board, parameter.id, parameter] as const))(
    'is refused on %s as %s, and never laid as the nearest one',
    (board, id, parameter) => {
      const [system] = familiesOf(parameter);
      const { inside } = parameter;
      const options = {
        ...(board === 'qimen' && id !== 'system' ? { system } : {}),
        ...(inside ? { [inside.id]: [inside.value].flat()[0] } : {}),
      };
      const lay = LAID[board] as (options: object) => unknown;
      expect(() => lay(options), 'the board without it should be laid').not.toThrow();
      expect(() => lay({ ...options, [id]: 'bogus' })).toThrow(
        expect.objectContaining({ code: expect.stringMatching(/_NOT_IMPLEMENTED$/) }),
      );
    },
  );

  it('says which clock the hour was read from, corrected or not', () => {
    const t = createTranslator('en');
    expect(formatMoment(at({}), t)).toContain('correction');
    expect(formatMoment(at({ trueSolarTime: false }), t)).toContain(t('cli.value.clockHour'));
  });
});

describe('what refuses an option of the other family of 奇門', () => {
  /** The code and the params a call came back with, or nothing. */
  const refusal = (given: Record<string, unknown>) => {
    try {
      refuseOtherFamily(given);
      return undefined;
    } catch (error) {
      const { code, params } = error as { code: string; params: Record<string, string> };
      return { code, params };
    }
  };

  it('refuses every option of the hour board beside the board of a day', () => {
    for (const parameter of PARAMETERS) {
      if (parameter.board !== 'qimen' || parameter.family !== 'shijia') continue;
      expect(refusal({ system: 'rijia', [parameter.id]: parameter.default })).toEqual({
        code: 'OPTION_NOT_READ',
        params: { option: parameter.id, system: 'rijia' },
      });
    }
  });

  it('refuses an option of the day board beside the hour board, named or by default', () => {
    expect(refusal({ dayGates: 'zhuan' })?.params).toEqual({ option: 'dayGates', system: 'shijia' });
    expect(refusal({ system: 'shijia', dayDun: 'solstice' })?.code).toBe('OPTION_NOT_READ');
  });

  it('passes what each family reads, and an option left unsaid', () => {
    expect(refusal({ system: 'rijia', dayGates: 'zhuan', method: undefined })).toBeUndefined();
    expect(refusal({ method: 'zhirun', plate: 'xingfei' })).toBeUndefined();
    // Every board's options travel in one bag, and only 奇門's are a family's.
    expect(refusal({ system: 'rijia', trueSolarTime: false, guiren: 'wei' })).toBeUndefined();
    // The month reads what the year reads, with its own 元 in place of the year's.
    expect(refusal({ system: 'yuejia', monthYuan: 'yinshen', centreLodging: 'dun' })).toBeUndefined();
    expect(refusal({ system: 'yuejia', yearYuan: 'yiqisi' })).toMatchObject({ code: 'OPTION_NOT_READ' });
  });
});

describe('what 奇門 decided in silence', () => {
  /**
   * The five paid in one movement, and what the movement bought.
   *
   * Each was a divergence between practitioners the engine settled without
   * saying so: which fact names the middle pair, where 置閏 repeats its block,
   * what the five states are read from, where earth's season begins, and
   * whether the lodged stem and star travel. Declaring them costs a field
   * apiece and buys the thing `docs/parameters.md` opens by asking for — that
   * a value this engine does not compute comes back refused **by name**
   * instead of answered by the nearest rule it does have.
   */
  const REFUSED = [
    ['strengths', 'star'],
  ] as const;

  it('refuses every value it declares and does not compute', () => {
    for (const [id, value] of REFUSED) {
      // The code and not the sentence: a surface translates `messageKey`, and
      // what a caller keys on is `code`.
      let refused: unknown;
      try {
        computeQimenChart(moment(), { ...DEFAULT_OPTIONS, [id]: value }, context);
      } catch (cause) {
        refused = cause;
      }

      expect(refused, `${id}: ${value}`).toMatchObject({
        code: 'OPTION_NOT_IMPLEMENTED',
        params: { option: id, value },
      });
    }
  });

  it('computes what it ships, and says so in the chart', () => {
    const chart = computeQimenChart(moment(), DEFAULT_OPTIONS, context);

    expect(chart.options.spirits).toBe('dun');
    expect(chart.options.strengths).toBe('season');
    expect(chart.options.earth).toBe('quarters');
    expect(chart.options.centreTravel).toBe('stay');
    expect(chart.options.leap).toBe('solstice');
  });
});

describe('docs/parameters.md', () => {
  it('has a row for every parameter, naming every value it can take', () => {
    for (const parameter of PARAMETERS) {
      const rows = rowsNaming(parameter.id);
      expect(rows.length, `docs/parameters.md names no \`${parameter.id}\``).toBeGreaterThan(0);

      const complete = rows.some((row) =>
        parameter.values.every((value) => row.includes(`\`${String(value.id)}\``)),
      );
      expect(
        complete,
        `docs/parameters.md has no row listing every value of \`${parameter.id}\`: ` +
          `${parameter.values.map((value) => String(value.id)).join(', ')}. ` +
          `The engine has gained or lost one and the page still says what it said.`,
      ).toBe(true);
    }
  });

  it('states the default the engine ships, on that same row', () => {
    for (const parameter of PARAMETERS) {
      const complete = rowsNaming(parameter.id).some(
        (row) =>
          parameter.values.every((value) => row.includes(`\`${String(value.id)}\``)) &&
          row.includes(`\`${String(parameter.default)}\``),
      );
      expect(
        complete,
        `docs/parameters.md does not give \`${parameter.id}\` the default the engine ships, ` +
          `which is \`${String(parameter.default)}\`.`,
      ).toBe(true);
    }
  });

  it('names each value in Chinese and says it, where it bears a name', () => {
    // The glyph **and** the reading, on this page as in the engine's output:
    // the reader here is the same reader, and a name whose sound is only in
    // the source is a name they cannot ask anybody about. A value renamed in
    // one and not the other is the drift this pair of files exists to
    // prevent.
    //
    // The two may be parted by a closing 》, because a book keeps its
    // brackets — 《協紀辨方書》 xiéjìbiànfāngshū — and by nothing else.
    for (const parameter of PARAMETERS) {
      for (const value of parameter.values) {
        if (!value.name) continue;
        const said = new RegExp(`${value.name.hanzi}[》」』]? ${value.name.pinyin}`);
        expect(
          said.test(PAGE),
          `docs/parameters.md does not write "${value.name.hanzi} ${value.name.pinyin}", ` +
            `which is what \`${String(value.id)}\` is called and how it is said.`,
        ).toBe(true);
      }
    }
  });
});

describe('the readings the values carry', () => {
  it('agrees with the engine wherever the same name is named twice', () => {
    // A reading is data written by hand, and the reader it exists for cannot
    // catch it. Four of these names are already in the engine's own tables —
    // two solar terms, two branches and a palace of 紫微斗數 — so those four
    // are not an opinion here: they are the same fact, and it must be the
    // same word. `pinyin.test.ts` covers the shape of all of them; this
    // covers the ones that can be checked against something.
    const elsewhere = new Map<string, string>([
      ...SOLAR_TERMS.map((term) => [term.hanzi, term.pinyin] as [string, string]),
      ...BRANCHES.map((branch) => [branch.hanzi, branch.pinyin] as [string, string]),
      ...ZIWEI_HOUSES.map((house) => [house.hanzi, house.pinyin] as [string, string]),
    ]);

    const checked: string[] = [];
    for (const parameter of PARAMETERS) {
      for (const value of parameter.values) {
        const known = value.name && elsewhere.get(value.name.hanzi);
        if (!known || !value.name) continue;
        expect(value.name.pinyin, value.name.hanzi).toBe(known);
        checked.push(value.name.hanzi);
      }
    }

    // 立春 and 冬至 as boundaries, 丑 and 未 as the noble's seats, 命宮 as
    // where a decade may open. An empty run would mean the values had lost
    // their names and this test had stopped saying anything.
    expect([...new Set(checked)].sort()).toEqual(['丑', '冬至', '命宮', '未', '立春']);
  });
});

describe('an option of the other register of 太乙', () => {
  const code = (given: Record<string, unknown>): string | undefined => {
    try {
      refuseOtherRegister(given);
      return undefined;
    } catch (error) {
      return (error as { code: string }).code;
    }
  };

  it('is refused under the register that does not read it, and read under its own', () => {
    expect(code({ dayTable: 'yang' })).toBe('OPTION_NOT_READ_BY_REGISTER');
    expect(code({ ji: 'riji', dayTable: 'yang' })).toBeUndefined();
    for (const id of ['yearBoundary', 'dayouEye']) {
      expect(code({ ji: 'riji', [id]: 'any' }), id).toBe('OPTION_NOT_READ_BY_REGISTER');
      expect(code({ [id]: 'any' }), id).toBeUndefined();
    }
    expect(code({ ji: 'riji', geHost: 'zhuke' })).toBeUndefined();
    expect(code({ ji: 'shiji', geHost: 'zhuke' })).toBeUndefined();
    expect(code({ ji: 'shiji', dayTable: 'yang' })).toBe('OPTION_NOT_READ_BY_REGISTER');
  });
});
