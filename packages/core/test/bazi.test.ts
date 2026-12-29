import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { computeBazi, type Bazi, type BaziOptions } from '../src/bazi/index.js';
import { MAX_ANNUAL_YEARS, annualPillars } from '../src/bazi/luck.js';
import { nayin } from '../src/bazi/nayin.js';
import { tenGod } from '../src/bazi/relations.js';
import { hiddenStems, twelveStage } from '../src/bazi/hidden-stems.js';
import { silingOn, type SilingTable } from '../src/bazi/siling.js';
import { ChartError } from '../src/errors.js';
import { initEphemeris, type EphemerisContext } from '../src/ephemeris.js';
import { BRANCHES, STEMS, ganzhiOf } from '../src/ganzhi.js';
import { resolveMoment } from '../src/pillars.js';
import { fromJulianDay } from '../src/time.js';
import { DEFAULT_OPTIONS, type ChartOptions, type Place } from '../src/types.js';

let context: EphemerisContext;

beforeAll(() => {
  context = initEphemeris();
});

const BEIJING: Place = { latitude: 39.9075, longitude: 116.3972, timezone: 'Asia/Shanghai' };

/**
 * Clock time and the civil day boundary: the settings the reference charts
 * below were verified under. They are not the engine's defaults.
 */
const CLOCK: ChartOptions = {
  ...DEFAULT_OPTIONS,
  trueSolarTime: false,
  dayBoundary: 'midnight',
};

function chart(date: string, time: string, options: BaziOptions = {}): Bazi {
  return computeBazi(
    resolveMoment({ date, time, timezone: 'Asia/Shanghai' }, BEIJING, CLOCK, context),
    options,
    context,
  );
}

function column(bazi: Bazi, read: (pillar: Bazi['pillars'][number]) => string): string {
  return bazi.pillars.map(read).join(' ');
}

describe('a verified chart', () => {
  // 1968-03-12 14:30 in Beijing. Every value here was checked against an
  // independent implementation; none was recalled.
  let bazi: Bazi;

  beforeAll(() => {
    bazi = chart('1968-03-12', '14:30', { gender: 'male' });
  });

  it('has the four pillars', () => {
    expect(column(bazi, (p) => p.ganzhi.hanzi)).toBe('戊申 乙卯 辛巳 乙未');
  });

  it('takes the day stem as the day master', () => {
    expect(bazi.dayMaster.hanzi).toBe('辛');
  });

  /**
   * 戊申 乙卯 辛巳 乙未 by hand: stems 土金木木, branches 金木火土. The zero is
   * the point — water is nowhere in these eight, and the count has to say so
   * rather than drop the row.
   */
  it('counts the five elements over the eight characters, zeroes included', () => {
    expect(bazi.distribution).toStrictEqual({ mu: 3, huo: 1, tu: 2, jin: 2, shui: 0 });
    expect(Object.values(bazi.distribution).reduce((a, b) => a + b, 0)).toBe(8);
  });

  it('names the image of each pair', () => {
    expect(column(bazi, (p) => p.nayin.hanzi)).toBe('大驛土 大溪水 白蠟金 沙中金');
  });

  it('measures each stem against the day master', () => {
    // The day pillar has no god of its own: it is what the others are
    // measured from.
    expect(bazi.pillars.map((p) => p.stemGod?.hanzi ?? null)).toEqual([
      '正印',
      '偏財',
      null,
      '偏財',
    ]);
  });

  it('opens each branch to the stems it conceals', () => {
    expect(bazi.pillars.map((p) => p.hidden.map((h) => h.stem.stem.hanzi).join(''))).toEqual([
      '庚壬戊',
      '乙',
      '丙庚戊',
      '己丁乙',
    ]);
  });

  it('ranks the concealed stems by weight', () => {
    expect(bazi.pillars[0]?.hidden.map((h) => h.stem.rank)).toEqual(['ben', 'zhong', 'yu']);
    expect(bazi.pillars[1]?.hidden.map((h) => h.stem.rank)).toEqual(['ben']);
    // 未: 丁 is the 餘氣 of the summer, and 乙 is stored there.
    expect(bazi.pillars[3]?.hidden.map((h) => h.stem.rank)).toEqual(['ben', 'yu', 'zhong']);
  });

  it('places the day master among the twelve stages', () => {
    expect(column(bazi, (p) => p.stage.hanzi)).toBe('帝旺 絕 死 衰');
  });

  it('names the branches the day decade leaves out', () => {
    expect(bazi.emptyBranches.map((b) => b.hanzi)).toEqual(['申', '酉']);
    // The year branch is one of them, so the year pillar sits on empty ground.
    expect(bazi.pillars.map((p) => p.empty)).toEqual([true, false, false, false]);
  });
});

