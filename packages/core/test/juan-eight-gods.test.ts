import { describe, expect, it } from 'vitest';
import { yearGodsOf, type YearGodSeat } from '../src/almanac.js';
import { ganzhiOf, type Ganzhi } from '../src/ganzhi.js';

/**
 * Six bearings of 《欽定協紀辨方書》 卷八, read on the 四庫 plate on 2026-12-30.
 *
 * The engine holds each as the table its entry prints. Here each is worked out
 * from the reason the same entry gives for it, so that a cell miscopied parts
 * the two. The tables of 卷九 are laid beside them in `almanac-plate.test.ts`.
 */
const SIXTY = Array.from({ length: 60 }, (_, i) => ganzhiOf(i)) as Ganzhi[];
const BRANCH = '子丑寅卯辰巳午未申酉戌亥';

const said = (seat: YearGodSeat | undefined): string => {
  if (seat?.kind === 'branch') return seat.branch.hanzi;
  if (seat?.kind === 'trigram') return seat.trigram.hanzi;
  if (seat?.kind === 'mountain') return seat.stem.hanzi;
  if (seat?.kind === 'pair') return seat.seats.map(said).join('');
  return '';
};
const seatIn = (year: Ganzhi, id: string): string =>
  said(yearGodsOf(year).find((god) => god.id === id)?.seat);

/** The trigrams as three lines, the lowest first. */
const LINES: Record<string, string> = {
  乾: '111', 兌: '110', 離: '101', 震: '100', 巽: '011', 坎: '010', 艮: '001', 坤: '000',
};
const change = (trigram: string, line: number): string => {
  const lines = [...(LINES[trigram] as string)].map((one, i) => (i === line ? (one === '1' ? '0' : '1') : one)).join('');
  return Object.keys(LINES).find((name) => LINES[name] === lines) as string;
};

describe('the six bearings of the year in 卷八', () => {
  it('puts 天官符 on the 臨官 and 灸退 on the 死 of the triad', () => {
    // The 長生 of the four triads; 臨官 is the fourth phase and 死 the eighth.
    const birth: Record<string, string> = { 申子辰: '申', 巳酉丑: '巳', 寅午戌: '寅', 亥卯未: '亥' };
    for (const year of SIXTY) {
      const [, from] = Object.entries(birth).find(([triad]) => triad.includes(year.branch.hanzi)) as [string, string];
      const phase = (steps: number): string => BRANCH[(BRANCH.indexOf(from) + steps) % 12] as string;
      expect(seatIn(year, 'tianguanfu'), year.hanzi).toBe(phase(3));
      expect(seatIn(year, 'jiutui'), year.hanzi).toBe(phase(7));
    }
  });

  it('puts 巡山羅睺 on the 山 next after 太歲', () => {
    const ring = '子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬';
    for (const year of SIXTY) {
      expect(seatIn(year, 'xunshanluohou')).toBe(ring[ring.indexOf(year.branch.hanzi) + 1]);
    }
  });

  it('changes the lowest line of the trigram facing the year for 獨火', () => {
    const home = '坎艮艮震巽巽離坤坤兌乾乾';
    const facing: Record<string, string> = { 坎: '離', 離: '坎', 艮: '坤', 坤: '艮', 震: '兌', 兌: '震', 巽: '乾', 乾: '巽' };
    for (const year of SIXTY) {
      const own = facing[home[year.branch.index] as string] as string;
      expect(seatIn(year, 'duhuo'), year.hanzi).toBe(change(own, 0));
    }
  });

  it('changes the middle line of the trigram the stem is 納 to for 浮天空亡', () => {
    // 壬 and 癸 go with 離 and 坎 on the 二十四山, which have no 戊 or 己.
    const takes = '乾坤艮兌坎離震巽離坎';
    const stemOf: Record<string, string> = { 乾: '甲', 坤: '乙', 艮: '丙', 兌: '丁', 震: '庚', 巽: '辛', 離: '壬', 坎: '癸' };
    for (const year of SIXTY) {
      const changed = change(takes[year.stem.index] as string, 1);
      expect(seatIn(year, 'futiankongwang'), year.hanzi).toBe(`${changed}${stemOf[changed]}`);
    }
  });

  it('puts 陰府太歲 on the trigrams whose 化氣 the year’s overcomes', () => {
    // 甲己 earth, 乙庚 metal, 丙辛 water, 丁壬 wood, 戊癸 fire, by the stem in five.
    const overcomes: Record<string, string> = { 土: '水', 金: '木', 水: '火', 木: '土', 火: '金' };
    const turns = '土金水木火';
    const stems = '甲乙丙丁戊己庚辛壬癸';
    // Here 納甲 is the plain one, 坎 taking 戊 and 離 己.
    const stemOf: Record<string, string> = { 乾: '甲壬', 坤: '乙癸', 艮: '丙', 兌: '丁', 坎: '戊', 離: '己', 震: '庚', 巽: '辛' };
    for (const year of SIXTY) {
      const loses = overcomes[turns[year.stem.index % 5] as string];
      const struck = Object.keys(stemOf).filter((trigram) =>
        [...(stemOf[trigram] as string)].some((stem) => turns[stems.indexOf(stem) % 5] === loses));
      expect([...seatIn(year, 'yinfutaisui')].sort(), year.hanzi).toEqual(struck.sort());
    }
  });

  it('gives a 山 the palace it lies in', () => {
    const lies: Record<string, string> = { 甲: '震', 乙: '震', 丙: '離', 丁: '離', 庚: '兌', 辛: '兌', 壬: '坎', 癸: '坎' };
    for (const year of SIXTY) {
      for (const { seat } of yearGodsOf(year)) {
        for (const one of seat.kind === 'pair' ? seat.seats : [seat]) {
          if (one.kind === 'mountain') expect(one.palace.hanzi).toBe(lies[one.stem.hanzi]);
        }
      }
    }
  });
});
