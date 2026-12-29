/**
 * The identifiers a form has to offer, redeclared.
 *
 * The engine has these lists already — `GATES`, `STARS`, `SPIRITS_YANG`,
 * `PATTERN_IDS` — but they are **values**, and the client imports only types
 * from `core`. A value import would drag the ephemerides and a native module
 * into the browser bundle to populate a `select` with eight words.
 *
 * So they are written out here, exactly as `@shipan/plate` redeclares
 * the shape of a chart, and `test/vocabulary.test.ts` asserts that these and
 * the engine's still agree. A form offering a gate the engine has never heard
 * of would come back with an error; one missing a gate would silently make it
 * unaskable.
 */

export const GATE_IDS = [
  'xiumen',
  'shengmen',
  'shangmen',
  'dumen',
  'jing3men',
  'simen',
  'jing1men',
  'kaimen',
  // The ninth, of `gateSeats: nine`.
  'zhong',
] as const;

/** The nine a board of the day lays, which are not the hour board's. */
export const DAY_STAR_IDS = [
  'taiyi',
  'sheti',
  'xuanyuan',
  'zhaoyao',
  'tianfu',
  'qinglong',
  'xianchi',
  'taiyin',
  'tianyi',
] as const;

export const STAR_IDS = [
  'tianpeng',
  'tianrui',
  'tianchong',
  'tianfu',
  'tianqin',
  'tianxin',
  'tianzhu',
  'tianren',
  'tianying',
] as const;

/**
 * Eleven, not eight.
 *
 * A chart shows eight spirits, but which eight depends on the dun: 勾陳 and
 * 朱雀 stand in a yang chart and never in a yin one, 白虎 and 玄武 the other
 * way about. A form offering only one plate's worth makes 白虎 unaskable for
 * half the charts of the year. 太常 is the ninth of `spiritRing: nine`.
 */
export const SPIRIT_IDS = [
  'zhifu',
  'tengshe',
  'taiyin',
  'liuhe',
  'gouchen',
  'zhuque',
  'baihu',
  'xuanwu',
  'jiudi',
  'jiutian',
  'taichang',
] as const;

/** What a scan may be told to leave out by the almanac, by the board it walks. */
export const ALMANAC_BAR_IDS = ['suipo', 'yuepo', 'jielu'] as const;

export const almanacBarsOf = (system: string): readonly string[] =>
  system === 'rijia' ? ALMANAC_BAR_IDS.filter((id) => id !== 'jielu') : ALMANAC_BAR_IDS;