describe('the stems a branch hides', () => {
  it('holds the twelve sets of 《淵海子平》, 地支藏遁歌', () => {
    const song = ['癸', '癸辛己', '甲丙戊', '乙', '乙戊癸', '庚丙戊', '丁己', '乙己丁', '庚壬戊', '辛', '辛丁戊', '壬甲'];
    const sorted = (stems: Iterable<string>) => [...stems].sort().join('');
    expect(BRANCHES.map((branch) => sorted(hiddenStems(branch).map((h) => h.stem.hanzi)))).toEqual(song.map(sorted));
  });

  it('calls 餘氣 the stem of the season a tomb closes', () => {
    const residue = (branch: string) =>
      hiddenStems(BRANCHES.find((b) => b.hanzi === branch)!).find((h) => h.rank === 'yu')?.stem.hanzi;
    // 《子平真詮》: 「得一餘氣，如乙逢辰、丁逢未之類」; the other two by the same rule.
    expect(['辰', '未', '戌', '丑'].map(residue)).toEqual(['乙', '丁', '辛', '癸']);
  });
});

describe('the ten gods', () => {
  it('reads the relation and the polarity, and nothing else', () => {
    const jia = STEMS[0]!; // 甲, yang wood

    expect(tenGod(jia, STEMS[0]!).hanzi).toBe('比肩'); // 甲 — same, same polarity
    expect(tenGod(jia, STEMS[1]!).hanzi).toBe('劫財'); // 乙 — same, opposite
    expect(tenGod(jia, STEMS[2]!).hanzi).toBe('食神'); // 丙 — I generate, same
    expect(tenGod(jia, STEMS[3]!).hanzi).toBe('傷官'); // 丁 — I generate, opposite
    expect(tenGod(jia, STEMS[4]!).hanzi).toBe('偏財'); // 戊 — I control, same
    expect(tenGod(jia, STEMS[5]!).hanzi).toBe('正財'); // 己 — I control, opposite
    expect(tenGod(jia, STEMS[6]!).hanzi).toBe('七殺'); // 庚 — controls me, same
    expect(tenGod(jia, STEMS[7]!).hanzi).toBe('正官'); // 辛 — controls me, opposite
    expect(tenGod(jia, STEMS[8]!).hanzi).toBe('偏印'); // 壬 — generates me, same
    expect(tenGod(jia, STEMS[9]!).hanzi).toBe('正印'); // 癸 — generates me, opposite
  });

  it('covers all ten from any day master', () => {
    for (const master of STEMS) {
      const gods = new Set(STEMS.map((other) => tenGod(master, other).id));
      expect(gods.size).toBe(10);
    }
  });
});

describe('the tables of 《淵海子平》卷一', () => {
  // 天干五陽通變 and 天干五陰通變, printed p. 7: the ten stems from the day master on.
  // The names are the print's; 印綬, 倒食 and 敗財 are its other names for three gods.
  const SAID: Record<string, string> = { 偏官: '七殺', 印綬: '正印', 倒食: '偏印', 敗財: '劫財' };
  it.each([
    [0, '比肩 劫財 食神 傷官 偏財 正財 偏官 正官 倒食 印綬'],
    [1, '比肩 傷官 食神 正財 偏財 正官 偏官 印綬 倒食 敗財'],
  ])('names the ten gods from a stem of polarity %i', (polarity, names) => {
    for (const master of STEMS.filter((_, index) => index % 2 === polarity)) {
      const laid = STEMS.map((_, i) => tenGod(master, STEMS[(master.index + i) % 10]!).hanzi);
      expect(laid).toEqual(names.split(' ').map((name) => SAID[name] ?? name));
    }
  });

  it('gives the thirty 納音 of 論六十花甲子納音, printed pp. 4-5', () => {
    const table =
      '海中金 爐中火 大林木 路傍土 劍鋒金 山頭火 澗下水 城頭土 白鑞金 楊柳木 泉中水 屋上土 霹靂火 松柏木 長流水 ' +
      '沙中金 山下火 平地木 壁上土 金箔金 覆燈火 天河水 大驛土 釵釧金 桑柘木 大溪水 沙中土 天上火 石榴木 大海水';
    const said = table.replace('路傍', '路旁').replace('白鑞', '白蠟').split(' ');
    expect(Array.from({ length: 30 }, (_, i) => nayin(ganzhiOf(2 * i)).hanzi)).toEqual(said);
  });
});

