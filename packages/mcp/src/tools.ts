import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  divergenceLines,
  DEFAULT_LIUREN_OPTIONS,
  DEFAULT_QIZHENG_OPTIONS,
  DEFAULT_ZIWEI_OPTIONS,
  DEFAULT_TAIYI_OPTIONS,
  ALL_GATES,
  PATTERN_IDS,
  SPIRIT_IDS,
  STARS,
  STEMS,
  chartLabels,
  computeBazi,
  DAY_STARS,
  computeDayChart,
  computeMonthChart,
  computeYearChart,
  computeQimenChart,
  formatDayChart,
  formatMonthChart,
  formatYearChart,
  formatBazi,
  formatLiuren,
  formatMoment,
  formatNianming,
  formatQimenChart,
  formatQizheng,
  formatZiwei,
  computeZiwei,
  formatClearOf,
  formatDayScan,
  formatScan,
  formatSolarTerms,
  formatTaiyi,
  formatWarnings,
  liurenBoard,
  liurenRequest,
  liurenLabels,
  lunarDate,
  ALMANAC_BAR_IDS,
  matchDays,
  matchRuns,
  requireReadCriteria,
  qizhengBoard,
  refuseOtherRegister,
  sayGanzhi,
  scanCharts,
  scanDays,
  solarTermsOfYear,
  systemTimezone,
  taiyiBoard,
  taiyiDateAt,
  taiyiDayBoard,
  taiyiHourBoard,
  type LiurenOptions,
  type QizhengOptions,
  type ZiweiOptions,
  type DayStarId,
  type GateId,
  type DayScanCriteria,
  type ScanCriteria,
  ChartError,
  julianDayFromMillis,
} from '@shipan/core';
import { searchLocations } from '@shipan/geo';
import type { MessageKey } from '@shipan/i18n';
import { renderChartSvg, renderDaySvg, renderLiurenSvg } from '@shipan/plate';
import { z } from 'zod';
import {
  birthSchema,
  dateSchema,
  describeError,
  ephemerisOf,
  fail,
  langSchema,
  ok,
  optionSchema,
  qimenSchema,
  placeSchema,
  resolveBirth,
  resolveInput,
  resolveNianming,
  timeSchema,
  translatorFor,
  type ToolContext,
} from './shared.js';

/**
 * Looking a place up is a step of its own, on purpose.
 *
 * Choosing among the dozens of places called Rome produces a chart that looks
 * right and is wrong, and nothing downstream can detect it. So the engine
 * never geocodes: an agent asks here, shows what came back, and passes an
 * identifier on.
 */
