import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { translate } from '@shipan/i18n';
import { DECLARED_FLAGS, HELP, flagOf, run } from '../src/cli.js';
import { PARAMETERS, implementedValues } from '../src/parameters.js';

/**
 * The CLI is a surface, so it is tested as one: what it writes, what it
 * returns, and whether it translates. The calculations underneath have their
 * own tests and are not repeated here.
 */
let out: string;
let err: string;
let writeOut: typeof process.stdout.write;
let writeErr: typeof process.stderr.write;

beforeEach(() => {
  out = '';
  err = '';
  writeOut = process.stdout.write.bind(process.stdout);
  writeErr = process.stderr.write.bind(process.stderr);
  process.stdout.write = ((chunk: string) => {
    out += chunk;
    return true;
  }) as typeof process.stdout.write;
  process.stderr.write = ((chunk: string) => {
    err += chunk;
    return true;
  }) as typeof process.stderr.write;
});

afterEach(() => {
  process.stdout.write = writeOut;
  process.stderr.write = writeErr;
});

/** Fixed input, so that nothing here depends on the day it runs. */
const MOMENT = [
  '--date', '2024-06-15',
  '--time', '14:00',
  '--tz', 'Asia/Shanghai',
  '--lon', '116.4',
  '--no-true-solar',
  '--day-boundary', 'midnight',
];

describe('qimen', () => {
  it('prints the ju, the chief and the nine palaces', async () => {
    // 茅山, because 陽遁九局 is the verified reading of this instant and the
    // chart it names is the one `dunjia.test.ts` checked cell by cell.
    expect(await run(['qimen', ...MOMENT, '--method', 'maoshan', '--lang', 'en'])).toBe(0);

    expect(out).toContain('yang dun 9');
    // Nine palaces, each named in the reader's language and each still
    // carrying its trigram.
    for (const direction of ['north', 'southwest', 'east', 'southeast', 'centre']) {
      expect(out).toContain(direction);
    }
    for (const trigram of ['坎', '坤', '震', '巽', '中', '乾', '兌', '艮', '離']) {
      expect(out).toContain(trigram);
    }
  });

  it("prints the almanac's officer beside the pillars", async () => {
    // 曆注, a line and not a section: the page dunjia was read against, with
    // its own ganzhi because it turns on 120°E and not on the chart's zone.
    await run(['qimen', ...MOMENT, '--lang', 'en']);

    expect(out).toContain('Day officer');
    expect(out).toContain('定 dìng settle');
    expect(out).toContain('庚戌');
  });

  it('says which method it used', async () => {
    await run(['qimen', ...MOMENT, '--lang', 'en']);

    expect(out).toContain('拆補 chāibǔ');
  });

  it('casts by the method it is asked for', async () => {
    // The same instant under the two methods: the readings differ, and the
    // zhirun chart says which term its ju was taken from.
    await run(['qimen', ...MOMENT, '--method', 'zhirun', '--lang', 'en']);

    expect(out).toContain('置閏 zhìrùn');
    expect(out).not.toContain('拆補');
  });

  it('refuses a method it has never heard of', async () => {
    const code = await run(['qimen', ...MOMENT, '--method', 'zhirn', '--lang', 'en']);

    expect(code).toBe(2);
    expect(err).toContain('zhirn');
  });

  it('casts 茅山 when asked, and it parts from the default', async () => {
    // 1999-01-06 stands in the middle of a futou stretch and in the first
    // five days of Xiaohan, so the two methods part company: 拆補 has the day
    // already carried to the middle yuan, 茅山 counts from the term's instant
    // and is still in the upper.
    const at = ['--date', '1999-01-06', '--time', '12:00', '--tz', 'Asia/Shanghai',
                '--no-true-solar', '--lang', 'en'];

    await run(['qimen', ...at]);
    expect(out).toContain('middle yuan');

    out = '';
    await run(['qimen', ...at, '--method', 'maoshan']);
    expect(out).toContain('upper yuan');
    expect(out).toContain('茅山');
  });

  it('refuses a day boundary it has never heard of', async () => {
    // Strict like the other two, and for a sharper reason: nothing printed
    // says which boundary was read, so a fallback would move the day pillar
    // of the 23:00 hour with nothing on the page to show for it.
    const code = await run(['qimen', ...MOMENT, '--day-boundary', 'midnght', '--lang', 'en']);

    expect(code).toBe(2);
    expect(err).toContain('midnght');
  });

  it('no longer takes a --yuan, which named a method', async () => {
    // It offered `term`, and `term` was 茅山 declared as a divergence inside
    // 拆補. Retired rather than aliased: two ways of naming one school is the
    // condition the mistake grew in.
    // → `docs/history/40-the-default-was-maoshan.md`
    const code = await run(['qimen', ...MOMENT, '--yuan', 'futou', '--lang', 'en']);

    expect(code).toBe(2);
    expect(err).toContain('--yuan');
  });
});