describe('nayin', () => {
  it('gives one image to each pair of pairs', () => {
    expect(nayin(ganzhiOf(0)).hanzi).toBe('海中金');
    expect(nayin(ganzhiOf(1)).hanzi).toBe('海中金');
    expect(nayin(ganzhiOf(2)).hanzi).toBe('爐中火');
    expect(nayin(ganzhiOf(59)).hanzi).toBe('大海水');
  });

  it('covers the sixty with thirty images', () => {
    const images = new Set(Array.from({ length: 60 }, (_, i) => nayin(ganzhiOf(i)).id));
    expect(images.size).toBe(30);
  });
});

describe('the twelve stages', () => {
  it('runs forwards for a yang stem and backwards for a yin one', () => {
    // 甲 is born at 亥 and runs on; 乙 is born at 午 and runs back.
    expect(twelveStage(STEMS[0]!, BRANCHES[11]!).id).toBe('changsheng');
    expect(twelveStage(STEMS[0]!, BRANCHES[0]!).id).toBe('muyu');
    expect(twelveStage(STEMS[1]!, BRANCHES[6]!).id).toBe('changsheng');
    expect(twelveStage(STEMS[1]!, BRANCHES[5]!).id).toBe('muyu');
  });

  it('gives a yin stem the stages of its yang partner under `tongsheng`', () => {
    for (let index = 0; index < 10; index += 2) {
      for (const branch of BRANCHES) {
        const yang = twelveStage(STEMS[index]!, branch);
        expect(twelveStage(STEMS[index]!, branch, 'tongsheng')).toEqual(yang);
        expect(twelveStage(STEMS[index + 1]!, branch, 'tongsheng')).toEqual(yang);
      }
    }
  });

  it('is born and dies where 《三命通會》卷二 says, stem by stem', () => {
    // 論天干陰陽生死, 甲 to 癸: the branch of the birth, the branch of the death.
    const born = '亥午寅酉寅酉巳子申卯';
    const dead = '午亥酉寅酉寅子巳卯申';
    STEMS.forEach((stem, n) => {
      const at = (hanzi: string) => BRANCHES.find((branch) => branch.hanzi === hanzi)!;
      expect(twelveStage(stem, at(born[n]!)).id).toBe('changsheng');
      expect(twelveStage(stem, at(dead[n]!)).id).toBe('si');
    });
  });

  it('reads 任鐵樵\'s own cases his way', () => {
    // 「乙遇亥、癸遇申，以印論，俱不以死論」, and of the chart 丙子 己亥 乙亥 丙子
    // 「今以亥子之水作生論」, where the other rule has 病 and 死 throughout.
    const at = (stem: string, branch: string, rule: 'yinni' | 'tongsheng') =>
      twelveStage(
        STEMS.find((each) => each.hanzi === stem)!,
        BRANCHES.find((each) => each.hanzi === branch)!,
        rule,
      ).id;
    expect([at('乙', '亥', 'yinni'), at('癸', '申', 'yinni')]).toEqual(['si', 'si']);
    expect([at('乙', '亥', 'tongsheng'), at('癸', '申', 'tongsheng')]).toEqual([
      'changsheng',
      'changsheng',
    ]);
    expect([at('乙', '子', 'yinni'), at('乙', '亥', 'yinni')]).toEqual(['bing', 'si']);
    // 「乙遇午、己遇酉、辛遇子、癸遇卯…俱不以生論」.
    for (const [stem, branch] of ['乙午', '己酉', '辛子', '癸卯'].map((pair) => [...pair])) {
      expect(at(stem!, branch!, 'yinni')).toBe('changsheng');
      expect(at(stem!, branch!, 'tongsheng')).toBe('si');
    }
  });

  it('carries the rule in the chart and leaves a yang day master alone', () => {
    const stages = (options: BaziOptions, date: string) =>
      chart(date, '14:30', options).pillars.map((pillar) => pillar.stage.id);
    let parted = 0;
    for (let day = 1; day <= 10; day += 1) {
      const date = `1968-03-${String(day).padStart(2, '0')}`;
      const yang = chart(date, '14:30').dayMaster.yang;
      const same =
        stages({}, date).join() === stages({ yinStages: 'tongsheng' }, date).join();
      if (yang) expect(same).toBe(true);
      else if (!same) parted += 1;
    }
    expect(parted).toBe(5);
    expect(chart('1968-03-12', '14:30').options.yinStages).toBe('yinni');
    expect(chart('1968-03-12', '14:30', { yinStages: 'tongsheng' }).options.yinStages).toBe(
      'tongsheng',
    );
  });

  it('visits all twelve for every stem', () => {
    for (const stem of STEMS) {
      const stages = new Set(BRANCHES.map((branch) => twelveStage(stem, branch).id));
      expect(stages.size).toBe(12);
    }
  });
});

