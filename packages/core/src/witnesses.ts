/**
 * The texts a value is held by, declared once.
 *
 * `docs/sources.md` § "The standard, stated once" is the rule this serves: a
 * transmitted quantity says who carries it, so who carries it has to be
 * something a surface can read and not a clause in an argument. Works were
 * named in prose — in a board's own comments, in the register's `stands_on` —
 * and a name in prose can be neither listed nor joined: nothing could say of a
 * board which of its values one text lays together and which no text does.
 *
 * **A witness is whoever teaches a reading, and its age is not a criterion.**
 * `kind` says which of three things it is, because a reader weighing a value
 * is owed the difference and a year alone does not give it: a work handed
 * down, a manual of a line printed in modern type, or this engine's own
 * construction — which is a holder like the others and the honest name for a
 * value no text lays. A program that runs is none of the three: it checks a
 * transcription and declares nothing.
 *
 * **It is not the register.** What a quantity stands on, and how well that was
 * checked, is `docs/sources.tsv`; this says only whose a declared value is,
 * and `apps/web/test/docs.test.ts` holds every witness here to an argument in
 * `docs/sources.md`.
 */
export type WitnessKind = 'transmitted' | 'modern' | 'engine';

export interface Witness {
  readonly kind: WitnessKind;
  /**
   * The title as it is written and as it is said.
   *
   * A pair and never a glyph alone, for the reason every named thing here has
   * one. Absent on the engine's own entry, which is not a book.
   */
  readonly name?: { readonly hanzi: string; readonly pinyin: string };
  /**
   * The author and title of a work published in Latin script.
   *
   * One manual on the shelf is written in English and its hanzi title is the
   * name of the art, which would tell a reader nothing about which book it
   * is. A proper name, carried as it is printed and never translated.
   */
  readonly latin?: string;
  /**
   * The year the witness is dated to, where the register states one.
   *
   * Absent rather than recalled: a date this file supplied from memory would
   * be the one thing in it nobody had read.
   */
  readonly year?: number;
}

