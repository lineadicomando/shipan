import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BRANCHES, STEMS, ganzhiOf } from '../src/ganzhi.js';
import { dayHoursOf, HOUR_MARK_LIST, xishenOf } from '../src/almanac.js';
import {
  DAY_STARS,
  computeDayChart,
  dayStars,
  flownDayGates,
  restPalace,
  restPalaceByTerm,
  shunDayGates,
  taiyiPalace,
  turnedDayGates,
} from '../src/dunjia/rijia.js';
import {
  DEFAULT_OPTIONS,
  computeQimenChart,
  initEphemeris,
  resolveMoment,
  type ChartOptions,
  type Place,
} from '../src/index.js';

/**
 * The day family, held to the one table on the shelf that lays it day by day.
 *
 * 《日家奇門》 (鮮紅草, 1998) prints the sixty days in each half of the year.
 * `rijia/table.tsv` is every block of it that comes back whole from its text
 * layer, kept or dropped on that ground alone, in the table's own simplified
 * characters and its own order of columns.
 */
const COLUMNS = [1, 8, 3, 4, 9, 2, 7, 6];
const SIXTY = Array.from({ length: 60 }, (_, index) => ganzhiOf(index).hanzi);
const GATE_OF: Record<string, string> = {
  休: '休門', 生: '生門', 伤: '傷門', 杜: '杜門', 景: '景門', 死: '死門', 惊: '驚門', 开: '開門',
};
const STAR_OF: Record<string, string> = {
  太乙: '太乙', 摄提: '攝提', 轩辕: '軒轅', 招摇: '招搖', 天符: '天符',
  青龙: '青龍', 咸池: '咸池', 太阴: '太陰', 天乙: '天乙',
};

interface Block {
  label: string;
  yang: boolean;
  day: number;
  gates: string[];
  stars: string[];
}

const BLOCKS: Block[] = readFileSync(new URL('./rijia/table.tsv', import.meta.url), 'utf8')
  .split('\n')
  .filter((line) => line !== '' && !line.startsWith('#'))
  .map((line) => {
    const [label, gates, stars] = line.split('\t') as [string, string, string];
    const day = SIXTY.indexOf(label.slice(1));
    return {
      label,
      yang: label.startsWith('阳'),
      day,
      gates: [...gates].map((gate) => GATE_OF[gate] as string),
      stars: stars.split(' ').map((star) => STAR_OF[star] as string),
    };
  });

const laidGates = (block: Block) => {
  const gates = turnedDayGates(restPalace(block.day, block.yang), block.day);
  return COLUMNS.map((number) => gates[number]?.hanzi);
};
const laidStars = (block: Block) => {
  const stars = dayStars(block.day, block.yang);
  return COLUMNS.map((number) => stars[number]?.hanzi);
};

/**
 * Where the table and the rule part, each read against its neighbours.
 *
 * The three gate blocks are one slip three times: 傷 and 杜 exchanged in the
 * yin blocks of three 辰 days twenty-four days apart, which is one palace's
 * turn copied forward. The three star blocks each have two or four stars out
 * of a series that the block before and the block after both keep.
 */
const GATE_SLIPS = ['阴戊辰', '阴壬辰', '阴丙辰'];
const STAR_SLIPS = ['阴庚辰', '阳癸巳', '阳庚申'];

describe('the day family, against the table of its 120 days', () => {
  it('reads enough of the table to be worth holding to', () => {
    expect(BLOCKS.every((block) => block.day >= 0)).toBe(true);
    expect(BLOCKS.length).toBeGreaterThan(90);
    expect(BLOCKS.filter((block) => block.yang).length).toBeGreaterThan(40);
    expect(BLOCKS.filter((block) => !block.yang).length).toBeGreaterThan(40);
  });

  it('lays the eight gates as every block prints them, three slips apart', () => {
    for (const block of BLOCKS) {
      if (GATE_SLIPS.includes(block.label)) continue;
      expect(laidGates(block), block.label).toEqual(block.gates);
    }
  });

  it('lays the nine stars as every block prints them, three slips apart', () => {
    for (const block of BLOCKS) {
      if (STAR_SLIPS.includes(block.label)) continue;
      expect(laidStars(block), block.label).toEqual(block.stars);
    }
  });

  it('parts from the slips, so that a slip is not quietly a block that agrees', () => {
    for (const block of BLOCKS) {
      if (GATE_SLIPS.includes(block.label)) expect(laidGates(block)).not.toEqual(block.gates);
      if (STAR_SLIPS.includes(block.label)) expect(laidStars(block)).not.toEqual(block.stars);
    }
    // And a gate slip puts 休門 where the rule does: what is out is two cells.
    for (const block of BLOCKS.filter((b) => GATE_SLIPS.includes(b.label))) {
      const printed = COLUMNS[block.gates.indexOf('休門')];
      expect(printed).toBe(restPalace(block.day, block.yang));
    }
  });
});