describe('the luck cycles', () => {
  it('runs forwards for a man born in a yang year', () => {
    // 1968 is 戊申, a yang year.
    const bazi = chart('1968-03-12', '14:30', { gender: 'male' });

    expect(bazi.luck?.forward).toBe(true);
    expect(bazi.luck?.start).toEqual({ years: 7, months: 10, days: 0 });
    expect(bazi.luck?.cycles.slice(0, 4).map((c) => c.ganzhi.hanzi)).toEqual([
      '丙辰',
      '丁巳',
      '戊午',
      '己未',
    ]);
  });

  it('runs backwards when the polarities disagree', () => {
    // 1999 is 己卯, a yin year, and the subject is male: the run reverses.
    const bazi = chart('2000-01-01', '06:00', { gender: 'male' });

    expect(bazi.luck?.forward).toBe(false);
    expect(bazi.luck?.start).toEqual({ years: 8, months: 1, days: 10 });
    expect(bazi.luck?.cycles.slice(0, 4).map((c) => c.ganzhi.hanzi)).toEqual([
      '乙亥',
      '甲戌',
      '癸酉',
      '壬申',
    ]);
  });

  it('starts the run from the month pillar', () => {
    const bazi = chart('1984-02-02', '12:00', { gender: 'female' });

    expect(bazi.pillars[1]?.ganzhi.hanzi).toBe('乙丑');
    expect(bazi.luck?.forward).toBe(true);
    expect(bazi.luck?.cycles[0]?.ganzhi.hanzi).toBe('丙寅');
    expect(bazi.luck?.start).toEqual({ years: 0, months: 10, days: 0 });
  });

  it('counts from the double hour the pillar prints', () => {
    // One 子 hour on either side of midnight, and the 時 before it.
    const start = (date: string, time: string) => chart(date, time, { gender: 'male' });
    const tens = (bazi: Bazi) => {
      const { years, months, days } = bazi.luck!.start;
      return years * 36 + months * 3 + days / 10;
    };
    const [hai, late, early] = [
      start('2026-03-10', '22:30'),
      start('2026-03-10', '23:30'),
      start('2026-03-11', '00:30'),
    ];
    expect([hai, late, early].map((b) => b.pillars[3]!.ganzhi.branch.hanzi).join('')).toBe('亥子子');
    expect(tens(late)).toBe(tens(hai) - 1);
    expect(tens(late)).toBe(tens(early));
  });

  it('counts on the clock the pillars are read from', () => {
    // 13:20 in Beijing on 12 February is 午 by the sun and 未 by the clock.
    const lay = (trueSolarTime: boolean) => {
      const moment = resolveMoment(
        { date: '2026-02-12', time: '13:20', timezone: 'Asia/Shanghai' },
        { ...BEIJING, longitude: 110 },
        { ...CLOCK, trueSolarTime },
        context,
      );
      return { moment, luck: computeBazi(moment, { gender: 'female' }, context).luck! };
    };
    const [sun, clock] = [lay(true), lay(false)];
    expect(sun.moment.hourBranch.hanzi).toBe('午');
    expect(clock.moment.hourBranch.hanzi).toBe('未');
    for (const { moment, luck } of [sun, clock]) {
      const { years, months, days } = luck.start;
      expect(years * 36 + months * 3 + days / 10).toBe(
        moment.doubleHour(moment.julianDayUT) - moment.doubleHour(moment.jie.julianDayUT),
      );
      expect(((moment.doubleHour(moment.julianDayUT) % 12) + 12) % 12).toBe(moment.hourBranch.index);
    }
  });

  it('opens each decade on the date the one before it opened', () => {
    // Counted in calendar years, not in multiples of the mean year: over ten
    // cycles the second reckoning slides a day or two off the date, and
    // `startAge` would then name an instant that is not the one it means.
    const bazi = chart('1968-03-12', '14:30', { gender: 'male', cycles: 10 });
    const cycles = bazi.luck?.cycles as NonNullable<Bazi['luck']>['cycles'];
    const dayOf = (julianDay: number): string =>
      fromJulianDay(julianDay, BEIJING.timezone).toFormat('MM-dd HH:mm');

    expect(cycles).toHaveLength(10);
    for (const cycle of cycles) expect(dayOf(cycle.startJD)).toBe(dayOf(cycles[0]?.startJD ?? 0));
    // And the years themselves still step by ten.
    expect(fromJulianDay(cycles[9]?.startJD ?? 0, BEIJING.timezone).year).toBe(
      fromJulianDay(cycles[0]?.startJD ?? 0, BEIJING.timezone).year + 90,
    );
  });

  it('measures the start more finely when asked', () => {
    // The classical reading counts whole double hours, so its days come out
    // in tens; the minute reading carries the division further. They differ
    // by up to ten days, and neither is a mistake.
    const classical = chart('1968-03-12', '14:30', { gender: 'male' });
    const fine = chart('1968-03-12', '14:30', { gender: 'male', luckGranularity: 'minute' });

    expect(classical.luck?.start.days).toBe(0);
    expect(fine.luck?.start.days).not.toBe(classical.luck?.start.days);
    expect(fine.luck?.start.years).toBe(classical.luck?.start.years);
  });

  it('is left out entirely without a gender', () => {
    // The direction cannot be settled without it, and guessing would produce
    // a plausible run that is wrong half the time.
    expect(chart('1968-03-12', '14:30').luck).toBeUndefined();
  });

  it('projects as many cycles as asked', () => {
    expect(chart('1968-03-12', '14:30', { gender: 'male', cycles: 3 }).luck?.cycles).toHaveLength(3);
  });
});