export const WITNESSES = {
  /** A value this engine constructs and no text on the shelf lays. */
  engine: { kind: 'engine' },
  quanshu: {
    kind: 'transmitted',
    name: { hanzi: '紫微斗數全書', pinyin: 'zǐwēidǒushùquánshū' },
  },
  xieji: {
    kind: 'transmitted',
    name: { hanzi: '協紀辨方書', pinyin: 'xiéjìbiànfāngshū' },
  },
  jinjing: {
    kind: 'transmitted',
    name: { hanzi: '太乙金鏡式經', pinyin: 'tàiyǐjīnjìngshìjīng' },
  },
  /**
   * 《張果星宗》, in the 古今圖書集成: its 安命度法 lays the 命宮 on the Sun's palace, its 度數所在過宮圖 cuts the palaces in 宿度,
   * and the forty wheels of its 鄭氏星案 draw the 授時 frame, 羅睺 at the
   * descending node and 紫氣 on the 大統 count.
   */
  xingzong: {
    kind: 'transmitted',
    name: { hanzi: '張果星宗', pinyin: 'zhāngguǒxīngzōng' },
  },
  /**
   * 《御定五星精義》, the imperial edition in the 故宮珍本叢刊, whose 起大限法 opens
   * the limits three degrees to a year from the 命度.
   */
  wuxingjingyi: {
    kind: 'transmitted',
    name: { hanzi: '御定五星精義', pinyin: 'yùdìngwǔxīngjīngyì' },
  },
  /** 《星度指南》, whose one dated board shows which node is 羅睺. */
  xingduzhinan: {
    kind: 'transmitted',
    name: { hanzi: '星度指南', pinyin: 'xīngdùzhǐnán' },
  },
  /** 黃宗羲's 《授時曆故》, which carries the 授時 lodges at 至元辛巳. */
  shoushiligu: {
    kind: 'transmitted',
    name: { hanzi: '授時曆故', pinyin: 'shòushílìgù' },
  },
  /** 《明史》, whose 曆志 gives the 大統曆's procedure for the Sun and the four remainders. */
  mingshi: {
    kind: 'transmitted',
    name: { hanzi: '明史', pinyin: 'míngshǐ' },
  },
  /** 《欽定儀象考成》, the Qing office's star catalogue for 1744. */
  yixiangkaocheng: {
    kind: 'transmitted',
    name: { hanzi: '儀象考成', pinyin: 'yíxiàngkǎochéng' },
  },
  /** Its continuation, the catalogue for 1844. */
  yixiangxubian: {
    kind: 'transmitted',
    name: { hanzi: '儀象考成續編', pinyin: 'yíxiàngkǎochéngxùbiān' },
  },
  /** 《清史稿》, whose 時憲志 gives the constants 紫氣 was counted by from 1744. */
  qingshigao: {
    kind: 'transmitted',
    name: { hanzi: '清史稿', pinyin: 'qīngshǐgǎo' },
  },
  /** 太乙's 《統宗》, a second work and not a second copy of the 金鏡. */
  taiyitongzong: {
    kind: 'transmitted',
    name: { hanzi: '太乙統宗寶鑑', pinyin: 'tàiyǐtǒngzōngbǎojiàn' },
  },
  /** 《太乙淘金歌》, read in one manuscript, and before it through 盧央's study. */
  taojin: {
    kind: 'transmitted',
    name: { hanzi: '太乙淘金歌', pinyin: 'tàiyǐtáojīngē' },
  },
  /** 《太乙遁局》, a Ming manuscript that dates a day's 局 and draws a page for each of the 144. */
  dunju: {
    kind: 'transmitted',
    name: { hanzi: '太乙遁局', pinyin: 'tàiyǐdùnjú' },
  },
  /** 《景祐六壬神定經》, compiled under 仁宗, which seats the 月將 by the Sun's lodge. */
  shendingjing: {
    kind: 'transmitted',
    name: { hanzi: '景祐六壬神定經', pinyin: 'jǐngyòuliùrénshéndìngjīng' },
  },
  /** 沈義方's 《星平大成》, whose 例 turns the day at 子正. */
  xingpingdacheng: {
    kind: 'transmitted',
    name: { hanzi: '星平大成', pinyin: 'xīngpíngdàchéng' },
  },
  /** 《新鍥纂集紫微斗數捷覽》, the Ming print that works the 大限 from the 命宮. */
  jielan: {
    kind: 'transmitted',
    name: { hanzi: '紫微斗數捷覽', pinyin: 'zǐwēidǒushùjiélǎn' },
    year: 1581,
  },
  /** The sixth volume of 方外人's anthology: 闡微, 析論 and 特例命譜. */
  juexue6: {
    kind: 'modern',
    name: { hanzi: '中國絕學第六冊', pinyin: 'zhōngguójuéxuédìliùcè' },
    year: 1986,
  },
  /** 恭鑑老人's part of the anthology's seventh volume, on a title page of its own. */
  beipai: {
    kind: 'modern',
    name: { hanzi: '紫微斗數北派', pinyin: 'zǐwēidǒushùběipài' },
    year: 1986,
  },
  /** 《奇門遁甲統宗》, the line the turning plate and the lodging in 坤 descend in. */
  tongzong: {
    kind: 'transmitted',
    name: { hanzi: '奇門遁甲統宗', pinyin: 'qíméndùnjiǎtǒngzōng' },
  },
  /** 《御定奇門寶鑑》, the imperial print that stands the eight spirits in both dun. */
  baojian: {
    kind: 'transmitted',
    name: { hanzi: '御定奇門寶鑑', pinyin: 'yùdìngqíménbǎojiàn' },
  },
  /** 《奇門遁甲金鏡寶鑑》, which argues the leap month and reads the states from the star. */
  jinjingbaojian: {
    kind: 'transmitted',
    name: { hanzi: '奇門遁甲金鏡寶鑑', pinyin: 'qíméndùnjiǎjīnjìngbǎojiàn' },
  },
  /** 《金函玉鏡奇門遁甲秘笈全書》, whose 卷十八 enumerates the day family's gates and stars. */
  jinhan: {
    kind: 'transmitted',
    name: { hanzi: '金函玉鏡奇門遁甲秘笈全書', pinyin: 'jīnhányùjìngqíméndùnjiǎmìjíquánshū' },
  },
  /** 《日家奇門》, 鮮紅草's table of the sixty days in each half of the year. */
  rijiaqimen: {
    kind: 'modern',
    name: { hanzi: '日家奇門', pinyin: 'rìjiāqímén' },
    year: 1998,
  },
  /**
   * 《遁甲演義》, which states the year, month and day families entire, and
   * works its 刑格 and 飛干格 with the centre's stem carried off with 坤's.
   */
  yanyi: {
    kind: 'transmitted',
    name: { hanzi: '遁甲演義', pinyin: 'dùnjiǎyǎnyì' },
  },
  /**
   * The 年家奇門定局 bound in 遁甲集成 第三冊, pp. 1160–1216: one board to an 元
   * of the year family, 「以一七四為法」, dated 康熙二十三年 (1684). Whose they
   * are is not established; the volume's own leaves name no work over them.
   */
  nianjiadingju: {
    kind: 'transmitted',
    name: { hanzi: '年家奇門定局', pinyin: 'niánjiāqíméndìngjú' },
  },
  /**
   * 月家奇門定局, the month's tables in the same leaves of 遁甲集成 第三冊, headed
   * so at p. 1182. Attributed to nobody, as the year's are.
   */
  yuejiadingju: {
    kind: 'transmitted',
    name: { hanzi: '月家奇門定局', pinyin: 'yuèjiāqíméndìngjú' },
  },
  /** 楊維德's 《遁甲符應經》, which works the lodging at 坤 in both dun and buries 丁 with 丙. */
  fuyingjing: {
    kind: 'transmitted',
    name: { hanzi: '遁甲符應經', pinyin: 'dùnjiǎfúyìngjīng' },
  },
  /**
   * 《御定奇門大全》, whose 卷五–十, headed 奇門秘纂, lay the eighteen 局 hour by
   * hour: the centre's stem carried off with 坤's, 白虎 and 玄武 in both dun.
   * Its 卷十一–十三, 遁甲通明鈐, state 置閏 with the block before the solstices
   * and work 淳祐六年 through it.
   */
  qimendaquan: {
    kind: 'transmitted',
    name: { hanzi: '御定奇門大全', pinyin: 'yùdìngqíméndàquán' },
  },
  /**
   * 《奇門仙機》, 卷十四–十六 of 《御定奇門大全》 and a work of its own on the
   * 版心: its 干論 names each stem over a stem by an image of the stem above,
   * a line of 十干克應 of its own. Named apart from `qimendaquan` because the
   * compilation is not one work, and this is the one that holds the table.
   */
  qimenxianji: {
    kind: 'transmitted',
    name: { hanzi: '奇門仙機', pinyin: 'qíménxiānjī' },
  },
  /**
   * 《奇門秘訣》, 卷四十三–四十八 of 《御定奇門大全》 and a work of its own on the
   * 版心: a commentary on the 煙波釣叟歌 that seats the spirits from the earth
   * plate at a 己 to 癸 hour, where the compilation's hour tables do not.
   * Named apart from `qimendaquan` because the two hold opposite values of
   * one parameter.
   */
  qimenmijue: {
    kind: 'transmitted',
    name: { hanzi: '奇門秘訣', pinyin: 'qíménmìjué' },
  },
  /**
   * 《漢陰居士歌》, a verse 起例 printed in 《御定奇門大全》卷五十三 among the
   * 寶鑑摘要: it lodges the centre in 坤 under yang and in 艮 under yin —
   * 「任生艮土寄陰禽…坤寄陽禽」 — and works one board by it.
   */
  hanyinjushi: {
    kind: 'transmitted',
    name: { hanzi: '漢陰居士歌', pinyin: 'hànyīnjūshìgē' },
  },
  /**
   * 《吉凶格解》, 卷五十八–五十九 of 《御定奇門大全》 and a work of its own on the
   * 版心: the 格 one by one, with a verse burying 乙 in 坤, 丙 in 乾 and 丁 in
   * 艮. Named apart from `qimendaquan` because the compilation's 卷二十六, the
   * 符應經's list, buries 丁 in 乾.
   */
  jixionggejie: {
    kind: 'transmitted',
    name: { hanzi: '吉凶格解', pinyin: 'jíxiōnggéjiě' },
  },
  /**
   * 《奇門遁甲秘笈大全》, 題 劉伯溫 輯, read in the 省思堂 woodblock: its 卷十五
   * buries 乙 with 丙 in 乾 and 丁 in 艮, and names the gate controlling its
   * palace 被迫.
   */
  mijidaquan: {
    kind: 'transmitted',
    name: { hanzi: '奇門遁甲秘笈大全', pinyin: 'qíméndùnjiǎmìjídàquán' },
  },
  /**
   * 《寶鏡圖》, 卷六十–六十四 of 《御定奇門大全》 and a work of its own on the
   * 版心: one day board to each day of the sixty, the yang count every day and
   * the gates turned with the sun.
   */
  baojingtu: {
    kind: 'transmitted',
    name: { hanzi: '寶鏡圖', pinyin: 'bǎojìngtú' },
  },
  /** 《奇門遁甲全局》, the circular plates that keep 白虎 at the fifth seat. */
  quanju: {
    kind: 'transmitted',
    name: { hanzi: '奇門遁甲全局', pinyin: 'qíméndùnjiǎquánjú' },
  },
  /** 甘國壁's manuscript, which sets the middle pair of spirits out by the dun. */
  zhezhong: {
    kind: 'transmitted',
    name: { hanzi: '奇門遁甲折衷', pinyin: 'qíméndùnjiǎzhézhōng' },
  },
  /**
   * 錫孟樨's 《奇門法竅》, which flies the hour board whole — stars, 儀 and gates —
   * and draws and tabulates it hour by hour.
   */
  faqiao: {
    kind: 'transmitted',
    name: { hanzi: '奇門法竅', pinyin: 'qíménfǎqiào' },
    year: 1870,
  },
  /**
   * 龍伏山人's manuscript, preface 1871, held as photographs of the Liaoning
   * Library copy: the nine gate seats and the nine spirits flown, worked on
   * 陰遁二局 and 陽遁二局 丙午.
   */
  mingfa: {
    kind: 'transmitted',
    name: { hanzi: '奇門遁甲鳴法', pinyin: 'qíméndùnjiǎmíngfǎ' },
    year: 1871,
  },
  /**
   * 朱浩文's compilation, 敘 1883, printed 1893: its 起例 credited to 甘氏, and
   * 1080 boards drawn on the 鳴法's rule.
   */
  zhigui: {
    kind: 'transmitted',
    name: { hanzi: '奇門旨歸', pinyin: 'qíménzhǐguī' },
    year: 1893,
  },
  /**
   * 張志春's second 奇門 book, which makes 三奇得使 a 奇 with the 值使 gate and
   * calls that its own provisional opinion against the transmitted pairing.
   */
  kaiwuzhimen: {
    kind: 'modern',
    name: { hanzi: '奇門遁甲開悟之門', pinyin: 'qíméndùnjiǎkāiwùzhīmén' },
  },
  /**
   * 幺學聲's manual, which gives each of the eight spirits a phase and refuses
   * the phases any part in 生剋 — the one text on the shelf to say the spirits
   * relate to nothing, and to say why.
   */
  xiandaiyingyong: {
    kind: 'modern',
    name: { hanzi: '奇門遁甲現代應用技術', pinyin: 'qíméndùnjiǎxiàndàiyìngyòngjìshù' },
    year: 2005,
  },
  /** 張志春, who defines 拆補 by the term and the 符頭 at once. */
  shenqi: {
    kind: 'modern',
    name: { hanzi: '神奇之門', pinyin: 'shénqízhīmén' },
  },
  /** 劉文元, the first text on the shelf to state 茅山 complete. */
  qiwu: {
    kind: 'modern',
    name: { hanzi: '奇門啟悟', pinyin: 'qíménqǐwù' },
    year: 2008,
  },
  /** 唐頤, who states the same rule a year later and cites nobody for it. */
  tujie: {
    kind: 'modern',
    name: { hanzi: '圖解奇門遁甲大全', pinyin: 'tújiěqíméndùnjiǎdàquán' },
    year: 2009,
  },
  /** 萬民英's 《星學大成》, whose 起立命 lays the hour on the Sun's palace and counts to 卯. */
  xingxuedacheng: {
    kind: 'transmitted',
    name: { hanzi: '星學大成', pinyin: 'xīngxuédàchéng' },
    year: 1563,
  },
  /** 萬民英's 《三命通會》, whose 論大運 works the opening of the cycles by the 時辰. */
  santong: {
    kind: 'transmitted',
    name: { hanzi: '三命通會', pinyin: 'sānmìngtōnghuì' },
  },
  /** The print of 崇禎七年, 1634, whose 卷一 divides the days of a month in a song and in a table. */
  yuanhai: {
    kind: 'transmitted',
    name: { hanzi: '淵海子平', pinyin: 'yuānhǎizǐpíng' },
  },
  /** 沈孝瞻's 《子平真詮》, whose 論陰陽生死 runs the yin stems backward. */
  zhenquan: {
    kind: 'transmitted',
    name: { hanzi: '子平真詮', pinyin: 'zǐpíngzhēnquán' },
  },
  /** 任鐵樵's commentary on the 《滴天髓》, which gives a yin stem no birth of its own and counts the days of 寅. */
  chanwei: {
    kind: 'transmitted',
    name: { hanzi: '滴天髓闡微', pinyin: 'dītiānsuǐchǎnwēi' },
  },
  /** 洪丕謨 and 姜玉珍's manual, whose 推年法 turns the year at 立春 with both directions worked. */
  suanmingshu: {
    kind: 'modern',
    name: { hanzi: '中國古代算命術', pinyin: 'zhōngguógǔdàisuànmìngshù' },
    year: 1991,
  },
  /** 吳俊民's modern 子平 treatise, which casts by true solar time and turns the day at midnight. */
  xinlun: {
    kind: 'modern',
    name: { hanzi: '命理新論', pinyin: 'mìnglǐxīnlùn' },
  },
  /** 《六壬大全》, whose verse turns the general at the 中氣 and seats the noble. */
  liurendaquan: {
    kind: 'transmitted',
    name: { hanzi: '六壬大全', pinyin: 'liùréndàquán' },
  },
  /** 《大六壬心鏡》, 徐道符 of the Tang, collated by 鄭天民 in 1814, whose 涉害 asks depth alone. */
  xinjing: {
    kind: 'transmitted',
    name: { hanzi: '大六壬心鏡', pinyin: 'dàliùrénxīnjìng' },
  },
  /** 程樹勳's 《壬學瑣記》, preface of 1881, which changes the general at the 中氣. */
  suoji: {
    kind: 'transmitted',
    name: { hanzi: '壬學瑣記', pinyin: 'rénxuésuǒjì' },
  },
  /** 毛志道's 《六壬經緯》, whose first 卷 lays the board a section a leaf. */
  jingwei: {
    kind: 'transmitted',
    name: { hanzi: '六壬經緯', pinyin: 'liùrénjīngwěi' },
  },
  /** 《御定六壬直指》, which seats the noble by two verses, one for day and one for night. */
  zhizhi: {
    kind: 'transmitted',
    name: { hanzi: '御定六壬直指', pinyin: 'yùdìngliùrénzhízhǐ' },
  },
  /** The 析義 bound after it, which draws the 720 boards one by one and ends them by other rules. */
  xiyi: {
    kind: 'transmitted',
    name: { hanzi: '御定六壬直指析義', pinyin: 'yùdìngliùrénzhízhǐxīyì' },
  },
  /**
   * 葉悔亭's 《六壬視斯》, whose rule for the three transmissions 《大六壬精解》
   * transcribes whole, off the 民國元年 江東書局 印本.
   */
  shisi: {
    kind: 'transmitted',
    name: { hanzi: '六壬視斯', pinyin: 'liùrénshìsī' },
  },
  /** 陳公獻's 《大六壬指南》, whose 增注 to the 《指掌賦》 grades 涉害 by the earth palace. */
  zhinan: {
    kind: 'transmitted',
    name: { hanzi: '大六壬指南', pinyin: 'dàliùrénzhǐnán' },
  },
  /** 曹福倞 and 張月明's compilation, which names the edition of every work it draws on. */
  jingjie: {
    kind: 'modern',
    name: { hanzi: '大六壬精解', pinyin: 'dàliùrénjīngjiě' },
    year: 1995,
  },
  /** The plain-numbered part of the anthology's seventh volume, headed 占驗派. */
  juexue7: {
    kind: 'modern',
    name: { hanzi: '中國絕學第七冊', pinyin: 'zhōngguójuéxuédìqīcè' },
    year: 1986,
  },
  /** 李子陽's 《洛陽易源獨步四化紫微斗數飛星步天通會一四四訣》, which prints its 四化 table whole. */
  yisisijue: {
    kind: 'modern',
    name: { hanzi: '飛星步天通會一四四訣', pinyin: 'fēixīngbùtiāntōnghuìyīsìsìjué' },
    year: 1985,
  },
  /** A manual of declared 中州派 lineage, which prints its 四化 table whole. */
  han: { kind: 'modern', latin: 'Aloysius Han, Zi Wei Dou Shu', year: 2014 },
} as const satisfies Record<string, Witness>;