describe('the year a board counts, and the year the pillars are cut at', () => {
  /**
   * Two questions that were one word, and the word reached 太乙's branch alone:
   * `--year-boundary` was accepted on every other command and dropped without a
   * sound, and the pillars' own could not be moved at all.
   * → `docs/history/43-the-layer-under-the-board.md`
   */
  it('moves the pillars under a board that stands on them', async () => {
    // 立春 and 正月初一 cut 1983-02-08 into two different years, so the year
    // pillar the board prints is the whole of the test.
    const at = ['--date', '1983-02-08', '--time', '09:00', '--tz', 'Asia/Shanghai',
                '--no-true-solar', '--lang', 'en'];

    expect(await run(['bazi', ...at, '--year-boundary', 'lichun'])).toBe(0);
    expect(out).toContain('癸亥');

    out = '';
    expect(await run(['bazi', ...at, '--year-boundary', 'chunjie'])).toBe(0);
    expect(out).toContain('壬戌');

    // 冬至 is a third reading of the pillars' year since 《命理新論》 was read,
    // and on this date it agrees with 立春: the solstice is behind both.
    out = '';
    expect(await run(['bazi', ...at, '--year-boundary', 'dongzhi'])).toBe(0);
    expect(out).toContain('癸亥');

    // And a value the pillars do not take is refused by name, where it used to
    // be validated on the one command that read it and nowhere else.
    expect(await run(['bazi', ...at, '--year-boundary', 'xiazhi'])).toBe(2);
    expect(err).toContain('xiazhi');
  });

  it("cuts 紫微斗數's own year under its own name", async () => {
    const at = ['--date', '1983-02-08', '--time', '09:00', '--tz', 'Asia/Shanghai',
                '--no-true-solar', '--lang', 'en'];

    expect(await run(['ziwei', ...at, '--ziwei-year-boundary', 'lichun'])).toBe(0);
    // The board's own line, which said 正月初一 whatever it was asked for.
    expect(out).toContain('立春');

    expect(await run(['ziwei', ...at, '--ziwei-year-boundary', 'qiufen'])).toBe(2);
    expect(err).toContain('qiufen');
  });
});

describe('taiyi', () => {
  it('lays the board of a year and takes no place and no hour', async () => {
    expect(await run(['taiyi', '--year', '724', '--lang', 'en'])).toBe(0);

    // 開元十二年甲子, the year the whole epoch is anchored on, and the four
    // things 《太乙金鏡式經》 states about it in its own words.
    expect(out).toContain('甲子');
    expect(out).toContain('乾 qián');
    expect(out).toContain('開門');
    expect(out).toContain('黃始宮');
  });

  it('counts a January date in the year the asked boundary puts it in', async () => {
    // Between 冬至 and 立春 the two boundaries part: the 《統宗》's year has
    // opened and the pillars' has not.
    const at = ['taiyi', '--date', '2026-01-15', '--time', '12:00', '--tz', 'UTC', '--json'];
    expect(await run(at)).toBe(0);
    expect(JSON.parse(out).year).toBe(2025);

    out = '';
    expect(await run([...at, '--taiyi-year-boundary', 'dongzhi'])).toBe(0);
    expect(JSON.parse(out).year).toBe(2026);
    expect(JSON.parse(out).options.yearBoundary).toBe('dongzhi');
  });

  it('says on the page that its palaces are not a chart\u2019s', async () => {
    expect(await run(['taiyi', '--year', '2026', '--lang', 'en'])).toBe(0);

    expect(out).toContain('one seat from the Luoshu');
    expect(out).toContain('kintaiyi');
  });

  it('never says which party is host and which is guest', async () => {
    expect(await run(['taiyi', '--year', '2026', '--lang', 'en'])).toBe(0);

    // Both counts are printed and neither is preferred: naming the parties is
    // the reader's first act, for the reason choosing a 用神 is.
    expect(out).toContain('the host\u2019s count');
    expect(out).toContain('the guest\u2019s count');
    expect(out).not.toMatch(/favou?rs|advantage|wins/i);
  });

  it('refuses an epoch and a boundary it has not read', async () => {
    expect(await run(['taiyi', '--year', 'MMXXVI', '--lang', 'en'])).toBe(2);
    expect(err).toContain('--year');

    expect(await run(['taiyi', '--taiyi-year-boundary', 'qiufen', '--lang', 'en'])).toBe(2);

    // A declared value that is not implemented is the engine refusing, not
    // the caller mistyping: it comes back as a ChartError and says so.
    // 春節 passed validation and was answered by the 立春 rule, on a board that
    // then recorded the boundary it had not used.
    expect(await run(['taiyi', '--taiyi-year-boundary', 'chunjie', '--lang', 'en'])).toBe(1);
    expect(err).toContain('not implemented');
  });



  it('carries a matter into the prompt rather than dropping it', async () => {
    expect(await run(['taiyi', '--year', '2026', '--about', 'a merger', '--lang', 'en'])).toBe(0);

    expect(out).toContain('a merger');
    expect(out).toContain('主');
  });
});

/**
 * The two flags that name what a board is read for, on the commands that do
 * not take them.
 *
 * Both exist because a question or a matter dropped in silence is worse than
 * one refused: it was the whole reason for the run. `--about` reached every
 * command and was read by one, and under `--json` it was dropped even there.
 */
describe('--ask and --about where they do not belong', () => {
  it('refuses a matter on every command but the board of a year', async () => {
    for (const command of ['qimen', 'liuren', 'bazi', 'qizheng']) {
      expect(await run([command, ...MOMENT, '--about', 'a merger', '--lang', 'en'])).toBe(2);
      expect(err).toContain('--about');
    }
    expect(await run(['terms', '--year', '2026', '--about', 'a merger', '--lang', 'en'])).toBe(2);
  });

  it('refuses either of them beside --json, which would print neither', async () => {
    expect(await run(['taiyi', '--year', '2026', '--about', 'a merger', '--json', '--lang', 'en'])).toBe(2);
    expect(err).toContain('--json');
    expect(await run(['qimen', ...MOMENT, '--ask', 'Will it go well?', '--json', '--lang', 'en'])).toBe(2);
    expect(err).toContain('--json');
  });
});