describe('annualPillars', () => {
  it('walks the sexagenary years', () => {
    expect(annualPillars(1984, 3).map((y) => `${y.year} ${y.ganzhi.hanzi}`)).toEqual([
      '1984 甲子',
      '1985 乙丑',
      '1986 丙寅',
    ]);
  });

  it('refuses a run longer than it will answer for', () => {
    // Ten cycles is already past any life these are read over. The bound is
    // the point: an unbounded count is a loop a caller can hang the engine
    // with, and it refuses by code like everything else.
    expect(annualPillars(1984, MAX_ANNUAL_YEARS)).toHaveLength(MAX_ANNUAL_YEARS);

    try {
      annualPillars(1984, MAX_ANNUAL_YEARS + 1);
      expect.unreachable('should have thrown');
    } catch (error) {
      expect(error).toBeInstanceOf(ChartError);
      expect((error as ChartError).code).toBe('TOO_MANY_YEARS');
    }
  });
});

describe('the 大運 of 《命理新論》 第十三章', () => {
  // The four births the chapter works, each with its pillars and the age its
  // first decade opens at, read on the plate.
  it.each([
    ['1918-06-11', '04:00', 'male', '戊午 戊午 己丑 丙寅', [9, 0, 20], '己未 庚申 辛酉'],
    ['1935-08-15', '06:00', 'female', '乙亥 甲申 癸亥 乙卯', [8, 2, 20], '乙酉 丙戌 丁亥'],
    ['1913-10-23', '22:00', 'male', '癸丑 壬戌 丁丑 辛亥', [4, 10, 20], '辛酉 庚申 己未'],
    ['1924-06-12', '12:00', 'female', '甲子 庚午 壬戌 丙午', [2, 0, 20], '己巳 戊辰 丁卯'],
  ] as const)('opens the first decade of %s as the book does', (date, time, gender, pillars, start, run) => {
    const bazi = chart(date, time, { gender });
    expect(column(bazi, (pillar) => pillar.ganzhi.hanzi)).toBe(pillars);
    const luck = bazi.luck!;
    expect([luck.start.years, luck.start.months, luck.start.days]).toEqual(start);
    expect(luck.cycles.slice(0, 3).map((cycle) => cycle.ganzhi.hanzi).join(' ')).toBe(run);
  });

  it('takes the direction from the year pillar, wherever the year was cut', () => {
    // 「陽年（年柱天干為陽）生男命」, by the manual that turns the pillar at 冬至.
    const run = (yearBoundary: ChartOptions['yearBoundary']) =>
      computeBazi(
        resolveMoment(
          { date: '1928-12-31', time: '16:00', timezone: 'Asia/Shanghai' },
          BEIJING,
          { ...CLOCK, yearBoundary },
          context,
        ),
        { gender: 'male' },
        context,
      ).luck!;
    expect(run('lichun')).toMatchObject({ forward: true, cycles: { 0: { ganzhi: { hanzi: '乙丑' } } } });
    expect(run('dongzhi')).toMatchObject({ forward: false, cycles: { 0: { ganzhi: { hanzi: '癸亥' } } } });
  });
});