/**
 * 寶鏡圖's wheels, the forty whose rings are their own day's.
 *
 * `dayGates: shun` and `dayDun: yang` are this table, which states no rule:
 * the gates are held to it whole, and the stars bar the cells two names a dot
 * apart, 太乙 and 天乙, and one wheel, 甲申, that keeps three of its neighbour's.
 */
const WHEELS = readFileSync(new URL('./rijia/baojingtu.tsv', import.meta.url), 'utf8')
  .split('\n')
  .filter((line) => line !== '' && !line.startsWith('#'))
  .map((line) => {
    const [label, , gates, stars, centre] = line.split('\t') as [string, string, string, string, string];
    return { label, day: SIXTY.indexOf(label), gates: [...gates], stars: stars.split(' '), centre };
  });
const WHEEL_SLIPS = ['丙子', '壬午', '甲申', '壬辰', '戊戌', '辛酉'];

describe('the day family, against the sixty wheels of 寶鏡圖', () => {
  it('reads the forty wheels whose rings are their own day', () => {
    expect(WHEELS).toHaveLength(40);
    expect(new Set(WHEELS.map((wheel) => wheel.day)).size).toBe(40);
  });

  it('lays the gates as every wheel prints them, turned with the sun every day', () => {
    for (const wheel of WHEELS) {
      const gates = shunDayGates(restPalace(wheel.day, true));
      expect(COLUMNS.map((number) => gates[number]?.hanzi[0]), wheel.label).toEqual(wheel.gates);
    }
  });

  it('lays the stars as the yang count on every wheel but the slips', () => {
    for (const wheel of WHEELS) {
      const stars = dayStars(wheel.day, true);
      const laid = [...COLUMNS.map((number) => stars[number]?.hanzi), stars[5]?.hanzi];
      const read = [...wheel.stars, wheel.centre];
      if (WHEEL_SLIPS.includes(wheel.label)) expect(laid, wheel.label).not.toEqual(read);
      else expect(laid, wheel.label).toEqual(read);
    }
  });
});

describe('the day family, against what the texts say', () => {
  const day = (hanzi: string) => SIXTY.indexOf(hanzi);

  it('sets 休門 on 坎 for three days and on 坤 for the next three', () => {
    // 「如甲子乙丑丙寅三日于坎宮起休門，丁卯戊辰己巳三日于坤宮起休門」.
    for (const hanzi of ['甲子', '乙丑', '丙寅']) expect(restPalace(day(hanzi), true)).toBe(1);
    for (const hanzi of ['丁卯', '戊辰', '己巳']) expect(restPalace(day(hanzi), true)).toBe(2);
  });

  it('never sets a gate on the centre, and sets all eight', () => {
    for (let index = 0; index < 60; index++) {
      for (const yang of [true, false]) {
        const rest = restPalace(index, yang);
        for (const gates of [flownDayGates(rest), turnedDayGates(rest, index)]) {
          expect(gates[5]).toBeUndefined();
          expect(gates[rest]?.hanzi).toBe('休門');
          expect(new Set(Object.values(gates).map((gate) => gate.id)).size).toBe(8);
        }
      }
    }
  });

  it('sets 太乙 on the six palaces the 訣 names for the six 甲', () => {
    // 「如甲子日，以太乙加艮宮順行；甲戌加離；甲申加坎；甲午加坤；甲辰加震；
    // 甲寅日以太乙加巽宮」.
    const named = { 甲子: 8, 甲戌: 9, 甲申: 1, 甲午: 2, 甲辰: 3, 甲寅: 4 };
    for (const [hanzi, number] of Object.entries(named)) {
      expect(taiyiPalace(day(hanzi), true), hanzi).toBe(number);
    }
  });

  it('begins the yin half at 坤 and runs it back', () => {
    // 「冬至艮宮夏坤地，命起甲子順逆行」.
    expect(taiyiPalace(day('甲子'), false)).toBe(2);
    expect(taiyiPalace(day('乙丑'), false)).toBe(1);
    expect(taiyiPalace(day('丙寅'), false)).toBe(9);
  });

  it('lays nine stars on nine palaces, the centre one of them', () => {
    for (let index = 0; index < 60; index++) {
      for (const yang of [true, false]) {
        const stars = dayStars(index, yang);
        expect(new Set(Object.values(stars).map((star) => star.id)).size).toBe(DAY_STARS.length);
        expect(stars[5]).toBeDefined();
      }
    }
  });

  it('mirrors the two halves of the year: a day’s two palaces sum to ten', () => {
    for (let index = 0; index < 60; index++) {
      expect(restPalace(index, true) + restPalace(index, false)).toBe(10);
      expect(taiyiPalace(index, true) + taiyiPalace(index, false)).toBe(10);
    }
  });
});