describe('ziwei', () => {
  const BIRTH = [
    '--date', '1984-05-05', '--time', '14:30', '--tz', 'Asia/Shanghai',
    '--lon', '116.4', '--no-true-solar', '--day-boundary', 'midnight',
  ];

  it('lays a board on a birth, under this book\'s names', async () => {
    expect(await run(['ziwei', ...BIRTH, '--lang', 'en'])).toBe(0);

    expect(out).toContain('The Zi Wei Dou Shu board');
    expect(out).toContain('火六局');
    // The twelve seats keep 卷二's names and not the modern ones.
    expect(out).toContain('妻妾');
    expect(out).toContain('奴僕');
    expect(out).not.toContain('夫妻');
  });

  it('closes the board with the one line a reader cannot supply', async () => {
    // Which book, and where its tables part from the modern ones. The board
    // used to carry a second line saying nothing on it is in the sky; it was
    // dropped as something anybody reading this already knows, and the prompt
    // still opens on it for the one reader who does not.
    await run(['ziwei', ...BIRTH, '--lang', 'en']);

    expect(out).toContain('卷二');
  });

  it('leaves out the limits without a gender and prints them with one', async () => {
    await run(['ziwei', ...BIRTH, '--lang', 'en']);
    expect(out).not.toContain('116–125');

    out = '';
    await run(['ziwei', ...BIRTH, '--gender', 'male', '--lang', 'en']);
    expect(out).toContain('116–125');
  });

  /**
   * The gender moved the board, so the board says so.
   *
   * It turns the 大限 and the 小限 round, which is why every decade printed
   * depends on it — and it is the only biographical fact this board is given.
   * A transcript that withheld it left a model to guess who it was writing
   * to, and one reading in Italian duly addressed a man in the feminine
   * throughout. An input that reached the arithmetic reaches the page.
   */
  it('says the gender it was given, and says nothing where it was not', async () => {
    // The whole row, not the word: `male` is a substring of `female`, so an
    // assertion on the word alone would pass on the wrong answer.
    const row = (text: string) =>
      text
        .split('\n')
        .find((line) => line.trimStart().startsWith('gender'))
        ?.trim();

    await run(['ziwei', ...BIRTH, '--gender', 'male', '--lang', 'en']);
    expect(row(out)?.split(/\s{2,}/)).toEqual(['gender', 'male']);

    out = '';
    await run(['ziwei', ...BIRTH, '--gender', 'female', '--lang', 'en']);
    expect(row(out)?.split(/\s{2,}/)).toEqual(['gender', 'female']);

    out = '';
    await run(['ziwei', ...BIRTH, '--lang', 'en']);
    expect(row(out)).toBeUndefined();
  });

  it('refuses --ask, and says why rather than dropping it', async () => {
    expect(
      await run(['ziwei', ...BIRTH, '--ask', 'how is my career', '--lang', 'en']),
    ).not.toBe(0);
    expect(err).toContain('--ask');
  });

  it('builds a prompt that forbids the sky before anything else', async () => {
    expect(await run(['ziwei', ...BIRTH, '--prompt', '--lang', 'en'])).toBe(0);

    expect(out).toContain('Nothing on this board is in the sky');
    expect(out).toContain('no planets, no aspects, no transits');
    // One board to a reading, said where it bites hardest.
    expect(out).toContain('one fact twice and not two witnesses');
  });
});

describe('qizheng', () => {
  it('prints the eleven names and places the seven', async () => {
    expect(await run(['qizheng', ...MOMENT, '--lang', 'en'])).toBe(0);

    for (const name of ['太陽', '太陰', '水星', '金星', '火星', '木星', '土星']) {
      expect(out).toContain(name);
    }
    for (const gloss of ['the sun', 'Mercury', 'Saturn']) expect(out).toContain(gloss);
    expect(out).toContain('palace of the life');
    // Degrees in both frames, which is what a row of this board says twice.
    expect(out).toMatch(/\d+\.\d\d°/);
  });

  it('carries four remainders and says what the fourth is worth', async () => {
    expect(await run(['qizheng', ...MOMENT, '--lang', 'en'])).toBe(0);

    expect(out).toContain('羅睺');
    expect(out).toContain('計都');
    expect(out).toContain('月孛');
    expect(out).toContain('the purple vapour');
    expect(out).toMatch(/紫氣.*\d+\.\d\d°.*\d+\.\d\d°/);
  });

  it('drops 紫氣 alone when told to, and says the board carries three', async () => {
    expect(await run(['qizheng', ...MOMENT, '--ziqi', 'off', '--lang', 'en'])).toBe(0);

    // The other three stay, and what must be absent is a row for the fourth.
    expect(out).toContain('月孛');
    expect(out).not.toContain('the purple vapour');
    expect(out).toContain('three, not four');
  });

  it('swaps the two nodes when told which law to follow', async () => {
    expect(await run(['qizheng', ...MOMENT, '--lang', 'en'])).toBe(0);
    const astrologers = out;
    out = '';
    expect(await run(['qizheng', ...MOMENT, '--lang', 'en', '--luohou', 'ascending'])).toBe(0);

    // The same two seats under the other two names, and nothing else moved.
    expect(out).not.toBe(astrologers);
    const seatOf = (text: string, name: string) =>
      (text.split('\n').find((line) => line.includes(name)) as string)
        .match(/\S+\s+\d+\.\d\d°\s+\S+\s+\d+\.\d\d°/)?.[0];
    expect(seatOf(out, '羅睺')).toBe(seatOf(astrologers, '計都'));
    expect(seatOf(out, '計都')).toBe(seatOf(astrologers, '羅睺'));
    expect(seatOf(out, '月孛')).toBe(seatOf(astrologers, '月孛'));
  });

  it('refuses a node convention it has never heard of', async () => {
    expect(await run(['qizheng', ...MOMENT, '--luohou', 'north', '--lang', 'en'])).toBe(2);
    expect(err).toContain('--luohou');
  });

  it('says the frame is the stars and not a table', async () => {
    expect(await run(['qizheng', ...MOMENT, '--lang', 'en'])).toBe(0);
    expect(out).toContain('determinative stars');
    expect(out).toContain('宿度');
  });
});