describe('the births two books date', () => {
  // 任鐵樵's own, in the 《滴天髓闡微》 (pdf p. 218), 「乾隆三十八年四月十八日辰時」; the
  // others in 徐樂吾's commentary on the 《子平真詮》, a modern typesetting.
  it.each([
    ['任鐵樵', '1773-06-07', '08:00', '癸巳 戊午 丙午 壬辰', '丁巳'],
    ['胡漢民', '1879-12-19', '18:00', '己卯 丙子 丙子 丁酉', '乙亥'],
    ['胡漢民, the other date', '1879-12-09', '16:00', '己卯 丙子 丙寅 丙申', '乙亥'],
    ['王曉籟', '1887-01-17', '16:00', '丙戌 辛丑 壬午 戊申', '壬寅'],
    ['趙鐵橋', '1887-06-01', '08:00', '丁亥 乙巳 丁酉 甲辰', '甲辰'],
    ['康有為', '1858-03-20', '00:30', '戊午 乙卯 壬子 庚子', '丙辰'],
  ])('lays %s as printed', (_, date, time, pillars, first) => {
    const bazi = chart(date, time, { gender: 'male' });
    expect(column(bazi, (pillar) => pillar.ganzhi.hanzi)).toBe(pillars);
    expect(bazi.luck!.cycles[0]!.ganzhi.hanzi).toBe(first);
  });
});