export type WitnessId = keyof typeof WITNESSES;

/**
 * Whose a value is, as far as the shelf has said.
 *
 * Three answers and not two, because «nobody has attributed this yet» and
 * «this is the engine's own» are different facts and a list that was merely
 * empty would say neither. A default laid by convention with no text named
 * for it is `unattributed`, and a surface says so.
 */
export type Holding =
  | { readonly state: 'held'; readonly by: readonly WitnessId[] }
  /**
   * Stated by texts that reject it, and held by none on the shelf.
   *
   * `docs/sources.md` admits such a reading where the reports are enough to
   * reconstruct it. It is a different fact from being held, and a board laid
   * on it says who reports the reading rather than who teaches it.
   */
  | { readonly state: 'reported'; readonly by: readonly WitnessId[] }
  | { readonly state: 'unattributed' };

/** Reads a value's holders off its declaration: a holder outranks a reporter. */
export function holdingOf(value: {
  readonly heldBy?: readonly WitnessId[];
  readonly reportedBy?: readonly WitnessId[];
}): Holding {
  if (value.heldBy !== undefined && value.heldBy.length > 0) {
    return { state: 'held', by: value.heldBy };
  }
  if (value.reportedBy !== undefined && value.reportedBy.length > 0) {
    return { state: 'reported', by: value.reportedBy };
  }
  return { state: 'unattributed' };
}