describe('bazi', () => {
  it('prints the pillars read out', async () => {
    expect(await run(['bazi', ...MOMENT, '--gender', 'male', '--lang', 'en'])).toBe(0);

    expect(out).toContain('day master');
    expect(out).toContain('Luck cycles');
  });

  it('leaves the cycles out without a gender, and says why', async () => {
    await run(['bazi', ...MOMENT, '--lang', 'en']);

    expect(out).not.toContain('Luck cycles');
    expect(out).toContain('--gender');
  });

  it("leaves the almanac's line out, where every other command prints it", async () => {
    // The instant read as a person. 曆注 weighs a day as the occasion of an
    // undertaking, and a birth is not one — while 天德, 劫煞 and half a dozen
    // more are names 八字 also uses and derives otherwise. The calendar the
    // pillars turn on stays: the 節 is what the month column moves at.
    await run(['bazi', ...MOMENT, '--gender', 'male', '--lang', 'en']);

    expect(out).not.toContain('Day officer');
    expect(out).not.toContain('定 dìng');
    expect(out).toContain('month opened at');
  });

  // Beside the direction it decided, because 陽男陰女 turns the run one way and
  // 陰男陽女 the other: `forward` alone cannot be read back to a gender without
  // also weighing the year stem, so the run carries the gender rather than
  // leaving a reader to solve for it.
  it('names the gender beside the direction of the run', async () => {
    await run(['bazi', ...MOMENT, '--gender', 'female', '--lang', 'en']);
    const heading = out.split('\n').find((line) => line.includes('Luck cycles'))!;
    expect(heading).toContain('female');
  });

  it('carries the almanac in the JSON, which is asked for rather than shown', async () => {
    await run(['bazi', ...MOMENT, '--gender', 'male', '--json']);

    expect(JSON.parse(out).moment.almanac.officer.id).toBe('ding');
  });
});

/**
 * `--prompt` on two of the three boards that are laid on a birth.
 *
 * The flag reaches all six board commands. What parts the three of 命 from the
 * two of 卜 is `--ask`, which is refused rather than dropped: nothing is asked
 * of a board of 命, and the themes a reading traverses are commissioned in the
 * prompt itself.
 *
 * 紫微斗數 is the third and is exercised in its own block above, because what
 * its prompt has to do first is forbid the sky — a rule the other two never
 * needed and which belongs beside the board it is about.
 */
describe('--prompt on a board of 命', () => {
  it('wraps the four pillars in what a reader has to be told', async () => {
    expect(await run(['bazi', ...MOMENT, '--gender', 'male', '--prompt', '--lang', 'en'])).toBe(0);

    expect(out).toContain('用神');
    expect(out).toContain('this engine does not choose');
    expect(out).toContain('inner enquiry and personal enrichment');
  });

  it('wraps the 七政四餘 board in how its twelve seats are read', async () => {
    expect(await run(['qizheng', ...MOMENT, '--prompt', '--lang', 'en'])).toBe(0);

    expect(out).toContain('what the tradition reads at that seat');
    expect(out).toContain('one witness and a check');
  });

  it('refuses a question rather than printing a board that ignored it', async () => {
    for (const command of ['bazi', 'qizheng']) {
      expect(await run([command, ...MOMENT, '--ask', 'Will it go well?', '--lang', 'en'])).toBe(2);
      expect(err).toContain('nothing is asked of it');
    }
  });

  it('still takes a question on the two boards that are cast for one', async () => {
    expect(await run(['qimen', ...MOMENT, '--ask', 'Will it go well?', '--lang', 'en'])).toBe(0);
    expect(out).toContain('Will it go well?');
  });
});

describe('terms and calendar', () => {
  it('prints twenty-four terms', async () => {
    expect(await run(['terms', '--year', '2024', '--tz', 'Asia/Shanghai', '--lang', 'en'])).toBe(0);

    expect(out).toContain('立春');
    expect(out.trim().split('\n')).toHaveLength(25); // heading plus 24
  });

  it('prints a leap lunar month as one', async () => {
    await run(['calendar', '--date', '2023-04-01', '--tz', 'Asia/Shanghai', '--lang', 'en']);

    expect(out).toContain('leap month 2/11');
  });

  it('refuses a year that is not a number, rather than throwing it at the reader', async () => {
    // `Number('20x4')` is NaN, and unchecked it reached the calendar and came
    // back as a stack trace addressed to nobody.
    const code = await run(['terms', '--year', '20x4', '--tz', 'Asia/Shanghai', '--lang', 'en']);

    expect(code).toBe(2);
    expect(err).toContain('20x4');
    expect(err).not.toContain('at ');
    expect(out).toBe('');
  });

  it('reads the year of a date before our era whole, not its first four characters', async () => {
    // An ISO year runs to six digits and a sign: `-000044` sliced to four
    // characters is `-000`, and the terms printed were the year zero's.
    const code = await run(['terms', '--date', '-000044-06-01', '--time', '12:00',
                            '--tz', 'Asia/Shanghai', '--json']);

    expect(code).toBe(0);
    const printed = JSON.parse(out);
    expect(printed.year).toBe(-44);
    expect(printed.terms).toHaveLength(24);
  });
});