describe('the charts of 《滴天髓闡微》', () => {
  const SIXTY = Array.from({ length: 60 }, (_, index) => ganzhiOf(index).hanzi);
  const charts = readFileSync(new URL('./chanwei-246.txt', import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [page, pillars, luck] = line.split(' | ') as [string, string, string];
      const [first, last, count] = luck.split(' ') as [string, string, string];
      return { page: Number(page), pillars, first, last, count: Number(count) };
    });
  /** The birth, at a date between 1624 and 1850 whose pillars are those printed. */
  const birth = (pillars: string) => {
    const [y, m, d, h] = pillars.split(' ').map((hanzi) => SIXTY.indexOf(hanzi)) as [number, number, number, number];
    const epoch = Date.UTC(1949, 9, 1); // a 甲子 day
    for (let year = 1624 + y; year < 1850; year += 60) {
      const opens = Date.UTC(year, 1, 1) + ((m + 10) % 12) * 30.44 * 86400e3;
      const from = Math.round((opens - epoch) / 86400e3);
      const wait = (((d - from) % 60) + 60) % 60;
      if (wait > 40) continue;
      const moment = resolveMoment(
        {
          date: new Date(epoch + (from + wait) * 86400e3).toISOString().slice(0, 10),
          time: `${String((h % 12) * 2).padStart(2, '0')}:00`,
          timezone: '+08:00',
        },
        BEIJING,
        CLOCK,
        context,
      );
      const { year: a, month, day, hour } = moment.pillars;
      if ([a, month, day, hour].map(({ hanzi }) => hanzi).join(' ') === pillars) return moment;
    }
    return null;
  };

  it('finds a date for every chart but the one no year can give', () => {
    const whole = charts.filter(({ pillars }) => !pillars.includes('-'));
    expect([charts.length, whole.length]).toEqual([246, 240]);
    // 己酉 is no month of a 戊 year, whose 酉 is 辛酉.
    expect(whole.filter(({ pillars }) => !birth(pillars)).map(({ pillars }) => pillars)).toEqual([
      '戊辰 己酉 乙亥 甲申',
    ]);
  });

  it('runs the 大運 as printed, a woman’s in the chapter on women', () => {
    const women: number[] = [];
    for (const { page, pillars, first, last, count } of charts) {
      const moment = pillars.includes('-') ? null : birth(pillars);
      if (!moment) continue;
      const runs = (gender: 'male' | 'female') => {
        const cycles = computeBazi(moment, { gender, cycles: count }, context).luck!.cycles;
        return cycles[0]!.ganzhi.hanzi === first && cycles.at(-1)!.ganzhi.hanzi === last;
      };
      const [man, woman] = [runs('male'), runs('female')];
      expect(man !== woman, `${page} ${pillars}`).toBe(true);
      if (woman) women.push(page);
    }
    // The chart of p. 178 has a note, 「此造運用逆行，大抵是右命」: probably a woman's.
    expect(women[0]).toBe(178);
    expect(women.slice(1)).toEqual(
      charts.map(({ page }) => page).filter((page) => page >= 336 && page <= 351),
    );
  });

  it('has the stem its own two charts name on the day, both of 1754', () => {
    // pdf p. 180: 「生于立春十五日後，正當甲木司令」; 「生于立春後六日，正戊土司令」.
    const governor = (date: string, time: string, siling: SilingTable) =>
      chart(date, time, { siling });
    const [sixteenth, sixth] = [
      governor('1754-02-19', '08:00', 'yuanhai'),
      governor('1754-02-09', '16:00', 'yuanhai'),
    ];
    expect(column(sixteenth, (p) => p.ganzhi.hanzi)).toBe('甲戌 丙寅 戊寅 丙辰');
    expect(column(sixth, (p) => p.ganzhi.hanzi)).toBe('甲戌 丙寅 戊辰 庚申');
    expect([sixteenth.siling.day, sixteenth.siling.governor.hanzi]).toEqual([16, '甲']);
    expect([sixth.siling.day, sixth.siling.governor.hanzi]).toEqual([6, '戊']);
    expect(governor('1754-02-09', '16:00', 'sanming').siling.governor.hanzi).toBe('丙');
  });

  it.each([
    // pdf page, birth, chart, day of the month, the engine's stem, the book's.
    [255, '1765-02-25', '20:00', '乙酉 戊寅 壬午 庚戌', 23, '甲', '甲'],
    [256, '1730-03-02', '02:00', '庚戌 戊寅 癸未 癸丑', 27, '甲', '甲'],
    [307, '1785-05-09', '16:00', '乙巳 辛巳 庚辰 甲申', 5, '戊', '戊'],
    // 「立夏後十天，戊土司令」: neither table has it, and the register says so.
    [419, '1755-05-15', '04:00', '乙亥 辛巳 戊申 甲寅', 10, '庚', '戊'],
  ])('p. %i: the day he counts from the 節', (_page, date, time, pillars, day, stem, book) => {
    const yuanhai = chart(date, time);
    const sanming = chart(date, time, { siling: 'sanming' });
    expect(column(yuanhai, (p) => p.ganzhi.hanzi)).toBe(pillars);
    expect([yuanhai.siling.day, yuanhai.siling.governor.hanzi]).toEqual([day, stem]);
    expect(sanming.siling.governor.hanzi === book).toBe(stem === book);
  });
});

