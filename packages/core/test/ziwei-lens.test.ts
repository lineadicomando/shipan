import { describe, expect, it } from 'vitest';
import { initEphemeris } from '../src/ephemeris.js';
import { BRANCHES } from '../src/ganzhi.js';
import { resolveMoment } from '../src/pillars.js';
import { DEFAULT_OPTIONS, type ChartOptions, type Place } from '../src/types.js';
import { DEFAULT_ZIWEI_OPTIONS, ZIWEI_STARS, computeZiwei, type ZiweiBoard, type ZiweiOptions } from '../src/ziwei/index.js';
import { ZIWEI_LAYERS, ZIWEI_LENS_LAYERS, ZIWEI_STAR_LAYERS, ziweiLens } from '../src/ziwei/lens.js';

const context = initEphemeris();
const BEIJING: Place = { latitude: 39.9075, longitude: 116.3972, timezone: 'Asia/Shanghai' };
const CLOCK: ChartOptions = { ...DEFAULT_OPTIONS, trueSolarTime: false, dayBoundary: 'midnight' };

const board = (date: string, time: string, options: Partial<ZiweiOptions> = {}): ZiweiBoard =>
  computeZiwei(
    resolveMoment({ date, time, timezone: 'Asia/Shanghai' }, BEIJING, CLOCK, context),
    { ...DEFAULT_ZIWEI_OPTIONS, gender: 'female', ...options },
  );

describe('the relations a lens may show on a 紫微斗數 board', () => {
  it('describes the board as the drawing marks it, the stars and the ground with a phase', () => {
    const lens = ziweiLens(board('1990-06-01', '08:00'));
    expect(lens.board).toBe('ziwei');
    expect(lens.layers).toEqual(ZIWEI_LAYERS);
    expect(lens.phased).toEqual(ZIWEI_LENS_LAYERS);
    expect(lens.crowded).toEqual(ZIWEI_STAR_LAYERS);
    expect(lens.seatbound).toEqual(['ground']);
    expect(lens.pairSeats).toEqual(BRANCHES.map((branch) => branch.id));
    expect(lens.linkIds).toEqual(['sanfang', 'duigong', 'hualu', 'huaquan', 'huake', 'huaji']);
    // A school's method, and named as one.
    expect(lens.ofSchool).toEqual(['hualu', 'huaquan', 'huake', 'huaji']);
    expect(lens.directed).toEqual(lens.ofSchool);
  });

  it('lists every star with one phase where it stands, and none with two or none', () => {
    // The three the book gives two phases, and so a lens none.
    const doubled = ZIWEI_STARS.filter((star) => star.elements.length === 2).map((star) => star.id);
    expect(doubled.sort()).toEqual(['qisha', 'tanlang', 'tiantong']);

    for (const [date, time] of [
      ['1990-06-01', '08:00'],
      ['1984-02-02', '23:30'],
      ['2001-11-11', '13:00'],
    ] as const) {
      const laid = board(date, time);
      const things = ziweiLens(laid).things.filter((thing) => thing.layer !== 'ground');
      for (const palace of laid.palaces) {
        for (const { star } of palace.stars) {
          const listed = things.find((thing) => thing.id === star.id);
          if (star.elements.length !== 1) {
            expect(listed, star.id).toBeUndefined();
            continue;
          }
          expect(listed).toEqual({
            seat: palace.branch.id,
            layer: star.starClass === 'main' ? 'star' : 'minor',
            id: star.id,
            element: star.elements[0],
          });
        }
      }
      // A star stands in one palace, so its identifier names one thing.
      expect(new Set(things.map((thing) => thing.id)).size).toBe(things.length);
    }
  });
});