describe('--json', () => {
  it('emits the data untranslated', async () => {
    expect(await run(['qimen', ...MOMENT, '--method', 'maoshan', '--json'])).toBe(0);

    const chart = JSON.parse(out);
    // Identifiers and hanzi, no glosses: the shape a program consumes.
    expect(chart.ju).toMatchObject({ yang: true, number: 9, yuan: 'xia' });
    expect(chart.palaces).toHaveLength(9);
    expect(chart.palaces[0].palace.id).toBe('kan');
    expect(out).not.toContain('yang dun');
  });

  it('carries the options that produced it', async () => {
    await run(['qimen', ...MOMENT, '--json']);

    expect(JSON.parse(out).options).toMatchObject({
      method: 'chaibu',
      trueSolarTime: false,
      dayBoundary: 'midnight',
    });
  });

  it('leaves the longitude correction at zero when given only a zone', async () => {
    // The fallback meridian must be read from the offset at the chart's
    // moment, not from today's clock: whichever season this runs in, one of
    // the two dates would otherwise carry a spurious hour of correction.
    for (const date of ['2024-01-15', '2024-07-15']) {
      out = '';
      await run(['qimen', '--date', date, '--time', '10:00', '--tz', 'Europe/Rome', '--json']);

      expect(JSON.parse(out).moment.solar.longitudeMinutes).toBe(0);
    }
  });
});

describe('the locale', () => {
  it('follows --lang', async () => {
    await run(['qimen', ...MOMENT, '--lang', 'it']);
    const italian = out;
    out = '';
    await run(['qimen', ...MOMENT, '--lang', 'en']);

    expect(italian).toContain('Nove palazzi');
    expect(out).toContain('Nine palaces');
    // The hanzi are the same in both: they are the names, not a translation.
    expect(italian).toContain('休門');
    expect(out).toContain('休門');
  });

  it('leads with the word and keeps the name beside it', async () => {
    await run(['qimen', ...MOMENT, '--lang', 'en']);

    // The word comes first, because most readers cannot read the other; the
    // hanzi stays, because without it nothing here can be checked against a
    // book or a second implementation.
    expect(out).toMatch(/Rest 休門/);
    expect(out).toMatch(/Canopy 天蓬/);
  });
});

describe('scan', () => {
  const INTERVAL = [
    'scan',
    '--date', '2026-09-01',
    '--until', '2026-09-02',
    '--tz', 'Asia/Shanghai',
    '--lon', '116.4',
    '--no-true-solar',
    '--day-boundary', 'midnight',
    // Stated, as everywhere else here: the environment's locale is not the
    // test's, and a suite that reads differently on another machine is not a
    // suite.
    '--lang', 'en',
  ];

  it('walks the interval and names the palace of every line', async () => {
    expect(await run([...INTERVAL, '--gate', 'kaimen'])).toBe(0);

    expect(out).toContain('2026-09-01');
    expect(out).toContain('2026-09-02');
    // The word for the gate, the name beside it, and where to face — the
    // trigram drawn as well as written, which is the palace's whole register.
    expect(out).toContain('Open');
    expect(out).toMatch(/\d southeast ☴ 巽|\d north ☵ 坎|\d west ☱ 兌/);
  });

  it('opens the interval at midnight, not at the hour it was typed', async () => {
    expect(await run(INTERVAL)).toBe(0);
    expect(out).toContain('2026-09-01 00:00');
  });

  it('scans the day `--until` names whole, not up to where it begins', async () => {
    // Two days named are all of them: the evening of the second must be in
    // the answer, and nothing may open on the day after. Its midnight still
    // appears once, as the close of the last run.
    expect(await run(INTERVAL)).toBe(0);
    expect(out).toContain('2026-09-02 23:00');
    expect(out.split('2026-09-03').length - 1).toBe(1);
  });

  it('accepts the spirits of a yin chart, not one plate of them', async () => {
    // baihu stands only in a yin chart; September charts are yin, so the
    // question is answerable — and a list built from the yang plate alone
    // would refuse it as a typo.
    expect(await run([...INTERVAL, '--spirit', 'baihu'])).toBe(0);
    expect(err).toBe('');
    expect(out).toContain('White Tiger');
  });

  it('narrows as more is asked of it, and never widens', async () => {
    await run([...INTERVAL, '--gate', 'kaimen']);
    const loose = out.split('\n').length;

    out = '';
    await run([...INTERVAL, '--gate', 'kaimen', '--towards', 'se,s']);
    expect(out.split('\n').length).toBeLessThan(loose);
  });

  it('says that nothing answered rather than printing an empty table', async () => {
    expect(await run([...INTERVAL, '--gate', 'kaimen', '--star', 'tianpeng', '--spirit', 'zhifu'])).toBe(0);
    // Either something did answer, or it said so in words.
    if (!out.includes('Open')) expect(out).toContain(translate('en', 'cli.value.nothingAnswered'));
  });

  it('expands an errand into a gate and says which', async () => {
    expect(await run([...INTERVAL, '--for', 'wealth'])).toBe(0);

    // Said out loud: a shorthand that worked silently would leave the reader
    // unable to check it or to vary it.
    expect(out).toMatch(/Money.*→.*Life 生門/);
    expect(out).toContain('Life');
  });

  it('answers an errand exactly as the gate it stands for', async () => {
    // Compared as data. The printed forms differ by one line — the errand
    // says what it expanded into — and that line is the point of it.
    await run([...INTERVAL, '--for', 'wealth', '--json']);
    const errand = out;

    out = '';
    await run([...INTERVAL, '--gate', 'shengmen', '--json']);
    expect(JSON.parse(out)).toEqual(JSON.parse(errand));
  });

  it('refuses an errand and a gate that name different things', async () => {
    expect(await run([...INTERVAL, '--for', 'wealth', '--gate', 'kaimen'])).toBe(2);

    expect(err).toContain('--for');
    expect(err).toContain('--gate');
    expect(out).toBe('');
  });

  it('takes an errand and the gate it stands for together, being the same thing', async () => {
    expect(await run([...INTERVAL, '--for', 'wealth', '--gate', 'shengmen'])).toBe(0);
  });

  it('refuses an interval with no end', async () => {
    expect(await run(['scan', '--date', '2026-09-01'])).toBe(2);
    expect(err).toContain('--until');
  });

  it('refuses a value the engine has no identifier for', async () => {
    // Left unchecked it would match nothing, which reads exactly like an
    // arrangement that never occurred.
    expect(await run([...INTERVAL, '--gate', 'kaimen1'])).toBe(2);
    expect(err).toContain('kaimen1');
    expect(out).toBe('');
  });

  it('carries no verdict about any hour it reports', async () => {
    await run(INTERVAL);

    for (const word of ['lucky', 'favourable', 'auspicious', 'best', 'avoid']) {
      expect(out.toLowerCase()).not.toContain(word);
    }
  });
});