export function registerSearchLocation(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'search_location',
    {
      title: 'Search for a place',
      description:
        'Finds a place by name and returns its coordinates and IANA timezone. ' +
        'CALL THIS BEFORE compute_qimen_chart or compute_bazi whenever you have a place name ' +
        'rather than coordinates you already know: do not invent a latitude, a longitude or a ' +
        'timezone. Many names are ambiguous — there are dozens of places called Rome — so if ' +
        'more than one candidate is plausible, ask the person which they mean instead of taking ' +
        'the most populous. Then pass location_id on.',
      inputSchema: {
        query: z.string().min(1).describe('Place name. Exonyms work: "Peking" finds 北京.'),
        country_code: z
          .string()
          .length(2)
          .optional()
          .describe('Narrows the search to one country, ISO 3166-1 alpha-2, e.g. "CN".'),
        limit: z.number().int().min(1).max(50).optional().describe('Maximum candidates. Default 10.'),
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const options: Parameters<typeof searchLocations>[1] = { lang: t.locale };
        if (context.databasePath) options.databasePath = context.databasePath;
        if (args.country_code) options.countryCode = args.country_code;
        if (args.limit !== undefined) options.limit = args.limit;

        const results = searchLocations(args.query, options);
        if (results.length === 0) {
          return ok(
            `${t('search.none', { query: args.query })}\n\n${t('search.coverage')}`,
          );
        }

        const lines = results.map(
          (place) =>
            `${place.id}  ${[place.name, place.region, place.country].filter(Boolean).join(', ')}` +
            `  ${place.latitude.toFixed(4)}, ${place.longitude.toFixed(4)}  ${place.timezone}` +
            (place.population > 0 ? `  pop ${place.population.toLocaleString('en')}` : ''),
        );

        const heading =
          results.length === 1
            ? t('search.candidate', { query: args.query })
            : t('search.candidates', { count: results.length, query: args.query });

        return ok(`${heading}\n${t('search.column')}\n\n${lines.join('\n')}`);
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerComputeQimenChart(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'compute_qimen_chart',
    {
      title: 'Cast a Qi Men Dun Jia chart',
      description:
        'Casts the nine palaces for a moment: the dun and the ju, the earth and heaven plates, ' +
        'the nine stars, the eight gates, the eight spirits, the configurations the chart ' +
        'has fallen into, how each star and gate stands to the palace it rests in, and the ' +
        'post horse of the day and of the hour. ' +
        'Both horses come back, never one: 日馬 and 時馬 are two things the tradition names ' +
        'apart, and which of them bears on a question is the reader\'s to decide. ' +
        'Returns arrangements only, each with the fortune its name is transmitted with: 門迫 ' +
        'comes back as an oppressed gate marked xiong, because oppression is what the sources ' +
        'call it, not because the server has weighed the hour. Read that fortune as a property ' +
        'of the arrangement and of nothing else. It does not rank the palaces, it does not make ' +
        'one hour better than another, and a chart holding four xiong configurations is not a ' +
        "bad time to do anything — that judgement is not in the output and is not the server's " +
        'to make. If the person wants a reading, it is yours to give and yours to own. ' +
        'For the present moment OMIT date and time: the server supplies them, and you do not ' +
        'know the current date. Give the place with location_id from search_location, or with ' +
        'latitude + longitude + timezone together, or with a location_id and coordinates both — ' +
        'which refines it, the coordinates replacing the ones GeoNames holds while the zone ' +
        'stays the named place\'s. Refine only with coordinates somebody gave you: do not ' +
        'invent a pair to sharpen a town you were told the name of. ' +
        'The chart is cast by the chaibu method unless method says otherwise; zhirun and ' +
        'maoshan are the other two, the three are different schools, and the answer says ' +
        'which one cast it. chaibu and maoshan read the same term and part over the yuan — ' +
        'off the day\'s futou against off the instant the term began — which moves the ju ' +
        'about three hours in five. ' +
        'Pass born, and gender for the 行年, to place a 年命 in the chart: a birth looked up ' +
        'inside the chart of the moment, which is the classical direction and comes from ' +
        '《遁甲演義》. It is not a chart of a birth. The answer says which palaces the two pairs ' +
        'fell in and what stands there, and nothing about what that means for a life: ' +
        'no palace here stands for a part of one, and that mapping is not the server\'s to ' +
        'supply. If you use one, say whose it is.',
      inputSchema: {
        date: dateSchema,
        time: timeSchema,
        ...placeSchema,
        ...birthSchema,
        ...optionSchema,
        ...qimenSchema,
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const { moment, label } = resolveInput(args, context);
        // A family is a board of its own. A birth is looked up on a plate of
        // stems, which the day's has not, so `born` goes on to the hour
        // board's function and is refused there with the family named.
        if (moment.options.system === 'rijia' && args.born === undefined) {
          const day = computeDayChart(moment, moment.options);
          return ok(
            [
              `${t('cli.field.place')}: ${label}`,
              '',
              formatMoment(moment, t, { divergences: { board: 'qimen', options: day.options } }),
              '',
              formatDayChart(day, t),
              formatWarnings(moment, t),
            ]
              .filter((part) => part !== '')
              .join('\n'),
          );
        }
        // The board of the year or of the month, the hour's procedure on that
        // pillar.
        if (
          (moment.options.system === 'nianjia' || moment.options.system === 'yuejia') &&
          args.born === undefined
        ) {
          const year =
            moment.options.system === 'yuejia'
              ? computeMonthChart(moment, moment.options)
              : computeYearChart(moment, moment.options);
          return ok(
            [
              `${t('cli.field.place')}: ${label}`,
              '',
              formatMoment(moment, t, { divergences: { board: 'qimen', options: year.options } }),
              '',
              'month' in year ? formatMonthChart(year, t) : formatYearChart(year, t),
              formatWarnings(moment, t),
            ]
              .filter((part) => part !== '')
              .join('\n'),
          );
        }
        const chart = computeQimenChart(moment, moment.options);
        // 年命, when a birth was given: two pairs looked up in the chart that
        // was just laid. The chart is not recast for it.
        const nianming = resolveNianming(args, chart, context);

        return ok(
          [
            `${t('cli.field.place')}: ${label}`,
            '',
            formatMoment(moment, t, {
              divergences: { board: 'qimen', options: chart.options },
            }),
            '',
            formatQimenChart(chart, t),
            nianming ? `\n${formatNianming(nianming, t)}` : '',
            formatWarnings(moment, t),
          ]
            .filter((part) => part !== '')
            .join('\n'),
        );
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerComputeBazi(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'compute_bazi',
    {
      title: 'Compute the Four Pillars',
      description:
        'Computes the four pillars of an instant and reads them out: the stems each branch ' +
        'conceals, how each stands to the day master, the image of each pair, where the day ' +
        'master falls among the twelve stages, and the void branches. ' +
        'Returns relations, never judgements. ' +
        'Give date and time AS THEY ARE WRITTEN on the birth record, in local clock time; the ' +
        'conversion to Universal Time happens here, with the historical rules of the zone. Do ' +
        'not convert it yourself, and do not guess an unknown birth time — ask. ' +
        'gender is needed only for the decade luck cycles, whose direction the tradition takes ' +
        'from it; without it the pillars are still complete and the cycles are left out.',
      inputSchema: {
        date: dateSchema,
        time: timeSchema,
        ...placeSchema,
        gender: z
          .enum(['male', 'female'])
          .optional()
          .describe('Only the direction of the luck cycles depends on it. Do not guess it.'),
        cycles: z.number().int().min(1).max(12).optional().describe('How many decades. Default 8.'),
        luck_granularity: z
          .enum(['shichen', 'minute'])
          .optional()
          .describe(
            'How finely the distance to the term is measured when the decades are placed. Three days of the calendar answer to one year lived, a day to four months, a double hour to ten days. Default shichen: whole days and whole double hours, dropping the remainder, which is the classical reading and yields starting days in multiples of ten because it was read off a clock with no minutes. minute carries the same rule further. The two disagree by up to ten days on when the first decade opens.',
          ),
        yin_stages: z
          .enum(['yinni', 'tongsheng'])
          .optional()
          .describe(
            'How the twelve stages are counted when the day master is a yin stem. Default yinni: backward from a birth of its own, held by the Sanming Tonghui and by Shen Xiaozhan. tongsheng: forward, on the stages of the yang stem of its element, as Ren Tieqiao reads them in his commentary on the Ditiansui. A yang day master is counted alike under both.',
          ),
        siling: z
          .enum(['yuanhai', 'sanming'])
          .optional()
          .describe(
            'Whose division of the month among the stems that govern its days (renyuan siling) is read. Default yuanhai, the song of the Yuanhai Ziping; sanming, the first table of the Sanming Tonghui, whose days and some of whose stems differ. Days are dates counted from the jie that opened the month, its own date being the first, and the last governor holds whatever is left. It names who governs the day and never the yongshen.',
          ),
        ...optionSchema,
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const { moment, label } = resolveInput(args, context);
        const options: Parameters<typeof computeBazi>[1] = {};
        if (args.gender) options.gender = args.gender;
        if (args.cycles !== undefined) options.cycles = args.cycles;
        if (args.luck_granularity) options.luckGranularity = args.luck_granularity;
        if (args.yin_stages) options.yinStages = args.yin_stages;
        if (args.siling) options.siling = args.siling;

        const bazi = computeBazi(moment, options, ephemerisOf(context));

        return ok(
          [
            `${t('cli.field.place')}: ${label}`,
            '',
            formatMoment(moment, t, {
              divergences: { board: 'bazi', options: bazi.options },
            }),
            '',
            formatBazi(bazi, t),
            args.gender ? '' : `\n  ${t('cli.error.genderRequired')}`,
            formatWarnings(moment, t),
          ]
            .filter((part) => part !== '')
            .join('\n'),
        );
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerComputeLiuren(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'compute_liuren',
    {
      title: 'Lay the 大六壬 board',
      description:
        'Lays the Da Liu Ren board for an instant: the 天地盤 turned by setting the general of ' +
        'the month (月將) on the palace of the hour, the four lessons (四課) read off the ' +
        "stem's lodging and the day branch, the three transmissions (三傳) drawn from them by " +
        'the nine rules (九宗門), the twelve generals laid from the noble, and the hidden stem ' +
        'and void state of each transmission. ' +
        'Liu Ren is the sibling of Qi Men inside the 三式 and answers the same shape of ' +
        'question: one asked now, read from the board the asking fell on. Lay it for the ' +
        'instant of the question, not for a birth. ' +
        'It reports which rule drew the transmissions and what the arrangement is called, and ' +
        'nothing beyond that. It does not choose the 用神, rank the transmissions, date an ' +
        'outcome or advise; those need a question to have been asked and belong to the reader. ' +
        'A board drawn by 返吟 says so: that rule rests on a clause no reference implementation ' +
        'covers.',
      inputSchema: {
        date: dateSchema,
        time: timeSchema,
        ...placeSchema,
        yuejiang: z
          .enum(['zhongqi', 'true'])
          .optional()
          .describe(
            'When the general of the month 月將 changes. Default zhongqi: at each 中氣. true is the 景祐六壬神定經\'s: when the Sun enters the next stretch of the lodges, counted on the equator from the stars themselves. Precession has parted the two, so today the second is from two weeks to three and a half weeks later, and a board laid in between turns its heaven plate one branch differently, with other lessons and transmissions.',
          ),
        guiren: z
          .enum(['chou', 'wei'])
          .optional()
          .describe(
            'Which verse seats the 貴人. It moves the twelve generals and never the three ' +
              'transmissions. Default chou.',
          ),
        shehai: z
          .enum(['palace', 'depth', 'depthDay'])
          .optional()
          .describe(
            'Which comes first in 涉害 shèhài, where several lessons control: palace grades the ' +
              'candidates by the 孟 · 仲 · 季 of the earth palace they stand on and counts nothing (陳公獻, 《六壬經緯》), depth ' +
              'counts the controls met on the way home first and then asks that palace (《六壬視斯》, ' +
              '《六壬大全》卷五), depthDay counts them first and gives a tie to the day\'s side, the ' +
              'stem\'s lessons on a yang day and the branch\'s on a yin one (《大六壬心鏡》). Any two ' +
              'part on fewer than one 涉害 board in four. Default palace.',
          ),
        shehai_from: z
          .enum(['next', 'seat'])
          .optional()
          .describe(
            'Under shehai depth and depthDay only: whether the palace a candidate stands on is counted. next ' +
              'starts one palace on (《六壬大全》卷五), seat counts it too (《六壬視斯》). Default next.',
          ),
        fanyin: z
          .enum(['shang', 'xing'])
          .optional()
          .describe(
            'What the last transmission of a 返吟 fǎnyín board is, where a lesson controls: shang the branch ' +
              'over the middle one, which is the first again (《六壬經緯》, 陳公獻), xing the branch the middle ' +
              'one punishes, or its opposite where it punishes itself (《御定六壬直指》, 《六壬視斯》). It moves ' +
              'eight days of the sixty, ten under shehai depth and depthDay. Default shang.',
          ),
        fuyin: z
          .enum(['zhi', 'chong'])
          .optional()
          .describe(
            'What the middle transmission of a 伏吟 fúyín board is on the six 乙 days: zhi the branch of the ' +
              'day (《六壬大全》卷五), chong the opposite of the first, which gives 辰戌未 (《御定六壬直指》). ' +
              'Default zhi.',
          ),
        ...optionSchema,
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const { moment, label } = resolveInput(args, context);
        const options: LiurenOptions = { ...DEFAULT_LIUREN_OPTIONS };
        if (args.yuejiang) options.yuejiang = args.yuejiang;
        if (args.guiren) options.guiren = args.guiren;
        if (args.shehai) options.shehai = args.shehai;
        if (args.shehai_from) options.shehaiFrom = args.shehai_from;
        if (args.fanyin) options.fanyin = args.fanyin;
        if (args.fuyin) options.fuyin = args.fuyin;

        const board = liurenBoard(liurenRequest(moment, options, ephemerisOf(context)), options);

        return ok(
          [
            `${t('cli.field.place')}: ${label}`,
            '',
            formatMoment(moment, t, {
              divergences: { board: 'liuren', options: board.options },
            }),
            '',
            formatLiuren(board, t),
            formatWarnings(moment, t),
          ]
            .filter((part) => part !== '')
            .join('\n'),
        );
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerComputeQizheng(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'compute_qizheng',
    {
      title: 'Lay the 七政四餘 board',
      description:
        'Places the seven governors (七政: 太陽 太陰 水星 金星 火星 木星 土星) and the ' +
        'remainders (四餘) for an instant, from the ephemeris rather than from any cycle. ' +
        'Each is reported twice over, in the two frames the board holds at once: the lodge ' +
        '(宿) it falls in with the degrees past that lodge’s determinative star (入宿度), and ' +
        'the palace of the twelve (次) with the degrees into it (宮度). It also reports 順 or ' +
        '逆 from the daily motion, the 命宮 by 立命加時, and the twelve 人事宮 numbered from ' +
        'it. It also gives the 命度 and the 大限 from 相貌 to 夫妻, as ages: stretches of a ' +
        'life, which date nothing that happens in them. ' +
        'Unlike Qi Men and Liu Ren this is a 命 art, so it is laid for a birth as readily as ' +
        'for a question — but it is its own board and borrows nothing from theirs. ' +
        'Three things to state when reporting it. **The fourth remainder is not measured like ' +
        'the other three**: 羅睺, 計都 and 月孛 come from the ephemeris, and 紫氣 is carried by ' +
        'the rule of a state calendar, because nothing in the sky answers to it. The default is ' +
        'the count the Qing calendar began in 1744; `ziqi: "datong"` is the Ming calendar’s, ' +
        'some twelve degrees ahead of it today. Say which count placed it. Pass `ziqi: "off"` to lay the board without it, and it will say ' +
        'it carries three. ' +
        '**By default 羅睺 is the descending node here, not the ascending one** — the ' +
        'astrologers’ law, which is the reverse of the Indian convention and of the 時憲曆’s; ' +
        '計都 takes the other, and `luohou: "ascending"` swaps the two names. **By default ' +
        'the lodge boundaries are the determinative stars themselves**, placed at this instant ' +
        'with precession in them, so no table of 宿度 and no epoch enters; `xiudu: "shoushi"` lays ' +
        'them by the 1281 calendar’s table instead, and `xiudu: "datong"` by the same table as the ' +
        'Ming calendar office used it, and `xiudu: "shixian"` by the star catalogues of the Qing ' +
        'office. The block of schools under the pillars ' +
        'says which was laid: report the board as that. ' +
        'It names what the tradition names and stops. It does not read the 化曜 or the 十神, ' +
        'weigh a 度主, rank a palace or say what a placement means for a life; those need a ' +
        'question to have been asked and belong to the reader.',
      inputSchema: {
        date: dateSchema,
        time: timeSchema,
        ...placeSchema,
        xiudu: z
          .enum(['juxing', 'shoushi', 'datong', 'shixian'])
          .optional()
          .describe(
            'Where the twenty-eight lodges begin, which decides the lodge and the degree of every body. Default juxing: each boundary taken from its determinative star as placed at this instant, which is this engine\'s own construction and no calendar\'s. shoushi: the lodges of the Shoushi calendar of 1281, carried to the instant by that calendar\'s own method from its equatorial widths and its rate of precession. datong: the same calendar’s lodges as the Ming state almanac of 1531 uses them, with the ecliptic widths of 1281 held and only the solstice moving among them; it stands within a degree of shoushi in the Ming and about two degrees from it today, near the equinoxes. shixian: the determinative stars as the Qing calendar office catalogued them for 1744 and for 1844, all moved by a fixed amount a year, as its state almanacs of 1833, 1887 and 1911 print the lodges; it stands some ten minutes of arc from juxing today at the most. juxing and shixian agree with shoushi and datong to about a degree for lodges whose stars lie near the ecliptic and stand up to nearly ten degrees apart for those that lie far from it, so a body can fall in a different lodge under each: say which frame the board was laid in.',
          ),
        gong: z
          .enum(['zhongqi', 'ci'])
          .optional()
          .describe(
            'Where the twelve palaces are cut. Default zhongqi: every thirty degrees of the ' +
              'Sun’s longitude, from the spring equinox, twelve equal palaces. ci: the older 次, ' +
              'each palace opened at the lodge and degree the Shoushi calendar’s table gives it, ' +
              'as the Xingxue Dacheng and the Zhang Guo Xingzong print it; the palaces then move ' +
              'with the lodges and are 27 to 33 degrees wide. The two cuts stand about fifteen ' +
              'degrees apart today, so a body and the 命宮 can fall in another palace: say which ' +
              'cut the board was laid with.',
          ),
        qixian: z
          .enum(['du', 'ri', 'ming'])
          .optional()
          .describe(
            'How the age the great limits (大限) open at is found. du and ri count three to a ' +
              'year and add ten. Default du: degrees from the 命度 to the edge of the next palace, a ' +
              'whole year from eleven to twenty, as the Zhang Guo Xingzong and the Yuding Wuxing ' +
              'Jingyi state it. ri: days from the 中氣 before the birth, a fraction of a year, as ' +
              'the Xingdu Zhinan works it. Under gong ci the palaces are unequal and du counts ' +
              'thirtieths of the 命宮, as the Zhang Guo Xingzong’s table does; ri is read only ' +
              'when the palaces are cut at the 中氣, and under gong ci it leaves the limits unlaid. ' +
              'ming counts nothing: the 命宮 holds its fifteen years whole and the next palace is ' +
              'entered at sixteen by everybody, under either cut, as juan 7 of the Xingxue ' +
              'Dacheng states it for the 洞微 limits.',
          ),
        luohou: z
          .enum(['descending', 'ascending'])
          .optional()
          .describe(
            'Which node bears the name 羅睺, the other taking 計都. Default descending, ' +
              'which is the astrologers’ law rather than the calendar office’s.',
          ),
        ziqi: z
          .enum(['off', 'yinianyisu', 'datong'])
          .optional()
          .describe(
            'Whether 紫氣 enters as a fourth remainder, and by which calendar’s count. Both take ' +
              'twenty-eight years to a circuit. Default yinianyisu, the count the Qing calendar ' +
              'began in 1744; datong is the Ming calendar’s, carried with the stars, and the one ' +
              'for a chart of before 1670. It is the only body here that is not computed from ' +
              'an ephemeris.',
          ),
        ...optionSchema,
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const { moment, label } = resolveInput(args, context);
        const options: QizhengOptions = { ...DEFAULT_QIZHENG_OPTIONS };
        if (args.xiudu) options.xiudu = args.xiudu;
        if (args.luohou) options.luohou = args.luohou;
        if (args.ziqi) options.ziqi = args.ziqi;
        if (args.gong) options.gong = args.gong;
        if (args.qixian) options.qixian = args.qixian;

        const board = qizhengBoard(
          { julianDay: moment.julianDayUT, hour: moment.hourBranch },
          options,
          ephemerisOf(context),
        );

        return ok(
          [
            `${t('cli.field.place')}: ${label}`,
            '',
            formatMoment(moment, t, {
              divergences: { board: 'qizheng', options: board.options },
            }),
            '',
            formatQizheng(board, t),
            formatWarnings(moment, t),
          ]
            .filter((part) => part !== '')
            .join('\n'),
        );
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerComputeZiwei(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'compute_ziwei',
    {
      title: 'Lay the 紫微斗數 board of a birth',
      description:
        'Counts the twelve seats of a 紫微斗數 board from a birth, placing 紫微 and the ' +
        'thirteen that hang off it, the auxiliaries, the 四化, the two masters, the 大限, the ' +
        '小限 and the rings of 長生 and 博士. ' +
        '**Nothing on this board is in the sky, and a report that treats it as a sky is about ' +
        'a different art.** 紫微 is not a star a telescope finds; none of these names is a ' +
        'body, none has a position, none rises or sets. The board is arithmetic: the month ' +
        'and hour give the 命宮, its 納音 gives the bureau, the bureau and the day of the ' +
        'lunar month give 紫微, and the rest follows by counting. No ephemeris is consulted. ' +
        'Do not import planets, aspects, transits or a house system, and do not translate it ' +
        'into one to read it. ' +
        'The placements are 《紫微斗數全書》 卷二’s wherever no parameter moves them, and ' +
        'some of its tables part from the ones modern software carries — say so if you report ' +
        'one of those. The block of schools under the pillars names every value the board was ' +
        'laid on; read it before you report a placement as the book’s. **火星 and 鈴星 take ' +
        'a seat apiece from the year’s triplicity and the birth hour never enters** unless ' +
        'huoling is set to hour, which counts on from those seats as most modern boards do. ' +
        '**解神 is placed off the birth year**: it is the star modern boards call 年解, and ' +
        'the star they call 解神, placed off the month, is another one this board does not ' +
        'carry — neither board is wrong where the two differ. **Under the default sihua, 壬 ' +
        'gives 化科 to 天府**, not to 左輔; sihua set to zuofu moves that one cell, and ' +
        'tianxiang moves 庚’s 化忌 from 天同 to 天相. **The ring of 長生 goes forward for a man ' +
        'and back for a woman whatever the year**; most modern boards turn it by the polarity ' +
        'of the year as well, which is changsheng set to polarity. ' +
        'gender is needed only for the 大限, the 小限 and the two rings; without it the seats ' +
        'are complete and those four are absent, which is the right answer and not a degraded ' +
        'one. Do not guess it. ' +
        'It reports where the seats fall and what the book grades them. It does not say what a ' +
        'seat means, which palace matters, or how a life goes: that a seat is named 妻妾 is a ' +
        'name and not an assignment, and a 落陷 is not a misfortune. Those need a question to ' +
        'have been asked and belong to the reader.',
      inputSchema: {
        date: dateSchema,
        time: timeSchema,
        ...placeSchema,
        gender: z
          .enum(['male', 'female'])
          .optional()
          .describe(
            'Only the 大限, the 小限 and the rings of 長生 and 博士 depend on it. Do not guess it.',
          ),
        sihua: z
          .enum(['quanshu', 'zuofu', 'tianxiang'])
          .optional()
          .describe(
            'Which table of the four transformations. Default quanshu, the Ziwei Doushu Quanshu\'s own, which gives ren its ke to tianfu. zuofu is that table with the one cell moved to zuofu, as the Ziwei Doushu Jielan of 1581 and some modern schools have it — tianxiang is the book\'s table with geng\'s ji moved from tiantong to tianxiang, as the Zhanyan school reads it. Each moves one cell and everything else on the table is the book\'s.',
          ),
        huoling: z
          .enum(['fixed', 'hour'])
          .optional()
          .describe(
            'How 火星 and 鈴星 are placed. Default fixed: a seat apiece from the triplicity of the year, which is all the Ziwei Doushu Quanshu states. hour takes each seat as where the 子 hour stands and counts forward one palace a double hour to the hour of birth, as a manual of 1986 prints it and as most modern boards are drawn. The two agree only for a birth in the 子 hour.',
          ),
        daxian: z
          .enum(['adjacent', 'ming'])
          .optional()
          .describe(
            'Where the first decade of the 大限 opens. Default adjacent, the palace beside the 命宮, which is the Ziwei Doushu Quanshu\'s. ming opens it in the 命宮 itself, as the Ziwei Doushu Jielan of 1581 works it and a manual of 1986 states it. Same opening age and same direction under both; every decade stands one palace apart between them. Needs gender, like the 大限 itself.',
          ),
        changsheng: z
          .enum(['gender', 'polarity'])
          .optional()
          .describe(
            'Which way the ring of 長生 is walked. Default gender: forward for a man and back for a woman, as the Ziwei Doushu Quanshu states it. polarity goes forward for a man of a yang year or a woman of a yin year and back for the others, as the Ziwei Doushu Jielan of 1581 states it and most modern boards are drawn. The two part only for a birth in a yin year. Needs gender, like the ring itself.',
          ),
        palace_phase: z
          .enum(['branch', 'jielan'])
          .optional()
          .describe(
            'Which phase of the five each palace has, which is what a star\'s own phase is read against where it fell. No star moves. Default branch: the phase of the palace\'s earthly branch; the Ziwei Doushu Quanshu works one palace so, yin as wood, and no text read states the twelve. jielan is the table the Ziwei Doushu Jielan of 1581 states whole: yin, mao and chen wood; si and shen earth; wu and wei fire; you and xu metal; hai, zi and chou water. The two part at chou, chen, si, wei, shen and xu.',
          ),
        ziwei_year_boundary: z
          .enum(['lichun', 'chunjie'])
          .optional()
          .describe(
            'Which reckoning gives THIS BOARD its year, and so seats the four transformations. Not the pillars\' year_boundary, which is the layer under every board and is asked for separately: this board counts its month and its day on the lunar calendar, so it defaults to chunjie where the pillars default to lichun. A birth in the weeks between the two lays out two different boards.',
          ),
        ...optionSchema,
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const { moment, label } = resolveInput(args, context);
        const options: ZiweiOptions = { ...DEFAULT_ZIWEI_OPTIONS };
        if (args.gender) options.gender = args.gender;
        if (args.sihua) options.sihua = args.sihua;
        if (args.huoling) options.huoling = args.huoling;
        if (args.daxian) options.daxian = args.daxian;
        if (args.changsheng) options.changsheng = args.changsheng;
        if (args.palace_phase) options.palacePhase = args.palace_phase;
        if (args.ziwei_year_boundary) options.yearBoundary = args.ziwei_year_boundary;

        const board = computeZiwei(moment, options);

        return ok(
          [
            `${t('cli.field.place')}: ${label}`,
            '',
            // The almanac's line stays out, as it does under 八字: this is the
            // moment read as a person.
            formatMoment(moment, t, {
              almanac: false,
              divergences: { board: 'ziwei', options: board.options },
            }),
            '',
            formatZiwei(board, t),
            formatWarnings(moment, t),
          ]
            .filter((part) => part !== '')
            .join('\n'),
        );
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerComputeTaiyi(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'compute_taiyi',
    {
      title: 'Lay the 太乙 board of a year, of a day or of an hour',
      description:
        'Lays the 太乙神數 board of a year in the 歲計, the register of the year, from ' +
        '《太乙金鏡式經》 (王希明, 唐, c. 730). It places 太乙 itself, which walks eight ' +
        'palaces and never the centre (太乙不入中宮) at three years a palace; the two eyes — ' +
        '文昌 the lower, 始擊 the upper; 計神 and 合神; the 主算 and 客算 counted from the ' +
        'two eyes; the 大將 and 參將 each count seats; the 定算, a third count taken from the 定目 by ' +
        'the rule of 《太乙數統宗大全》卷四, which that work lays and the 金鏡 does not; the 八門直使; the 三基 (君基 臣基 ' +
        '民基), 五福, and 大遊. It also names the conditions 卷三 states — 掩 擊 迫 囚 關 ' +
        '格 對 — each with the fortune that chapter gives it, and 杜, the word the 《太乙數統宗大全》 ' +
        'writes where both generals of one party stand in the centre, which comes with no ' +
        'fortune because that work gives it none. 掩 of the host’s 大將 by 始擊 comes without one ' +
        'too: the chapter makes it turn on whether the host’s count is 和, and names no test. ' +
        'The input is a year and nothing else, or under ji riji a date and nothing else, or under ' +
        'ji shiji a date, a time and a place, as every board of an hour takes them; never ' +
        'somebody’s birth. This board is 太乙主天 and its subject is the year, the day or the hour ' +
        'the world is standing in, never a person. ' +
        'Three things to state when reporting it. **The nine palaces are not numbered as a Qi ' +
        'Men chart numbers them**: 卷二 says 九宮皆差一位, so 一宮 is the north-west here ' +
        'and the north there, and every number is one seat off the 洛書. **It never says who ' +
        'is 主 and who is 客** — identifying host and guest is the first interpretive act the ' +
        'system asks for, and it is the reader’s, exactly as choosing a 用神 is. **It is ' +
        'checked against texts and not against a fully independent implementation**: the one ' +
        'open program that lays the board, kintaiyi, agrees on nearly every cell of the tables ' +
        'but copies most of them instead of computing them. 卷三 prints a 立成 of seventy-two rows twice over and 卷一, 卷六 and ' +
        '卷九 work individual boards, which is the tradition auditing itself and is weaker ' +
        'evidence than a second program would be. Four things on it are also checked from ' +
        'outside the manuals — the palace 太乙 stands in against the eleven dated positions ' +
        '《南齊書》卷一 records, the 五福 against the three temples the Song court built for ' +
        'it in 984, 1029 and 1074, the 三基 against three dated entries, and the 參將 rule, ' +
        'which 《太乙金鏡式經》 only exemplifies and 《太乙數統宗大全》 states. ' +
        'The received readings of this board are dynastic — which state falls, which year an ' +
        'army breaks — and are not here. It names positions and numbers and stops.',
      inputSchema: {
        ji: z
          .enum(['nianji', 'riji', 'shiji'])
          .optional()
          .describe(
            'Which register the board is laid in. Default nianji, 歲計, the board of a year: pass year. riji, 日計, is the board of a day: pass date and no year. It counts one arrangement a day from the days the Taiyi Tongzong and the Taiyi Dunju date, reads it in the table day_table chooses, and carries 太乙, the two eyes, the three counts and their generals and the conditions. The gate, the 三基, the 五福 and the 大遊 are the year\'s alone, so do not supply them for a day or an hour. shiji, 時計, is the board of a double hour: pass a place, with date and time or neither for the present, and no year. It counts one arrangement a double hour from the first hour of a jiazi or a jiawu day, holds what the day\'s board holds, and is read in the yin table from the day after the summer solstice to the winter one.',
          ),
        day_table: z
          .enum(['solstice', 'yang'])
          .optional()
          .describe(
            'Under ji riji only: which table the day is read in. Default solstice, the Taiyi Dunju\'s: the yin table from the day after the summer solstice, the yang table from the day after the winter one. yang reads every day in the yang table, as the Taiyi Jinjing Shijing and the Taiyi Taojin Ge lay the days they date. The numbered arrangement is the same under both; from the day after the summer solstice to the winter solstice the two lay different boards.',
          ),
        date: z
          .string()
          .optional()
          .describe(
            'Under ji riji and ji shiji: the day, YYYY-MM-DD. Omit it for the present. Under riji today is taken on the 120°E meridian the calendar is reckoned on, and the answer says which date was laid; under shiji it is the date on the clock at the place.',
          ),
        // The instant and the place, for the board of an hour alone.
        time: timeSchema,
        ...placeSchema,
        true_solar_time: optionSchema.true_solar_time,
        day_boundary: optionSchema.day_boundary,
        year: z
          .number()
          .int()
          .optional()
          .describe(
            'Under ji nianji, and needed there: the year the board is laid on, counted from 立春 as the pillars are unless ' +
              'taiyi_year_boundary says otherwise. Astronomical numbering, so 1 BCE is 0.',
          ),
        taiyi_year_boundary: z
          .enum(['lichun', 'dongzhi'])
          .optional()
          .describe(
            'Where the counted year begins. Default lichun, where the pillars turn; no text is behind it and it is a convention. dongzhi is the Taiyi Tongzong\'s: its year runs from one winter solstice to the next, so the year named opens at the solstice before the civil year of that number. The board of a named year is the same under either; what changes is which year a date between the solstice and 立春 belongs to, and the transcript says which was asked.',
          ),
        ge_host: z
          .enum(['ke', 'zhuke'])
          .optional()
          .describe(
            'Whose bodies the condition 格 is marked for. Default ke: the guest\'s eye and the guest\'s two generals alone, as the Taiyi Jinjing Shijing names them. zhuke marks the host\'s two generals as well, as the Taiyi Tongzong does. Two works, not two copies of one, and each is followed as its own.',
          ),
        wenchang_taiyi: z
          .enum(['qiu', 'guan', 'yan'])
          .optional()
          .describe(
            'What 文昌 standing in 太乙\'s own palace is called. Default qiu, the Taiyi Jinjing Shijing\'s name. guan is an earlier master\'s name, which the Taiyi Tongzong quotes and lists the arrangement under; yan is what the Tongzong calls it where it explains that condition. The board does not move; the condition it is filed under does.',
          ),
        dayou_eye: z
          .enum(['jinjing', 'tongzong'])
          .optional()
          .describe(
            'How the eye of the 大遊 is counted. Default jinjing, the Taiyi Jinjing Shijing\'s: the 大遊\'s years reduced by seventy-two, then by eighteen. tongzong is the Taiyi Tongzong\'s: 216 added to the years 太乙 is counted on, reduced by 188, then by eighteen. Both walk the eye from 天道 over the sixteen gods, held twice at 乾 and 坤, and they put it on the same god in one year in nine. Neither work dates a seat of the eye, so neither count has been checked against a dated board.',
          ),
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const options = { ...DEFAULT_TAIYI_OPTIONS };
        if (args.taiyi_year_boundary) options.yearBoundary = args.taiyi_year_boundary;
        if (args.ge_host) options.geHost = args.ge_host;
        if (args.wenchang_taiyi) options.wenchangTaiyi = args.wenchang_taiyi;
        if (args.dayou_eye) options.dayouEye = args.dayou_eye;
        if (args.ji) options.ji = args.ji;
        if (args.day_table) options.dayTable = args.day_table;
        refuseOtherRegister(
          {
            ji: args.ji,
            dayTable: args.day_table,
            yearBoundary: args.taiyi_year_boundary,
            dayouEye: args.dayou_eye,
          },
          (parameter) =>
            parameter.id === 'yearBoundary'
              ? 'taiyi_year_boundary'
              : parameter.id.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`),
        );
        if (options.ji === 'nianji' && args.date !== undefined) {
          throw new ChartError('REGISTER_WANTS_YEAR', { register: options.ji });
        }
        if (options.ji === 'shiji' && args.year === undefined) {
          const { moment, label } = resolveInput(args, context);
          const board = taiyiHourBoard(moment, options, ephemerisOf(context));
          const warnings = formatWarnings(moment, t);
          return ok(
            [
              `${t('cli.field.place')}: ${label}`,
              '',
              formatMoment(moment, t, {
                almanac: false,
                divergences: { board: 'taiyi', options: board.options },
              }),
              '',
              formatTaiyi(board, t),
              ...(warnings ? ['', warnings] : []),
            ].join('\n'),
          );
        }
        if (options.ji === 'riji' && args.year === undefined) {
          const date = args.date ?? taiyiDateAt(julianDayFromMillis(Date.now()));
          return ok(formatTaiyi(taiyiDayBoard({ date }, options, ephemerisOf(context)), t));
        }
        if (args.year === undefined) throw new ChartError('YEAR_NEEDED');
        return ok(formatTaiyi(taiyiBoard({ year: args.year }, options), t));
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerSolarTerms(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'solar_terms',
    {
      title: 'The twenty-four solar terms of a year',
      description:
        'Lists the twenty-four solar terms of a year with the exact instant each begins, as ' +
        'read in a timezone. The terms are what the year and month pillars turn on, and what ' +
        'fixes the ju, so this is the tool for questions about when a month or a year changes. ' +
        'The zone matters: a term beginning at 00:30 in Shanghai began the previous evening in ' +
        'Rome, and the two calendars date it to different days.',
      inputSchema: {
        year: z.number().int().min(1800).max(2399).describe('Gregorian year. Ephemerides cover 1800-2399.'),
        timezone: z
          .string()
          .optional()
          .describe('IANA identifier the instants are read in. Default: the server\'s zone.'),
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const timezone = args.timezone ?? systemTimezone();
        const terms = solarTermsOfYear(args.year, timezone, ephemerisOf(context));
        return ok(`${timezone}\n\n${formatSolarTerms(terms, args.year, timezone, t)}`);
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerLunarDate(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'lunar_date',
    {
      title: 'The lunar date of a moment',
      description:
        'Gives the Chinese lunisolar date of an instant: the year, the month, whether that ' +
        'month is the intercalary repetition, and the day. ' +
        'The calendar is reckoned on 120°E by convention, not on the timezone you pass: it is ' +
        'a published artefact, so the same instant carries the same lunar date in Rome and in ' +
        'Beijing. The timezone only says which instant you mean.',
      inputSchema: {
        date: dateSchema,
        time: timeSchema,
        timezone: z.string().optional().describe('IANA identifier of the clock the date is read on.'),
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const { moment } = resolveInput(args, context);
        const lunar = lunarDate(moment.julianDayUT, ephemerisOf(context));
        const leap = lunar.leap ? `${t('cli.value.leapMonth')} ` : '';

        return ok(
          [
            formatMoment(moment, t),
            '',
            `${t('cli.heading.calendar')}`,
            `  ${lunar.year} · ${leap}${lunar.month}/${lunar.day}`,
            formatWarnings(moment, t),
          ]
            .filter((part) => part !== '')
            .join('\n'),
        );
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerDrawQimenChart(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'draw_qimen_chart',
    {
      title: 'Draw a Qi Men chart',
      description:
        'Renders a chart as an SVG picture of the nine palaces, south at the top as the ' +
        'tradition draws it, framed by the eight directions and the twelve branches so that ' +
        'the picture says which way it faces. Every name on it is said aloud in a band ' +
        'underneath, so it can be read by somebody who does not read Chinese. ' +
        'CALL THIS AFTER compute_qimen_chart, not instead of it: a picture carries the glyphs ' +
        'and their readings and names the schools that laid the board, but not the warnings. ' +
        'Show the person both, or show them the data alone. ' +
        'With system rijia it draws the board of the day on the same grid and inside the same ' +
        'frame: a gate, a star of the day\'s own nine and the palace in each of the nine, the ' +
        'centre holding a star and no gate, and 喜神 marked along the foot of the palace its ' +
        'bearing falls in. The twelve hours of that day are not on the picture: they are a ' +
        'table, and they are in what compute_qimen_chart returned.',
      inputSchema: {
        date: dateSchema,
        time: timeSchema,
        ...placeSchema,
        ...optionSchema,
        ...qimenSchema,
        size: z.number().int().min(240).max(2048).optional().describe('Side in pixels. Default 900.'),
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const { moment } = resolveInput(args, context);
        const labels = chartLabels(t);
        const PILLARS = [
          moment.pillars.year,
          moment.pillars.month,
          moment.pillars.day,
          moment.pillars.hour,
        ]
          // The word and the name it renders, as everywhere else on the board.
          .map((pair) => `${sayGanzhi(pair, t)} ${pair.hanzi}`)
          // A visible separator, not spaces: SVG collapses runs of whitespace,
          // so four pillars set three spaces apart arrive as one long phrase.
          .join(' / ');

        // A family is a board of its own and so is its drawing: the same grid
        // and frame, with the schools and the names said under it, since this
        // too leaves with no transcript beside it.
        if (moment.options.system === 'rijia') {
          const day = computeDayChart(moment, moment.options);
          return ok(
            renderDaySvg(day, {
              size: args.size ?? 900,
              schools: divergenceLines('qimen', day.options, moment.options, t),
              // The day's own nine, under the name the drawing reads a star by.
              labels: {
                ...labels,
                star: Object.fromEntries(
                  DAY_STARS.map((star) => [star.id, t(`label.dayStar.${star.id}` as MessageKey)]),
                ),
              },
              compass: labels.direction,
              captions: {
                between: t('cli.between.items'),
                ju: `${day.yang ? t('cli.value.yangDun') : t('cli.value.yinDun')} · ${t(`label.term.${day.term.id}` as MessageKey)} ${day.term.hanzi}`,
                pillars: PILLARS,
                readings: t('cli.heading.readings'),
              },
            }),
          );
        }
        // The board of the year or of the month, on the hour's grid with nothing
        // weighed.
        if (moment.options.system === 'nianjia' || moment.options.system === 'yuejia') {
          const year =
            moment.options.system === 'yuejia'
              ? computeMonthChart(moment, moment.options)
              : computeYearChart(moment, moment.options);
          const laidOn = 'month' in year ? year.month : year.year;
          return ok(
            renderChartSvg(year, {
              size: args.size ?? 900,
              schools: divergenceLines('qimen', year.options, moment.options, t),
              labels,
              compass: labels.direction,
              captions: {
                between: t('cli.between.items'),
                ju: `${t('cli.value.yinDun')} ${year.ju.number} · ${t(`label.yuan.${year.yuan.id}` as MessageKey)} ${year.yuan.hanzi}`,
                pillars: `${sayGanzhi(laidOn, t)} ${laidOn.hanzi}`,
                chief: `${t('cli.field.chief')} ${labels.star[year.chief.star.id]} ${year.chief.star.hanzi}`,
                chiefGate: `${t('cli.field.chiefGate')} ${labels.gate[year.chiefGate.gate.id]} ${year.chiefGate.gate.hanzi}`,
                readings: t('cli.heading.readings'),
              },
            }),
          );
        }
        const chart = computeQimenChart(moment, moment.options);

        const svg = renderChartSvg(chart, {
          size: args.size ?? 900,
          // Which schools laid it, on the picture: this is the half of a board
          // that travels with no transcript beside it.
          schools: divergenceLines('qimen', chart.options, moment.options, t),
          // The palaces are written in words, each beside the name it
          // renders — the same drawing the web surface serves.
          labels,
          // And the frame of directions around it, for the same reason: the
          // answer to "which way" is half of what a chart is asked for.
          compass: labels.direction,
          captions: {
            between: t('cli.between.items'),
            ju: `${chart.ju.yang ? t('cli.value.yangDun') : t('cli.value.yinDun')} ${chart.ju.number}`,
            pillars: PILLARS,
            chief: `${t('cli.field.chief')} ${labels.star[chart.chief.star.id]} ${chart.chief.star.hanzi}`,
            chiefGate: `${t('cli.field.chiefGate')} ${labels.gate[chart.chiefGate.gate.id]} ${chart.chiefGate.gate.hanzi}`,
            // The band under the grid. A palace has room for a configuration's
            // name and not for its fortune, and 伏吟 and 反吟 have no palace at
            // all — without this the picture is silent about both.
            configurations: t('cli.heading.patterns'),
            // And the band under that, where every name is said aloud. A model
            // has no use for a reading and the person it hands the picture to
            // does: this is the one output here that leaves for a screen
            // nobody controls, with no table beside it to look a glyph up in.
            readings: t('cli.heading.readings'),
          },
        });

        return ok(svg);
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

export function registerDrawLiuren(server: McpServer, context: ToolContext): void {
  server.registerTool(
    'draw_liuren',
    {
      title: 'Draw a 大六壬 board',
      description:
        'Renders a Liu Ren board as an SVG: a ring of twelve rather than a grid of nine, with ' +
        'each palace of the 地盤 carrying the general above it and the 天盤 branch over its own ' +
        'ground, the four lessons written right to left, and the three transmissions read ' +
        'downwards. ' +
        'Every name on it is said aloud in a band underneath, so the picture can be read by ' +
        'somebody who does not read Chinese. ' +
        'CALL THIS AFTER compute_liuren, not instead of it: a picture carries the glyphs and ' +
        'their readings but not the warnings, and not the rule that drew the transmissions in ' +
        'words. Show the person both, or show them the data alone.',
      inputSchema: {
        date: dateSchema,
        time: timeSchema,
        ...placeSchema,
        yuejiang: z
          .enum(['zhongqi', 'true'])
          .optional()
          .describe(
            'When the general of the month 月將 changes. Default zhongqi: at each 中氣. true is the 景祐六壬神定經\'s: when the Sun enters the next stretch of the lodges, counted on the equator from the stars themselves. Precession has parted the two, so today the second is from two weeks to three and a half weeks later, and a board laid in between turns its heaven plate one branch differently, with other lessons and transmissions.',
          ),
        guiren: z.enum(['chou', 'wei']).optional().describe('Which verse seats the 貴人.'),
        shehai: z.enum(['palace', 'depth', 'depthDay']).optional().describe('Which comes first in 涉害.'),
        shehai_from: z
          .enum(['next', 'seat'])
          .optional()
          .describe('Under shehai depth and depthDay: whether the starting palace is counted.'),
        fanyin: z.enum(['shang', 'xing']).optional().describe('The last transmission of a 返吟 board.'),
        fuyin: z.enum(['zhi', 'chong']).optional().describe('The middle transmission of a 伏吟 board on a 乙 day.'),
        ...optionSchema,
        size: z.number().int().min(240).max(2048).optional().describe('Side in pixels. Default 900.'),
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        const { moment } = resolveInput(args, context);
        const options: LiurenOptions = { ...DEFAULT_LIUREN_OPTIONS };
        if (args.yuejiang) options.yuejiang = args.yuejiang;
        if (args.guiren) options.guiren = args.guiren;
        if (args.shehai) options.shehai = args.shehai;
        if (args.shehai_from) options.shehaiFrom = args.shehai_from;
        if (args.fanyin) options.fanyin = args.fanyin;
        if (args.fuyin) options.fuyin = args.fuyin;

        const board = liurenBoard(liurenRequest(moment, options, ephemerisOf(context)), options);

        return ok(
          renderLiurenSvg(board, {
            size: args.size ?? 900,
            schools: divergenceLines('liuren', board.options, moment.options, t),
            labels: liurenLabels(t),
            heading:
              `${sayGanzhi(board.day, t)} ${board.day.hanzi} · ${board.hour.hanzi} · ` +
              `${t('cli.field.yuejiang')} ${board.yuejiang.hanzi} ${board.yuejiang.branch.hanzi}`,
            // The names said aloud under the ring, as on the chart's plate and
            // for the same reason: whoever is shown this picture is being shown
            // twelve branches and twelve generals with no table beside them.
            readings: t('cli.heading.readings'),
          }),
        );
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}

/**
 * Choosing a time, which is the oldest thing the art was used for.
 *
 * The other tools answer *what stands now*. This one answers *when, in a
 * stretch of days, does something stand — and which way is it*. The direction
 * is half the answer and is never dropped: an interval does not hold a good
 * hour, it holds an hour in which something stands to the southeast.
 */
export function registerScanMoments(server: McpServer, context: ToolContext): void {
  const ids = (entries: readonly { id: string }[]): [string, ...string[]] =>
    entries.map((entry) => entry.id) as [string, ...string[]];

  server.registerTool(
    'scan_moments',
    {
      title: 'Scan an interval for the charts standing over it',
      description:
        'Walks an interval and reports every chart that stands over part of it, narrowed to the ' +
        'palaces answering what you asked for. Use it when someone wants to CHOOSE a time — ' +
        'when to sign, to travel, to ask — rather than to read one. ' +
        'Give from and to as dates; both are required, and the interval cannot exceed a year. ' +
        'Narrow it with gate, star, spirit, stem, towards, min_strength and without. Naming ' +
        'nothing returns every palace of every hour, which is a great deal of output and rarely ' +
        'what is wanted. ' +
        'Each answer carries the direction of the palace, and the direction is half of it: report ' +
        'both the hour and the way to face, never the hour alone. ' +
        'It ranks nothing and recommends nothing. There is no score in the output and no order ' +
        'but time, because a palace answering a question is a fact and a palace being a good ' +
        'place to be is a reading — yours to make if the person wants one, and yours to own. ' +
        'An empty answer means the arrangement did not occur in that interval; say so plainly ' +
        'rather than loosening the question and presenting the result as what was asked. ' +
        'Which gate suits which undertaking is not applied here: the purposes resource carries ' +
        'what the tradition puts under each gate, and if you use it to choose a gate, you ' +
        'applied it and you say so. The stems, stars and spirits as significators are in no ' +
        'table on this server; if you supply a mapping from those, say it is yours. ' +
        'With system rijia it walks boards of the day and answers with dates: the days on which ' +
        'the gate or the star you name stands in the direction the person is taking. It reads ' +
        'gate, towards, star with one of that board\'s nine, xishen and clear_of; spirit, stem, ' +
        'min_strength, without and born are the hour board\'s and are refused beside it. Take the ' +
        'direction from the person, and never name one of the dates as the best. ' +
        'Call compute_qimen_chart for the whole board of any hour or day this returns.',
      inputSchema: {
        from: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('First day of the interval, YYYY-MM-DD, local at the place. Required.'),
        to: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Day the interval ends, exclusive. Required.'),
        gate: z
          .enum(ids(ALL_GATES))
          .optional()
          .describe(
            'One of the eight gates, e.g. kaimen 開門, or zhong 中, the ninth, which only a board laid under gate_seats nine carries.',
          ),
        // One list for two boards: 天符 of the day and 天輔 of the hour share an
        // identifier, and the handler holds each name to the board it is on.
        star: z
          .enum([...new Set([...ids(STARS), ...ids(DAY_STARS)])] as [string, ...string[]])
          .optional()
          .describe(
            'One of the nine stars of the board walked: tianpeng to tianying on a board of the hour, e.g. tianxin 天心; under system rijia one of the day\'s own, taiyi, sheti, xuanyuan, zhaoyao, tianfu (天符), qinglong, xianchi, taiyin or tianyi.',
          ),
        xishen: z
          .boolean()
          .optional()
          .describe(
            'Under system rijia only: admits only the palace the spirit of joy 喜神 stands in on each day. A bearing the almanac prints, and no recommendation.',
          ),
        spirit: z
          .enum(SPIRIT_IDS as unknown as [string, ...string[]])
          .optional()
          .describe(
            'One of the spirits. A chart shows eight, and which eight is what `spirits` decides: under the default, the half of the year names the middle pair, so gouchen and zhuque stand in a yang chart and baihu and xuanwu in a yin one. Under `spirits: fixed` the same eight stand in both. So this criterion and that parameter are read together — a name matched here is a name the board was laid to carry.',
          ),
        stem: z.enum(ids(STEMS)).optional().describe('A stem on either plate of the palace.'),
        towards: z
          .array(z.enum(['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']))
          .optional()
          .describe('Directions the palace may face. The centre faces none and never answers.'),
        min_strength: z
          .enum(['wang', 'xiang', 'xiu', 'qiu', 'si'])
          .optional()
          .describe(
            'The weakest seasonal state admitted, strongest first (旺相休囚死). Filters the star and the gate of the palace.',
          ),
        without: z
          .array(z.enum(PATTERN_IDS as unknown as [string, ...string[]]))
          .optional()
          .describe(
            'Configurations that rule a palace out — or the whole hour, for fuyin and fanyin, which belong to the board.',
          ),
        clear_of: z
          .array(z.enum(ALMANAC_BAR_IDS as unknown as [string, ...string[]]))
          .optional()
          .describe(
            'What the almanac holds against a time or a bearing, to be left out: suipo 歲破, the palace holding the branch that faces the year; yuepo 月破, the day whose branch faces its month; jielu 截路空亡, the hour whose stem is 壬 or 癸, refused under system rijia. Set it when the person asks for it, and say in your answer which were set. It takes answers away and orders none: what is left has not been called good.',
          ),
        born: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(
            'Date of birth. Admits only the palaces the 本命 stands on — the year pillar of that birth, on either plate — which is the criterion 《遁甲演義》 asks a scan for. The other criteria say what makes a palace worth standing in; this one says which palaces are that person\'s. It reports no verdict about them.',
          ),
        born_time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe('Clock time of the birth. Default noon; it decides the year pillar only for a birth within hours of 立春.'),
        born_timezone: z
          .string()
          .optional()
          .describe('IANA zone of the birth. Default the interval\'s own.'),
        ...placeSchema,
        ...optionSchema,
        ...qimenSchema,
        lang: langSchema,
      },
    },
    async (args) => {
      const t = translatorFor(args.lang);
      try {
        // The place and the options are resolved by the same code every other
        // tool uses; only the interval is this tool's own.
        const { moment, place, label } = resolveInput({ ...args, date: args.from, time: '00:00' }, context);
        const zone = moment.input.timezone;

        const { system } = moment.options;
        requireReadCriteria(
          system,
          Object.fromEntries(
            (
              [
                ['spirit', 'spirit', args.spirit],
                ['stem', 'stem', args.stem],
                ['minStrength', 'min_strength', args.min_strength],
                ['excludes', 'without', args.without?.length ? args.without : undefined],
                ['benming', 'born', args.born],
                ['jielu', 'clear_of jielu', args.clear_of?.includes('jielu') || undefined],
                ['xishen', 'xishen', args.xishen],
              ] as const
            ).flatMap(([id, name, value]) => (value === undefined ? [] : [[id, name]])),
          ),
        );
        const known = system === 'rijia' ? DAY_STARS : STARS;
        if (args.star && !known.some(({ id }) => id === args.star)) {
          throw new ChartError('UNKNOWN_IDENTIFIER', { parameter: 'star', value: args.star });
        }
        if (system === 'rijia' && args.gate === 'zhong') {
          throw new ChartError('UNKNOWN_IDENTIFIER', { parameter: 'gate', value: args.gate });
        }
        const walked = [
          { date: args.from, time: '00:00', timezone: zone },
          { date: args.to, time: '00:00', timezone: zone },
          place,
          moment.options,
          ephemerisOf(context),
        ] as const;

        const clearOf = args.clear_of as ScanCriteria['clearOf'];
        const leftOut = clearOf?.length ? [formatClearOf(clearOf, t)] : [];
        if (system === 'rijia') {
          const days = matchDays(scanDays(...walked), {
            ...(args.gate ? { gate: args.gate as GateId } : {}),
            ...(args.star ? { star: args.star as DayStarId } : {}),
            ...(args.towards?.length ? { directions: args.towards } : {}),
            ...(args.xishen ? { xishen: true } : {}),
            ...(clearOf?.length ? { clearOf: clearOf as DayScanCriteria['clearOf'] } : {}),
          });
          return ok(
            [
              `${t('cli.field.place')}: ${label}`,
              t('cli.heading.scan', { from: args.from, to: args.to }),
              ...leftOut,
              '',
              formatDayScan(days, t, moment.options),
            ].join('\n'),
          );
        }

        const runs = scanCharts(...walked);

        const criteria: ScanCriteria = {};
        if (args.gate) criteria.gate = args.gate as ScanCriteria['gate'];
        if (args.star) criteria.star = args.star as ScanCriteria['star'];
        if (args.spirit) criteria.spirit = args.spirit as ScanCriteria['spirit'];
        if (args.stem) criteria.stem = args.stem as ScanCriteria['stem'];
        if (args.towards?.length) criteria.directions = args.towards;
        if (args.min_strength) criteria.minStrength = args.min_strength;
        if (args.without?.length) criteria.excludes = args.without as ScanCriteria['excludes'];
        if (clearOf?.length) criteria.clearOf = clearOf;
        if (args.born) {
          // The same resolution the chart tool's 年命 uses: the birth's own
          // zone wins over the interval's place, and the birth is read on the
          // clock, not the sun. Resolving it like the interval would let a
          // `location_id` zone, or the solar correction, move a birth near
          // 立春 across it — and admit another year's palaces.
          criteria.benming = resolveBirth(args, zone, moment.options, context).pillars.year;
        }

        const matches = matchRuns(runs, criteria);

        return ok(
          [
            `${t('cli.field.place')}: ${label}`,
            t('cli.heading.scan', { from: args.from, to: args.to }),
            ...leftOut,
            '',
            formatScan(matches, t, moment.options),
          ].join('\n'),
        );
      } catch (error) {
        return fail(describeError(error, t));
      }
    },
  );
}