/**
 * 八門三奇出行定局, 《金函玉鏡》卷十八 p. 370, read on the plate: a row to each
 * palace 休門 stands in, the days that row serves and where every gate is.
 *
 * Where the gates stand is the plate's, row for row. The days are the count's:
 * the plate's own lists carry five slips — 癸巳 for 癸丑, 辛巳 for 辛卯, 乙卯 for
 * 己卯 among them — which `docs/sources.md` names one by one.
 */
const DINGJU: [string[], string][] = [
  [['甲子', '乙丑', '丙寅', '戊子', '己丑', '庚寅', '壬子', '癸丑', '甲寅'], '休坎死坤傷震杜巽開乾驚兌生艮景離'],
  [['丁卯', '戊辰', '己巳', '辛卯', '壬辰', '癸巳', '乙卯', '丙辰', '丁巳'], '休坤死震傷巽杜乾開兌驚艮生離景坎'],
  [['庚午', '辛未', '壬申', '甲午', '乙未', '丙申', '戊午', '己未', '庚申'], '休震死巽傷乾杜兌開艮驚離生坎景坤'],
  [['癸酉', '甲戌', '乙亥', '丁酉', '戊戌', '己亥', '辛酉', '壬戌', '癸亥'], '休巽死乾傷兌杜艮開離驚坎生坤景震'],
  [['丙子', '丁丑', '戊寅', '庚子', '辛丑', '壬寅'], '休乾死兌傷艮杜離開坎驚坤生震景巽'],
  [['己卯', '庚辰', '辛巳', '癸卯', '甲辰', '乙巳'], '休兌死艮傷離杜坎開坤驚震生巽景乾'],
  [['壬午', '癸未', '甲申', '丙午', '丁未', '戊申'], '休艮死離傷坎杜坤開震驚巽生乾景兌'],
  [['乙酉', '丙戌', '丁亥', '己酉', '庚戌', '辛亥'], '休離死坎傷坤杜震開巽驚乾生兌景艮'],
];
const TRIGRAM: Record<string, number> = { 坎: 1, 坤: 2, 震: 3, 巽: 4, 乾: 6, 兌: 7, 艮: 8, 離: 9 };

describe('the day family’s gates flown, against the 定局', () => {
  it('serves all sixty days, each once', () => {
    const days = DINGJU.flatMap(([served]) => served);
    expect(new Set(days).size).toBe(60);
    expect(days.every((hanzi) => SIXTY.includes(hanzi))).toBe(true);
  });

  it('puts every gate where its row does, on every day the row serves', () => {
    for (const [served, row] of DINGJU) {
      const printed = Object.fromEntries(
        (row.match(/../g) as string[]).map((pair) => [TRIGRAM[pair[1] as string], `${pair[0]}門`]),
      );
      for (const hanzi of served) {
        const gates = flownDayGates(restPalace(SIXTY.indexOf(hanzi), true));
        const laid = Object.fromEntries(Object.entries(gates).map(([n, gate]) => [n, gate.hanzi]));
        expect(laid, hanzi).toEqual(printed);
      }
    }
  });

  it('parts from the table on the first day both lay with 休門 off 坎', () => {
    const day = SIXTY.indexOf('丁卯');
    const rest = restPalace(day, true);
    expect(flownDayGates(rest)[3]?.hanzi).toBe('死門');
    expect(turnedDayGates(rest, day)[3]?.hanzi).not.toBe('死門');
  });
});