describe('failing', () => {
  it('reports an unknown command and asks for nothing', async () => {
    expect(await run(['horoscope'])).toBe(2);
    expect(err).toContain('horoscope');
    expect(out).toBe('');
  });

  it('reports an unknown option', async () => {
    expect(await run(['qimen', '--rising-sign'])).toBe(2);
    expect(err).toContain('--rising-sign');
  });

  it('reports a domain error in the requested locale', async () => {
    expect(await run(['qimen', '--date', '15/06/2024', '--lang', 'it'])).toBe(1);

    expect(err).toContain('non è valida');
    expect(out).toBe('');
  });

  it('renders a mistake in the call rather than throwing it at the reader', async () => {
    expect(
      await run(['bazi', '--date', '1990-01-01', '--gender', 'neither', '--lang', 'en']),
    ).toBe(2);

    expect(err).toContain('--gender');
    // A stack frame, not the word: a sentence that explains itself says
    // «that», and a guard on `at ` would fail on the explanation.
    expect(err).not.toMatch(/^\s+at /m);
    expect(out).toBe('');
  });

  it('reports a mistake in the arguments themselves in the requested locale', async () => {
    // Thrown by `parse`, before there is anything parsed to read a locale
    // from — so the locale is taken off the raw arguments first. These three
    // were English sentences no catalog could reach.
    expect(await run(['qimen', '--rising-sign', '--lang', 'it'])).toBe(2);
    expect(err).toContain('sconosciuta');

    err = '';
    expect(await run(['horoscope', '--lang', 'it'])).toBe(2);
    expect(err).toContain('sconosciuto');

    err = '';
    expect(await run(['qimen', '--date', '--lang', 'it'])).toBe(2);
    expect(err).toContain('richiede un valore');
  });

  it('prints help and stops when asked', async () => {
    expect(await run(['--help'])).toBe(0);
    expect(out).toContain('shipan qimen');
  });

  it('prints help and fails when given nothing', async () => {
    expect(await run([])).toBe(2);
  });
});

/**
 * The first thing somebody arriving reads is an answer of this program, and an
 * answer pasted by hand goes on standing after the program stops giving it: the
 * sample once carried the hexagrams of another board under this one's gates.
 */
describe('the sample in the README', () => {
  it('is what the command printed over it answers, line by line and in order', async () => {
    const readme = readFileSync(fileURLToPath(new URL('../../../README.md', import.meta.url)), 'utf8');
    const [, command, sample] = /```\n\$ shipan (.+)\n([\s\S]*?)```/.exec(readme)!;
    expect(await run([...command!.split(' '), '--lang', 'en'])).toBe(0);

    // The columns of a table are as wide as its longest cell, and the sample
    // leaves rows out: the words are held, not the spaces between them.
    const words = (line: string) => line.trim().replace(/\s+/g, ' ');
    const answered = out.split('\n').map(words);
    let from = 0;
    for (const line of sample!.split('\n').map(words)) {
      if (line === '' || line === '…') continue;
      const at = answered.indexOf(line, from);
      expect(at, line).toBeGreaterThanOrEqual(from);
      from = at + 1;
    }
  });
});

/**
 * A note weighs «the first reading» against «the second», which a form lists
 * and a transcript does not.
 */