describe('三方 and 對宮 on a 紫微斗數 board', () => {
  const ids = BRANCHES.map((branch) => branch.id);
  const lens = ziweiLens(board('1990-06-01', '08:00'));
  const across = (relation: string, seat: string) =>
    lens.links
      .filter((link) => link.relation === relation && (link.a.seat === seat || link.b.seat === seat))
      .map((link) => (link.a.seat === seat ? link.b.seat : link.a.seat))
      .sort();

  it('links each palace to the two of its triad and to the one facing it, each pair once', () => {
    expect(lens.links.filter((link) => link.relation === 'sanfang')).toHaveLength(12);
    expect(lens.links.filter((link) => link.relation === 'duigong')).toHaveLength(6);
    for (const [index, seat] of ids.entries()) {
      expect(across('sanfang', seat)).toEqual([ids[(index + 4) % 12], ids[(index + 8) % 12]].sort());
      expect(across('duigong', seat)).toEqual([ids[(index + 6) % 12]]);
    }
    const palaces = lens.links.filter((link) => link.relation === 'sanfang' || link.relation === 'duigong');
    expect(palaces.every((link) => link.between === 'seats' && link.a.layer === 'house')).toBe(true);
  });

  it("makes 卯, 未 and 巳 the 三方四正 of 亥, as 卷三's worked case calls them", () => {
    // 「小限又行在亥…擎羊又在卯宮，却是三方四正俱見擎羊、流羊、流陀」, the 流羊 in
    // 未 and the 流陀 in 巳 on a 己丑 year.
    expect([...across('sanfang', 'hai'), ...across('duigong', 'hai')].sort()).toEqual(['mao', 'si', 'wei']);
  });

  it('makes 財帛, 官祿 and 遷移 the 三方四正 of the life palace, as 譚星要論 names them', () => {
    const laid = board('1990-06-01', '08:00');
    const seatOf = (house: string) => laid.palaces.find((palace) => palace.house.id === house)?.branch.id as string;
    const life = seatOf('ming');
    expect(across('sanfang', life)).toEqual([seatOf('caibo'), seatOf('guanlu')].sort());
    expect(across('duigong', life)).toEqual([seatOf('qianyi')]);
    // 「以福德對財帛宮也」
    expect(across('duigong', seatOf('fude'))).toEqual([seatOf('caibo')]);
  });
});

describe('a star against the palace it fell in, by `palacePhase`', () => {
  const groundOf = (options: Partial<ZiweiOptions>) => {
    const lens = ziweiLens(board('1990-06-01', '08:00', options));
    return Object.fromEntries(lens.things.filter((thing) => thing.layer === 'ground').map((one) => [one.seat, one.element]));
  };

  it("gives each palace its branch's phase by default, and moves no star under the other value", () => {
    expect(groundOf({})).toEqual(Object.fromEntries(BRANCHES.map((branch) => [branch.id, branch.element])));
    const stars = (options: Partial<ZiweiOptions>) => board('1990-06-01', '08:00', options).palaces.map((palace) => palace.stars);
    expect(stars({ palacePhase: 'jielan' })).toEqual(stars({}));
  });

  it('lays the table of the 捷覽, which parts from the branches at six palaces and not at 寅', () => {
    // 「寅卯辰屬木，巳申屬土，午未屬火，酉戌屬金，亥子丑屬水，宮分各有所屬。」
    const stated = { 寅卯辰: 'mu', 巳申: 'tu', 午未: 'huo', 酉戌: 'jin', 亥子丑: 'shui' };
    const table = groundOf({ palacePhase: 'jielan' });
    for (const [palaces, element] of Object.entries(stated)) {
      for (const hanzi of palaces) {
        expect(table[BRANCHES.find((branch) => branch.hanzi === hanzi)!.id], hanzi).toBe(element);
      }
    }
    const parted = BRANCHES.filter((branch) => table[branch.id] !== branch.element).map((branch) => branch.hanzi);
    expect(parted.join('')).toBe('丑辰巳未申戌');
    expect(table['yin']).toBe('mu');
  });

  it("reads 廉貞 in 寅 as the book's one case does, and its five 受制 as control by the palace", () => {
    const { phases } = ziweiLens(board('1990-06-01', '08:00'));
    // 「廉貞屬火在寅宮，乃木鄉能生廉貞之火」
    expect(phases.huo.mu).toBe('shengwo');
    // 「金入火鄉，木入金鄉，水入土鄉，火入水鄉，土入木鄉，是爲受制」
    for (const [star, palace] of [['jin', 'huo'], ['mu', 'jin'], ['shui', 'tu'], ['huo', 'shui'], ['tu', 'mu']] as const) {
      expect(phases[star][palace]).toBe('kewo');
    }
    // 「金入土鄉、木入水鄉、水入金鄉、火入木鄉、土入火鄉，是爲得地」
    for (const [star, palace] of [['jin', 'tu'], ['mu', 'shui'], ['shui', 'jin'], ['huo', 'mu'], ['tu', 'huo']] as const) {
      expect(phases[star][palace]).toBe('shengwo');
    }
  });
});

