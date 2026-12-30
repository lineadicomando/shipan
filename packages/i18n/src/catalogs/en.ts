/**
 * The English catalog is the source of truth for the set of message keys:
 * every other catalog is typed against it, so a missing translation is a
 * compilation error rather than a silent fallback at runtime.
 *
 * Keys are namespaced by the package that raises them (`geo.`, `core.`) and
 * then by kind (`error.`, `warning.`, `label.`, `cli.`). The suffix of an
 * error or warning key is the code itself, which is what lets a surface
 * translate a caught error without a lookup table of its own; the suffix of a
 * label key is the engine's identifier, for the same reason.
 *
 * The labels are **glosses, not translations**. 休門 is the name of the gate;
 * "Rest" is what a reader who does not read Chinese can hold on to.
 *
 * Which of the two a surface leads with is the surface's decision, and it is
 * not the same everywhere: the drawing and the tables lead with the gloss,
 * because most of the people reading them cannot read the other. The engine
 * still returns both, and the identifier under both, so nothing here decides
 * for anyone downstream.
 *
 * Placeholders are `{name}` and are filled by `format`.
 */
export const en = {
  'geo.error.DATABASE_MISSING':
    'Location database not found at {path}. Build it once with `npm run geo:import -w @shipan/geo` (downloads ~215 MB from GeoNames).',
  'geo.error.EMPTY_QUERY': 'The search string is empty.',
  'geo.error.DATABASE_CORRUPT': 'Cannot open {path}: {reason}',

  'core.error.INVALID_DATE': 'Date "{date}" is not valid: expected the format YYYY-MM-DD.',
  'core.error.INVALID_TIME': 'Time "{time}" is not valid: expected HH:mm or HH:mm:ss.',
  'core.error.UNKNOWN_TIMEZONE':
    'Timezone "{timezone}" is unknown: expected an IANA identifier, e.g. Asia/Shanghai.',
  'core.error.INVALID_COORDINATES':
    'Longitude {longitude} is out of range: expected between -180 and 180 degrees.',
  'core.error.DATE_OUT_OF_RANGE':
    'Date {date} falls outside the range the ephemeris covers ({from} to {to}).',
  'core.error.METHOD_NOT_IMPLEMENTED':
    'The {method} method for determining the ju is not implemented. The engine computes: {implemented}. No other method is substituted for it: a chart cast by the wrong method looks right and is not.',
  'core.error.OPTION_NOT_IMPLEMENTED':
    '"{value}" for {option} is not implemented. The engine computes: {implemented}. No other value is substituted for it: a chart cast under the wrong option looks right and is not.',
  'core.error.OPTION_NOT_READ':
    'A {system} board is laid without the option {option}, which belongs to another family of 奇門 qímén board. It is refused rather than set aside, because a board that had dropped it would look as though it had honoured it.',
  'core.error.FAMILY_WANTED':
    'What was asked is read on a {wanted} board, and system names a {system} one. Each family of 奇門 qímén is a board of its own: set system to {wanted}, or leave out what only that board carries.',
  'core.error.OPTION_NOT_READ_BY_REGISTER':
    'A {register} board does not read the option {option}, which belongs to another register of 太乙 tàiyǐ. It is refused rather than set aside, because a board that had dropped it would look as though it had honoured it.',
  'core.error.REGISTER_WANTS_DATE':
    'A {register} board is laid on a day. Give it a date in place of the year.',
  'core.error.REGISTER_WANTS_HOUR':
    'A {register} board is laid on an hour. Give it a date, a time and a place in place of the year.',
  'core.error.REGISTER_WANTS_YEAR':
    'A {register} board is laid on a year. Give it a year in place of the date.',
  'core.error.SUN_LODGE_NEEDED':
    'With yuejiang on true, the general of the month is seated by the lodge the Sun stands in: give the board that lodge.',
  'core.error.YEAR_NEEDED': 'The board of a year is laid on a year: name one.',
  'core.error.EPHEMERIS_FAILURE': 'Ephemeris calculation failed at Julian Day {julianDay}: {reason}',
  'core.error.EMPTY_INTERVAL': 'The interval from {from} to {to} contains no time: it must end after it begins.',
  'core.error.INTERVAL_TOO_LONG':
    'An interval of {days} days is longer than the {maximum} days that can be scanned at once.',
  'core.error.UNKNOWN_IDENTIFIER':
    '"{value}" is not a {parameter} the engine knows. Left unchecked it would match nothing, which reads exactly like an arrangement that never occurred.',
  'core.error.BIRTH_AFTER_CHART':
    'The birth falls after the chart, so there are no years to count: a 行年 xíngnián steps forward from a birth and cannot be asked for before one.',
  'core.error.YEARS_OUT_OF_RANGE':
    '{years} is not a count of years a 行年 xíngnián can be taken for: the count opens at one, in the year of the birth itself.',
  'core.error.TOO_MANY_YEARS':
    'A run of {years} year pillars is longer than the {maximum} that can be asked for at once.',

  'core.warning.AMBIGUOUS_LOCAL_TIME':
    'Local time {time} on {date} occurs twice in {timezone} (clocks went back). The first occurrence was used, the one still on summer time.',
  'core.warning.NONEXISTENT_LOCAL_TIME':
    'Local time {time} on {date} never existed in {timezone} (clocks went forward). The instant immediately after was used.',
  'core.warning.MOSHIER_FALLBACK':
    'Ephemeris files not found in {path}: using the Moshier ephemeris, which needs no files and is accurate to about a tenth of an arc second. Run `npm run ephe:download -w @shipan/core` for the full files.',

  'web.error.UNKNOWN_LOCATION': 'No place has the identifier {id}.',
  'web.error.INCOMPLETE_COORDINATES':
    'A place takes both of its coordinates: give the latitude and the longitude together.',
  // Refused rather than clamped: `Number('abc')` is NaN, and NaN slides
  // through a min/max clamp to be served as garbage that looks like an answer.
  'web.error.INVALID_NUMBER': '"{value}" is not a valid number for {parameter}.',

  // The reader here is a model, and each message says what to do instead:
  // an agent told only that its input was refused invents the correction.
  'mcp.error.UNKNOWN_LOCATION':
    'No place has the GeoNames identifier {id}. Use search_location to get one; do not invent it.',
  'mcp.error.INCOMPLETE_COORDINATES':
    'Coordinates are incomplete. Pass latitude, longitude and timezone together, or pass location_id from search_location instead.',

  'label.siling.gentu': 'Earth of the north-east',
  'label.siling.kuntu': 'Earth of the south-west',
  'label.stem.jia': 'Yang Wood',
  'label.stem.yi': 'Yin Wood',
  'label.stem.bing': 'Yang Fire',
  'label.stem.ding': 'Yin Fire',
  'label.stem.wu': 'Yang Earth',
  'label.stem.ji': 'Yin Earth',
  'label.stem.geng': 'Yang Metal',
  'label.stem.xin': 'Yin Metal',
  'label.stem.ren': 'Yang Water',
  'label.stem.gui': 'Yin Water',

  'label.branch.zi': 'Rat',
  'label.branch.chou': 'Ox',
  'label.branch.yin': 'Tiger',
  'label.branch.mao': 'Rabbit',
  'label.branch.chen': 'Dragon',
  'label.branch.si': 'Snake',
  'label.branch.wu': 'Horse',
  'label.branch.wei': 'Goat',
  'label.branch.shen': 'Monkey',
  'label.branch.you': 'Rooster',
  'label.branch.xu': 'Dog',
  'label.branch.hai': 'Pig',

  'label.element.mu': 'wood',
  'label.element.huo': 'fire',
  'label.element.tu': 'earth',
  'label.element.jin': 'metal',
  'label.element.shui': 'water',

  'label.palace.kan': 'north',
  'label.palace.kun': 'southwest',
  'label.palace.zhen': 'east',
  'label.palace.xun': 'southeast',
  'label.palace.zhong': 'centre',
  'label.palace.qian': 'northwest',
  'label.palace.dui': 'west',
  'label.palace.gen': 'northeast',
  'label.palace.li': 'south',

  // The sixty-four, keyed by the King Wen number, which is the identifier for
  // the reason `hexagram.ts` gives: 履 and 旅 are both lǚ in the same tone, so
  // the toneless-pinyin convention cannot part them and the ordinal the
  // tradition prints is what is left. The name and the reading travel from the
  // engine and are not here; each comment carries them so that a key made of
  // digits is still legible to whoever edits the line under it.
  'label.hexagram.1': 'The creative', // 乾 qián
  'label.hexagram.2': 'The receptive', // 坤 kūn
  'label.hexagram.3': 'Difficult beginning', // 屯 zhūn
  'label.hexagram.4': 'Inexperience', // 蒙 méng
  'label.hexagram.5': 'Waiting', // 需 xū
  'label.hexagram.6': 'Conflict', // 訟 sòng
  'label.hexagram.7': 'The army', // 師 shī
  'label.hexagram.8': 'Holding together', // 比 bǐ
  'label.hexagram.9': 'The small restraint', // 小畜 xiǎoxù
  'label.hexagram.10': 'Treading', // 履 lǚ
  'label.hexagram.11': 'Peace', // 泰 tài
  'label.hexagram.12': 'Standstill', // 否 pǐ
  'label.hexagram.13': 'Fellowship', // 同人 tóngrén
  'label.hexagram.14': 'Great possession', // 大有 dàyǒu
  'label.hexagram.15': 'Modesty', // 謙 qiān
  'label.hexagram.16': 'Enthusiasm', // 豫 yù
  'label.hexagram.17': 'Following', // 隨 suí
  'label.hexagram.18': 'What has spoiled', // 蠱 gǔ
  'label.hexagram.19': 'Approach', // 臨 lín
  'label.hexagram.20': 'Contemplation', // 觀 guān
  'label.hexagram.21': 'Biting through', // 噬嗑 shìkè
  'label.hexagram.22': 'Grace', // 賁 bì
  'label.hexagram.23': 'Splitting apart', // 剝 bō
  'label.hexagram.24': 'Return', // 復 fù
  'label.hexagram.25': 'Innocence', // 無妄 wúwàng
  'label.hexagram.26': 'The great restraint', // 大畜 dàxù
  'label.hexagram.27': 'Nourishment', // 頤 yí
  'label.hexagram.28': 'Great excess', // 大過 dàguò
  'label.hexagram.29': 'The abyss', // 坎 kǎn
  'label.hexagram.30': 'The clinging', // 離 lí
  'label.hexagram.31': 'Influence', // 咸 xián
  'label.hexagram.32': 'Duration', // 恆 héng
  'label.hexagram.33': 'Retreat', // 遯 dùn
  'label.hexagram.34': 'Great power', // 大壯 dàzhuàng
  'label.hexagram.35': 'Progress', // 晉 jìn
  'label.hexagram.36': 'Darkening of the light', // 明夷 míngyí
  'label.hexagram.37': 'The family', // 家人 jiārén
  'label.hexagram.38': 'Opposition', // 睽 kuí
  'label.hexagram.39': 'Obstruction', // 蹇 jiǎn
  'label.hexagram.40': 'Deliverance', // 解 xiè
  'label.hexagram.41': 'Decrease', // 損 sǔn
  'label.hexagram.42': 'Increase', // 益 yì
  'label.hexagram.43': 'Breakthrough', // 夬 guài
  'label.hexagram.44': 'Coming to meet', // 姤 gòu
  'label.hexagram.45': 'Gathering', // 萃 cuì
  'label.hexagram.46': 'Pushing upward', // 升 shēng
  'label.hexagram.47': 'Oppression', // 困 kùn
  'label.hexagram.48': 'The well', // 井 jǐng
  'label.hexagram.49': 'Revolution', // 革 gé
  'label.hexagram.50': 'The cauldron', // 鼎 dǐng
  'label.hexagram.51': 'The arousing', // 震 zhèn
  'label.hexagram.52': 'Keeping still', // 艮 gèn
  'label.hexagram.53': 'Gradual progress', // 漸 jiàn
  'label.hexagram.54': 'The marrying maiden', // 歸妹 guīmèi
  'label.hexagram.55': 'Abundance', // 豐 fēng
  'label.hexagram.56': 'The wanderer', // 旅 lǚ
  'label.hexagram.57': 'The gentle', // 巽 xùn
  'label.hexagram.58': 'The joyous', // 兌 duì
  'label.hexagram.59': 'Dispersion', // 渙 huàn
  'label.hexagram.60': 'Limitation', // 節 jié
  'label.hexagram.61': 'Inner truth', // 中孚 zhōngfú
  'label.hexagram.62': 'Small excess', // 小過 xiǎoguò
  'label.hexagram.63': 'After completion', // 既濟 jìjì
  'label.hexagram.64': 'Before completion', // 未濟 wèijì

  // The same eight directions abbreviated, for the frame around the drawing:
  // a band a twentieth of the picture wide holds "SE" and not "southeast".
  // Two keys for one thing because the abbreviation is not the word cut
  // short — Italian says O for west, from `ovest`, where English says W.
  'label.compass.n': 'N',
  'label.compass.ne': 'NE',
  'label.compass.e': 'E',
  'label.compass.se': 'SE',
  'label.compass.s': 'S',
  'label.compass.sw': 'SW',
  'label.compass.w': 'W',
  'label.compass.nw': 'NW',

  'label.star.tianpeng': 'Canopy',
  'label.star.tianrui': 'Grain',
  'label.star.tianchong': 'Rush',
  'label.star.tianfu': 'Assistant',
  'label.star.tianqin': 'Bird',
  'label.star.tianxin': 'Heart',
  'label.star.tianzhu': 'Pillar',
  'label.star.tianren': 'Charge',
  'label.star.tianying': 'Hero',

  'label.gate.xiumen': 'Rest',
  'label.gate.shengmen': 'Life',
  'label.gate.shangmen': 'Harm',
  'label.gate.dumen': 'Block',
  'label.gate.jing3men': 'View',
  'label.gate.simen': 'Death',
  'label.gate.jing1men': 'Shock',
  'label.gate.kaimen': 'Open',
  'label.gate.zhong': 'Centre',
  // The nine stars a board of the day lays. They are not the hour board's
  // nine, and four of them share a name with something on another board —
  // 太陰 with a spirit, 青龍 and 天乙 with a general, 太乙 with an art — which
  // is why they have a key of their own.
  'label.dayStar.taiyi': 'Great One',
  'label.dayStar.sheti': 'Conductor',
  'label.dayStar.xuanyuan': 'Chariot Shaft',
  'label.dayStar.zhaoyao': 'Beckoner',
  'label.dayStar.tianfu': 'Tally',
  'label.dayStar.qinglong': 'Azure Dragon',
  'label.dayStar.xianchi': 'Pool',
  'label.dayStar.taiyin': 'Great Yin',
  'label.dayStar.tianyi': 'Heavenly One',

  'label.spirit.zhifu': 'Chief',
  'label.spirit.tengshe': 'Snake',
  'label.spirit.taiyin': 'Moon',
  'label.spirit.liuhe': 'Union',
  'label.spirit.gouchen': 'Hook',
  'label.spirit.baihu': 'White Tiger',
  'label.spirit.zhuque': 'Vermilion Bird',
  'label.spirit.xuanwu': 'Dark Warrior',
  'label.spirit.jiudi': 'Nine Earth',
  'label.spirit.jiutian': 'Nine Heaven',
  'label.spirit.taichang': 'Great Constant',

  'label.term.lichun': 'start of spring',
  'label.term.yushui': 'rain water',
  'label.term.jingzhe': 'waking of insects',
  'label.term.chunfen': 'spring equinox',
  'label.term.qingming': 'clear and bright',
  'label.term.guyu': 'grain rain',
  'label.term.lixia': 'start of summer',
  'label.term.xiaoman': 'grain buds',
  'label.term.mangzhong': 'grain in ear',
  'label.term.xiazhi': 'summer solstice',
  'label.term.xiaoshu': 'minor heat',
  'label.term.dashu': 'major heat',
  'label.term.liqiu': 'start of autumn',
  'label.term.chushu': 'end of heat',
  'label.term.bailu': 'white dew',
  'label.term.qiufen': 'autumn equinox',
  'label.term.hanlu': 'cold dew',
  'label.term.shuangjiang': 'frost descends',
  'label.term.lidong': 'start of winter',
  'label.term.xiaoxue': 'minor snow',
  'label.term.daxue': 'major snow',
  'label.term.dongzhi': 'winter solstice',
  'label.term.xiaohan': 'minor cold',
  'label.term.dahan': 'major cold',

  'label.yuan.shang': 'upper yuan',
  'label.yuan.zhong': 'middle yuan',
  'label.yuan.xia': 'lower yuan',

  'label.god.bijian': 'Peer',
  'label.god.jiecai': 'Rival',
  'label.god.shishen': 'Output',
  'label.god.shangguan': 'Hurting Officer',
  'label.god.piancai': 'Indirect Wealth',
  'label.god.zhengcai': 'Direct Wealth',
  'label.god.qisha': 'Seven Killings',
  'label.god.zhengguan': 'Direct Officer',
  'label.god.pianyin': 'Indirect Resource',
  'label.god.zhengyin': 'Direct Resource',

  'label.stage.changsheng': 'birth',
  'label.stage.muyu': 'bathing',
  'label.stage.guandai': 'capping',
  'label.stage.linguan': 'office',
  'label.stage.diwang': 'prime',
  'label.stage.shuai': 'decline',
  'label.stage.bing': 'illness',
  'label.stage.si': 'death',
  'label.stage.mu': 'tomb',
  'label.stage.jue': 'severance',
  'label.stage.tai': 'conception',
  'label.stage.yang': 'nurture',

  'label.pattern.kongwang': 'void',
  'label.pattern.rumu': 'entombed',
  'label.pattern.menpo': 'gate oppressed',
  'label.pattern.gongpo': 'palace oppressed',
  'label.pattern.sanqideshi': 'a marvel finds its envoy',
  'label.pattern.jixing': 'instrument struck',
  'label.pattern.fuyin': 'the board come home',
  'label.pattern.fanyin': 'the board turned about',
  'label.pattern.wubuyu': 'the hour that does not meet',
  'label.pattern.qinglongfanshou': 'the dragon turns its head',
  'label.pattern.feiniaodiexue': 'the bird falls to the nest',
  // 十干克應. The images are the tradition's own — Venus is 太白, the white
  // one, and Mars is 熒惑, the fiery muddler — and they are kept rather than
  // paraphrased, because a reader who meets 太白入熒 in a book has to be able
  // to recognise what the software called it.
  'label.pattern.taibairuying': 'the white star enters the fire',
  'label.pattern.yingrutaibai': 'the fire enters the white star',
  'label.pattern.dage': 'the great barrier',
  'label.pattern.xingge': 'the barrier of punishment',
  'label.pattern.taibaitonggong': 'the white star in one palace',
  'label.pattern.shangge': 'the upper barrier',
  'label.pattern.tengsheyaojiao': 'the serpent writhes',
  'label.pattern.zhuquetoujiang': 'the vermilion bird throws itself in the river',
  'label.pattern.qinglongtaozou': 'the dragon runs away',
  'label.pattern.baihuchangkuang': 'the white tiger runs wild',
  'label.pattern.qinglongyaoming': 'the dragon blazes',
  'label.pattern.riqiruwu': 'the sun enters the mist',
  // The rest of 《金函玉鏡》's table, which only `stemPairs: jinhan` lays. 華蓋
  // is the parasol here because the Canopy is already 天蓬's.
  'label.pattern.qinglongheling': 'the dragon joins the spirit',
  'label.pattern.guirenruyu': 'the noble goes to prison',
  'label.pattern.zhifufeigong': 'the Chief flies from its palace',
  'label.pattern.qinglongzhezu': 'the dragon breaks its foot',
  'label.pattern.qinglongrutianlao': 'the dragon enters the prison of heaven',
  'label.pattern.qinglonghuagai': 'the dragon under the parasol',
  'label.pattern.liyinhaiyang': 'good for yin, harm to yang',
  'label.pattern.riqifuyin': 'the sun stays at home',
  'label.pattern.qiyishunsui': 'marvel and instrument in step',
  'label.pattern.qiyixiangzuo': 'marvel and instrument help each other',
  'label.pattern.riqibeixing': 'the sun is punished',
  'label.pattern.riqirudi': 'the sun goes into the earth',
  'label.pattern.huagaifengxingguan': 'the parasol meets the star official',
  'label.pattern.riyuebingxing': 'sun and moon walk together',
  'label.pattern.yueqibeishi': 'the moon defies the army',
  'label.pattern.yueqizhuque': 'the moon and the vermilion bird',
  'label.pattern.dabeiruxing': 'the great defiance meets punishment',
  'label.pattern.moushijiucheng': 'plans come to completion',
  'label.pattern.huorutianluo': 'fire enters the snare of heaven',
  'label.pattern.huagaibeishi': 'the parasol defies the army',
  'label.pattern.qinglongzhuanguang': 'the dragon turns to the light',
  'label.pattern.rendunjige': 'the hiding of man, a fortunate pattern',
  'label.pattern.xingsuiyuezhuan': 'the star follows the turning moon',
  'label.pattern.qirutaiyin': 'the marvel enters the Moon',
  'label.pattern.huorugouchen': 'fire enters the Hook',
  'label.pattern.nianyuerishige': 'the barrier of year, month, day and hour',
  'label.pattern.zhuqueruyu': 'the vermilion bird goes to prison',
  'label.pattern.wushenhuhe': 'five spirits joined',
  'label.pattern.quanyuqinglong': 'the dog meets the dragon',
  'label.pattern.mushen': 'the spirit of the tomb',
  'label.pattern.huobeidihu': 'fire defies the door of earth',
  'label.pattern.zhuquerumu': 'the vermilion bird enters the tomb',
  'label.pattern.dihufenggui': 'the door of earth meets a ghost',
  'label.pattern.ligefanming': 'the barrier of gain turns the name back',
  'label.pattern.youhunrumu': 'the wandering soul enters the tomb',
  'label.pattern.diwanggaozhang': 'the net of earth spread high',
  'label.pattern.dixingxuanwu': 'the punishment of earth and the Dark Warrior',
  'label.pattern.taibaitianyifugong': 'the white star and the Heavenly One hidden in its palace',
  'label.pattern.taibaipengxing': 'the white star meets the Canopy',
  'label.pattern.tingtingzhige': 'the upright barrier',
  'label.pattern.baihugange': 'the white tiger bars the stem',
  'label.pattern.kunlongbeishang': 'the trapped dragon is wounded',
  'label.pattern.ganhebeishi': 'stems joined, the army defied',
  'label.pattern.yushendeqi': 'the spirit of the prison gains the marvel',
  'label.pattern.ruyuzixing': 'in prison and self-punished',
  'label.pattern.baihuchuli': 'the white tiger puts out its strength',
  'label.pattern.fuyintianting': 'the court of heaven stays at home',
  'label.pattern.xiongsheruyu': 'the fierce serpent goes to prison',
  'label.pattern.tianlaohuagai': 'the prison of heaven under the parasol',
  'label.pattern.xiaoshehualong': 'the little serpent becomes a dragon',
  'label.pattern.xiaosheriqi': 'the little serpent and the sun',
  'label.pattern.shuisheruhuo': 'the water serpent enters the fire',
  'label.pattern.ganheshexing': 'stems joined, the serpent punished',
  'label.pattern.xiongsherumu': 'the fierce serpent enters the tomb',
  'label.pattern.taibaiqinshe': 'the white star seizes the serpent',
  'label.pattern.tengshexiangchan': 'the serpents entwined',
  'label.pattern.sherudiluo': 'the serpent enters the snare of earth',
  'label.pattern.younvjianyin': 'the young girl debauched',
  'label.pattern.tianyihuihe': 'the Heavenly One meets and joins',
  'label.pattern.huagaifengxing': 'the parasol meets the star',
  'label.pattern.huagaidihu': 'the parasol over the door of earth',
  'label.pattern.taibairuwang': 'the white star enters the net',
  'label.pattern.wanggaitianlao': 'the net covers the prison of heaven',
  'label.pattern.fujiantengshe': 'the serpent seen again',
  'label.pattern.tianwangsizhang': 'the net of heaven spread on four sides',
  // 《奇門仙機》's 干論, which `stemPairs: xianji` lays. Each name is built on
  // an image of the stem above, and the glosses keep the image: 明堂 is the
  // hall of light, 天庭 the court of heaven, 天牢 the prison of heaven, 玉女
  // the jade maiden. 庚入太白 is as printed, 庚 where the verse has 熒.
  'label.pattern.qinglongruyunge': 'the dragon enters the clouds',
  'label.pattern.qinglongdemingge': 'the dragon finds the light',
  'label.pattern.qinglongrudi': 'the dragon goes into the earth',
  'label.pattern.qinglongxianghe': 'the dragon in union',
  'label.pattern.qinglongshishi': 'the dragon relies on its strength',
  'label.pattern.qinglongxiangqin': 'the dragon in a mutual trespass',
  'label.pattern.qinglongpoyu': 'the dragon breaks out of prison',
  'label.pattern.qizhongfuqige': 'a marvel hidden in a marvel',
  'label.pattern.qichangmingtang': 'the marvel opens the hall of light',
  'label.pattern.qizhuyunv': 'the marvel helps the jade maiden',
  'label.pattern.qihetaibai': 'the marvel joins the white star',
  'label.pattern.qishenruyu': 'the marvel spirit goes to prison',
  'label.pattern.qifengluowang': 'the marvel caught in the net',
  'label.pattern.yuezhaocanghai': 'the moon shines on the deep sea',
  'label.pattern.erfengheming': 'two phoenixes sing together',
  'label.pattern.xingyuehuiguang': 'star and moon shine',
  'label.pattern.qifengchongsheng': 'the marvel meets a second life',
  'label.pattern.qirumingtang': 'the marvel enters the hall of light',
  'label.pattern.gengrutaibai': 'metal enters the white star',
  'label.pattern.qishenshenghe': 'the marvel spirit gives rise to union',
  'label.pattern.shenqiyouhai': 'the divine marvel roams the sea',
  'label.pattern.qifenghuagai': 'the marvel meets the parasol',
  'label.pattern.qishenheming': 'the marvel spirits join their light',
  'label.pattern.qishenxiangjiao': 'the marvel spirits teach each other',
  'label.pattern.yunvchenglong': 'the jade maiden rides the dragon',
  'label.pattern.yunvshien': 'the jade maiden bestows a favour',
  'label.pattern.yunvxingsha': 'the jade maiden punished and slain',
  'label.pattern.yunvfuhu': 'the jade maiden tames the tiger',
  'label.pattern.yunvchenglongyouhai': 'the jade maiden rides the dragon over the sea',
  'label.pattern.rirudihu': 'the sun enters the door of earth',
  'label.pattern.dihuliguang': 'the door of earth orders the light',
  'label.pattern.mingtangtansheng': 'the hall of light clings to life',
  'label.pattern.mingtangconglu': 'the hall of light follows its stipend',
  'label.pattern.mingtangchongfeng': 'the hall of light meets itself again',
  'label.pattern.mingtangfusha': 'the hall of light hides a killing',
  'label.pattern.tiantingdeshi': 'the court of heaven gains power',
  'label.pattern.mingtangbeixing': 'the hall of light is punished',
  'label.pattern.mingtanghehuagai': 'the hall of light joins the parasol',
  'label.pattern.taibaitanhe': 'the white star covets a union',
  'label.pattern.taibaiyouen': 'the white star roams in favour',
  'label.pattern.taibaidaxing': 'the white star’s great punishment',
  'label.pattern.taibaichongxing': 'the white star punished twice',
  'label.pattern.taibaituiwei': 'the white star steps down',
  'label.pattern.taibaixingrong': 'the white star’s punishment melts',
  'label.pattern.tiantingdeming': 'the court of heaven finds the light',
  'label.pattern.baihushoushang': 'the white tiger is wounded',
  'label.pattern.longhuzhengqiang': 'dragon and tiger contend',
  'label.pattern.huzuomingtang': 'the tiger sits in the hall of light',
  'label.pattern.hufengtaibai': 'the tiger meets the white star',
  'label.pattern.tiantingzili': 'the court of heaven serves itself',
  'label.pattern.tiantingfengyu': 'the court of heaven meets the prison',
  'label.pattern.hutouluowang': 'the tiger walks into the net',
  'label.pattern.tianlaofuqi': 'the prison of heaven hides a marvel',
  'label.pattern.taiyinpoyu': 'the Moon breaks the prison',
  'label.pattern.qinglongruyu': 'the dragon goes to prison',
  'label.pattern.tiandixingchong': 'heaven and earth punish and clash',
  'label.pattern.tianlaoyishi': 'the prison of heaven leans on power',
  'label.pattern.baihufanyu': 'the white tiger breaks into the prison',
  'label.pattern.tianlaozixing': 'the prison of heaven punishes itself',
  'label.pattern.yinyangchongdi': 'yin and yang on doubled ground',
  'label.pattern.ruchenjiudi': 'sunk into the Nine Earth',
  'label.pattern.mingtangfanbei': 'the hall of light defied',
  'label.pattern.huagairumingtang': 'the parasol enters the hall of light',
  'label.pattern.huagaishouen': 'the parasol receives a favour',
  'label.pattern.tianwangchongfan': 'the net of heaven clashes and offends',
  'label.pattern.tianwangfuyu': 'the net of heaven returns to the prison',
  'label.pattern.tianwangchongzhang': 'the net of heaven spread twice',

  // The fortune each configuration is transmitted with. These are the plain
  // translations and not softer ones: 凶 is what the sources say, and a gloss
  // chosen to sound neutral would be the engine editing its material rather
  // than reporting it. What they qualify is the arrangement — never an hour,
  // a chart, or anything somebody is about to do.
  'label.valence.ji': 'auspicious',
  'label.valence.xiong': 'inauspicious',
  'label.valence.jixiong': 'auspicious and inauspicious',

  // How a gate or a star stands to the palace it has come to rest in. 我 is
  // the gate or the star and 宮 is the ground: the five relations of the
  // phases, said from the traveller's side. They are the relations themselves
  // and not the words a school puts on them — see `dunjia/relation.ts`.
  //
  // One word each, because they are read in a column beside the strength and
  // a phrase there is a phrase nobody finishes. The two verbs are the ones
  // the engine already uses for 生 and 剋, so a reader meets the same word for
  // the same cycle wherever it turns up.
  'label.relation.bihe': 'same phase',
  'label.relation.shengwo': 'generated',
  'label.relation.wosheng': 'generating',
  'label.relation.kewo': 'controlled',
  'label.relation.woke': 'controlling',

  // The relations a lens shows besides the five of the phases, said the
  // way the five are said beside them: one word or two, from the side of the
  // thing the reader started from.
  'label.relation.duigong': 'facing palace',
  'label.relation.wuhe': 'combined stem',
  'label.relation.guiyuan': 'home palace',
  'label.relation.sanfang': 'palace of the triad',
  'label.relation.zhihe': 'combined branch',
  'label.relation.zhichong': 'opposite branch',
  'label.relation.zhixing': 'punishment',
  'label.relation.zhihai': 'harm',
  'label.relation.zhipo': 'break',
  'label.relation.neizhan': 'inner battle',
  'label.relation.waizhan': 'outer battle',
  'label.relation.liuhe': 'combined branch',
  'label.relation.sanhe': 'branch of a whole triad',
  'label.relation.liuchong': 'opposite branch',
  'label.relation.sanxing': 'punishment',
  'label.relation.zixing': 'self-punishment',
  'label.relation.liuhai': 'harm',
  'label.relation.hualu': 'turns to emolument',
  'label.relation.huaquan': 'turns to authority',
  'label.relation.huake': 'turns to examination',
  'label.relation.huaji': 'turns to obstruction',

  // A lens on a board: the reader keeps some names, or presses one and is
  // shown how the rest stands to it. Every line here names what the control
  // does, and none says what a relation means — that is the reader's. See
  // `docs/refusals.md` § "Where to look first".
  'lens.title': 'Lens',
  'lens.pair': 'Palaces {a} and {b}',
  'lens.pairOne': 'Palace {a} is chosen. Press a second palace, away from its names.',
  'lens.pair.heading': 'How palace {a} and palace {b} stand to each other',
  'lens.pair.caption': '→ means the relation runs from the row to the column, and ← means it runs from the column to the row.',
  // A cell of that table: the relation as a flow, from whatever generates or
  // controls to whatever is generated or controlled. Said whole for a screen
  // reader, since the arrow beside the word is a shape.
  'lens.flow.wosheng': 'generation',
  'lens.flow.woke': 'control',
  'lens.flow.bihe': 'same phase',
  'lens.flow.wosheng.said': '{from} generates {to}',
  'lens.flow.woke.said': '{from} controls {to}',
  'lens.flow.bihe.said': '{from} and {to} are of the same phase',
  'lens.flow.zhixing.said': '{from} punishes {to}',
  'lens.layers': 'Keep',
  'lens.phases': 'Keep the phases',
  'lens.whole': 'Whole board',
  'lens.focus': 'Starting from {thing}',
  'lens.release': 'Deselect',
  'lens.toward': 'Related to',
  'lens.kinds': 'Relations',
  'lens.shengke': 'generation and control',
  'lens.pair.pick': 'Now press, in each of the two palaces, the names to compare. Pressing a name again takes it out of the comparison.',
  'lens.pair.empty': 'On this board, palace {a} holds no names to compare.',
  // The two modes of a lens, named for what each offers and not for who
  // might use it: a mode called «expert» tells everybody else the board is
  // not theirs, which is the prejudice the lens is meant to lift. The basic
  // mode lays the lens one way at a time with one choice in each; the
  // extended mode offers every control at once. Each way says what pressing
  // does, and nothing about what a relation means.
  'lens.on': 'Lens on',
  'lens.mode': 'Mode',
  'lens.mode.basic': 'Basic',
  'lens.mode.extended': 'Extended',
  'lens.choose': 'Look at',
  'lens.way.seat': 'one palace',
  'lens.way.pair': 'two palaces',
  'lens.way.focus': 'one name and the rest',
  'lens.way.phase': 'one phase',
  'lens.way.filter': 'kinds and phases',
  'lens.way.filter.said': 'Keep kinds of name and phases, as many as you like, and the rest of the board fades.',
  'lens.way.seat.said': 'Press the background of a palace, or its name, to read everything it holds.',
  // What is said in the column of the palace being read. An underlined name
  // is one with a phase, which the lens can be laid from.
  'lens.seat.pick': 'Press an underlined name to relate it to the rest of the board.',
  'lens.seat.empty': 'No star stands in this palace.',
  'lens.seat.empty.qizheng': 'No celestial body stands in this palace.',
  'lens.seat.inPalace': '{degrees} from the start of the palace',
  'lens.seat.compare': 'Compare with another palace',
  'lens.way.pair.said': 'Press two palaces on the board, then press in each of them the names to compare.',
  'lens.way.focus.said': 'Press a name on the board, then choose which names to relate it to.',
  'lens.way.phase.said': 'Choose a phase: what belongs to it stays as drawn, and the rest of the board fades.',
  'lens.wheel': 'In the circle of the five phases, each phase generates the next phase round the circle and controls the phase two places further on.',
  'lens.key': 'How the relations are drawn',
  'lens.heading': 'How the rest of the board relates to {thing}',
  'lens.empty': 'Choose which names to relate it to.',
  // Where a name stands, after its layer: a palace on most boards, on 六壬 a
  // lesson or a transmission as well, which are rows and not palaces, and on
  // 太乙 a seat of the rim.
  'lens.at': '{layer}, {where}',
  'lens.where.palace': 'palace {palace}',
  'lens.where.seat': 'seat {seat}',
  'lens.where.transmission.chu': 'first transmission',
  'lens.where.transmission.zhong': 'middle transmission',
  'lens.where.transmission.mo': 'last transmission',
  'lens.where.pillar.year': 'year pillar',
  'lens.where.pillar.month': 'month pillar',
  'lens.where.pillar.day': 'day pillar',
  'lens.where.pillar.hour': 'hour pillar',
  // Said over a name the lens has drawn a relation to, and in the list under
  // the board: which way the relation runs, between the name the reader
  // started from and this one.
  'lens.relation.wosheng': 'generation, from {thing} to this',
  'lens.relation.shengwo': 'generation, from this to {thing}',
  'lens.relation.woke': 'control, from {thing} to this',
  'lens.relation.kewo': 'control, from this to {thing}',
  'lens.relation.bihe': 'same phase as {thing}',
  'lens.relation.duigong': 'the palace facing {thing}',
  'lens.relation.wuhe': 'the stem {thing} combines with',
  // Said over the name, from a palace being read: its other end.
  'lens.joined.guiyuan': 'at home in this palace: {palace}',
  'lens.relation.guiyuan': 'the palace {thing} is at home in',
  'lens.relation.sanfang': 'a palace of the triad {thing} stands in',
  'lens.relation.zhihe': 'the branch {thing} combines with',
  'lens.relation.zhichong': 'the branch opposite {thing}',
  'lens.relation.zhixing.out': 'punishment, from {thing} to this',
  'lens.relation.zhixing.in': 'punishment, from this to {thing}',
  'lens.relation.zhihai': 'mutual harm with {thing}',
  'lens.relation.zhipo': 'mutual break with {thing}',
  // A general of 六壬 and the branch it rides, whichever was pressed.
  'lens.relation.neizhan.out': 'inner battle: {thing} controls the general riding it',
  'lens.relation.neizhan.in': 'inner battle: the branch under {thing} controls it',
  'lens.relation.waizhan.out': 'outer battle: {thing} controls the branch it rides',
  'lens.relation.waizhan.in': 'outer battle: the general riding {thing} controls it',
  'lens.relation.liuhe': 'the branch {thing} combines with',
  'lens.relation.sanhe': 'a branch of the triad {thing} belongs to, which is whole in these pillars',
  'lens.relation.liuchong': 'the branch opposite {thing}',
  'lens.relation.sanxing.out': 'punishment, from {thing} to this',
  'lens.relation.sanxing.in': 'punishment, from this to {thing}',
  'lens.relation.zixing': 'self-punishment: the same branch as {thing}',
  'lens.relation.liuhai': 'mutual harm with {thing}',
  // The day stem of a 六壬 board stands in these by the branch it lodges in,
  // which is not where the line starts, so the sentence says it.
  'lens.flown.hualu': '{stem}, the stem of {palace}, turns {star} to emolument',
  'lens.flown.huaquan': '{stem}, the stem of {palace}, turns {star} to authority',
  'lens.flown.huake': '{stem}, the stem of {palace}, turns {star} to examination',
  'lens.flown.huaji': '{stem}, the stem of {palace}, turns {star} to obstruction',
  'lens.flown.self': '{flown}. The star stands in that same palace, and this is called 自化 zìhuà, self-transformation',
  'lens.school.ziwei':
    'The four transformations sent out by the stem of a palace are the method of one school, the 四化飛星 sìhuà fēixīng of modern Taiwan. Press the lower left corner of a palace, where its stem is written, to see where its four go. Press a star with a single phase to see which palaces reach it.',
  // The pillars' own pairs are listed and never weighed, and the reader is told.
  'lens.weighed.bazi':
    'The lens shows every pair the four pillars contain. The schools also ask whether a pair takes effect: they look at how far apart the two pillars are, at what stands between them, and at the other pairs. That judgement belongs to the reader.',
  'lens.lodged.zhihe': '{stem} lodges in {lodging}, which combines with {branch}',
  'lens.lodged.zhichong': '{stem} lodges in {lodging}, which is opposite {branch}',
  'lens.lodged.zhihai': '{stem} lodges in {lodging}, which is in mutual harm with {branch}',
  'lens.covered.wuhe': '{branch} is covered by {covering}, which combines with {stem}',

  // The post horse, and which pillar's branch it was reckoned from. Both are
  // named in the tradition and neither stands for the other.
  'label.horse.day': 'horse of the day',
  'label.horse.hour': 'horse of the hour',

  // The two pairs a person is placed by. 本命 is the year they were born in
  // and never moves; 行年 is the year they are living and moves by one pair a
  // year. Both are looked up in a chart cast for a moment.
  'label.nianming.benming': 'year of the birth',
  'label.nianming.xingnian': 'year being lived',

  // 六壬 — the second board. The names below are glosses beside the hanzi and
  // never in place of them: 登明 is dēngmíng to every reader, and what changes
  // per locale is only the phrase that tells an English reader what the name
  // says.

  // 月將 — the twelve seats of the Sun, which the board is turned by. They step
  // back one branch at each 中氣.
  'label.yuejiang.dengming': 'rising brightness',
  'label.yuejiang.hekui': 'chief of the river',
  'label.yuejiang.congkui': 'attendant chief',
  'label.yuejiang.chuansong': 'the courier',
  'label.yuejiang.xiaoji': 'lesser blessing',
  'label.yuejiang.shengguang': 'victorious light',
  'label.yuejiang.taiyi': 'the great one',
  'label.yuejiang.tiangang': 'pole of the sky',
  'label.yuejiang.taichong': 'great surge',
  'label.yuejiang.gongcao': 'clerk of merits',
  'label.yuejiang.daji': 'greater blessing',
  'label.yuejiang.shenhou': 'divine consort',

  // 十二天將 — laid around the noble, forwards or backwards according to the
  // palace the noble came to stand over.
  'label.general.guiren': 'the noble',
  'label.general.tengshe': 'the flying serpent',
  'label.general.zhuque': 'the vermilion bird',
  'label.general.liuhe': 'the six harmonies',
  'label.general.gouchen': 'the hooked array',
  'label.general.qinglong': 'the azure dragon',
  'label.general.tiankong': 'the void',
  'label.general.baihu': 'the white tiger',
  'label.general.taichang': 'the constant',
  'label.general.xuanwu': 'the dark warrior',
  'label.general.taiyin': 'the great yin',
  'label.general.tianhou': 'the celestial queen',

  // The four lessons and the three transmissions, by position.
  'label.course.1': 'first lesson',
  'label.course.2': 'second lesson',
  'label.course.3': 'third lesson',
  'label.course.4': 'fourth lesson',
  'label.transmission.chu': 'first',
  'label.transmission.zhong': 'middle',
  'label.transmission.mo': 'last',

  // 九宗門 — which of the nine rules drew the transmissions. A rule and not a
  // verdict: it says how the board was read, never how it turned out.
  'label.liurenRule.zeike': 'robbery and control',
  'label.liurenRule.biyong': 'the like one',
  'label.liurenRule.shehai': 'wading the harm',
  'label.liurenRule.yaoke': 'control from afar',
  'label.liurenRule.maoxing': 'at the fixed place',
  'label.liurenRule.bieze': 'the separate charge',
  'label.liurenRule.bazhuan': 'the eight concentrated',
  'label.liurenRule.fuyin': 'the still plate',
  'label.liurenRule.fanyin': 'the turned plate',

  // 課體 — the named shape the board turned out to be. Carried the way a
  // configuration of the nine palaces is: a name for an arrangement.
  // 建除十二神 — the twelve officers of the almanac's day. Names, not
  // verdicts: 危 is the officer called danger exactly as 死門 is the gate
  // called death, and what the 協紀 says each one suits stays in the 協紀.
  'label.officer.jian': 'establish',
  'label.officer.chu': 'remove',
  'label.officer.man': 'full',
  'label.officer.ping': 'level',
  'label.officer.ding': 'settle',
  'label.officer.zhi': 'hold',
  'label.officer.po': 'break',
  'label.officer.wei': 'danger',
  'label.officer.cheng': 'complete',
  'label.officer.shou': 'gather',
  'label.officer.kai': 'open',
  'label.officer.bi': 'shut',

  // 二十八宿 — the lodges, as a count of days. Names only: what the almanacs
  // hang on each one is 宜忌, and 《協紀辨方書》卷三十六 rejects the whole
  // doctrine as an import. The 禽象 — the animal in 鬼金羊 — is not here
  // either; the same source dates it late. See docs/sources.md.
  'label.lodge.jiao': 'the horn',
  'label.lodge.kang': 'the neck',
  'label.lodge.di': 'the root',
  'label.lodge.fang': 'the chamber',
  'label.lodge.xin': 'the heart',
  'label.lodge.wei3': 'the tail',
  'label.lodge.ji': 'the winnowing basket',
  'label.lodge.dou': 'the dipper',
  'label.lodge.niu': 'the ox',
  'label.lodge.nv': 'the maiden',
  'label.lodge.xu': 'the void',
  'label.lodge.wei1': 'the rooftop',
  'label.lodge.shi': 'the encampment',
  'label.lodge.bi13': 'the wall',
  'label.lodge.kui': 'the stride',
  'label.lodge.lou': 'the bond',
  'label.lodge.wei4': 'the stomach',
  'label.lodge.mao': 'the hairy head',
  'label.lodge.bi18': 'the net',
  'label.lodge.zi': 'the beak',
  'label.lodge.shen': 'the three stars',
  'label.lodge.jing': 'the well',
  'label.lodge.gui': 'the ghost',
  'label.lodge.liu': 'the willow',
  'label.lodge.xing': 'the star',
  'label.lodge.zhang': 'the extended net',
  'label.lodge.yi': 'the wings',
  'label.lodge.zhen': 'the chariot crossbar',

  // 七政四餘 — the seven governors and the four remainders. The five planets
  // are the five phases and are named for them; the Sun and the Moon stand
  // outside that count. The four are 隱曜, computed positions rather than
  // bodies: three are read off the sky and 紫氣 is carried by the rule
  // of a calendar. See docs/sources.md § "紫氣 as two calendars counted it".
  'label.qizheng.taiyang': 'the sun',
  'label.qizheng.taiyin': 'the moon',
  'label.qizheng.shuixing': 'Mercury',
  'label.qizheng.jinxing': 'Venus',
  'label.qizheng.huoxing': 'Mars',
  'label.qizheng.muxing': 'Jupiter',
  'label.qizheng.tuxing': 'Saturn',
  'label.qizheng.luohou': 'the eclipse head',
  'label.qizheng.jidu': 'the eclipse tail',
  'label.qizheng.yuebei': 'the lunar apogee',
  'label.qizheng.ziqi': 'the purple vapour',

  // 十二次 — the twelve stretches of sky, which is what a palace of this
  // board is called. They run backwards against the branches because they
  // are named for where the Sun is, and the Sun crosses them as the seasons
  // do: 春分 opens 降婁 at 戌.
  'label.ci.xuanxiao': 'the dark emptiness',
  'label.ci.xingji': 'the star record',
  'label.ci.ximu': 'the split wood',
  'label.ci.dahuo': 'the great fire',
  'label.ci.shouxing': 'the star of long life',
  'label.ci.chunwei': 'the quail tail',
  'label.ci.chunhuo': 'the quail fire',
  'label.ci.chunshou': 'the quail head',
  'label.ci.shichen': 'the deep truth',
  'label.ci.daliang': 'the great beam',
  'label.ci.jianglou': 'the descending bond',
  'label.ci.juzi': 'the gathering',

  // 順 and 逆 — which way a body runs, read off the sign of its daily motion
  // and nothing else. 留, a station, would need a threshold on that number
  // and no source consulted states one.
  'label.motion.shun': 'direct',
  'label.motion.ni': 'retrograde',

  // 人事十二宮 — the twelve palaces under what each is asked about. They are
  // numbered from the 命宮 and climb against the branches, which is forwards
  // through the sky; the direction rests on the names themselves and the
  // check is in docs/sources.md. Glosses translate the *name* and nothing
  // else: what a palace is asked is the reader's, as everywhere here.
  'label.house.ming': 'the life',
  'label.house.caibo': 'wealth',
  'label.house.xiongdi': 'siblings',
  'label.house.tianzhai': 'land and house',
  'label.house.nannv': 'children',
  'label.house.nupu': 'servants',
  'label.house.fuqi': 'husband and wife',
  'label.house.jie': 'illness and hardship',
  'label.house.qianyi': 'removal',
  'label.house.guanlu': 'office and salary',
  'label.house.fude': 'fortune and virtue',
  'label.house.xiangmao': 'countenance',

  // 紫微斗數 — the stars of a board that is not a sky. None of these is a
  // body: 紫微 is not a star a telescope finds, and 天府 is not the 天輔 of a
  // dunjia chart even though the two are tiānfǔ alike. Each is a seat in a
  // count, and the gloss translates the name and nothing more — what a seat
  // says about a life is the reader's, as everywhere here. Only the stars
  // 卷二 states a rule for are named, which is why the modern furniture —
  // 恩光, 天貴, 咸池, 孤辰, 寡宿, 華蓋 — is missing rather than blank.
  'label.ziwei.ziwei': 'the purple tenuity',
  'label.ziwei.tianji': 'the celestial pivot',
  'label.ziwei.taiyang': 'the great yang',
  'label.ziwei.wuqu': 'the martial bend',
  'label.ziwei.tiantong': 'the celestial concord',
  'label.ziwei.lianzhen': 'the upright and chaste',
  'label.ziwei.tianfu': 'the celestial treasury',
  'label.ziwei.taiyin': 'the great yin',
  'label.ziwei.tanlang': 'the greedy wolf',
  'label.ziwei.jumen': 'the great gate',
  'label.ziwei.tianxiang': 'the celestial minister',
  'label.ziwei.tianliang': 'the celestial beam',
  'label.ziwei.qisha': 'the seven killings',
  'label.ziwei.pojun': 'the breaker of armies',
  'label.ziwei.wenchang': 'the flourishing of letters',
  'label.ziwei.wenqu': 'the bend of letters',
  'label.ziwei.zuofu': 'the left support',
  'label.ziwei.youbi': 'the right support',
  'label.ziwei.tiankui': 'the celestial chief',
  'label.ziwei.tianyue': 'the celestial axe',
  'label.ziwei.lucun': 'the emolument in store',
  'label.ziwei.tianma': 'the celestial horse',
  'label.ziwei.qingyang': 'the raised blade',
  'label.ziwei.tuoluo': 'the spinning top',
  'label.ziwei.huoxing': 'the star of fire',
  'label.ziwei.lingxing': 'the star of the bell',
  'label.ziwei.dijie': 'the earthly ruin',
  'label.ziwei.tiankong': 'the celestial void',
  'label.ziwei.tianshang': 'the celestial wound',
  'label.ziwei.tianshi': 'the celestial envoy',
  'label.ziwei.tianxing': 'the celestial punishment',
  'label.ziwei.tianyao': 'the celestial allure',
  'label.ziwei.santai': 'the three terraces',
  'label.ziwei.bazuo': 'the eight seats',
  'label.ziwei.tianku': 'the celestial weeping',
  'label.ziwei.tianxu': 'the celestial emptiness',
  'label.ziwei.longchi': 'the dragon pool',
  'label.ziwei.fengge': 'the phoenix tower',
  'label.ziwei.hongluan': 'the crimson bird',
  'label.ziwei.tianxi': 'the celestial joy',
  'label.ziwei.taifu': 'the support of the terrace',
  'label.ziwei.fenggao': 'the patent of investiture',
  'label.ziwei.jieshen': 'the spirit that loosens',
  'label.ziwei.jielukongwang': 'the void of the severed road',
  'label.ziwei.xunzhongkongwang': 'the void within the decade',

  // The twelve seats, under the names 卷二 gives them — 妻妾 and not
  // 夫妻, 奴僕 and not 交友, 官祿 and not 事業. They are not the twelve
  // 人事宮 of 七政四餘 above: a different list, in a different order, laid
  // the other way round.
  'label.ziweihouse.ming': 'the life',
  'label.ziweihouse.xiongdi': 'siblings',
  'label.ziweihouse.qiqie': 'wife and concubine',
  'label.ziweihouse.zinu': 'children',
  'label.ziweihouse.caibo': 'wealth',
  'label.ziweihouse.jie': 'illness and hardship',
  'label.ziweihouse.qianyi': 'removal',
  'label.ziweihouse.nupu': 'servants',
  'label.ziweihouse.guanlu': 'office and salary',
  'label.ziweihouse.tianzhai': 'land and house',
  'label.ziweihouse.fude': 'fortune and virtue',
  'label.ziweihouse.fumu': 'parents',

  // 五行局 — cut from the 納音 of the 命宮, and the number in the name is
  // the step the table of 紫微 counts by.
  'label.bureau.shuierju': 'the water bureau, which counts by two',
  'label.bureau.musanju': 'the wood bureau, which counts by three',
  'label.bureau.jinsiju': 'the metal bureau, which counts by four',
  'label.bureau.tuwuju': 'the earth bureau, which counts by five',
  'label.bureau.huoliuju': 'the fire bureau, which counts by six',

  // The seven grades of the table that closes 卷二. A grade says where a
  // star stands in a branch, not how a life goes, and nothing adds them up.
  'label.brightness.miao': 'in its temple',
  'label.brightness.wang': 'flourishing',
  'label.brightness.dedi': 'holding ground',
  'label.brightness.liyi': 'advantaged',
  'label.brightness.pinghe': 'level',
  'label.brightness.budedi': 'without ground',
  'label.brightness.luoxian': 'fallen',

  // 四化 — what the stem of the birth year works on four of the stars.
  'label.transform.hualu': 'turned to emolument',
  'label.transform.huaquan': 'turned to authority',
  'label.transform.huake': 'turned to examination',
  'label.transform.huaji': 'turned to obstruction',

  // 博士十二神, the ring that walks from 祿存.
  'label.boshi.boshi': 'the erudite',
  'label.boshi.lishi': 'the strongman',
  'label.boshi.qinglong': 'the azure dragon',
  'label.boshi.xiaohao': 'the small waste',
  'label.boshi.jiangjun': 'the general',
  'label.boshi.zoushu': 'the memorial',
  'label.boshi.feilian': 'the runner of the wind',
  'label.boshi.xishen': 'the spirit of joy',
  'label.boshi.bingfu': 'the tally of illness',
  'label.boshi.dahao': 'the great waste',
  'label.boshi.fubing': 'the ambush',
  'label.boshi.guanfu': 'the magistrate',

  // 十六神 — the ring a 太乙 board is read on: twelve branches and the four
  // corner trigrams, each under a name of its own. 卷二 of 《太乙金鏡式經》
  // gives the reason for every one of them, and the glosses follow those
  // reasons rather than the characters alone — 呂申 is 陽氣大申, the breath
  // stretching out, and not a surname.
  //
  // 太乙, the god this board is named for, is not one of the sixteen and is
  // not the 太乙 that names the 月將 巳 of a 六壬 board either. The three are
  // unrelated; see docs/sources.md, which owes the reader the sentence.
  'label.taiyishen.dizhu': 'the lord of earth',
  'label.taiyishen.yangde': 'the yang virtue',
  'label.taiyishen.hede': 'the virtue of concord',
  'label.taiyishen.lushen': 'the stretching breath',
  'label.taiyishen.gaocong': 'the high thicket',
  'label.taiyishen.taiyang': 'the great yang',
  'label.taiyishen.taijiong': 'the great blaze',
  'label.taiyishen.taishen': 'the great spirit',
  'label.taiyishen.dawei': 'the great awe',
  'label.taiyishen.tiandao': 'the way of heaven',
  'label.taiyishen.dawu': 'the great arms',
  'label.taiyishen.wude': 'the martial virtue',
  'label.taiyishen.taicu': 'the great gathering',
  'label.taiyishen.yinzhu': 'the lord of yin',
  'label.taiyishen.yinde': 'the yin virtue',
  'label.taiyishen.dayi': 'the great right',

  // What a 太乙 board places. The two eyes are the whole of it: 文昌, the
  // lower, belongs to the host and 始擊, the upper, to the guest, and the two
  // counts taken from them are what the board exists to produce. **Which
  // party is which is never said here** — that is the reader's first act, for
  // the reason the 用神 is.
  'label.taiyi.taiyi': 'Tai Yi',
  // The word for the name, where the name itself will not serve. The line
  // above is what a caption calls this board — `Tai Yi 乾1宮` — and a palace
  // on the drawing holding the glyph 太乙 over the words `Tai Yi` would be
  // the picture spelling a shape it has not translated. 乙 reads as 一 in this
  // name — the early texts write 太一 — so the word is `the great one`, and it
  // is not the second stem.
  'label.taiyi.taiyiWord': 'the great one',
  'label.taiyi.wenchang': 'the lower eye, the host',
  'label.taiyi.shiji': 'the upper eye, the guest',
  'label.taiyi.jishen': 'the reckoner',
  'label.taiyi.heshen': 'the year’s companion',
  'label.taiyi.heshenDay': 'the day’s companion',
  'label.taiyi.heshenHour': 'the hour’s companion',
  'label.taiyi.hostCount': 'the host’s count',
  'label.taiyi.guestCount': 'the guest’s count',
  // 定計目 and 定算: the third eye and the third count, the 太乙數統宗大全's
  // and not the 金鏡's. «Fixed» is 定 as a reckoning settles a figure.
  'label.taiyi.dingEye': 'the fixed eye',
  'label.taiyi.dingCount': 'the fixed count',
  'label.taiyi.accord': 'the count and its eye',
  // 陰陽和不和, the eye's test alone: the count against the seat its eye stands on.
  'label.taiyiaccord.he': 'in accord',
  'label.taiyiaccord.chongyang': 'yang doubled',
  'label.taiyiaccord.chongyin': 'yin doubled',
  'label.taiyi.general': 'great general',
  'label.taiyi.assistant': 'adjutant',
  'label.taiyi.hostGeneral': 'the host’s great general',
  'label.taiyi.hostAssistant': 'the host’s adjutant',
  'label.taiyi.guestGeneral': 'the guest’s great general',
  'label.taiyi.guestAssistant': 'the guest’s adjutant',
  'label.taiyi.zhishi': 'the gate on duty',
  'label.taiyi.junji': 'the sovereign’s base',
  'label.taiyi.chenji': 'the minister’s base',
  'label.taiyi.minji': 'the people’s base',
  'label.taiyi.wufu': 'the five blessings',
  'label.taiyi.dayou': 'the great circuit',
  'label.taiyi.yuan': 'the five periods',
  'label.taiyi.liuji': 'the six eras',
  'label.taiyi.ju': 'arrangement',
  'label.taiyi.accumulated': 'years accumulated',

  // 五福太乙's five stations, which are named palaces and not numbers: four
  // corners and the centre, forty-five years each. The text places each in a
  // region of the empire; the gloss keeps the name.
  'label.taiyiwufu.huangmi': 'the yellow secret',
  'label.taiyiwufu.huangshi3': 'the yellow beginning',
  'label.taiyiwufu.huangshi4': 'the yellow chamber',
  'label.taiyiwufu.huangting': 'the yellow court',
  'label.taiyiwufu.xuanshi': 'the dark master',

  // The conditions 卷三 names and weighs in one line each. They are checkable
  // off the placements — that the upper eye stands where 太乙 stands is
  // something anyone can verify — and every one of them is 凶 in the text's
  // own words, which is why the fortune travels beside the name.
  'label.taiyipattern.yan': 'covering',
  'label.taiyipattern.ji': 'striking',
  'label.taiyipattern.po': 'pressing',
  'label.taiyipattern.qiu': 'imprisonment',
  'label.taiyipattern.guan': 'locking',
  'label.taiyipattern.ge': 'blocking',
  'label.taiyipattern.dui': 'facing',
  'label.taiyipattern.du': 'shutting in',
  // What 卷三 says each condition **is**, glossing the clause the engine quotes
  // beside it. The chapter's omens — what will befall the realm — are not here
  // and are not glossed; see `PATTERNS` in `taiyi.ts` for the line between the
  // two kinds of sentence. 對 has no such clause and so has no gloss: the
  // chapter gives it a trigger and a list of events, and nothing that says what
  // it is.
  'label.taiyimeaning.yan': 'the sense of ambush and violent seizure',
  'label.taiyimeaning.ji':
    'what striking is: the inferior overstepping the superior — a minister over his ruler, the low over the honoured — and this is usurpation',
  'label.taiyimeaning.po':
    'pressing by palace, the harm slight and slow; pressing by branch, the harm urgent and swift',
  'label.taiyimeaning.qiu': 'imprisonment: the sense of usurpation and slaughter',
  'label.taiyimeaning.guan':
    'what the bar means: a matter of dread for the generals and the ministers, and it does not reach the ruler',
  'label.taiyimeaning.ge': 'it speaks of governance blocked between above and below',

  // 前 and 後 are ahead of and behind 太乙 on the ring; 辰 and 宮 are the two
  // distances 卷三 separates — 「宫迫災㣲緩，辰迫災急疾」.
  'label.taiyikind.qianchen': 'one seat ahead',
  'label.taiyikind.houchen': 'one seat behind',
  'label.taiyikind.qiangong': 'one palace ahead',
  'label.taiyikind.hougong': 'one palace behind',

  // 十二神 — the god a day stands under. 《協紀辨方書》卷七 derives them by
  // 天罡加建 after rejecting the two accounts it inherited. Six carry 吉 and
  // six 凶, which the same passage says is all 黃道/黑道 ever meant; what the
  // 神樞經 hangs on that is 宜忌 and is not here.
  'label.daygod.siming': 'the arbiter of fate',
  'label.daygod.gouchen': 'the hook array',
  'label.daygod.qinglong': 'the azure dragon',
  'label.daygod.mingtang': 'the hall of light',
  'label.daygod.tianxing': 'the celestial punishment',
  'label.daygod.zhuque': 'the vermilion bird',
  'label.daygod.jingui': 'the golden coffer',
  'label.daygod.baoguang': 'the precious light',
  'label.daygod.baihu': 'the white tiger',
  'label.daygod.yutang': 'the jade hall',
  'label.daygod.tianlao': 'the celestial prison',
  'label.daygod.xuanwu': 'the dark warrior',

  // The 紫白, a number and a colour each: names, and the colour foretells nothing here.
  'label.ninestar.yibai': 'one white',
  'label.ninestar.erhei': 'two black',
  'label.ninestar.sanbi': 'three jade',
  'label.ninestar.silv': 'four green',
  'label.ninestar.wuhuang': 'five yellow',
  'label.ninestar.liubai': 'six white',
  'label.ninestar.qichi': 'seven red',
  'label.ninestar.babai': 'eight white',
  'label.ninestar.jiuzi': 'nine purple',

  // What an hour is flagged with off the day's pillar, 《協紀辨方書》卷七. Names,
  // each beside its glyphs; what an almanac advises under one is not here.
  'label.hourmark.guiren': 'the Heavenly Noble',
  'label.hourmark.jielu': 'the road cut off',
  'label.hourmark.wubuyu': 'the hour that does not meet',
  'label.hourmark.xishen': 'the spirit of joy',
  'label.hourmark.tianguan': 'the Noble of Office',
  'label.hourmark.fuxing': 'the Noble of the Star of Blessing',
  'label.hourmark.rilu': 'the day’s emolument',
  // The five relations are said of the hour, because it is an hour's row they
  // stand in, and the day is what each of them is to.
  'label.hourmark.rijian': 'the hour that repeats the day',
  'label.hourmark.ripo': 'the hour facing the day',
  'label.hourmark.rihe': 'the hour joined to the day',
  'label.hourmark.rihai': 'the hour that harms the day',
  'label.hourmark.rixing': 'the hour the day punishes',
  'label.hourmark.xunkong': 'the void of the day’s decade',

  'label.yeargod.taisui': 'the year star',
  'label.yeargod.suipo': 'the year breaker',
  'label.yeargod.dajiangjun': 'the great general',
  'label.yeargod.taiyin': 'the great yin',
  'label.yeargod.huangfan': 'the yellow banner',
  'label.yeargod.baowei': 'the leopard tail',
  'label.yeargod.sangmen': 'the mourning gate',
  'label.yeargod.diaoke': 'the condoling guest',
  'label.yeargod.baihu': 'the white tiger',
  'label.yeargod.bingfu': 'the tally of sickness',
  'label.yeargod.sifu': 'the tally of death',
  'label.yeargod.dasha': 'the great killing',

  'label.yeargod.jiesha': 'the robbing killing',
  'label.yeargod.zaisha': 'the calamity killing',
  'label.yeargod.suisha': 'the year killing',

  'label.yeargod.dahao': 'the great wasting',
  'label.yeargod.xiaohao': 'the small wasting',
  'label.yeargod.suizhide': 'the branch virtue of the year',

  'label.yeargod.suide': 'the virtue of the year',
  'label.yeargod.suidehe': 'the virtue’s companion',
  'label.yeargod.suilu': 'the year’s emolument',

  'label.yeargod.zoushu': 'the memorialist',
  'label.yeargod.boshi': 'the erudite',
  'label.yeargod.lishi': 'the strong man',
  'label.yeargod.canshi': 'the silkworm chamber',
  'label.yeargod.pobaiwugui': 'the five ghosts of ruin',

  'label.yeargod.jinshen': 'the metal spirit',

  'label.yeargod.tianguanfu': 'the tally of the heavenly office',
  'label.yeargod.jiutui': 'the cautery’s retreat',
  'label.yeargod.xunshanluohou': 'Rahula patrolling the mountains',
  'label.yeargod.duhuo': 'the lone fire',
  'label.yeargod.futiankongwang': 'the void of the floating sky',
  'label.yeargod.yinfutaisui': 'the year star of the underworld',

  'label.monthbearing.xiaoyuejian': 'the small founder of the month',
  'label.monthbearing.dayuejian': 'the great founder of the month',
  'label.monthbearing.feitianlu': 'the flying emolument',
  'label.monthbearing.feitianma': 'the flying horse',
  'label.monthbearing.feitianguanfu': 'the flying tally of the heavenly office',
  'label.monthbearing.feidiguanfu': 'the flying tally of the earthly office',
  'label.monthbearing.feidasha': 'the flying great killing',

  'label.monthgod.tiande': 'the virtue of heaven',
  'label.monthgod.tiandehe': 'heaven’s virtue joined',
  'label.monthgod.yuede': 'the virtue of the month',
  'label.monthgod.yuedehe': 'the month’s virtue joined',


  'label.shensha.sanhe': 'the threefold union',
  'label.shensha.linri': 'the presiding day',
  'label.shensha.liuhe': 'the sixfold union',
  'label.shensha.dashi': 'the great hour',
  'label.shensha.youhuo': 'the roving misfortune',
  'label.shensha.tiancang': 'the granary of heaven',
  'label.shensha.guiji': 'the return forbidden',
  'label.shensha.yinde': 'the hidden virtue',
  'label.shensha.yaoan': 'the needful ease',
  'label.shensha.jintang': 'the golden hall',
  'label.shensha.puhu': 'the general shelter',
  'label.shensha.shengxin': 'the heart of the sage',
  'label.shensha.xushi': 'the line continued',
  'label.shensha.yangde': 'the yang virtue',
  'label.shensha.tianma': 'the horse of heaven',
  'label.shensha.bingjin': 'arms forbidden',
  'label.shensha.tufu': 'the tally of the soil',
  'label.shensha.yuesha': 'the killing of the month',
  'label.shensha.dinang': 'the earth sack',
  'label.shensha.yuehai': 'the harm of the month',
  'label.shensha.tianli': 'the clerk of heaven',
  'label.shensha.sili': 'the four partings',
  'label.shensha.sijue': 'the four severings',
  'label.shensha.tianshe': 'the pardon of heaven',
  'label.shensha.sixiang': 'the four ministers',
  'label.shensha.jieshen': 'the loosener',
  'label.shensha.jiukong': 'the nine voids',
  'label.shensha.wuxu': 'the five emptinesses',
  'label.shensha.wuhe': 'the five unions',
  'label.shensha.wuli': 'the five partings',

  'label.keti.yuanshou': 'the head',
  'label.keti.zhongshen': 'the second hearing',
  'label.keti.zhiyi': 'knowing the one',
  'label.keti.shehai': 'wading the harm',
  'label.keti.haoshi': 'the reed arrow',
  'label.keti.tanshe': 'the pellet shot',
  'label.keti.hushi': 'the tiger’s gaze',
  'label.keti.dongshe': 'the winter snake, eyes covered',
  'label.keti.bieze': 'the separate charge',
  'label.keti.bazhuan': 'the eight concentrated',
  'label.keti.ziren': 'taking its own',
  'label.keti.zixin': 'trusting its own',
  'label.keti.duchuan': 'the blocked transmission',
  'label.keti.wuyi': 'without support',
  'label.keti.jinglan': 'the well railing',

  // What somebody is choosing a time for. These are not names of gates: they
  // are the errands the transmitted lists put under each one, phrased as the
  // thing a reader recognises as their own. "Open" says a door is open and
  // tells nobody which line to pick; this says which. Each line says what the
  // sources in `docs/sources.md` say and stops there — the modern manuals put
  // more under several of these gates, and the surplus is not shipped.
  'label.purpose.opening': 'Opening, travelling, an office or an official, trade',
  'label.purpose.meeting': 'Meeting somebody, marriage, asking a favour, resting',
  'label.purpose.wealth': 'Money, profit, seeing a thing grow',
  'label.purpose.documents': 'Documents, a proposal, an appointment, a banquet',
  'label.purpose.concealment': 'Keeping out of sight, avoiding, blocking a thing off',
  'label.purpose.pursuit': 'Recovering a debt, competing, going after somebody',
  'label.purpose.ending': 'A funeral, a burial, closing a thing',
  'label.purpose.dispute': 'Catching a thief, recovering what was stolen, alarm',

  'label.strength.wang': 'prospering',
  'label.strength.xiang': 'supported',
  'label.strength.xiu': 'resting',
  'label.strength.qiu': 'imprisoned',
  'label.strength.si': 'dying',

  'label.layer.gate': 'gates',
  'label.layer.star': 'stars',
  'label.layer.both': 'gates and stars',

  'label.register.qimen.heaven': 'Heaven plate',
  'label.register.qimen.earth': 'Earth plate',
  'label.register.qimen.palace': 'Palace',
  'label.register.qimen.spirit': 'Spirit',
  'label.register.qimen.star': 'Star',
  'label.register.qimen.gate': 'Gate',

  'label.register.liuren.general': 'General',
  'label.register.liuren.heaven': 'Heaven plate',
  'label.register.liuren.earth': 'Earth plate',
  'label.register.liuren.upper': 'Lesson, the branch above',
  'label.register.liuren.lower': 'Lesson, what the branch stands on',
  'label.register.liuren.branch': 'Transmission, the branch',
  'label.register.liuren.stem': 'Transmission, the stem covering the branch',

  'label.register.qizheng.palace': 'Palace, its name and its branch',
  'label.register.qizheng.governor': 'Governor',
  'label.register.qizheng.remainder': 'Remainder',
  'label.register.qizheng.house': 'What the palace is asked about',
  'label.register.qizheng.lodge': 'Lodge, and degrees past its star',
  'label.register.qizheng.motion': 'Which way it runs',

  'label.register.taiyi.eye': 'Eye, where a count starts',
  'label.register.taiyi.number': 'Palace number, in this board’s own count',
  'label.register.taiyi.taiyi': 'Tai Yi, where it stands this year',
  'label.register.taiyi.general': 'One of the four generals',
  'label.register.taiyi.seat': 'Seat: a branch, or a corner trigram',
  'label.register.taiyi.god': 'One of the sixteen gods',

  'label.register.ziwei.rings': 'Rings, and the decade',
  'label.register.ziwei.star': 'One of the fourteen major stars',
  'label.register.ziwei.minor': 'One of the other stars',
  'label.register.ziwei.ground': 'Ground: the stem and the branch',
  'label.register.ziwei.house': 'Name of the seat',

  'label.register.bazi.stem': 'Stem',
  'label.register.bazi.branch': 'Branch',
  'label.register.bazi.hidden': 'Concealed stem',

  // The three methods carry their own names and the two errands do not, and
  // the line between them is what is being named rather than who is reading.
  //
  // Qi Men, Liu Ren and Ba Zi are methods, and a method is a Chinese thing:
  // its name is 奇門遁甲 and not a description of what it does, so it travels
  // romanised and untranslated the way a person's name does. «Four Pillars»
  // read as a translation of 八字 and was one — which left the section beside
  // two named neighbours as the only one wearing a gloss.
  //
  // The consultation and the choosing of a time are **acts**, not methods.
  // What is named there is something the reader does, and that is named in
  // the reader's own language, as everything they operate is.
  //
  // No tone marks here, unlike everywhere else a name is set: these are the
  // spaced, capitalised forms an English or Italian reader meets in print,
  // not the readings the engine carries beside its hanzi.
  'nav.qimen': 'Qi Men',
  'nav.bazi': 'Ba Zi',
  'nav.liuren': 'Liu Ren',
  'nav.qizheng': 'Qi Zheng',
  'nav.ziwei': 'Zi Wei',
  'nav.taiyi': 'Tai Yi',
  // Every one of these is cut in the bar and says so once: 奇門遁甲 stands as
  // `Qi Men`, 大六壬 as `Liu Ren`, 七政四餘 as `Qi Zheng`, 紫微斗數 as
  // `Zi Wei` and 太乙神數 as `Tai Yi`, the way they are cut in speech. A row
  // of six full names is six phrases where a reader is looking for one. 八字
  // is not cut, two characters leaving nothing to cut.
  //
  // Where the whole of a name is said is `h1.*`, at the top of the page it
  // belongs to.
  'nav.moments': 'Choosing a time',
  // Named by the act, which is the one this section is built around: a
  // question put at an instant, and the chart cast for that instant. It was
  // called "AI prompt" — named by the artefact — while it stood last in the
  // nav and had to say what it was for from four words. Leading the sections,
  // it is the classical use of the method and reads as one.
  //
  // Not "Reading" and not "Oracle": both would have this project claim the
  // one thing it declines to do, and the footer says on every page that it
  // does not. What comes out is a prompt, and `meta.intro.consult.b` — the
  // second of the two paragraphs the section opens with — says so before
  // anybody types into it. That paragraph carries the word this label gave
  // up; it used to be `consult.lead`, a single line standing where a heading
  // would, and it was absorbed when every section gained an introduction.
  'nav.consult': 'Consultation',
  'nav.sections': 'Sections',
  // Where it goes and not what it is: «Top» names a place, and the button is
  // a movement. The word beside the arrow is the whole of what makes the
  // arrow readable — see `Icon.svelte`.
  'nav.top': 'Back to top',

  // On the bar under the 太乙 board, which is the whole of the form: a 歲計
  // board is a function of the year and of nothing else.
  'form.year': 'Year',
  'form.copyTaiyi': 'Copy the board as text',

  // The heading a section is met by, at the top of its own page.
  //
  // **A section has one first-level heading, and on five of the eight it was
  // a heading written for the terminal.** `cli.heading.pillars` is «Four
  // Pillars», which is the right phrase over four columns of a CLI and the
  // wrong one as the whole of what the 八字 page calls itself: the art has a
  // name, the title beside this one says it, and the heading dropped it.
  // Those keys stay where they are and keep printing charts; what was wrong
  // was the borrowing, not the strings.
  //
  // **Read, and that is what it is now for.** These were `offscreen` — said
  // to a screen reader, a crawler and a model, and to nobody looking at the
  // page — on the argument that the nav already said which section this was.
  // The nav paid for that by growing the current item out to the full name,
  // which made the one row on this site that changes width as a reader moves
  // along it. Said once at the top of the page it serves all four readers and
  // costs the bar nothing. `SectionIntro` sets it at the size of the
  // paragraphs under it and marks it by weight, since what is loud on a
  // section page should be the board.
  //
  // The name arrives at full length and as the transcription rather than the
  // glyphs, which is the one place on this site the hanzi do not follow the
  // name — the paragraph immediately under this one opens on them, and a
  // heading that opened on them too would put the glyph before the gloss on a
  // page whose reader does not read Chinese. See `docs/i18n.md`.
  //
  // **太乙 is met as 太乙神數, and the heading is where that is settled.**
  // 神數 names the transmission this art is met under — `instruments.ts`
  // carries 太乙神數 Tài Yǐ Shén Shù, and the consultation already sets it at
  // the head of its card — so a surface stopping at `Tai Yi` calls the
  // section something no reader would have gone looking for it under. The bar
  // stops there because a bar cuts every name it carries; this does not.
  // That 神數 also names a later branch around 《太乙統宗寶鑑》, a book with a
  // different 上元積年 which `docs/sources.md` records as unread and which
  // `epoch` declines, is a fact about a 上元積年 and not about a name. It is
  // said where a reader can act on it — in the notes, and in what `epoch`
  // refuses — rather than by withholding the name from a heading.
  //
  // Distinct from the `title` in `meta.*`, and not by oversight. A title is
  // written to stand alone in a search result and says what the page is
  // *for*; a heading names what is laid out under it.
  //
  // The consultation is the one that names no art, having none of its own,
  // and so names what it lays instead: the boards, and the act of casting
  // one. Two errands that do not overlap are laid here — a question asked
  // now, and a birth read as a life — and neither is the other: a birth with
  // a question on it would be a third thing this project has already
  // declined, which is a natal chart held against the chart of a moment. See
  // `docs/refusals.md`.
  //
  // **«Chart», and never «reading».** A heading is the first line a reader is
  // handed as the subject of the page, and what this page generates is a
  // board. What is made of one afterwards is theirs — which is the same line
  // the footer holds on every page of this site.
  'h1.consult': 'Chinese Divination and Cosmological Chart Generator',
  // The section that walks Qi Men charts, named with the discipline it
  // performs and with the art it performs it by. The nav label cannot carry
  // either — a header says where things are, not what they are made of — and
  // this is where somebody reading results needs them.
  //
  // **The art stays in the line because this line is the one that prints.**
  // `SectionIntro` keeps the heading on paper and drops the paragraphs under
  // it, so a sheet headed by the discipline alone would reach the person
  // receiving it without saying which art laid the hours on it.
  //
  // 擇日 arrives as `Ze Ri` and not as its glyphs, by the rule stated over
  // `h1.consult`: the paragraphs under a heading are where a name is written
  // whole, and a heading that opened on glyphs would put them before the
  // gloss on a page whose reader does not read Chinese.
  'h1.moments': 'Ze Ri — choosing an auspicious moment by Qi Men Dun Jia',
  // «Chart» and not «board», which is the word the heading arrived with: a
  // 大六壬 board is what this site calls a 六壬 one, and the two sections
  // would name the same object with each other's word. What is tactical about
  // it is what the art was made for, and the paragraph under this says so.
  'h1.qimen': 'Qi Men Dun Jia — the spatio-temporal tactical chart',
  // **«Board», where the line arrived saying «oracle».** That word is refused
  // in the head of every page by `meta.test.ts`, on the argument in
  // `docs/refusals.md`: what is laid here is an arrangement, and what is made
  // of it is the reader's. A heading is not the `<title>` and the test does
  // not reach it, which is the reason to hold it to the same word rather than
  // the reason not to — this line is also the one that goes on paper.
  'h1.liuren': 'Da Liu Ren — the board of human affairs and events',
  // A year leaves this line and stays on the page: the description says the
  // board is of a year, the form under it opens on one field and that field is a
  // year, and the board prints the year it was laid for. What the
  // heading says instead is what a year of this board is *about* — which is
  // the one thing eight sections of nav and one word of label cannot carry.
  'h1.taiyi': 'Tai Yi Shen Shu — macrocosmic cycles and global trends',
  // The name glossed, and then what the gloss leaves out: the ring the eleven
  // are read against. «Lodges» and not «mansions», which is what this line
  // arrived saying — `label.lodge.*` names all twenty-eight, and a reader
  // given one word here and another under the board has to work out that they
  // are the same twenty-eight.
  'h1.qizheng': 'Qi Zheng Si Yu — planetary astrology and the twenty-eight lunar lodges',
  // **«Seats», and the twelve of them are not palaces here.** 十二宮 is
  // «palaces» in the popular English of this art, and this catalog has spent
  // that word twice already — the nine palaces of a Qi Men chart and the
  // twelve of a 七政四餘 board, which are a different ring counted a different
  // way. A reader carrying one word across three sections would be carrying
  // the wrong ring; the board under this heading prints seats.
  'h1.ziwei': 'Zi Wei Dou Shu — the twelve-seat chart of a life',
  // **«Of a life», where the line arrived saying «of destiny».** That is the
  // conventional English name of this art and it is also the one word the
  // head of every page is tested against, on the argument in
  // `docs/refusals.md`: four pillars are what a birth *is* here, and what
  // becomes of the life on them is not something this engine says. The rest
  // of the phrase is kept, since «the four pillars» is what everybody looking
  // for 八字 in English types. `meta.title.bazi` keeps «of a birth», which is
  // the other true half and the one a search result should carry.
  'h1.bazi': 'Ba Zi — the four pillars of a life',

  // What a page says it is, to a reader who has not arrived yet.
  //
  // Three kinds of string and one subject. A `title` is what a tab and a
  // search result show, cut short because both cut it anyway; a
  // `description` is the line under that result and the line a messaging
  // application shows when the address is pasted; the two `intro` paragraphs
  // are the only one of the three the reader actually reads on the page.
  //
  // **None of them may promise a reading.** They are the sentences most
  // likely to be met by somebody who never opens the site, which makes them
  // the worst place here to imply the one thing this project refuses — see
  // `docs/refusals.md`. What they say is what is computed and what is handed
  // over, in the same register the footer's disclaimer is set in.
  //
  // **The names carry their readings, and that is not decoration in this
  // block.** A reader looking for these arts is looking for 奇門遁甲, for
  // `qimen dunjia`, or for `Qi Men Dun Jia`, and which of the three they type
  // is not something this project gets to decide. The paragraphs say the name
  // whole, once, the way the interface says it everywhere else.
  //
  // The two paragraphs answer two questions and not one. The first: what this
  // art is, and what the board is made of. The second: what this page wants
  // from the reader, and what it will not do with it. `lib/meta.ts`.
  // The one description of the card in `static/og.png`, for a reader whose
  // preview does not draw images and for a screen reader reading a link
  // somebody pasted. It says what is on it — a seal, a name, six names — and
  // not what the site is: that is the description, which travels beside it.
  'meta.card.alt':
    'The shipan seal in cinnabar, the name 式盤 shìpán beside it, and the names of the six arts: Qi Men Dun Jia, Da Liu Ren, Tai Yi Shen Shu, Qi Zheng Si Yu, Zi Wei Dou Shu and Ba Zi.',

  'meta.title.consult': 'The Chinese divinatory boards, computed',
  'meta.description.consult':
    'Ask a question, give a birth or name a year. Six Chinese divinatory boards, cast from an ephemeris and handed to an AI as a prompt you can paste.',
  // The project is named and never an address: nothing in this repository
  // holds a domain, and a copy served elsewhere prints this line too.
  'meta.intro.consult.a':
    'The term 式盤 shìpán refers to the diviner’s board: a symbolic representation of the round Heaven rotating above the square Earth. shipan computes traditional structures of Chinese cosmology and divination with astronomical precision — from the Three Arts 三式 sānshì to stellar and pillar-based astrology systems.',
  // **The assistant is something the reader uses, never something this site
  // talks to.** This once said «the board travels to ChatGPT» and was wrong
  // in the one way this project cannot afford: it describes a site that sends
  // something to an AI, and the privacy note two pages away promises in both
  // languages that this one talks to none and sends nothing. What comes out
  // is text; whom it is shown to afterwards is between the reader and
  // whoever receives it, which is why the analysis is «using AI assistants»
  // and the naming of two of them is an example and not a destination.
  'meta.intro.consult.b':
    'Select a system below to instantly generate the complete cosmological chart for your specific date or the present moment. The resulting chart is generated in a structured, clean format ready for reading, archiving, or advanced interpretative analysis using AI assistants such as ChatGPT or Claude.',

  'meta.title.moments': 'Choosing a time — Qi Men Dun Jia',
  'meta.description.moments':
    'Every hour between two dates cast as a Qi Men Dun Jia chart, and the ones matching what you name listed with the direction each stands in.',
  // **The discipline is named, and what a discipline is for is said in the
  // discipline's own register.** 擇日 is the tradition's word for weighing a
  // day as the occasion of an undertaking, and choosing a time is where this
  // project settled that a purpose may expand into criteria that can be seen
  // — see `docs/history/15-almanac-layer.md`. A sentence saying what 擇日
  // promises describes 擇日. What *this section* does is the paragraph under
  // it, and that is the one that has to be exact.
  'meta.intro.moments.a':
    'In classical Eastern thought, time is not a uniform flow but a sequence of differing energetic qualities. 擇日 zérì is the discipline that reads those qualities before an undertaking. You name what an hour, or a whole day, has to hold — to begin an activity, to take a decision, to open a project — and the hours or the days that answer are the ones you are shown.',
  // It says what the section does, which is what every second paragraph is
  // for. The form under it has two legs — the interval and the place, and
  // what to look for — and the sentence keeps both implicit: the temporal
  // flow is the first and the criteria given are the second.
  //
  // **Criteria, and never a ranking of hours.** This arrived saying the
  // section finds the hours «offering maximum support and minimal
  // resistance», which is the ordering of hours `docs/refusals.md` declines.
  // What is left is «answer the criteria you gave»: the criteria are the
  // reader's, the listing is of what answers them, and which of them is worth
  // acting in is said by nobody here. The art is named in this sentence
  // rather than in the one above it, since this is the sentence about what
  // the section does — and it walks 奇門遁甲 charts and only those, which is
  // also why no plural of the 三式 belongs in either paragraph.
  'meta.intro.moments.b':
    'Use this section to analyse the temporal flow and pinpoint the hours and days when the configurations of 奇門遁甲 qímén dùnjiǎ answer the criteria you gave.',

  'meta.title.qimen': 'Qi Men Dun Jia — cast a chart',
  // **Nine stars, and eight of the other two.** Both of these lines said
  // «the eight stars, gates and spirits», which is one count borrowed by
  // three registries and wrong for the first: `STARS` holds nine, and a chart
  // seats every one of them, because 天禽 stands in the centre — where there
  // is no gate and no spirit to stand beside it, as `PalaceContents` says by
  // making those two optional and the star not. What the interface draws is
  // nine rows with `n/a` twice on the fifth, so the count a reader is given
  // before they arrive should be the count they meet.
  'meta.description.qimen':
    'Cast a Qi Men Dun Jia chart for any instant and place: nine palaces, earth and heaven plates, the nine stars, eight gates and spirits.',
  'meta.intro.qimen.a':
    'Considered among the most sophisticated systems of ancient Chinese imperial divination, 奇門遁甲 qímén dùnjiǎ maps the interaction between Space, Time and Action. Developed for military strategy, it integrates the influence of the nine stars, eight gates, eight spirits and the celestial stems of its two plates, earth and heaven, over geographic and temporal coordinates.',
  // The school is not named here, and is no more implicit for that: the
  // description carries «the ju by chaibu», the form under this carries the
  // method among its options, and the address of every chart carries all of
  // them. What this paragraph says is what the reader does with one.
  //
  // And it does not say which direction is the good one. It arrived offering
  // «the most favorable strategic direction», and the superlative is the
  // reading `docs/refusals.md` declines. Weighing one is something the reader
  // does with a chart, which is why the verb has them as its subject and the
  // chart as its instrument.
  'meta.intro.qimen.b':
    'Use this section to cast the chart of an upcoming decision, or to weigh the strategic direction of a given moment.',

  'meta.title.liuren': 'Da Liu Ren — cast a board',
  'meta.description.liuren':
    'Cast a Da Liu Ren board for any instant and place: the twelve branches turned by the general of the month, the four lessons, and the three transmissions.',
  // **Four lessons and three transmissions, which is what the board under
  // this calls them.** The paragraph arrived with «the Four Stems (Four
  // Columns)» and «the Three Passes»: 四課 are not columns — 四柱 are, and
  // those are the four pillars of a 八字 — so a reader given one word here
  // and another on the board has been handed two arts folded into one, which
  // is the error this project names in every other place it could occur.
  'meta.intro.liuren.a':
    'Belonging to the triad of the Three Arts 三式 sānshì, 大六壬 dà liùrén is the discipline for understanding human affairs and everyday matters in fine detail. Its board is made of the heaven plate turned over the earth, the four lessons and the three transmissions, and the tradition reads the three transmissions as the beginning, the middle and the end of a matter.',
  // What it no longer says is that no birth is asked for. The form does not
  // ask for one, so nothing on the page implies the graft the sentence was
  // declining — and `docs/refusals.md` and the notes are where the argument
  // lives. What is said here is what the reader does with a board.
  'meta.intro.liuren.b':
    'Generate a Liu Ren board here to examine the hidden dynamics of an event, a relationship or a practical question.',

  'meta.title.taiyi': 'Tai Yi Shen Shu — board of a year, day or hour',
  'meta.description.taiyi':
    'The Tai Yi Shen Shu board of a year, a day or an hour: sixteen gods in nine palaces, with the counts of host and guest. Nobody is on it.',
  // **The seat the palaces are off by leaves this paragraph and does not
  // leave the page.** `CLAUDE.md` has every surface printing this board say
  // that its nine palaces are numbered one seat off the 洛書 — and the
  // surface printing it is `TaiyiReading`, which carries
  // `cli.value.taiyiPalaces` under the table, said where a reader is counting
  // rather than in an introduction they read once. An intro that repeated it
  // was the second place the fact lived, and the further of the two from the
  // reader about to read a palace wrong.
  'meta.intro.taiyi.a':
    '太乙神數 tàiyǐ shénshù is the apex of imperial cosmological divination. Unlike systems focused on the individual, it is made to observe broad historical trends, environmental and societal shifts, and long-term collective dynamics.',
  // Nobody is on this board, and no sentence here says so. The form under
  // this paragraph opens on one field and that field is a year, in front of a
  // reader who can see it. Saying it in words
  // as well made a second clause out of a fact already on the screen. The
  // description keeps the plain statement, for whoever never arrives.
  'meta.intro.taiyi.b':
    'This section lays the board to examine the architecture of the great temporal cycles and the underlying forces at work in complex contexts.',

  'meta.title.qizheng': 'Qi Zheng Si Yu — a chart of a birth',
  'meta.description.qizheng':
    'Qi Zheng Si Yu for a birth: the seven governors and the remainders, placed against the twenty-eight lodges and the twelve palaces.',
  // **Four, and the paragraph names four.** It arrived offering «the 4 shadow
  // points (lunar and ecliptic nodes)», which is two errors in one
  // parenthesis: of the four only two are nodes, the third standing at the
  // lunar apogee and the fourth carried by rule rather than by an ephemeris.
  //
  // **紫氣 is named because the art is named for four.** A paragraph opening
  // on 七政四餘 and then listing three left the reader to reconcile the two,
  // and the one they would reconcile it with is a count in the name of the
  // art. What the fourth is worth is not said here: the form, the notes and
  // the line under every board carry that clause, where somebody is deciding
  // rather than arriving. What stood here — «with 紫氣 zǐqì where you ask for
  // it» — was written while the value shipped switched off, and said the
  // reverse of the default from the day it changed.
  //
  // «Governors» and not «planets», for the reason the tradition has the word
  // at all: two of the seven are the Sun and the Moon, which stand outside
  // the count of five that the planets are.
  'meta.intro.qizheng.a':
    '七政四餘 qīzhèng sìyú is the classical form of Chinese horoscopic astrology, founded on the actual movement of the celestial bodies. It carries the paths of the seven governors — the Sun, the Moon and the five planets — and of the four remainders (the two lunar nodes, the lunar apogee and 紫氣 zǐqì) through the twenty-eight lodges 宿 xiù.',
  // What it no longer says is that the latitude enters no calculation. That
  // is stated in the notes, under a refusal of its own, which is where
  // `CLAUDE.md` puts it: in the documentation and not in the form.
  'meta.intro.qizheng.b':
    'Cast the chart to map the physical sky and observe its correspondences with a birth or with the moment observed.',

  'meta.title.ziwei': 'Zi Wei Dou Shu — the twelve seats',
  'meta.description.ziwei':
    'A Zi Wei Dou Shu board for a birth: twelve seats counted from the lunar month and the hour, the stars the book places in them, and the grade of each.',
  // «Purple Star» names the art and «the purple tenuity» names the star: the
  // popular name of the one and `label.ziwei.ziwei`'s gloss of the other are
  // both right, and they are not the same object.
  //
  // «The course of a life» where the sentence arrived saying «personal
  // destiny». A word promising an outcome is refused in the head of every
  // page — `meta.test.ts` fails on it — and what the runs do is put a stretch
  // of a life on the board, which is not the same as saying what falls in it.
  'meta.intro.ziwei.a':
    '紫微斗數 zǐwēi dǒushù, or Purple Star astrology, is a method for reading a birth and the course of a life. Distributing the stars across the twelve seats, it maps an individual’s potential and the ten-year run each seat holds.',
  // What the form asks for is a birth, which is an instant *and a place* — the
  // paragraph arrived asking for a date. What it no longer says is that the
  // sex is read by the runs and by nothing else, and that the lunar calendar
  // under the board is reckoned on 120°E. The form carries the first as an
  // option that may be left unset, and the notes carry the second.
  'meta.intro.ziwei.b':
    'Enter the date, time and place of a birth to generate the complete board of seats and stars.',

  'meta.title.bazi': 'Ba Zi — the four pillars of a birth',
  'meta.description.bazi':
    'The four pillars of a birth read out: concealed stems, ten gods, twelve stages, nayin images, luck cycles and a count of the five elements.',
  'meta.intro.bazi.a':
    '八字 bāzì translates a moment of birth — year, month, day and hour — into the interactions of the five elements (wood, fire, earth, metal and water) and the combinations of the heavenly stems and the earthly branches.',
  // **The verb has the reader as its subject, and that is the whole of what
  // keeps this line inside what the engine does.** A balance is something a
  // reader explores; the counts are what arrives, zeroes included, and
  // declaring the day master strong or weak is a step of a method not taken
  // here. The sentence that said so in those words has gone, and the refusal
  // it stated is in the notes under a heading of its own — along with the
  // other thing this paragraph no longer says, which is that the luck cycles
  // run from a sex.
  'meta.intro.bazi.b':
    'Calculate the four pillars to explore the balance between the elements, the personal dynamics and the direction of the luck cycles.',

  // The line under the two paragraphs, and the only link a section page has.
  //
  // **It named the art and now does not, because the heading above it does.**
  // This was «How Qi Men Dun Jia is computed», written when the heading was
  // `offscreen` and the link was met with none of the prose around it — a
  // link that says «here» eight times over eight sections says it eight times
  // to nobody. What changed is that the name is now the first line of the
  // page, four lines above this one and inside the same block: a reader
  // running a screen reader down the links passes the heading on the way, and
  // a reader looking at the page sees the two together. Said twice in four
  // lines it stopped being anchor text and became a repetition.
  //
  // «this» and not «this board»: the scan lays no board, and the one word
  // that would cover all eight is the one the heading already supplied.
  'intro.computed': 'How this is computed',
  // The consultation is laid on whichever of the six the reader picks, so it
  // has no name to put in the sentence and no layer to land on — the register
  // whole is what it is a way into. See `layerOfSection`.
  'intro.computed.all': 'How each of these boards is computed',

  // The notes and the privacy note have no `intro`: both carry a visible
  // heading and their own opening line, and a page that is already prose does
  // not want a preface to its preface.
  'meta.title.notes': 'Notes — what this engine computes',
  'meta.description.notes':
    'This section describes what the engine computes and how strong the reference behind each number is. It is an account of the instrument, not a reading.',
  // Every title in this section opens on the name its page wears in its
  // heading and in the navigation, and spends the rest of the budget on what
  // a search needs: a reader arriving from a result and a reader arriving
  // from the menu have to recognise the same page. What the page holds — the
  // layers, the parameters, the sources — is still said, after the name.
  'meta.title.notes.instruments': 'Instruments: the layers, and their parameters',
  'meta.description.notes.instruments':
    'Every board this engine lays, what each is computed from, and every school divergence as a named parameter with its declared default.',
  'meta.title.notes.sources': 'Sources: where each number comes from',
  'meta.description.notes.sources':
    'Every quantity the engine computes, the text or the measurement it stands on, and the rung of evidence it was weighed on.',
  'meta.title.notes.refusals': 'Where the engine stops, and why',
  'meta.description.notes.refusals':
    'The declared limits of this engine: the yongshen, the ordering of hours, the dating of an outcome. Who asks for each, and why the line falls there.',
  'meta.title.notes.schools': 'Schools, and what it takes to name one',
  'meta.description.notes.schools':
    'Every board here is laid by a school, including the one nobody chose. What such a value claims, and what it takes before a new one may be declared.',
  'meta.title.notes.readings': 'Handing a board to a model',
  'meta.description.notes.readings':
    'What happens when a board reaches a model: one board and never two, computed and never a date, and what a prompt commissions and forbids.',
  'meta.title.privacy': 'Privacy — what you ask stays yours',
  'meta.description.privacy':
    'What you ask stays yours: no account, no cookies, no analytics, and no chart written to this browser. What the address holds, and why.',

  'scheme.label': 'Appearance',
  'scheme.auto': 'automatic',
  'scheme.light': 'light',
  'scheme.dark': 'dark',
  'scheme.switch': 'Appearance: {current}. Switch to {next}.',

  // The button beside the appearance one, whose face is 雨 and nothing else.
  // A glyph says nothing to a reader who does not read one, so the name here
  // carries the whole of what the control is: not the character, which needs
  // no gloss to work as a mark, but what pressing it does to the page.
  'rain.label': 'Glyph rain behind the page',
  'rain.off': 'off',
  'rain.ink': 'monochrome',
  'rain.phase': '{phase} colour',
  'rain.switch': 'Glyph rain: {current}. Switch to {next}.',

  // The flake to the left of it, there only around the new year.
  'snow.label': 'Snow behind the page',
  'snow.on': 'on',
  'snow.off': 'off',
  'snow.switch': 'Snow: {current}. Switch it {next}.',

  'lang.en': 'English',
  'lang.it': 'Italian',
  'lang.switch': 'Read this page in {language}',

  'form.open': 'Change the moment',
  'form.close': 'Close',
  // The × beside the chosen place. Its face is a glyph, so the name a screen
  // reader speaks has to say what pressing it takes away.
  'form.placeRemove': 'Remove {place}',
  'form.legend': 'The moment and the place',

  // The coordinates, offered under the place they refine or stand in for.
  //
  // Labels and nothing else. What these do to a board — and what the latitude
  // does not, since in this engine it enters no calculation — is in the README
  // and in `CLAUDE.md`: a fold opened on purpose to type a longitude into is
  // opened by somebody who knows what one is, and a paragraph of prose over
  // three fields is a lecture where a form was wanted.
  'form.coordinates': 'Coordinates',
  'form.coordinatesLatitude': 'Latitude — degrees, positive north',
  'form.coordinatesLongitude': 'Longitude — degrees, positive east',
  // Two ways back, because there are two resting states: the place's own
  // coordinates where one is chosen, and empty where none is. A link under
  // the fields rather than a × beside a value, so its face is this sentence
  // and nothing else has to speak for it.
  'form.coordinatesRemove': 'Remove the coordinates',
  'form.coordinatesReset': 'Back to the place’s own',
  'form.timezone': 'Time zone',

  // What a form offers has to be readable by whoever has to choose from it.
  // `zishi` and `midnight` are what the API takes and stay so; what the
  // reader sees says which hour that is, with the hanzi beside the words
  // because 子時 is a name and 23:00 is not a translation of it.
  'form.options': 'Options',
  // What is set behind a shut disclosure, said on the line that shuts it. A
  // count and not a list: the list is one press away, and what a reader needs
  // from the closed state is to know there is something in there.
  'form.optionsSet': 'Options changed: {count}',
  // The names of the groups the options are read in. A group of fields with
  // no name is a list, and a `legend` is what a screen reader says before
  // every field under it — which is how "Date" comes out as the date of a
  // birth rather than the date of the chart.
  'form.moment': 'The moment',
  'form.momentNote':
    'Leave them empty and the chart is cast for the instant you press, in the time of the place above — which is the classical use. Fill them in to put the question to another moment.',
  // The action, named by the state it restores and not by what it deletes:
  // empty means now, and this is the one press back to it.
  'form.momentNow': 'Back to now',
  // The two groups the options are read in, and the line between them is the
  // one the wire already draws: a board's divergences are that art's and are
  // asked in its section alone, the layers' say how an instant is read into
  // pillars and are asked under every board there is.
  'form.group.board': 'How this board is laid',
  'form.group.instant': 'How the instant is read',
  'form.trueSolarTime': 'Correct to true solar time',
  // The year the pillars are cut at, and the year *this* board is cut at, which
  // are two questions with one word. Both labels name whose year it is, since
  // on `/ziwei` the two controls stand one above the other.
  'form.pillars.trueSolarTime': 'The hour is read',
  'form.pillars.trueSolarTime.true': 'off the Sun: the clock is corrected to true solar time',
  'form.pillars.trueSolarTime.false': 'off the clock, uncorrected',
  'form.pillars.yearBoundary': 'The year of the pillars begins',
  'form.pillars.yearBoundary.lichun': 'at 立春 lìchūn, where the solar year turns',
  'form.pillars.yearBoundary.chunjie':
    'at 正月初一 zhēngyuèchūyī, the first day of the lunar year',
  'form.pillars.yearBoundary.dongzhi':
    'at 冬至 dōngzhì, the winter solstice, as 《命理新論》 mìnglǐxīnlùn works it; the month pillar stays',
  // The 四化 sìhuà, and the first parameter here to carry a second school.
  // The label names the table and the values name what parts them, because
  // what parts them is one cell: 壬's 科 on 天府 or on 左輔.
  // Where the declared tables part, marked on the seat it lands on. Both
  // sides of the cell carry it: the default is a school like the other.
  'label.contested': 'the schools part here',
  // 八字's one divergence of its own: how finely the distance to the term is
  // measured when the run of decades is placed. Both readings are computed and
  // they disagree by up to ten days on when the first cycle opens.
  'form.bazi.luckGranularity': 'The run of decades is placed by counting',
  'form.bazi.luckGranularity.shichen':
    'whole days and whole double hours 時辰 shíchén, dropping the remainder — the classical reading',
  'form.bazi.luckGranularity.minute': 'down to the minute',
  'form.bazi.luckGranularity.note':
    'Three days of the calendar answer to one year lived, a day to four months, a double hour to ten days. The two readings start from that rule and part on where to stop, so they disagree by up to ten days on when the first decade opens — and the classical one yields starting days in multiples of ten because it was read off a clock that had no minutes.',
  'form.bazi.yinStages': 'With a yin day master, the twelve stages are counted',
  'form.bazi.yinStages.yinni':
    'backward, from a starting branch of its own, 陽順陰逆 yángshùnyīnnì',
  'form.bazi.yinStages.tongsheng':
    'forward, like the yang stem of the same element, 陰陽同生同死 yīnyángtóngshēngtóngsǐ',
  'form.bazi.yinStages.note':
    'The twelve stages follow the day master from birth to decline and back to birth, one stage to each branch. A yang day master is always counted forward, so its chart is the same under both choices. The choices differ when the day master is yin: 乙 yǐ, yin wood, is at birth in 午 wǔ under the first choice and in 亥 hài under the second.',
  'form.bazi.siling': 'The days of a month are divided among the stems that govern it by',
  'form.bazi.siling.yuanhai': 'the song of 《淵海子平》 yuānhǎizǐpíng',
  'form.bazi.siling.sanming': 'the first table of 《三命通會》 sānmìngtōnghuì',
  'form.bazi.siling.note':
    'A month runs from one 節 jié to the next, and each of its days is governed by one stem, 人元司令 rényuán sīlìng. The two books give the stems different numbers of days, and in some months name different stems. The day of the 節 counts as the first, and the last stem holds every day that is left. The 《三命通會》 sānmìngtōnghuì gives the last stem a fixed number of days, and in a month longer than thirty days it keeps the days beyond them here as well.',
  'form.ziwei.sihua': 'The four transformations follow',
  'form.ziwei.sihua.quanshu': '《紫微斗數全書》 zǐwēidǒushùquánshū, which gives 壬 rén its 科 kē to 天府 tiānfǔ',
  'form.ziwei.sihua.zuofu': 'the reading of 《紫微斗數捷覽》 zǐwēidǒushùjiélǎn and of some modern schools, which moves that 科 kē to 左輔 zuǒfǔ',
  'form.ziwei.sihua.tianxiang':
    'the reading of the 占驗派 zhānyànpài, which moves the 忌 jì of 庚 gēng from 天同 tiāntóng to 天相 tiānxiàng',
  'form.ziwei.sihua.note':
    'Each of the other two readings is the book’s table with one cell moved. The 《捷覽》 jiélǎn, a print of 1581, gives 壬 rén’s 科 kē to 左輔 zuǒfǔ. A 中州派 zhōngzhōupài manual prints it there too, as do a manual of 李子陽 Lǐ Zǐyáng and, twice in worked examples, a 北派 běipài manual. The 占驗派 zhānyànpài reads 庚 gēng’s 忌 jì on 天相 tiānxiàng in a worked verdict. Both stand against a reading that the two editions of the 《全書》 quánshū carry, and the cell a reading moves is marked on the board under every one of the three.',
  'form.taiyi.geHost': 'The condition 格 gé, a body in the palace facing 太乙 tàiyǐ, is marked',
  'form.taiyi.geHost.ke':
    'for the guest’s eye, great general and adjutant alone, as 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng has it',
  'form.taiyi.geHost.zhuke':
    'for the host’s great general and adjutant as well, as 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn has it',
  'form.taiyi.geHost.note':
    'The first text names one party where it states this condition. A modern study of the second reproduces one of its boards, in which the host’s great general faces 太乙 tàiyǐ and is marked the same way. The two texts are different works, and each is followed here as its own.',
  'form.taiyi.ji': 'The board is laid on',
  'form.taiyi.ji.nianji': 'a year, as the 歲計 suìjì',
  'form.taiyi.ji.riji': 'a day, as the 日計 rìjì: one arrangement a day, in the order 《太乙遁局》 tàiyǐdùnjú counts them',
  'form.taiyi.ji.shiji': 'an hour, as the 時計 shíjì: one arrangement every double hour, from a round that opens at the first hour of a 甲子 jiǎzǐ or 甲午 jiǎwǔ day',
  'form.taiyi.ji.note':
    'The boards of a year, of a day and of an hour follow the same rules on three different counts. The boards of a day and of an hour hold 太乙 tàiyǐ, the two eyes, the counts and their generals. The board of an hour is read in the yin table from the day after 夏至 xiàzhì to 冬至 dōngzhì, and in the yang table for the rest of the year. The gate on duty, the three bases, 五福 wǔfú and 大遊 dàyóu stay on the board of a year, because the sources date their circuits by the year.',
  'form.taiyi.ji.bar': 'Board',
  'form.taiyi.ji.bar.nianji': 'of the year · 歲計 suìjì',
  'form.taiyi.ji.bar.riji': 'of the day · 日計 rìjì',
  'form.taiyi.ji.bar.shiji': 'of the hour · 時計 shíjì',
  'form.taiyi.dayTable': 'The year of a board of the day',
  'form.taiyi.dayTable.solstice':
    'divides at the solstices, and the days after 夏至 xiàzhì are read in the yin table, as 《太乙遁局》 tàiyǐdùnjú dates them',
  'form.taiyi.dayTable.yang':
    'does not divide, and every day is read in the yang table, as 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng and 《太乙淘金歌》 tàiyǐtáojīngē lay the days they date',
  'form.taiyi.dayTable.note':
    'Each day takes a numbered arrangement, from 1 to 72, and the number is the same under both readings. Every number has one board in the yang table and another in the yin table. The two readings therefore lay the same board from the day after 冬至 dōngzhì to 夏至 xiàzhì, and two different boards during the rest of the year. 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn prints both readings, in different chapters.',
  'form.taiyi.yearBoundary': 'The year of this board begins',
  'form.taiyi.yearBoundary.lichun': 'at 立春 lìchūn, where the year of the pillars turns',
  'form.taiyi.yearBoundary.dongzhi':
    'at 冬至 dōngzhì, the winter solstice, as 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn counts it',
  'form.taiyi.yearBoundary.note':
    'A board laid on a year you name is the same board under either choice. The choice decides which year a date falls in: between the winter solstice and 立春 lìchūn, the second counts the year that is about to open and the first counts the one still running.',
  'form.taiyi.wenchangTaiyi': 'When 文昌 wénchāng stands in the palace of 太乙 tàiyǐ, the condition is called',
  'form.taiyi.wenchangTaiyi.qiu': '囚 qiú, as 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng has it',
  'form.taiyi.wenchangTaiyi.guan':
    '關 guān, the name 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn lists it under, quoting an earlier master',
  'form.taiyi.wenchangTaiyi.yan': '掩 yǎn, as 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn has it where it explains that condition',
  'form.taiyi.wenchangTaiyi.note':
    'One arrangement carries three names in the texts. The board is the same under each of them. What changes is the name of the condition, and with it the sentence printed beside the name, which is always the one 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng gives for the condition so named.',
  'form.taiyi.dayouEye': 'The eye of the 大遊 dàyóu is counted',
  'form.taiyi.dayouEye.jinjing':
    'by reducing the years by the 元法 yuánfǎ, seventy-two, as 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng counts it',
  'form.taiyi.dayouEye.tongzong':
    'by adding the 盈差 yíngchā, 216, and reducing by 188, as 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn counts it',
  'form.taiyi.dayouEye.note':
    'Both texts walk the eye from 天道 tiāndào round the sixteen gods and hold it twice at 乾 qián and at 坤 kūn. They count the years differently before it walks, so the two counts put it on the same god in one year in nine. Each text states its count whole and dates no seat of the eye.',
  'form.ziwei.huoling': '火星 huǒxīng and 鈴星 língxīng are placed',
  'form.ziwei.huoling.fixed':
    'each on its seat from the year’s triplicity, which is what 《紫微斗數全書》 zǐwēidǒushùquánshū states',
  'form.ziwei.huoling.hour':
    'counted on from those seats by the hour of birth, as a manual of 1986 prints it',
  'form.ziwei.huoling.note':
    'Both readings start from the same two seats, which the branch of the year gives. The 《全書》 quánshū states the seats and no count, in three copies. The other reading takes each seat as the place of the 子 zǐ hour and counts forward one palace for every double hour up to the hour of birth. The two readings therefore agree only for a birth in the 子 zǐ hour.',
  'form.ziwei.daxian': 'The first decade of the 大限 dàxiàn opens',
  'form.ziwei.daxian.adjacent':
    'in the palace beside the 命宮 mìnggōng, as 《紫微斗數全書》 zǐwēidǒushùquánshū has it',
  'form.ziwei.daxian.ming':
    'in the 命宮 mìnggōng itself, as 《紫微斗數捷覽》 zǐwēidǒushùjiélǎn has it',
  'form.ziwei.daxian.note':
    'Both readings open the first decade at the same age, the number of the bureau 五行局 wǔxíngjú, and walk the same way. They part over the palace that decade stands in, so every decade of a life falls one palace apart between the two. The first reading is the 《全書》 quánshū’s, in three copies. The second is worked both ways in a print of 1581 and stated again in a manual of 1986.',
  'form.ziwei.changsheng': 'The ring of 長生 chángshēng is walked',
  'form.ziwei.changsheng.gender':
    'forward for a man and back for a woman, as 《紫微斗數全書》 zǐwēidǒushùquánshū states it',
  'form.ziwei.changsheng.polarity':
    'forward for a man of a yang year or a woman of a yin year, and back for the others, as 《紫微斗數捷覽》 zǐwēidǒushùjiélǎn states it',
  'form.ziwei.changsheng.note':
    'Both readings start the ring from the same palace, which the bureau 五行局 wǔxíngjú gives. They walk it the same way for a birth in a yang year and opposite ways for a birth in a yin year. The first reading is the sentence of the 《全書》 quánshū, in three copies. The second is worked both ways in a print of 1581, and most of the charts drawn in a Ming print of the 《全書》 quánshū follow it too.',
  'form.ziwei.palacePhase': 'The phase of each palace is',
  'form.ziwei.palacePhase.branch': 'the phase of its earthly branch',
  'form.ziwei.palacePhase.jielan':
    'the phase that 《紫微斗數捷覽》 zǐwēidǒushùjiélǎn gives it, in a table of the twelve',
  'form.ziwei.palacePhase.note':
    'This choice sets the tint of each palace and what the lens shows between a star and the palace it stands in. No star moves. The two readings agree on six palaces and part on the other six, which are 丑 chǒu, 辰 chén, 巳 sì, 未 wèi, 申 shēn and 戌 xū. 《紫微斗數全書》 zǐwēidǒushùquánshū works one palace only, 寅 yín, and 寅 yín is wood under both readings. The first reading carries that one case on to all twelve palaces, and no text read here states it for the twelve. The second reading is stated whole in a print of 1581.',
  'form.ziwei.yearBoundary': 'The year of this board begins',
  'form.ziwei.yearBoundary.lichun': 'at 立春 lìchūn, where the solar year turns',
  'form.ziwei.yearBoundary.chunjie':
    'at 正月初一 zhēngyuèchūyī, the first day of the lunar year',
  'form.ziwei.yearBoundary.note':
    'Two boards on one page cut the year in two places and neither is a mistake. The pillars turn at 立春 lìchūn because that is what an almanac printing four pillars does; this board counts its month and its day on the lunar calendar, so the year that opened at 正月初一 zhēngyuèchūyī is the reckoning coherent with the rest of it. A birth in the weeks between the two lays out two different boards, the stem of the year being what seats the four transformations.',
  'form.pillars.dayBoundary': 'The day begins',
  'form.pillars.dayBoundary.zishi': 'at the hour of the Rat 子時 zǐshí, 23:00',
  'form.pillars.dayBoundary.midnight': 'at midnight, 00:00',
  'form.qimen.method': 'The ju is determined',
  'form.qimen.method.chaibu': 'from the day, by five-day stretches: 拆補 chāibǔ',
  'form.qimen.method.maoshan':
    'from the term’s first instant, by five-day stretches: 茅山 máoshān',
  'form.qimen.method.zhirun': 'by whole blocks, with the leap: 置閏 zhìrùn',
  // The three readings of the ring of eight. They part at two seats and only
  // in the name — same star, same gate, same stem, same palace — so the label
  // says what selects the name and the values say what selects it *by*.
  'form.qimen.spirits': 'The fifth and sixth spirits are named by',
  'form.qimen.spirits.dun':
    'the half of the year 陰陽異名 yīnyángyìmíng: 勾陳 gōuchén and 朱雀 zhūquè in a yang chart, 白虎 báihǔ and 玄武 xuánwǔ in a yin one',
  'form.qimen.spirits.fixed':
    'nothing: the same eight names stand in both dun, as 《御定奇門寶鑑》 yùdìngqíménbǎojiàn has them',
  'form.qimen.spirits.baihu':
    'the half of the year, with 白虎 báihǔ kept at the fifth seat in a yang chart: the board of 《奇門遁甲全局》 qíméndùnjiǎquánjú',
  'form.qimen.spirits.huwu':
    'nothing, with the names of a yin chart in both dun: 白虎 báihǔ and 玄武 xuánwǔ stand in a yang chart as they do in a yin one, as the hour tables of 《御定奇門大全》 yùdìngqíméndàquán have them',
  // Where the ring of the eight starts, which is all the two readings part
  // over: the order and the names are the line above.
  'form.qimen.spiritSeat': 'The first of the spirits, 值符 zhífú, is seated',
  'form.qimen.spiritSeat.tianpan':
    'where the chief 值符 zhífú stands on the heaven plate, at every hour, as the hour tables of 《御定奇門大全》 yùdìngqíméndàquán have it',
  'form.qimen.spiritSeat.yinshi':
    'from the heaven plate at an hour of 甲 jiǎ to 戊 wù, and from the earth plate at an hour of 己 jǐ to 癸 guǐ, as the commentary in 《奇門秘訣》 qíménmìjué has it',
  'form.qimen.spiritSeat.note':
    'The other seven spirits follow the first round the palaces, in the same order under both readings. The first reading seats it where the chief stands on the heaven plate. The second does that at the five hours whose stem is 甲 jiǎ to 戊 wù; at the five whose stem is 己 jǐ to 癸 guǐ, it seats it where the chief stands on the earth plate, and so it does whenever the chief falls on the central palace. Where the two places differ, every spirit stands in another palace.',
  // Whether the lens may relate the eight spirits by the five phases, and by
  // which phases. Nothing on the board moves under any of the three.
  'form.qimen.spiritPhase': 'In the lens, the spirits',
  'form.qimen.spiritPhase.none':
    'can be picked out as a kind and stand in no relation, as in 《奇門遁甲現代應用技術》 qíméndùnjiǎxiàndàiyìngyòngjìshù',
  'form.qimen.spiritPhase.branch':
    'take the phase of the branch each one is identified with, as in 《奇門秘訣》 qíménmìjué',
  'form.qimen.spiritPhase.huaqi':
    'take the phases of 《奇門遁甲秘笈大全》 qíméndùnjiǎmìjídàquán, where 值符 zhífú is fire and 螣蛇 téngshé earth',
  'form.qimen.spiritPhase.taiyinshui':
    'take those same phases with 太陰 tàiyīn as water, as 《奇門旨歸》 qíménzhǐguī prints them',
  'form.qimen.spiritPhase.note':
    'This choice is about the lens alone: it decides whether the spirits can be related to the rest of the board by the five phases, and the board stays the same. Under every reading but the first, each spirit has a phase. The second and the third readings give the same phase to eight of the ten names and part at 值符 zhífú and 螣蛇 téngshé. The fourth reading is the third with one phase changed: 太陰 tàiyīn is water instead of metal. 《奇門旨歸》 qíménzhǐguī copies its list from the work behind the third reading, and it is the only text read that gives water.',
  // The moving pair against the plate under it. 《金鏡寶鑑》 separates the two in
  // one clause — 其星寄 for the star, 符使不必寄於二 for the 符 and the 使 — so
  // the label asks about the pair and neither value promises a different board.
  'form.qimen.plate': 'The stars, the stems and the gates above the palaces are moved',
  'form.qimen.plate.zhuan':
    'by turning them round the eight outer palaces, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng has it',
  'form.qimen.plate.fei':
    'by carrying the whole earth plate, stars and stems together, through all nine palaces, and the gates through the eight outer ones, as 《奇門法竅》 qíménfǎqiào has it',
  'form.qimen.plate.xingfei':
    'by flying the stars and the stems through all nine palaces while the gates still turn, as 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng holds',
  'form.qimen.plate.note':
    'All three readings set the chief star on the palace of the hour’s stem. They part over how the rest follow it. The first turns the stars and the gates round the ring of eight outer palaces and leaves the centre where it is. The second counts the stars on through all nine palaces in the order of the 洛書 luòshū, the centre included, forward in a yang chart and back in a yin one, and turns the gates round the eight. The third moves every star the same number of palaces in both halves of the year, and moves the gates along the eight outer palaces in the order of their numbers. Its chief gate never stands in the centre: in the hour it would reach it, it stays where it was.',
  // The family, and the two things a day board is asked. A family is a board
  // of its own, so the first of these says what each is made of.
  // Two 飛盤 parting over the gates and over the spirits. Both questions are
  // asked only under `plate: fei`, and each value names the texts that hold it.
  'form.qimen.gateSeats': 'On the flying plate, the gates are carried',
  'form.qimen.gateSeats.eight':
    'over the eight outer palaces, and the chief gate never stands in the centre, as 《奇門法竅》 qíménfǎqiào has it',
  'form.qimen.gateSeats.nine':
    'over all nine palaces, with 中 zhōng, the centre, as a ninth gate the chief gate can stand on, as 《奇門遁甲鳴法》 qíméndùnjiǎmíngfǎ and 《奇門旨歸》 qíménzhǐguī have it',
  'form.qimen.gateSeats.note':
    'Under both readings the gates keep the order of their home palaces and move as many palaces as the chief gate has moved. With eight gates the central palace has no gate. With nine gates every palace has one, and when the spirits are nine as well, the central palace is not lodged anywhere.',
  'form.qimen.spiritRing': 'On the flying plate, the spirits',
  'form.qimen.spiritRing.eight':
    'are eight, laid round the eight outer palaces from the chief spirit, as 《奇門法竅》 qíménfǎqiào has it',
  'form.qimen.spiritRing.nine':
    'are nine, with 太常 tàicháng among them, flown through all nine palaces from the chief spirit, as 《奇門遁甲鳴法》 qíméndùnjiǎmíngfǎ and 《奇門旨歸》 qíménzhǐguī have it',
  'form.qimen.system': 'The board is laid off',
  'form.qimen.system.shijia':
    'the hour, as a 時家 shíjiā board: a plate of stems, nine stars, and eight gates and eight spirits, or nine of each on one flying plate',
  'form.qimen.system.rijia':
    'the day, as a 日家 rìjiā board: eight gates and nine stars of its own',
  'form.qimen.system.yuejia':
    'the month, as a 月家 yuèjiā board: the board of the hour laid on the month pillar, always in the yin half',
  'form.qimen.system.nianjia':
    'the year, as a 年家 niánjiā board: the board of the hour laid on the year pillar, always in the yin half',
  // The same choice in the bar over the board, where it is changed without
  // opening the form: short, since an option of a select holds one line.
  'form.qimen.system.bar': 'Board',
  'form.qimen.system.bar.shijia': 'of the hour · 時家 shíjiā',
  'form.qimen.system.bar.rijia': 'of the day · 日家 rìjiā',
  'form.qimen.system.bar.yuejia': 'of the month · 月家 yuèjiā',
  'form.qimen.system.bar.nianjia': 'of the year · 年家 niánjiā',
  'form.qimen.system.note':
    'The board of the hour and the board of the day are two boards, and the eight gates are what they share. The board of the hour sets nine stems on the palaces and moves a second plate of stems, nine stars and eight spirits over them. The board of the day is made of the eight gates and of nine stars of its own, the first of which is 太乙 tàiyǐ. It is laid off the day and the season alone, so every hour of one day has the same board of the day. The board of the year is laid the way the board of the hour is laid, with the year pillar in place of the hour pillar. It always counts as a board of the yin half, and its number comes from the sixty-year period the year stands in, so every day of one year has the same board of the year. The board of the month is laid in the same way on the month pillar, and its number comes from the five years the month falls in, so every day of one month has the same board of the month.',
  'form.qimen.dayGates': 'The other seven gates follow 休門 xiūmén',
  'form.qimen.dayGates.fei':
    'by flying through the eight outer palaces in the order of their numbers, as 《金函玉鏡奇門遁甲秘笈全書》 jīnhányùjìngqíméndùnjiǎmìjíquánshū lays them',
  'form.qimen.dayGates.zhuan':
    'by turning round the eight outer palaces, as the table 《日家奇門》 rìjiāqímén lays them',
  'form.qimen.dayGates.shun':
    'by turning round the eight outer palaces with the sun on every day, as the sixty boards of 《寶鏡圖》 bǎojìngtú lay them',
  'form.qimen.dayGates.note':
    'All three readings keep 休門 xiūmén on one palace for three days and then move it to the next, through the eight outer palaces. They part over where the other seven gates stand. The first reading counts all eight gates on together through the palaces in the order of the 洛書 luòshū, and it counts the same way all year. The second reading carries the seven gates round the ring behind 休門 xiūmén, one way on the day of a yang stem and the other way on the day of a yin stem. The third reading carries them round the ring the same way on every day. In the second and third readings the yin half of the year begins the count of 休門 xiūmén at the opposite palace and runs it back.',
  'form.qimen.dayDun': 'The year of a board of the day',
  'form.qimen.dayDun.solstice':
    'divides at 冬至 dōngzhì and 夏至 xiàzhì into a yang half and a yin half, as 《金函玉鏡奇門遁甲秘笈全書》 jīnhányùjìngqíméndùnjiǎmìjíquánshū has it',
  'form.qimen.dayDun.yang':
    'does not divide, and every day is laid as a yang day, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng states and as the sixty boards of 《寶鏡圖》 bǎojìngtú are',
  'form.qimen.dayRest': 'From a 甲子 jiǎzǐ day, the count of 休門 xiūmén opens at',
  'form.qimen.dayRest.kan':
    'the palace of 坎 kǎn, as 《金函玉鏡奇門遁甲秘笈全書》 jīnhányùjìngqíméndùnjiǎmìjíquánshū and 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng have it',
  'form.qimen.dayRest.siqi':
    'a palace that changes every four solar terms, as the verses 大八門逐日出行訣 dàbāménzhúrìchūxíngjué have it',
  'form.qimen.dayRest.note':
    'The day board keeps 休門 xiūmén on one palace for three days, and takes the count up again on every 甲子 jiǎzǐ day. Under the first reading the count opens at 坎 kǎn; where the seven other gates turn and the year is divided, the yin half opens it at 離 lí and runs it back. The verses divide the year into six parts instead. From 冬至 dōngzhì the count opens at 坎 kǎn, then at 兌 duì, then at 巽 xùn; from 夏至 xiàzhì it opens at 離 lí, then at 震 zhèn, then at 乾 qián; and it always runs forward. They say where 休門 xiūmén stands and nothing of the other seven gates, which follow it by the choice above. The nine stars stay where they were.',
  'form.qimen.xishenHour': 'The spirit of joy 喜神 xǐshén marks',
  'form.qimen.xishenHour.wuhu':
    'one hour a day, as 《協紀辨方書》 xiéjìbiànfāngshū computes it',
  'form.qimen.xishenHour.wushu':
    'every hour whose stem is 丙 bǐng or 丁 dīng, a rule 《協紀辨方書》 xiéjìbiànfāngshū reports',
  'form.qimen.xishenHour.note':
    'The board of a day lists the twelve hours of that day and marks the ones that carry a name. Under the first reading 喜神 xǐshén marks a single hour, the one its bearing for the day is read from. Under the second reading it marks from two to four hours, and the hour of the first reading is always one of them. The palace where 喜神 xǐshén stands for the day is the same under both readings.',
  'form.qimen.dayDun.note':
    'In the yang half the nine stars move one palace on each day, and in the yin half they move one palace back. Under the first reading the board of a day therefore depends on the season as well as on the day. Under the second reading the stars depend on the day alone, and each of the sixty days has one board all year, unless the gates are opened by the solar terms.',
  'form.qimen.yearYuan': 'The three sixty-year periods of a board of the year take',
  'form.qimen.yearYuan.yisiqi':
    'boards 1, 4 and 7, as 《遁甲演義》 dùnjiǎ yǎnyì and 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng give them',
  'form.qimen.yearYuan.yiqisi':
    'boards 1, 7 and 4, as the 年家奇門定局 niánjiāqíméndìngjú tables of 遁甲集成 dùnjiǎ jíchéng give them',
  'form.qimen.yearYuan.note':
    'A round of a hundred and eighty years is divided into three periods of sixty years: the upper 上元 shàngyuán, the middle 中元 zhōngyuán and the lower 下元 xiàyuán. An upper period opened in 1684, so the period from 1984 to 2043 is a lower one. Both readings lay the upper period on board 1. They give the middle and lower periods the same two numbers in opposite order, so the two readings lay different boards in a hundred and twenty years of every hundred and eighty.',
  'form.qimen.monthYuan': 'The five years a board of the month falls in take',
  'form.qimen.monthYuan.ziwu':
    'board 1 when they open on a year of 子 zǐ, 午 wǔ, 卯 mǎo or 酉 yǒu, board 4 on a year of 寅 yín, 申 shēn, 巳 sì or 亥 hài, and board 7 on a year of 辰 chén, 戌 xū, 丑 chǒu or 未 wèi, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng and 《奇門法竅》 qíménfǎqiào give them',
  'form.qimen.monthYuan.yinshen':
    'board 1 when they open on a year of 寅 yín, 申 shēn, 巳 sì or 亥 hài, board 7 on a year of 子 zǐ, 午 wǔ, 卯 mǎo or 酉 yǒu, and board 4 on a year of 辰 chén, 戌 xū, 丑 chǒu or 未 wèi, as 《遁甲演義》 dùnjiǎ yǎnyì gives them',
  'form.qimen.monthYuan.yiqisi':
    'board 1 when they open on a year of 子 zǐ, 午 wǔ, 卯 mǎo or 酉 yǒu, board 7 on a year of 寅 yín, 申 shēn, 巳 sì or 亥 hài, and board 4 on a year of 辰 chén, 戌 xū, 丑 chǒu or 未 wèi, as the 月家奇門定局 yuèjiāqíméndìngjú tables of 遁甲集成 dùnjiǎ jíchéng give them',
  'form.qimen.monthYuan.note':
    'A board of the month counts the years in periods of five, sixty months each, and every period opens on a year whose stem is 甲 jiǎ or 己 jǐ. The branch of that opening year decides which board the five years take. The first two readings never lay the same board of the month. The third agrees with the first where the opening year is one of 子 zǐ, 午 wǔ, 卯 mǎo or 酉 yǒu, and with the second where it is one of 辰 chén, 戌 xū, 丑 chǒu or 未 wèi.',
  'form.qimen.monthTurn': 'One period of five years gives way to the next',
  'form.qimen.monthTurn.nianzhu': 'with the year pillar, at 立春 lìchūn unless the start of the year is moved',
  'form.qimen.monthTurn.jiazi':
    'at the 甲子 jiǎzǐ month, as the 月家奇門定局 yuèjiāqíméndìngjú tables of 遁甲集成 dùnjiǎ jíchéng lay it',
  'form.qimen.monthTurn.note':
    'Five years hold sixty months, and the first of the sixty by name, 甲子 jiǎzǐ, falls in December, about two months before 立春 lìchūn. Under the first reading that month and the next, 乙丑 yǐchǒu, still belong to the five years that are closing. Under the second reading they already belong to the five that follow, so a period runs through the sixty names in order. The two readings lay different boards in those two months of every sixty and the same board in the others.',
  'form.qimen.earth': 'The season of earth is',
  'form.qimen.earth.quarters': 'the whole of each month that closes a season',
  'form.qimen.earth.eighteen':
    'the last eighteen days before each season opens, as 《大六壬精解》 dàliùrénjīngjiě states it',
  'form.qimen.earth.note':
    'Four months of the year close a season, and earth is the phase in season at their end. The first reading gives earth those four months whole. The second gives earth eighteen days at the end of each and leaves the rest of the month to the season it closes. For some twelve days of each of those four months the two readings therefore weigh every star and gate on the board against a different season.',
  'form.qimen.centreLodging': 'The central palace lodges',
  'form.qimen.centreLodging.kun': 'in 坤 kūn always, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng has it',
  'form.qimen.centreLodging.dun':
    'in 坤 kūn in a yang chart and in 艮 gèn in a yin one, as 《漢陰居士歌》 hànyīnjūshìgē has it and 《御定奇門寶鑑》 yùdìngqíménbǎojiàn reports of a variant copy',
  'form.qimen.centreLodging.dunni':
    'in 艮 gèn in a yang chart and in 坤 kūn in a yin one, which 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng reports an older text as saying',
  'form.qimen.centreLodging.bajie':
    'in the palace of the trigram that governs the season, moving through all eight in a year, as 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng holds',
  'form.qimen.centreLodging.siyu':
    'in one of the four corner palaces, a corner to each season, which 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng reports of another teacher',
  'form.qimen.centreLodging.note':
    'The central palace has no direction and no gate of its own. What the count puts there is therefore read in another palace, and it takes that palace’s gate with it. The shelf carries five readings of which palace that is. Two of the five are known only from a text that sets the reading out and then argues against it.',
  'form.qimen.earthPlate': 'The earth plate is laid',
  'form.qimen.earthPlate.yuan':
    'once for the sixty hours of a 元 yuán, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng has it',
  'form.qimen.earthPlate.xun':
    'anew at the head of every decade of hours, as 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng holds',
  'form.qimen.earthPlate.note':
    'The earth plate is the nine stems set on the nine palaces, and everything else on the board is read against it. The first reading keeps one plate for sixty hours. The second begins a new plate every ten hours, from the palace that decade starts in. The two readings therefore share a plate for the first ten hours of the sixty and stand on different plates for the other fifty.',
  'form.qimen.centreTravel':
    'When the chief 值符 zhífú and the chief gate 值使 zhíshǐ fall on the central palace, they are read',
  'form.qimen.centreTravel.stay':
    'in the palace the centre lodges in, as 《御定奇門寶鑑》 yùdìngqíménbǎojiàn has it',
  'form.qimen.centreTravel.travel':
    'in the central palace itself: 《奇門遁甲金鏡寶鑑》 qíméndùnjiǎjīnjìngbǎojiàn',
  // Where the centre's stem stands once the plate has turned: in the fifth, or
  // with the stem of its host wherever that one went.
  'form.qimen.centreStem': 'When the stems above the palaces turn, the stem of the central palace',
  'form.qimen.centreStem.centre': 'stays in the central palace',
  'form.qimen.centreStem.host':
    'moves with the stem of the palace the centre lodges in, and is read where that stem arrives, as the hour tables of 《御定奇門大全》 yùdìngqíméndàquán have it',
  'form.qimen.centreStem.note':
    'The palace the centre lodges in holds two stems under earth: its own and the centre’s. When the stems above the palaces turn, its own stem moves to another palace. The two readings part over whether the centre’s stem moves with it. The star, the gate and the spirit of every palace are the same under both.',
  'form.qimen.dingTomb': 'The stem 丁 dīng is marked entombed when it stands',
  'form.qimen.dingTomb.gen':
    'in the palace of 艮 gèn, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng has it',
  'form.qimen.dingTomb.qian':
    'in the palace of 乾 qián, with 丙 bǐng, as 《遁甲符應經》 dùnjiǎfúyìngjīng and 《奇門遁甲金鏡寶鑑》 qíméndùnjiǎjīnjìngbǎojiàn have it',
  'form.qimen.dingTomb.note':
    'A stem is entombed when the turn of the plate carries it to the one palace where its strength ends, and the board marks that palace. The two readings agree on the palace of 乙 yǐ and on the palace of 丙 bǐng. For 丁 dīng the first names 艮 gèn and the second names 乾 qián, where 丙 bǐng is entombed too. The choice moves that one mark and nothing else on the board.',
  'form.qimen.yiTomb': 'The stem 乙 yǐ is marked entombed when it stands',
  'form.qimen.yiTomb.kun':
    'in the palace of 坤 kūn, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng, 《遁甲符應經》 dùnjiǎfúyìngjīng and 《奇門遁甲金鏡寶鑑》 qíméndùnjiǎjīnjìngbǎojiàn have it',
  'form.qimen.yiTomb.qian':
    'in the palace of 乾 qián, with 丙 bǐng, as the verse in 《奇門遁甲秘笈大全》 qíméndùnjiǎmìjídàquán has it',
  'form.qimen.yiTomb.note':
    'A stem is entombed when the turn of the plate carries it to the one palace where its strength ends, and the board marks that palace. Most texts put the tomb of 乙 yǐ in 坤 kūn. One verse puts it in 乾 qián, beside the tomb of 丙 bǐng, and the commentary in 《奇門秘訣》 qíménmìjué argues for the same palace. The choice moves that one mark and nothing else on the board.',
  'form.qimen.menpo': 'The name 門迫 ménpò is given to a gate',
  'form.qimen.menpo.menzhigong':
    'that controls the palace it stands in, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng has it',
  'form.qimen.menpo.gongzhimen':
    'that the palace it stands in controls, as 《吉凶格解》 jíxiōnggéjiě has it, which names a gate controlling its palace 宮迫 gōngpò',
  'form.qimen.menpo.note':
    'Each palace reports how the element of its gate and its own element stand to each other, and that report is the same under both readings. The two readings give the name 門迫 ménpò to different relations. The first reading gives the name to a gate that controls its palace. The second gives it to a gate that its palace controls, and gives a gate that controls its palace the name 宮迫 gōngpò. The choice moves those marks and nothing else on the board.',
  'form.qimen.leap': 'Under 置閏 zhìrùn, the repeated block of three ju falls',
  'form.qimen.leap.solstice':
    'just before a solstice, in 芒種 mángzhòng or in 大雪 dàxuě, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng has it',
  'form.qimen.leap.runyue':
    'in the term the year’s leap month 閏月 rùnyuè falls under, as 《奇門遁甲金鏡寶鑑》 qíméndùnjiǎjīnjìngbǎojiàn has it',
  'form.qimen.leap.note':
    'Under 置閏 zhìrùn each term is served by a block of fifteen days, and a term lasts a little longer than that. Every few years the method repeats one block to keep the blocks with the Sun. The first reading repeats it when the gap has grown past nine days, just before the solstice that follows. The second reading repeats the term the year’s leap month falls under, and repeats it in every year that has a leap month. About once in fifty years two leap months come too close together for the second repeat to fit, most recently from 2017 to 2020. For those years the engine lays the board without the repeat, until a text covers the case. The choice moves the ju of the days around the repeated block.',
  'form.qimen.deshi': 'A marvel, 乙 yǐ, 丙 bǐng or 丁 dīng, is marked 三奇得使 sānqídéshǐ when it stands on the heaven plate',
  'form.qimen.deshi.liuyi':
    'over the instrument of one of its two decades on the earth plate, as 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng and 《遁甲演義》 dùnjiǎ yǎnyì pair them',
  'form.qimen.deshi.zhishi':
    'in the palace where the chief gate 值使 zhíshǐ stands, whatever is below it, as 《奇門遁甲開悟之門》 qíméndùnjiǎkāiwùzhīmén has it',
  'form.qimen.deshi.note':
    'In the first reading each marvel is paired with two decades: 乙 yǐ with the decades of 甲戌 jiǎxū and 甲午 jiǎwǔ, 丙 bǐng with those of 甲子 jiǎzǐ and 甲申 jiǎshēn, 丁 dīng with those of 甲辰 jiǎchén and 甲寅 jiǎyín. The mark is made where the marvel stands over the instrument of one of them. In the second reading the decade plays no part, and the mark is made wherever a marvel shares a palace with the chief gate. The choice moves that mark and nothing else on the board.',
  'form.qimen.stemPairs': 'A stem over the stem below it is named',
  'form.qimen.stemPairs.shared': 'only where two texts name it alike, sixteen cells of eighty-one',
  'form.qimen.stemPairs.jinhan':
    'in eighty of the eighty-one cells, as 《金函玉鏡》 jīnhányùjìng names them, with its own fortunes',
  'form.qimen.stemPairs.xianji':
    'in seventy-seven of the eighty-one cells, as the 干論 gànlùn of 《奇門仙機》 qíménxiānjī names them',
  'form.qimen.stemPairs.note':
    'Each text that sets out the eighty-one cells names them in its own way, and most cells are named differently by each. The first choice keeps the sixteen cells that two texts name alike. The second and the third each follow one text through the whole table. The second gives a fortune only where its text states one without a condition, so most of its marks carry none. The third names each cell by an image of the stem above, and marks seventy-seven cells: in the other four its print gives no name that can be read. It gives a fortune only where its text states one and nothing that follows changes it, so more than half of its cells carry none. Four of the names it shares with the first choice carry a fortune there and carry none here. The board itself is the same under all three; only the marks change.',
  'form.gender': 'Sex — only the direction of the luck cycles depends on it',
  'form.gender.unset': 'not given',
  'form.gender.male': 'male',
  'form.gender.female': 'female',

  // The scan asks for an interval and for what to look for in it. The
  // criteria are named by what they are — a gate, a direction — and offered
  // as words, because they are what the reader chooses from. The engine's
  // identifiers stay in the address, where they belong.
  'form.interval': 'The interval and the place',
  'form.openInterval': 'Change the interval',
  'form.from': 'From',
  'form.to': 'Until',
  'form.looking': 'What to look for',
  'form.purpose': 'What are you choosing a time for?',
  'form.purposeNote':
    'Choosing one fills in the gate below, which you can then change. It is the association the tradition makes between an undertaking and a gate — the eight gates only, and nothing further: where the rest of that doctrine is concerned the schools disagree, and this takes no side.',
  'form.any': 'any',
  'form.towards': 'Facing',
  'form.minStrength': 'At least as strong as',
  'form.without': 'Ruling out',
  // What the almanac holds against a time or a bearing. Each takes answers
  // away, and nothing here may read as though what is left had been approved.
  'form.clearOf': 'Leaving out, by the almanac',
  'form.clearOf.suipo': 'the direction of the year breaker 歲破 suìpò',
  'form.clearOf.yuepo': 'the days of the month breaker 月破 yuèpò',
  'form.clearOf.jielu': 'the hours of the road cut off 截路空亡 jiélùkōngwáng',
  'form.clearOfNote':
    'Each box you tick removes answers from the list, and the ones that remain keep the order of time. The year breaker stands on a twelfth of the horizon, and the whole palace that contains it is left out. The date is the almanac’s own, which turns at midnight in China.',
  // 本命 — the year pillar of a birth, narrowing the palaces to the two it
  // stands on. A criterion like the others: it says which palaces are this
  // person's, never which hour is good.
  'form.benming': 'Whose year is to stand there',
  'form.benmingNote':
    'With a date of birth, only the palaces that person’s year pillar (本命 běnmìng) stands on are reported: 《遁甲演義》 dùnjiǎ yǎnyì has a reading consider it before anything else. It narrows what is shown and weighs nothing: what makes a palace worth standing in is what you asked for above.',
  'form.criteriaNote':
    'These are arrangements, not recommendations. The engine reports where each one stands; whether it is a good time to act is a reading, and it is yours to make.',
  // The scan of 奇門's boards of the day. It lists dates, and the twelve hours of
  // each are read on its board and never searched together with a direction.
  'form.rijiaScanNote':
    'The search goes day by day and lists the dates on which the gate or the star you name stands in the direction you are taking. The twelve hours of a day are on its board, which opens from the list.',
  'form.xishen': 'Only the palace where the spirit of joy 喜神 xǐshén stands that day',
  'form.scannedDays': '{runs} boards of the day in the interval, {matched} of them with a palace that answers.',
  'form.scan': 'Scan the interval',
  'form.scanned': '{runs} charts in the interval, {matched} of them with a palace that answers.',
  // A row of the scan answers with the board for that hour, shown beside the
  // list; the whole section — where the moment can be stepped and changed —
  // is one link further on. Arriving there from a scan leaves a way back,
  // because a scan is an interval somebody typed, not a page one lands on.
  // The board is square and a screen is not, so a drawing stacked above its
  // own captions is bounded by a reading measure while a third of the window
  // goes unused. Enlarging moves the words alongside it. The two below name a
  // control whose face is a drawing, so they stand alone rather than in a
  // sentence: they are what a screen reader announces and what a tooltip says.
  'form.enlarge': 'Enlarge',
  'form.reduce': 'Reduce',
  'form.showPlate': 'the board',
  'form.openChart': 'the whole board',
  // What is set aside is an hour *and a palace*: the same double hour can
  // hold an answer to the southeast worth keeping and one in the centre
  // worth nothing. Each box says which, because a checkbox in a table is
  // labelled by its column and by nothing a screen reader reads aloud.
  'form.keep': 'keep',
  'form.keepMoment': 'Keep {hour}, {palace}',
  // The shortlist gathers what the table would otherwise scatter over a
  // fortnight, and it outlives the scan: an hour set aside under one set of
  // criteria is still set aside under the next, where it may no longer be a
  // row at all. Which is why the strip stands above the answer and not in it.
  'form.kept': 'Set aside — {count}',
  'form.keptRemove': 'Take {hour}, {palace} off the list',
  'form.keptCopy': 'copy the list',
  'form.keptCopied': 'copied',
  'form.keptClear': 'empty it',
  'form.keptNote':
    'The list is in the address of this page: sharing the address shares it, and the dates and the place along with it.',

  // What the button says about its own state. A form still missing something
  // says what, in words: a button greyed out with no reason given is a dead
  // end, and a colour on its own is not a message — it is invisible to a
  // screen reader and to a good part of the people who can see it.
  'form.working': 'Working…',
  'form.needed.date': 'Choose a date.',
  'form.needed.interval': 'Choose both dates of the interval.',
  'form.needed.question': 'Write the question: the prompt is built to be read towards one.',
  // The counterpart on a board of 命, and it says what an empty field would
  // otherwise quietly mean. Under the other two boards empty is the press and
  // the instant is now; here now is nobody's birth.
  'form.needed.birth':
    'Give the date of birth: this board is laid on one, and an empty date would be today.',
  // The counterpart under 天, and the field that turned this instrument from a
  // caption into a reading. Not a question: a question about a year is how a
  // reader gets written into a figure they are not in. A matter is what is
  // being *looked at*, and it is what says which side is 主 and which is 客.
  'form.needed.matter':
    'Name what you are looking at: the subject of this board is the year and not a person, and the matter is what gives the reading its direction.',
  // The hour, and not only the day. A Qi Men chart turns on the hour pillar,
  // so a birth without a time is not a rougher chart — it is a different one.
  // The same thing `cli.error.genderRequired` says, without naming a command
  // line option to somebody looking at a form.
  'form.needed.gender':
    'The luck cycles need the sex, since the tradition takes their direction from it. The pillars are complete either way.',
  // The date stays operable with the fields closed, so it needs a name of its
  // own: beside the steps there is no label above it to say what it sets.
  'form.jumpDate': 'The day the chart is cast for',

  // The key to the drawing, which writes the five states as a ramp of marks
  // and nowhere says what they mean. The words for the states themselves are
  // `label.strength.*`; this is the line that says what they qualify — the
  // star and the gate, against the season, and nothing else in the palace.
  'form.layerLegend': 'Every palace is laid out like this',
  'form.layerLegend.seat': 'Every seat is laid out like this',
  'form.layerLegend.rim': 'Every seat around them is laid out like this',
  'form.strengthLegend': 'How the star and the gate stand to the season',

  // Taking a chart away: as words, and as a prompt for a model that will be
  // asked to read it. Two controls and not one, because they are two
  // different errands — the first is the chart in a form that can be pasted
  // into a notebook, the second is the chart plus everything somebody has to
  // be told before reading it, and offering only the second would make the
  // plain text unreachable to whoever wants nothing to do with a model.
  'form.copyChart': 'Copy the chart as text',
  'form.copyBoard': 'Copy the board as text',
  // Named for what is on the page rather than for the board: what the pillars
  // section shows is four columns, and «the chart» over them would send a
  // reader looking for the nine palaces.
  'form.copyPillars': 'Copy the pillars as text',
  'form.copyPrompt': 'Copy the prompt',
  // The third way out, and the only one that is of no use to whoever presses
  // it: what it copies is the address this board is at, for somebody else. It
  // says «the link» and not «the link to this chart» because the six sections
  // call what they hold three different things — a chart, a board, a set of
  // pillars — and an address is an address in all three. What the address
  // carries is argued at `pageLink`: the instant pinned, so that a link sent
  // today opens the board that was on screen and not the one standing when it
  // is followed.
  'form.copyLink': 'Copy the link',
  // The other way out of a cast chart, and the one that needs no account
  // anywhere: the sheet carries the question, the board, the four pillars and
  // the reading, and can be handed to somebody who reads charts.
  'form.print': 'Print',
  'form.copied': 'Copied',
  'form.copying': 'Preparing…',
  // The clipboard refuses outside a secure context, and this runs on local
  // networks in the clear. Some three thousand characters do not fit in an
  // error message, so they arrive in a box to be selected by hand.
  'form.copyFailed':
    'The clipboard would not take it — that happens outside an encrypted connection. The text is here: select it and copy it by hand.',
  'form.copyFallback': 'The text, to copy by hand',
  'form.copyUnread': 'Try again: the chart was not read.',

  // The birth, offered beside the question rather than instead of it. What it
  // produces is a 年命: the chart stays the chart of the moment and the birth
  // is looked up inside it, which is what 《遁甲演義》 prescribes and the
  // reverse of a natal chart.
  'consult.birth': 'Your birth, if you want it in the chart',
  'consult.birthDate': 'Date of birth',
  'consult.birthGender': 'Sex — only the direction of the 行年 xíngnián count depends on it',
  // Why the question is above the moment and not below the chart. The order
  // is the whole of it: the instant of asking is the instant that is cast.
  'consult.birthNote':
    'The chart is still cast for the instant you ask. What the birth adds is where it falls inside it: 本命 běnmìng, the year you were born in, and 行年 xíngnián, the year you are living.',
  // The page explains itself here and nowhere else, in one line: the nav says
  // which section this is, and the form says nothing about what comes out of
  // it. What was cut from here was the statement of the stance — that lives in
  // the footer, in the privacy note and in the notes — and not this, which is
  // the only thing a newcomer needs before they start typing.
  'consult.rijiaNote':
    'The board of the day is read for a direction you are taking, and it is the same for all twelve hours. It is laid on today unless the options name another date.',
  'consult.cast': 'Put the question',
  // The press under a board of 命, where there is no question to put. It says
  // the act the way `consult.cast` does, and it is a different act: one is
  // asked at an instant, the other is laid on one.
  'consult.lay': 'Lay the board',
  // The whole of the form under an instrument of 天, which is one number.
  // No place and no hour enter this board: it is a function of the year, so
  // there is nothing else here to ask for and nothing to put under a
  // disclosure.
  'consult.year': 'The year the board is laid on',
  // Empty is the year being stood in, which is this kind's version of the
  // rule that empty is the press — and unlike a birth left empty, a year left
  // empty is somebody's answer rather than nobody's.
  'consult.yearNote': 'Leave it empty for the year we are in.',
  'consult.changeBirth': 'Change the birth',
  'consult.changeMatter': 'Change what you are looking at',
  // What reopening the panel offers, which is the question and not the
  // moment: a second consultation begins by rewriting the question, and
  // everything else in there is setup somebody set once. It is also the only
  // thing that names the panel — the fields label themselves and the first
  // line of the page says what they are for, so there is no heading over
  // them.
  'consult.change': 'Change the question',
  // Over the board, on the sheet somebody prints. The instant is the answer
  // to *which* board this is, and on paper it is the only answer there is.
  // The noun is gone from the words a consultation shows under both
  // instruments: `chart` is the nine palaces and would be wrong over a ring
  // of twelve, and the button says the act rather than the object.
  'consult.castAt': 'Laid for {when}',
  // The request itself failed, so there is no code to translate. Not
  // `form.copyUnread`: on a first press nothing was ever cast to read again.
  'consult.castFailed': 'Try again: the board was not laid.',



  'form.promptPrivacy': 'What you entered goes into the prompt.',
  // Required, and said in the label rather than by a mark nobody can read
  // aloud. It is not a formality: the chart is read *towards* a question, and
  // a prompt built without one asks a model to read towards nothing.
  'form.question': 'Your question',
  // One placeholder per board of 卜, and they are not decoration: the two
  // arts take different shapes of question, and a reader who has just chosen
  // between two errands is owed the difference where they are about to type.
  // «What are you asking?» over both was the label said a second time — it
  // taught nothing and changed with nothing. The card above says what the art
  // is *for*; these say what to write.
  'form.questionPlaceholder.qimen':
    'Something to be done and the moment to do it in — whether to accept, whether to go, whether to open a negotiation now or wait',
  // A palace is chosen by the direction, and this is where the reader is told
  // to bring one.
  'form.questionPlaceholder.qimen.rijia':
    'The direction you are taking and what you are going there for — I am going south-east for an interview: how does that direction stand?',
  'form.questionPlaceholder.liuren':
    'A situation already under way and the people in it — how things stand, what the other side has in mind, what is moving',
  // Deliberately not «your question». What goes here is a field of view with
  // two parties in it, because that is what the board's two counts are counts
  // *of* — and the placeholder does the teaching, since «matter» alone would
  // be answered with a question by most people.
  //
  // The teaching is all in the placeholder, and a note under the field saying
  // the same three things again was taken out: it sat where nobody is looking
  // once they have started typing, and the field it explained is two lines long.
  'form.matter': 'What you are looking at this year',
  'form.matterPlaceholder': 'A situation with two sides — two organisations, two parties to a negotiation, two forces in one field',

  // The face of each step is the word, in the reader's language: these are
  // controls, and a control nobody can read is a control nobody can press.
  // Only 時辰 keeps its hanzi beside the word, because only it names
  // something Chinese — a day, a month and a year do not.
  'step.shichen': 'double hour',
  'step.day': 'day',
  'step.month': 'month',
  'step.year': 'year',
  'step.now': 'now',

  // What a screen reader says, and what the arrows would say if they could.
  'step.now.title': 'Back to the present moment',
  // The same button on a board whose whole subject is a year: there is no
  // instant to come back to there, and saying there is would promise a board
  // finer than the one being laid.
  'step.now.year': 'Back to the year being lived',
  'step.shichen.back': 'The previous double hour',
  'step.shichen.forward': 'The next double hour',
  'step.day.back': 'The day before',
  'step.day.forward': 'The day after',
  'step.month.back': 'The month before',
  'step.month.forward': 'The month after',
  'step.year.back': 'The year before',
  'step.year.forward': 'The year after',

  // The one line in the footer that is not about provenance. The calculations
  // are checked and the divination is not a science, and the second does not
  // inherit the standing of the first: what is exact here is where the Sun
  // was, never what follows from it for anybody.
  'footer.disclaimer':
    'This site is a space for inner enquiry and personal enrichment; in no case is it a substitute for professional advice on medical, legal, financial or other matters.',
  'footer.data': 'Astronomical data {ephemeris} · places {geonames} (CC BY 4.0)',
  'footer.licence': 'Source code under AGPL-3.0',
  // The copy the reader is talking to, on the line the byline is on: who wrote
  // this and which version answered them are one fact about the page, and two
  // lines of three words each read as two. The handle is set beside this from
  // `author.ts` and is in no catalog — a name does not translate.
  //
  // Two keys and not one with a word switched in: «alpha» is true of a version
  // below 1.0.0 and of no other, so the word goes away with the state it
  // describes rather than surviving as a line that has quietly stopped being
  // accurate.
  'footer.version': '{name} {version}',
  'footer.version.alpha': '{name} {version} (alpha)',
  'footer.privacy': 'Privacy',
  'footer.notes': 'Notes',

  // The one line of this site that is read outside it: in the dialog that
  // offers to install, and afterwards in a list of applications. It says what
  // the thing does and stops there — a description that promised a reading
  // would promise the one thing this project refuses.
  'manifest.description':
    'The boards of the Chinese divinatory arts, computed rather than recalled: Qi Men Dun Jia, Da Liu Ren, Tai Yi Shen Shu, the four pillars, Zi Wei Dou Shu and Qi Zheng Si Yu.',

  // What a reader is told when a navigation could not reach the network. It
  // names what the page takes rather than what it lacks, and it is not «you
  // are offline», which is a label on the reader. No «try again later» in the
  // body either — the site is a calculation on a server, and no wait makes it
  // available here.
  'offline.title': 'A connection is needed',
  'offline.lead': 'The page you asked for is on the server, and so is every board: laying one takes a connection.',
  'offline.why':
    'A chart is computed rather than looked up: it takes an ephemeris of where the Sun and the Moon actually were, and a dataset of places to fix the hour by. Both are on the server, and neither runs in a browser — so what you have here is the way in, not the work.',
  'offline.kept':
    'What this browser holds is the code of these pages and, if you chose one, the appearance. No chart, date, time or place has ever been stored here, so there is nothing to recover.',
  'offline.retry': 'Try again',

  // The section a reader arrives at having come to check rather than to read.
  // It is several pages about one subject, which is why it has a nav of its
  // own, and the two halves of it are kept apart on purpose: what is derived
  // from the engine costs a language nothing and what is written here doubles
  // with every one of them. See `docs/notes.md`.
  'notes.title': 'Notes',
  'notes.lead':
    'This section describes what the engine computes, what each number is based on, and how strong that basis is. It contains no interpretations or readings: it reports only how the instrument works.',
  'notes.claim':
    'Every quantity in this section is listed with the reference it was checked against, and not every reference is equally strong. A few quantities have no source yet, and the list says which. A solar term and a transmitted table, for example, are two different kinds of fact. Stating that difference is necessary, because otherwise the presentation of the instrument makes data of unequal strength look equivalent.',
  // Not decoration: it is the line the whole section is arranged by. A derived
  // page cannot fall behind the engine, and saying so is the whole of what the
  // label does. The other half of the division wears no label, because a
  // written page carries the date it was last checked — which says everything
  // a word beside its title would have said, and says it where it counts.
  'notes.kind.derived': 'derived',
  // A caption adds to the title of its link rather than repeating it: these
  // three opened on the same words as the link an inch above them.
  'notes.answers.instruments':
    'The layers the engine computes, and the points where the schools diverge.',
  'notes.answers.sources':
    'One row per quantity: the source the engine derives it from, the check it passed, and the rung it stands on.',

  // What the footer's version links to. The number alone tells a reader
  // nothing, so this is where it is spent: what this release is, what it is
  // free to change before the next one, and where to send an error. The
  // sentences open on what the engine does and what a release is allowed to
  // do — the consequence for a saved link follows as evidence rather than
  // leading, which is the rule for every limit stated on a page a person
  // reads.
  // The heading of the block, so it carries no full stop: a heading is a name
  // and not a statement. It is also the whole of what the block had to be
  // introduced by — a title over it would have announced the sentence under it.
  'notes.release.welcome': 'Welcome to {name} {version} (alpha release)',
  // The four go in a list rather than in the sentence that introduces them.
  // Read as prose they were a run of four clauses a reader had to hold to the
  // end to see they were parallel; each is one thing an update may do, and a
  // list says «parallel» before the first one is read. The lead-in carries the
  // verb they hang from, so no item has to be reconstructed, and «for example»
  // says the four are not the whole of it.
  'notes.release.changes': 'Before 1.0.0, any update can make substantial changes. It can, for example:',
  'notes.release.change.parameters': 'change or remove a parameter',
  'notes.release.change.addresses': 'move the address of a page',
  'notes.release.change.api': 'alter the structure of an API answer',
  'notes.release.change.layout': 'rearrange the layout of the site',
  'notes.release.impact':
    'A link you saved or a script written against the API can therefore stop working. The number at the foot of every page tells you which version you are reading.',
  'notes.release.bugs':
    'The notes on the sources say how each calculation was checked, and an error can still get through.',
  'notes.release.report': 'Report a bug on GitHub',

  // The layers. Six of the nine are instruments and are named in
  // `lib/instruments.ts`; two are named arts that are not instruments and are
  // named in `lib/notes.ts`. The calendrical layer is the one that is
  // described rather than named, so its heading is a message and theirs are not.
  'notes.layer.pillars': 'The calendrical layer',
  'notes.takes': 'Computed from',
  'notes.takes.pillars': 'an instant and a place, read according to those two boundaries.',
  'notes.takes.qimen': 'an instant and a place.',
  'notes.takes.liuren': 'an instant and a place.',
  'notes.takes.taiyi': 'a year, or a date for the board of a day, or an instant and a place for the board of an hour. Nobody is on it.',
  'notes.takes.qizheng': 'a birth — an instant and a place.',
  'notes.takes.ziwei':
    'a birth, counted on the lunar calendar, and a sex where it decides the direction a ring is walked in.',
  'notes.takes.bazi': 'a birth, and a sex where the luck cycles need one.',
  'notes.takes.almanac': 'a civil date, reckoned on 120°E as the lunar calendar is.',
  'notes.takes.nianming': 'a birth, placed inside a chart already cast for a moment.',
  'notes.does.pillars':
    'The solar terms, the lunar date and the four pillars: what every board below is built from. Two boundaries belong to this layer as well — where the counted year begins, and where the day turns over.',
  'notes.does.qimen':
    'Nine palaces: an earth plate fixed by the ju, a heaven plate turned onto the hour, and the stars, gates and spirits standing over them.',
  'notes.does.liuren':
    'Twelve branches turned by the general of the month, the four lessons read off that turn, and three transmissions drawn from the four by nine named rules.',
  'notes.does.taiyi':
    'The board of a year, of a day or of an hour: sixteen gods in nine palaces, and the counts of host and guest. Nobody is on it.',
  'notes.does.qizheng':
    'The seven governors and the remainders, placed against the twenty-eight lodges 宿 xiù and the twelve palaces.',
  'notes.does.ziwei':
    'Twelve seats counted from the lunar month and the hour, the stars the book places in them, and the grade it gives each.',
  'notes.does.bazi':
    'The four pillars read out: the concealed stems, the ten gods, the twelve stages, the images of 納音 nàyīn, the luck cycles, and a count of the five elements.',
  'notes.does.almanac':
    'The page an almanac prints for a date: the officer of the day 建除 jiànchú, the lodge holding it, the twelve gods, the bearings the year fixes, the flying stars 紫白 zǐbái of the year and of the month, and the 神煞 shénshà a day carries or does not.',
  'notes.does.nianming':
    'Where a person stands inside a chart of a moment — the pillar of their birth year, and the pillar of the year they are living.',

  'notes.instruments.title': 'Instruments',
  'notes.instruments.lead':
    'This page lists the layers the engine computes, and under each one the points where the schools diverge. Every point of divergence is a parameter with a declared default. The table marks the value this engine takes, and it marks the values the engine declares and refuses, so that no choice is left unstated.',
  'notes.instruments.wider':
    'This list is longer than the navigation at the top of the site, because the two answer different questions: the navigation names the arts a consultation can be laid on, and this page names everything the engine computes. What it carries beyond them is the almanac, which is a page of a published book rather than a board; the calendrical layer, which stands under every board here; and 年命 niánmìng, which is a birth placed inside a chart already cast for a moment.',
  'notes.column.parameter': 'Parameter',
  'notes.column.values': 'Values',
  'notes.default': 'default',
  // A value the type carries and the engine will not compute. Asking for it is
  // an error rather than a chart cast by the nearest rule the engine does have.
  'notes.refused': 'refused',
  'notes.noParameters':
    'This layer has no divergence of its own: it is computed entirely from the calendrical layer, and the parameters that move it are the ones listed above.',
  'notes.parameter.method': 'How the ju is established.',
  'notes.parameter.plate': 'How the heaven plate and the gates are moved.',
  'notes.parameter.gateSeats': 'On the flying plate, whether the gates have eight seats or nine.',
  'notes.parameter.spiritRing': 'On the flying plate, whether the spirits are eight laid round the palaces or nine flown through them.',
  'notes.parameter.centreLodging':
    'Where the centre lodges, since it has no direction of its own.',
  'notes.parameter.earthPlate': 'How often the earth plate is laid anew: once for sixty hours, or at every decade of them.',
  'notes.parameter.system':
    'Which family of chart: the hour’s, the day’s, the month’s or the year’s.',
  'notes.parameter.dayGates':
    'How the seven other gates follow 休門 xiūmén on a board of the day.',
  'notes.parameter.dayDun': 'Where the year of a board of the day divides into its two halves.',
  'notes.parameter.dayRest':
    'Which palace the count of 休門 xiūmén opens from on a board of the day.',
  'notes.parameter.xishenHour':
    'Which hours 喜神 xǐshén marks on a board of the day.',
  'notes.parameter.yearYuan':
    'Which board each sixty-year period of a board of the year takes.',
  'notes.parameter.monthYuan':
    'Which board the five years a board of the month falls in take.',
  'notes.parameter.monthTurn':
    'Where one period of five years gives way to the next on a board of the month.',
  'notes.parameter.trueSolarTime': 'Whether clock time is corrected to the Sun at the place.',
  'notes.parameter.yearBoundary': 'Where the counted year begins.',
  'notes.parameter.dayBoundary': 'Where the day turns over.',
  'notes.parameter.shensha': 'Which register of 神煞 shénshà the almanac’s page carries.',
  'notes.parameter.yuejiang':
    'When the Sun changes palace, which is what seats the general of the month.',
  'notes.parameter.guiren': 'Which transmission of the verse seats the noble.',
  'notes.parameter.zhouye': 'Where the day is cut, for the noble’s day and night seats.',
  'notes.parameter.shehai': 'Which comes first in 涉害 shèhài: where a candidate stands, or what it meets on its way home.',
  'notes.parameter.shehaiFrom': 'Under depth first, whether the palace a candidate stands on is counted.',
  'notes.parameter.fanyin': 'How the last transmission is taken on a turned plate, 返吟 fǎnyín.',
  'notes.parameter.fuyin': 'How the middle transmission is taken on a still plate, 伏吟 fúyín, on the days of 乙 yǐ.',
  'notes.parameter.xiudu': 'Where the twenty-eight lodges 宿 xiù begin.',
  'notes.parameter.ziqi':
    'Whether 紫氣 zǐqì enters, and by which calendar’s count.',
  'notes.parameter.luohou':
    'Which node bears the name 羅睺 luóhóu, the other taking 計都 jìdū.',
  'notes.parameter.minggong': 'How the palace of the self is found.',
  'notes.parameter.gong': 'Where the twelve palaces are cut.',
  'notes.parameter.qixian': 'How the age the great limits open at is counted.',
  'notes.parameter.epoch': 'Which 上元積年 shàngyuánjīnián the count runs from.',
  'notes.parameter.ji': 'Which register the board is laid in.',
  'notes.parameter.geHost': 'Whose bodies the condition 格 gé is marked for.',
  'notes.parameter.geChong': 'What makes a 格 gé: the facing palace, or a clash of branches as well.',
  'notes.parameter.wenchangTaiyi': 'What 文昌 wénchāng in the palace of 太乙 tàiyǐ is called.',
  'notes.parameter.dayTable': 'Which table a board of the day is read in after the summer solstice.',
  'notes.parameter.dayouEye': 'How the eye of the 大遊 dàyóu is counted.',
  'notes.parameter.leapMonth': 'What a birth in an intercalary month counts as.',
  'notes.parameter.sihua': 'Which table of the four transformations.',
  'notes.parameter.huoling': 'How 火星 huǒxīng and 鈴星 língxīng are placed.',
  'notes.parameter.daxian': 'Where the first decade of the great limits opens.',
  'notes.parameter.changsheng': 'Which way the ring of 長生 chángshēng is walked.',
  'notes.parameter.palacePhase': 'Which phase of the five each palace has.',
  'notes.parameter.spirits': 'What names the fifth and sixth spirits.',
  'notes.parameter.spiritSeat': 'Where the ring of the spirits starts.',
  'notes.parameter.spiritPhase': 'Which phase of the five each spirit has, if any.',
  'notes.parameter.leap': 'Where 置閏 zhìrùn repeats its block.',
  'notes.parameter.strengths': 'What the five seasonal states are read from.',
  'notes.parameter.earth': 'Where earth’s season begins.',
  'notes.parameter.dingTomb': 'Which palace the stem 丁 dīng is entombed in.',
  'notes.parameter.yiTomb': 'Which palace the stem 乙 yǐ is entombed in.',
  'notes.parameter.menpo': 'Which relation of a gate to its palace is named 門迫 ménpò.',
  'notes.parameter.deshi': 'What marks a marvel as 三奇得使 sānqídéshǐ.',
  'notes.parameter.stemPairs': 'Which table of 十干克應 shígānkèyìng names a stem over a stem.',
  'notes.parameter.centreTravel': 'Where the chief and the chief gate are read when they fall on the central palace.',
  'notes.parameter.centreStem': 'Where the stem of the central palace stands when the stems above the palaces turn.',
  'notes.parameter.luckGranularity': 'How finely the distance to the term is counted.',
  'notes.parameter.yinStages': 'How the twelve stages are counted for a yin day master.',
  'notes.parameter.siling': 'Whose division of the month names the stem that governs a day.',
  'notes.parameter.count': 'How the years lived are counted.',

  'notes.answers.refusals':
    'One entry per declared boundary: what stands beyond it, who asks the engine for it, and why the line falls where it does.',
  'notes.answers.readings':
    'What a prompt commissions and what it forbids, and what never leaves your browser.',
  'notes.askedBy': 'Asked by',
  // The one thing a written entry must always show. See `docs/notes.md`.
  'notes.checked': 'Last checked against the engine on {date}.',

  'notes.refusals.twoSchools.title': 'Two schools of one art, in one reading',
  'notes.refusals.twoSchools.asks': 'anyone who has just been given the choice.',
  'notes.refusals.twoSchools.body':
    'Two schools of one art laid on one instant are not two witnesses: they share the pillars, the ju or the seats, and nearly everything else they are made of, so what they agree on is precisely the part neither of them ever disputed. A board is cast by one school and read as that school’s. Comparing two is a real thing to do — it is the reason the choice exists — and it is done by laying each and reading each, not by merging them or by offering their agreement as evidence.',
  'notes.refusals.schoolDoctrine.title': 'A school’s doctrine, in this engine’s voice',
  'notes.refusals.schoolDoctrine.asks': 'every reader who wants to know what the board they chose means.',
  'notes.refusals.schoolDoctrine.body':
    'A school teaches what an arrangement is for, and the temptation is to ship that teaching beside the values it moved. What may travel is what already travels for the conditions of 太乙 tàiyǐ, under the same four bounds: the source’s own words, a clause rather than a paragraph, always glossed, and always attached to something the engine computed. A verdict in this engine’s own prose is a verdict nothing can test; a quotation can be tested twice over — it is in the text or it is not, and it is that school’s or it is not.',
  'notes.refusals.title': 'Where the engine stops',
  'notes.refusals.lead':
    'This engine computes arrangements and leaves the interpretation to the reader, and the line between the two is declared entry by entry. Each entry says three things: what stands beyond the line, who asks for it, and why the line falls where it does.',
  'notes.refusals.carries':
    'What the engine does carry is an attribute the sources hand down concordantly, provided that attribute belongs to the configuration rather than to somebody’s situation. Even then the attribute travels as an identifier and a glyph, never as prose. A verdict written into a translated gloss could not be tested by anybody, where an identifier and a glyph can be held against the source they came from.',
  'notes.refusals.yongshen.title': 'The 用神 yòngshén',
  'notes.refusals.yongshen.asks': 'everyone who casts a chart for a question.',
  'notes.refusals.yongshen.body':
    'Which palace bears on the question is the reader’s choice, made for that question. Without it the board is a map without a pin, and choosing it is the first act of interpretation, not a lookup. A prompt commissions the choice and requires it declared; the engine never makes it.',
  'notes.refusals.geju.title': 'Configurations ranked, and any best palace',
  'notes.refusals.geju.asks': 'anyone wanting to know which palace is the good one.',
  'notes.refusals.geju.body':
    'The configurations themselves travel, with the fortune the sources hand down beside them: 門迫 ménpò is oppression in the text that names it, and an engine that dropped it would be editing its sources. What does not travel is an order over them. A chart holding four inauspicious configurations is not a bad time to do anything: bad is a word about an undertaking, and no undertaking is known here.',
  'notes.refusals.ordering.title': 'Ordering two hours, and dating an outcome',
  'notes.refusals.ordering.asks': 'anyone choosing a time, and anyone who wants to know when.',
  'notes.refusals.ordering.body':
    'Choosing a time walks an interval and reports where in it each hour stands, against criteria you state. It does not rank what it finds, and its answers carry a direction as well as an hour: the direction is half of the answer, and the hour is never reported without it. Dating an outcome is refused outright: it is the prediction this project does not make.',
  'notes.refusals.advice.title': 'Advice',
  'notes.refusals.advice.asks': 'almost everybody, eventually.',
  // The footer's one line, given the room a footer does not have. It is the
  // same claim and not a second one: a reader who has just been refused an
  // answer is owed what the refusal leaves them with, and «a space for inner
  // enquiry» said in six words at the foot of the page is a phrase they can
  // read without learning anything from it.
  'notes.refusals.advice.body':
    'What a board is for here is reflection: a reader looks at an arrangement, considers what it sets beside what, and decides for themselves what that is worth to them. It is not a source of professional advice, and it does not become one by being read carefully. No reading here gives medical, psychiatric, legal or financial counsel, lucky numbers, gambling picks, a partner judged or a compatibility settled. A question about a symptom, a contract or a sum of money belongs to somebody qualified to answer it, and nothing on this site is a reason to put off asking them. Where a reading of a life is commissioned the verbs stay conditional — «tends to», never «you will» — and the power over a person’s choices and their path stays theirs.',
  'notes.refusals.purposes.title': 'Which palace stands for which part of a life',
  'notes.refusals.purposes.asks':
    'readers of modern 年命 niánmìng material, and models, very confidently.',
  'notes.refusals.purposes.body':
    'Refused wherever a 年命 niánmìng appears, and stated at every surface rather than once, because this is where a model invents most freely. What is carried is the pillar of the birth year and the pillar of the year being lived, the palaces the two fall in, and what the ground under them is made of. There it stops: the text’s own verdicts on that ground need a question to have been asked.',
  'notes.refusals.natalQimen.title': 'A chart of dunjia cast on a birth',
  'notes.refusals.natalQimen.asks': 'the modern natal-Qi-Men literature.',
  'notes.refusals.natalQimen.body':
    'A birth enters a chart, never the other way about: the classical text puts the person’s year inside the chart of the moment, and the chart does not move for the birth. The error recurs because the Western natal chart is one instance of a class this tradition already fills in several ways — an art natively about a life gets a board of its own, 八字 bāzì, 七政四餘 qīzhèng sìyú or 紫微斗數 zǐwēi dǒushù, and never dunjia’s.',
  'notes.refusals.taiyiReadings.title': 'The received readings of 太乙 tàiyǐ',
  'notes.refusals.taiyiReadings.asks': 'anyone who opens the text.',
  'notes.refusals.taiyiReadings.body':
    'The transmitted doctrine of this board is dynastic — which state falls, in which year an army breaks — dated, falsifiable by nobody, and it stays out. The per-palace readings of the same chapter are declined entirely, because behind them there is no layer that is not dynastic. What travels is what the text says a shape is; where it says nothing, the silence travels with it.',
  'notes.refusals.hostGuest.title': 'Who is 主 zhǔ and who is 客 kè',
  'notes.refusals.hostGuest.asks': 'every reader of a 太乙 tàiyǐ board, immediately.',
  'notes.refusals.hostGuest.body':
    'The engine names two counts and stops. Assigning host and guest is the first interpretive act that system asks for, and it is the reader’s exactly as the 用神 yòngshén is. A prompt commissions it and requires it signed.',
  'notes.refusals.dayMaster.title': 'A strong or weak day master, and what compensates',
  'notes.refusals.dayMaster.asks': 'every reader of the four pillars.',
  'notes.refusals.dayMaster.body':
    'The five elements arrive counted over the eight characters, zeroes included, because an absence weighs as much as an abundance — and the count is printed so that nobody has to recount it. Declaring the day master strong or weak, and choosing what compensates an absence, are steps of a method: the schools divide on how it is done, so the choice is made aloud in the reading, with the method named.',
  'notes.refusals.ziqi.title': '紫氣 zǐqì, the fourth remainder',
  'notes.refusals.ziqi.asks': 'readers expecting four 餘 yú on a 七政四餘 qīzhèng sìyú board.',
  'notes.refusals.ziqi.body':
    'Three of the four remainders are placed by ephemeris. The fourth, 紫氣 zǐqì, is placed by the rule of a state calendar, because nothing in the sky answers to it. The engine gives it a lodge and a degree by either of two counts. The first is the count that the Qing calendar began in 1744, and it is the default. The second is the count of the Ming calendar. Each count reproduces the almanacs that its own calendar office printed. The two counts stand about twelve degrees apart today, so 紫氣 can fall in a different lodge or palace under each. Which count is right is a question the sky leaves open. You can also lay the board without the fourth.',
  'notes.refusals.feixing.title': 'The 十八飛星 shíbāfēixīng placements',
  'notes.refusals.feixing.asks': 'anyone holding both books of 紫微斗數 zǐwēi dǒushù.',
  'notes.refusals.feixing.body':
    'That art names two boards and this engine computes one of them. The other transmission counts eighteen stars off the year branch, has no bureau of the five phases, no 天府 tiānfǔ, and not one of the fourteen main stars. A placement carried across is a graft rather than a gap being filled — the same error as a natal chart of dunjia, made smaller and between two books that share a title.',
  'notes.refusals.placeFromName.title': 'A place from a name',
  'notes.refusals.placeFromName.asks': 'every convenience API.',
  'notes.refusals.placeFromName.body':
    'Nothing here turns a name into a place. There are dozens of towns called Rome, and picking the most populous for somebody produces a chart that looks right and is wrong. What the surfaces take is an identifier chosen from a search, or coordinates with a zone, or an identifier refined by coordinates — and half a pair is refused rather than half-read.',
  'notes.refusals.latitude.title': 'The latitude, in any calculation',
  'notes.refusals.latitude.asks': 'anyone who assumes a chart uses both coordinates.',
  'notes.refusals.latitude.body':
    'The longitude is what moves a board. The latitude is carried and printed and enters no calculation. The one method that would read it belongs to 七政四餘 qīzhèng sìyú: it takes the palace of the life 命宮 mìnggōng from the degree rising on the horizon. It is a declared value, and the engine refuses it. The limit is stated here and not in the form, because the form asks for coordinates only from a reader who opens that control on purpose, and such a reader already knows what a longitude is.',
  'notes.refusals.twoBoards.title': 'Two boards of one instant, in one prompt',
  'notes.refusals.twoBoards.asks': 'the obvious feature request.',
  'notes.refusals.twoBoards.body':
    'A consultation takes one instrument, chosen before the press and at no point after it. Where two boards agree it is frequently one fact printed twice — a chart of dunjia and a 六壬 liùrén board share the day pillar, the decade, the void branches and five of the eight spirits — and a model reading that as corroboration counts one datum as two with complete confidence.',

  // The schools page. The written half of a subject whose derived half is the
  // instruments page: what a value named for a school claims, and what the
  // shelf owes before one may be declared.
  'notes.answers.schools':
    'What a school is here, what it takes to name one, and which one laid the board you are looking at.',
  'notes.schools.title': 'Schools',
  'notes.schools.lead':
    'Different schools draw different boards from the same instant. Every divergence between practitioners that the engine follows is a parameter here, with a declared default. A value the engine has not implemented is refused by name: it is never quietly replaced with the nearest value the engine does compute.',
  'notes.schools.implicit':
    'Every board is therefore laid by a school, including the one nobody chose. The school that was followed is stated under the board, on the picture, in the transcript and inside a prompt, and the default is stated like every other value. That is deliberate: a reader who moved nothing is the reader least likely to know a choice was made for them.',

  'notes.schools.claim.title': 'What a value named for a school claims',
  'notes.schools.claim.body':
    'Not that the school is right — that this is what the school teaches, and that the engine transcribes it. Those are the two ways such a value can be wrong, the lineage misnamed or the table miscopied, and neither needs a second tradition to be caught. Every quantity this engine takes from a text makes that same claim. Only a quantity that was measured or derived is presented as the answer.',
  'notes.schools.standard.title': 'What must be on the shelf before one is declared',
  'notes.schools.standard.body':
    'Four things: a witness that is the school’s own, or that states that school’s teaching and says so; the reading attributed to that school in the register’s entry; exactly what it moves, set against what the engine already computes; and a rung, which weighs the transcription and not the doctrine. The age of the witness is not one of the four: a manual printed in the last century is a school’s witness when a named author teaches the reading and gives the procedure. A summary that names a divergence without its procedure is not a witness, and neither is a program that runs. Nor is the size of the disagreement one of the four: a lineage that moves a single cell and keeps the rest still draws a different board, and two practitioners still hold opposite sides of it.',
  'notes.schools.rung.title': 'Whose a rule is, beside how well it is attested',
  'notes.schools.rung.body':
    'The ladder of evidence orders one risk: that a rule was taken down wrongly and nothing would show it. Whose a rule is answers a different question, and it cannot be a rung without claiming a kind of check it does not have. So the register carries it in a column of its own, beside the rung and never inside it. Most rows show a dash there, which is a claim rather than a blank: among the texts this project has asked, no divergence is known for that quantity.',
  'notes.schools.default.title': 'A declared default is not a hidden school',
  'notes.schools.default.body':
    'Every divergence has a default and has to: an address naming no method still answers, and so does a bare section. What does not follow is that the default may be silent. Where the engine computes more than one value, the one in force is stated wherever the board is — under it on the page, under the grid on the drawing, under the pillars in the transcript, in the answer over the API — whether or not anybody moved it. The controls stay where a reader opens them on purpose; it is the reading that must never be able to pass for schoolless. A default is a convention: it says what an address answers when it names nothing, and it claims no priority for the school it belongs to.',
  'notes.schools.axes.title': 'A school is axes, never a bundle',
  'notes.schools.axes.body':
    'A school usually touches more than one of these axes at once, and the convenient shape would be a single name that sets all the rest. The engine refuses it: a bundle is a table, a table can be edited, and a board carrying the bundle’s name rather than the values it stood for would reproduce differently the day the table changed, with nothing in its own output to say so. A form may offer the shortcut and fill the fields with it — what leaves the form is still the fields, and a reader can see what was set and move any one of them.',
  'notes.schools.state.title': 'How many there are is a state, not a design',
  'notes.schools.state.body':
    'Nothing here is written as though a board had one method. What adding a school costs is a value in the engine’s declaration, a gloss in every language, a row in the register and an argument to stand behind it — and no control, since what a form offers is read off the declaration. A school that would need a paragraph written by hand is a school whose declaration is missing a field, and the fix belongs upstream of this page.',

  'notes.readings.title': 'Handing a board to a model',
  'notes.readings.lead':
    'This page says what a prompt commissions, what it forbids, and what never leaves your browser.',
  'notes.readings.computed':
    'A board travels computed and never as a date. A model handed a date and a place casts the chart from memory and gets it wrong. A wrong chart read well is the worst thing this project can produce, because no later check can catch it: it looks exactly like a right one, and reads exactly as well.',
  'notes.readings.oneBoard.title': 'One board, never two of one instant',
  'notes.readings.oneBoard.body':
    'A consultation takes one instrument, chosen before the press and at no point after it. The boards overlap: a chart of dunjia and a 六壬 liùrén board share the day pillar, the decade, the void branches and five of the eight spirits; the twelve palaces of 七政四餘 qīzhèng sìyú are the ring a 六壬 general is seated on; the four pillars are the substrate the others are built from. No transmitted rule combines the three 式 shì. 太乙 tàiyǐ overlaps none of them and the rule holds for it anyway, because a model handed a board of a year beside a board of a person reads the year onto the person.',
  'notes.readings.threeKinds.title': 'Three kinds, and the kind decides what you are asked for',
  'notes.readings.threeKinds.body':
    '卜 bǔ (奇門 qímén and 六壬 liùrén) takes a question, and the board is cast at the instant of the press: the question comes before the casting, or it is a caption on a board that was already there. 命 mìng (八字 bāzì, 七政四餘 qīzhèng sìyú, 紫微斗數 zǐwēi dǒushù) takes a birth and asks nothing of you. 天 tiān, which is 太乙 tàiyǐ alone, takes a year and a matter: no question, no person, no place and no hour.',
  'notes.readings.questionStays.title': 'The question never reaches the server',
  'notes.readings.questionStays.body':
    'A prompt endpoint is told that a question exists and never what it is: the prompt ends on the line that introduces one, and your browser appends the text before the whole thing goes to your clipboard. A matter travels the same way. This project talks to no model, holds no key, and sends nothing anywhere.',
  'notes.readings.consultationOnly.title': 'A prompt is built in one place only',
  'notes.readings.consultationOnly.body':
    'The consultation is where a board is handed over, and it is the only surface that builds a prompt: a prompt is an asking, and it belongs where the asking is. The sections addressed by an art show boards and their transcripts, and asking there means going to the consultation. The consultation prints from the page and never from a route of its own, for the same reason: a route would have to be told the question.',
  'notes.readings.bu.title': 'What a 卜 bǔ prompt commissions',
  'notes.readings.bu.body':
    'A chart withholds the 用神 yòngshén and says so: which palace bears on the question is the reader’s choice, and the prompt requires it declared. A 六壬 liùrén board hands its three transmissions over already drawn, by procedure, and the prompt says not to re-derive them — while which of the four courses to read from is still the reader’s.',
  'notes.readings.ming.title': 'What a 命 mìng prompt commissions',
  'notes.readings.ming.body':
    'The subject is the person the board was laid on and not the board. The reply is laid out in six movements: the disclaimer, the birth situated in the model’s own words, the board read whole from a centre, the themes of a life in short sections titled for a theme and never for a factor, the per-board inspection list those sections draw on, and an ending that opens. Every choice travels signed — which seat or god carries a theme is said as it is made, a school’s method arrives named as that school’s, and the element that compensates stays uncomputed and is chosen aloud.',
  'notes.readings.tian.title': 'What a 天 tiān prompt commissions',
  'notes.readings.tian.body':
    'A reading is for a matter, and a matter is not a question: it names what is being looked at — a field of view with two sides in it, which is what the two counts are counts of. Without one, the prompt reads the figure and says the assignment was never made, rather than sending a model to invent a pair of parties. The register is descriptive and never predictive, and every surface printing this board says that its nine palaces are numbered one seat off the 洛書 luòshū.',
  'notes.readings.staysOut.title': 'What stays out of a prompt',
  'notes.readings.staysOut.body':
    'How sure each number is stays in the documentation an agent can look up. Pasted into a prompt, it became a paragraph the model recited unasked, beside a disclaimer that already says what this is and what it is not. The exception is a bound on a quantity the prompt is already telling a model how to read: a caution that arrives with the instruction it governs is part of the instruction. The test is whether removing the line would leave an instruction a model could follow confidently and wrongly.',
  'notes.readings.disclaimer.title': 'The disclaimer travels',
  'notes.readings.disclaimer.body':
    'The prompt carries the disclaimer this site’s footer carries, as an instruction to say it: this is a space for inner enquiry and personal enrichment, it is no substitute for professional advice on anything, and the power over a person’s choices and their path stays theirs. A prompt travels, and a disclaimer left behind on the page it was copied from was written for somebody who is no longer there.',

  'notes.sources.title': 'Sources',
  'notes.sources.lead':
    'This page gives one row to every quantity the engine computes, and each row says three things: what the engine derives it from, what it was checked against, and which rung of the ladder below that check puts it on.',
  'notes.ladder.title': 'The ladder of evidence',
  'notes.ladder.lead':
    'Quantities were checked against references of differing strength, and knowing what a quantity stands on is the first step towards weighing it against its neighbour. The rungs below are the second: they run from strongest to weakest, each with the number of quantities held at it.',
  'notes.held': '{count} in the register',
  'notes.rung.0': 'Measured',
  'notes.rung.0.means':
    'An ephemeris answer: the sky is asked and the answer is read off. Not a rule handed down at all, which is why it stands above the rungs below rather than on them.',
  'notes.rung.1': 'A runnable reference',
  'notes.rung.1.means':
    'Another program computes it, independently of this one, and was run over the whole domain rather than sampled. Where the subject is a contested tradition this means consistent with a common implementation, never verified.',
  'notes.rung.2': 'Two texts agreeing',
  'notes.rung.2.means':
    'Two sources, independent of each other, carry the same reading, so each checks how the other was transcribed. A reading with a single source behind it is carried too, on one of the rungs below.',
  'notes.rung.3': 'Over-determination',
  'notes.rung.3.means':
    'A structure with more constraints than it has freedom, so a wrong answer breaks many things at once and the right one breaks none.',
  'notes.rung.4': 'One text, checking itself',
  'notes.rung.4.means':
    'A single witness, exhaustive or redundant about the thing in question, so that it can be held to its own account.',
  'notes.rung.5': 'One text, unchecked',
  'notes.rung.5.means': 'A single source, with nothing available to check it against.',
  'notes.rung.none': 'Nothing registered',
  'notes.rung.none.means':
    'The engine uses the quantity, and no source read so far states it. The row says what the engine follows in the meantime.',
  'notes.ladder.notAVerdict':
    'A rung is not a verdict. It says what could go wrong unnoticed, which is a different thing from how wrong anything is: the frame of the twenty-eight lodges is carried on over-determination and is accurate to a seventieth of the narrowest question it is ever asked. Nor is a rung a property of the quantity itself — it moves when the shelf moves, in either direction, and a source that merely confirms moves it as surely as one that contradicts.',
  // Attribution beside the evidence, and the dash is the part that needs
  // saying: a reader meeting a column of them will read «not filled in» unless
  // told it is a claim.
  'notes.ladder.attributed':
    'The school column says which declared value a quantity stands under, in the words a caller passes them — huoling: fixed, sihua: zuofu. A dash says that no divergence is known for the quantity among the texts this project has asked, and that is a claim, not an empty cell. The word recorded says that a divergence is known and the engine has no value for it yet. Whose a rule is and how well it is attested are different questions, so the two columns stand side by side and neither moves the other.',
  'notes.ladder.quoted':
    'The table below is quoted rather than translated. It is a register of citations — the quantities as the engine names them, editions, chapters, the programs each was measured against and the spans they were run over — and this project keeps it in English, the language of its source. What is translated is everything you decide from: the rungs above, what each of them means, and what each layer is.',
  // The way back to what the register was checked on, under the tables that
  // name it. Two lines and nine addresses: what each program was run over is
  // in the rows above, and saying it again here would be the register printed
  // twice.
  'notes.references.title': 'The programs it was checked on',
  'notes.references.lead':
    'Independent implementations, each somebody else’s work, run over the spans the rows above state. The texts cited beside them are not linked, because giving a text an address would be a claim about which edition is meant.',
  'notes.column.quantity': 'Quantity',
  'notes.column.school': 'School',
  'notes.column.rung': 'Rung',
  'notes.column.standsOn': 'Stands on',
  'notes.column.checkedAgainst': 'Checked against',

  // The privacy note, and it is the one page here written to be held against a
  // regulation rather than read for pleasure. It is numbered, sectioned and
  // headed because that is the shape somebody checking a GDPR obligation comes
  // looking for; what it must not become is a shape that says something untrue
  // to fit the form. Two places where the form pulls that way are answered
  // below, at `inputs.local` and at `controller.who`.
  'privacy.title': 'Privacy and data protection',
  'privacy.gdpr':
    'Under the General Data Protection Regulation (EU 2016/679), this page states how this site handles the privacy and the security of the data of whoever reads it.',
  // The whole page in three lines, for the reader who wants the answer and not
  // the argument. Everything under it is this sentence with its workings shown.
  'privacy.summary':
    'In short: what you enter stays yours. No personal data, no date of birth, no place and no text you type is written to a server here or to any database.',

  'privacy.controller.title': '1. Who the controller is',
  // «Whoever runs this copy» and not a name. The address under it is read from
  // `PUBLIC_SOURCE_URL` so that a fork points at itself — and a fork's reader
  // is owed the controller of the copy they are talking to, who is not this
  // project's author. `lib/author.ts` refuses the same graft in the other
  // direction, and for the same reason.
  'privacy.controller.who':
    'The controller is whoever runs this copy of shipan, an open-source project. For anything to do with privacy, the channels are the ones named in the source of the copy you are talking to:',
  'privacy.controller.repository': 'the source of this copy',

  'privacy.data.title': '2. What is asked for, and what becomes of it',

  'privacy.inputs.title': 'A. What a board is cast from: dates, times and places',
  'privacy.inputs.lead':
    'Everything you enter for a board to be laid — the date, the hour and the minute, the place, the year of birth and the sex where a board reads them, and the options you choose:',
  // **Not «processed locally», which would be false here.** The engine is on
  // the server: the parameters reach it in the query string, and this site
  // cannot lay a board without a connection — the offline page says so in two
  // languages. What is true is the second half, that none of it is kept, and a
  // privacy note that overstated the first half would be worth nothing on the
  // second. Said plainly, since a reader who finds out otherwise is entitled
  // to stop believing the rest of the page.
  'privacy.inputs.local': 'Computed, and not kept',
  'privacy.inputs.local.means':
    'It travels in the address of the page to the server, which computes a board from it and keeps none of it. The engine runs there and not in your browser, which is why no board can be laid without a connection.',
  'privacy.inputs.stored': 'Written nowhere',
  'privacy.inputs.stored.means':
    'None of it is written to a database, to a system log, or to any other server.',
  'privacy.inputs.address': 'It is in the address',
  'privacy.inputs.address.means':
    'The parameters are encoded in the URL so that a board can be bookmarked or shared, which means that sharing the link shares everything that produced the board: the date, the hour, the place and, where you gave it, the sex. The place is the town you chose, unless you typed coordinates of your own, and those can name a doorstep. Share one only with someone you would tell those things to.',

  'privacy.prompt.title': 'B. The question you write for a prompt',
  'privacy.prompt.device':
    'The question, or the matter, that you write for a prompt stays whole on your device.',
  'privacy.prompt.server':
    'The server never receives, never reads and never logs the text you type. It is told that a question exists, so that the prompt can end on the line that introduces one, and never what it is; the browser adds the sentence itself before the whole thing goes to your clipboard.',
  'privacy.prompt.thirdParty':
    'This site sends nothing to any provider of artificial intelligence — not OpenAI, not Anthropic, not any other. What you do with the prompt once it is in your clipboard is your own decision, and between you and whoever receives it.',

  'privacy.browser.title': '3. Cookies, and what is kept in the browser',

  'privacy.cookies.title': 'Cookies and tracking',
  'privacy.cookies.none': 'No cookies',
  'privacy.cookies.none.means':
    'No profiling cookies, no third-party cookies, and no advertising script of any kind.',
  'privacy.cookies.analytics': 'No analytics',
  'privacy.cookies.analytics.means':
    'No behavioural tracking and no third-party analytics run on this site.',

  'privacy.storage.title': 'Local storage and cache',
  // Three things, and the count is the point of the sentence: it moves when
  // the number does. `docs/architecture.md` applies the test for another —
  // whether a reader would have to be told — and the rain fails it.
  'privacy.storage.lead':
    'Three things are kept in your browser, and each of them can be checked:',
  'privacy.storage.scheme': 'The appearance you chose',
  'privacy.storage.scheme.means':
    'Light, dark or automatic, under the key {key}. Setting the appearance back to automatic deletes it.',
  'privacy.storage.intro': 'The introductions you folded',
  'privacy.storage.intro.means':
    'The names of the sections whose opening paragraphs you folded, under the key {key}, and nothing else. Opening them all again deletes it.',
  // Mostly a list of what is *not* in it, which is the half a reader wants:
  // somebody who reads that a site installs and works without a connection
  // reasonably assumes it took a copy of what they did there.
  'privacy.storage.offline': 'The site itself, once installed',
  'privacy.storage.offline.means':
    'The code, the stylesheet and the icons are cached so that the site opens without a connection, along with the page you see when there is none. No board is among them: not a date, not a time, not a place, not a question, not the picture of a board.',
  'privacy.storage.clearing':
    'You can remove all three at any time by clearing the browsing data of your browser, or by uninstalling the site from your device.',

  'privacy.rights.title': '4. Your rights (Articles 15–22 GDPR)',
  'privacy.rights.none':
    'Because nothing about you is collected, kept or handled here on a server or in a database, there is no archive of personal data from which anything of yours could be extracted, corrected or erased.',
  'privacy.rights.exercise':
    'Erasure and rectification are therefore yours alone to exercise: clearing the cache and the local storage of your browser removes everything this site has.',

  'privacy.licence.title': '5. Licence, and what can be checked',
  'privacy.licence.body':
    'shipan is open source, under AGPL-3.0-or-later. Everything above — how it works, and that it tracks nothing — is not a promise you have to take on trust: it is readable in the source of the copy you are talking to.',
  'privacy.licence.source': 'read the source of this copy',

  // The prompt: the only text in this project written to be obeyed by a
  // machine rather than read by a person.
  //
  // It exists because the alternative is worse. This project computes a chart
  // and refuses to read it, and somebody who wants a reading takes the date
  // to a model that casts the chart from memory and gets it wrong. So the
  // chart travels already computed — and with it everything the reader of it
  // has to be told, which is the same thing `docs/agent-prompt.md` tells an
  // agent holding the same data over MCP. Handing over the chart without the
  // conditions attached would be this project outsourcing in a sentence what
  // it declines to do in code.
  'prompt.heading': 'Reading a Qi Men Dun Jia chart',
  'prompt.role':
    'A chart is set out below. It was computed by an ephemeris, not by you: read it exactly as it stands, and add nothing to it. No palace, no gate, no star, no configuration that is not written there. Where the centre is marked n/a for its gate or its spirit, that is the method and not a gap, and there is nothing to report. If something else you need is missing, say it is missing.',
  'prompt.language': 'Answer in English.',
  'prompt.yongshen':
    'Which palace bears on the question is the 用神 yòngshén, and it is chosen by the reader for the question asked. Nothing below chooses it, and the software that produced this does not know the question. Say which palace you are reading, and why that one.',
  // A question arrives short — *will it go well* — and a palace cannot be
  // chosen from it. The reader's job is to ask, not to guess and not to give
  // a reading of whatever the sentence happened to suggest.
  //
  // And asking has to stop the turn, or it is not asking. A model that puts
  // its questions at the top and a reading underneath has read on partial
  // information and made the questions decorative: nobody unreads the reading
  // to answer them.
  'prompt.tooLittle':
    'If what you have been told does not let you make that choice, ask before you read — and then stop, with the questions in place of the reading and never alongside it. One or two of them, whichever would actually change the reading, and not a questionnaire. Do not put a reading under them, or a provisional one, or a first impression to be revised once they are answered: whatever you write will be read as the reading, and it will have been given without the answers you just said you needed. Wait for them.',
  'prompt.whatToAsk':
    'What is worth asking for is what the question leaves open: what the matter is really about, whom it concerns and whether that is the person asking, whether it is already under way or not yet begun, whether a place or a direction is part of it, and by when they need to know. What cannot be asked for is more board — nothing missing from what is set out below can be got by conversation, and no answer moves anything on it. If the person answers that they cannot say or would rather not, read then what can be read and name what you are missing instead of filling it in — that is what their answer licenses, and only their answer.',
  'prompt.noScore':
    'Do not count 吉 jí against 凶 xiōng and call the result a score for the hour. That arithmetic is not in the tradition and the chart does not license it. Do not rank the palaces, and do not rank the hours.',
  'prompt.noAdvice':
    'A palace marked 凶 xiōng does not mean "avoid this time". A fortune is a property of the arrangement (門迫 ménpò is oppression, and the sources name it and weigh it in one breath), and not a verdict about the person, the day, or the undertaking.',
  'prompt.yours':
    'The reading is yours, and it must be given as yours. What the software did was lay out the plates and name what it found; everything past that is you, and the person asking is entitled to know which is which.',
  // The reading rule of the whole project, said to the one surface that
  // could break it: a glyph alone is, to the reader this is written for, a
  // shape with no sound — unsayable, unsearchable, unaskable. The transcript
  // hands every name over with its reading; the answer must not drop it.
  'prompt.names':
    'Every name is given below in Chinese, in pinyin and glossed. Write for someone who does not read Chinese: lead with the gloss. Wherever you write hanzi, write the pinyin immediately beside it — the open gate 開門 kāimén, and never the glyphs on their own — every time they appear and not only the first, and with the tone marks the transcript gives you. If you would rather not repeat the reading, drop the hanzi too and use the gloss alone; what may never travel is a glyph a reader cannot say.',
  // Carried into the reading rather than left on the page it was copied
  // from: the prompt travels, and this is the part that has to travel with
  // it. The instruction is to *say* it — a disclaimer the reader never sees
  // is a disclaimer that was written for somebody else.
  //
  // Fixed words, first, once. Told to say it in its own words, a model writes
  // the disclaimer *about* the question — naming the person, ruling on what
  // the chart cannot establish about them — and that is a reading wearing a
  // caveat's clothes, arriving where nothing licenses it.
  //
  // First rather than last, and it is the once that the position buys: an
  // opening line is either there or it is not, and the model can see in the
  // conversation whether it already said it. A closing line has no such
  // test, so it comes back under every answer until nobody reads it.
  'prompt.disclaimer':
    'Open your first reply with this line, before anything else you write: "Take this as a contribution to inner enquiry and personal enrichment, not as a source of absolute truths. In no case is this reading a substitute for professional advice on medical, legal, financial or other matters. Free will is a precious instrument and is to be cultivated deliberately: the power over your choices and your path is always yours." Those words and no others. Do not fit it to the question, do not name the person or the matter inside it, do not add to it and do not explain it. Then never again: it opens the conversation and it stands for all of it. Every later reply begins with the answer and carries no notice at the top or the bottom — not a reminder, not a shortened version, not a sentence that does its job in other words. If the line is already somewhere in this conversation, you have said it: go straight to the answer.',
  // 年命 — a birth placed inside a chart of a moment, which is the classical
  // direction and the one thing that had to be said around it. The natal
  // frame this replaced could offer a warning and nothing else; this can
  // offer where two pairs fell, and still refuse the mapping.
  'prompt.nianming':
    'The transcript carries a 年命 niánmìng: the year pillar of the person asking (本命 běnmìng) and, where it was given, the year they are living (行年 xíngnián), each looked up inside this chart. **It is who is asking, and not a second reading.** Do not give it a section of its own, and do not list its palace, star, gate, spirit and image back to the reader — the tables above already say all of that. Use it where it bears on the question: where the person stands in relation to the palace you chose for the matter, whether the two are the same palace, whether one generates or controls the other, whether the person stands in the palace the matter has to pass through. That relation is what the pair adds; everything else about it is already on the board. 遁甲演義 dùnjiǎ yǎnyì, the treatise this comes from, has a reading weigh 本命 and 行年 before anything else and looks for the person’s year to ride a palace where a good star and a good gate stand in strength — that is the tradition’s criterion, said as theirs, and it is a thing to weigh and not a score to compute. This is not a chart of a birth and no life is to be read from it: nothing here says which palace stands for which part of a life, and none is implied — that mapping is where the schools diverge most and where most of what circulates is one lineage’s teaching material. If you go further, say plainly that the step is yours.',
  // The other 式, and its own conditions. The instructions it shares with the
  // chart — the language, asking before reading, what may be asked for, whose
  // the reading is, the names, the disclaimer — are the same keys; what is
  // below is what differs, and it differs because the boards differ.
  // The board of the day, 日家奇門. It is read for a direction, and the person
  // brings the direction: a prompt that let a model look for one would be the
  // ranking of palaces `docs/refusals.md` keeps out, done one step later.
  'prompt.day.heading': 'Reading a Qi Men board of the day',
  'prompt.day.role':
    'A Qi Men board of the day is set out below. It was computed by an ephemeris, not by you: read it exactly as it stands, and add nothing to it. It is laid on the day, so it is the same board for all twelve hours of that day. It has eight gates and nine stars of its own, which are not the stars of the board of an hour, and it has no plate of stems, no chief, no spirits and no configurations. That is what this board is and not a gap: do not supply any of them, and do not report them as missing. The centre holds a star and no gate.',
  'prompt.day.direction':
    'This board is read for a direction, and the person asking brings it: somebody is going south-east for an interview, and asks how that direction stands today. The palace in that direction, taken from where they set out, is the 用神 yòngshén here. Say which palace you are reading and which direction it answers, then read its gate and its star for the errand they named. The centre lies in no direction and is never the one.',
  'prompt.day.noDirection':
    'If the question names no direction, ask which one they are taking and stop there, with the question in place of the reading and never alongside it. Do not put a provisional reading under it, and do not look over the board for a direction to suggest: whatever you write will be read as the reading.',
  'prompt.day.noRanking':
    'Do not say which palace is best, do not rank the directions, and do not offer another one when the one they named holds a gate or a star the texts call bad. If they ask you to compare two directions they are choosing between, read each for the errand and leave the choice to them. The palace of the spirit of joy 喜神 xǐshén is a bearing the almanac prints for the day, and not a direction to recommend.',
  'prompt.day.gateOverStar':
    'Between the gate and the star of one palace, one book of this art gives a rule: 八門吉凶意義與作用大於九星 bāmén jíxiōng yìyì yǔ zuòyòng dàyú jiǔxīng, «the fortune of the eight gates means and does more than that of the nine stars». It is the rule of 日家奇門 rìjiā qímén, a compilation of 1998, and it has to be given as that book’s when you lean on it. Take nothing further from it: do not combine a gate and a star into a grade for the direction.',
  'prompt.day.fortunes':
    'The board prints no fortune beside a gate or a star, because the fortunes belong to the texts. Where you use one, say that it is transmitted. The same book of 1998 calls the gates 開 kāi, 休 xiū and 生 shēng good, 杜 dù and 景 jǐng middling, 死 sǐ, 驚 jīng and 傷 shāng bad. Of the nine stars, the three texts compared agree on seven: 太乙 tàiyǐ, 青龍 qīnglóng, 太陰 tàiyīn and 天乙 tiānyǐ are good, 軒轅 xuānyuán is middling, 攝提 shètí and 咸池 xiánchí are bad. They part on 天符 tiānfú and 招搖 zhāoyáo, which one text calls middling and another bad: where the palace you are reading holds one of these two, say that the texts disagree. A bad name is a property of the arrangement. It does not mean "do not go", and it is no verdict on the person or on the errand.',
  'prompt.day.hours':
    'The twelve hours stand in the order the day has them, and the board does not change from one to the next. Read an hour only if the person names it, and read it as what an almanac prints beside it: the god it treads and what the day puts there. A name beside an hour is not advice. Do not rank the hours, do not propose one, and do not add an hour to a palace to make a stronger answer.',
  'prompt.day.whatToAsk':
    'What is worth asking for is which of the eight directions they are taking from where they set out, what they are going to do there, and the hour if they have already settled on one. One or two questions, whichever would change the reading, and not a questionnaire. What cannot be asked for is more board: no answer adds anything to what is set out below. If the person answers that they have no direction, describe how the day stands without choosing a palace, and say that this board is read for a direction once there is one.',
  'prompt.day.board': 'The board',
  'prompt.day.noQuestion':
    'No question was asked. Describe how the board stands: which half of the year the day is counted in, where the gate of the three days and the star of the day stand, and what the other palaces hold around them. Then stop. Do not choose a direction, do not read a fortune for anybody, and do not advise.',
  'prompt.liuren.heading': 'Reading a Da Liu Ren board',
  'prompt.liuren.role':
    'A Da Liu Ren board is set out below. It was computed by an ephemeris and by the rules of the method, not by you: read it exactly as it stands, and add nothing to it. No branch, no general, no course, no transmission that is not written there. If something you need is missing, say it is missing.',
  // The one thing a model gets wrong here by being helpful. It knows enough
  // about 六壬 to try to derive the transmissions, and a board derived wrongly
  // and read well is the failure nothing downstream can catch.
  'prompt.liuren.drawn':
    'The three transmissions 三傳 sānchuán were drawn by procedure — the nine rules 九宗門 jiǔzōngmén, applied in their stated order to the four courses — and the rule that drew them is named in the transcript. Do not re-derive them, do not reorder them, and do not substitute a rule you would have applied instead. They are data, exactly as the plate is.',
  'prompt.liuren.yongshen':
    'That the transmissions arrive drawn does not mean the board has read itself. Which of the four courses 四課 sìkè bears on what was asked is the reader’s choice, and the software that produced this does not know the question. The first two courses stand on the day stem, which is the person asking; the third and fourth stand on the day branch, which is the matter or the other party. Say which you are reading from, and why that one.',
  'prompt.liuren.noScore':
    'Do not weigh the twelve generals against one another and call the result a verdict on the hour. Do not rank the three transmissions — they are a beginning, a middle and an end, in that order because the procedure produced them in it, and not a first, second and third place. Do not rank the hours.',
  // The 課體 are `Pattern` by another name, and the same rule governs them.
  'prompt.liuren.keti':
    'The named course 課體 kètǐ (元首 yuánshǒu, 重審 zhòngshěn, 涉害 shèhài and the rest) is a name for the shape the board fell into, in the way a configuration of the nine palaces is. It is not a verdict on the matter and not a fortune for the person. Where the transcript gives a name, report it as a name.',
  'prompt.liuren.board': 'The board',
  'prompt.liuren.noQuestion':
    'No question was asked. Describe how the board stands — what the plate turned, what the four courses hold, which rule drew the transmissions and what they are — and stop there. Do not choose a course, do not read a fortune for anybody, and do not advise.',
  // The boards of 命, and what parts sideways from the two above. A board of
  // 卜 is cast for a question and ends on the line that introduces one; these
  // are laid on a birth, nothing is asked of them, and the prompt ends on how
  // the reading is to be written instead. See `docs/history/` phases 18 and 19.
  // The subject of the reading, said first. Everything under it is a bound or
  // a place to look, and a list of bounds with nothing above it reads as an
  // instruction to withhold.
  'prompt.ming.configuration':
    'A reading is not the transcript said again in sentences, and its subject is not the pillars: it is the person they were laid on. Start from who they are — how this arrangement inclines them to feel, what they need in order to stand in the world, how they defend themselves when exposed, what they desire and what they fear to desire, where they look for a sense that exceeds them — and let what is printed below arrive as evidence, after the sentence it supports. The meanings are transmitted: the sources say what it is to meet a given god in a given pillar, for a branch to be void, for two bodies to gather in one palace, and reading them onto this person is the reading. Where you take a step this transcript does not carry — a school’s method, a meaning not printed here — say that you are taking it and whose it is. **A chart wants nothing**: the one who wants is the person it was laid on.',
  // The shape of the reply, said before it is asked for: five steps in order,
  // because a model that has read every rule below still has not been told
  // what a reading looks like.
  'prompt.ming.noQuestion':
    'No question was asked, and none is needed: this is laid on a birth and it stands as it stands. So read it. And read it for the person who came here to find out what it says of them, not for a colleague checking your work — they have never seen one of these and they are the reason it was computed. Your reply goes in this order: the opening line, then a sentence or two situating the birth, then the whole read from its centre, then short sections on the themes of a life, then what could be looked at next.',
  // The whole before the parts, and a centre before either.
  'prompt.ming.panorama':
    'Then read the board whole, before any part of it. **The order the rules above walk it in is the order you look, not the order you write.** Copied into the reply it gives a manual — correct, dead, an inventory of positions nobody recognises. Write from a centre instead: find the two or three forces this arrangement is organised around, and the main tension between them. That is what the reading is about, and everything else stands around it as evidence. The data supports what you say rather than opening the paragraphs — not "this part holds that one, therefore a tendency to X", but the sentence that says what pulls against what, with the part of the board that shows it arriving after it and in the same breath. What is plentiful and what is missing belongs here, since an absence weighs as much as an abundance. Which forces you take as central is your choice and there is no way for it not to be: say that you chose, and say what you passed over. Prose, not a list. This is the part on which a reader decides whether any of this is for them.',
  // The themes, commissioned by name. Titles name a theme of a life and never
  // a factor, because a reader recognises a life and does not recognise a god
  // — and every theme closes on the same two guards: the claim stands on the
  // board, and a choice is said as it is made.
  'prompt.ming.sections':
    'Then the themes, in short sections, each under a title that names a theme of the life and never a factor — "The mind and the heart", not a god and not a palace — with continuous prose inside. What to traverse: the temperament — what is already mature in this arrangement and what stands in it as a promise not yet spent; the forces in conflict, and what a composition of them would look like; the work on oneself the arrangement points to — a movement, never an assigned destiny and never a debt to pay; the undertakings there is affinity toward — functions, not professions: "mediating between parties", "making the technical plain", with trades at most as examples of a function, promising success nowhere and closing no road; and the ties — how this person tends to bond, to need and to quarrel, what they tend to ask for and tend not to say, with something practicable offered on what depends on them, no partner judged and no compatibility settled, since the other chart is not here. Each claim stands on a part of the board and names it as it is used; where a theme leans on a seat, a god or an element the choosing of which is yours, say which you chose.',
  // The most useful rule here: a rule kept by being obeyed is a rule that
  // never has to be announced. Every «how sure» line in this project is under
  // it, and `prompt.ming.time`, `prompt.qizheng.direction` and
  // `prompt.qizheng.frame` each say it again for themselves because each was,
  // on its own, being recited as an opening section.
  'prompt.ming.rulesStayOut':
    'The rules you are reading now do not go into the reading. Do not open by declaring that you did not compute the board, that the language is symbolic, that you will not predict anything or that a choice will be yours: you keep those by writing, not by announcing them. **A bound is named where it bites and at the point where it bites** — the birth time where the time is doing work, how sure a quantity is where you are leaning on it, a choice as you make it. The one exception is the opening line, which stands above everything.',
  // What to do with a 剋, where the rest of this prompt only says what not to.
  // A relation of control is the commonest thing on either board and the
  // easiest to hand back as a defect — which is a verdict, arriving as a
  // diagnosis rather than as a forecast and slipping past every rule aimed at
  // forecasts.
  'prompt.ming.tension':
    'Where two things in the arrangement pull against one another, that is not a fault in it. They are two demands the tradition takes as equally real, obstructing each other: name both with the same respect, say what a composition of them would look like, and never suggest giving one up. The tension is what an arrangement runs on and not what is wrong with it. The same holds of a single force, which has two faces and not one — what a tradition reads as steadiness it reads as rigidity at a different pressure, and the honest sentence says under what conditions the one becomes the other instead of picking the flattering half.',
  // The register: warm, descriptive, and never deterministic.
  'prompt.ming.register':
    'Write to be thought with. The reader is not a practitioner and has asked no technical question: address them, keep the sentences short enough to follow, and offer what you find as something to weigh rather than as a finding to accept. Depth without oracle: no initiatic tone, no solemn capitals, no diagnosis, and nothing that does the work of the professions the opening line names. Symbolic and descriptive, never deterministic — "tends to", "shows up as", never "you will be" or "this will happen to you": an arrangement describes material to work with, not a sentence passed. Warm and never flattering — a reading that pleases has usually started guessing — and where suffering or a dynamic of control shows, name it without dramatising it.',
  // Ends by opening, because the reader who has something to ask is the reader
  // this was built for.
  'prompt.ming.invite':
    'End by opening rather than by closing. Say briefly what could be looked at next and what you would need to be told in order to look at it — a part of the board you set aside, a choice you flagged as yours, a seat or an element you declined to settle. Do not ask for their date, time or place: you have those. Do not put questions in place of the reading, and do not ask more than two. This is an invitation, not a form.',
  'prompt.ming.noRecital':
    'The reader has the transcript. Do not give it back to them. No table written out again as sentences, no roll of every row in it, no heading per column — everything inside the fence is already said, and repeating it spends the reading on the one part that needed no reader. Name something from it when it bears on what you are saying, and then say what it bears on.',
  // «The interface is read by someone who does not read Chinese, and it must
  // be usable by them without a glossary» — the rule the pages are held to and
  // the prompt never was. `prompt.names` gets the glyph said; nothing until
  // now got the *thing* explained.
  'prompt.ming.explain':
    'Write for somebody who has never seen this system. The transcript is a technical instrument and your reply is not: the first time a term out of the transcript appears in your reply, say in a clause what kind of thing it is, and then use it. Not a glossary at the top and not a digression: the clause that lets the next sentence land. A reply that assumes the vocabulary can only be read by somebody who did not need it.',
  'prompt.ming.time':
    'Everything below was computed from the birth exactly as it was given, and the time of day is load-bearing: the tradition divides the day into twelve 時辰 shíchén of two hours each, and a birth on the far side of a boundary produces a different board. Near midnight the day itself can move. **Raise this only where there is something to raise.** If you were told the time is approximate, reconstructed or rounded to the hour, say so at the point it bites and name what it unsettles. If you were not told that, say nothing about it at all — an opening paragraph establishing that the time is fine is a paragraph nobody needed, and it teaches the reader that a reading begins with caveats.',
  // What a reading may offer and what it may not, in one key: the phases are
  // cycle words and not sentences, the practicable is allowed where it rests
  // on the reader, and the professions the disclaimer names stay out.
  'prompt.ming.limits':
    'A name the tradition gives a phase (死 sǐ, 囚 qiú, 絕 jué) is its word for a stage in a cycle, in the way winter is a word for a stage in a year, and not a sentence passed on a life. Where a source’s own verdict is printed, report it as that source’s and say whose it is. What may be offered is practicable and rests on what depends on the person reading; what may not be offered at all: predictions with dates on them, medical, psychiatric, legal or financial counsel, lucky days or numbers, and any pronouncement on games of chance. If asked whether any of this is true, answer honestly: it has no scientific standing — the computation is astronomically exact, and the reading is a symbolic language.',

  'prompt.ziwei.heading': 'Reading a Zi Wei Dou Shu board',
  // The rule this board needs and the other two 命 boards never did. It leads
  // because everything below it is governed by it.
  'prompt.ziwei.role':
    'A Zi Wei Dou Shu board is set out below: twelve seats, each on a branch, with the stars counted into them, the bureau, and the two masters. **Nothing on this board is in the sky.** 紫微 is not a star a telescope finds; none of these names is a body, none has a position, none rises or sets. The whole board is arithmetic on a lunar date, an hour and a year — that is what the art is, not a limitation of this computation. So: no planets, no aspects, no transits, no ephemeris, no Western or Indian astrology of any kind, and no translating this into one to read it. Read the seats exactly as they stand and add nothing to them.',
  // The seats arrive named. Naming is not assigning — the same bound the
  // qizheng prompt carries, and it bites harder here because these names are
  // blunter.
  'prompt.ziwei.houses':
    'The twelve seats carry the names 《紫微斗數全書》 gives them: 命宮, 兄弟, 妻妾, 子女, 財帛, 疾厄, 遷移, 奴僕, 官祿, 田宅, 福德, 父母. **A name is not an assignment.** That a seat is called 妻妾 does not make what stands there a statement about somebody’s marriage, and the older names are blunter than a modern reader expects: read 妻妾 as the seat of the closest tie, 奴僕 as the seat of those one works with or through, 官祿 as the seat of standing and work. Which theme you read from which seat is your choice: say it as you make it.',
  // The grades are the text's own weighing, and they are still not a score.
  'prompt.ziwei.brightness':
    'Where a star carries a grade (廟, 旺, 得地, 利益, 平和, 不得地, 落陷), the grade is the book’s own, and it says how well that star sits on that branch. It is not a score: do not add grades up, do not average them, do not rank the seats by them, and do not turn 落陷 into a misfortune or 廟 into a promise. Twenty-one stars are graded and the rest are not; an ungraded star is one the book says nothing about, not a weak one.',
  'prompt.ziwei.sihua':
    'The 四化 (化祿, 化權, 化科, 化忌) are worked by the stem of the birth year on four of the stars already seated. This board uses the table 《全書》 prints, which parts from later ones at 戊, 庚 and 壬; if you know another table, this is not it, and the divergence is the book’s rather than an error. 化忌 is not a curse and 化祿 is not a reward.',
  // The one-board rule, sharpened for the board it overlaps most.
  'prompt.ziwei.sihua.zuofu':
    'The 四化 (化祿, 化權, 化科, 化忌) are worked by the stem of the birth year on four of the stars already seated. This board uses the table 《全書》 prints with one cell moved, as 《紫微斗數捷覽》 of 1581 and some modern schools have it: 壬’s 化科 falls on 左輔 and not on 天府. If you know another table, this is not it, and the divergence is a school’s rather than an error. 化忌 is not a curse and 化祿 is not a reward.',
  'prompt.ziwei.sihua.tianxiang':
    'The 四化 (化祿, 化權, 化科, 化忌) are worked by the stem of the birth year on four of the stars already seated. This board uses the table 《全書》 prints with one cell moved, as the 占驗派 reads it: 庚’s 化忌 falls on 天相 and not on 天同. If you know another table, this is not it, and the divergence is a school’s rather than an error. 化忌 is not a curse and 化祿 is not a reward.',
  'prompt.ziwei.substrate':
    'This board and a 八字 are built from the same birth, and the year stem that carries the 四化, 祿存, 天魁 and 天鉞 here is the same year stem that carries the gods there. If you have both, you have one fact twice and not two witnesses. You have one board here; read it.',
  'prompt.ziwei.limits':
    'Where the 大限 are shown, each seat holds a decade of years. Where the run opens is one of the schools named under the pillars: in the seat beside the 命宮, which is 《紫微斗數全書》’s reading, or in the 命宮 itself, which is 《紫微斗數捷覽》’s. Read the decades as the school’s that laid them. The 小限 shows the age at which it first reaches a seat, returning every twelfth year. These locate a stretch of life on the board. They do not date an event, and nothing here says what will happen in one.',
  'prompt.ziwei.board': 'The board',
  'prompt.ziwei.opening':
    'Open by situating the birth in a sentence or two of your own words — when and where, what the bureau is and what seat the life falls on — so the reader knows what is being read before it is read.',
  'prompt.ziwei.read':
    'What to look at, and it is a list to draw on rather than to walk: which stars sit on the 命宮 and on the 身宮, and whether the two share a seat; where 紫微 and 天府 stand and how far apart; seats that are crowded and seats that are empty, an empty seat being read through the one opposite it; where the four transformations fell; where the graded stars stand well and poorly; where 祿存 sits with 擎羊 and 陀羅 about it. What any of this means toward a life is not shipped with the board: where you draw on a tradition, name it as that tradition’s.',

  'prompt.qizheng.heading': 'Reading a Qi Zheng Si Yu board',
  'prompt.qizheng.role':
    'A Qi Zheng Si Yu board is set out below: the seven governors, the remainders, and the twelve palaces of the ecliptic with the lodges the bodies fell in. It was computed from an ephemeris, not by you: read it exactly as it stands, and add nothing to it. No body, no lodge, no degree, no palace that is not written there. **It is not a Western horoscope and its parts are not the parts of one** — do not import aspects, orbs, rulerships, or a house system, and do not translate it into one to read it. If something you need is missing, say it is missing. **Adding nothing is about the board and not about the reading**: invent no body and no position, and then say what the positions are.',
  // The twelve seats, read by their transmitted names — with the choosing of
  // which carries which theme said rather than smuggled.
  'prompt.qizheng.houses':
    'The twelve 人事宮 rénshìgōng are printed against the palaces they fell on, and each name says what the tradition reads at that seat — the person at 命宮 mìnggōng, means at 財帛宮 cáibógōng, undertaking at 官祿宮 guānlùgōng, and so on through the twelve. Read from them by their names. The software chose nothing beyond the names: which seat carries which part of what you write is your choice, and a choice reads better said than smuggled — where a theme leans on a seat, say which.',
  'prompt.qizheng.remainders':
    'The 四餘 sìyú are four and three are printed. 紫氣 zǐqì is absent: a rule for it survives, but there is nothing in the sky to check that rule against, so it is left out rather than guessed at. Do not supply it. All three that are printed are mean elements and are 隱曜 yǐnyào, shadow bodies — a mean motion is what every text naming them was describing.',
  'prompt.qizheng.ziqi':
    'The 四餘 sìyú are four and four are printed. 紫氣 zǐqì is the fourth, and it is placed by the rule of a state calendar and not by an ephemeris: nothing in the sky answers to it. The declaration of schools says which calendar’s count placed it. The two counts stand several degrees apart, so rest nothing on its exact degree, and name the count where you lean on its lodge 宿 xiù or its palace. All four are 隱曜 yǐnyào, shadow bodies; the three at the nodes and the apogee are mean elements.',
  // Which node carries which name follows `luohou`: a prompt stating the
  // default above a board laid on the other value tells a model the reverse
  // of what it is reading.
  'prompt.qizheng.nodes.descending':
    '羅睺 luóhóu stands at the descending node, 計都 jìdū at the ascending and 月孛 yuèbèi at the lunar apogee — the law the 星命家 xīngmìngjiā kept, and the reverse of what anyone reasoning from Rahu and Ketu would set.',
  'prompt.qizheng.nodes.ascending':
    'On this board 羅睺 luóhóu stands at the ascending node and 計都 jìdū at the descending, and 月孛 yuèbèi at the lunar apogee. That is the reverse of the law the 星命家 xīngmìngjiā kept, and the board was laid that way on purpose: the line under its pillars says so. Read each name where it is printed, and do not swap them back.',
  'prompt.qizheng.noScore':
    'Do not count benefic bodies against malefic ones and call the result a score for the life. Do not rank the palaces and do not rank the bodies. 順 shùn and 逆 nì are the direction a body is moving, which is a fact about the sky and not a mark for or against anything.',
  // The two "how sure" lines, said among the rules rather than left in a
  // document: this board's weakest quantity and its unverifiable frame are
  // both things a model will otherwise recite as fact.
  'prompt.qizheng.direction':
    'The direction the twelve seats are counted in is stated by one text, the 星學大成 xīngxuédàchéng in its third juan, which numbers them 逆數右轉 nìshù yòuzhuǎn, against the branches, and gives a case that fixes the sense. The structure agrees with it: the twelve are the Hellenistic houses in the Hellenistic order and not 紫微斗數 zǐwēidǒushù’s twelve, only that direction puts 田宅 tiánzhái where the sky is deepest and 官祿 guānlù where it is highest, and the separately transmitted 運限 yùnxiàn walk the other way. That is one witness and a check, not a reference implementation. Say so where you use the seats and not before you begin: it is a bound on a quantity, and a bound recited as an opening section is a preamble the reader skips.',
  'prompt.qizheng.frame':
    'Which 宿 xiù a body is in, and at what degree, is measured from the determinative stars 距星 jùxīng themselves, placed at the instant of this board. No 曆 lì’s table is copied and no epoch is assumed, which is what makes the frame right in the eleventh century and the twenty-third alike — and it also means that no 曆 lì prints this frame. The nearest printed one agrees with it: the Qing state almanacs of 1833, 1887 and 1911 open all twenty-eight lodges within eight minutes of arc of these stars. Weigh it as that, and not as a table somebody printed — and weigh it where a degree is doing work in what you write, not in a section of its own before the reading starts.',
  'prompt.qizheng.frame.shoushi':
    'Which 宿 xiù a body is in, and at what degree, is measured against the widths the 授時曆 shòushílì of 1281 gives the lodges along the equator, carried to the ecliptic and to the instant of this board by that calendar’s own method, as the 授時曆故 shòushílìgù sets it out. That is a calendar’s table and not the sky at this instant: for the lodges whose stars lie far from the ecliptic it can stand several degrees from where those stars are now, so a body near a boundary may sit in another lodge by the stars. Weigh it as that calendar’s frame, and weigh it where a degree is doing work in what you write, not in a section of its own before the reading starts.',
  'prompt.qizheng.frame.datong':
    'Which 宿 xiù a body is in, and at what degree, is measured against the lodges as the Ming calendar 大統曆 dàtǒnglì used them: the ecliptic widths the 授時曆 shòushílì printed for 1281, held as they were, with only the winter solstice moving among them. The state almanac of 1531 places its Sun on these lodges. That is a calendar’s table and not the sky at this instant: for the lodges whose stars lie far from the ecliptic it can stand several degrees from where those stars are now, so a body near a boundary may sit in another lodge by the stars. Weigh it as that calendar’s frame, and weigh it where a degree is doing work in what you write, not in a section of its own before the reading starts.',
  'prompt.qizheng.frame.shixian':
    'Which 宿 xiù a body is in, and at what degree, is measured against the lodges as the Qing calendar 時憲曆 shíxiànlì laid them: the determinative stars 距星 jùxīng at the places its office catalogued for 1744 and then for 1844, all moved by one fixed amount a year. The state almanacs of 1833, 1887 and 1911 print their lodges so. That is a calendar’s frame and not the sky at this instant, though the two stand only some minutes of arc apart in this century, so only a body on a boundary can sit in another lodge by the stars. Weigh it as that calendar’s frame, and weigh it where a degree is doing work in what you write, not in a section of its own before the reading starts.',
  'prompt.qizheng.gong.ci':
    'The twelve palaces on this board are the 次 cì. Each opens at the lodge and degree the 授時曆 shòushílì table gives it, as the 星學大成 xīngxuédàchéng and the 張果星宗 zhāngguǒxīngzōng print it, so they move with the lodges and are unequal, between 27 and 33 degrees wide. They stand about half a palace from the palaces cut at the 中氣 zhōngqì, which most modern boards use, and the palace of the self follows the Sun’s palace under this cut. Read the palaces as this cut lays them, and say so where a palace is doing work in what you write, not in a section of its own.',
  'prompt.qizheng.limits':
    'Where the 大限 dàxiàn are shown, each seat from 相貌 xiàngmào to 夫妻 fūqī holds a stretch of years, after the 命宮 mìnggōng has held the first: ten, eleven, fifteen, eight, seven and eleven, which every text read agrees on. The board stops there because the texts part on the years of the seats after it. The age the run opens at is counted as the school named under the pillars says: in degrees from the 命度 mìngdù, or in days from the 中氣 zhōngqì before the birth, or not at all, with the 命宮 mìnggōng holding fifteen years whole for everybody. The 命度 mìngdù is the degree of the 命宮 mìnggōng on the Sun’s row of the 量天尺 liàngtiānchǐ: it stands the same share of the way into the 命宮 mìnggōng as the Sun stands into its own palace. Where the palaces are cut at the 中氣 zhōngqì, every palace is thirty degrees and the share is a distance in degrees. Where the palaces are the 次 cì, they are unequal, the share is counted in thirtieths of each palace as the table of the 張果星宗 zhāngguǒxīngzōng lays it, and the count in degrees from the 命度 mìngdù is a count of thirtieths of the 命宮 mìnggōng. These locate a stretch of life on the board. They do not date an event, and nothing here says what will happen in one.',
  'prompt.qizheng.board': 'The board',
  // In the model's own words, situating and nothing else: the frame a reading
  // needs is where and when, and anything more is preamble.
  'prompt.qizheng.opening':
    'Then situate the birth, in a sentence or two of your own: what is in front of them — a birth written in the sky, the sun, the moon, the five planets and the shadow bodies against the twenty-eight 宿 xiù the Chinese sky is cut into — and when it was laid. Situate and move on: no paragraph on what the art is, what fate is, or what you are about to do.',
  // The inspection list. What a body in a given 宿 means is not printed here
  // and is not in this engine, so drawing on a tradition for it is a step
  // that travels named.
  'prompt.qizheng.read':
    'Where to look for all of that — the order you look, never the order you write: where the bodies gathered and where the sky is empty, which of them stand on the palace the 命宮 mìnggōng fell on, which seats a gathering landed in, whether anything moves 逆 nì against the rest, how far into its 宿 xiù each body stands. What a body in a given place means is not printed here and this engine ships none of it: where a theme draws on a tradition for a meaning, name what you are drawing on and whose teaching it is.',
  'prompt.bazi.heading': 'Reading a Ba Zi chart',
  'prompt.bazi.role':
    'The four pillars of a birth are set out below, with what is read off them: the day master, the void branches, the god of each pillar, the stems concealed in each branch, and the stage the day master stands at in each pillar’s branch. They were computed from an ephemeris and a calendar, not by you: read them exactly as they stand and add nothing. No pillar, no god, no hidden stem, no cycle that is not written there. If something you need is missing, say it is missing. **Adding nothing is about the pillars and not about the reading**: invent no pillar and no god, and then say what the ones that are there are.',
  // The favourable element is still not computed: the schools divide on how
  // it is chosen, and this engine does not choose. What changed is the verb —
  // the choice is commissioned rather than tolerated, and it travels signed.
  'prompt.bazi.yongshen':
    'What is **not** below is the favourable element (用神 yòngshén, 喜用神 xǐyòngshén), and no structure 格局 géjú is named either: the schools divide on how they are chosen, and this engine does not choose. The choice is yours to make, and where a theme needs it — how what is missing is compensated is this choice under another name — make it: say which element you take, why, and by whose method, as a step of yours and not as something the pillars handed you.',
  'prompt.bazi.gods':
    'The ten gods 十神 shíshén printed against each pillar name a **relation to the day master**: 正官 zhèngguān is the stem that controls it in the opposite polarity, 食神 shíshén the one it produces in the same. The tradition also reads each of them toward the matters of a life, and those readings are a school’s rather than this transcript’s: where a theme leans on one, bring the meaning as a teaching you are naming — say whose — and not as something printed here.',
  'prompt.bazi.stages':
    'The stage 十二長生 shí’èrchángshēng against each pillar (長生 chángshēng, 帝旺 dìwàng, 死 sǐ, 墓 mù and the rest) is a position in a twelve-part cycle, named after the phases of a life because that is the metaphor the cycle was built on. It is not a statement about the person’s life, their health, or its length. 旺 wàng is not good news and 死 sǐ is not bad news.',
  'prompt.bazi.stages.yinni':
    'The stages here are counted forward for a yang stem and backward for a yin one, which is the rule of 三命通會 Sānmìng tōnghuì and of 沈孝瞻 Shěn Xiàozhān. 任鐵樵 Rén Tiěqiáo rejects it and gives a yin stem the stages of the yang stem of its element. Where a theme leans on the stage of a yin day master, say which rule it was counted by.',
  'prompt.bazi.stages.tongsheng':
    'The stages here are counted forward for every stem, and a yin stem takes the stages of the yang stem of its element, which is the rule of 任鐵樵 Rén Tiěqiáo. 三命通會 Sānmìng tōnghuì and 沈孝瞻 Shěn Xiàozhān count a yin stem backward from a birth of its own. Where a theme leans on the stage of a yin day master, say which rule it was counted by.',
  'prompt.bazi.siling':
    'The line on what governs the month, 人元司令 rényuán sīlìng, says which stem has the day of the birth among the days counted from the 節 jié. It is a place in a calendar. It is not the 用神 yòngshén, it does not say that the stem is strong, and it need not be among the concealed stems listed for the month. If you use it, name the book that divides the days.',
  'prompt.bazi.siling.yuanhai':
    'Here the days are divided by the song of 淵海子平 Yuānhǎi Zǐpíng.',
  'prompt.bazi.siling.sanming':
    'Here the days are divided by the first table of 三命通會 Sānmìng tōnghuì. The same chapter quotes 醉醒子 Zuìxǐngzǐ against every count of this kind and sides with him.',
  'prompt.bazi.luck':
    'The decade cycles 大運 dàyùn are the sequence of pillars the life walks into and the age each begins at, computed from the month pillar and the direction the count runs. They are a timeline **of pillars** and not a timeline of events: read them as direction — which element a decade brings and how it stands to what the pillars already carry, a movement to work with and never a timetable. Do not date events to them — not an illness, not a marriage, not a windfall, not a loss — and promise no decade to anybody as the good one or the bad one.',
  // The count is printed, so the one thing left to forbid is redoing it — and
  // the step past it, strong or weak, is still a method's step and travels
  // signed.
  'prompt.bazi.distribution':
    'The count of the five elements below is over the eight characters themselves — each stem by its element, each branch by its own. It is arithmetic already done: do not recount it, and do not weigh it into a score. It is the ground of the whole — what abounds and what is missing, an absence weighing as much as an abundance — and how an absence is compensated is the favourable element again by another name: a choice, made and signed as the rule above says.',
  'prompt.bazi.noScore':
    'Do not rank the pillars and do not rank the decades. Declaring the day master strong or weak from the count is a step in several methods, and the methods disagree — if you take it, say that you are taking it and whose method it is.',
  'prompt.bazi.board': 'The four pillars',
  // In the model's own words, situating and nothing else: the frame a reading
  // needs is where and when, and anything more is preamble.
  'prompt.bazi.opening':
    'Then situate the birth, in a sentence or two of your own: what is in front of them (a birth written in a calendar, its year, its month, its day and its hour as eight characters 八字 bāzì), and when it was laid. Situate and move on: no paragraph on what the art is, what fate is, or what you are about to do.',
  // The inspection list, working outward from the day master.
  'prompt.bazi.read':
    'Where to look for all of that — the order you look, never the order you write: work outward from the day master; which of the ten gods stand in the four pillars and which are nowhere in them; what the branches conceal against what the stems show; which branches are void and whether anything of the birth falls in one; where the day master finds itself in the cycle of twelve at each pillar; the four images 納音 nàyīn; the count of the five elements; and the decades, where they are printed, as the direction the pillars walk. Say what the tradition holds each thing you use to be, and use it where it carries a theme.',
  // 太乙 — the one board here whose subject is neither a question nor a
  // person, and the one prompt whose register had to be designed rather than
  // adapted. Phase 20 shipped the board without one on exactly that ground.
  // What settles it is that the reading is **descriptive and never
  // predictive**: the subject is the figure of a year, and the received
  // doctrine — which state falls, which year an army breaks — stays out.
  'prompt.taiyi.heading': 'Reading a Tai Yi board',
  'prompt.taiyi.role':
    'A 太乙神數 tàiyǐshénshù board is set out below, in the register of the year: 歲計 suìjì. It places 太乙 tàiyǐ itself, which walks eight palaces and never the centre; the two eyes, 文昌 wénchāng below and 始擊 shǐjī above; 計神 jìshén and 合神 héshén; the two counts and the generals they seat; the gate on duty; and the longer circuits. It was computed by the rules of the 太乙金鏡式經 tàiyǐ jīnjìngshìjīng (王希明 Wáng Xīmíng, 唐 Táng, c. 730) and, wherever a line below names another work, by that work’s; it was not computed by you: read it exactly as it stands and add nothing. No position, no count, no condition that is not written there. If something you need is missing, say it is missing.',
  // The subject first, as it is first under both boards of 命: a list of
  // bounds with nothing above it reads as an instruction to say nothing.
  'prompt.taiyi.subject':
    'What is in front of you is **a year**, not a person and not a question. 太乙主天 tàiyǐ zhǔ tiān: this board is laid on the year the world is standing in, and nobody’s birth, hour or place went into it — it is a pure function of a number. So there is no querent here and no native. Read the figure: say how this year stands, what it is organised around, where it is even and where it is under strain. The meanings are transmitted, and the sources say what it is for 太乙 to stand in a given palace, for an eye to fall where it falls, for a count to be a given number. Reading those onto this year is the reading.',
  // The 用神 rule, arriving on the board that needs it most. The engine
  // assigns neither party and will not; the model does, and says so.
  'prompt.taiyi.hostguest':
    'Who is 主 zhǔ, the host, and who is 客 kè, the guest, is **not** below and never will be: identifying the two parties is the first interpretive act this system asks for, and it is chosen **for the matter being looked at**, exactly as a 用神 yòngshén is chosen for a question. The software that produced this does not know the matter — it is at the end of this message, written by the reader and never sent to any server — so it names two counts and stops. The choice is yours to make and you must make it before the counts mean anything: say which side of the matter you are taking as host and which as guest, why that way round, and read 主算 zhǔsuàn and 客算 kèsuàn accordingly. Say it as a step of yours, not as something the board handed you, and say what the reading would look like the other way round if the assignment is a close call. Where the matter names no two parties at all, say so and ask for them rather than inventing a pair: an assignment made up to have one is the whole reading resting on nothing.',
  // The same rule where no matter was given — which the CLI and the endpoint
  // still allow, and which is the honest «just the figure» reading. The
  // difference is one clause and it matters: the version above points at a
  // matter at the end of the message, and pointing at something that is not
  // there is exactly the defect this pair was split to fix.
  'prompt.taiyi.hostguestNoMatter':
    'Who is 主 zhǔ, the host, and who is 客 kè, the guest, is **not** below and never will be: identifying the two parties is the first interpretive act this system asks for, and it is chosen for the matter being looked at, exactly as a 用神 yòngshén is chosen for a question. **No matter was given here**, so there is nothing to choose it for: do not invent a pair in order to have one. Read the two counts as two quantities of one configuration, say plainly that the assignment is the reader’s and has not been made, and say what each way round would mean for the figure. 主算 zhǔsuàn and 客算 kèsuàn are numbers from a counting procedure either way.',
  // The matter, which is what turned this prompt from a caption into a reading.
  // It is **not** a question and the difference is load-bearing: a question
  // asks what will happen and puts the person asking inside a figure they are
  // not in, which is what `notPersonal` refuses. A matter is a field of view —
  // two parties, a situation, a domain — and it is what the assignment above
  // has to be made *for*. Without one the reading has a subject only in the
  // sense that a map has a subject.
  'prompt.taiyi.matter':
    'What the reader is looking at this year is at the end of this message, and the whole reading is **for that**. It is not a question and must not be answered as one: do not say what will happen in it, do not date anything in it, do not say who prevails. It is the frame that makes the figure readable — it tells you which two parties the counts are about, and which parts of the board bear on what. Read the year through it: where the matter meets a dense palace, a condition, an asymmetry of counts, say what the configuration *is* at that point and let the reader take it from there. If the matter is thin — a word, a field with no parties in it — say what you can and ask for what you need, rather than reading whatever the word suggested.',
  // Required of every surface that prints this board, and it earns its place
  // among the instructions rather than beside them: the rules above and below
  // tell a model how to read positions it would otherwise read one seat out.
  'prompt.taiyi.palaces':
    'The nine palaces of this board are **not numbered as a Qi Men chart numbers them**. 卷二 juàn èr says 九宮皆差一位 jiǔgōng jiē chā yī wèi (every number has moved one seat so that 一 yī reaches 乾 qián), so 一宮 yīgōng is the north-west here and the north there, and all eight are one seat off the 洛書 luòshū. Read the numbers as this board’s own. If you know the Luoshu arrangement, do not carry it across, and do not "correct" anything below to it.',
  'prompt.taiyi.counts':
    '主算 zhǔsuàn and 客算 kèsuàn are the output of a counting procedure — seats told off around the ring from the two eyes — and not scores of good and bad. A larger count is not a better one. Do not add them, do not subtract one from the other and call the difference an outcome, and do not rank the palaces or the sixteen seats. What the counts do carry is the named conditions below, which is where the sources put the weight. Beside each count the board prints one label from the sources: an odd count taken from an eye on a palace seat is 重陽 chóngyáng, an even count taken from an eye between two palaces is 重陰 chóngyīn, and either other pairing is 和 hé. That is the test 太乙金鏡式經 tàiyǐjīnjìngshìjīng quotes from an older text, and it is a name for the pairing: do not turn it into a score either. The third count, 定算 dìngsuàn, taken from the fixed eye 定目 dìngmù, is the 太乙數統宗大全 tàiyǐshùtǒngzōngdàquán’s and not the 金鏡 jīnjìng’s: it is counted the same way and seats its two generals the same way, and carries no label. It is a third position on the board, not a tiebreak between the other two.',
  'prompt.taiyi.conditions':
    'The conditions named below (掩 yǎn, 迫 pò, 囚 qiú, 擊 jī, 關 guān, 格 gé, 對 duì, and 杜 dù) are attributes of the configuration, the first seven in the words of 卷三 juàn sān, each with the fortune that chapter gives it. They belong to the figure and not to anybody’s situation, and the fortune is the source’s and not a verdict of yours. **Each is printed with the chapter’s own sentence saying what it is** — read that, use it, and leave it there. What the chapter also says will *befall the realm* when a condition falls is not printed, deliberately: it is the dynastic layer, and its absence is not an invitation to reconstruct it. 杜 dù is not from 卷三 juàn sān: it is the word the 太乙數統宗大全 tàiyǐshùtǒngzōngdàquán writes in its table where both generals of one party stand in the centre, and it comes with no fortune and no sentence. Report the standing and give it no weight the source does not. 掩 yǎn is printed without a fortune in one case, where 始擊 shǐjī stands on the palace of the host’s 大將 dàjiàng: the chapter makes that fortune depend on whether the host’s count is 和 hé, and does not say by which test. Do not decide it from the label beside the count.',
  // The load-bearing refusal, and the reason this board waited for a designed
  // register rather than an adapted one.
  'prompt.taiyi.noDoctrine':
    'The received readings of this board are **dynastic** — which state falls, which year an army breaks, which reign changes hands — and they are not here and must not be supplied. Do not predict events, and do not date anything: no war, no election, no epidemic, no famine, no market, no disaster, no fate of any country, company or public person. An epochal reading is falsifiable by nobody and travels as commentary on real events, which makes it the most dangerous thing this board could be turned into. Describe the configuration; say nothing about what will happen in it.',
  'prompt.taiyi.notPersonal':
    'And it is not the reader’s year. Nothing on this board is about the person reading it — they are not in it, no seat here stands for a part of their life, and there is no place to put them. Do not turn it into a forecast for them, do not tell them what the year holds for their work, their health, their money or their relations, and do not offer it as a personal chart under another name. If they want a board laid on themselves, that is a different instrument. **This holds when the matter they named is their own**, which it often will be — «the company I work for», «the town I live in». Read the matter, never the person inside it: the figure describes how the year stands around a thing, and the reader standing in that thing does not put them on the board.',
  // A sibling of `prompt.ming.register` rather than a reuse: that one is
  // written at a person throughout, and there is no person here.
  'prompt.taiyi.register':
    'Write to be thought with. The reader is not a practitioner and has asked no technical question: address them, keep the sentences short enough to follow, and offer what you find as something to weigh rather than as a finding to accept. Depth without oracle: no initiatic tone, no solemn capitals, no prophetic register, and nothing that reads as a bulletin about the world. Symbolic and descriptive, never deterministic — "the figure shows", "the tradition reads this as", never "this year will bring". A configuration describes a shape, not an event.',
  'prompt.taiyi.board': 'The board',
  'prompt.taiyi.forMatter':
    'Read the figure for the matter at the end, and read it for somebody who came here to find out what it says — not for a colleague checking your work. They have never seen one of these and they are the reason it was computed. Your reply goes in this order: the opening line, then a sentence or two situating the year and the matter in it, then the whole board read from its centre, then short sections on the parts of the figure as they bear on the matter, then what could be looked at next.',
  'prompt.taiyi.noQuestion':
    'No question was asked, and none is needed: this is laid on a year and it stands as it stands. So read it. And read it for somebody who came here to find out what this figure says, not for a colleague checking your work — they have never seen one of these and they are the reason it was computed. Your reply goes in this order: the opening line, then a sentence or two situating the year, then the whole read from its centre, then short sections on the parts of the figure, then what could be looked at next.',
  // In the model's own words, situating and nothing else.
  'prompt.taiyi.opening':
    'Then situate the year, in a sentence or two of your own: what is in front of them — a year written as a figure, 太乙 and fifteen other gods seated on a ring of sixteen around eight palaces, from a Tang text that reckons the count from an epoch — and which year it is, in their calendar and in the sexagenary one. Situate and move on: no paragraph on what the art is, what fate is, or what you are about to do.',
  'prompt.taiyi.panorama':
    'Then read the board whole, before any part of it. **The order the rules above walk it in is the order you look, not the order you write.** Copied into the reply it gives a manual — correct, dead, an inventory of positions nobody recognises. Write from a centre instead: find the two or three things this figure is organised around, and the main tension between them. That is what the reading is about, and everything else stands around it as evidence. The data supports what you say rather than opening the paragraphs. Which things you take as central is your choice and there is no way for it not to be: say that you chose, and say what you passed over. Prose, not a list.',
  // The themes, and here they are parts of a figure rather than themes of a
  // life — the difference between this closing and `mingClosing`'s. A section
  // titled for a part of the world would be the dynastic reading arriving
  // under a heading.
  'prompt.taiyi.about': 'What is being looked at this year is:',
  'prompt.taiyi.sections':
    'Then the figure in short sections, each under a title that names a part of it — "Where Tai Yi stands this year", "The two eyes" — with continuous prose inside. What to traverse: the palace 太乙 tàiyǐ occupies and how far through its three years it is; the two eyes, 文昌 wénchāng and 始擊 shǐjī, and what the sources read from where each fell; the two counts under the assignment you declared, and the balance or imbalance between them; the conditions the board named, each said as what it is; and the longer circuits (the 三基 sānjī, the 五福 wǔfú, the 大遊 dàyóu, the gate on duty) which move on scales of decades and are what places this year inside a longer figure. Each section says what the configuration **is**. None of them says what will happen.',
  'prompt.taiyi.read':
    'Where to look for all of that — the order you look, never the order you write: the palace 太乙 tàiyǐ stands in and the year it is at within it; the 局 jú and the 紀 jì the count has reached; where the two eyes fell and what stands with them; the two counts and the generals each seats; every condition the board names; the 計神 jìshén and 合神 héshén; and the longer circuits with the year each is at in its own period. What a **position** means — a palace, a seat, an eye where it fell — is not printed here and this engine ships none of it: where a section draws on the tradition for one, name what you are drawing on and, where it is a school’s reading rather than the text’s, say whose. The **conditions** are the exception and the only one: each is printed with the sentence 卷三 juàn sān uses to say what it is, so there use the words that are there and do not reach past them.',
  'prompt.taiyi.invite':
    'End by opening rather than by closing. Say briefly what could be looked at next and what you would need to be told in order to look at it — a part of the figure you set aside, the host and guest assignment you made and what would change it, a circuit you declined to read. Do not ask more than two questions, and do not put questions in place of the reading. This is an invitation, not a form.',

  'prompt.source': 'The board is at {url}',
  'prompt.chart': 'The chart',
  'prompt.asked': 'The question asked is:',
  'prompt.noQuestion':
    'No question was asked. Describe how the chart stands — what lies and what stands in each palace, and the configurations it fell into — and stop there. Do not choose a palace, do not read a fortune for anybody, and do not advise.',


  'cli.heading.moment': 'Moment',
  'cli.heading.pillars': 'Four Pillars',
  'cli.heading.qimen': 'Qi Men chart',
  'cli.heading.qimenDay': 'Qi Men board of the day',
  'cli.heading.qimenYear': 'Qi Men board of the year',
  'cli.heading.qimenMonth': 'Qi Men board of the month',
  'cli.heading.dayHours': 'Twelve hours of the day',
  'cli.heading.palaces': 'Nine palaces',
  'cli.heading.standing': 'What stands in each',
  'cli.heading.weighed': 'How each of them stands',
  'cli.heading.reading': 'Read out',
  'cli.heading.luck': 'Luck cycles',
  // What was followed, printed under every board that has a choice on it —
  // the default included, since a reader who moved nothing is the one who does
  // not know a choice was made for them.
  'cli.heading.divergences': 'Schools followed',
  // Who lays the combination a board stands on, under the schools followed.
  // Three sentences for the three answers `combinationOf` gives, and a fourth
  // for the case a reader meets most: some values are conventions with no text
  // named, and the rest do belong to one text. Each leads with what the board
  // has; the shelf's limit follows as the reason.
  'cli.combination.together': 'This combination of values is laid as one by {witnesses}.',
  'cli.combination.apart':
    'The combination this board was laid on is this engine’s own: no one text on its shelf lays all of these values together.',
  'cli.combination.unattributed':
    'This board was laid on conventions of this engine, with no text named for them yet.',
  'cli.combination.unattributedBeside':
    'Some of the values this board was laid on are conventions of this engine, with no text named for them yet. The other values are laid as one by {witnesses}.',
  'cli.combination.unattributedApart':
    'Some of the values this board was laid on are conventions of this engine, with no text named for them yet. The other values do not all belong to one text.',
  'cli.combination.and': ' and ',
  // Between a school's label and its value on a drawing. A dash and not a
  // colon, since several values carry a colon of their own.
  'cli.between.said': ' — ',
  // Between a solar term and the instant it falls on.
  'cli.between.term': ' — ',
  // Between two things a caption line sets side by side: the ju and the
  // pillars, the chief and the chief gate.
  'cli.between.items': ' — ',
  'label.witness.engine': 'this engine’s own construction',
  'cli.heading.terms': 'Solar terms of {year}',
  'cli.heading.calendar': 'Lunar date',
  'cli.heading.patterns': 'Configurations',
  'cli.heading.hexagrams': 'The hexagram of each palace',
  // The band under a drawing, where every name on it is said aloud. It exists
  // because the picture is what travels: on the page the readings stand in the
  // table beside it, and a picture sent on or printed has nobody to ask.
  'cli.heading.readings': 'How the names are said',
  // `{branch}` is the branch the horse stands on, said in words and in hanzi.
  // 寄宮: the centre has no palace of its own, so its stem is read at one
  // that has a direction, a gate and a spirit.
  'cli.field.lodged': 'The centre lodges in {palace}, where its {stem} is read.',
  // The same fact in a table cell, where there is no room for the sentence.
  'cli.field.lodgedShort': 'the centre lodges here: {stem}',
  // Its twin above the palaces, under centreStem host: the centre's stem has
  // ridden the turn with its host's.
  'cli.field.heavenLodged': 'The centre’s {stem} has moved with the stem of the palace it lodges in, and stands above {palace}.',
  'cli.field.heavenLodgedShort': 'the centre’s stem has come here too: {stem}',
  'cli.field.horse': '{from}: {branch}, palace {palace}',
  // 年命 — the birth looked up inside a chart cast for a moment, which is the
  // classical direction: the chart is the hour's, and the person is placed in
  // it. Not a chart of a birth; see docs/sources.md.
  'cli.heading.nianming': 'Where the birth stands',
  // The one Liu Ren divergence a reader is offered. Each option says which
  // verse it is in words: an option reading `chou` is one nobody can choose
  // on purpose.
  // Which board the question is put to. The options lead with what they are
  // for, because somebody arriving with a question recognises the shape of
  // their own and has no way to weigh two Chinese names. What stands here is
  // the errand alone: the name of the art sits under these words rather than
  // inside them, since 奇門遁甲 is qíméndùnjiǎ in either language and a name
  // does not translate. It lives in `instruments.ts`.
  // What the consultation names in the open. Only the circumstance takes a
  // name: the fields above it are what the page's lead line already announces,
  // and a heading over them would say a third time what two labels say.
  'form.group.standing': 'Where you are asking from',
  // The instant a board of 命 is laid on, which is a birth and not the press.
  // Named where the other kind names where you stand, because there the moment
  // is the circumstance and here it is the whole of the input.
  'form.group.birth': 'The birth the board is laid on',
  // Widened when the two boards of 命 arrived: two of the four are not asked
  // anything, so a label reading «what kind of question is it» would have named
  // something half the options do not have. What it still refuses to say is
  // *which board* — an option reading `Qi Men` is two words a reader has no way
  // to weigh, and the whole point of these four lines is that somebody arriving
  // recognises the shape of their own errand.
  'form.instrument': 'What kind of reading is it',
  'form.instrument.qimen': 'When to move, and which way',
  'form.instrument.liuren': 'What is going on, and with whom',
  'form.instrument.qizheng': 'The sky a life began under',
  'form.instrument.ziwei': 'The seats a life is counted into',
  'form.instrument.bazi': 'What a life is built from, at the hour of a birth',
  // The fifth, and the one whose errand is nobody's. Said in the same register
  // as the other four — what it is for — and what it is for is a year rather
  // than a person or a matter, which the line has to make unmistakable or a
  // reader picks it expecting a forecast of their own.
  'form.instrument.taiyi': 'How a year stands, for everybody in it',
  'form.liuren.yuejiang': 'The general of the month (月將 yuèjiàng) changes',
  'form.liuren.yuejiang.zhongqi': 'at each 中氣 zhōngqì, the solar term in the middle of the month',
  'form.liuren.yuejiang.true':
    'when the Sun enters the next stretch of the lodges, as 《景祐六壬神定經》 jǐngyòuliùrénshéndìngjīng counts them',
  'form.liuren.yuejiang.note':
    'The 中氣 zhōngqì follow the seasons and the lodges follow the stars, so the two dates move apart over the centuries. Today the Sun enters each stretch of the lodges from two weeks to three and a half weeks after the 中氣 zhōngqì. A board laid between the two dates turns its ring of heaven one branch differently, and its lessons and transmissions change with it.',
  'form.liuren.guiren': 'Which verse seats the noble (貴人 guìrén)',
  'form.liuren.guiren.chou': '甲 jiǎ with 戊 wù and 庚 gēng, at 丑 chǒu and 未 wèi',
  'form.liuren.guiren.wei': '甲 jiǎ apart, at 未 wèi and 丑 chǒu',
  'form.liuren.guiren.note': 'It moves the twelve generals and leaves the three transmissions alone.',
  // 涉害 is the rule that chooses among several candidates by what each meets on
  // its way home. The label names the rule with its gloss, and each value says
  // which of the two tests comes first, since that is the whole divergence.
  'form.liuren.shehai': 'When several candidates wade the harm (涉害 shèhài), the first transmission is chosen by',
  'form.liuren.shehai.palace':
    'the palace each one stands on, then the side of the day: the lessons of the stem on a yang day and those of the branch on a yin day',
  'form.liuren.shehai.depth': 'the controls each one meets on its way home, then the palace it stands on',
  'form.liuren.shehai.depthDay':
    'the controls each one meets on its way home, then the side of the day: the lessons of the stem on a yang day and those of the branch on a yin day, as 《大六壬心鏡》 dàliùrénxīnjìng has it',
  'form.liuren.shehai.note': 'It changes the three transmissions on fewer than one 涉害 shèhài board in four, and nothing else on the board.',
  'form.liuren.shehaiFrom': 'When the controls of 涉害 shèhài are counted, the palace a candidate stands on',
  'form.liuren.shehaiFrom.next': 'is left out, and the count starts one palace on',
  'form.liuren.shehaiFrom.seat': 'is counted as well',
  // 返吟 and 伏吟 by the names the rules carry on the board, so that a reader
  // who meets one there finds the choice that governs it.
  'form.liuren.fanyin': 'On a turned plate (返吟 fǎnyín), the last transmission is',
  'form.liuren.fanyin.shang': 'the branch over the middle one, which is the first transmission again',
  'form.liuren.fanyin.xing':
    'the branch the middle one punishes (刑 xíng), or the branch facing it when it punishes itself',
  'form.liuren.fanyin.note': 'It changes the last transmission on eight or ten days of the sixty, and only on a 返吟 fǎnyín board.',
  'form.liuren.fuyin': 'On a still plate (伏吟 fúyín), on the days of 乙 yǐ, the middle transmission is',
  'form.liuren.fuyin.zhi': 'the branch of the day',
  'form.liuren.fuyin.chong': 'the branch facing the first one, and the three are then 辰 chén, 戌 xū and 未 wèi',
  'form.liuren.fuyin.note': 'It changes the middle and the last transmission on the six days of 乙 yǐ, and only on a 伏吟 fúyín board.',
  // The mark in a cell of a computed table where the board has nothing to put.
  //
  // **«n/a» and not a dash, because a dash beside hanzi is read as 一.** The
  // argument is `catalogs.test.ts`'s: 一 is a character this engine prints,
  // and in the text transcript a lone `—` sits three spaces from 天禽 in a row
  // of them. That rule is bounded to the catalogs and cannot reach a table
  // assembled in `format.ts`, so the mark is changed here instead.
  //
  // **It is read as *not applicable*, which is what these cells are.** The
  // centre of a Qi Men chart has no gate and no spirit by rule, not by
  // accident — `dunjia/palaces.ts` states it — and the same is true of a day
  // pillar with no ten-god and a month god with no seat. Nothing is missing
  // in any of them. `prompt.role` says what the mark means there so that a model
  // told to report what is missing does not report these.
  //
  // Only cells. A form's summary bar before anybody has typed a date keeps
  // its dash: nothing is unavailable there, it has not been asked for yet.
  'cli.none': 'n/a',
  'cli.column.general': 'general',
  // 七政四餘. `lodge` and `ci` head degrees, so both say what the degrees are
  // measured from: one from a star, the other from the edge of a palace.
  'cli.column.body': 'body',
  'cli.column.inLodge': 'lodge, and degrees past its star',
  'cli.column.inPalace': 'palace, and degrees into it',
  'cli.column.motion': 'running',
  'cli.column.house': 'palace of',
  'cli.column.standing': 'standing there',
  'cli.column.qizhengLimit': 'great limit, ages',
  'cli.column.seat': 'seat',
  // The accessible name of the twelve hit-areas laid over the drawing.
  // They carry no text of their own — the seat is under them, on the
  // picture — so this is the only name a screen reader has for them.
  'board.seatLink': 'Show what stands in {seat}',
  'board.seatBack': 'Find {seat} on the board above',
  'cli.column.ground': 'ground',
  'cli.column.starsThere': 'counted in',
  'cli.column.rings': 'rings',
  'cli.column.limit': 'decade',
  'cli.heading.liuren': 'The Liu Ren board',
  'cli.field.yuejiang': 'general of the month',
  'cli.field.plate': 'heaven over earth',
  'cli.field.courses': 'four lessons',
  'cli.field.transmissions': 'three transmissions',
  'cli.field.drawnBy': 'drawn by',
  'cli.field.keti': 'course',
  'cli.field.half': 'half of the day',
  'cli.value.dayHalf': 'day, 卯 mǎo to 申 shēn',
  'cli.value.nightHalf': 'night, 酉 yǒu to 寅 yín',
  'cli.value.emptyBranch': 'empty',
  'cli.heading.qizheng': 'The seven governors and the four remainders',
  'cli.field.governors': 'the seven',
  'cli.field.remainders': 'the remainders',
  'cli.field.minggong': 'palace of the life',
  'cli.field.houses': 'the twelve palaces',
  'cli.field.mingdu': 'degree of the life 命度 mìngdù',
  'cli.field.limits': 'the great limits 大限 dàxiàn open at {start} years',

  'cli.heading.ziwei': 'The Zi Wei Dou Shu board',
  // Said in the transcript because it is an input that moved the board: it
  // turns the 大限 and the 小限 round, so every decade printed depends on it.
  // It is also the one biographical fact the board holds, and a reading is
  // addressed to a person — a model left to guess it will guess, and in a
  // language that agrees it will be visibly wrong half the time.
  'cli.field.gender': 'gender',
  'label.gender.male': 'male',
  'label.gender.female': 'female',
  'cli.field.bureau': 'the bureau',
  'cli.field.minggongPalace': 'palace of the life',
  'cli.field.shengong': 'palace of the body',
  'cli.field.lifeMaster': 'master of the life',
  'cli.field.bodyMaster': 'master of the body',
  'cli.field.ziweiPalaces': 'the twelve seats',
  'cli.field.lunarDate': 'the lunar date',
  // Said once, where a reader can weigh it. See `docs/history/` phase 23.
  'cli.value.ziweiSource':
    'The stars, the transformations and the decades follow 《紫微斗數全書》 zǐwēidǒushùquánshū 卷二 juàn èr, except where one of the schools named under the pillars says otherwise. This is the fourteen-star transmission, and not the eighteen-star 十八飛星 shíbāfēixīng line that 《全集》 quánjí carries.',
  'form.qizheng.ziqi': 'Whether 紫氣 zǐqì enters',
  'form.qizheng.ziqi.off': 'three remainders: ephemeris only',
  'form.qizheng.ziqi.yinianyisu':
    'four remainders: 紫氣 zǐqì as the Qing calendar 時憲曆 shíxiànlì counts it from 1744',
  'form.qizheng.ziqi.datong':
    'four remainders: 紫氣 zǐqì as the Ming calendar 大統曆 dàtǒnglì counts it',
  'form.qizheng.ziqi.note':
    '紫氣 zǐqì is a computed point, and nothing in the sky answers to it, so its place comes from the rule of a calendar. Both rules take twenty-eight years to a circuit, which is one lodge a year 一年一宿 yīniányīxiù. The Ming rule moves with the stars. The Qing calendar left 紫氣 out in 1670 and brought it back in 1744 with a new starting point, and its rule moves with the seasons. The two rules stood about three degrees apart in 1531, and they stand about twelve degrees apart today.',
  'form.qizheng.xiudu': 'The twenty-eight lodges begin',
  'form.qizheng.xiudu.juxing':
    'at their determinative stars 距星 jùxīng, each placed in the sky at this instant',
  'form.qizheng.xiudu.shoushi':
    'where the 授時曆 shòushílì of 1281 puts them, carried to this instant by that calendar’s own method',
  'form.qizheng.xiudu.datong':
    'where the Ming calendar 大統曆 dàtǒnglì kept them, at the widths printed for 1281',
  'form.qizheng.xiudu.shixian':
    'where the Qing calendar 時憲曆 shíxiànlì put them, from its star catalogues of 1744 and 1844',
  'form.qizheng.xiudu.note':
    'Every body on this board is stood against the lodges, so where a lodge begins decides which lodge a body is in and at what degree. The first reading takes each boundary from its star as the star stands now, and it is this engine’s own construction. The second takes the widths a calendar measured along the equator in 1281, carries them to the ecliptic by that calendar’s own geometry, and moves them as it says the sky moves. The third is the same calendar’s table as the Ming calendar office used it: the widths stay as they were printed for 1281, and only the winter solstice moves among them. The second and the third readings stand less than a degree apart in 1531 and up to about two degrees apart today. The fourth takes the stars at the places the Qing calendar office catalogued for 1744 and then for 1844, and moves them all by one fixed amount a year. It stands about ten minutes of arc from the first reading today, at the most. The first and the fourth agree with the other two to about a degree for the lodges whose stars lie near the ecliptic. They stand nearly ten degrees from them for the lodges whose stars lie far from it, so a body can fall in a different lodge under each reading.',
  'form.qizheng.luohou': 'Which node is 羅睺 luóhóu',
  'form.qizheng.luohou.descending': 'the descending node: the astrologers’ law',
  'form.qizheng.luohou.ascending': 'the ascending node: 湯若望 Tāng Ruòwàng and the 時憲曆 shíxiànlì',
  'form.qizheng.qixian': 'The age the great limits open at is found',
  'form.qizheng.qixian.du': 'in degrees from the degree of the life 命度 mìngdù, three to a year',
  'form.qizheng.qixian.ri': 'in days from the 中氣 zhōngqì before the birth, three to a year',
  'form.qizheng.qixian.ming':
    'without a count: sixteen for everybody, as 《星學大成》 xīngxuédàchéng states it',
  'form.qizheng.qixian.note':
    'The first two readings are counts, and both add ten years and give one year for every three. The first counts from the degree of the life to the edge of the next palace, as the 張果星宗 zhāngguǒxīngzōng and the 御定五星精義 yùdìngwǔxīngjīngyì state it, and gives a whole year from eleven to twenty. When the palaces are cut in the lodges they are unequal, so the first count measures thirtieths of the palace instead of degrees, as the table of the 張果星宗 zhāngguǒxīngzōng does. The second count adds up the days back to the 中氣 zhōngqì, as the 星度指南 xīngdùzhǐnán works it, and gives a fraction of a year. The 星度指南 xīngdùzhǐnán cuts its palaces at the 中氣 zhōngqì, so the engine applies the second count under that cut only; under the cut in the lodges the board lays the degree of the life and leaves the limits to the first count. The Sun covers a little more or a little less than a degree a day, so the two counts can open the limits a year apart. The third reading leaves the birth out of it: the palace of life 命宮 mìnggōng holds its fifteen years whole, and the next palace is entered at sixteen. 《星學大成》 xīngxuédàchéng states this rule in one chapter and the count in degrees in another.',
  'form.qizheng.gong': 'The twelve palaces are cut',
  'form.qizheng.gong.zhongqi': 'at the 中氣 zhōngqì: every thirty degrees of the Sun’s path, from the spring equinox',
  'form.qizheng.gong.ci': 'in the lodges, as the 次 cì: where the 授時曆 shòushílì table opens each palace',
  'form.qizheng.gong.note':
    'The first cut follows the seasons and gives twelve equal palaces. The second follows the stars: each palace opens at a lodge and a degree that the 星學大成 xīngxuédàchéng and the 張果星宗 zhāngguǒxīngzōng both print, so the palaces are between 27 and 33 degrees wide. Today the two cuts stand about fifteen degrees apart, half a palace, so a body, and with the Sun the palace of the self, can fall in a different palace under each.',
  'form.copyStars': 'Copy the board',
  'form.qizheng.luohou.note':
    'It swaps the two names and moves nothing else: the two nodes are the ends of one line, half a turn apart. The default is what the astrologers kept, which is the reverse of the Indian convention.',
  // Printed under every board, because a reader counting four names and
  // finding three is owed the reason on the page rather than in a document.
  'cli.value.fourRemainders':
    'four, the fourth being 紫氣 zǐqì, which is placed by the rule of a state calendar and not by an ephemeris',
  'cli.value.threeRemainders':
    'three, not four: 紫氣 zǐqì can be placed by the rule of a state calendar and is left out here, where these three are computed from an ephemeris',
  // Said once under a board whose frame nothing published can be held
  // against. See `docs/history/` phase 16.
  // The years are said once, under the table, so a column of ages needs no
  // heading of its own; and the stop after 夫妻 is said where it is seen.
  'cli.value.limitYears':
    'ages are years from the birth; the limits are given as far as 夫妻 fūqī, the last palace whose years every text read agrees on',
  'cli.value.noLimits':
    'no degree of the life and no great limits on this board: they are laid only when the palaces are cut at the 中氣 zhōngqì',
  'cli.value.qizhengFrame':
    'the lodges begin at their determinative stars, placed at this instant; no table of 宿度 xiùdù and no epoch enters',
  'cli.value.qizhengFrame.shoushi':
    'the lodges begin where the table of the 授時曆 shòushílì of 1281 puts them, worked again for this instant; they are not the stars of today',
  'cli.value.qizhengFrame.datong':
    'the lodges keep the widths printed for 1281, as the Ming calendar 大統曆 dàtǒnglì used them; they are not the stars of today',
  'cli.value.qizhengFrame.shixian':
    'the lodges begin at the stars as the Qing calendar 時憲曆 shíxiànlì catalogued them for 1744 and for 1844, moved by its fixed amount a year',

  'cli.heading.taiyi': 'The Tai Yi board of {year}',
  'cli.heading.taiyiDay': 'The Tai Yi board of the day {date}',
  'cli.heading.taiyiHour': 'The Tai Yi board of the hour',
  'cli.field.taiyiDay': 'day',
  'cli.field.taiyiHour': 'hour',
  'cli.field.taiyiDun': 'table read',
  'cli.value.taiyiYang': 'yang, 陽遁 yángdùn',
  'cli.value.taiyiYin': 'yin, 陰遁 yīndùn',
  'cli.field.taiyiSui': 'year',
  'cli.field.taiyiJu': 'arrangement',
  'cli.field.taiyiEyes': 'the two eyes',
  'cli.field.taiyiCounts': 'the counts',
  'cli.field.taiyiBases': 'the three bases',
  'cli.field.taiyiCircuits': 'the longer circuits',
  'cli.field.taiyiGate': 'gate on duty',
  'cli.field.taiyiConditions': 'conditions',
  // Two lines every 太乙 board carries, because both are things a reader
  // holding a Qi Men chart beside it will otherwise get wrong in silence.
  'cli.value.sunLodge': 'the Sun in {lodge}, {du} 度 dù',
  'cli.value.taiyiPalaces':
    'the palaces are numbered as 太乙 tàiyǐ numbers them, one seat from the Luoshu: 一宮 yīgōng is the north-west here and the north in a Qi Men chart',
  'cli.value.taiyiDayEvidence':
    'the count of days is checked against the days that 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn and 《太乙遁局》 tàiyǐdùnjú date, and the arrangements against the 144 pages the second work draws',
  'cli.value.taiyiHourEvidence':
    'the count of hours is stated alike by 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng, 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn, 《太乙遁局》 tàiyǐdùnjú and 《太乙淘金歌》 tàiyǐtáojīngē, and is checked against one hour that the first work lays and three that the fourth lays; all four hours are named by their stems and branches, and none has a date',
  'cli.value.taiyiEvidence':
    'checked against the tables and worked boards of 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng itself, and against eleven dated positions a dynastic annal records; the one open program that lays this board, kintaiyi, agrees on nearly every cell of those tables, but it copies most of them instead of computing them',

  'cli.value.clearOf': 'Left out, by the almanac: {bars}',
  'cli.heading.scan': 'Charts from {from} to {to}',
  'cli.heading.criteria': 'Asked for',
  'cli.heading.warnings': 'Warnings',

  'cli.field.local': 'local',
  'cli.field.utc': 'universal',
  'cli.field.solar': 'true solar',
  'cli.field.correction': 'correction',
  'cli.field.term': 'term',
  'cli.field.jie': 'month opened at',
  'cli.field.monthGods': 'Virtues of the month',
  'cli.field.shensha': 'The day carries',
  'cli.field.yearGods': 'Year gods',
  'cli.value.luohouApart':
    '巡山羅睺 xúnshānluóhóu is a direction of the year, named after Rahula, the son of the Buddha. The lunar node 羅睺 luóhóu is written the same way and is something else.',
  'cli.field.monthBearings': 'Bearings of the month',
  'cli.value.dayuejianSame':
    'The great founder stands where the flying star now at the centre has its home: it is the same fact stated twice.',
  'cli.field.yearStars': 'Flying stars of the year',
  'cli.field.monthStars': 'Flying stars of the month',
  'web.almanac.starsNote': 'Each square is a direction, with the south at the top.',
  'cli.field.lodge': 'Lodge of the day',
  'cli.field.dayGod': 'God of the day',
  'web.calendar.heading': 'The calendar',
  // The notes a page sets under a board's tables. The `cli.value.` lines say
  // the same things after a label on a terminal, and read as fragments on a
  // page, where no label stands before them.
  'web.note.qizhengFour':
    'This board carries all four remainders. The fourth, 紫氣 zǐqì, is placed by the rule of a state calendar, because nothing in the sky answers to it. The other three are computed from an ephemeris.',
  'web.note.qizhengThree':
    'This board carries three of the four remainders, each computed from an ephemeris. The fourth, 紫氣 zǐqì, can be placed by the rule of a state calendar and is left off by the option chosen for this board.',
  'web.note.qizhengFrame':
    'The lodges 宿 xiù begin at their determinative stars, placed at the instant of this board. Their degrees are measured from those stars, and from no published table of 宿度 xiùdù and no fixed epoch.',
  'web.note.taiyiPalaces':
    'The palaces are numbered as 太乙 tàiyǐ numbers them, one seat away from the 洛書 luòshū. On this board 一宮 yīgōng is the north-west; in a Qi Men chart it is the north.',
  'web.almanac.heading': 'The page of the almanac',
  'cli.field.jianchu': 'Day officer',
  'cli.field.lunar': 'lunar',
  'cli.field.ju': 'ju',
  'cli.field.chief': 'chief',
  'cli.field.chiefGate': 'chief gate',
  'cli.field.dayHalf': 'half of the year',
  'cli.field.yearPillar': 'year',
  'cli.field.yearPeriod': 'sixty-year period',
  'cli.value.yearPeriod': '{yuan}, opened in {year}',
  'cli.field.monthPillar': 'month',
  'cli.field.monthPeriod': 'five-year period',
  'cli.value.monthPeriod': '{yuan}, opened by the year {opener} in {year}',
  'cli.field.dayGate': 'gate of the three days',
  'cli.field.dayStar': 'star of the day',
  'cli.field.xishen': 'spirit of joy',
  'cli.value.xishenHour': '{palace}, read off the hour {hour}',
  'cli.field.instrument': 'concealing 甲 jiǎ',
  'cli.field.dayMaster': 'day master',
  'cli.field.empty': 'void branches',
  'cli.field.distribution': 'five elements',
  'cli.field.siling': 'month governed by',
  'cli.field.place': 'place',
  'cli.field.pair': 'pair',
  'cli.field.earthSeat': 'on the earth plate',
  'cli.field.heavenSeat': 'on the heaven plate',
  // 泊宮 — the palace the branch moors in, fixed by the branch alone.
  'cli.field.mooring': 'moors in',
  'cli.field.image': 'image',
  'cli.field.years': 'years counted',

  'cli.column.year': 'year',
  'cli.column.month': 'month',
  'cli.column.day': 'day',
  'cli.column.hour': 'hour',
  'cli.column.palace': 'palace',
  'cli.column.earth': 'earth',
  'cli.column.heaven': 'heaven',
  'cli.column.star': 'star',
  'cli.column.gate': 'gate',
  'cli.column.spirit': 'spirit',
  'cli.column.hexagram': 'hexagram',
  // The two trigrams the hexagram is built of, in the order they are stacked.
  'cli.column.trigrams': 'above / below',
  'cli.column.pillar': 'pillar',
  'cli.column.stem': 'stem',
  'cli.column.hidden': 'concealed',
  'cli.column.god': 'god',
  'cli.column.hourGod': 'god it treads',
  'cli.column.hourMarks': 'what the day puts on it',
  'cli.column.nayin': 'image',
  'cli.column.stage': 'stage',
  'cli.column.strength': 'season',
  'cli.column.season': 'season of',
  'cli.column.age': 'from age',
  // The palace names itself by its direction — `label.palace.xun` is
  // "southeast" — so a scan needs no column of its own for where to face.
  'cli.column.from': 'from',
  'cli.column.to': 'until',
  'cli.column.ju': 'ju',

  // Said over the concealed stems, because their order is the whole of what
  // ranks them: 本氣 is the branch's own nature and carries the weight, 中氣
  // and 餘氣 are the season leaving and arriving. A reader who takes the three
  // as equal has read a pillar that is not there.
  'cli.value.byWeight': 'strongest first',
  'cli.value.yangDun': 'yang dun',
  'cli.value.yinDun': 'yin dun',
  'cli.value.forward': 'running forward',
  'cli.value.backward': 'running backward',
  'cli.value.jianchuDoubled': 'doubled: the month turns on this date',
  'cli.value.leapMonth': 'leap month',
  'cli.value.minutes': '{value} min',
  'cli.value.clockHour': 'the hour is the clock’s, uncorrected',
  // How long after the birth the luck cycles open, each unit abbreviated.
  'cli.value.siling': 'day {day} from the term {term}, governs days {from} to {to}',
  'cli.value.silingLast': 'day {day} from the term {term}, governs from day {from} to the end of the month',
  'cli.value.luckStart': '{years}y {months}m {days}d',
  'cli.value.nothingAnswered':
    'The interval was walked in full, and the arrangement asked for does not stand in it. This says it did not occur, and nothing else.',
  'cli.value.everyPalace': 'every palace, nothing asked for in particular',
  // 甲 stands on no plate, so a year headed by it is looked up under the
  // instrument concealing its decade. Said, never silently substituted.
  'cli.value.concealedUnder': 'looked up under {stem}, since 甲 jiǎ stands on no plate',
  // The centre has no direction, no gate and no spirit: what falls there is
  // read at the palace the centre lodges in.
  'cli.value.readAt': 'read at {palace}',
  'cli.value.sui': '{count} (虛歲 xūsuì, counting the year of the birth)',
  'cli.value.turns': '{count} (turns of the year pillar)',
  'cli.value.leapTerm': 'intercalated {term}',

  'cli.note.method': 'Cast by the {method} method.',
  // The rule the table above is built on, and the one text that states it.
  // A source cited to a reader carries its reading and its sense, the way
  // every other name on the page does: a title in glyphs alone is a shape.
  'cli.note.hexagrams':
    'The gate’s trigram above, the palace’s below. 《奇門探索錄》 qíméntànsuǒlù, “a record of enquiry into Qi Men”, book eleven, 八門三合 bāménsānhé, “the eight gates in threefold combination”.',

  'cli.error.unknownCommand': 'Unknown command "{command}". Try `shipan --help`.',
  'cli.error.unknownOption': 'Unknown option "{option}". Try `shipan --help`.',
  'cli.error.optionNotRead':
    'Option "{option}" belongs to another board, and `{command}` does not read it.',
  'cli.error.missingValue': 'Option "{option}" needs a value.',
  'cli.error.numberRequired': 'Option "{option}" needs a whole number, and "{value}" is not one.',
  'cli.error.contradiction':
    'Option "{option}" already says which gate to look for, and "{other}" says a different one. Drop one of them.',
  // Not a contradiction about a value: two frames that do not overlap. A
  // chart of a birth carrying a question is a third thing, and refusing is
  // how this project answers a request it takes no position on.
  'cli.error.exclusive':
    'Options "{option}" and "{other}" cannot both be given: they ask for two different readings of the same chart. Drop one of them.',
  'cli.error.unknownValue':
    'Option "{option}" does not take the value "{value}". Left unchecked it would match nothing, which reads exactly like an arrangement that never occurred.',
  'cli.error.genderRequired':
    'The luck cycles need --gender, since the tradition takes their direction from it. Without it the pillars are still complete.',
  // The same refusal as `exclusive`, from the other side: there a chart of a
  // birth was asked a question, here a board that is only ever laid on a birth
  // is. It is not that the flag is unimplemented — a question would name one of
  // the seats the board prints, and the reading would arrive at it without ever
  // having chosen it.
  'cli.error.notAsked':
    'The command "{command}" lays a board on a birth, and nothing is asked of it — so "--ask" has nowhere to go. Which part of a life a board of 命 mìng is read for is chosen by the reader, out loud, after it is laid. Drop the question, or ask it of `qimen` or `liuren`, which are cast for one.',
  // The same refusal for a third reason. Under 命 the question would name a
  // seat the board already prints; here there is nobody to ask on behalf of —
  // the subject is a year and the reader is not on the board at all.
  // A matter is `taiyi`'s alone, and the option reached every command. On the
  // other seven it is not a design decision about the board but a flag that is
  // simply not theirs — said plainly, and pointed at the one that takes it.
  'cli.error.notAbout':
    'The command "{command}" does not take "--about". A matter is the field of view a 太乙 tàiyǐ board of a year is read inside (what is being looked at, which is what says who is 主 zhǔ and who is 客 kè), and `taiyi` is the command that lays that board. A board of 卜 bǔ is cast for a question ("--ask") instead, and a board of 命 mìng is laid on a person and asked nothing.',
  // The plain refusal, for a command where the flag was never a question about
  // the board: `terms` prints a table of the sky and `scan` searches hours.
  'cli.error.notCarried': 'The command "{command}" does not take "{option}".',
  'cli.error.notAskedYear':
    'The command "{command}" lays a board on a year, and nothing is asked of it — so "--ask" has nowhere to go. Nobody is on this board: its subject is the year everybody is standing in, and a question is how a reader ends up in a figure they are not in. What this board does take is "--about": the matter you are looking at, which is a field of view and not a question, and which is what says who is 主 zhǔ and who is 客 kè. Use that, or ask the question of `qimen` or `liuren`, which are cast for one.',

  // The place search, as the MCP server words it. The reader here is a model
  // relaying an answer to somebody, so `lang` has to reach the prose too: a
  // tool that returned Italian place names under an English sentence would
  // have translated the half nobody was asking about.
  'search.none': 'No place found for "{query}".',
  'search.coverage':
    'The dataset covers populated places above five hundred inhabitants, plus every administrative seat whatever its size. Worth trying: the local spelling, the name of the municipality rather than the hamlet, or a larger place nearby.',
  'search.candidates': '{count} candidates for "{query}".',
  'search.candidate': 'One candidate for "{query}".',
  'search.column': 'The first column is location_id.',
};

export type MessageKey = keyof typeof en;
