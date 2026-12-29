import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { PARAMETERS } from '@shipan/core';
import { translate } from '@shipan/i18n';
import { createServer, SERVER_NAME } from '../src/server.js';

/**
 * The server is exercised through a real client over an in-memory transport,
 * so that the schemas, the descriptions and the results are the ones a client
 * would actually receive rather than the ones the handlers happen to return.
 */
let client: Client;

beforeAll(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'test', version: '0' });
  await Promise.all([createServer().connect(serverSide), client.connect(clientSide)]);
});

/** Beijing, so that no test depends on where it runs. */
const BEIJING = {
  latitude: 39.9075,
  longitude: 116.3972,
  timezone: 'Asia/Shanghai',
  date: '2024-06-15',
  time: '14:00',
  day_boundary: 'midnight' as const,
  true_solar_time: false,
};

async function call(name: string, args: Record<string, unknown>): Promise<string> {
  const result = (await client.callTool({ name, arguments: args })) as {
    content: { type: string; text: string }[];
    isError?: boolean;
  };
  return result.content.map((part) => part.text).join('\n');
}

async function failing(name: string, args: Record<string, unknown>): Promise<string> {
  const result = (await client.callTool({ name, arguments: args })) as {
    content: { text: string }[];
    isError?: boolean;
  };
  expect(result.isError).toBe(true);
  return result.content.map((part) => part.text).join('\n');
}