describe('the 四化 a palace’s stem sends out, on the boards 《中國絕學》 draws', () => {
  const KIND = { hualu: '祿', huaquan: '權', huake: '科', huaji: '忌' } as Record<string, string>;
  /** Every flight as the books say one: the palace, its stem, the star and its 化, and where it lands. */
  const flown = (laid: ZiweiBoard) => {
    const palace = (seat: string) => laid.palaces.find((one) => one.branch.id === seat)!;
    return ziweiLens(laid)
      .links.filter((link) => link.through?.kind === 'stem')
      .map((link) => {
        const star = palace(link.b.seat).stars.find((one) => one.star.id === link.b.id)!.star;
        return {
          from: palace(link.a.seat).house.id,
          to: palace(link.b.seat).house.id,
          said: `${link.through!.hanzi}${star.hanzi}${KIND[link.relation]}`,
        };
      });
  };
  const selves = (laid: ZiweiBoard) => flown(laid).filter((one) => one.from === one.to).map((one) => `${one.from} ${one.said}`).sort();

  it('finds the four 自化 of 李子陽’s board and no fifth, 「其他宮位無自化」', () => {
    // 辛丑年五月寅時, 命 in 壬辰 with 天同: 第五冊, 問 039.
    const laid = board('1961-06-28', '04:00', { gender: 'male' });
    const life = laid.palaces.find((palace) => palace.house.id === 'ming')!;
    expect(life.stem.hanzi + life.branch.hanzi).toBe('壬辰');
    expect(selves(laid)).toEqual(['fumu 癸破軍祿', 'fude 甲太陽忌', 'guanlu 丙天機權', 'guanlu 丙文昌科'].sort());
  });

  it('lands each flight the two boards of the first volume draw where they draw it', () => {
    // 民國四十年十二月十六日丑時, p. 103.
    const first = flown(board('1952-01-12', '02:00', { gender: 'male' }));
    expect(first).toContainEqual({ from: 'guanlu', to: 'ming', said: '壬天梁祿' });
    expect(first).toContainEqual({ from: 'guanlu', to: 'nupu', said: '壬武曲忌' });
    expect(first).toContainEqual({ from: 'ming', to: 'guanlu', said: '庚天同忌' });
    expect(first).toContainEqual({ from: 'fumu', to: 'zinu', said: '辛文昌忌' });
    // 戊年二月卯時, 命 in 子 with 巨門, p. 39.
    expect(flown(board('1928-03-05', '06:00', { gender: 'male' }))).toContainEqual({ from: 'ming', to: 'guanlu', said: '甲太陽忌' });
  });

  it('sends four from each palace, by the table `sihua` lays', () => {
    const cell = (options: Partial<ZiweiOptions>, stem: string, kind: string) => [
      ...new Set(flown(board('1990-06-01', '08:00', options)).map((one) => one.said).filter((said) => said.startsWith(stem) && said.endsWith(kind))),
    ];
    for (const sihua of ['quanshu', 'zuofu', 'tianxiang'] as const) {
      const all = flown(board('1990-06-01', '08:00', { sihua }));
      expect(all).toHaveLength(48);
      for (const palace of new Set(all.map((one) => one.from))) expect(all.filter((one) => one.from === palace)).toHaveLength(4);
    }
    // 1990 is a 庚 year, whose palaces run 戊寅 to 己丑 and hold both cells the tables part over.
    expect(cell({}, '壬', '科')).toEqual(['壬天府科']);
    expect(cell({ sihua: 'zuofu' }, '壬', '科')).toEqual(['壬左輔科']);
    expect(cell({}, '庚', '忌')).toEqual(['庚天同忌']);
    expect(cell({ sihua: 'tianxiang' }, '庚', '忌')).toEqual(['庚天相忌']);
  });
});