export const PATTERN_IDS = [
  'kongwang',
  'rumu',
  'menpo',
  'gongpo',
  'sanqideshi',
  'jixing',
  'fuyin',
  'fanyin',
  'wubuyu',
  // 十干克應, in the order the engine holds them.
  'qinglongfanshou',
  'feiniaodiexue',
  'taibairuying',
  'yingrutaibai',
  'dage',
  'xingge',
  'taibaitonggong',
  'shangge',
  'tengsheyaojiao',
  'zhuquetoujiang',
  'qinglongtaozou',
  'baihuchangkuang',
  'qinglongyaoming',
  'riqiruwu',
  // The rest of 《金函玉鏡》's table, which only `stemPairs: jinhan` lays.
  'qinglongheling',
  'guirenruyu',
  'zhifufeigong',
  'qinglongzhezu',
  'qinglongrutianlao',
  'qinglonghuagai',
  'liyinhaiyang',
  'riqifuyin',
  'qiyishunsui',
  'qiyixiangzuo',
  'riqibeixing',
  'riqirudi',
  'huagaifengxingguan',
  'riyuebingxing',
  'yueqibeishi',
  'yueqizhuque',
  'dabeiruxing',
  'moushijiucheng',
  'huorutianluo',
  'huagaibeishi',
  'qinglongzhuanguang',
  'rendunjige',
  'xingsuiyuezhuan',
  'qirutaiyin',
  'huorugouchen',
  'nianyuerishige',
  'zhuqueruyu',
  'wushenhuhe',
  'quanyuqinglong',
  'mushen',
  'huobeidihu',
  'zhuquerumu',
  'dihufenggui',
  'ligefanming',
  'youhunrumu',
  'diwanggaozhang',
  'dixingxuanwu',
  'taibaitianyifugong',
  'taibaipengxing',
  'tingtingzhige',
  'baihugange',
  'kunlongbeishang',
  'ganhebeishi',
  'yushendeqi',
  'ruyuzixing',
  'baihuchuli',
  'fuyintianting',
  'xiongsheruyu',
  'tianlaohuagai',
  'xiaoshehualong',
  'xiaosheriqi',
  'shuisheruhuo',
  'ganheshexing',
  'xiongsherumu',
  'taibaiqinshe',
  'tengshexiangchan',
  'sherudiluo',
  'younvjianyin',
  'tianyihuihe',
  'huagaifengxing',
  'huagaidihu',
  'taibairuwang',
  'wanggaitianlao',
  'fujiantengshe',
  'tianwangsizhang',
  // 《奇門仙機》's 干論, which only `stemPairs: xianji` lays, bar the first.
  'qinglongruyunge',
  'qinglongdemingge',
  'qinglongrudi',
  'qinglongxianghe',
  'qinglongshishi',
  'qinglongxiangqin',
  'qinglongpoyu',
  'qizhongfuqige',
  'qichangmingtang',
  'qizhuyunv',
  'qihetaibai',
  'qishenruyu',
  'qifengluowang',
  'yuezhaocanghai',
  'erfengheming',
  'xingyuehuiguang',
  'qifengchongsheng',
  'qirumingtang',
  'gengrutaibai',
  'qishenshenghe',
  'shenqiyouhai',
  'qifenghuagai',
  'qishenheming',
  'qishenxiangjiao',
  'yunvchenglong',
  'yunvshien',
  'yunvxingsha',
  'yunvfuhu',
  'yunvchenglongyouhai',
  'rirudihu',
  'dihuliguang',
  'mingtangtansheng',
  'mingtangconglu',
  'mingtangchongfeng',
  'mingtangfusha',
  'tiantingdeshi',
  'mingtangbeixing',
  'mingtanghehuagai',
  'taibaitanhe',
  'taibaiyouen',
  'taibaidaxing',
  'taibaichongxing',
  'taibaituiwei',
  'taibaixingrong',
  'tiantingdeming',
  'baihushoushang',
  'longhuzhengqiang',
  'huzuomingtang',
  'hufengtaibai',
  'tiantingzili',
  'tiantingfengyu',
  'hutouluowang',
  'tianlaofuqi',
  'taiyinpoyu',
  'qinglongruyu',
  'tiandixingchong',
  'tianlaoyishi',
  'baihufanyu',
  'tianlaozixing',
  'yinyangchongdi',
  'ruchenjiudi',
  'mingtangfanbei',
  'huagairumingtang',
  'huagaishouen',
  'tianwangchongfan',
  'tianwangfuyu',
  'tianwangchongzhang',
] as const;

type StemPairTable = 'shared' | 'jinhan' | 'xianji';

/**
 * The configurations each table of 十干克應 can lay, keyed by the value of
 * `qimen.stemPairs`, so that a form offers a name where the board it asks
 * about can carry it and nowhere else. `stemPairIds` in `core` is the rule,
 * and a test holds these to it.
 */