describe('the engine does not interpret', () => {
  it('reports relations, never judgements', () => {
    const bazi = chart('1968-03-12', '14:30', { gender: 'male' });
    const serialised = JSON.stringify(bazi);

    // Nothing in the output should read as advice. The gods, the stages and
    // the images are names of configurations; what they mean belongs to
    // whoever reads them.
    for (const word of ['lucky', 'unlucky', 'favourable', 'auspicious', 'good', 'bad']) {
      expect(serialised.toLowerCase()).not.toContain(word);
    }
  });
});

describe('人元司令, who governs the day', () => {
  /** A month as its days fall, e.g. `戊7 丙7 甲16`, over a month of thirty. */
  const month = (branch: string, table: SilingTable): string => {
    const index = BRANCHES.findIndex(({ hanzi }) => hanzi === branch);
    const days = Array.from({ length: 30 }, (_, i) => silingOn(index, i + 1, table).governor.hanzi);
    return [...new Set(days)].map((g) => `${g}${days.filter((d) => d === g).length}`).join(' ');
  };

  // 徐樂吾's 十二月令人元司令分野表, a modern print of the count the song gives.
  // He runs 戊 and 己 together in 申, ten days; the song has 己七戊三.
  it.each([
    ['寅', '戊7 丙7 甲16'], ['卯', '甲10 乙20'], ['辰', '乙9 癸3 戊18'],
    ['巳', '戊5 庚9 丙16'], ['午', '丙10 己9 丁11'], ['未', '丁9 乙3 己18'],
    ['申', '己7 戊3 壬3 庚17'], ['酉', '庚10 辛20'], ['戌', '辛9 丁3 戊18'],
    ['亥', '戊7 甲5 壬18'], ['子', '壬10 癸20'], ['丑', '癸9 辛3 己18'],
  ])('divides %s as the 淵海 does', (branch, days) => {
    expect(month(branch, 'yuanhai')).toBe(days);
  });

  // 《三命通會》卷二 論人元司事, printed p. 76, the last count of each included.
  it.each([
    ['寅', '艮土5 丙5 甲20'], ['卯', '甲7 乙23'], ['辰', '乙7 壬5 戊18'],
    ['巳', '戊7 庚5 丙18'], ['午', '丙7 丁23'], ['未', '丁7 甲5 己18'],
    ['申', '坤土5 壬5 庚20'], ['酉', '庚7 辛23'], ['戌', '辛7 丙5 戊18'],
    ['亥', '戊5 甲5 壬20'], ['子', '壬7 癸23'], ['丑', '癸7 庚5 己18'],
  ])('divides %s as the first table of the 三命通會 does', (branch, days) => {
    expect(month(branch, 'sanming')).toBe(days);
  });

  it('counts dates from the 節, its own the first, and turns with the month', () => {
    // 立春 of 2026 in Beijing: 4 February, 04:02.
    const at = (date: string, time: string) => chart(date, time).siling;
    expect(at('2026-02-04', '03:00')).toMatchObject({ day: 31, to: null, governor: { hanzi: '己' } });
    expect(at('2026-02-04', '05:00')).toMatchObject({ day: 1, from: 1, to: 7, governor: { hanzi: '戊' } });
    expect(at('2026-02-10', '23:59')).toMatchObject({ day: 7, governor: { hanzi: '戊' } });
    expect(at('2026-02-11', '00:01')).toMatchObject({ day: 8, from: 8, to: 14, governor: { hanzi: '丙' } });
    expect(at('2026-02-18', '12:00')).toMatchObject({ day: 15, from: 15, to: null, governor: { hanzi: '甲' } });
  });

  it('names no stem where the text names a trigram', () => {
    const { siling, options } = chart('2026-02-05', '12:00', { siling: 'sanming' });
    expect(siling.governor).toMatchObject({ id: 'gentu', element: 'tu', stem: null });
    expect(options.siling).toBe('sanming');
  });
});