describe('the schools a transcript names', () => {
  it('carries the value in force and never the note that compares the values', async () => {
    const boards = [
      ['qimen', ...MOMENT],
      ['liuren', ...MOMENT],
      ['qizheng', ...MOMENT],
      ['ziwei', ...MOMENT],
      ['bazi', ...MOMENT, '--gender', 'male'],
      ['taiyi', '--year', '2024'],
      ['taiyi', '--year', '2024', '--prompt'],
    ];
    const notes = PARAMETERS.flatMap((parameter) =>
      parameter.values.flatMap((value) => (value.note?.startsWith('form.') ? [value.note] : [])),
    );
    expect(notes.length).toBeGreaterThan(0);

    for (const board of boards) {
      out = '';
      expect(await run([...board, '--lang', 'en']), board.join(' ')).toBe(0);
      expect(out).toContain(translate('en', 'cli.heading.divergences'));
      for (const note of notes) expect(out, note).not.toContain(translate('en', note));
    }
  });
});

describe('the installed bin', () => {
  // The symlink npm lays in `.bin`, which has no extension: the guard at the
  // foot of cli.ts once sniffed the path for `cli.js`, and through the
  // symlink the whole program was a silent exit 0. Only a spawn exercises
  // that guard — everything above imports `run`, which must not fire it.
  const BIN = fileURLToPath(new URL('../../../node_modules/.bin/shipan', import.meta.url));

  // Skipped where `dist` has not been built: the suite runs from source and
  // must not demand a build first.
  it.skipIf(!existsSync(BIN))('runs when invoked through the symlink', () => {
    const result = spawnSync(process.execPath, [BIN, 'terms', '--year', '2024',
      '--tz', 'Asia/Shanghai', '--lang', 'en'], { encoding: 'utf8' });

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('立春');
  });
});

/**
 * The school options, asked for by flags read off the declaration.
 *
 * `docs/parameters.md` § "A board's parameters travel under the board's name".
 * Nothing in the command line names a divergence by hand any more, so what is
 * asserted is the derivation and that a flag moves the board it is for.
 */