describe('the board of a day', () => {
  const context = initEphemeris();
  const BEIJING: Place = { latitude: 39.9075, longitude: 116.3972, timezone: 'Asia/Shanghai' };
  const DAY: ChartOptions = {
    ...DEFAULT_OPTIONS,
    system: 'rijia',
    trueSolarTime: false,
    dayBoundary: 'midnight',
  };
  const lay = (date: string, time: string, moved: Partial<ChartOptions> = {}) => {
    const options = { ...DAY, ...moved };
    return computeDayChart(
      resolveMoment({ date, time, timezone: 'Asia/Shanghai' }, BEIJING, options, context),
      options,
    );
  };

  it('is laid off the day and the term, and the hour moves nothing', () => {
    const morning = lay('2024-01-01', '04:30');
    const evening = lay('2024-01-01', '20:30');
    expect(morning.moment.pillars.day.hanzi).toBe('甲子');
    expect(morning.yang).toBe(true);
    expect(morning.rest.number).toBe(1);
    expect(morning.taiyi.number).toBe(8);
    const seats = (board: typeof morning) =>
      board.palaces.map((seat) => [seat.gate?.id, seat.star.id]);
    expect(seats(evening)).toEqual(seats(morning));
  });

  it('gives the centre a star and no gate', () => {
    const board = lay('2024-01-01', '12:00');
    expect(board.palaces).toHaveLength(9);
    const centre = board.palaces.find((seat) => seat.palace.number === 5)!;
    expect(centre.gate).toBeUndefined();
    expect(centre.star.hanzi).toBe('咸池');
  });

  it('runs the stars back after 夏至 and leaves the flown gates as they were', () => {
    const board = lay('2024-08-28', '12:00');
    expect(board.moment.pillars.day.hanzi).toBe('甲子');
    expect(board.yang).toBe(false);
    expect(board.taiyi.number).toBe(2);
    expect(board.rest.number).toBe(1);
    // The table's reading mirrors the gates as well.
    expect(lay('2024-08-28', '12:00', { dayGates: 'zhuan' }).rest.number).toBe(9);
  });

  it('lays the yang count all year under dayDun: yang, as 寶鏡圖 prints its days', () => {
    // 甲子 on 2024-08-28 is in the yin half; under `yang` it is the yang 甲子.
    const yin = lay('2024-08-28', '12:00');
    const yang = lay('2024-08-28', '12:00', { dayDun: 'yang', dayGates: 'shun' });
    const january = lay('2024-01-01', '12:00', { dayGates: 'shun' });
    expect(yin.yang).toBe(false);
    expect(yang.yang).toBe(true);
    const seats = (board: typeof yang) => board.palaces.map((seat) => [seat.gate?.id, seat.star.id]);
    expect(seats(yang)).toEqual(seats(january));
    expect(seats(yang)).not.toEqual(seats(yin));
  });

  it('carries the options that laid it', () => {
    expect(lay('2024-01-01', '12:00').options).toMatchObject({ system: 'rijia', dayGates: 'fei' });
  });

  it('lays the 統宗’s 附日奇門起例 under dayDun: yang, in the yin half as well', () => {
    // 「其起九星八門之法，不必復分陰遁陽遁。凡甲子日天蓬起艮八宮…乙丑日天蓬起離九…
    // 甲子日休門起坎一，三日順轉一宮，不入中五」: 2024-08-28 is a 甲子 after 夏至.
    const jiazi = lay('2024-08-28', '12:00', { dayDun: 'yang' });
    const yichou = lay('2024-08-29', '12:00', { dayDun: 'yang' });
    expect(jiazi.moment.pillars.day.hanzi).toBe('甲子');
    expect(yichou.moment.pillars.day.hanzi).toBe('乙丑');
    expect([jiazi.taiyi.number, yichou.taiyi.number]).toEqual([8, 9]);
    expect([jiazi.rest.number, yichou.rest.number]).toEqual([1, 1]);
    expect(lay('2024-08-31', '12:00', { dayDun: 'yang' }).rest.number).toBe(2);
  });

  it('opens 休門 by four terms under dayRest: siqi, as the six verses name its palaces', () => {
    // 大八門逐日出行訣, 金函玉鏡 卷十八 pp. 372–373, and its copy in 遁甲集成
    // 第三冊: the palaces of 甲子, 丁卯, 庚午, 癸酉, 丙子, 己卯, 壬午 and 乙酉.
    const SEAT: Record<string, number> = { 坎: 1, 坤: 2, 震: 3, 巽: 4, 乾: 6, 兌: 7, 艮: 8, 離: 9 };
    const VERSES: Record<string, string> = {
      'dongzhi xiaohan dahan lichun': '坎坤震巽乾兌艮離',
      'yushui jingzhe chunfen qingming': '兌艮離坎坤震巽乾',
      'guyu lixia xiaoman mangzhong': '巽乾兌艮離坎坤震',
      'xiazhi xiaoshu dashu liqiu': '離坎坤震巽乾兌艮',
      'chushu bailu qiufen hanlu': '震巽乾兌艮離坎坤',
      'shuangjiang lidong xiaoxue daxue': '乾兌艮離坎坤震巽',
    };
    for (const [terms, verse] of Object.entries(VERSES)) {
      for (const term of terms.split(' ')) {
        for (let day = 0; day < 60; day += 1) {
          const named = SEAT[verse[Math.floor(day / 3) % 8] as string];
          expect(restPalaceByTerm(day, term), `${term} ${day}`).toBe(named);
        }
      }
    }
  });

  it('moves the marks of the hours and nothing else under xishenHour: wushu', () => {
    const one = lay('2024-08-28', '12:00');
    const all = lay('2024-08-28', '12:00', { xishenHour: 'wushu' });
    expect(all.xishen).toEqual(one.xishen);
    expect(all.palaces).toEqual(one.palaces);
    expect(all.hours).not.toEqual(one.hours);
  });

  it('moves the gates alone under dayRest: siqi', () => {
    // 2024-08-28 is a 甲子 under 處暑: 「甲戊壬子居震」.
    const kan = lay('2024-08-28', '12:00');
    const siqi = lay('2024-08-28', '12:00', { dayRest: 'siqi' });
    expect(siqi.moment.solarTerm.term.id).toBe('chushu');
    expect([kan.rest.number, siqi.rest.number]).toEqual([1, 3]);
    expect(siqi.palaces.map((seat) => seat.star.id)).toEqual(kan.palaces.map((seat) => seat.star.id));
    expect(siqi.palaces.find((seat) => seat.gate?.id === 'xiumen')?.palace.number).toBe(3);
    // Forward in the yin half under a turned reading as well, and undivided stars do not move it.
    expect(lay('2024-08-31', '12:00', { dayRest: 'siqi', dayGates: 'zhuan' }).rest.number).toBe(4);
    expect(lay('2024-08-28', '12:00', { dayRest: 'siqi', dayDun: 'yang' }).rest.number).toBe(3);
  });

  it('is not what the hour board’s function answers, nor the other way about', () => {
    const moment = resolveMoment(
      { date: '2024-01-01', time: '12:00', timezone: 'Asia/Shanghai' },
      BEIJING,
      DAY,
      context,
    );
    expect(() => computeQimenChart(moment, DAY)).toThrowError(
      expect.objectContaining({ code: 'FAMILY_WANTED' }),
    );
    expect(() => computeDayChart(moment, { ...DAY, system: 'shijia' })).toThrowError(
      expect.objectContaining({ code: 'FAMILY_WANTED' }),
    );
  });
});