export const STEM_PAIR_TABLES: Record<StemPairTable, ReadonlySet<string>> = {
  shared: new Set([
    'feiniaodiexue',
    'qinglongfanshou',
    'taibairuying',
    'yingrutaibai',
    'dage',
    'xingge',
    'shangge',
    'taibaitonggong',
    'tengsheyaojiao',
    'zhuquetoujiang',
    'qinglongtaozou',
    'baihuchangkuang',
    'qinglongyaoming',
    'riqiruwu',
    'qinglongruyunge',
    'qinglonghuagai',
  ]),
  // 《金函玉鏡》's names: the default's first fourteen and the rest of its own.
  jinhan: new Set([
    ...PATTERN_IDS.slice(PATTERN_IDS.indexOf('qinglongfanshou'), PATTERN_IDS.indexOf('qinglongruyunge')),
  ]),
  xianji: new Set([
    'qinglongruyunge',
    'qinglongdemingge',
    'qinglongyaoming',
    'qinglongrudi',
    'qinglongxianghe',
    'qinglongshishi',
    'qinglongxiangqin',
    'qinglongpoyu',
    'qizhongfuqige',
    'qichangmingtang',
    'qizhuyunv',
    'qihetaibai',
    'qinglongtaozou',
    'qishenruyu',
    'qifengluowang',
    'yuezhaocanghai',
    'erfengheming',
    'xingyuehuiguang',
    'qifengchongsheng',
    'qirumingtang',
    'gengrutaibai',
    'qishenshenghe',
    'shenqiyouhai',
    'qifenghuagai',
    'qishenheming',
    'qishenxiangjiao',
    'yunvchenglong',
    'yunvshien',
    'yunvxingsha',
    'yunvfuhu',
    'yunvchenglongyouhai',
    'zhuquetoujiang',
    'rirudihu',
    'dihuliguang',
    'mingtangtansheng',
    'mingtangconglu',
    'mingtangchongfeng',
    'mingtangfusha',
    'tiantingdeshi',
    'mingtangbeixing',
    'mingtanghehuagai',
    'taibaitanhe',
    'taibairuying',
    'taibaiyouen',
    'taibaidaxing',
    'taibaichongxing',
    'taibaituiwei',
    'taibaixingrong',
    'baihuchangkuang',
    'tiantingdeming',
    'baihushoushang',
    'longhuzhengqiang',
    'huzuomingtang',
    'hufengtaibai',
    'tiantingzili',
    'tiantingfengyu',
    'hutouluowang',
    'tianlaofuqi',
    'taiyinpoyu',
    'qinglongruyu',
    'tiandixingchong',
    'tianlaoyishi',
    'baihufanyu',
    'tianlaozixing',
    'yinyangchongdi',
    'ruchenjiudi',
    'mingtangfanbei',
    'tengsheyaojiao',
    'huagairumingtang',
    'huagaishouen',
    'tianwangchongfan',
    'tianwangfuyu',
    'tianwangchongzhang',
  ]),
};

const STEM_PAIR_IDS: ReadonlySet<string> = new Set(
  Object.values(STEM_PAIR_TABLES).flatMap((table) => [...table]),
);

/**
 * Whether a criterion can occur on a board laid under the schools a form has
 * chosen. Offered where none can, it is a scan that finds nothing and does not
 * say why.
 *
 * - A pairing of 十干克應 occurs where its table names it (`stemPairs`).
 * - 宮迫 is named under `menpo: gongzhimen` alone.
 * - 中, the ninth gate, and 太常, the ninth spirit, are the flying board's:
 *   `gateSeats: nine` and `spiritRing: nine`, read under `plate: fei`.
 */
export function layableUnder(id: string, chosen: Readonly<Record<string, string>>): boolean {
  if (id === 'gongpo') return chosen['qimen.menpo'] === 'gongzhimen';
  if (id === 'zhong' || id === 'taichang') {
    const parameter = id === 'zhong' ? 'qimen.gateSeats' : 'qimen.spiritRing';
    return chosen['qimen.plate'] === 'fei' && chosen[parameter] === 'nine';
  }
  if (!STEM_PAIR_IDS.has(id)) return true;
  const named = STEM_PAIR_TABLES[(chosen['qimen.stemPairs'] || 'shared') as StemPairTable];
  return named === undefined ? true : named.has(id);
}

/*
 * The school divergences used to be here too, as two lists — the methods a
 * form offers and the readings of the yuan, which turned out to be more
 * methods. They are in `$lib/parameters`, with every other one, because what
 * a form offers is now read off a declaration rather than written per board:
 * a list of two was exactly as long as the day dunjia was the only board with
 * a choice on it.
 */

/** The eight outward directions. The centre faces none and is not offered. */
export const DIRECTIONS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const;

/**
 * The nine palaces, in the order of the magic square.
 *
 * Redeclared for two things the client does without an answer in hand. The
 * form asks for a direction and the address carries one, but the catalog has
 * no word for a bare direction — the palace names itself by one, so the gloss
 * is looked up through here. And an hour set aside is an hour *and a palace*,
 * kept in the address long after the scan that found it has been re-run: the
 * strip that lists them names and draws each one from this, with nothing
 * fetched.
 *
 * The centre faces nowhere, which is why `direction` is nullable and why
 * `DIRECTIONS` is eight and this is nine.
 */