describe('what the server offers', () => {
  it('names itself', async () => {
    expect(client.getServerVersion()?.name).toBe(SERVER_NAME);
  });

  it('exposes the tools an agent needs and no others', async () => {
    const { tools } = await client.listTools();

    expect(tools.map((tool) => tool.name).sort()).toEqual([
      'compute_bazi',
      'compute_liuren',
      'compute_qimen_chart',
      'compute_qizheng',
      'compute_taiyi',
      'compute_ziwei',
      'draw_liuren',
      'draw_qimen_chart',
      'lunar_date',
      'scan_moments',
      'search_location',
      'solar_terms',
    ]);
  });

  it('tells an agent what not to do', async () => {
    const { tools } = await client.listTools();
    const byName = new Map(tools.map((tool) => [tool.name, tool.description ?? '']));

    // The three ways an agent produces something plausible and wrong, each
    // headed off in the description of the tool that would produce it.
    expect(byName.get('compute_qimen_chart')).toMatch(/OMIT date and time/);
    expect(byName.get('search_location')).toMatch(/do not invent/i);
    expect(byName.get('draw_qimen_chart')).toMatch(/not instead of it/);
    expect(byName.get('draw_liuren')).toMatch(/not instead of it/);
    expect(byName.get('compute_bazi')).toMatch(/do not guess/i);
    // The two ways a model reading a 太乙 board goes plausibly wrong: carrying
    // a Qi Men chart's palace numbers across, and deciding for the reader
    // which party is which.
    expect(byName.get('compute_taiyi')).toMatch(/九宮皆差一位/);
    expect(byName.get('compute_taiyi')).toMatch(/never says who is 主 and who is 客/);
    // The board of the other 式 answers a question asked now, and the mistake
    // worth heading off is laying it for a birth as if it were a natal chart.
    expect(byName.get('compute_liuren')).toMatch(/not for a birth/i);
    expect(byName.get('compute_liuren')).toMatch(/does not choose the 用神/i);
    // The three things a model reading a 七政四餘 board gets confidently
    // wrong: counting the remainders, reading 羅睺 as Rahu, and taking the
    // lodge boundaries for a published table. The fourth remainder can now be
    // asked for, so what the description owes a model is the count *and* what
    // the fourth one is worth when it is there.
    expect(byName.get('compute_qizheng')).toMatch(/not measured like\s+the other three/i);
    expect(byName.get('compute_qizheng')).toMatch(/Say which count placed it/);
    expect(byName.get('compute_qizheng')).toMatch(/descending node here/i);
    expect(byName.get('compute_qizheng')).toMatch(/no epoch\s+enters|no epoch enters/i);

    // The one thing a model must be told before it reads this board, and that
    // a placement is the book's only where no parameter moved it. 「丙丁豬狗位」
    // was a transcription error, and the description must not carry it.
    expect(byName.get('compute_ziwei')).toMatch(/[Nn]othing on this board is in the sky/);
    expect(byName.get('compute_ziwei')).toMatch(/birth hour never enters/i);
    expect(byName.get('compute_ziwei')).toMatch(/wherever no parameter moves them/);
    expect(byName.get('compute_ziwei')).not.toMatch(/豬狗/);
    expect(byName.get('compute_ziwei')).toMatch(/name and not an assignment/i);
    // The two ways an agent turns a scan into something it is not: dropping
    // the direction, and answering a question that was not asked.
    expect(byName.get('scan_moments')).toMatch(/never the hour alone/i);
    expect(byName.get('scan_moments')).toMatch(/rather than loosening the question/i);
  });

  it('says where it stops, where an agent will read it', async () => {
    const { tools } = await client.listTools();
    const chart = tools.find((tool) => tool.name === 'compute_qimen_chart');

    // The boundary an agent has to be told, now that a fortune comes back with
    // each configuration: the fortune belongs to the arrangement, and reading
    // it as a verdict on the hour is the mistake worth naming outright.
    expect(chart?.description).toMatch(/arrangements only/i);
    expect(chart?.description).toMatch(/property of the arrangement/i);
    expect(chart?.description).toMatch(/does not rank/i);
    expect(chart?.description).toMatch(/not the server's\s+to make/i);
  });

  it('offers reference material without spending context on it', async () => {
    const { resources } = await client.listResources();

    expect(resources.map((resource) => resource.uri).sort()).toEqual([
      'shipan://reference/gates-stars-spirits',
      'shipan://reference/palaces',
      'shipan://reference/purposes',
      'shipan://reference/solar-terms',
    ]);
  });

  it('renders the reference material from the engine, not from a copy', async () => {
    const { contents } = await client.readResource({
      uri: 'shipan://reference/gates-stars-spirits',
    });
    const text = String(contents[0]?.text ?? '');

    expect(text).toContain('休門');
    expect(text).toContain('天蓬');
    expect(text).toContain('值符');
  });
});

describe('draw_qimen_chart, for a board of the day', () => {
  it('draws the day’s gates and stars on the grid, with its names and schools under it', async () => {
    const svg = await call('draw_qimen_chart', { ...BEIJING, system: 'rijia', lang: 'en' });

    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('太乙');
    expect(svg).toContain('休門');
    // It travels alone, so it says how its names are read and who laid it.
    expect(svg).toContain('How the names are said');
    expect(svg).toContain('金函玉鏡');
    // The bearing of the day is drawn, in the reader's word for it; the hours are not.
    expect(svg).toMatch(/class="mark"[^>]*>the spirit of joy<tspan[^>]*>\s喜神/);
    expect(svg).not.toContain('截路空亡');
    // And nothing of the hour board's: no chief along the foot.
    expect(svg).not.toMatch(/chief gate/);
  });
});

describe('compute_qimen_chart', () => {
  it('lays the board of a day as 寶鏡圖 does when day_gates and day_dun ask for it', async () => {
    const at = { ...BEIJING, date: '2026-08-28', time: '12:00', lang: 'en', system: 'rijia' };
    const shun = await call('compute_qimen_chart', { ...at, day_gates: 'shun', day_dun: 'yang' });
    expect(shun).toContain('with the sun on every day');
    expect(shun).toContain('does not divide');
  });

  it('names 門迫 by the palace controlling its gate when menpo asks for it', async () => {
    // 「門迫宮制門，宮迫門制宮」, 《吉凶格解》.
    const at = { ...BEIJING, date: '2026-01-30', time: '09:30', lang: 'en' };
    const gong = await call('compute_qimen_chart', { ...at, menpo: 'gongzhimen', yi_tomb: 'qian' });
    const ming = await call('compute_qimen_chart', at);

    expect(gong).toContain('that the palace it stands in controls');
    expect(gong).toContain('in the palace of 乾 qián, with 丙 bǐng');
    expect(ming).toContain('that controls the palace it stands in');
  });

  it('marks 三奇得使 with the chief gate when deshi asks for it', async () => {
    const at = { ...BEIJING, date: '2026-01-30', time: '09:30', lang: 'en' };
    const gate = await call('compute_qimen_chart', { ...at, deshi: 'zhishi' });
    const pair = await call('compute_qimen_chart', at);
    expect(gate).toContain('in the palace where the chief gate 值使 zhíshǐ stands');
    expect(pair).toContain('over the instrument of one of its two decades');
  });

  it('seats the spirits from the earth plate at a yin hour when spirit_seat asks for it', async () => {
    // 己巳, an hour the 奇門秘訣 calls yin: 「看地盤直符坐何宮，即於何宮起直符」.
    const at = { ...BEIJING, date: '2026-01-30', time: '09:30', lang: 'en' };
    const earth = await call('compute_qimen_chart', { ...at, spirit_seat: 'yinshi' });
    const heaven = await call('compute_qimen_chart', at);

    expect(earth).toContain('from the earth plate at an hour of 己 jǐ to 癸 guǐ');
    expect(heaven).toContain('where the chief 值符 zhífú stands on the heaven plate, at every hour');
    const spirits = (text: string) => text.slice(text.indexOf('What stands in each'));
    expect(spirits(earth)).not.toEqual(spirits(heaven));
  });

  it('carries the centre\'s stem with its host when centre_stem asks for it', async () => {
    // 陽遁六局 乙丑: the hour tables of 《御定奇門大全》 read 「乙景在巽」.
    const at = { ...BEIJING, date: '2026-01-30', time: '02:00', lang: 'en' };
    const host = await call('compute_qimen_chart', { ...at, centre_stem: 'host' });
    const centre = await call('compute_qimen_chart', at);

    expect(host).toContain('has moved with the stem of the palace it lodges in, and stands above 4');
    expect(centre).not.toContain('has moved with the stem of the palace it lodges in');
  });

  it('names the stems by the table of 《金函玉鏡》 when stem_pairs asks for it, and moves no plate', async () => {
    const at = { ...BEIJING, date: '2026-01-30', time: '02:00', lang: 'en' };
    const jinhan = await call('compute_qimen_chart', { ...at, stem_pairs: 'jinhan' });
    const shared = await call('compute_qimen_chart', at);

    // 庚 over 戊 in 乾, which the text weighs 「百事不可謀，為凶」, and 癸 over 戊
    // in 坤, which it names and does not weigh.
    expect(jinhan).toContain('太白天乙伏宮');
    expect(jinhan).toContain('青龍華蓋');
    expect(shared).not.toContain('太白天乙伏宮');
    // The cell both tables carry is in both.
    expect(jinhan).toContain('熒入太白');
    expect(shared).toContain('熒入太白');
  });

  it('lays the board of a day when that family is asked for, in a shape of its own', async () => {
    const text = await call('compute_qimen_chart', { ...BEIJING, system: 'rijia', lang: 'en' });

    expect(text).toContain('Qi Men board of the day');
    expect(text).toContain('太乙 tàiyǐ');
    expect(text).toContain('日家 rìjiā');
    // Told of its own divergence and of none of the hour board's.
    expect(text).toContain('金函玉鏡');
    expect(text).not.toContain('拆補');
    // The twelve hours stand beside it, each a name and none ranked.
    expect(text).toContain('Twelve hours of the day');
    expect(text).toContain('截路空亡 jiélùkōngwáng');
    expect(text).toContain('喜神 xǐshén');

    const turned = await call('compute_qimen_chart', {
      ...BEIJING,
      system: 'rijia',
      day_gates: 'zhuan',
      lang: 'en',
    });
    expect(turned).toContain('日家奇門');
  });

  it('lays the 太乙 board of a day on a date, and wants a year for the other', async () => {
    const text = await call('compute_taiyi', { ji: 'riji', date: '1561-06-23', lang: 'en' });
    expect(text).toContain('1561-06-23');
    expect(text).toContain('庚寅 gēngyín');
    expect(text).toContain('陰遁 yīndùn');
    expect(text).not.toContain('1/30');
    expect(await failing('compute_taiyi', { ji: 'riji', year: 2026, lang: 'en' })).toContain(
      translate('en', 'core.error.REGISTER_WANTS_DATE', { register: 'riji' }),
    );
    expect(await failing('compute_taiyi', { lang: 'en' })).toContain(
      translate('en', 'core.error.YEAR_NEEDED'),
    );
  });

  it('lays the 太乙 board of an hour at a place, and refuses it a year', async () => {
    const text = await call('compute_taiyi', {
      ji: 'shiji',
      date: '2026-10-13',
      time: '04:00',
      latitude: 41.89,
      longitude: 12.51,
      timezone: 'Europe/Rome',
      lang: 'en',
    });
    expect(text).toContain('庚申 gēngshēn');
    expect(text).toContain('戊寅 wùyín');
    expect(text).toContain('陰遁 yīndùn');
    expect(await failing('compute_taiyi', { ji: 'shiji', year: 2026, lang: 'en' })).toContain(
      translate('en', 'core.error.REGISTER_WANTS_HOUR', { register: 'shiji' }),
    );
  });

  it('seats the general of the month by the lodge of the Sun when asked', async () => {
    const at = { ...BEIJING, date: '2026-12-24', time: '15:00', lang: 'en' };
    expect(await call('compute_liuren', at)).toContain('大吉 dàjí');
    const bySun = await call('compute_liuren', { ...at, yuejiang: 'true' });
    expect(bySun).toContain('功曹 gōngcáo');
    expect(bySun).toContain('箕 jī');
  });

  it('refuses an option of the hour board beside the board of a day, by its name here', async () => {
    const text = await failing('compute_qimen_chart', {
      ...BEIJING,
      system: 'rijia',
      centre_lodging: 'bajie',
      lang: 'en',
    });
    expect(text).toContain(
      translate('en', 'core.error.OPTION_NOT_READ', { option: 'centre_lodging', system: 'rijia' }),
    );
  });

  it('lays the board of a year when that family is asked for, as the 統宗 works 乙丑', async () => {
    // 1865 is 乙丑 in a 上元: 天蓬 to 坤二, 休門 to 離九.
    const text = await call('compute_qimen_chart', {
      ...BEIJING,
      date: '1865-06-01',
      time: '12:00',
      system: 'nianjia',
      lang: 'en',
    });
    expect(text).toContain('Qi Men board of the year');
    expect(text).toContain('年家 niánjiā');
    expect(text).toContain('乙丑 yǐchǒu');
    expect(text).toMatch(/chief\s+\S+ 天蓬 tiānpéng → southwest/);
    expect(text).toMatch(/chief gate\s+\S+ 休門 xiūmén → south/);
    // Nothing weighed: a year has no season.
    expect(text).not.toContain('How each stands');

    const other = await call('compute_qimen_chart', {
      ...BEIJING,
      date: '1648-06-01',
      time: '12:00',
      system: 'nianjia',
      year_yuan: 'yiqisi',
      lang: 'en',
    });
    expect(other).toContain('yin dun 4');
  });

  it('refuses an option of the day board beside the board of a year, by its name here', async () => {
    const text = await failing('compute_qimen_chart', {
      ...BEIJING,
      system: 'nianjia',
      day_gates: 'zhuan',
      lang: 'en',
    });
    expect(text).toContain(
      translate('en', 'core.error.OPTION_NOT_READ', { option: 'day_gates', system: 'nianjia' }),
    );
  });

  it('casts a chart for a place and a moment', async () => {
    // 茅山, which is the school the verified chart for this instant belongs
    // to: 陽遁九局. → `docs/history/40-the-default-was-maoshan.md`
    const text = await call('compute_qimen_chart', { ...BEIJING, method: 'maoshan' });

    expect(text).toContain('yang dun 9');
    expect(text).toContain('天蓬');
    expect(text).toContain('休門');
  });

  it('says which method cast it', async () => {
    expect(await call('compute_qimen_chart', BEIJING)).toContain('拆補 chāibǔ');
  });

  it('casts by the method it is asked for', async () => {
    const zhirun = await call('compute_qimen_chart', { ...BEIJING, method: 'zhirun' });

    expect(zhirun).toContain('置閏 zhìrùn');
    expect(zhirun).not.toContain('拆補');
  });

  it('reads a date given without a time as noon, not as the hour it is asked in', async () => {
    // Falling back to the clock made the same call answer differently every
    // time it ran. A chart is a pure function of its input and a saved one
    // has to reproduce; noon is the convention `born_time` already declares.
    const text = await call('compute_qimen_chart', {
      latitude: BEIJING.latitude,
      longitude: BEIJING.longitude,
      timezone: BEIJING.timezone,
      date: '2024-06-15',
      day_boundary: 'midnight',
      true_solar_time: false,
    });

    expect(text).toContain('2024-06-15T12:00:00+08:00');
  });

  it('says where the centre lodges', async () => {
    // The centre has no gate and no spirit, so its stem is read elsewhere.
    // An agent that could not see where would have to know it from outside.
    const text = await call('compute_qimen_chart', BEIJING);

    // The trigram drawn as well as written, which is how a palace is named
    // everywhere: an agent that cannot read 坤 can still count ☷'s lines.
    expect(text).toContain('The centre lodges in 2 southwest ☷ 坤');
  });

  it("says the almanac's officer for the day", async () => {
    // 曆注. The layer is not part of the board and is reported beside it, so an
    // agent reading a chart can see the page it was traditionally read against
    // without being told what the page says the day suits.
    const text = await call('compute_qimen_chart', BEIJING);

    expect(text).toContain('定 dìng');
    expect(text).toContain('天刑 tiānxíng');
    expect(text).toContain('庚戌');
  });

  /**
   * 年命 — the birth looked up inside the chart, which is the classical
   * direction. The chart is not recast for it, and the 行年 is left out
   * rather than guessed when the direction of its count is unknown.
   */
  it('places a birth in the chart when one is given', async () => {
    const text = await call('compute_qimen_chart', {
      ...BEIJING,
      method: 'maoshan',
      born: '1990-06-01',
    });

    expect(text).toContain('本命');
    expect(text).toContain('庚午');
    expect(text).not.toContain('行年');
    // The chart itself is the chart of the moment, unmoved.
    expect(text).toContain('yang dun 9');
  });

  it('places the year being lived only with the direction its count runs in', async () => {
    const text = await call('compute_qimen_chart', {
      ...BEIJING,
      born: '1990-06-01',
      gender: 'male',
    });

    expect(text).toContain('行年');
    expect(text).toContain('虛歲');
  });

  it('says nothing of a birth when none was given', async () => {
    expect(await call('compute_qimen_chart', BEIJING)).not.toContain('本命');
  });

  it('tells an agent that this is not a chart of a birth', async () => {
    const { tools } = await client.listTools();
    const chart = tools.find((tool) => tool.name === 'compute_qimen_chart');

    expect(chart?.description).toMatch(/It is not a chart of a birth/);
    expect(chart?.description).toMatch(/no palace here stands for a part of one/);
  });

  it('casts 茅山 when asked, and it parts from the default', async () => {
    // The two methods part company on this day; see the CLI test for why.
    const at = { ...BEIJING, date: '1999-01-06', time: '12:00' };

    expect(await call('compute_qimen_chart', at)).toContain('middle yuan');

    const maoshan = await call('compute_qimen_chart', { ...at, method: 'maoshan' });
    expect(maoshan).toContain('upper yuan');
    expect(maoshan).toContain('茅山');
  });

  it('answers in the language it was asked in', async () => {
    const italian = await call('compute_qimen_chart', { ...BEIJING, lang: 'it' });

    expect(italian).toContain('Nove palazzi');
    // The hanzi do not move with the language: they are the names.
    expect(italian).toContain('休門');
  });

  it('names the zone alone where the zone alone was given', async () => {
    const text = await call('compute_qimen_chart', {
      date: '2024-06-15',
      time: '14:00',
      timezone: 'Asia/Shanghai',
    });
    expect(text).toMatch(/^place: Asia\/Shanghai$/m);
    expect(text).toContain('The hour is read');
  });

  it('refuses a date, and the table of a day, beside the 太乙 board of a year', async () => {
    expect(await failing('compute_taiyi', { year: 2024, date: '2024-02-02' })).toMatch(/laid on a year/);
    expect(await failing('compute_taiyi', { year: 2024, day_table: 'yang' })).toMatch(/day_table/);
  });

  it('refuses half a set of coordinates rather than filling it in', async () => {
    const text = await failing('compute_qimen_chart', { latitude: 39.9, date: '2024-06-15' });

    expect(text).toMatch(/incomplete/i);
    expect(text).toMatch(/search_location/);

    // The refusal is a coded error like any other, so it arrives in the
    // language the agent asked for.
    const italian = await failing('compute_qimen_chart', {
      latitude: 39.9,
      date: '2024-06-15',
      lang: 'it',
    });
    expect(italian).toMatch(/Le coordinate sono incomplete/);
  });

  it('lets coordinates refine a location id, keeping its clock and saying both', async () => {
    // The same rule the endpoint reads, because the tool and the endpoint take
    // one query string: coordinates beside an identifier replace the ones
    // GeoNames holds, the zone stays the named place's, and the answer says
    // where it was laid as well as what the place is called.
    const at = { date: '2024-06-15', time: '14:00', day_boundary: 'midnight' as const };
    const minutes = (text: string): number =>
      Number(/correction ([-\d.]+) min/.exec(text)?.[1] ?? Number.NaN);

    const town = await call('compute_qimen_chart', { ...at, location_id: 1816670 });
    const hamlet = await call('compute_qimen_chart', {
      ...at,
      location_id: 1816670,
      latitude: 39.9075,
      longitude: 117.3972,
    });

    expect(town).toContain('place: Beijing, Beijing, China');
    expect(hamlet).toContain('place: Beijing, Beijing, China · 39.9075, 117.3972');
    // A degree east is four minutes of correction, and the hour it is read on
    // is still Shanghai's — which is the half the coordinates cannot carry.
    expect(minutes(hamlet) - minutes(town)).toBeCloseTo(4, 1);
  });

  it('refuses half a pair beside a location id, rather than mixing the two', async () => {
    // Filling the missing half from GeoNames would answer for a place that
    // exists nowhere: one coordinate somebody typed and one the dataset holds.
    const text = await failing('compute_qimen_chart', {
      date: '2024-06-15',
      location_id: 1816670,
      latitude: 39.9,
    });

    expect(text).toMatch(/incomplete/i);
  });

  it('refuses an invented location id', async () => {
    expect(await failing('compute_qimen_chart', { location_id: 1 })).toMatch(/do not invent/i);

    expect(await failing('compute_qimen_chart', { location_id: 1, lang: 'it' })).toMatch(
      /non inventarlo/,
    );
  });

  it('rejects a malformed date at the schema, before any calculation', async () => {
    // The shape of a date is stated in the tool's schema, so validation
    // refuses it before the engine runs and the agent is told which field is
    // wrong. That message comes from the protocol and is not translated —
    // the only text this server emits that is not.
    const text = await failing('compute_qimen_chart', { ...BEIJING, date: '15/06/2024' });

    expect(text).toMatch(/validation/i);
    expect(text).toMatch(/date/);
  });

  it('reports a domain error in the language the agent asked for', async () => {
    // A zone name has no shape a schema can check: it reaches the engine,
    // which rejects it by code, and the code is translated here.
    const text = await failing('compute_qimen_chart', {
      ...BEIJING,
      timezone: 'Mars/Olympus',
      lang: 'it',
    });

    expect(text).toMatch(/sconosciuto/);
  });
});

describe('compute_bazi', () => {
  it('reads the pillars out', async () => {
    const text = await call('compute_bazi', { ...BEIJING, gender: 'male' });

    expect(text).toContain('day master');
    expect(text).toContain('Luck cycles');
  });

  it('leaves the cycles out without a gender, and says so', async () => {
    const text = await call('compute_bazi', BEIJING);

    expect(text).not.toContain('Luck cycles');
    expect(text).toMatch(/gender/);
  });
});

describe('the other tools', () => {
  it('lists the terms of a year in a named zone', async () => {
    const text = await call('solar_terms', { year: 2024, timezone: 'Asia/Shanghai' });

    expect(text).toContain('立春');
    expect(text).toContain('2024-02-04 16:27');
  });

  it('gives a lunar date, leap months included', async () => {
    const text = await call('lunar_date', {
      date: '2023-04-01',
      time: '12:00',
      timezone: 'Asia/Shanghai',
    });

    expect(text).toMatch(/leap month 2\/11/);
  });

  it('draws a chart as an SVG', async () => {
    const text = await call('draw_qimen_chart', { ...BEIJING, size: 400 });

    expect(text.startsWith('<svg')).toBe(true);
    // `size` is the width. The height is the width plus whatever the list of
    // configurations under the board needs, which depends on the hour — the
    // board itself is the same square on every chart.
    const box = /viewBox="0 0 (\d+) ([\d.]+)"/.exec(text);
    expect(Number(box?.[1])).toBe(400);
    expect(Number(box?.[2])).toBeGreaterThanOrEqual(400);
    // Framed by the directions: an agent that passes the picture on has
    // passed on which way it faces, which is half of what was asked.
    expect(text).toContain('>NE<');
    expect(text).toContain('>子<');
  });

  it('says a place search in the language it was asked in', async () => {
    // Every other tool translates its scaffolding; this one used to answer in
    // English whatever `lang` said, so a model relaying the result handed
    // somebody Italian place names under an English sentence.
    const found = await call('search_location', { query: 'Roma', lang: 'it' });
    expect(found).toMatch(/candidat/i);
    expect(found).toContain('location_id');
    expect(found).not.toMatch(/The first column/);

    const missing = await call('search_location', { query: 'Zzzzzq', lang: 'it' });
    expect(missing).toMatch(/Nessun luogo trovato/);
    expect(missing).not.toMatch(/No place found/);
  });
});


describe('scan_moments', () => {
  const INTERVAL = {
    latitude: BEIJING.latitude,
    longitude: BEIJING.longitude,
    timezone: BEIJING.timezone,
    true_solar_time: false,
    day_boundary: 'midnight' as const,
    from: '2026-09-01',
    to: '2026-09-03',
  };

  it('answers with the hour and the way to face, never the hour alone', async () => {
    const text = await call('scan_moments', { ...INTERVAL, gate: 'kaimen' });

    expect(text).toContain('2026-09-01');
    expect(text).toContain('Open');
    // The palace names itself by its direction, which is half the answer.
    expect(text).toMatch(/\d (north|northeast|east|southeast|south|southwest|west|northwest)/);
  });

  /**
   * The hours a scan answers with are a function of the school: the method
   * decides which hour carries which 局, and this tool takes `method` like
   * every other. It answered with the hours and said nothing about who laid
   * them, which is the one thing the instructions tell a caller to report.
   */
  it('says which schools walked the interval', async () => {
    const asked = { ...INTERVAL, gate: 'kaimen' };
    const chaibu = await call('scan_moments', asked);
    const maoshan = await call('scan_moments', { ...asked, method: 'maoshan' as const });

    expect(chaibu).toContain('拆補');
    expect(maoshan).toContain('茅山');
    expect(maoshan).not.toContain('拆補');
  });

  it('keeps the name beside the word where the table has room for it', async () => {
    const text = await call('scan_moments', { ...INTERVAL, gate: 'kaimen' });

    // The hour pillar and the palace carry theirs, as the palace table of
    // compute_qimen_chart does. The gate, star and spirit columns are glossed
    // alone there too: four more pairs of hanzi would put this table past any
    // terminal, and an agent that needs the name has compute_qimen_chart.
    expect(text).toMatch(/· (Rat|Ox|Tiger|Rabbit|Dragon)\s+[甲乙丙丁戊己庚辛壬癸]/);
    expect(text).toMatch(
      /\d (north|south|east|west|northeast|northwest|southeast|southwest) [☰☱☲☳☴☵☶☷] [坎坤震巽乾兌艮離]/,
    );
  });

  it('offers every spirit a chart can show, not one plate of them', async () => {
    const { tools } = await client.listTools();
    const scan = tools.find((tool) => tool.name === 'scan_moments');
    const spirit = (scan?.inputSchema as { properties: Record<string, { enum?: string[] }> })
      .properties['spirit'];

    // baihu stands only in a yin chart. A schema built from the yang plate
    // would make it unaskable for half the charts of the year. taichang stands
    // only on a 飛盤 board laid with nine spirits.
    expect(spirit?.enum).toContain('baihu');
    expect(spirit?.enum).toContain('gouchen');
    expect(spirit?.enum).toContain('taichang');
    expect(spirit?.enum).toHaveLength(11);
  });

  it('says that nothing answered rather than returning an empty table', async () => {
    const text = await call('scan_moments', {
      ...INTERVAL,
      gate: 'kaimen',
      star: 'tianpeng',
      spirit: 'zhifu',
      min_strength: 'wang',
    });

    if (!text.includes('Open')) expect(text).toContain(translate('en', 'cli.value.nothingAnswered'));
  });

  it('walks boards of the day under system rijia, and refuses the hour’s criteria', async () => {
    const days = { ...INTERVAL, from: '2027-02-14', to: '2027-02-20', system: 'rijia' as const };
    const text = await call('scan_moments', { ...days, gate: 'xiumen', towards: ['n'] });
    expect(text.match(/^\s+2027-\d\d-\d\d/gm)?.map((date) => date.trim())).toEqual([
      '2027-02-14', '2027-02-15', '2027-02-16',
    ]);
    expect(await failing('scan_moments', { ...days, spirit: 'zhifu' })).toContain('spirit');
    expect(await failing('scan_moments', { ...days, star: 'tianxin' })).toContain('tianxin');
    expect(await failing('scan_moments', { ...INTERVAL, xishen: true })).toContain('xishen');
    expect(await failing('scan_moments', { ...days, clear_of: ['jielu'] })).toContain('jielu');
  });

  it('leaves out what the almanac holds against a bearing, and says so over the answer', async () => {
    const said = 'Left out, by the almanac';
    const days = { ...INTERVAL, from: '2027-02-14', to: '2027-02-20', system: 'rijia' as const };
    // 2027 is 丁未, whose 歲破 is 丑, in the north-east.
    const asked = { ...days, towards: ['ne'] };
    expect(await call('scan_moments', asked)).not.toContain(said);
    const text = await call('scan_moments', { ...asked, clear_of: ['suipo'] });
    expect(text).toContain(said);
    expect(text).toContain('歲破');
    expect(text).toContain(translate('en', 'cli.value.nothingAnswered'));
  });

  it('refuses an interval the engine will not walk', async () => {
    const text = await failing('scan_moments', {
      ...INTERVAL,
      from: '2026-01-01',
      to: '2028-01-01',
    });

    expect(text).toMatch(/longer than/i);
  });

  it('carries no verdict about any hour it reports', async () => {
    const text = (await call('scan_moments', { ...INTERVAL, gate: 'kaimen' })).toLowerCase();

    for (const word of ['lucky', 'favourable', 'auspicious', 'best', 'avoid', 'recommend']) {
      expect(text).not.toContain(word);
    }
  });

  it('reads a birth on its own clock, even when the place came as a location_id', async () => {
    // 立春 2024 falls at 16:27 Beijing time, 09:27 in Rome. Ten in the
    // morning is on one side of it in Rome and the other in Beijing, so the
    // zone of the birth decides the year pillar: 甲辰 born in Rome, 癸卯 born
    // in Beijing. A resolution that let the interval's place override
    // `born_timezone` would admit the other year's palaces.
    const interval = { location_id: 1816670, from: INTERVAL.from, to: INTERVAL.to };
    const birth = { born: '2024-02-04', born_time: '10:00' };

    const rome = await call('scan_moments', { ...interval, ...birth, born_timezone: 'Europe/Rome' });
    const beijing = await call('scan_moments', { ...interval, ...birth });
    expect(rome).not.toBe(beijing);

    // And each admits exactly the palaces its year's stem stands on: 甲辰 is
    // looked for under 壬, the instrument of its decade, and 癸 under itself.
    expect(rome).toBe(await call('scan_moments', { ...interval, stem: 'ren' }));
    expect(beijing).toBe(await call('scan_moments', { ...interval, stem: 'gui' }));
  });
});


describe('the reference on gates, stars and spirits', () => {
  it('names the ring under every value and calls none the method', async () => {
    const { contents } = await client.readResource({ uri: 'shipan://reference/gates-stars-spirits' });
    const text = String(contents[0]?.text ?? '');
    for (const value of ['dun', 'fixed', 'baihu', 'huwu']) expect(text).toContain(`\`${value}\`, yang dun`);
    expect(text).toContain('gate_seats: nine');
    expect(text).toContain('太常');
  });
});

describe('the errands', () => {
  it('are a resource an agent reads, not an argument the server applies', async () => {
    const { tools } = await client.listTools();
    const scan = tools.find((tool) => tool.name === 'scan_moments');
    const properties = (scan?.inputSchema as { properties: Record<string, unknown> }).properties;

    // The tool takes the arrangement and never the errand. Were it otherwise
    // the server would be applying a doctrine where nobody could see it.
    expect(Object.keys(properties)).not.toContain('purpose');
    expect(Object.keys(properties)).not.toContain('for');
    expect(properties['gate']).toBeDefined();
  });

  it('name an errand and the gate it stands for, both ways round', async () => {
    const { contents } = await client.readResource({
      uri: 'shipan://reference/purposes',
    });
    const text = String(contents[0]?.text ?? '');

    expect(text).toMatch(/Opening[^|]*\|[^|]*開門/);
    expect(text).toContain('`kaimen`');
    // Eight, because there are eight gates.
    expect(text.match(/^\| .+ \| .+ \|$/gm)).toHaveLength(9); // the header row too
  });

  it('keeps the gates nobody calls auspicious, with their own uses', async () => {
    const { contents } = await client.readResource({
      uri: 'shipan://reference/purposes',
    });
    const text = String(contents[0]?.text ?? '');

    // Their absence would turn a table of associations into a list of good
    // things to do, which is the thing this server does not produce.
    expect(text).toContain('死門');
    expect(text).toContain('傷門');
  });

  it('tells an agent whose the choice is', async () => {
    const { resources } = await client.listResources();
    const purposes = resources.find((resource) => resource.uri.endsWith('/purposes'));

    expect(purposes?.description).toMatch(/the server does not apply it/i);
  });
});

/**
 * Every school a caller could choose is offered by the tool of its board.
 *
 * The instructions promise it — «Every other board has divergences of its own
 * with a declared default, and each names them in its own tool» — and that was
 * a sentence about five of the ten. It is derived here so that it cannot go
 * back to being one: a parameter gaining a second implemented value fails this
 * until the tool that lays that board offers it.
 *
 * The argument names are the ids in snake case, bare, because a tool answers
 * for one board. The exception is the collision the naming rule turns on:
 * 紫微斗數's year boundary and the layer's are two questions under one word,
 * and both are asked at `compute_ziwei`, so the board's carries its board.
 * → `docs/parameters.md` § "A board's parameters travel under the board's name"
 */
describe('the divergences a tool offers', () => {
  const TOOL: Record<string, string> = {
    qimen: 'compute_qimen_chart',
    liuren: 'compute_liuren',
    qizheng: 'compute_qizheng',
    ziwei: 'compute_ziwei',
    bazi: 'compute_bazi',
    taiyi: 'compute_taiyi',
    // A birth put inside somebody else's board, so it rides on their tools.
    nianming: 'compute_qimen_chart',
  };
  const NAMED: Record<string, string> = {
    'ziwei.yearBoundary': 'ziwei_year_boundary',
    'taiyi.yearBoundary': 'taiyi_year_boundary',
    // A birth is not the board's, so its count says whose years it counts.
    'nianming.count': 'years_count',
  };

  const snake = (id: string): string => id.replace(/[A-Z]/g, (up) => `_${up.toLowerCase()}`);

  /** Board parameters a caller could actually move: two implemented values or more. */
  const CHOOSABLE = PARAMETERS.filter(
    (parameter) =>
      TOOL[parameter.board] !== undefined &&
      parameter.values.filter((value) => value.implemented).length > 1,
  );

  it('has something to check', () => {
    expect(CHOOSABLE.length).toBeGreaterThan(4);
  });

  it.each(CHOOSABLE.map((parameter) => [`${parameter.board}.${parameter.id}`, parameter]))(
    '%s',
    async (key, parameter) => {
      const { tools } = await client.listTools();
      const tool = tools.find((one) => one.name === TOOL[(parameter as { board: string }).board]);
      const properties = (tool?.inputSchema as { properties: Record<string, unknown> }).properties;
      const argument = NAMED[key as string] ?? snake((parameter as { id: string }).id);

      expect(properties[argument], `${tool?.name} should offer ${argument}`).toBeDefined();
    },
  );

  /**
   * And the boards move when a caller moves them, which is the half a schema
   * cannot show: an argument declared and dropped on the floor reads exactly
   * like one that works.
   */
  it('moves the eye of the 大遊 under dayou_eye and nothing else on the board', async () => {
    // 1520 is the year the 《統宗》 prints its count for: 太陽 by the 金鏡's
    // count, 呂申 by the 《統宗》's, and the palace of the circuit under both.
    const circuit = (text: string): string | undefined =>
      text.split('\n').find((line) => line.includes('the great circuit'));
    const jinjing = circuit(await call('compute_taiyi', { year: 1520, lang: 'en' }));
    const tongzong = circuit(await call('compute_taiyi', { year: 1520, dayou_eye: 'tongzong', lang: 'en' }));

    expect(jinjing).toContain('太陽');
    expect(tongzong).toContain('呂申');
    expect(jinjing).toContain('坤 kūn 7 · 15/36');
    expect(tongzong).toContain('坤 kūn 7 · 15/36');
  });

  it('lays a different 紫微斗數 board under each of its own two', async () => {
    // 1983-02-08 stands between 立春 and 正月初一, which is where the two part:
    // the year stem moves, and the year stem seats the four transformations.
    const birth = {
      date: '1983-02-08',
      time: '09:00',
      latitude: 39.9075,
      longitude: 116.3972,
      timezone: 'Asia/Shanghai',
    };
    const solar = await call('compute_ziwei', { ...birth, ziwei_year_boundary: 'lichun' });
    const lunar = await call('compute_ziwei', { ...birth, ziwei_year_boundary: 'chunjie' });

    expect(solar).toContain('癸亥');
    expect(lunar).toContain('壬戌');
    expect(solar).not.toBe(lunar);
  });

  it('offers a Qi Men school only where a Qi Men chart is laid', async () => {
    const { tools } = await client.listTools();
    const takes = (name: string): boolean =>
      'method' in (tools.find((one) => one.name === name)?.inputSchema as { properties: object }).properties;

    // `method` sat in the bundle every compute tool spread, so it was offered
    // on boards it does not touch — with a description that had to end «Does
    // not affect the Four Pillars».
    for (const name of ['compute_qimen_chart', 'draw_qimen_chart', 'scan_moments']) {
      expect(takes(name), name).toBe(true);
    }
    for (const name of ['compute_bazi', 'compute_ziwei', 'compute_liuren', 'compute_qizheng']) {
      expect(takes(name), name).toBe(false);
    }
  });
});