/**
 * The twelve hours beside the board, held to the same table's 吉凶時 column
 * and to 《協紀辨方書》卷七, which is where each of them is stated.
 */
const GOD_OF: Record<string, string> = {
  青龙: '青龍', 明堂: '明堂', 天刑: '天刑', 朱雀: '朱雀', 金匮: '金匱', 天德: '寶光',
  白虎: '白虎', 玉堂: '玉堂', 天牢: '天牢', 玄武: '玄武', 司命: '司命', 勾陈: '勾陳',
};
const MARK_OF: Record<string, string> = { 贵人: 'guiren', 截空: 'jielu', 五不遇: 'wubuyu' };
const FLAGGED = new Set(Object.values(MARK_OF));

const HOUR_ROWS = readFileSync(new URL('./rijia/hours.tsv', import.meta.url), 'utf8')
  .split('\n')
  .filter((line) => line !== '' && !line.startsWith('#'))
  .map((line) => {
    const [label, hours] = line.split('\t') as [string, string];
    return {
      label,
      day: SIXTY.indexOf(label),
      hours: hours.split(' ').map((hour) => {
        const [god, ...marks] = hour.split('+') as [string, ...string[]];
        return { god: GOD_OF[god] as string, marks: marks.map((mark) => MARK_OF[mark] as string).sort() };
      }),
    };
  });