export const PALACES = [
  { number: 1, id: 'kan', hanzi: '坎', pinyin: 'kǎn', direction: 'n' },
  { number: 2, id: 'kun', hanzi: '坤', pinyin: 'kūn', direction: 'sw' },
  { number: 3, id: 'zhen', hanzi: '震', pinyin: 'zhèn', direction: 'e' },
  { number: 4, id: 'xun', hanzi: '巽', pinyin: 'xùn', direction: 'se' },
  { number: 5, id: 'zhong', hanzi: '中', pinyin: 'zhōng', direction: null },
  { number: 6, id: 'qian', hanzi: '乾', pinyin: 'qián', direction: 'nw' },
  { number: 7, id: 'dui', hanzi: '兌', pinyin: 'duì', direction: 'w' },
  { number: 8, id: 'gen', hanzi: '艮', pinyin: 'gèn', direction: 'ne' },
  { number: 9, id: 'li', hanzi: '離', pinyin: 'lí', direction: 's' },
] as const;

/** The trigram each palace is drawn with, beside its name. The centre has none. */
export const TRIGRAMS: Readonly<Record<string, string>> = {
  kan: '☵', kun: '☷', zhen: '☳', xun: '☴', qian: '☰', dui: '☱', gen: '☶', li: '☲',
};

/** The palace facing a given way, which is what the address carries. */
export const PALACE_OF: Record<string, string> = Object.fromEntries(
  PALACES.filter((palace) => palace.direction).map((palace) => [palace.direction, palace.id]),
);

/** Strongest first, which is the order a floor is chosen from. */
export const STRENGTHS = ['wang', 'xiang', 'xiu', 'qiu', 'si'] as const;

/**
 * The same five, with what it takes to explain them under a drawing.
 *
 * The board writes a state as a shape — ▲ down to ▼, a ramp from full to
 * spent — and a shape says the ordering to everybody and the meaning to
 * nobody. So the legend names each one: the word, then the name it renders
 * with its reading, as every other name on this surface is written.
 *
 * Three copies meet here and none of them may drift: the ids are `STRENGTHS`
 * above, the hanzi and the readings are the engine's `strengthOf`, and the
 * marks are `STRENGTH_MARKS` in `@shipan/plate`. All three are values
 * this page may not import — the engine because a value import drags the
 * ephemerides into the browser, the drawing because it would arrive whole to
 * print five glyphs — so they are written out and `test/vocabulary.test.ts`
 * holds the copy against each of the originals.
 *
 * In the ramp's order, 旺相休囚死, because the order is half of what the marks
 * say.
 */
export const STRENGTH_KEY = [
  { id: 'wang', hanzi: '旺', pinyin: 'wàng', mark: '▲' },
  { id: 'xiang', hanzi: '相', pinyin: 'xiàng', mark: '△' },
  { id: 'xiu', hanzi: '休', pinyin: 'xiū', mark: '○' },
  { id: 'qiu', hanzi: '囚', pinyin: 'qiú', mark: '▽' },
  { id: 'si', hanzi: '死', pinyin: 'sǐ', mark: '▼' },
] as const;

/**
 * What somebody is choosing a time for, and the gate the tradition gives it.
 *
 * Redeclared like the rest, and paired: the form needs the gate a purpose
 * stands for in order to fill the field with it, and that pairing is engine
 * data. `test/vocabulary.test.ts` asserts it against `PURPOSES`.
 */
export const PURPOSES = [
  { id: 'opening', gate: 'kaimen' },
  { id: 'meeting', gate: 'xiumen' },
  { id: 'wealth', gate: 'shengmen' },
  { id: 'documents', gate: 'jing3men' },
  { id: 'concealment', gate: 'dumen' },
  { id: 'pursuit', gate: 'shangmen' },
  { id: 'ending', gate: 'simen' },
  { id: 'dispute', gate: 'jing1men' },
] as const;
