import { describe, expect, it } from 'vitest';
import {
  dayGodOf,
  dayHoursOf,
  monthGodsOf,
  officerOf,
  shenshaOf,
  yearGodsOf,
  type MonthGodSeat,
  type YearGodSeat,
} from '../src/almanac.js';
import { BRANCHES, ganzhiOf, type Branch, type Ganzhi } from '../src/ganzhi.js';

/**
 * The 立成 of 《欽定協紀辨方書》 卷九, read on the plate of the 內府 print on
 * 2026-12-29 and laid beside the engine cell by cell.
 *
 * The engine's tables were written from the entries of 卷三 to 卷七. These are
 * the same quantities tabulated by the same book, a column to a god, so a cell
 * that was miscopied, or an entry misprinted, parts the two. Every string runs
 * down its column: the years from 甲 or from 子, the months from 正月, the days
 * from 甲 or from 子. A space is a cell the plate leaves empty.
 */

const MONTHS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1].map((i) => BRANCHES[i] as Branch);
const SIXTY = Array.from({ length: 60 }, (_, i) => ganzhiOf(i)) as Ganzhi[];

const cells = (column: string | readonly string[]): readonly string[] =>
  typeof column === 'string' ? (column.includes(',') ? column.split(',') : [...column]) : column;
const sorted = (hanzi: string): string =>
  BRANCHES.map((b) => b.hanzi).filter((b) => hanzi.includes(b)).join('');

const seatOf = (seat: YearGodSeat | MonthGodSeat | undefined): string => {
  if (!seat) return ' ';
  if (seat.kind === 'branch') return seat.branch.hanzi;
  if (seat.kind === 'stem') return seat.stem.hanzi;
  if (seat.kind === 'trigram') return seat.trigram.hanzi;
  if (seat.kind === 'mountain') return seat.stem.hanzi;
  if (seat.kind === 'pair') return seat.seats.map(seatOf).join('');
  return sorted(seat.branches.map((b) => b.hanzi).join(''));
};