/** What the table flags, which leaves 喜神 to its own column and the rest unsaid. */
const laidHours = (day: number) =>
  dayHoursOf(ganzhiOf(day), 'wuhu').map((hour) => ({
    god: hour.god.hanzi,
    marks: hour.marks.map((mark) => mark.id).filter((id) => FLAGGED.has(id)).sort(),
  }));

/**
 * Days whose column parts from the rule, named so that a day held out is a day
 * somebody looked at. Six have a flag dropped that the same column prints on
 * another day of the same stem; 己巳 carries the noble of 甲子, the day whose
 * hour stems it shares.
 */
const HOUR_SLIPS = ['丙寅', '戊辰', '己巳', '癸未', '甲午', '丁巳', '己未'];

/**
 * And the 庚 days part by school and not by slip: the column seats 庚's noble
 * with 辛's, on 寅 and 午, where every text on the shelf seats it with 甲's and
 * 戊's, on 丑 and 未. They are held to the rule with the noble left out.
 */
const without = (marks: string[][]): string[][] =>
  marks.map((hour) => hour.filter((mark) => mark !== 'guiren'));

describe('the twelve hours of a day', () => {
  it('reads enough of the column to be worth holding to', () => {
    expect(HOUR_ROWS.every((row) => row.day >= 0 && row.hours.length === 12)).toBe(true);
    expect(HOUR_ROWS.length).toBeGreaterThan(35);
  });

  it('seats the twelve gods on the hours as every day of the column prints them', () => {
    for (const row of HOUR_ROWS) {
      expect(laidHours(row.day).map((hour) => hour.god), row.label).toEqual(
        row.hours.map((hour) => hour.god),
      );
    }
  });

  it('flags the hours as the column does, the slips apart', () => {
    for (const row of HOUR_ROWS) {
      if (HOUR_SLIPS.includes(row.label)) continue;
      const laid = laidHours(row.day).map((hour) => hour.marks);
      const printed = row.hours.map((hour) => hour.marks);
      if (row.label.startsWith('庚')) expect(without(laid), row.label).toEqual(without(printed));
      else expect(laid, row.label).toEqual(printed);
    }
  });

  it('parts from the column on 庚, whose noble it seats with 辛\'s', () => {
    const geng = HOUR_ROWS.filter((row) => row.label.startsWith('庚'));
    expect(geng.length).toBeGreaterThan(2);
    for (const row of geng) {
      const noble = row.hours.flatMap((hour, branch) => (hour.marks.includes('guiren') ? [branch] : []));
      expect(noble.every((branch) => branch === 2 || branch === 6), row.label).toBe(true);
    }
    expect(hoursWith('庚', 'guiren')).toBe('丑未');
  });

  it('parts from the slips', () => {
    for (const row of HOUR_ROWS) {
      if (!HOUR_SLIPS.includes(row.label)) continue;
      expect(laidHours(row.day).map((hour) => hour.marks)).not.toEqual(
        row.hours.map((hour) => hour.marks),
      );
    }
  });

  const hoursWith = (stem: string, mark: string, rule: 'wuhu' | 'wushu' = 'wuhu'): string =>
    dayHoursOf(ganzhiOf(STEMS.findIndex((s) => s.hanzi === stem)), rule)
      .filter((hour) => hour.marks.some((m) => m.id === mark))
      .map((hour) => hour.ganzhi.branch.hanzi)
      .join('');

  it('cuts the road where the 歷例 does: 戊癸日子丑戌亥時', () => {
    const stated: Record<string, string> = {
      甲: '申酉', 己: '申酉', 乙: '午未', 庚: '午未', 丙: '辰巳', 辛: '辰巳',
      丁: '寅卯', 壬: '寅卯', 戊: '子丑戌亥', 癸: '子丑戌亥',
    };
    for (const [stem, hours] of Object.entries(stated)) {
      expect(hoursWith(stem, 'jielu'), stem).toBe(hours);
    }
  });

  it('seats the noble on both branches of the 協紀\'s 起例, 陽貴 and 陰貴', () => {
    // Read off the two tables of 卷七, stem by stem from 甲.
    const yang = '未申酉亥丑子丑寅卯巳';
    const yin = '丑子亥酉未申未午巳卯';
    STEMS.forEach((stem, index) => {
      const seats = [yang[index], yin[index]]
        .map((hanzi) => BRANCHES.findIndex((branch) => branch.hanzi === hanzi))
        .sort((a, b) => a - b)
        .map((branch) => BRANCHES[branch]?.hanzi)
        .join('');
      expect(hoursWith(stem.hanzi, 'guiren'), stem.hanzi).toBe(seats);
    });
  });

  it('puts 喜神 where the entry does, bearing and hour', () => {
    const stated = ['艮寅', '乾戌', '坤申', '離午', '巽辰'];
    STEMS.forEach((stem, index) => {
      const xishen = xishenOf(stem);
      expect(xishen.palace.hanzi + xishen.hour.hanzi, stem.hanzi).toBe(stated[index % 5]);
      // 「喜神者見丙也」, counted from 寅 by the month's rule and not from 子.
      expect(hoursWith(stem.hanzi, 'xishen')).toBe(xishen.hour.hanzi);
    });
  });

  it('marks 喜神 on every hour of 丙 or 丁 under xishenHour: wushu', () => {
    // 「以五鼠遁取日干遁支…得丙丁則為喜神」, worked by hand from each day's 子 hour.
    const stated: Record<string, string> = {
      甲: '寅卯', 己: '寅卯', 乙: '子丑戌亥', 庚: '子丑戌亥', 丙: '申酉', 辛: '申酉',
      丁: '午未', 壬: '午未', 戊: '辰巳', 癸: '辰巳',
    };
    for (const [stem, hours] of Object.entries(stated)) {
      expect(hoursWith(stem, 'xishen', 'wushu'), stem).toBe(hours);
      for (const mark of ['guiren', 'jielu', 'wubuyu']) {
        expect(hoursWith(stem, mark, 'wushu'), stem).toBe(hoursWith(stem, mark));
      }
    }
  });

  it('carries the hours on the board of the day', () => {
    const hours = dayHoursOf(ganzhiOf(0), 'wuhu');
    expect(hours.map((hour) => hour.ganzhi.hanzi).slice(0, 3)).toEqual(['甲子', '乙丑', '丙寅']);
    expect(hours[6]?.marks.map((mark) => mark.id)).toEqual(['ripo', 'wubuyu']);
  });

  it('gives a fortune to a mark where its entry does, and to no other', () => {
    const said = Object.fromEntries(HOUR_MARK_LIST.map(({ hanzi, valence }) => [hanzi, valence?.hanzi]));
    expect(said).toEqual({
      // 「定為吉時」; 「建合則吉，而破刑害則凶也」; 「則為凶時」.
      日祿: '吉', 日建: '吉', 日合: '吉', 日破: '凶', 日刑: '凶', 日害: '凶', 五不遇時: '凶',
      // 「未可盡以為凶」, and 「何截之有」.
      旬中空亡: undefined, 截路空亡: undefined,
      天乙貴人: undefined, 天官貴人: undefined, 福星貴人: undefined, 喜神: undefined,
    });
  });
});