describe('the flags the declaration gives', () => {
  it('gives every declared parameter one flag, and no two the same', () => {
    const asked = PARAMETERS.filter((parameter) =>
      parameter.values.every((value) => typeof value.id === 'string'),
    );
    expect(DECLARED_FLAGS.size).toBe(asked.length);
    for (const parameter of asked) {
      expect(DECLARED_FLAGS.get(flagOf(parameter))).toBe(parameter);
    }
  });

  it('names a board’s parameter bare, and by its board where a layer has the word', () => {
    const flag = (board: string, id: string) =>
      flagOf(PARAMETERS.find((entry) => entry.board === board && entry.id === id)!);
    expect(flag('qimen', 'centreLodging')).toBe('--centre-lodging');
    expect(flag('liuren', 'guiren')).toBe('--guiren');
    expect(flag('pillars', 'yearBoundary')).toBe('--year-boundary');
    expect(flag('ziwei', 'yearBoundary')).toBe('--ziwei-year-boundary');
    expect(flag('taiyi', 'yearBoundary')).toBe('--taiyi-year-boundary');
    expect(flag('nianming', 'count')).toBe('--years');
  });

  it('offers in the help, after each flag, exactly what the engine computes', () => {
    for (const [flag, parameter] of DECLARED_FLAGS) {
      const line = HELP.split('\n').find((candidate) => candidate.startsWith(`  ${flag} `));
      expect(line, `the help has no line for ${flag}`).toBe(
        `  ${flag} ${implementedValues(parameter).join('|')}`,
      );
    }
  });

  it('moves the board a flag is for', async () => {
    // 甲辰 in 陽遁一局 at 冬至, the decade's 儀 in the centre: the chief gate is
    // the host's, 死門 under 坤 and 休門 by the eight 節.
    const at = ['--date', '2024-01-04', '--time', '08:30', '--tz', 'Asia/Shanghai', '--lon', '120'];
    const clock = ['--no-true-solar', '--day-boundary', 'midnight', '--lang', 'en'];
    await run(['qimen', ...at, ...clock]);
    const kun = out;
    out = '';
    await run(['qimen', ...at, ...clock, '--centre-lodging', 'bajie']);
    expect(kun).toContain('死門');
    expect(out).toContain('休門');
    expect(out).not.toBe(kun);
  });

  it('moves a 紫微斗數 board by its own', async () => {
    const birth = ['--date', '1984-05-05', '--time', '14:30', '--tz', 'Asia/Shanghai', '--lon', '120'];
    const laid = async (...flags: string[]) => {
      out = '';
      expect(await run(['ziwei', ...birth, '--gender', 'male', '--lang', 'en', ...flags])).toBe(0);
      return out;
    };
    const book = await laid();
    expect(await laid('--huoling', 'hour')).not.toBe(book);
    expect(await laid('--daxian', 'ming')).not.toBe(book);
    expect(await laid('--changsheng', 'polarity')).not.toBe(book);
    expect(await laid('--sihua', 'zuofu')).toContain('zuǒfǔ');
  });

  it('refuses an option the command in hand does not lay, rather than dropping it', async () => {
    const code = await run(['qimen', ...MOMENT, '--guiren', 'wei', '--lang', 'en']);
    expect(code).toBe(2);
    expect(err).toBe(
      `${translate('en', 'cli.error.optionNotRead', { option: '--guiren', command: 'qimen' })}\n`,
    );
  });

  it('refuses a value the parameter does not declare, by the flag it came with', async () => {
    const code = await run(['qimen', ...MOMENT, '--centre-lodging', 'gen', '--lang', 'en']);
    expect(code).toBe(2);
    expect(err).toContain('--centre-lodging');
  });

  it('hands a declared and refused value to the engine, which refuses it by name', async () => {
    const code = await run(['qimen', ...MOMENT, '--strengths', 'star', '--lang', 'en']);
    expect(code).toBe(1);
    expect(err).toContain('star');
  });

  it('prints the board of a day, which has gates and stars and no plate of stems', async () => {
    const code = await run(['qimen', ...MOMENT, '--system', 'rijia', '--lang', 'en']);
    expect(code).toBe(0);
    expect(out).toContain('Qi Men board of the day');
    expect(out).toContain('太乙 tàiyǐ');
    expect(out).toContain('休門 xiūmén');
    expect(out).toContain('日家 rìjiā');
    // Named under the board: its own divergence, and none of the hour board's.
    expect(out).toContain('金函玉鏡');
    expect(out).not.toContain('拆補');
    expect(out).not.toContain('Qi Men chart');
  });

  it('moves the gates of a day with the flag declared for them', async () => {
    await run(['qimen', ...MOMENT, '--system', 'rijia', '--json']);
    const flown = JSON.parse(out) as { palaces: { gate?: { id: string } }[] };
    out = '';
    await run(['qimen', ...MOMENT, '--system', 'rijia', '--day-gates', 'zhuan', '--json']);
    const turned = JSON.parse(out) as { palaces: { gate?: { id: string } }[] };
    const gates = (board: typeof flown) => board.palaces.map((cell) => cell.gate?.id);
    expect(gates(turned)).not.toEqual(gates(flown));
  });

  it('refuses an option of the hour board beside the board of a day, by its flag', async () => {
    const asked = ['--system', 'rijia', '--method', 'zhirun', '--lang', 'en'];
    const code = await run(['qimen', ...MOMENT, ...asked]);
    expect(code).toBe(1);
    expect(err).toBe(
      `${translate('en', 'core.error.OPTION_NOT_READ', { option: '--method', system: 'rijia' })}\n`,
    );
    // And the other way about: the gates of a day are no option of the hour's.
    err = '';
    expect(await run(['qimen', ...MOMENT, '--day-gates', 'zhuan', '--lang', 'en'])).toBe(1);
    expect(err).toContain('--day-gates');
  });

  it('hands the board of a day over with its own prompt', async () => {
    const day = ['qimen', ...MOMENT, '--system', 'rijia', '--lang', 'en'];
    expect(await run([...day, '--prompt'])).toBe(0);
    expect(out).toContain('Reading a Qi Men board of the day');
    expect(out).toContain('No question was asked');

    out = '';
    expect(await run([...day, '--ask', 'I am going south-east for an interview.'])).toBe(0);
    expect(out).toContain('The question asked is:\nI am going south-east for an interview.');
  });

  it('keeps a birth for the hour board, and a prompt from the year and the month', async () => {
    const day = ['qimen', ...MOMENT, '--system', 'rijia', '--born', '1990-06-01', '--lang', 'en'];
    expect(await run([...day, '--prompt'])).toBe(1);
    expect(err).toContain('rijia');

    for (const system of ['yuejia', 'nianjia']) {
      err = '';
      expect(await run(['qimen', ...MOMENT, '--system', system, '--prompt', '--lang', 'en'])).toBe(1);
      expect(err).toContain(system);
    }
  });
});

describe('shipan scan --system rijia', () => {
  const DAYS = ['scan', '--date', '2027-02-14', '--until', '2027-02-20', '--tz', 'Asia/Shanghai',
    '--no-true-solar', '--day-boundary', 'midnight', '--system', 'rijia', '--lang', 'en'];

  it('lists the dates, and refuses a flag of the hour board', async () => {
    expect(await run([...DAYS, '--gate', 'xiumen', '--towards', 'n'])).toBe(0);
    const rows = out.split('\n').filter((line) => /^\s+2027-/.test(line));
    expect(rows.map((line) => line.trim().slice(0, 10))).toEqual([
      '2027-02-14', '2027-02-15', '2027-02-16',
    ]);

    for (const flag of [['--spirit', 'zhifu'], ['--for', 'opening'], ['--born', '1990-06-01']]) {
      err = '';
      expect(await run([...DAYS, ...flag])).toBe(1);
      expect(err).toContain(flag[0]);
    }
    err = '';
    expect(await run([...DAYS, '--star', 'tianxin'])).toBe(2);
    expect(err).toContain('tianxin');
  });

  it('leaves out what --clear-of names, says so, and refuses an hour of the day', async () => {
    // 2027 is 丁未: 歲破 stands on 丑, in the north-east.
    expect(await run([...DAYS, '--towards', 'ne', '--clear-of', 'suipo'])).toBe(0);
    expect(out).toContain('歲破');
    expect(out).toContain('Left out, by the almanac');
    expect(out.split('\n').some((line) => /^\s+2027-/.test(line))).toBe(false);
    err = '';
    expect(await run([...DAYS, '--clear-of', 'jielu'])).toBe(1);
    expect(err).toContain('--clear-of jielu');
    err = '';
    expect(await run([...DAYS, '--clear-of', 'taisui'])).toBe(2);
    expect(err).toContain('taisui');
  });
});