describe('the 立成 of 協紀 卷九, on the plate', () => {
  it('seats every year god on the cell its column prints', () => {
    const byStem: Record<string, string> = {
      歲德: '甲庚丙壬戊甲庚丙壬戊',
      歲德合: '己乙辛丁癸己乙辛丁癸',
      歲祿: '寅卯巳午巳午申酉亥子',
      浮天空亡: '離壬,坎癸,巽辛,震庚,坤乙,乾甲,兌丁,艮丙,乾甲,坤乙',
      陰府太歲: '艮巽,兌乾,坎坤,乾離,坤震,艮巽,兌乾,坎坤,乾離,坤震',
      破敗五鬼: '巽艮坤震離坎兌乾巽艮',
      金神: '午未申酉,辰巳,子丑寅卯午未,寅卯戌亥,子丑申酉,午未申酉,辰巳,子丑寅卯午未,寅卯戌亥,子丑申酉',
    };
    const byBranch: Record<string, string> = {
      奏書: '乾乾艮艮艮巽巽巽坤坤坤乾', 博士: '巽巽坤坤坤乾乾乾艮艮艮巽',
      力士: '艮艮巽巽巽坤坤坤乾乾乾艮', 蠶室: '坤坤乾乾乾艮艮艮巽巽巽坤',
      大將軍: '酉酉子子子卯卯卯午午午酉', 太歲: '子丑寅卯辰巳午未申酉戌亥',
      喪門: '寅卯辰巳午未申酉戌亥子丑', 歲枝德: '巳午未申酉戌亥子丑寅卯辰',
      死符: '巳午未申酉戌亥子丑寅卯辰', 小耗: '巳午未申酉戌亥子丑寅卯辰',
      歲破: '午未申酉戌亥子丑寅卯辰巳', 大耗: '午未申酉戌亥子丑寅卯辰巳',
      白虎: '申酉戌亥子丑寅卯辰巳午未', 弔客: '戌亥子丑寅卯辰巳午未申酉',
      太陰: '戌亥子丑寅卯辰巳午未申酉', 病符: '亥子丑寅卯辰巳午未申酉戌',
      劫煞: '巳寅亥申巳寅亥申巳寅亥申', 災煞: '午卯子酉午卯子酉午卯子酉',
      歲煞: '未辰丑戌未辰丑戌未辰丑戌', 大煞: '子酉午卯子酉午卯子酉午卯',
      天官符: '亥申巳寅亥申巳寅亥申巳寅', 灸退: '卯子酉午卯子酉午卯子酉午',
      巡山羅睺: '癸艮甲乙巽丙丁坤庚辛乾壬', 獨火: '艮震震坎巽巽兌離離坤乾乾',
      黃幡: '辰丑戌未辰丑戌未辰丑戌未', 豹尾: '戌未辰丑戌未辰丑戌未辰丑',
    };
    for (const year of SIXTY) {
      for (const god of yearGodsOf(year)) {
        const stem = byStem[god.hanzi];
        const printed = stem
          ? cells(stem)[year.stem.index]
          : cells(byBranch[god.hanzi] as string)[year.branch.index];
        expect(seatOf(god.seat), `${god.hanzi} ${year.hanzi}`).toBe(printed);
      }
    }
  });

  it('seats the four virtues of each month, 天德合 empty in the four 仲', () => {
    const printed: Record<string, string> = {
      天德: '丁坤壬辛乾甲癸艮丙乙巽庚', 天德合: '壬 丁丙 己戊 辛庚 乙',
      月德: '丙甲壬庚丙甲壬庚丙甲壬庚', 月德合: '辛己丁乙辛己丁乙辛己丁乙',
    };
    MONTHS.forEach((month, m) => {
      for (const god of monthGodsOf(month, SIXTY[0] as Ganzhi)) {
        expect(seatOf(god.seat), `${god.hanzi} ${month.hanzi}`).toBe(printed[god.hanzi]?.[m]);
      }
    });
  });

  it('gives each 神煞 its days, all sixty of each month', () => {
    const season = (four: readonly string[]): string[] =>
      MONTHS.map((_, m) => four[Math.floor(m / 3)] as string);
    const every = (branches: string): string[] => MONTHS.map(() => branches);
    const branches: Record<string, string | readonly string[]> = {
      三合: '午戌,未亥,子申,丑酉,寅戌,卯亥,子辰,丑巳,寅午,卯未,辰申,巳酉',
      臨日: '午亥申丑戌卯子巳寅未辰酉', 月煞: '丑戌未辰丑戌未辰丑戌未辰',
      大時: '卯子酉午卯子酉午卯子酉午', 遊禍: '巳寅亥申巳寅亥申巳寅亥申',
      天吏: '酉午卯子酉午卯子酉午卯子', 九空: '辰丑戌未辰丑戌未辰丑戌未',
      土符: '丑巳酉寅午戌卯未亥辰申子', 陽德: '戌子寅辰午申戌子寅辰午申',
      隂德: '酉未巳卯丑亥酉未巳卯丑亥', 天馬: '午申戌子寅辰午申戌子寅辰',
      兵禁: '寅子戌申午辰寅子戌申午辰', 歸忌: '丑寅子丑寅子丑寅子丑寅子',
      要安: '寅申卯酉辰戌巳亥午子未丑', 金堂: '辰戌巳亥午子未丑申寅酉卯',
      普護: '申寅酉卯戌辰亥巳子午丑未', 聖心: '亥巳子午丑未寅申卯酉辰戌',
      續世: '丑未寅申卯酉辰戌巳亥午子', 六合: '亥戌酉申未午巳辰卯寅丑子',
      天倉: '寅丑子亥戌酉申未午巳辰卯', 月害: '巳辰卯寅丑子亥戌酉申未午',
      解神: '申申戌戌子子寅寅辰辰午午',
      五虛: season(['巳酉丑', '申子辰', '亥卯未', '寅午戌']),
      五合: every('寅卯'), 五離: every('申酉'),
    };
    const stems: Record<string, readonly string[]> = { 四相: season(['丙丁', '戊己', '壬癸', '甲乙']) };
    const pillars: Record<string, readonly string[]> = {
      天赦: season(['戊寅', '甲午', '戊申', '甲子']),
      地囊: ['庚子庚午', '乙未癸丑', '甲子壬午', '己卯己酉', '甲辰壬戌', '丙辰丙戌',
        '丁巳丁亥', '丙寅丙申', '辛丑辛未', '戊寅戊申', '辛卯辛酉', '乙卯癸酉'],
    };
    MONTHS.forEach((month, m) => {
      for (const day of SIXTY) {
        for (const god of shenshaOf(month, day)) {
          if (god.id === 'sijue' || god.id === 'sili') continue;
          const label = `${god.hanzi} ${month.hanzi}月 ${day.hanzi}`;
          const byBranch = branches[god.hanzi];
          const printed = byBranch
            ? cells(byBranch)[m]?.includes(day.branch.hanzi)
            : (stems[god.hanzi]?.[m]?.includes(day.stem.hanzi) ??
              pillars[god.hanzi]?.[m]?.match(/../gu)?.includes(day.hanzi));
          expect(god.onDay, label).toBe(printed);
        }
      }
    });
  });

  it('runs the officers and the twelve gods down the months and the days', () => {
    // The months' table prints 天德 where the hours' prints 寶光: one god.
    const byMonth: Record<string, string> = {
      青龍: '子寅辰午申戌子寅辰午申戌', 明堂: '丑卯巳未酉亥丑卯巳未酉亥',
      天刑: '寅辰午申戌子寅辰午申戌子', 朱雀: '卯巳未酉亥丑卯巳未酉亥丑',
      金匱: '辰午申戌子寅辰午申戌子寅', 寶光: '巳未酉亥丑卯巳未酉亥丑卯',
      白虎: '午申戌子寅辰午申戌子寅辰', 玉堂: '未酉亥丑卯巳未酉亥丑卯巳',
      天牢: '申戌子寅辰午申戌子寅辰午', 玄武: '酉亥丑卯巳未酉亥丑卯巳未',
      司命: '戌子寅辰午申戌子寅辰午申', 勾陳: '亥丑卯巳未酉亥丑卯巳未酉',
    };
    const officers = '建除滿平定執破危成收開閉';
    const first = '寅卯辰巳午未申酉戌亥子丑';
    MONTHS.forEach((month, m) => {
      for (const day of BRANCHES) {
        const god = dayGodOf(month, day).hanzi;
        expect(byMonth[god]?.[m], `${god} ${month.hanzi}月`).toBe(day.hanzi);
        const officer = officers.indexOf(officerOf(month, day).hanzi);
        expect(first[(officer + m) % 12]).toBe(day.hanzi);
      }
    });
  });

  it('gives the hours of a day their gods and their marks', () => {
    const gods: Record<string, string> = {
      青龍: '申戌子寅辰午申戌子寅辰午', 明堂: '酉亥丑卯巳未酉亥丑卯巳未',
      天刑: '戌子寅辰午申戌子寅辰午申', 朱雀: '亥丑卯巳未酉亥丑卯巳未酉',
      金匱: '子寅辰午申戌子寅辰午申戌', 寶光: '丑卯巳未酉亥丑卯巳未酉亥',
      白虎: '寅辰午申戌子寅辰午申戌子', 玉堂: '卯巳未酉亥丑卯巳未酉亥丑',
      天牢: '辰午申戌子寅辰午申戌子寅', 玄武: '巳未酉亥丑卯巳未酉亥丑卯',
      司命: '午申戌子寅辰午申戌子寅辰', 勾陳: '未酉亥丑卯巳未酉亥丑卯巳',
    };
    // 五不遇時 has two hours on 己 and 庚, and 路空 four on 戊 and 癸.
    const marks: Record<string, string> = {
      guiren: '未丑,申子,酉亥,亥酉,丑未,子申,丑未,寅午,卯巳,巳卯',
      xishen: '寅戌申午辰寅戌申午辰',
      wubuyu: '午,巳,辰,卯,寅,丑亥,子戌,酉,申,未',
      jielu: '申酉,午未,辰巳,寅卯,子丑戌亥,申酉,午未,辰巳,寅卯,子丑戌亥',
      rilu: '寅卯巳午巳午申酉亥子',
      tianguan: '酉,申,子,亥,卯,寅,午,巳,未丑,辰戌',
      fuxing: '寅,丑亥,子戌,酉,申,未,午,巳,辰,卯',
    };
    // 「時神從日支起者」, from 子, and 「時神隨日六旬者」, a cell to a decade.
    const byBranch: Record<string, string> = {
      rijian: '子丑寅卯辰巳午未申酉戌亥', rihe: '丑子亥戌酉申未午巳辰卯寅',
      ripo: '午未申酉戌亥子丑寅卯辰巳', rihai: '未午巳辰卯寅丑子亥戌酉申',
      rixing: '卯戌巳子辰申午丑寅酉未亥',
    };
    const xunkong = ['戌亥', '申酉', '午未', '辰巳', '寅卯', '子丑'];
    for (const day of SIXTY) {
      const { stem } = day;
      for (const hour of dayHoursOf(day, 'wuhu')) {
        const at = hour.ganzhi.branch.hanzi;
        expect(gods[hour.god.hanzi]?.[day.branch.index], `${hour.god.hanzi} ${day.hanzi}`).toBe(at);
        for (const [id, column] of Object.entries(marks)) {
          expect(hour.marks.some((mark) => mark.id === id), `${id} ${day.hanzi} ${at}`).toBe(
            cells(column)[stem.index]?.includes(at),
          );
        }
        const has = (id: string): boolean => hour.marks.some((mark) => mark.id === id);
        for (const [id, column] of Object.entries(byBranch)) {
          expect(has(id), `${id} ${day.hanzi} ${at}`).toBe(column[day.branch.index] === at);
        }
        expect(has('xunkong'), `旬空 ${day.hanzi} ${at}`).toBe(
          xunkong[Math.floor(day.index / 10)]?.includes(at),
        );
      }
    }
  });
});
