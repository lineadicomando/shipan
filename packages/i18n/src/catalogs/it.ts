import type { MessageKey } from './en.js';

/**
 * Typing this as `Record<MessageKey, string>` is the whole safety net: a key
 * added to the English catalog and forgotten here does not compile.
 *
 * Command names, package names and file paths are not translated — they are
 * things to type, not things to read. Neither are the hanzi: the labels below
 * are glosses printed beside the name, never in place of it.
 *
 * **No dash sets off a clause here, neither the em dash nor the en dash.**
 * Both are typography Italian prose does not reach for in ordinary writing:
 * this catalog once carried 189 em dashes brought over with the English
 * sentences they separated, and then en dashes in their place. Each is now
 * the mark its turn asks for:
 *
 * - between a name and its gloss, a colon. «Ba Zi: i quattro pilastri di
 *   una nascita», which is the shape of every title, heading and form label;
 * - before a clause explaining the one before it, a colon, unless the
 *   sentence already has one, and then a semicolon or a full stop, since two
 *   colons in one sentence are one too many;
 * - around an aside, parentheses, or commas where the aside is short;
 * - before a conjunction, a comma. «— e viaggia come identificatore» was
 *   not an aside but a coordination with a dash where the comma goes.
 *
 * A range of numbers keeps the plain hyphen, «art. 15-22». The separator
 * between a title and the site's name stays the middle dot, which
 * `lib/meta.ts` argues: that one stands outside the sentence, and these
 * stand inside it. `test/catalogs.test.ts` holds every message to this.
 */
export const it: Record<MessageKey, string> = {
  'geo.error.DATABASE_MISSING':
    'Database delle località non trovato in {path}. Costruiscilo una volta con `npm run geo:import -w @shipan/geo` (scarica ~215 MB da GeoNames).',
  'geo.error.EMPTY_QUERY': 'La stringa di ricerca è vuota.',
  'geo.error.DATABASE_CORRUPT': 'Impossibile aprire {path}: {reason}',

  'core.error.INVALID_DATE': 'La data "{date}" non è valida: atteso il formato YYYY-MM-DD.',
  'core.error.INVALID_TIME': 'L’ora "{time}" non è valida: atteso HH:mm oppure HH:mm:ss.',
  'core.error.UNKNOWN_TIMEZONE':
    'Il fuso orario "{timezone}" è sconosciuto: atteso un identificatore IANA, es. Asia/Shanghai.',
  'core.error.INVALID_COORDINATES':
    'La longitudine {longitude} è fuori intervallo: attesa fra -180 e 180 gradi.',
  'core.error.DATE_OUT_OF_RANGE':
    'La data {date} cade fuori dall’intervallo coperto dalle effemeridi (dal {from} al {to}).',
  'core.error.METHOD_NOT_IMPLEMENTED':
    'Il metodo {method} per la determinazione del ju non è implementato. Il motore calcola: {implemented}. Nessun altro metodo viene messo al suo posto: una carta posta con il metodo sbagliato sembra giusta e non lo è.',
  'core.error.OPTION_NOT_IMPLEMENTED':
    '"{value}" per {option} non è implementato. Il motore calcola: {implemented}. Nessun altro valore viene messo al suo posto: una carta posta con l’opzione sbagliata sembra giusta e non lo è.',
  'core.error.OPTION_NOT_READ':
    'Una tavola {system} si posa senza l’opzione {option}, che appartiene a un’altra famiglia di tavole 奇門 qímén. Per questo viene rifiutata anziché messa da parte: una tavola che l’avesse lasciata cadere sembrerebbe averla rispettata.',
  'core.error.FAMILY_WANTED':
    'Ciò che è stato chiesto si legge su una tavola {wanted}, mentre system indica una tavola {system}. Ogni famiglia di 奇門 qímén è una tavola a sé: imposta system su {wanted}, oppure togli ciò che appartiene soltanto a quella tavola.',
  'core.error.OPTION_NOT_READ_BY_REGISTER':
    'Una tavola {register} non legge l’opzione {option}, che appartiene a un altro registro di 太乙 tàiyǐ. Per questo viene rifiutata anziché messa da parte: una tavola che l’avesse lasciata cadere sembrerebbe averla rispettata.',
  'core.error.REGISTER_WANTS_DATE':
    'Una tavola {register} si posa su un giorno. Indica una data al posto dell’anno.',
  'core.error.REGISTER_WANTS_HOUR':
    'Una tavola {register} si posa su un’ora. Indica una data, un’ora e un luogo al posto dell’anno.',
  'core.error.REGISTER_WANTS_YEAR':
    'Una tavola {register} si posa su un anno. Indica un anno al posto della data.',
  'core.error.SUN_LODGE_NEEDED':
    'Con yuejiang impostato su true, il generale del mese si colloca secondo la dimora in cui si trova il Sole: indica quella dimora.',
  'core.error.YEAR_NEEDED': 'La tavola di un anno si posa su un anno: indicane uno.',
  'core.error.EPHEMERIS_FAILURE':
    'Calcolo delle effemeridi fallito al giorno giuliano {julianDay}: {reason}',
  'core.error.EMPTY_INTERVAL':
    'L’intervallo dal {from} al {to} non contiene tempo: deve finire dopo che è cominciato.',
  'core.error.INTERVAL_TOO_LONG':
    'Un intervallo di {days} giorni supera i {maximum} giorni che si possono scandire in una volta.',
  'core.error.UNKNOWN_IDENTIFIER':
    '"{value}" non è un {parameter} che il motore conosce. Se non venisse controllato non corrisponderebbe a nulla, il che si legge esattamente come una disposizione che non si è mai presentata.',
  'core.error.BIRTH_AFTER_CHART':
    'La nascita cade dopo la carta, quindi non ci sono anni da contare: lo 行年 xíngnián avanza da una nascita e non si può chiedere prima di essa.',
  'core.error.YEARS_OUT_OF_RANGE':
    '{years} non è un conto di anni per cui si possa prendere uno 行年 xíngnián: il conto si apre a uno, nell’anno stesso della nascita.',
  'core.error.TOO_MANY_YEARS':
    'Una serie di {years} pilastri dell’anno supera i {maximum} che si possono chiedere in una volta.',

  'core.warning.AMBIGUOUS_LOCAL_TIME':
    'L’ora locale {time} del {date} ricorre due volte in {timezone} (ritorno all’ora solare). È stata usata la prima occorrenza, quella ancora in ora legale.',
  'core.warning.NONEXISTENT_LOCAL_TIME':
    'L’ora locale {time} del {date} non è mai esistita in {timezone} (passaggio all’ora legale). È stato usato l’istante immediatamente successivo.',
  'core.warning.MOSHIER_FALLBACK':
    'File di effemeridi non trovati in {path}: si usano le effemeridi Moshier, che non richiedono file e sono accurate a circa un decimo di secondo d’arco. Esegui `npm run ephe:download -w @shipan/core` per i file completi.',

  'web.error.UNKNOWN_LOCATION': 'Nessun luogo ha l’identificatore {id}.',
  'web.error.INCOMPLETE_COORDINATES':
    'Un luogo vuole entrambe le coordinate: indica insieme la latitudine e la longitudine.',
  'web.error.INVALID_NUMBER': '"{value}" non è un numero valido per {parameter}.',

  'mcp.error.UNKNOWN_LOCATION':
    'Nessun luogo ha l’identificatore GeoNames {id}. Usa search_location per ottenerne uno; non inventarlo.',
  'mcp.error.INCOMPLETE_COORDINATES':
    'Le coordinate sono incomplete. Passa latitude, longitude e timezone insieme, oppure passa il location_id ottenuto da search_location.',

  'label.siling.gentu': 'Terra di nord-est',
  'label.siling.kuntu': 'Terra di sud-ovest',
  'label.stem.jia': 'Legno yang',
  'label.stem.yi': 'Legno yin',
  'label.stem.bing': 'Fuoco yang',
  'label.stem.ding': 'Fuoco yin',
  'label.stem.wu': 'Terra yang',
  'label.stem.ji': 'Terra yin',
  'label.stem.geng': 'Metallo yang',
  'label.stem.xin': 'Metallo yin',
  'label.stem.ren': 'Acqua yang',
  'label.stem.gui': 'Acqua yin',

  'label.branch.zi': 'Topo',
  'label.branch.chou': 'Bue',
  'label.branch.yin': 'Tigre',
  'label.branch.mao': 'Coniglio',
  'label.branch.chen': 'Drago',
  'label.branch.si': 'Serpente',
  'label.branch.wu': 'Cavallo',
  'label.branch.wei': 'Capra',
  'label.branch.shen': 'Scimmia',
  'label.branch.you': 'Gallo',
  'label.branch.xu': 'Cane',
  'label.branch.hai': 'Maiale',

  'label.element.mu': 'legno',
  'label.element.huo': 'fuoco',
  'label.element.tu': 'terra',
  'label.element.jin': 'metallo',
  'label.element.shui': 'acqua',

  'label.palace.kan': 'nord',
  'label.palace.kun': 'sud-ovest',
  'label.palace.zhen': 'est',
  'label.palace.xun': 'sud-est',
  'label.palace.zhong': 'centro',
  'label.palace.qian': 'nord-ovest',
  'label.palace.dui': 'ovest',
  'label.palace.gen': 'nord-est',
  'label.palace.li': 'sud',

  // The sixty-four, keyed by the King Wen number. See `en.ts` for why the key
  // is an ordinal and not a name.
  'label.hexagram.1': 'Il creativo', // 乾 qián
  'label.hexagram.2': 'Il ricettivo', // 坤 kūn
  'label.hexagram.3': 'L’inizio difficile', // 屯 zhūn
  'label.hexagram.4': 'L’inesperienza', // 蒙 méng
  'label.hexagram.5': 'L’attesa', // 需 xū
  'label.hexagram.6': 'La lite', // 訟 sòng
  'label.hexagram.7': 'L’esercito', // 師 shī
  'label.hexagram.8': 'L’unione', // 比 bǐ
  'label.hexagram.9': 'La piccola riserva', // 小畜 xiǎoxù
  'label.hexagram.10': 'Il passo', // 履 lǚ
  'label.hexagram.11': 'La pace', // 泰 tài
  'label.hexagram.12': 'L’ostruzione', // 否 pǐ
  'label.hexagram.13': 'La compagnia', // 同人 tóngrén
  'label.hexagram.14': 'Il grande possesso', // 大有 dàyǒu
  'label.hexagram.15': 'La modestia', // 謙 qiān
  'label.hexagram.16': 'L’entusiasmo', // 豫 yù
  'label.hexagram.17': 'Il seguito', // 隨 suí
  'label.hexagram.18': 'Il guasto', // 蠱 gǔ
  'label.hexagram.19': 'L’avvicinarsi', // 臨 lín
  'label.hexagram.20': 'La contemplazione', // 觀 guān
  'label.hexagram.21': 'Il morso deciso', // 噬嗑 shìkè
  'label.hexagram.22': 'L’ornamento', // 賁 bì
  'label.hexagram.23': 'Lo sgretolamento', // 剝 bō
  'label.hexagram.24': 'Il ritorno', // 復 fù
  'label.hexagram.25': 'L’innocenza', // 無妄 wúwàng
  'label.hexagram.26': 'La grande riserva', // 大畜 dàxù
  'label.hexagram.27': 'Il nutrimento', // 頤 yí
  'label.hexagram.28': 'Il grande eccesso', // 大過 dàguò
  'label.hexagram.29': 'L’abisso', // 坎 kǎn
  'label.hexagram.30': 'L’aderire', // 離 lí
  'label.hexagram.31': 'La stimolazione', // 咸 xián
  'label.hexagram.32': 'La durata', // 恆 héng
  'label.hexagram.33': 'La ritirata', // 遯 dùn
  'label.hexagram.34': 'La grande forza', // 大壯 dàzhuàng
  'label.hexagram.35': 'L’avanzata', // 晉 jìn
  'label.hexagram.36': 'La luce oscurata', // 明夷 míngyí
  'label.hexagram.37': 'La famiglia', // 家人 jiārén
  'label.hexagram.38': 'L’opposizione', // 睽 kuí
  'label.hexagram.39': 'L’impedimento', // 蹇 jiǎn
  'label.hexagram.40': 'La liberazione', // 解 xiè
  'label.hexagram.41': 'La diminuzione', // 損 sǔn
  'label.hexagram.42': 'L’accrescimento', // 益 yì
  'label.hexagram.43': 'La rottura', // 夬 guài
  'label.hexagram.44': 'L’incontro', // 姤 gòu
  'label.hexagram.45': 'La raccolta', // 萃 cuì
  'label.hexagram.46': 'La salita', // 升 shēng
  'label.hexagram.47': 'L’assillo', // 困 kùn
  'label.hexagram.48': 'Il pozzo', // 井 jǐng
  'label.hexagram.49': 'La muta', // 革 gé
  'label.hexagram.50': 'Il tripode', // 鼎 dǐng
  'label.hexagram.51': 'Lo scuotimento', // 震 zhèn
  'label.hexagram.52': 'L’arresto', // 艮 gèn
  'label.hexagram.53': 'Il progresso graduale', // 漸 jiàn
  'label.hexagram.54': 'La sposa che entra', // 歸妹 guīmèi
  'label.hexagram.55': 'L’abbondanza', // 豐 fēng
  'label.hexagram.56': 'Il viandante', // 旅 lǚ
  'label.hexagram.57': 'Il mite', // 巽 xùn
  'label.hexagram.58': 'Il sereno', // 兌 duì
  'label.hexagram.59': 'La dispersione', // 渙 huàn
  'label.hexagram.60': 'La misura', // 節 jié
  'label.hexagram.61': 'La verità interiore', // 中孚 zhōngfú
  'label.hexagram.62': 'Il piccolo eccesso', // 小過 xiǎoguò
  'label.hexagram.63': 'Dopo il compimento', // 既濟 jìjì
  'label.hexagram.64': 'Prima del compimento', // 未濟 wèijì

  'label.compass.n': 'N',
  'label.compass.ne': 'NE',
  'label.compass.e': 'E',
  'label.compass.se': 'SE',
  'label.compass.s': 'S',
  'label.compass.sw': 'SO',
  'label.compass.w': 'O',
  'label.compass.nw': 'NO',

  'label.star.tianpeng': 'Baldacchino',
  'label.star.tianrui': 'Grano',
  'label.star.tianchong': 'Impeto',
  'label.star.tianfu': 'Assistente',
  'label.star.tianqin': 'Uccello',
  'label.star.tianxin': 'Cuore',
  'label.star.tianzhu': 'Colonna',
  'label.star.tianren': 'Incarico',
  'label.star.tianying': 'Eroe',

  'label.gate.xiumen': 'Riposo',
  'label.gate.shengmen': 'Vita',
  'label.gate.shangmen': 'Ferita',
  'label.gate.dumen': 'Chiusura',
  'label.gate.jing3men': 'Veduta',
  'label.gate.simen': 'Morte',
  'label.gate.jing1men': 'Spavento',
  'label.gate.kaimen': 'Apertura',
  'label.gate.zhong': 'Centro',
  'label.dayStar.taiyi': 'Grande Uno',
  'label.dayStar.sheti': 'Conduttore',
  'label.dayStar.xuanyuan': 'Timone del carro',
  'label.dayStar.zhaoyao': 'Richiamo',
  'label.dayStar.tianfu': 'Contrassegno',
  'label.dayStar.qinglong': 'Drago azzurro',
  'label.dayStar.xianchi': 'Stagno',
  'label.dayStar.taiyin': 'Grande Yin',
  'label.dayStar.tianyi': 'Uno celeste',

  'label.spirit.zhifu': 'Capo',
  'label.spirit.tengshe': 'Serpente Alato',
  'label.spirit.taiyin': 'Grande Yin',
  'label.spirit.liuhe': 'Sei Armonie',
  'label.spirit.gouchen': 'Schiera Uncinata',
  'label.spirit.baihu': 'Tigre Bianca',
  'label.spirit.zhuque': 'Uccello Vermiglio',
  'label.spirit.xuanwu': 'Guerriero Oscuro',
  'label.spirit.jiudi': 'Nove Terre',
  'label.spirit.jiutian': 'Nove Cieli',
  'label.spirit.taichang': 'Grande Costante',

  'label.term.lichun': 'inizio della primavera',
  'label.term.yushui': 'acque di pioggia',
  'label.term.jingzhe': 'risveglio degli insetti',
  'label.term.chunfen': 'equinozio di primavera',
  'label.term.qingming': 'puro e luminoso',
  'label.term.guyu': 'pioggia sul grano',
  'label.term.lixia': 'inizio dell’estate',
  'label.term.xiaoman': 'grano in latte',
  'label.term.mangzhong': 'grano in spiga',
  'label.term.xiazhi': 'solstizio d’estate',
  'label.term.xiaoshu': 'calore minore',
  'label.term.dashu': 'calore maggiore',
  'label.term.liqiu': 'inizio dell’autunno',
  'label.term.chushu': 'fine del caldo',
  'label.term.bailu': 'rugiada bianca',
  'label.term.qiufen': 'equinozio d’autunno',
  'label.term.hanlu': 'rugiada fredda',
  'label.term.shuangjiang': 'discesa della brina',
  'label.term.lidong': 'inizio dell’inverno',
  'label.term.xiaoxue': 'neve minore',
  'label.term.daxue': 'neve maggiore',
  'label.term.dongzhi': 'solstizio d’inverno',
  'label.term.xiaohan': 'freddo minore',
  'label.term.dahan': 'freddo maggiore',

  'label.yuan.shang': 'yuan superiore',
  'label.yuan.zhong': 'yuan mediano',
  'label.yuan.xia': 'yuan inferiore',

  'label.god.bijian': 'Pari',
  'label.god.jiecai': 'Rivale',
  'label.god.shishen': 'Produzione',
  'label.god.shangguan': 'Ufficiale Ferito',
  'label.god.piancai': 'Ricchezza Indiretta',
  'label.god.zhengcai': 'Ricchezza Diretta',
  'label.god.qisha': 'Sette Uccisioni',
  'label.god.zhengguan': 'Ufficiale Diretto',
  'label.god.pianyin': 'Risorsa Indiretta',
  'label.god.zhengyin': 'Risorsa Diretta',

  'label.stage.changsheng': 'nascita',
  'label.stage.muyu': 'abluzione',
  'label.stage.guandai': 'vestizione',
  'label.stage.linguan': 'carica',
  'label.stage.diwang': 'apogeo',
  'label.stage.shuai': 'declino',
  'label.stage.bing': 'malattia',
  'label.stage.si': 'morte',
  'label.stage.mu': 'tomba',
  'label.stage.jue': 'recisione',
  'label.stage.tai': 'concepimento',
  'label.stage.yang': 'nutrimento',

  'label.pattern.kongwang': 'vuoto',
  'label.pattern.rumu': 'in tomba',
  'label.pattern.menpo': 'porta oppressa',
  'label.pattern.gongpo': 'palazzo oppresso',
  'label.pattern.sanqideshi': 'la meraviglia trova il suo messo',
  'label.pattern.jixing': 'insegna colpita dalla punizione',
  'label.pattern.fuyin': 'la scacchiera è tornata a casa',
  'label.pattern.fanyin': 'la scacchiera si è voltata',
  'label.pattern.wubuyu': 'l’ora che non incontra',
  'label.pattern.qinglongfanshou': 'il drago volge il capo',
  'label.pattern.feiniaodiexue': 'l’uccello cade nel nido',
  // 十干克應. Le immagini sono quelle della tradizione — 太白 è Venere, la
  // bianca, e 熒惑 è Marte, il torbido ardente — e restano tali invece di
  // essere parafrasate: chi incontra 太白入熒 su un libro deve poter
  // riconoscere ciò che il software ha chiamato allo stesso modo.
  'label.pattern.taibairuying': 'la stella bianca entra nel fuoco',
  'label.pattern.yingrutaibai': 'il fuoco entra nella stella bianca',
  'label.pattern.dage': 'la grande barriera',
  'label.pattern.xingge': 'la barriera della punizione',
  'label.pattern.taibaitonggong': 'la stella bianca in un solo palazzo',
  'label.pattern.shangge': 'la barriera superiore',
  'label.pattern.tengsheyaojiao': 'il serpente si contorce',
  'label.pattern.zhuquetoujiang': 'l’uccello vermiglio si getta nel fiume',
  'label.pattern.qinglongtaozou': 'il drago fugge',
  'label.pattern.baihuchangkuang': 'la tigre bianca infuria',
  'label.pattern.qinglongyaoming': 'il drago risplende',
  'label.pattern.riqiruwu': 'il sole entra nella nebbia',
  // The rest of 《金函玉鏡》's table, which only `stemPairs: jinhan` lays. 華蓋
  // is il parasole because il Baldacchino is already 天蓬's.
  'label.pattern.qinglongheling': 'il drago si unisce allo spirito',
  'label.pattern.guirenruyu': 'il nobile va in prigione',
  'label.pattern.zhifufeigong': 'il Capo vola via dal suo palazzo',
  'label.pattern.qinglongzhezu': 'il drago si spezza il piede',
  'label.pattern.qinglongrutianlao': 'il drago entra nella prigione del cielo',
  'label.pattern.qinglonghuagai': 'il drago sotto il parasole',
  'label.pattern.liyinhaiyang': 'bene per lo yin, danno per lo yang',
  'label.pattern.riqifuyin': 'il sole resta a casa',
  'label.pattern.qiyishunsui': 'meraviglia e insegna vanno d’accordo',
  'label.pattern.qiyixiangzuo': 'meraviglia e insegna si aiutano',
  'label.pattern.riqibeixing': 'il sole è punito',
  'label.pattern.riqirudi': 'il sole entra nella terra',
  'label.pattern.huagaifengxingguan': 'il parasole incontra il funzionario delle stelle',
  'label.pattern.riyuebingxing': 'sole e luna camminano insieme',
  'label.pattern.yueqibeishi': 'la luna sfida l’esercito',
  'label.pattern.yueqizhuque': 'la luna e l’uccello vermiglio',
  'label.pattern.dabeiruxing': 'la grande sfida incontra la punizione',
  'label.pattern.moushijiucheng': 'i progetti si compiono',
  'label.pattern.huorutianluo': 'il fuoco entra nel laccio del cielo',
  'label.pattern.huagaibeishi': 'il parasole sfida l’esercito',
  'label.pattern.qinglongzhuanguang': 'il drago si volge alla luce',
  'label.pattern.rendunjige': 'l’uomo nascosto, configurazione fausta',
  'label.pattern.xingsuiyuezhuan': 'la stella segue la luna che gira',
  'label.pattern.qirutaiyin': 'la meraviglia entra nel Grande Yin',
  'label.pattern.huorugouchen': 'il fuoco entra nella Schiera Uncinata',
  'label.pattern.nianyuerishige': 'la barriera di anno, mese, giorno e ora',
  'label.pattern.zhuqueruyu': 'l’uccello vermiglio va in prigione',
  'label.pattern.wushenhuhe': 'cinque spiriti uniti',
  'label.pattern.quanyuqinglong': 'il cane incontra il drago',
  'label.pattern.mushen': 'lo spirito della tomba',
  'label.pattern.huobeidihu': 'il fuoco sfida la porta della terra',
  'label.pattern.zhuquerumu': 'l’uccello vermiglio entra nella tomba',
  'label.pattern.dihufenggui': 'la porta della terra incontra un fantasma',
  'label.pattern.ligefanming': 'la barriera del guadagno respinge il nome',
  'label.pattern.youhunrumu': 'l’anima errante entra nella tomba',
  'label.pattern.diwanggaozhang': 'la rete della terra tesa in alto',
  'label.pattern.dixingxuanwu': 'la punizione della terra e il Guerriero Oscuro',
  'label.pattern.taibaitianyifugong': 'la stella bianca e l’Uno celeste nascosto nel suo palazzo',
  'label.pattern.taibaipengxing': 'la stella bianca incontra il Baldacchino',
  'label.pattern.tingtingzhige': 'la barriera eretta',
  'label.pattern.baihugange': 'la tigre bianca sbarra il tronco',
  'label.pattern.kunlongbeishang': 'il drago in trappola è ferito',
  'label.pattern.ganhebeishi': 'tronchi uniti, l’esercito sfidato',
  'label.pattern.yushendeqi': 'lo spirito della prigione ottiene la meraviglia',
  'label.pattern.ruyuzixing': 'in prigione e punito da sé',
  'label.pattern.baihuchuli': 'la tigre bianca mostra la sua forza',
  'label.pattern.fuyintianting': 'la corte del cielo resta a casa',
  'label.pattern.xiongsheruyu': 'il serpente feroce va in prigione',
  'label.pattern.tianlaohuagai': 'la prigione del cielo sotto il parasole',
  'label.pattern.xiaoshehualong': 'il piccolo serpente diventa drago',
  'label.pattern.xiaosheriqi': 'il piccolo serpente e il sole',
  'label.pattern.shuisheruhuo': 'il serpente d’acqua entra nel fuoco',
  'label.pattern.ganheshexing': 'tronchi uniti, il serpente punito',
  'label.pattern.xiongsherumu': 'il serpente feroce entra nella tomba',
  'label.pattern.taibaiqinshe': 'la stella bianca afferra il serpente',
  'label.pattern.tengshexiangchan': 'i serpenti avvinghiati',
  'label.pattern.sherudiluo': 'il serpente entra nel laccio della terra',
  'label.pattern.younvjianyin': 'la fanciulla corrotta',
  'label.pattern.tianyihuihe': 'l’Uno celeste si incontra e si unisce',
  'label.pattern.huagaifengxing': 'il parasole incontra la stella',
  'label.pattern.huagaidihu': 'il parasole sulla porta della terra',
  'label.pattern.taibairuwang': 'la stella bianca entra nella rete',
  'label.pattern.wanggaitianlao': 'la rete copre la prigione del cielo',
  'label.pattern.fujiantengshe': 'il serpente rivisto',
  'label.pattern.tianwangsizhang': 'la rete del cielo tesa sui quattro lati',
  // 《奇門仙機》's 干論, which `stemPairs: xianji` lays; the glosses keep the
  // image of the stem above, as the English ones do. «Due fenici» is 鳳, the
  // bird itself. 朱雀 is «l’uccello vermiglio» everywhere, as the spirit and
  // the 六壬 general of that name are, so «fenice» names 鳳 and nothing else.
  'label.pattern.qinglongruyunge': 'il drago entra fra le nuvole',
  'label.pattern.qinglongdemingge': 'il drago trova la luce',
  'label.pattern.qinglongrudi': 'il drago entra nella terra',
  'label.pattern.qinglongxianghe': 'il drago in unione',
  'label.pattern.qinglongshishi': 'il drago confida nella propria forza',
  'label.pattern.qinglongxiangqin': 'il drago in un’invasione reciproca',
  'label.pattern.qinglongpoyu': 'il drago evade dalla prigione',
  'label.pattern.qizhongfuqige': 'una meraviglia nascosta in una meraviglia',
  'label.pattern.qichangmingtang': 'la meraviglia apre la sala della luce',
  'label.pattern.qizhuyunv': 'la meraviglia aiuta la fanciulla di giada',
  'label.pattern.qihetaibai': 'la meraviglia si unisce alla stella bianca',
  'label.pattern.qishenruyu': 'lo spirito della meraviglia va in prigione',
  'label.pattern.qifengluowang': 'la meraviglia presa nella rete',
  'label.pattern.yuezhaocanghai': 'la luna illumina il mare profondo',
  'label.pattern.erfengheming': 'due fenici cantano insieme',
  'label.pattern.xingyuehuiguang': 'stella e luna splendono',
  'label.pattern.qifengchongsheng': 'la meraviglia incontra una seconda vita',
  'label.pattern.qirumingtang': 'la meraviglia entra nella sala della luce',
  'label.pattern.gengrutaibai': 'il metallo entra nella stella bianca',
  'label.pattern.qishenshenghe': 'lo spirito della meraviglia genera l’unione',
  'label.pattern.shenqiyouhai': 'la meraviglia divina vaga sul mare',
  'label.pattern.qifenghuagai': 'la meraviglia incontra il parasole',
  'label.pattern.qishenheming': 'gli spiriti delle meraviglie uniscono la loro luce',
  'label.pattern.qishenxiangjiao': 'gli spiriti delle meraviglie si istruiscono a vicenda',
  'label.pattern.yunvchenglong': 'la fanciulla di giada cavalca il drago',
  'label.pattern.yunvshien': 'la fanciulla di giada concede un favore',
  'label.pattern.yunvxingsha': 'la fanciulla di giada punita e uccisa',
  'label.pattern.yunvfuhu': 'la fanciulla di giada doma la tigre',
  'label.pattern.yunvchenglongyouhai': 'la fanciulla di giada cavalca il drago sul mare',
  'label.pattern.rirudihu': 'il sole entra nella porta della terra',
  'label.pattern.dihuliguang': 'la porta della terra regola la luce',
  'label.pattern.mingtangtansheng': 'la sala della luce si aggrappa alla vita',
  'label.pattern.mingtangconglu': 'la sala della luce segue il suo emolumento',
  'label.pattern.mingtangchongfeng': 'la sala della luce incontra di nuovo sé stessa',
  'label.pattern.mingtangfusha': 'la sala della luce nasconde un’uccisione',
  'label.pattern.tiantingdeshi': 'la corte del cielo prende forza',
  'label.pattern.mingtangbeixing': 'la sala della luce è punita',
  'label.pattern.mingtanghehuagai': 'la sala della luce si unisce al parasole',
  'label.pattern.taibaitanhe': 'la stella bianca brama un’unione',
  'label.pattern.taibaiyouen': 'la stella bianca vaga nel favore',
  'label.pattern.taibaidaxing': 'la grande punizione della stella bianca',
  'label.pattern.taibaichongxing': 'la stella bianca punita due volte',
  'label.pattern.taibaituiwei': 'la stella bianca lascia il suo posto',
  'label.pattern.taibaixingrong': 'la punizione della stella bianca si scioglie',
  'label.pattern.tiantingdeming': 'la corte del cielo trova la luce',
  'label.pattern.baihushoushang': 'la tigre bianca è ferita',
  'label.pattern.longhuzhengqiang': 'drago e tigre si contendono il primato',
  'label.pattern.huzuomingtang': 'la tigre siede nella sala della luce',
  'label.pattern.hufengtaibai': 'la tigre incontra la stella bianca',
  'label.pattern.tiantingzili': 'la corte del cielo fa il proprio interesse',
  'label.pattern.tiantingfengyu': 'la corte del cielo incontra la prigione',
  'label.pattern.hutouluowang': 'la tigre finisce nella rete',
  'label.pattern.tianlaofuqi': 'la prigione del cielo nasconde una meraviglia',
  'label.pattern.taiyinpoyu': 'il Grande Yin spezza la prigione',
  'label.pattern.qinglongruyu': 'il drago va in prigione',
  'label.pattern.tiandixingchong': 'cielo e terra si puniscono e si scontrano',
  'label.pattern.tianlaoyishi': 'la prigione del cielo si appoggia alla forza',
  'label.pattern.baihufanyu': 'la tigre bianca irrompe nella prigione',
  'label.pattern.tianlaozixing': 'la prigione del cielo punisce sé stessa',
  'label.pattern.yinyangchongdi': 'yin e yang su un terreno raddoppiato',
  'label.pattern.ruchenjiudi': 'sprofondato nelle Nove Terre',
  'label.pattern.mingtangfanbei': 'la sala della luce sfidata',
  'label.pattern.huagairumingtang': 'il parasole entra nella sala della luce',
  'label.pattern.huagaishouen': 'il parasole riceve un favore',
  'label.pattern.tianwangchongfan': 'la rete del cielo urta e offende',
  'label.pattern.tianwangfuyu': 'la rete del cielo torna alla prigione',
  'label.pattern.tianwangchongzhang': 'la rete del cielo tesa due volte',

  // La sorte con cui ciascuna configurazione è trasmessa. Traduzioni piane e
  // non attenuate: 凶 è ciò che dicono le fonti, e una glossa scelta per
  // suonare neutra sarebbe il motore che corregge il proprio materiale invece
  // di riferirlo. Qualificano la disposizione — mai un'ora, mai un quadro,
  // mai ciò che qualcuno sta per fare.
  'label.valence.ji': 'fausto',
  'label.valence.xiong': 'infausto',
  'label.valence.jixiong': 'fausto e infausto insieme',

  // Come una porta o una stella sta al palazzo in cui è venuta a posarsi. 我
  // è la porta o la stella, 宮 è il terreno: le cinque relazioni delle fasi,
  // dette dalla parte di chi arriva. Sono le relazioni, non i nomi che una
  // scuola vi appone — vedi `dunjia/relation.ts`.
  // Una parola ciascuna: si leggono in colonna accanto alla stagione, e lì una
  // frase è una frase che nessuno finisce. I due verbi sono quelli che il
  // motore già usa per 生 e 剋.
  'label.relation.bihe': 'stessa fase',
  'label.relation.shengwo': 'generata',
  'label.relation.wosheng': 'che genera',
  'label.relation.kewo': 'dominata',
  'label.relation.woke': 'che domina',

  // Le relazioni che una lente mostra oltre alle cinque delle fasi, dette
  // come quelle: una parola o due, dal lato della cosa da cui si è partiti.
  'label.relation.duigong': 'palazzo opposto',
  'label.relation.wuhe': 'tronco unito',
  'label.relation.guiyuan': 'palazzo di casa',
  'label.relation.sanfang': 'palazzo della triade',
  'label.relation.zhihe': 'ramo unito',
  'label.relation.zhichong': 'ramo opposto',
  'label.relation.zhixing': 'punizione',
  'label.relation.zhihai': 'danno',
  'label.relation.zhipo': 'rottura',
  'label.relation.neizhan': 'battaglia interna',
  'label.relation.waizhan': 'battaglia esterna',
  'label.relation.liuhe': 'ramo unito',
  'label.relation.sanhe': 'ramo di una triade intera',
  'label.relation.liuchong': 'ramo opposto',
  'label.relation.sanxing': 'punizione',
  'label.relation.zixing': 'autopunizione',
  'label.relation.liuhai': 'danno',
  'label.relation.hualu': 'volge a emolumento',
  'label.relation.huaquan': 'volge ad autorità',
  'label.relation.huake': 'volge a esame',
  'label.relation.huaji': 'volge a ostacolo',

  // Una lente sulla tavola. Ogni riga dice che cosa fa il comando, nessuna che
  // cosa significa una relazione: quello spetta a chi legge.
  'lens.title': 'Lente',
  'lens.pair': 'Palazzi {a} e {b}',
  'lens.pairOne': 'Hai scelto il palazzo {a}. Premi un secondo palazzo in un punto senza nomi.',
  'lens.pair.heading': 'Come stanno fra loro il palazzo {a} e il palazzo {b}',
  'lens.pair.caption': '→ indica che la relazione va dalla riga alla colonna, ← indica che va dalla colonna alla riga.',
  'lens.flow.wosheng': 'generazione',
  'lens.flow.woke': 'dominio',
  'lens.flow.bihe': 'stessa fase',
  'lens.flow.wosheng.said': '{from} genera {to}',
  'lens.flow.woke.said': '{from} domina {to}',
  'lens.flow.bihe.said': '{from} e {to} sono della stessa fase',
  'lens.flow.zhixing.said': '{from} punisce {to}',
  'lens.layers': 'Tieni',
  'lens.phases': 'Tieni le fasi',
  'lens.whole': 'Tavola intera',
  'lens.focus': 'Punto di partenza: {thing}',
  'lens.release': 'Deseleziona',
  'lens.toward': 'In relazione con',
  'lens.kinds': 'Relazioni',
  'lens.shengke': 'generazione e dominio',
  'lens.pair.pick': 'Ora premi, in ciascuno dei due palazzi, i nomi da confrontare. Premendo di nuovo un nome lo togli dal confronto.',
  'lens.pair.empty': 'Su questa tavola il palazzo {a} non contiene nomi da confrontare.',
  'lens.on': 'Lente su',
  'lens.mode': 'Modalità',
  'lens.mode.basic': 'Base',
  'lens.mode.extended': 'Estesa',
  'lens.choose': 'Guarda',
  'lens.way.seat': 'un palazzo',
  'lens.way.pair': 'due palazzi',
  'lens.way.focus': 'un nome e il resto',
  'lens.way.phase': 'una fase',
  'lens.way.filter': 'tipi e fasi',
  'lens.way.filter.said': 'Tieni tipi di nome e fasi, quanti ne vuoi: il resto della tavola sfuma.',
  'lens.way.seat.said': 'Premi lo sfondo di un palazzo, o il suo nome, per leggere tutto ciò che contiene.',
  'lens.seat.pick': 'Premi un nome sottolineato per metterlo in relazione con il resto della tavola.',
  'lens.seat.empty': 'In questo palazzo non c’è nessuna stella.',
  'lens.seat.empty.qizheng': 'In questo palazzo non c’è nessun corpo celeste.',
  'lens.seat.inPalace': 'a {degrees} dall’inizio del palazzo',
  'lens.seat.compare': 'Confronta con un altro palazzo',
  'lens.way.pair.said': 'Premi due palazzi sulla tavola, poi premi in ciascuno i nomi da confrontare.',
  'lens.way.focus.said': 'Premi un nome sulla tavola, poi scegli con quali nomi metterlo in relazione.',
  'lens.way.phase.said': 'Scegli una fase: ciò che le appartiene resta com’è e il resto della tavola sfuma.',
  'lens.wheel': 'Nel cerchio delle cinque fasi ogni fase genera la fase successiva e domina la fase che si trova due posti più avanti.',
  'lens.key': 'Come sono disegnate le relazioni',
  'lens.heading': 'Come il resto della tavola sta in rapporto con {thing}',
  'lens.empty': 'Scegli con quali nomi metterlo in relazione.',
  'lens.at': '{layer}, {where}',
  'lens.where.palace': 'palazzo {palace}',
  'lens.where.seat': 'seggio {seat}',
  'lens.where.transmission.chu': 'prima trasmissione',
  'lens.where.transmission.zhong': 'trasmissione mediana',
  'lens.where.transmission.mo': 'ultima trasmissione',
  'lens.where.pillar.year': 'pilastro dell’anno',
  'lens.where.pillar.month': 'pilastro del mese',
  'lens.where.pillar.day': 'pilastro del giorno',
  'lens.where.pillar.hour': 'pilastro dell’ora',
  // {thing} is a name whose gloss may open on an article, «la tenuità
  // purpurea», and a bare preposition before it would print «da la» where
  // Italian contracts. So no preposition stands in front of it: the name is a
  // subject, an object, or follows «con», which does not contract.
  'lens.relation.wosheng': 'generazione: {thing} genera ciò che sta qui',
  'lens.relation.shengwo': 'generazione: ciò che sta qui genera {thing}',
  'lens.relation.woke': 'dominio: {thing} domina ciò che sta qui',
  'lens.relation.kewo': 'dominio: ciò che sta qui domina {thing}',
  'lens.relation.bihe': 'la stessa fase che ha {thing}',
  'lens.relation.duigong': 'il palazzo che ha di fronte {thing}',
  'lens.relation.wuhe': 'il tronco con cui {thing} si unisce',
  'lens.joined.guiyuan': 'di casa in questo palazzo: {palace}',
  'lens.relation.guiyuan': 'il palazzo in cui {thing} è di casa',
  'lens.relation.sanfang': 'un palazzo della triade in cui sta {thing}',
  'lens.relation.zhihe': 'il ramo con cui {thing} si unisce',
  'lens.relation.zhichong': 'il ramo che ha di fronte {thing}',
  'lens.relation.zhixing.out': 'punizione: {thing} punisce ciò che sta qui',
  'lens.relation.zhixing.in': 'punizione: ciò che sta qui punisce {thing}',
  'lens.relation.zhihai': 'danno reciproco con {thing}',
  'lens.relation.zhipo': 'rottura reciproca con {thing}',
  // Un generale del 六壬 e il ramo che cavalca, da qualunque dei due si parta.
  'lens.relation.neizhan.out': 'battaglia interna: {thing} domina il generale che lo cavalca',
  'lens.relation.neizhan.in': 'battaglia interna: il ramo cavalcato domina {thing}',
  'lens.relation.waizhan.out': 'battaglia esterna: {thing} domina il ramo che cavalca',
  'lens.relation.waizhan.in': 'battaglia esterna: il generale che cavalca {thing} domina questo ramo',
  'lens.relation.liuhe': 'il ramo con cui {thing} si unisce',
  'lens.relation.sanhe': 'un ramo della triade di cui fa parte {thing}, intera in questi pilastri',
  'lens.relation.liuchong': 'il ramo che ha di fronte {thing}',
  'lens.relation.sanxing.out': 'punizione: {thing} punisce ciò che sta qui',
  'lens.relation.sanxing.in': 'punizione: ciò che sta qui punisce {thing}',
  'lens.relation.zixing': 'autopunizione: lo stesso ramo di {thing}',
  'lens.relation.liuhai': 'danno reciproco con {thing}',
  // Il tronco del giorno sta in queste relazioni per il ramo in cui alloggia,
  // che non è il punto da cui parte la linea: la frase lo dice.
  'lens.flown.hualu': '{stem}, il tronco del {palace}, volge {star} a emolumento',
  'lens.flown.huaquan': '{stem}, il tronco del {palace}, volge {star} ad autorità',
  'lens.flown.huake': '{stem}, il tronco del {palace}, volge {star} a esame',
  'lens.flown.huaji': '{stem}, il tronco del {palace}, volge {star} a ostacolo',
  'lens.flown.self': '{flown}. La stella è in quello stesso palazzo, e questa si chiama 自化 zìhuà, autotrasformazione',
  'lens.school.ziwei':
    'Le quattro trasformazioni mandate dal tronco di un palazzo sono il metodo di una scuola, la 四化飛星 sìhuà fēixīng della Taiwan moderna. Premi l’angolo in basso a sinistra di un palazzo, dove è scritto il suo tronco, per vedere dove vanno le sue quattro. Premi una stella che ha una sola fase per vedere quali palazzi la raggiungono.',
  // Le coppie della tavola sono elencate e mai pesate, e chi legge lo sa.
  'lens.weighed.bazi':
    'La lente mostra tutte le coppie presenti nei quattro pilastri. Le scuole si chiedono anche se una coppia abbia effetto: guardano quanto sono lontani i due pilastri, che cosa sta in mezzo e quali altre coppie ci sono. Questo giudizio spetta a chi legge.',
  'lens.lodged.zhihe': '{stem} alloggia in {lodging}, che si unisce con {branch}',
  'lens.lodged.zhichong': '{stem} alloggia in {lodging}, che ha di fronte {branch}',
  'lens.lodged.zhihai': '{stem} alloggia in {lodging}, che si danneggia a vicenda con {branch}',
  'lens.covered.wuhe': '{branch} è coperto da {covering}, che si unisce con {stem}',

  // Il cavallo di posta, e il ramo da cui è calcolato. La tradizione li nomina
  // entrambi e nessuno dei due sta per l'altro.
  'label.horse.day': 'cavallo del giorno',
  'label.horse.hour': 'cavallo dell’ora',

  // Le due coppie con cui una persona è collocata. Il 本命 è l'anno in cui è
  // nata e non si muove; lo 行年 è l'anno che sta vivendo e avanza di una
  // coppia l'anno. Entrambi si cercano dentro una carta posta per un momento.
  'label.nianming.benming': 'anno della nascita',
  'label.nianming.xingnian': 'anno che si vive',

  // 六壬 — il secondo quadro. I nomi qui sotto sono glosse accanto agli hanzi e
  // mai al loro posto: 登明 è dēngmíng per ogni lettore, e a cambiare con la
  // lingua è solo la frase che dice cosa quel nome afferma.

  // 月將 — i dodici seggi del Sole, per cui il quadro viene girato. Arretrano di
  // un ramo a ogni 中氣.
  'label.yuejiang.dengming': 'chiarore che sale',
  'label.yuejiang.hekui': 'capo del fiume',
  'label.yuejiang.congkui': 'capo seguace',
  'label.yuejiang.chuansong': 'il corriere',
  'label.yuejiang.xiaoji': 'fausto minore',
  'label.yuejiang.shengguang': 'luce vittoriosa',
  'label.yuejiang.taiyi': 'il grande uno',
  'label.yuejiang.tiangang': 'perno del cielo',
  'label.yuejiang.taichong': 'grande impeto',
  'label.yuejiang.gongcao': 'scrivano dei meriti',
  'label.yuejiang.daji': 'fausto maggiore',
  'label.yuejiang.shenhou': 'sovrana divina',

  // 十二天將 — disposti attorno al nobile, in avanti o all'indietro secondo il
  // palazzo su cui il nobile è venuto a stare.
  'label.general.guiren': 'il nobile',
  'label.general.tengshe': 'il serpente alato',
  'label.general.zhuque': 'l’uccello vermiglio',
  'label.general.liuhe': 'le sei armonie',
  'label.general.gouchen': 'la schiera uncinata',
  'label.general.qinglong': 'il drago azzurro',
  'label.general.tiankong': 'il vuoto',
  'label.general.baihu': 'la tigre bianca',
  'label.general.taichang': 'il costante',
  'label.general.xuanwu': 'il guerriero oscuro',
  'label.general.taiyin': 'il grande yin',
  'label.general.tianhou': 'la regina celeste',

  // Le quattro lezioni e le tre trasmissioni, per posizione.
  'label.course.1': 'prima lezione',
  'label.course.2': 'seconda lezione',
  'label.course.3': 'terza lezione',
  'label.course.4': 'quarta lezione',
  'label.transmission.chu': 'prima',
  'label.transmission.zhong': 'mediana',
  'label.transmission.mo': 'ultima',

  // 九宗門 — quale delle nove regole ha tratto le trasmissioni. Una regola e non
  // un verdetto: dice come il quadro è stato letto, mai come è andato.
  'label.liurenRule.zeike': 'furto e controllo',
  'label.liurenRule.biyong': 'il simile',
  'label.liurenRule.shehai': 'guadare il danno',
  'label.liurenRule.yaoke': 'controllo da lontano',
  'label.liurenRule.maoxing': 'al posto fisso',
  'label.liurenRule.bieze': 'l’incarico separato',
  'label.liurenRule.bazhuan': 'gli otto concentrati',
  'label.liurenRule.fuyin': 'il quadro fermo',
  'label.liurenRule.fanyin': 'il quadro rovesciato',

  // 課體 — la figura nominata che il quadro è risultato essere. Portata come si
  // porta una configurazione dei nove palazzi: un nome per una disposizione.
  // 建除十二神 — i dodici ufficiali del giorno dell'almanacco. Nomi, non
  // verdetti: 危 è l'ufficiale chiamato pericolo esattamente come 死門 è la
  // porta chiamata morte, e ciò che il 協紀 dice adatto a ciascuno resta nel
  // 協紀.
  'label.officer.jian': 'stabilire',
  'label.officer.chu': 'rimuovere',
  'label.officer.man': 'pieno',
  'label.officer.ping': 'pari',
  'label.officer.ding': 'fissare',
  'label.officer.zhi': 'tenere',
  'label.officer.po': 'rompere',
  'label.officer.wei': 'pericolo',
  'label.officer.cheng': 'compiere',
  'label.officer.shou': 'raccogliere',
  'label.officer.kai': 'aprire',
  'label.officer.bi': 'chiudere',

  // 二十八宿 — le dimore, come conteggio di giorni. Solo nomi: ciò che gli
  // almanacchi appendono a ciascuna è 宜忌, e 《協紀辨方書》卷三十六 rifiuta
  // l'intera dottrina come importazione. Nemmeno il 禽象 — l'animale in
  // 鬼金羊 — è qui: la stessa fonte lo data tardo. Vedi docs/sources.md.
  'label.lodge.jiao': 'il corno',
  'label.lodge.kang': 'il collo',
  'label.lodge.di': 'la radice',
  'label.lodge.fang': 'la camera',
  'label.lodge.xin': 'il cuore',
  'label.lodge.wei3': 'la coda',
  'label.lodge.ji': 'il vaglio',
  'label.lodge.dou': 'il mestolo',
  'label.lodge.niu': 'il bue',
  'label.lodge.nv': 'la fanciulla',
  'label.lodge.xu': 'il vuoto',
  'label.lodge.wei1': 'il colmo del tetto',
  'label.lodge.shi': 'l’accampamento',
  'label.lodge.bi13': 'il muro',
  'label.lodge.kui': 'il passo',
  'label.lodge.lou': 'il legame',
  'label.lodge.wei4': 'lo stomaco',
  'label.lodge.mao': 'la testa chiomata',
  'label.lodge.bi18': 'la rete',
  'label.lodge.zi': 'il becco',
  'label.lodge.shen': 'le tre stelle',
  'label.lodge.jing': 'il pozzo',
  'label.lodge.gui': 'il fantasma',
  'label.lodge.liu': 'il salice',
  'label.lodge.xing': 'la stella',
  'label.lodge.zhang': 'la rete tesa',
  'label.lodge.yi': 'le ali',
  'label.lodge.zhen': 'la traversa del carro',

  // 七政四餘 — the seven governors and the four remainders. The five planets
  // are the five phases and are named for them; the Sun and the Moon stand
  // outside that count. The four are 隱曜, computed positions rather than
  // bodies: three are read off the sky and 紫氣 is carried by the rule
  // of a calendar. See docs/sources.md § "紫氣 as two calendars counted it".
  'label.qizheng.taiyang': 'il sole',
  'label.qizheng.taiyin': 'la luna',
  'label.qizheng.shuixing': 'Mercurio',
  'label.qizheng.jinxing': 'Venere',
  'label.qizheng.huoxing': 'Marte',
  'label.qizheng.muxing': 'Giove',
  'label.qizheng.tuxing': 'Saturno',
  'label.qizheng.luohou': 'la testa dell’eclissi',
  'label.qizheng.jidu': 'la coda dell’eclissi',
  'label.qizheng.yuebei': 'l’apogeo lunare',
  'label.qizheng.ziqi': 'il vapore purpureo',

  // 十二次 — i dodici tratti di cielo, che è come si chiama un palazzo di
  // questa tavola. Corrono all\'indietro contro i rami perché prendono il
  // nome da dove sta il Sole, e il Sole li attraversa come fanno le stagioni:
  // 春分 apre 降婁 a 戌.
  'label.ci.xuanxiao': 'il vuoto oscuro',
  'label.ci.xingji': 'l’annale delle stelle',
  'label.ci.ximu': 'il legno spaccato',
  'label.ci.dahuo': 'il grande fuoco',
  'label.ci.shouxing': 'la stella della lunga vita',
  'label.ci.chunwei': 'la coda della quaglia',
  'label.ci.chunhuo': 'il fuoco della quaglia',
  'label.ci.chunshou': 'la testa della quaglia',
  'label.ci.shichen': 'la verità profonda',
  'label.ci.daliang': 'la grande trave',
  'label.ci.jianglou': 'il legame discendente',
  'label.ci.juzi': 'il raduno',

  // 順 e 逆 — da che parte corre un corpo, letto dal segno del suo moto
  // giornaliero e da nient\'altro. 留, la stazione, richiederebbe una soglia
  // su quel numero e nessuna fonte consultata ne enuncia una.
  'label.motion.shun': 'diretto',
  'label.motion.ni': 'retrogrado',

  // 人事十二宮 — i dodici palazzi sotto ciò di cui ciascuno è interrogato.
  // Sono numerati dal 命宮 e salgono contro i rami, che è in avanti nel
  // cielo; il verso poggia sui nomi stessi e la verifica sta in
  // docs/sources.md. Le glosse traducono il *nome* e nient'altro: che cosa si
  // chieda a un palazzo è di chi legge, come ovunque qui.
  'label.house.ming': 'la vita',
  'label.house.caibo': 'la ricchezza',
  'label.house.xiongdi': 'i fratelli',
  'label.house.tianzhai': 'terra e casa',
  'label.house.nannv': 'i figli',
  'label.house.nupu': 'i servitori',
  'label.house.fuqi': 'marito e moglie',
  'label.house.jie': 'malattia e travaglio',
  'label.house.qianyi': 'lo spostamento',
  'label.house.guanlu': 'carica e stipendio',
  'label.house.fude': 'fortuna e virtù',
  'label.house.xiangmao': 'l’aspetto',

  // 紫微斗數 — le stelle di una tavola che non è un cielo. Nessuna di queste
  // è un corpo: 紫微 non è una stella che un telescopio trova, e 天府 non è
  // il 天輔 di una carta dunjia benché entrambe si dicano tiānfǔ. Ognuna è un
  // seggio in un conteggio, e la glossa traduce il nome e nient'altro — che
  // cosa un seggio dica di una vita spetta a chi legge, come ovunque qui.
  // Sono nominate solo le stelle di cui il 卷二 enuncia una regola, ed è
  // perché l'arredo moderno — 恩光, 天貴, 咸池, 孤辰, 寡宿, 華蓋 — manca
  // invece di restare vuoto.
  'label.ziwei.ziwei': 'la tenuità purpurea',
  'label.ziwei.tianji': 'il perno celeste',
  'label.ziwei.taiyang': 'il grande yang',
  'label.ziwei.wuqu': 'la curva marziale',
  'label.ziwei.tiantong': 'la concordia celeste',
  'label.ziwei.lianzhen': 'l’integro e casto',
  'label.ziwei.tianfu': 'il tesoro celeste',
  'label.ziwei.taiyin': 'il grande yin',
  'label.ziwei.tanlang': 'il lupo avido',
  'label.ziwei.jumen': 'la porta grande',
  'label.ziwei.tianxiang': 'il ministro celeste',
  'label.ziwei.tianliang': 'la trave celeste',
  'label.ziwei.qisha': 'le sette uccisioni',
  'label.ziwei.pojun': 'il rompitore d’eserciti',
  'label.ziwei.wenchang': 'il fiorire delle lettere',
  'label.ziwei.wenqu': 'la curva delle lettere',
  'label.ziwei.zuofu': 'il sostegno sinistro',
  'label.ziwei.youbi': 'il sostegno destro',
  'label.ziwei.tiankui': 'il capo celeste',
  'label.ziwei.tianyue': 'la scure celeste',
  'label.ziwei.lucun': 'l’emolumento serbato',
  'label.ziwei.tianma': 'il cavallo celeste',
  'label.ziwei.qingyang': 'la lama levata',
  'label.ziwei.tuoluo': 'la trottola',
  'label.ziwei.huoxing': 'la stella del fuoco',
  'label.ziwei.lingxing': 'la stella della campana',
  'label.ziwei.dijie': 'la rovina terrestre',
  'label.ziwei.tiankong': 'il vuoto celeste',
  'label.ziwei.tianshang': 'la ferita celeste',
  'label.ziwei.tianshi': 'l’inviato celeste',
  'label.ziwei.tianxing': 'la pena celeste',
  'label.ziwei.tianyao': 'la seduzione celeste',
  'label.ziwei.santai': 'le tre terrazze',
  'label.ziwei.bazuo': 'gli otto seggi',
  'label.ziwei.tianku': 'il pianto celeste',
  'label.ziwei.tianxu': 'il vacuo celeste',
  'label.ziwei.longchi': 'la peschiera del drago',
  'label.ziwei.fengge': 'la torre della fenice',
  'label.ziwei.hongluan': 'l’uccello cremisi',
  'label.ziwei.tianxi': 'la gioia celeste',
  'label.ziwei.taifu': 'il sostegno della terrazza',
  'label.ziwei.fenggao': 'il diploma d’investitura',
  'label.ziwei.jieshen': 'lo spirito che scioglie',
  'label.ziwei.jielukongwang': 'il vuoto della strada tagliata',
  'label.ziwei.xunzhongkongwang': 'il vuoto dentro la decade',

  // I dodici seggi, coi nomi che il 卷二 dà loro — 妻妾 e non 夫妻,
  // 奴僕 e non 交友, 官祿 e non 事業. Non sono i dodici 人事宮 del
  // 七政四餘 qui sopra: elenco diverso, ordine diverso, posati nel verso
  // opposto.
  'label.ziweihouse.ming': 'la vita',
  'label.ziweihouse.xiongdi': 'i fratelli',
  'label.ziweihouse.qiqie': 'moglie e concubina',
  'label.ziweihouse.zinu': 'i figli',
  'label.ziweihouse.caibo': 'la ricchezza',
  'label.ziweihouse.jie': 'malattia e travaglio',
  'label.ziweihouse.qianyi': 'lo spostamento',
  'label.ziweihouse.nupu': 'i servitori',
  'label.ziweihouse.guanlu': 'carica e stipendio',
  'label.ziweihouse.tianzhai': 'terra e casa',
  'label.ziweihouse.fude': 'fortuna e virtù',
  'label.ziweihouse.fumu': 'i genitori',

  // 五行局 — ritagliato dal 納音 del 命宮, e il numero nel nome è il passo
  // con cui conta la tavola di 紫微.
  'label.bureau.shuierju': 'il quadro dell’acqua, che conta per due',
  'label.bureau.musanju': 'il quadro del legno, che conta per tre',
  'label.bureau.jinsiju': 'il quadro del metallo, che conta per quattro',
  'label.bureau.tuwuju': 'il quadro della terra, che conta per cinque',
  'label.bureau.huoliuju': 'il quadro del fuoco, che conta per sei',

  // I sette gradi della tavola che chiude il 卷二. Un grado dice dove sta
  // una stella in un ramo, non come va una vita, e nulla li somma.
  'label.brightness.miao': 'nel suo tempio',
  'label.brightness.wang': 'rigoglioso',
  'label.brightness.dedi': 'che tiene il terreno',
  'label.brightness.liyi': 'avvantaggiato',
  'label.brightness.pinghe': 'in piano',
  'label.brightness.budedi': 'senza terreno',
  'label.brightness.luoxian': 'caduto',

  // 四化 — ciò che il tronco dell'anno di nascita opera su quattro stelle.
  'label.transform.hualu': 'volto a emolumento',
  'label.transform.huaquan': 'volto ad autorità',
  'label.transform.huake': 'volto a esame',
  'label.transform.huaji': 'volto a ostacolo',

  // 博士十二神, l'anello che cammina a partire da 祿存.
  'label.boshi.boshi': 'l’erudito',
  'label.boshi.lishi': 'il forzuto',
  'label.boshi.qinglong': 'il drago azzurro',
  'label.boshi.xiaohao': 'lo spreco piccolo',
  'label.boshi.jiangjun': 'il generale',
  'label.boshi.zoushu': 'il memoriale',
  'label.boshi.feilian': 'il corridore del vento',
  'label.boshi.xishen': 'lo spirito della gioia',
  'label.boshi.bingfu': 'il segno della malattia',
  'label.boshi.dahao': 'lo spreco grande',
  'label.boshi.fubing': 'l’imboscata',
  'label.boshi.guanfu': 'il magistrato',

  // 十六神 — l'anello su cui si legge una tavola di 太乙: dodici rami e i
  // quattro trigrammi d'angolo, ciascuno con un nome proprio. Il 卷二 del
  // 《太乙金鏡式經》 dà la ragione di ognuno, e le glosse seguono quelle
  // ragioni più che i caratteri soli — 呂申 è 陽氣大申, il soffio che si
  // distende, non un cognome.
  //
  // 太乙, il dio che dà il nome alla tavola, non è uno dei sedici, e non è
  // nemmeno il 太乙 che nomina il 月將 巳 di una tavola di 六壬. I tre non
  // hanno rapporto fra loro; si veda docs/sources.md.
  'label.taiyishen.dizhu': 'il signore della terra',
  'label.taiyishen.yangde': 'la virtù yang',
  'label.taiyishen.hede': 'la virtù della concordia',
  'label.taiyishen.lushen': 'il soffio disteso',
  'label.taiyishen.gaocong': 'il folto alto',
  'label.taiyishen.taiyang': 'il grande yang',
  'label.taiyishen.taijiong': 'la grande vampa',
  'label.taiyishen.taishen': 'il grande spirito',
  'label.taiyishen.dawei': 'il grande timore',
  'label.taiyishen.tiandao': 'la via del cielo',
  'label.taiyishen.dawu': 'le grandi armi',
  'label.taiyishen.wude': 'la virtù marziale',
  'label.taiyishen.taicu': 'la grande adunata',
  'label.taiyishen.yinzhu': 'il signore dello yin',
  'label.taiyishen.yinde': 'la virtù yin',
  'label.taiyishen.dayi': 'la grande giustizia',

  // Ciò che una tavola di 太乙 colloca. I due occhi sono il tutto: 文昌,
  // l'inferiore, appartiene all'ospite che riceve e 始擊, il superiore, a
  // quello che arriva, e i due conteggi che se ne traggono sono ciò per cui
  // la tavola esiste. **Quale parte sia quale non viene mai detto qui**: è il
  // primo atto del lettore, per la ragione per cui lo è lo 用神.
  'label.taiyi.taiyi': 'Tai Yi',
  // La parola per il nome, dove il nome non basta: si veda il catalogo
  // inglese. «il grande uno» perché 乙 vale qui 一 — i testi antichi scrivono
  // 太一 — e non il secondo tronco celeste; è la resa che 月將 太乙 porta già
  // più su.
  'label.taiyi.taiyiWord': 'il grande uno',
  'label.taiyi.wenchang': 'l’occhio inferiore, chi riceve',
  'label.taiyi.shiji': 'l’occhio superiore, chi arriva',
  'label.taiyi.jishen': 'il computista',
  'label.taiyi.heshen': 'il compagno dell’anno',
  'label.taiyi.heshenDay': 'il compagno del giorno',
  'label.taiyi.heshenHour': 'il compagno dell’ora',
  'label.taiyi.hostCount': 'il conto di chi riceve',
  'label.taiyi.dingEye': 'l’occhio fisso',
  'label.taiyi.dingCount': 'il conto fisso',
  'label.taiyi.guestCount': 'il conto di chi arriva',
  'label.taiyi.accord': 'il conto e il suo occhio',
  // 陰陽和不和, the eye's test alone: the count against the seat its eye stands on.
  'label.taiyiaccord.he': 'in accordo',
  'label.taiyiaccord.chongyang': 'yang raddoppiato',
  'label.taiyiaccord.chongyin': 'yin raddoppiato',
  'label.taiyi.general': 'gran generale',
  'label.taiyi.assistant': 'aiutante',
  'label.taiyi.hostGeneral': 'il gran generale di chi riceve',
  'label.taiyi.hostAssistant': 'l’aiutante di chi riceve',
  'label.taiyi.guestGeneral': 'il gran generale di chi arriva',
  'label.taiyi.guestAssistant': 'l’aiutante di chi arriva',
  'label.taiyi.zhishi': 'la porta di turno',
  'label.taiyi.junji': 'la base del sovrano',
  'label.taiyi.chenji': 'la base del ministro',
  'label.taiyi.minji': 'la base del popolo',
  'label.taiyi.wufu': 'le cinque felicità',
  'label.taiyi.dayou': 'il grande giro',
  'label.taiyi.yuan': 'i cinque periodi',
  'label.taiyi.liuji': 'le sei ere',
  'label.taiyi.ju': 'disposizione',
  'label.taiyi.accumulated': 'anni accumulati',

  // Le cinque stazioni di 五福太乙, che sono palazzi con un nome e non
  // numeri: quattro angoli e il centro, quarantacinque anni ciascuno. Il
  // testo colloca ognuna in una regione dell'impero; la glossa tiene il nome.
  'label.taiyiwufu.huangmi': 'il segreto giallo',
  'label.taiyiwufu.huangshi3': 'il principio giallo',
  'label.taiyiwufu.huangshi4': 'la camera gialla',
  'label.taiyiwufu.huangting': 'la corte gialla',
  'label.taiyiwufu.xuanshi': 'il maestro oscuro',

  // Le condizioni che il 卷三 nomina e pesa in una riga ciascuna. Sono
  // verificabili sulle collocazioni — che l'occhio superiore stia dove sta
  // 太乙 chiunque può controllarlo — e ognuna è 凶 nelle parole stesse del
  // testo, ed è per questo che la sorte viaggia accanto al nome.
  'label.taiyipattern.yan': 'coprire',
  'label.taiyipattern.ji': 'colpire',
  'label.taiyipattern.po': 'incalzare',
  'label.taiyipattern.qiu': 'prigionia',
  'label.taiyipattern.guan': 'serratura',
  'label.taiyipattern.ge': 'sbarramento',
  'label.taiyipattern.dui': 'fronteggiare',
  'label.taiyipattern.du': 'chiusura',
  'label.taiyimeaning.yan': 'il senso dell’agguato e della rapina violenta',
  'label.taiyimeaning.ji':
    'che cosa sia colpire: l’inferiore che scavalca il superiore (un ministro sopra il suo sovrano, il basso sopra ciò che è onorato), ed è usurpazione',
  'label.taiyimeaning.po':
    'incalzare di palazzo, il danno lieve e lento; incalzare di ramo, il danno urgente e rapido',
  'label.taiyimeaning.qiu': 'prigionia: il senso dell’usurpazione e del massacro',
  'label.taiyimeaning.guan':
    'che cosa significhi la serratura: cosa temuta da generali e ministri, e non arriva fino al sovrano',
  'label.taiyimeaning.ge': 'parla del governo sbarrato fra ciò che sta sopra e ciò che sta sotto',

  // 前 e 後 sono davanti e dietro a 太乙 sull'anello; 辰 e 宮 sono le due
  // distanze che il 卷三 separa — 「宫迫災㣲緩，辰迫災急疾」.
  'label.taiyikind.qianchen': 'un seggio avanti',
  'label.taiyikind.houchen': 'un seggio indietro',
  'label.taiyikind.qiangong': 'un palazzo avanti',
  'label.taiyikind.hougong': 'un palazzo indietro',

  // 十二神 — il dio sotto cui sta il giorno. 《協紀辨方書》卷七 li deriva per
  // 天罡加建 dopo aver respinto le due spiegazioni ricevute. Sei portano 吉 e
  // sei 凶, che è tutto ciò che 黃道/黑道 ha mai significato secondo lo stesso
  // passo; ciò che il 神樞經 vi appende è 宜忌 e non è qui.
  'label.daygod.siming': 'l’arbitro del destino',
  'label.daygod.gouchen': 'la schiera dell’uncino',
  'label.daygod.qinglong': 'il drago azzurro',
  'label.daygod.mingtang': 'la sala della luce',
  'label.daygod.tianxing': 'il castigo celeste',
  'label.daygod.zhuque': 'l’uccello vermiglio',
  'label.daygod.jingui': 'lo scrigno d’oro',
  'label.daygod.baoguang': 'la luce preziosa',
  'label.daygod.baihu': 'la tigre bianca',
  'label.daygod.yutang': 'la sala di giada',
  'label.daygod.tianlao': 'la prigione celeste',
  'label.daygod.xuanwu': 'il guerriero oscuro',

  // I 紫白: un numero e un colore ciascuno. Nomi, e il colore qui non pronostica nulla.
  'label.ninestar.yibai': 'uno bianco',
  'label.ninestar.erhei': 'due nero',
  'label.ninestar.sanbi': 'tre giada',
  'label.ninestar.silv': 'quattro verde',
  'label.ninestar.wuhuang': 'cinque giallo',
  'label.ninestar.liubai': 'sei bianco',
  'label.ninestar.qichi': 'sette rosso',
  'label.ninestar.babai': 'otto bianco',
  'label.ninestar.jiuzi': 'nove viola',

  'label.hourmark.guiren': 'il Nobile celeste',
  'label.hourmark.jielu': 'la strada tagliata',
  'label.hourmark.wubuyu': 'l’ora che non incontra',
  'label.hourmark.xishen': 'lo spirito della gioia',
  'label.hourmark.tianguan': 'il Nobile dell’ufficio',
  'label.hourmark.fuxing': 'il Nobile della stella della benedizione',
  'label.hourmark.rilu': 'l’emolumento del giorno',
  'label.hourmark.rijian': 'l’ora che ripete il giorno',
  'label.hourmark.ripo': 'l’ora opposta al giorno',
  'label.hourmark.rihe': 'l’ora unita al giorno',
  'label.hourmark.rihai': 'l’ora che danneggia il giorno',
  'label.hourmark.rixing': 'l’ora punita dal giorno',
  'label.hourmark.xunkong': 'il vuoto della decade del giorno',

  'label.yeargod.taisui': 'la stella dell’anno',
  'label.yeargod.suipo': 'il rompitore dell’anno',
  'label.yeargod.dajiangjun': 'il grande generale',
  'label.yeargod.taiyin': 'il grande yin',
  'label.yeargod.huangfan': 'lo stendardo giallo',
  'label.yeargod.baowei': 'la coda del leopardo',
  'label.yeargod.sangmen': 'la porta del lutto',
  'label.yeargod.diaoke': 'l’ospite in condoglianza',
  'label.yeargod.baihu': 'la tigre bianca',
  'label.yeargod.bingfu': 'il segno della malattia',
  'label.yeargod.sifu': 'il segno della morte',
  'label.yeargod.dasha': 'la grande uccisione',

  'label.yeargod.jiesha': 'l’uccisione che deruba',
  'label.yeargod.zaisha': 'l’uccisione della sciagura',
  'label.yeargod.suisha': 'l’uccisione dell’anno',

  'label.yeargod.dahao': 'il grande spreco',
  'label.yeargod.xiaohao': 'il piccolo spreco',
  'label.yeargod.suizhide': 'la virtù di ramo dell’anno',

  'label.yeargod.suide': 'la virtù dell’anno',
  'label.yeargod.suidehe': 'il compagno della virtù',
  'label.yeargod.suilu': 'l’emolumento dell’anno',

  'label.yeargod.zoushu': 'l’estensore dei memoriali',
  'label.yeargod.boshi': 'l’erudito',
  'label.yeargod.lishi': 'l’uomo forte',
  'label.yeargod.canshi': 'la camera dei bachi',
  'label.yeargod.pobaiwugui': 'i cinque spettri della rovina',

  'label.yeargod.jinshen': 'lo spirito del metallo',

  'label.yeargod.tianguanfu': 'il segno dell’ufficio celeste',
  'label.yeargod.jiutui': 'il ritiro del cauterio',
  'label.yeargod.xunshanluohou': 'Rahula che pattuglia i monti',
  'label.yeargod.duhuo': 'il fuoco solitario',
  'label.yeargod.futiankongwang': 'il vuoto del cielo fluttuante',
  'label.yeargod.yinfutaisui': 'la stella dell’anno degli inferi',

  'label.monthbearing.xiaoyuejian': 'il piccolo fondatore del mese',
  'label.monthbearing.dayuejian': 'il grande fondatore del mese',
  'label.monthbearing.feitianlu': 'l’emolumento volante',
  'label.monthbearing.feitianma': 'il cavallo volante',
  'label.monthbearing.feitianguanfu': 'il segno volante dell’ufficio celeste',
  'label.monthbearing.feidiguanfu': 'il segno volante dell’ufficio terrestre',
  'label.monthbearing.feidasha': 'la grande uccisione volante',

  'label.monthgod.tiande': 'la virtù del cielo',
  'label.monthgod.tiandehe': 'la virtù del cielo congiunta',
  'label.monthgod.yuede': 'la virtù del mese',
  'label.monthgod.yuedehe': 'la virtù del mese congiunta',


  'label.shensha.sanhe': 'l’unione triplice',
  'label.shensha.linri': 'il giorno che presiede',
  'label.shensha.liuhe': 'l’unione sestuplice',
  'label.shensha.dashi': 'la grande ora',
  'label.shensha.youhuo': 'la sventura errante',
  'label.shensha.tiancang': 'il granaio del cielo',
  'label.shensha.guiji': 'il ritorno vietato',
  'label.shensha.yinde': 'la virtù nascosta',
  'label.shensha.yaoan': 'la quiete necessaria',
  'label.shensha.jintang': 'la sala d’oro',
  'label.shensha.puhu': 'il riparo universale',
  'label.shensha.shengxin': 'il cuore del saggio',
  'label.shensha.xushi': 'la discendenza continuata',
  'label.shensha.yangde': 'la virtù yang',
  'label.shensha.tianma': 'il cavallo del cielo',
  'label.shensha.bingjin': 'le armi vietate',
  'label.shensha.tufu': 'il segno della terra',
  'label.shensha.yuesha': 'l’uccisione del mese',
  'label.shensha.dinang': 'il sacco della terra',
  'label.shensha.yuehai': 'il danno del mese',
  'label.shensha.tianli': 'il funzionario del cielo',
  'label.shensha.sili': 'le quattro separazioni',
  'label.shensha.sijue': 'le quattro recisioni',
  'label.shensha.tianshe': 'il perdono del cielo',
  'label.shensha.sixiang': 'i quattro ministri',
  'label.shensha.jieshen': 'lo scioglitore',
  'label.shensha.jiukong': 'i nove vuoti',
  'label.shensha.wuxu': 'le cinque vacuità',
  'label.shensha.wuhe': 'le cinque unioni',
  'label.shensha.wuli': 'le cinque separazioni',

  'label.keti.yuanshou': 'il capo',
  'label.keti.zhongshen': 'il riesame',
  'label.keti.zhiyi': 'conoscere l’uno',
  'label.keti.shehai': 'guadare il danno',
  'label.keti.haoshi': 'la freccia di canna',
  'label.keti.tanshe': 'il colpo di fionda',
  'label.keti.hushi': 'lo sguardo della tigre',
  'label.keti.dongshe': 'la serpe d’inverno, a occhi coperti',
  'label.keti.bieze': 'l’incarico separato',
  'label.keti.bazhuan': 'gli otto concentrati',
  'label.keti.ziren': 'affidarsi a sé',
  'label.keti.zixin': 'fidarsi di sé',
  'label.keti.duchuan': 'la trasmissione ostruita',
  'label.keti.wuyi': 'senza appoggio',
  'label.keti.jinglan': 'il parapetto del pozzo',

  'label.purpose.opening': 'Aprire, viaggiare, un ufficio o un funzionario, commercio',
  'label.purpose.meeting': 'Incontrare qualcuno, matrimonio, chiedere un favore, riposare',
  'label.purpose.wealth': 'Denaro, guadagno, far crescere qualcosa',
  'label.purpose.documents': 'Documenti, una proposta, una nomina, un banchetto',
  'label.purpose.concealment': 'Restare defilati, evitare, ostruire qualcosa',
  'label.purpose.pursuit': 'Riscuotere un credito, competere, incalzare qualcuno',
  'label.purpose.ending': 'Un funerale, una sepoltura, chiudere una cosa',
  'label.purpose.dispute': 'Prendere un ladro, recuperare il maltolto, allarme',

  // Concordano con ciò che qualificano — una stella, una porta — e stanno
  // quindi al femminile, come le relazioni qui sopra.
  'label.strength.wang': 'prospera',
  'label.strength.xiang': 'sostenuta',
  'label.strength.xiu': 'a riposo',
  'label.strength.qiu': 'imprigionata',
  'label.strength.si': 'morente',

  'label.layer.gate': 'porte',
  'label.layer.star': 'stelle',
  'label.layer.both': 'porte e stelle',

  'label.register.qimen.heaven': 'Tavola di cielo',
  'label.register.qimen.earth': 'Tavola di terra',
  'label.register.qimen.palace': 'Palazzo',
  'label.register.qimen.spirit': 'Spirito',
  'label.register.qimen.star': 'Stella',
  'label.register.qimen.gate': 'Porta',

  'label.register.liuren.general': 'Generale',
  'label.register.liuren.heaven': 'Tavola di cielo',
  'label.register.liuren.earth': 'Tavola di terra',
  'label.register.liuren.upper': 'Lezione, il ramo sopra',
  'label.register.liuren.lower': 'Lezione, ciò su cui il ramo poggia',
  'label.register.liuren.branch': 'Trasmissione, il ramo',
  'label.register.liuren.stem': 'Trasmissione, il tronco che copre il ramo',

  'label.register.qizheng.palace': 'Palazzo, il nome e il ramo',
  'label.register.qizheng.governor': 'Governatore',
  'label.register.qizheng.remainder': 'Complemento',
  'label.register.qizheng.house': 'Ciò di cui il palazzo è interrogato',
  'label.register.qizheng.lodge': 'Dimora, e gradi oltre la sua stella',
  'label.register.qizheng.motion': 'In che verso corre',

  'label.register.taiyi.eye': 'Occhio, da cui parte un conto',
  'label.register.taiyi.number': 'Numero del palazzo, nel conto di questa tavola',
  'label.register.taiyi.taiyi': 'Tai Yi, dove sta quest’anno',
  'label.register.taiyi.general': 'Uno dei quattro generali',
  'label.register.taiyi.seat': 'Seggio: un ramo, o un trigramma d’angolo',
  'label.register.taiyi.god': 'Uno dei sedici dèi',

  'label.register.ziwei.rings': 'Anelli, e il decennio',
  'label.register.ziwei.star': 'Una delle quattordici stelle maggiori',
  'label.register.ziwei.minor': 'Una delle altre stelle',
  'label.register.ziwei.ground': 'Terreno: il tronco e il ramo',
  'label.register.ziwei.house': 'Nome del seggio',

  'label.register.bazi.stem': 'Tronco',
  'label.register.bazi.branch': 'Ramo',
  'label.register.bazi.hidden': 'Tronco celato',

  // I tre metodi portano il proprio nome e i due atti no, e la linea fra loro
  // sta in ciò che si nomina, non in chi legge.
  //
  // Qi Men, Liu Ren e Ba Zi sono metodi, e un metodo è una cosa cinese: il suo
  // nome è 奇門遁甲, non una descrizione di cosa fa, quindi viaggia
  // romanizzato e non tradotto come viaggia il nome di una persona. «Quattro
  // pilastri» era una traduzione di 八字, e lasciava quella sezione come
  // l'unica con una glossa addosso fra due vicine chiamate per nome.
  //
  // La consultazione e lo scegliere il momento sono **atti**, non metodi. Lì
  // si nomina qualcosa che il lettore fa, e quello si nomina nella lingua del
  // lettore, come tutto ciò che opera.
  //
  // Senza segni di tono, a differenza di ogni altro nome: sono le forme
  // staccate e maiuscole che un lettore incontra in stampa, non le letture che
  // il motore porta accanto ai propri hanzi.
  'nav.qimen': 'Qi Men',
  'nav.bazi': 'Ba Zi',
  'nav.liuren': 'Liu Ren',
  'nav.qizheng': 'Qi Zheng',
  'nav.ziwei': 'Zi Wei',
  'nav.taiyi': 'Tai Yi',
  // Ogni nome sta accorciato nella barra, come si accorcia parlando: una
  // fila di sei nomi per intero sono sei locuzioni dove il lettore ne cerca
  // una. 八字 non è accorciato perché due caratteri non lasciano niente da
  // accorciare. Dove il nome si dice per intero è `h1.*`, in testa alla
  // pagina che gli appartiene; le ragioni stanno nel catalogo inglese.
  'nav.moments': 'Scegliere il momento',
  'nav.consult': 'Consultazione',
  'nav.sections': 'Sezioni',
  // «Torna su» e non «Torna all'inizio»: il primo è quello che si dice, il
  // secondo è la traduzione di «back to top» fatta parola per parola. E non
  // «Su» da solo, che accanto a una freccia in su non aggiunge la parola che
  // rende leggibile la freccia — è il punto per cui la parola c'è.
  'nav.top': 'Torna su',

  // On the bar under the 太乙 board, which is the whole of the form: a 歲計
  // board is a function of the year and of nothing else.
  'form.year': 'Anno',
  'form.copyTaiyi': 'Copia la tavola come testo',

  // The heading a section is met by, at the top of its own page. The argument
  // is in `en.ts`: five of the eight were headings written for the terminal,
  // and a heading is the first line a reader is handed as the subject. What
  // is settled here is the wording.
  //
  // Maiuscola alla prima parola e basta. La riga è arrivata con l'iniziale
  // maiuscola su ogni parola piena, che è la convenzione dei titoli inglesi —
  // l'intestazione gemella, in `en.ts`, la porta di diritto — e in italiano
  // un titolo maiuscolato parola per parola si legge come un'insegna e non
  // come una frase. È la stessa ragione per cui qui il nome di una sezione si
  // stacca dalla sua glossa con i due punti dove l'inglese mette la lineetta:
  // una convenzione anglo-americana portata di peso dal catalogo accanto.
  'h1.consult': 'Generatore di tavole divinatorie e cosmologiche cinesi',
  // La sezione che percorre carte Qi Men, nominata con la disciplina che
  // compie e con l'arte con cui la compie. L'etichetta della nav non può
  // portarle — un'intestazione dice dove stanno le cose, non di cosa sono
  // fatte — e qui servono a chi legge i risultati.
  //
  // L'arte resta nella riga perché è la riga che va sulla carta: `SectionIntro`
  // stampa l'intestazione e lascia cadere i paragrafi sotto, e un foglio
  // intitolato alla sola disciplina arriverebbe a chi lo riceve senza dire
  // quale arte ha posto quelle ore. 擇日 sta qui come «Ze Ri» e non come
  // glifi, per la regola argomentata in `en.ts` sopra `h1.consult`.
  'h1.moments': 'Ze Ri: scegliere il momento favorevole con il Qi Men Dun Jia',
  // «Carta» e non «tavola», che è la parola con cui la riga è arrivata: qui
  // «tavola» è già una delle due tavole della carta, quella di terra e quella
  // di cielo, e il paragrafo sotto le nomina tutte e due. Una tavola che
  // contiene due tavole è un lettore che rilegge la frase. L'inglese fa lo
  // stesso scambio per una ragione diversa, argomentata in `en.ts`.
  'h1.qimen': 'Qi Men Dun Jia: la carta tattica spazio-temporale',
  // «Quadro», dove la riga è arrivata dicendo «oracolo»: la parola è rifiutata
  // in testa a ogni pagina, e la ragione sta in `en.ts` e in
  // `docs/refusals.md`. «Quadro» è anche la parola con cui questo catalogo
  // chiama la tavola del 六壬 dappertutto — la description la usa, il modulo
  // la usa, la pagina la stampa sopra il disegno.
  'h1.liuren': 'Da Liu Ren: il quadro delle relazioni e degli eventi umani',
  // L'anno esce da questa riga e resta sulla pagina: lo dice la description,
  // il modulo qui sotto si apre su un campo solo ed è l'anno, e la tavola stampa
  // l'anno per cui è stata stesa. Qui si dice invece di che cosa parla un
  // anno di questa tavola.
  // L'argomento per esteso sta in `en.ts`.
  'h1.taiyi': 'Tai Yi Shen Shu: i grandi cicli e i cambiamenti macrocosmici',
  // Il nome glossato, e poi quel che la glossa lascia fuori: l'anello su cui
  // gli undici si leggono. «Dimore» è la parola che `label.lodge.*` usa per
  // tutte e ventotto.
  'h1.qizheng': 'Qi Zheng Si Yu: l’astrologia planetaria e le ventotto dimore lunari',
  // «Seggi», e i dodici qui non sono palazzi: questo catalogo la parola l'ha
  // già spesa due volte, sui nove palazzi di una carta Qi Men e sui dodici di
  // un quadro 七政四餘, che sono un altro anello contato in un altro modo.
  // L'argomento sta in `en.ts`; la tavola qui sotto stampa «i dodici seggi».
  'h1.ziwei': 'Zi Wei Dou Shu: l’astrologia dei dodici seggi',
  // «Di una vita», dove la riga è arrivata dicendo «del Destino»: è il nome
  // convenzionale di quest'arte ed è anche la parola su cui è messa alla
  // prova la testa di ogni pagina. L'argomento sta in `en.ts`. «I quattro
  // pilastri» resta, che è quello che cerca chi cerca il 八字.
  'h1.bazi': 'Ba Zi: i quattro pilastri di una vita',

  // Che cosa dice di sé una pagina, a chi non ci è ancora arrivato.
  //
  // Tre generi di stringa e un solo soggetto. Un `title` è ciò che mostrano
  // una scheda e un risultato di ricerca, tenuto corto perché entrambi lo
  // tagliano comunque; una `description` è la riga sotto quel risultato, e
  // quella che compare quando l'indirizzo viene incollato in una chat; i due
  // paragrafi di `intro` sono gli unici tre che il lettore legge davvero
  // sulla pagina.
  //
  // **Nessuno dei tre può promettere una lettura.** Sono le frasi che più
  // probabilmente incontra chi il sito non lo aprirà mai, ed è quindi il
  // posto peggiore per lasciar intendere l'unica cosa che questo progetto si
  // rifiuta di fare. Dicono che cosa viene calcolato e che cosa viene
  // consegnato, nel registro in cui è scritta l'avvertenza in fondo a ogni
  // pagina.
  //
  // **I nomi portano con sé la loro lettura, e qui non è ornamento.** Chi
  // cerca queste arti cerca 奇門遁甲, oppure `qimen dunjia`, oppure `Qi Men
  // Dun Jia`, e quale delle tre digiti non lo decide questo progetto. I
  // paragrafi dicono il nome per intero, una volta, come lo dice l'interfaccia
  // dappertutto.
  // L'unica descrizione della card in `static/og.png`, per un lettore la cui
  // anteprima non disegna immagini e per uno screen reader che legge un link
  // incollato. Dice che cosa c'è sopra — un sigillo, un nome, sei nomi — e non
  // che cos'è il sito: quello lo dice la description, che le viaggia accanto.
  'meta.card.alt':
    'Il sigillo shipan in cinabro, accanto il nome 式盤 shìpán, e i nomi delle sei arti: Qi Men Dun Jia, Da Liu Ren, Tai Yi Shen Shu, Qi Zheng Si Yu, Zi Wei Dou Shu e Ba Zi.',

  'meta.title.consult': 'Le tavole divinatorie cinesi, calcolate',
  'meta.description.consult':
    'Una domanda, una nascita o un anno: sei tavole divinatorie cinesi, calcolate da un’effemeride, in un prompt da incollare nel tuo assistente IA.',
  'meta.intro.consult.a':
    'Il termine 式盤 shìpán indica la tavola del divinatore: la rappresentazione simbolica del Cielo rotondo che ruota sulla Terra quadrata. shipan calcola con precisione astronomica le strutture tradizionali della cosmologia e della divinazione cinese, dai Tre Sistemi 三式 sānshì all’astrologia dei pilastri e delle stelle.',
  // **L'assistente è qualcosa che usa il lettore, non qualcuno con cui questo
  // sito parla.** Qui c'era «la tavola arriva a ChatGPT», sbagliato nell'unico
  // modo che questo progetto non può permettersi: descrive un sito che manda
  // qualcosa a un'IA, e la nota sulla privacy promette in entrambe le lingue
  // che questo non parla con nessuna e non manda niente. Quel che ne esce è
  // testo; a chi venga mostrato poi è fra il lettore e chi lo riceve, ed è
  // per questo che l'analisi è «tramite assistenti IA» e i due nomi fra
  // parentesi sono un esempio e non una destinazione.
  //
  // «IA» e non «AI», che è la sigla con cui questa frase è arrivata. La
  // description della stessa pagina dice già «assistente IA», e le due
  // starebbero a poche righe di distanza dicendo la stessa cosa in due modi.
  // La sigla italiana è quella che un lettore italiano cerca, ed è anche
  // quella che si legge ad alta voce senza cambiare lingua.
  'meta.intro.consult.b':
    'Seleziona un sistema per generare istantaneamente il quadro cosmologico completo per la tua data o il momento presente. La tavola generata è strutturata in un formato ottimizzato e pronto per la lettura, la conservazione o l’analisi interpretativa avanzata tramite assistenti IA (ChatGPT, Claude).',

  'meta.title.moments': 'Scegliere il momento: Qi Men Dun Jia',
  'meta.description.moments':
    'Ogni ora fra due date posta come carta Qi Men Dun Jia, e l’elenco di quelle che rispondono a ciò che indichi, con la direzione in cui ognuna sta.',
  // «Dello 擇日 zérì», che è la regola dell'articolo scritta sopra
  // `meta.intro.qimen.a`: si accorda con la lettura, e una «z» iniziale vuole
  // l'articolo che vuole lo zaino.
  'meta.intro.moments.a':
    'Nel pensiero classico orientale il tempo non è un flusso uniforme, ma una successione di qualità energetiche differenti. Lo 擇日 zérì è la disciplina che legge quelle qualità prima di intraprendere qualcosa. Indichi che cosa deve valere per un’ora o per un giorno intero (per iniziare un’attività, prendere una decisione, avviare un progetto) e vedi elencati le ore o i giorni che rispondono a quei criteri.',
  // Dice che cosa fa la sezione, che è il mestiere di ogni secondo paragrafo.
  // Il modulo qui sotto ha due gambe, «L’intervallo e il luogo» e «Che cosa
  // cercare»: la frase le tiene tutte e due implicite — il flusso temporale è
  // la prima, i criteri indicati sono la seconda.
  //
  // **Criteri, e mai una classifica di ore.** La frase è arrivata dicendo che
  // la sezione individua le ore «che offrono il massimo supporto e la minore
  // resistenza», che è l'ordinamento di ore rifiutato in `docs/refusals.md`.
  // Quel che resta è «rispondono ai criteri che hai indicato»: i criteri sono
  // del lettore, l'elenco è di chi risponde, e chi valga la pena non è detto
  // da nessuno qui. L'arte è nominata in questa frase e non nel paragrafo
  // sopra, perché questa è la frase su ciò che la sezione fa — e percorre
  // carte 奇門遁甲 e nient'altro, che è anche il motivo per cui in nessuno dei
  // due paragrafi compaiono i 三式 al plurale.
  'meta.intro.moments.b':
    'Attraverso questa sezione puoi analizzare il flusso temporale e individuare le ore e i giorni in cui le configurazioni del 奇門遁甲 qímén dùnjiǎ rispondono ai criteri che hai indicato.',

  'meta.title.qimen': 'Qi Men Dun Jia: poni una carta',
  // Nove stelle e otto delle altre due: il conteggio sbagliato che stava qui e
  // nel paragrafo sotto è argomentato in `en.ts`.
  'meta.description.qimen':
    'Poni una carta Qi Men Dun Jia per un istante e un luogo: nove palazzi, tavola di terra e di cielo, nove stelle, otto porte e otto spiriti.',
  // **L'articolo davanti al nome, che l'inglese non mette e l'italiano
  // vuole.** «奇門遁甲 qímén dùnjiǎ divide un istante» è la costruzione
  // inglese portata di peso: in italiano un nome d'arte in posizione di
  // soggetto prende l'articolo come lo prendono il tango, lo yoga, il taijí.
  // Senza, la frase parte come un'etichetta e non come una proposizione, e il
  // lettore incespica prima ancora di arrivare al verbo.
  //
  // **Si accorda con la lettura e non con il glifo, perché è la lettura che
  // si pronuncia.** Da qui «lo» davanti a 紫微斗數 zǐwēi dǒushù, e lo stesso
  // varrebbe per 式盤 shìpán — «z» e «sh» iniziali vogliono l'articolo che
  // vuole lo zaino e vuole lo show — e «il» davanti alle altre. È la regola
  // dell'ultima riga di `docs/i18n.md`: il nome viaggia con la sua lettura, e
  // qui la lettura decide anche la parola che gli sta davanti.
  //
  // Solo dove il nome è soggetto: in `meta.intro.moments.a` sta dentro
  // «carta 奇門遁甲 qímén dùnjiǎ» e in `meta.intro.consult.a` dentro «il
  // termine 式盤 shìpán», che sono apposizioni e non ne vogliono.
  'meta.intro.qimen.a':
    'Considerato fra i sistemi più articolati dell’antica divinazione imperiale cinese, il 奇門遁甲 qímén dùnjiǎ mappa l’interazione fra Spazio, Tempo e Azione. Nato per la strategia militare, integra l’influenza delle nove stelle, delle otto porte, degli otto spiriti e dei tronchi celesti delle sue due tavole, di terra e di cielo, sulle coordinate geografiche e temporali.',
  // «Nato» al maschile perché il soggetto è l'arte: è la stessa concordanza
  // di `intro.computed`, dove sta la ragione per esteso. E «tronchi celesti»
  // perché 干 in questo catalogo è un tronco — `meta.intro.bazi.a` legge i
  // tronchi nascosti e `meta.intro.liuren.b` mette chi domanda sul tronco del
  // giorno; un gambo sarebbe la terza parola per la stessa cosa.
  //
  // La scuola non è nominata qui, e non per questo resta sottintesa: la
  // description dice «ju per chaibu», il modulo qui sotto porta il metodo fra
  // le sue opzioni, e l'indirizzo di ogni carta le porta tutte. Questo
  // paragrafo dice che cosa ne fa chi legge.
  //
  // E non dice quale direzione sia quella buona. Il superlativo con cui la
  // frase è arrivata, «la direzione strategica più favorevole», è la lettura
  // rifiutata in `docs/refusals.md`, e valutarla è un atto di chi legge:
  // perciò il verbo ha lui per soggetto e la carta per mezzo.
  'meta.intro.qimen.b':
    'Usa questa sezione per stendere la carta di una decisione imminente, o per valutare la direzione strategica di un dato momento.',

  'meta.title.liuren': 'Da Liu Ren: stendi un quadro',
  'meta.description.liuren':
    'Stendi un quadro Da Liu Ren per un istante e un luogo qualsiasi: i dodici rami girati dal generale del mese, le quattro lezioni e le tre trasmissioni.',
  // Quattro lezioni e tre trasmissioni, che è come le chiama il quadro qui
  // sotto: la frase è arrivata con «le Quattro Colonne» e «i Tre Passaggi»,
  // e le colonne sono i quattro pilastri del 八字. L'argomento per esteso sta
  // in `en.ts`. «Tavola di cielo» e «tavola di terra» per la stessa ragione:
  // sono le parole della sezione 奇門遁甲 e della riga «cielo sopra terra» che
  // il quadro stampa, e un piatto sarebbe la terza parola per la stessa cosa.
  'meta.intro.liuren.a':
    'Appartenente alla triade dei Tre Sistemi 三式 sānshì, il 大六壬 dà liùrén è la disciplina dedicata alla comprensione dettagliata delle vicende umane e della vita quotidiana. Il suo quadro è composto dalla tavola di cielo girata su quella di terra, dalle quattro lezioni e dalle tre trasmissioni, e la tradizione legge nelle tre trasmissioni l’inizio, lo svolgimento e la fine di una vicenda.',
  // Quel che non dice più è che non si chiede nessuna nascita. Il modulo non
  // la chiede, quindi niente sulla pagina lascia intendere l'innesto che
  // quella frase rifiutava, e l'argomento sta in `docs/refusals.md` e nelle
  // note. Qui si dice che cosa ne fa chi legge.
  'meta.intro.liuren.b':
    'Genera qui il quadro per analizzare le dinamiche nascoste di un evento, una relazione o una questione pratica.',

  'meta.title.taiyi': 'Tai Yi Shen Shu: tavola di anno, giorno o ora',
  'meta.description.taiyi':
    'La tavola Tai Yi Shen Shu di un anno, un giorno o un’ora: sedici divinità in nove palazzi, con i conti di ospite e ospitante. Non c’è nessuno sopra.',
  // Il seggio di cui i palazzi sono sfalsati esce da qui e non esce dalla
  // pagina: lo stampa `TaiyiReading` sotto la tavola, con
  // `cli.value.taiyiPalaces`, dove il lettore sta contando. L'argomento sta in
  // `en.ts`.
  'meta.intro.taiyi.a':
    'Il 太乙神數 tàiyǐ shénshù è il vertice della divinazione cosmologica imperiale. A differenza dei sistemi centrati sull’individuo, è concepito per osservare le grandi tendenze storiche, i mutamenti ambientali e sociali e le dinamiche collettive di lungo periodo.',
  // Su questa tavola non c'è nessuno, e non lo dice nessuna frase di qui. Il
  // modulo sotto questo paragrafo si apre su un campo solo ed è l'anno, davanti
  // a un lettore che lo vede. Dirlo anche a parole
  // aggiungeva una proposizione a un fatto già sullo schermo. La description
  // tiene la frase piana, per chi non arriva mai.
  'meta.intro.taiyi.b':
    'Questa sezione stende la tavola per esaminare l’architettura dei grandi cicli temporali e comprendere le forze di fondo che muovono i contesti complessi.',

  'meta.title.qizheng': 'Qi Zheng Si Yu: una carta di nascita',
  'meta.description.qizheng':
    'Qi Zheng Si Yu per una nascita: i sette governatori e i complementi, collocati sulle ventotto dimore e sui dodici palazzi.',
  // Four, and the paragraph names four: of them only two are nodes, the third
  // standing at the lunar apogee and the fourth carried by rule rather than by
  // an ephemeris. What that fourth is worth is not said here — the form, the
  // notes and the line under every board carry it, where somebody is deciding
  // rather than arriving. The argument is in `en.ts`.
  //
  // «Complementi» e non «residui», che era la resa letterale di 餘 e in
  // italiano fa pensare per primo allo scarto. Sono l'eccedenza di quattro
  // delle cinque fasi — 羅睺 del fuoco, 計都 della terra, 月孛 dell'acqua,
  // 紫氣 del legno — e completano le fasi che i sette governatori portano,
  // che è quel che «complemento» dice e «residuo» nascondeva. Non sono
  // stelle e non sono corpi: 「在天無象」, in cielo non hanno figura, e le
  // note e il prompt li dicono 隱曜 yǐnyào, corpi in ombra.
  //
  // «Governatori» e non «pianeti», per la ragione che ha fatto nascere la
  // parola: due dei sette sono il Sole e la Luna, che stanno fuori dal conto
  // di cinque che i pianeti sono.
  'meta.intro.qizheng.a':
    'Il 七政四餘 qīzhèng sìyú è la forma classica dell’astrologia oroscopica cinese, fondata sul movimento effettivo dei corpi celesti. Porta il percorso dei sette governatori (il Sole, la Luna e i cinque pianeti) e dei quattro complementi (i due nodi lunari, l’apogeo della Luna e 紫氣 zǐqì) attraverso le ventotto dimore 宿 xiù.',
  // Quel che non dice più è che la latitudine non entra in nessun calcolo.
  // Lo dicono le note, sotto un rifiuto tutto suo, che è dove `CLAUDE.md` lo
  // vuole: nella documentazione e non nel modulo.
  'meta.intro.qizheng.b':
    'Stendi la carta per osservare la mappa del cielo reale e le sue corrispondenze con una nascita o con il momento osservato.',

  'meta.title.ziwei': 'Zi Wei Dou Shu: i dodici seggi',
  'meta.description.ziwei':
    'Un quadro Zi Wei Dou Shu per una nascita: dodici seggi contati dal mese lunare e dall’ora, le stelle che il libro vi colloca, e il grado di ciascuna.',
  // «Lo», che è la regola dell'articolo scritta sopra `meta.intro.qimen.a`: si
  // accorda con la lettura, e «zǐwēi» comincia per z. La frase è arrivata al
  // femminile, «la Zi Wei Dou Shu», e qui i nomi d'arte sono tutti maschili —
  // la stessa concordanza che `intro.computed` elenca per esteso.
  //
  // «La stella viola» nomina l'arte e «la tenuità purpurea» nomina la stella:
  // il nome popolare dell'una e la glossa di `label.ziwei.ziwei` per l'altra
  // sono giuste tutte e due, e non sono lo stesso oggetto.
  'meta.intro.ziwei.a':
    'Lo 紫微斗數 zǐwēi dǒushù, o astrologia della stella viola, è un metodo per l’analisi di una nascita e del percorso personale. Disponendo le stelle nei dodici seggi, traccia una mappa del potenziale individuale e del decennio che ciascun seggio tiene.',
  // Quel che il modulo chiede è una nascita, che è un istante *e un luogo*: la
  // frase è arrivata chiedendo la data. Quel che non dice più è che il sesso
  // lo leggono i grandi limiti e nient'altro, e che il calendario lunare
  // sotto la tavola si computa su 120°E. Il primo sta nel modulo come
  // un'opzione che si può lasciare vuota, il secondo nelle note.
  'meta.intro.ziwei.b':
    'Inserisci data, ora e luogo di nascita per generare il quadro completo dei seggi e delle stelle.',

  'meta.title.bazi': 'Ba Zi: i quattro pilastri di una nascita',
  'meta.description.bazi':
    'I quattro pilastri di una nascita, aperti: tronchi nascosti, dieci divinità, dodici stadi, immagini nayin, cicli di fortuna e i cinque elementi contati.',
  // «Tronchi celesti» e non «gambi», che è la parola con cui la frase è
  // arrivata: 干 in questo catalogo è un tronco dappertutto — i tronchi
  // nascosti nella description, il tronco del giorno in `meta.intro.liuren.b`
  // — e una terza parola per la stessa cosa è una cosa in più da imparare per
  // chi legge. Minuscolo agli elementi e ai quattro pilastri, come li scrive
  // in prosa la description due righe più su: la maiuscola è dell'etichetta,
  // che sta in cima a una colonna.
  'meta.intro.bazi.a':
    'Il 八字 bāzì traduce un momento di nascita (anno, mese, giorno e ora) nelle interazioni dei cinque elementi (legno, fuoco, terra, metallo, acqua) e nelle combinazioni di tronchi celesti e rami terrestri.',
  // **Il verbo ha per soggetto chi legge, ed è tutto ciò che tiene questa
  // riga dentro quello che il motore fa.** Un equilibrio è qualcosa che il
  // lettore esplora; quel che arriva sono i conteggi, zeri compresi, e
  // dichiarare il signore del giorno forte o debole è un passo di un metodo
  // che qui non si compie. La frase che lo diceva con quelle parole non c'è
  // più, e il rifiuto sta nelle note sotto un titolo tutto suo — insieme
  // all'altra cosa che questo paragrafo non dice più, cioè che i cicli di
  // fortuna corrono da un sesso.
  'meta.intro.bazi.b':
    'Calcola la struttura dei quattro pilastri per esplorare l’equilibrio fra gli elementi, le dinamiche personali e le tendenze dei cicli di fortuna.',

  // Il nome è sparito da qui perché lo dice il titolo, quattro righe sopra e
  // dentro lo stesso blocco: «Qi Men Dun Jia: come viene calcolato» sotto
  // «Qi Men Dun Jia — la carta di un istante» non era più testo d'ancora, era
  // una ripetizione. La ragione per cui c'era sta nel catalogo inglese.
  //
  // **«come viene calcolato» e non «come si calcola», che qui dice un'altra
  // cosa.** L'impersonale in italiano promette istruzioni: «come si calcola»
  // è la formula di chi insegna a fare il conto a mano, e la pagina in fondo
  // al link non insegna a farlo — espone da che cosa il motore lo ricava, e i
  // punti in cui le scuole divergono. Il passivo dice quello, e dice anche
  // che il calcolo lo fa qualcun altro, che è metà del senso di andarci.
  //
  // Concorda al maschile perché il soggetto è l'arte e non la tavola: il Qi
  // Men Dun Jia, il Da Liu Ren, il Tai Yi Shen Shu, il Qi Zheng Si Yu, lo Zi
  // Wei Dou Shu, il Ba Zi. Sono tutti maschili, e il titolo qui sopra li ha
  // appena nominati, quindi il participio ha di che accordarsi anche ora che
  // il nome non sta più nella frase.
  'intro.computed': 'Come viene calcolato',
  // Qui il soggetto sono le tavole, perché la consultazione non nomina
  // un'arte e la frase non ha altro a cui appoggiarsi.
  'intro.computed.all': 'Come vengono calcolate queste tavole',

  // Le note e la nota sulla privacy non hanno `intro`: portano entrambe un
  // titolo visibile e la propria riga d'apertura, e una pagina che è già
  // prosa non vuole una prefazione alla prefazione.
  'meta.title.notes': 'Note: cosa calcola questo motore',
  'meta.description.notes':
    'Questa sezione descrive che cosa calcola il motore e quanto è solido il riferimento di ogni numero. È il resoconto dello strumento, non una lettura.',
  // Ogni titolo di questa sezione apre con il nome che la pagina porta in
  // testa e nella navigazione, e spende il resto del budget su ciò che serve
  // a trovarla: chi arriva da una ricerca e chi arriva dal menu devono
  // riconoscere la stessa pagina. Ciò che la pagina contiene — gli strati, i
  // parametri, le fonti — resta detto, ma dopo.
  'meta.title.notes.instruments': 'Strumenti: gli strati, e i parametri di scuola',
  'meta.description.notes.instruments':
    'Ogni tavola che questo motore stende, da che cosa è calcolata, e ogni divergenza di scuola come parametro dichiarato con il proprio valore predefinito.',
  'meta.title.notes.sources': 'Fonti: da dove viene ogni numero, e le prove',
  // «Rung» e non «gradino», che è quello che questa riga diceva. La scelta è
  // argomentata sotto `notes.column.rung`: il termine resta inglese perché è
  // quello che il lettore ritrova nella colonna del registro, nella
  // documentazione e nei messaggi di commit. Detto qui in italiano, gliela
  // faceva incontrare tradotta proprio nella riga che si legge più spesso
  // senza aprire la pagina — e poi mai più.
  'meta.description.notes.sources':
    'Ogni quantità calcolata dal motore, il testo o la misura su cui si regge, e il rung della scala delle prove su cui è stata pesata.',
  'meta.title.notes.refusals': 'Dove si ferma il motore, e perché',
  'meta.description.notes.refusals':
    'I limiti dichiarati di questo motore: lo yongshen, l’ordine delle ore, la data di un esito. Chi li chiede, e perché il confine passa di lì.',
  'meta.title.notes.schools': 'Scuole: che cosa serve per nominarne una',
  'meta.description.notes.schools':
    'Ogni tavola è stesa da una scuola, compresa quella che nessuno ha scelto. Che cosa afferma un valore così, e che cosa serve per dichiararne una nuova.',
  'meta.title.notes.readings': 'Prompt IA: consegnare una tavola a un modello',
  'meta.description.notes.readings':
    'Che cosa succede quando una tavola arriva a un modello: una sola tavola e mai due, calcolata e mai una data, e che cosa un prompt commissiona e vieta.',
  'meta.title.privacy': 'Privacy: quello che chiedi resta tuo',
  'meta.description.privacy':
    'Quello che chiedi resta tuo: nessun account, nessun cookie, nessuna analitica, e nessuna carta scritta in questo browser. Qui il perché.',

  'scheme.label': 'Aspetto',
  'scheme.auto': 'automatico',
  'scheme.light': 'chiaro',
  'scheme.dark': 'scuro',
  'scheme.switch': 'Aspetto: {current}. Passa a {next}.',

  'rain.label': 'Pioggia di glifi dietro la pagina',
  'rain.off': 'spenta',
  'rain.ink': 'monocroma',
  // «color legno», «color acqua»: the invariable «color» takes the phase as
  // it stands, so no article has to agree with five nouns of two genders.
  'rain.phase': 'color {phase}',
  'rain.switch': 'Pioggia di glifi: {current}. Passa a {next}.',

  'snow.label': 'Neve dietro la pagina',
  'snow.on': 'accesa',
  'snow.off': 'spenta',
  'snow.switch': 'Neve: {current}. Premi per averla {next}.',

  'lang.en': 'Inglese',
  'lang.it': 'Italiano',
  'lang.switch': 'Leggi questa pagina in {language}',

  'form.open': 'Cambia istante',
  'form.close': 'Chiudi',
  'form.placeRemove': 'Togli {place}',
  'form.legend': 'L’istante e il luogo',

  'form.coordinates': 'Coordinate',
  'form.coordinatesLatitude': 'Latitudine: gradi, positiva a nord',
  'form.coordinatesLongitude': 'Longitudine: gradi, positiva a est',
  'form.coordinatesRemove': 'Togli le coordinate',
  'form.coordinatesReset': 'Torna a quelle del luogo',
  'form.timezone': 'Fuso orario',

  'form.options': 'Opzioni',
  'form.optionsSet': 'Opzioni modificate: {count}',
  'form.moment': 'L’istante',
  'form.momentNote':
    'Lasciali vuoti e la carta è posta per l’istante in cui premi, nell’ora del luogo qui sopra, che è l’uso classico. Compilali per porre la domanda a un altro momento.',
  'form.momentNow': 'Torna ad adesso',
  'form.group.board': 'Come si stende questo quadro',
  'form.group.instant': 'Come si legge l’istante',
  'form.trueSolarTime': 'Correggi all’ora solare vera',
  'form.pillars.trueSolarTime': 'L’ora si legge',
  'form.pillars.trueSolarTime.true': 'sul Sole: l’orologio è corretto all’ora solare vera',
  'form.pillars.trueSolarTime.false': 'sull’orologio, senza correzione',
  'form.pillars.yearBoundary': 'L’anno dei pilastri comincia',
  'form.pillars.yearBoundary.lichun': 'a 立春 lìchūn, dove gira l’anno solare',
  'form.pillars.yearBoundary.chunjie':
    'a 正月初一 zhēngyuèchūyī, il primo giorno dell’anno lunare',
  'form.pillars.yearBoundary.dongzhi':
    'a 冬至 dōngzhì, il solstizio d’inverno, come lo svolge il 《命理新論》 mìnglǐxīnlùn; il pilastro del mese resta',
  'label.contested': 'qui le scuole divergono',
  'form.bazi.luckGranularity': 'La serie dei decenni si colloca contando',
  'form.bazi.luckGranularity.shichen':
    'giorni interi e doppie ore intere 時辰 shíchén, lasciando cadere il resto: è la lettura classica',
  'form.bazi.luckGranularity.minute': 'fino al minuto',
  'form.bazi.luckGranularity.note':
    'Tre giorni di calendario rispondono a un anno vissuto, un giorno a quattro mesi, una doppia ora a dieci giorni. Le due letture partono da quella regola e si dividono su dove fermarsi, quindi divergono fino a dieci giorni su quando si apre il primo decennio, e quella classica dà giorni d’inizio in multipli di dieci perché è stata letta su un orologio che non aveva minuti.',
  'form.bazi.yinStages': 'Con un signore del giorno yin, i dodici stadi si contano',
  'form.bazi.yinStages.yinni':
    'all’indietro, da un ramo di partenza suo proprio, 陽順陰逆 yángshùnyīnnì',
  'form.bazi.yinStages.tongsheng':
    'in avanti, come per il tronco yang dello stesso elemento, 陰陽同生同死 yīnyángtóngshēngtóngsǐ',
  'form.bazi.yinStages.note':
    'I dodici stadi seguono il signore del giorno dalla nascita al declino e di nuovo alla nascita, uno stadio per ogni ramo. Un signore del giorno yang si conta sempre in avanti, quindi la sua carta è la stessa con entrambe le scelte. Le scelte differiscono quando il signore del giorno è yin: 乙 yǐ, legno yin, è alla nascita in 午 wǔ con la prima scelta e in 亥 hài con la seconda.',
  'form.bazi.siling': 'I giorni di un mese si dividono fra i tronchi che lo governano secondo',
  'form.bazi.siling.yuanhai': 'il canto del 《淵海子平》 yuānhǎizǐpíng',
  'form.bazi.siling.sanming': 'la prima tavola del 《三命通會》 sānmìngtōnghuì',
  'form.bazi.siling.note':
    'Un mese va da un 節 jié al successivo, e ogni suo giorno è governato da un tronco, 人元司令 rényuán sīlìng. I due libri danno ai tronchi un numero di giorni diverso, e in alcuni mesi nominano tronchi diversi. Il giorno del 節 conta come primo, e l’ultimo tronco tiene tutti i giorni che restano. Nel 《三命通會》 sānmìngtōnghuì l’ultimo tronco ha un numero fisso di giorni, e in un mese più lungo di trenta giorni qui gli restano anche quelli in più.',
  'form.ziwei.sihua': 'Le quattro trasformazioni seguono',
  'form.ziwei.sihua.quanshu': 'il 《紫微斗數全書》 zǐwēidǒushùquánshū, che dà a 壬 rén il suo 科 kē a 天府 tiānfǔ',
  'form.ziwei.sihua.zuofu': 'la lettura del 《紫微斗數捷覽》 zǐwēidǒushùjiélǎn e di alcune scuole moderne, che sposta quel 科 kē a 左輔 zuǒfǔ',
  'form.ziwei.sihua.tianxiang':
    'la lettura della 占驗派 zhānyànpài, che sposta il 忌 jì di 庚 gēng da 天同 tiāntóng a 天相 tiānxiàng',
  'form.ziwei.sihua.note':
    'Ciascuna delle altre due letture è la tavola del libro con una cella spostata. Il 《捷覽》 jiélǎn, una stampa del 1581, dà il 科 kē di 壬 rén a 左輔 zuǒfǔ. Lo stampano nello stesso posto un manuale 中州派 zhōngzhōupài e un manuale di 李子陽 Lǐ Zǐyáng, e un manuale 北派 běipài lo traccia così due volte in esempi svolti. La 占驗派 zhānyànpài legge il 忌 jì di 庚 gēng su 天相 tiānxiàng in un giudizio svolto. Entrambe stanno contro una lettura che le due edizioni del 《全書》 quánshū portano, e la cella che una lettura sposta è segnata sulla tavola sotto ciascuna delle tre.',
  'form.taiyi.geHost': 'La condizione 格 gé, un corpo nel palazzo di fronte a 太乙 tàiyǐ, è segnata',
  'form.taiyi.geHost.ke':
    'soltanto per l’occhio, il gran generale e l’aiutante di chi arriva, come nel 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng',
  'form.taiyi.geHost.zhuke':
    'anche per il gran generale e l’aiutante di chi riceve, come nel 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn',
  'form.taiyi.geHost.note':
    'Il primo testo nomina una sola parte dove enuncia questa condizione. Uno studio moderno del secondo ne riproduce una tavola, nella quale il gran generale di chi riceve sta di fronte a 太乙 tàiyǐ ed è segnato allo stesso modo. I due testi sono opere diverse, e qui ciascuno è seguito come proprio.',
  'form.taiyi.ji': 'La tavola si posa su',
  'form.taiyi.ji.nianji': 'un anno, come 歲計 suìjì',
  'form.taiyi.ji.riji': 'un giorno, come 日計 rìjì: una disposizione al giorno, nell’ordine in cui le conta il 《太乙遁局》 tàiyǐdùnjú',
  'form.taiyi.ji.shiji': 'un’ora, come 時計 shíjì: una disposizione ogni ora doppia, in un giro che si apre alla prima ora di un giorno 甲子 jiǎzǐ o 甲午 jiǎwǔ',
  'form.taiyi.ji.note':
    'Le tavole di un anno, di un giorno e di un’ora seguono le stesse regole su tre conti diversi. Le tavole di un giorno e di un’ora contengono 太乙 tàiyǐ, i due occhi, i conti e i loro generali. La tavola di un’ora si legge nella tavola yin dal giorno dopo 夏至 xiàzhì fino a 冬至 dōngzhì, e nella tavola yang nel resto dell’anno. La porta di turno, le tre basi, 五福 wǔfú e 大遊 dàyóu restano sulla tavola di un anno, perché le fonti datano i loro giri con l’anno.',
  'form.taiyi.ji.bar': 'Tavola',
  'form.taiyi.ji.bar.nianji': 'dell’anno · 歲計 suìjì',
  'form.taiyi.ji.bar.riji': 'del giorno · 日計 rìjì',
  'form.taiyi.ji.bar.shiji': 'dell’ora · 時計 shíjì',
  'form.taiyi.dayTable': 'L’anno di una tavola del giorno',
  'form.taiyi.dayTable.solstice':
    'si divide ai solstizi, e i giorni dopo 夏至 xiàzhì si leggono nella tavola yin, come li data il 《太乙遁局》 tàiyǐdùnjú',
  'form.taiyi.dayTable.yang':
    'non si divide, e ogni giorno si legge nella tavola yang, come nei giorni datati dal 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng e dal 《太乙淘金歌》 tàiyǐtáojīngē',
  'form.taiyi.dayTable.note':
    'Ogni giorno riceve una disposizione numerata, da 1 a 72, e il numero è lo stesso con entrambe le letture. A ogni numero corrispondono una disposizione nella tavola yang e un’altra nella tavola yin. Le due letture danno quindi la stessa tavola dal giorno dopo 冬至 dōngzhì fino a 夏至 xiàzhì, e due tavole diverse nel resto dell’anno. Il 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn riporta entrambe le letture, in capitoli diversi.',
  'form.taiyi.yearBoundary': 'L’anno di questa tavola comincia',
  'form.taiyi.yearBoundary.lichun': 'a 立春 lìchūn, dove gira l’anno dei pilastri',
  'form.taiyi.yearBoundary.dongzhi':
    'a 冬至 dōngzhì, il solstizio d’inverno, come lo conta il 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn',
  'form.taiyi.yearBoundary.note':
    'Una tavola stesa su un anno che indichi tu è la stessa tavola con entrambe le scelte. La scelta decide in quale anno cade una data: tra il solstizio d’inverno e 立春 lìchūn, la seconda conta l’anno che sta per aprirsi e la prima quello ancora in corso.',
  'form.taiyi.wenchangTaiyi': 'Quando 文昌 wénchāng sta nel palazzo di 太乙 tàiyǐ, la condizione si chiama',
  'form.taiyi.wenchangTaiyi.qiu': '囚 qiú, come nel 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng',
  'form.taiyi.wenchangTaiyi.guan':
    '關 guān, il nome sotto cui lo elenca il 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn, citando un maestro precedente',
  'form.taiyi.wenchangTaiyi.yan': '掩 yǎn, come lo chiama il 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn dove spiega quella condizione',
  'form.taiyi.wenchangTaiyi.note':
    'Una sola disposizione porta tre nomi nei testi. La tavola è la stessa sotto ciascuno di essi. Cambia il nome della condizione, e con il nome la frase stampata accanto, che per la condizione chiamata così è sempre quella del 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng.',
  'form.taiyi.dayouEye': 'L’occhio del 大遊 dàyóu si conta',
  'form.taiyi.dayouEye.jinjing':
    'riducendo gli anni per il 元法 yuánfǎ, settantadue, come lo conta il 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng',
  'form.taiyi.dayouEye.tongzong':
    'aggiungendo il 盈差 yíngchā, 216, e riducendo per 188, come lo conta il 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn',
  'form.taiyi.dayouEye.note':
    'Entrambi i testi fanno camminare l’occhio da 天道 tiāndào lungo i sedici dèi e lo trattengono due volte, su 乾 qián e su 坤 kūn. Contano gli anni in modo diverso prima del cammino, perciò i due conti lo mettono sullo stesso dio un anno su nove. Ciascun testo enuncia il proprio conto per intero e non data nessuna posizione dell’occhio.',
  'form.ziwei.huoling': '火星 huǒxīng e 鈴星 língxīng sono collocate',
  'form.ziwei.huoling.fixed':
    'ciascuna sul seggio che le dà il triplice dell’anno, che è quanto enuncia il 《紫微斗數全書》 zǐwēidǒushùquánshū',
  'form.ziwei.huoling.hour':
    'contando da quei seggi secondo l’ora di nascita, come stampa un manuale del 1986',
  'form.ziwei.huoling.note':
    'Le due letture partono dagli stessi due seggi, che dà il ramo dell’anno. Il 《全書》 quánshū enuncia i seggi e nessun conteggio, in tre copie. L’altra lettura prende ciascun seggio come il posto dell’ora 子 zǐ e conta in avanti un palazzo per ogni doppia ora, fino all’ora di nascita. Le due letture coincidono quindi soltanto per una nascita nell’ora 子 zǐ.',
  'form.ziwei.daxian': 'Il primo decennio del 大限 dàxiàn si apre',
  'form.ziwei.daxian.adjacent':
    'nel palazzo accanto al 命宮 mìnggōng, come nel 《紫微斗數全書》 zǐwēidǒushùquánshū',
  'form.ziwei.daxian.ming':
    'nel 命宮 mìnggōng stesso, come nel 《紫微斗數捷覽》 zǐwēidǒushùjiélǎn',
  'form.ziwei.daxian.note':
    'Le due letture aprono il primo decennio alla stessa età, che è il numero del quadro 五行局 wǔxíngjú, e camminano nello stesso verso. Si separano sul palazzo in cui sta quel decennio, perciò ogni decennio di una vita cade a un palazzo di distanza tra le due. La prima lettura è del 《全書》 quánshū, in tre copie. La seconda è svolta nei due versi in una stampa del 1581 ed enunciata di nuovo in un manuale del 1986.',
  'form.ziwei.changsheng': 'L’anello di 長生 chángshēng si percorre',
  'form.ziwei.changsheng.gender':
    'in avanti per un uomo e a ritroso per una donna, come enuncia il 《紫微斗數全書》 zǐwēidǒushùquánshū',
  'form.ziwei.changsheng.polarity':
    'in avanti per un uomo nato in un anno yang o una donna nata in un anno yin, e a ritroso per gli altri, come enuncia il 《紫微斗數捷覽》 zǐwēidǒushùjiélǎn',
  'form.ziwei.changsheng.note':
    'Le due letture fanno partire l’anello dallo stesso palazzo, che dà il quadro 五行局 wǔxíngjú. Lo percorrono nello stesso verso per una nascita in un anno yang e in versi opposti per una nascita in un anno yin. La prima lettura è la frase del 《全書》 quánshū, in tre copie. La seconda è svolta nei due versi in una stampa del 1581, e la segue anche la maggior parte delle carte disegnate in una stampa Ming del 《全書》 quánshū.',
  'form.ziwei.palacePhase': 'La fase di ciascun palazzo è',
  'form.ziwei.palacePhase.branch': 'la fase del suo ramo terrestre',
  'form.ziwei.palacePhase.jielan':
    'la fase che gli dà il 《紫微斗數捷覽》 zǐwēidǒushùjiélǎn, in una tavola dei dodici',
  'form.ziwei.palacePhase.note':
    'Questa scelta stabilisce la tinta di ciascun palazzo e che cosa mostra la lente fra una stella e il palazzo in cui si trova. Nessuna stella si sposta. Le due letture concordano su sei palazzi e si separano sugli altri sei, che sono 丑 chǒu, 辰 chén, 巳 sì, 未 wèi, 申 shēn e 戌 xū. Il 《紫微斗數全書》 zǐwēidǒushùquánshū svolge un solo palazzo, 寅 yín, e 寅 yín è legno in entrambe le letture. La prima lettura estende quell’unico caso a tutti e dodici i palazzi, e nessun testo letto qui la enuncia per i dodici. La seconda lettura è enunciata per intero in una stampa del 1581.',
  'form.ziwei.yearBoundary': 'L’anno di questa tavola comincia',
  'form.ziwei.yearBoundary.lichun': 'a 立春 lìchūn, dove gira l’anno solare',
  'form.ziwei.yearBoundary.chunjie':
    'a 正月初一 zhēngyuèchūyī, il primo giorno dell’anno lunare',
  'form.ziwei.yearBoundary.note':
    'Due tavole sulla stessa pagina tagliano l’anno in due punti, e nessuno dei due è uno sbaglio. I pilastri girano a 立春 lìchūn, come fa ogni almanacco che stampa quattro pilastri; questa tavola conta il mese e il giorno sul calendario lunare, e l’anno aperto a 正月初一 zhēngyuèchūyī, il computo coerente con il resto. Una nascita nelle settimane fra i due dispone due tavole diverse, dato che è il tronco dell’anno a insediare le quattro trasformazioni.',
  'form.pillars.dayBoundary': 'Il giorno comincia',
  'form.pillars.dayBoundary.zishi': 'all’ora del Topo 子時 zǐshí, alle 23:00',
  'form.pillars.dayBoundary.midnight': 'a mezzanotte, alle 00:00',
  'form.qimen.method': 'Il ju si determina',
  'form.qimen.method.chaibu': 'dal giorno, per tratti di cinque: 拆補 chāibǔ',
  'form.qimen.method.maoshan':
    'dal primo istante del termine, per tratti di cinque: 茅山 máoshān',
  'form.qimen.method.zhirun': 'per blocchi interi, con l’intercalazione: 置閏 zhìrùn',
  'form.qimen.spirits': 'Il quinto e il sesto spirito prendono il nome',
  'form.qimen.spirits.dun':
    'dalla metà dell’anno 陰陽異名 yīnyángyìmíng: 勾陳 gōuchén e 朱雀 zhūquè in una carta yang, 白虎 báihǔ e 玄武 xuánwǔ in una yin',
  'form.qimen.spirits.fixed':
    'sempre allo stesso modo: gli stessi otto nomi stanno in entrambi i dun, come li ha il 《御定奇門寶鑑》 yùdìngqíménbǎojiàn',
  'form.qimen.spirits.baihu':
    'dalla metà dell’anno, ma con 白虎 báihǔ tenuto al quinto seggio nella carta yang: la tavola del 《奇門遁甲全局》 qíméndùnjiǎquánjú',
  'form.qimen.spirits.huwu':
    'sempre dalla carta yin, in entrambi i dun: 白虎 báihǔ e 玄武 xuánwǔ stanno in una carta yang come in una yin, come nelle tavole orarie del 《御定奇門大全》 yùdìngqíméndàquán',
  'form.qimen.spiritSeat': 'Il primo degli spiriti, 值符 zhífú, si colloca',
  'form.qimen.spiritSeat.tianpan':
    'dove sta il capo 值符 zhífú sulla tavola di cielo, a ogni ora, come nelle tavole orarie del 《御定奇門大全》 yùdìngqíméndàquán',
  'form.qimen.spiritSeat.yinshi':
    'dalla tavola di cielo in un’ora da 甲 jiǎ a 戊 wù, e dalla tavola di terra in un’ora da 己 jǐ a 癸 guǐ, come nel commento del 《奇門秘訣》 qíménmìjué',
  'form.qimen.spiritSeat.note':
    'Gli altri sette spiriti seguono il primo intorno ai palazzi, nello stesso ordine in entrambe le letture. La prima lettura lo colloca dove sta il capo sulla tavola di cielo. La seconda fa lo stesso nelle cinque ore il cui tronco va da 甲 jiǎ a 戊 wù; nelle cinque il cui tronco va da 己 jǐ a 癸 guǐ lo colloca dove sta il capo sulla tavola di terra, e così fa ogni volta che il capo cade sul palazzo centrale. Dove i due posti sono diversi, ogni spirito sta in un altro palazzo.',
  // Whether the lens may relate the eight spirits by the five phases, and by
  // which phases. Nothing on the board moves under any of the three.
  'form.qimen.spiritPhase': 'Nella lente, gli spiriti',
  'form.qimen.spiritPhase.none':
    'si possono isolare come gruppo e restano senza relazioni, come nel 《奇門遁甲現代應用技術》 qíméndùnjiǎxiàndàiyìngyòngjìshù',
  'form.qimen.spiritPhase.branch':
    'prendono la fase del ramo a cui ciascuno corrisponde, come nel 《奇門秘訣》 qíménmìjué',
  'form.qimen.spiritPhase.huaqi':
    'prendono le fasi del 《奇門遁甲秘笈大全》 qíméndùnjiǎmìjídàquán, dove 值符 zhífú è fuoco e 螣蛇 téngshé è terra',
  'form.qimen.spiritPhase.taiyinshui':
    'prendono le stesse fasi con 太陰 tàiyīn come acqua, come le stampa il 《奇門旨歸》 qíménzhǐguī',
  'form.qimen.spiritPhase.note':
    'Questa scelta riguarda solo la lente: decide se gli spiriti si possono mettere in relazione con il resto della tavola secondo le cinque fasi, e la tavola resta la stessa. Con tutte le letture tranne la prima ogni spirito ha una fase. La seconda e la terza lettura danno la stessa fase a otto dei dieci nomi e si separano su 值符 zhífú e 螣蛇 téngshé. La quarta lettura è la terza con una sola fase cambiata: 太陰 tàiyīn è acqua invece che metallo. Il 《奇門旨歸》 qíménzhǐguī copia la sua lista dall’opera su cui si basa la terza lettura, ed è l’unico testo letto che dia l’acqua.',
  'form.qimen.plate': 'Le stelle, i tronchi e le porte sopra i palazzi si muovono',
  'form.qimen.plate.zhuan':
    'girandoli sugli otto palazzi esterni, come nel 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng',
  'form.qimen.plate.fei':
    'portando l’intera tavola di terra, stelle e tronchi insieme, per tutti e nove i palazzi, e le porte per gli otto esterni, come nel 《奇門法竅》 qíménfǎqiào',
  'form.qimen.plate.xingfei':
    'facendo volare stelle e tronchi per tutti e nove i palazzi mentre le porte continuano a girare, come sostiene il 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng',
  'form.qimen.plate.note':
    'Le tre letture pongono la stella del capo sul palazzo del tronco dell’ora. Si separano sul modo in cui il resto la segue. La prima fa girare stelle e porte lungo l’anello degli otto palazzi esterni e lascia il centro dov’è. La seconda conta le stelle per tutti e nove i palazzi nell’ordine del 洛書 luòshū, centro compreso, in avanti in una carta yang e all’indietro in una carta yin, e fa girare le porte sugli otto. La terza sposta ogni stella dello stesso numero di palazzi in entrambe le metà dell’anno, e sposta le porte lungo gli otto palazzi esterni nell’ordine dei loro numeri. La sua porta del capo non sta mai al centro: nell’ora in cui ci arriverebbe, resta dov’era.',
  'form.qimen.gateSeats': 'Sulla tavola volante, le porte si portano',
  'form.qimen.gateSeats.eight':
    'sugli otto palazzi esterni, e la porta del capo non sta mai al centro, come nel 《奇門法竅》 qíménfǎqiào',
  'form.qimen.gateSeats.nine':
    'su tutti e nove i palazzi, con 中 zhōng, il centro, come nona porta su cui può stare anche la porta del capo, come nel 《奇門遁甲鳴法》 qíméndùnjiǎmíngfǎ e nel 《奇門旨歸》 qíménzhǐguī',
  'form.qimen.gateSeats.note':
    'In entrambe le letture le porte conservano l’ordine dei loro palazzi di casa e si spostano di tanti palazzi quanti ne ha percorsi la porta del capo. Con otto porte il palazzo centrale resta senza porta. Con nove porte ogni palazzo ne ha una, e quando anche gli spiriti sono nove il palazzo centrale non viene alloggiato in nessun altro palazzo.',
  'form.qimen.spiritRing': 'Sulla tavola volante, gli spiriti',
  'form.qimen.spiritRing.eight':
    'sono otto, disposti intorno agli otto palazzi esterni a partire dallo spirito del capo, come nel 《奇門法竅》 qíménfǎqiào',
  'form.qimen.spiritRing.nine':
    'sono nove, tra cui 太常 tàicháng, e volano per tutti e nove i palazzi a partire dallo spirito del capo, come nel 《奇門遁甲鳴法》 qíméndùnjiǎmíngfǎ e nel 《奇門旨歸》 qíménzhǐguī',
  'form.qimen.system': 'La tavola si posa',
  'form.qimen.system.shijia':
    'sull’ora, come tavola 時家 shíjiā: tronchi in cielo e in terra, nove stelle, e otto porte e otto spiriti, oppure nove porte e nove spiriti su una delle tavole volanti',
  'form.qimen.system.rijia':
    'sul giorno, come tavola 日家 rìjiā: otto porte e nove stelle proprie',
  'form.qimen.system.yuejia':
    'sul mese, come tavola 月家 yuèjiā: la tavola dell’ora posata sul pilastro del mese, sempre nella metà yin',
  'form.qimen.system.nianjia':
    'sull’anno, come tavola 年家 niánjiā: la tavola dell’ora posata sul pilastro dell’anno, sempre nella metà yin',
  // The same choice in the bar over the board, where it is changed without
  // opening the form: short, since an option of a select holds one line.
  'form.qimen.system.bar': 'Tavola',
  'form.qimen.system.bar.shijia': 'dell’ora · 時家 shíjiā',
  'form.qimen.system.bar.rijia': 'del giorno · 日家 rìjiā',
  'form.qimen.system.bar.yuejia': 'del mese · 月家 yuèjiā',
  'form.qimen.system.bar.nianjia': 'dell’anno · 年家 niánjiā',
  'form.qimen.system.note':
    'La tavola dell’ora e la tavola del giorno sono due tavole distinte, e hanno in comune le otto porte. La tavola dell’ora posa nove tronchi sui palazzi, che sono la tavola di terra, e muove sopra di essi i tronchi della tavola di cielo, nove stelle e otto spiriti. La tavola del giorno è fatta delle otto porte e di nove stelle proprie, la prima delle quali è 太乙 tàiyǐ. Si posa soltanto sul giorno e sulla stagione, quindi tutte le ore di uno stesso giorno hanno la stessa tavola del giorno. La tavola dell’anno si posa come la tavola dell’ora, con il pilastro dell’anno al posto del pilastro dell’ora. Conta sempre come una tavola della metà yin, e il suo numero viene dal periodo di sessant’anni in cui cade l’anno; quindi tutti i giorni di uno stesso anno hanno la stessa tavola dell’anno. La tavola del mese si posa allo stesso modo sul pilastro del mese, e il suo numero viene dai cinque anni in cui cade il mese; quindi tutti i giorni di uno stesso mese hanno la stessa tavola del mese.',
  'form.qimen.dayGates': 'Le altre sette porte seguono 休門 xiūmén',
  'form.qimen.dayGates.fei':
    'volando per gli otto palazzi esterni nell’ordine dei loro numeri, come le dispone il 《金函玉鏡奇門遁甲秘笈全書》 jīnhányùjìngqíméndùnjiǎmìjíquánshū',
  'form.qimen.dayGates.zhuan':
    'girando sugli otto palazzi esterni, come le dispone la tavola 《日家奇門》 rìjiāqímén',
  'form.qimen.dayGates.shun':
    'girando sugli otto palazzi esterni nel verso del sole in ogni giorno, come le dispongono le sessanta tavole del 《寶鏡圖》 bǎojìngtú',
  'form.qimen.dayGates.note':
    'Le tre letture tengono 休門 xiūmén su un palazzo per tre giorni e poi la spostano sul successivo, attraverso gli otto palazzi esterni. Si separano sul posto delle altre sette porte. La prima lettura conta tutte e otto le porte insieme lungo i palazzi nell’ordine del 洛書 luòshū, e conta allo stesso modo per tutto l’anno. La seconda lettura porta le sette porte lungo l’anello dietro 休門 xiūmén, in un verso nei giorni di tronco yang e nel verso opposto nei giorni di tronco yin. La terza lettura le porta lungo l’anello sempre nello stesso verso, ogni giorno. Nella seconda e nella terza lettura, nella metà yin dell’anno il conto di 休門 xiūmén comincia dal palazzo opposto e lo percorre all’indietro.',
  'form.qimen.dayDun': 'L’anno di una tavola del giorno',
  'form.qimen.dayDun.solstice':
    'si divide a 冬至 dōngzhì e a 夏至 xiàzhì in una metà yang e una metà yin, come nel 《金函玉鏡奇門遁甲秘笈全書》 jīnhányùjìngqíméndùnjiǎmìjíquánshū',
  'form.qimen.dayDun.yang':
    'non si divide, e ogni giorno si posa come un giorno yang, come prescrive il 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng e come sono le sessanta tavole del 《寶鏡圖》 bǎojìngtú',
  'form.qimen.dayRest': 'Da un giorno 甲子 jiǎzǐ, il conto di 休門 xiūmén si apre',
  'form.qimen.dayRest.kan':
    'dal palazzo di 坎 kǎn, come nel 《金函玉鏡奇門遁甲秘笈全書》 jīnhányùjìngqíméndùnjiǎmìjíquánshū e nel 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng',
  'form.qimen.dayRest.siqi':
    'da un palazzo che cambia ogni quattro termini solari, come nelle strofe 大八門逐日出行訣 dàbāménzhúrìchūxíngjué',
  'form.qimen.dayRest.note':
    'La tavola del giorno tiene 休門 xiūmén su un palazzo per tre giorni e riprende il conto da capo a ogni giorno 甲子 jiǎzǐ. Con la prima lettura il conto si apre da 坎 kǎn; quando le altre sette porte girano e l’anno è diviso, la metà yin lo apre da 離 lí e lo percorre all’indietro. Le strofe dividono invece l’anno in sei parti. Da 冬至 dōngzhì il conto si apre da 坎 kǎn, poi da 兌 duì, poi da 巽 xùn; da 夏至 xiàzhì si apre da 離 lí, poi da 震 zhèn, poi da 乾 qián; e procede sempre in avanti. Le strofe danno il posto della sola 休門 xiūmén: le altre sette porte la seguono secondo la scelta fatta sopra. Le nove stelle restano dove sono.',
  'form.qimen.xishenHour': 'Lo spirito della gioia 喜神 xǐshén segna',
  'form.qimen.xishenHour.wuhu':
    'un’ora al giorno, come la calcola il 《協紀辨方書》 xiéjìbiànfāngshū',
  'form.qimen.xishenHour.wushu':
    'ogni ora il cui tronco è 丙 bǐng o 丁 dīng, una regola riferita dal 《協紀辨方書》 xiéjìbiànfāngshū',
  'form.qimen.xishenHour.note':
    'La tavola di un giorno elenca le dodici ore di quel giorno e segna quelle che portano un nome. Con la prima lettura 喜神 xǐshén segna una sola ora, quella da cui si legge la sua direzione del giorno. Con la seconda lettura segna da due a quattro ore, e l’ora della prima lettura è sempre tra queste. Il palazzo in cui 喜神 xǐshén sta per quel giorno è lo stesso con entrambe le letture.',
  'form.qimen.dayDun.note':
    'Nella metà yang le nove stelle avanzano di un palazzo ogni giorno, e nella metà yin arretrano di un palazzo. Con la prima lettura la tavola di un giorno dipende quindi dalla stagione oltre che dal giorno. Con la seconda lettura le stelle dipendono solo dal giorno, e ciascuno dei sessanta giorni ha una sola tavola per tutto l’anno, a meno che le porte si aprano secondo i termini solari.',
  'form.qimen.yearYuan': 'I tre periodi di sessant’anni di una tavola dell’anno prendono',
  'form.qimen.yearYuan.yisiqi':
    'le tavole 1, 4 e 7, come le danno il 《遁甲演義》 dùnjiǎ yǎnyì e il 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng',
  'form.qimen.yearYuan.yiqisi':
    'le tavole 1, 7 e 4, come le danno le tabelle 年家奇門定局 niánjiāqíméndìngjú del 遁甲集成 dùnjiǎ jíchéng',
  'form.qimen.yearYuan.note':
    'Un giro di centottant’anni si divide in tre periodi di sessant’anni: il superiore 上元 shàngyuán, il medio 中元 zhōngyuán e l’inferiore 下元 xiàyuán. Un periodo superiore si è aperto nel 1684, quindi il periodo dal 1984 al 2043 è inferiore. Le due letture posano entrambe il periodo superiore sulla tavola 1. Ai periodi medio e inferiore danno gli stessi due numeri in ordine inverso, quindi le due letture posano tavole diverse in centoventi anni su centottanta.',
  'form.qimen.monthYuan': 'I cinque anni in cui cade una tavola del mese prendono',
  'form.qimen.monthYuan.ziwu':
    'la tavola 1 quando si aprono su un anno di 子 zǐ, 午 wǔ, 卯 mǎo o 酉 yǒu, la tavola 4 su un anno di 寅 yín, 申 shēn, 巳 sì o 亥 hài, e la tavola 7 su un anno di 辰 chén, 戌 xū, 丑 chǒu o 未 wèi, come le danno il 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng e il 《奇門法竅》 qíménfǎqiào',
  'form.qimen.monthYuan.yinshen':
    'la tavola 1 quando si aprono su un anno di 寅 yín, 申 shēn, 巳 sì o 亥 hài, la tavola 7 su un anno di 子 zǐ, 午 wǔ, 卯 mǎo o 酉 yǒu, e la tavola 4 su un anno di 辰 chén, 戌 xū, 丑 chǒu o 未 wèi, come le dà il 《遁甲演義》 dùnjiǎ yǎnyì',
  'form.qimen.monthYuan.yiqisi':
    'la tavola 1 quando si aprono su un anno di 子 zǐ, 午 wǔ, 卯 mǎo o 酉 yǒu, la tavola 7 su un anno di 寅 yín, 申 shēn, 巳 sì o 亥 hài, e la tavola 4 su un anno di 辰 chén, 戌 xū, 丑 chǒu o 未 wèi, come le danno le tabelle 月家奇門定局 yuèjiāqíméndìngjú del 遁甲集成 dùnjiǎ jíchéng',
  'form.qimen.monthYuan.note':
    'Una tavola del mese conta gli anni in periodi di cinque, sessanta mesi ciascuno, e ogni periodo si apre su un anno il cui tronco è 甲 jiǎ o 己 jǐ. Il ramo di quell’anno d’apertura decide quale tavola prendono i cinque anni. Le prime due letture non posano mai la stessa tavola del mese. La terza coincide con la prima quando l’anno d’apertura è di 子 zǐ, 午 wǔ, 卯 mǎo o 酉 yǒu, e con la seconda quando è di 辰 chén, 戌 xū, 丑 chǒu o 未 wèi.',
  'form.qimen.monthTurn': 'Un periodo di cinque anni lascia il posto al successivo',
  'form.qimen.monthTurn.nianzhu':
    'insieme al pilastro dell’anno, a 立春 lìchūn se l’inizio dell’anno non viene spostato',
  'form.qimen.monthTurn.jiazi':
    'al mese 甲子 jiǎzǐ, come nelle tabelle 月家奇門定局 yuèjiāqíméndìngjú del 遁甲集成 dùnjiǎ jíchéng',
  'form.qimen.monthTurn.note':
    'Cinque anni contengono sessanta mesi, e il primo dei sessanta nomi, 甲子 jiǎzǐ, cade a dicembre, circa due mesi prima di 立春 lìchūn. Con la prima lettura quel mese e il successivo, 乙丑 yǐchǒu, appartengono ancora ai cinque anni che si chiudono. Con la seconda lettura appartengono già ai cinque che seguono, e un periodo percorre in ordine tutti e sessanta i nomi. Le due letture posano tavole diverse in quei due mesi su sessanta e la stessa tavola negli altri.',
  'form.qimen.earth': 'La stagione della terra è',
  'form.qimen.earth.quarters': 'l’intero mese che chiude ciascuna stagione',
  'form.qimen.earth.eighteen':
    'gli ultimi diciotto giorni prima che si apra ciascuna stagione, come enuncia il 《大六壬精解》 dàliùrénjīngjiě',
  'form.qimen.earth.note':
    'Quattro mesi dell’anno chiudono una stagione, e alla loro fine la fase in stagione è la terra. La prima lettura dà alla terra quei quattro mesi interi. La seconda le dà diciotto giorni alla fine di ciascuno e lascia il resto del mese alla stagione che esso chiude. Per circa dodici giorni di ciascuno di quei quattro mesi le due letture pesano quindi ogni stella e ogni porta della tavola contro una stagione diversa.',
  'form.qimen.centreLodging': 'Il palazzo centrale alloggia',
  'form.qimen.centreLodging.kun': 'sempre in 坤 kūn, come nel 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng',
  'form.qimen.centreLodging.dun':
    'in 坤 kūn in una carta yang e in 艮 gèn in una carta yin, come nel 《漢陰居士歌》 hànyīnjūshìgē; il 《御定奇門寶鑑》 yùdìngqíménbǎojiàn la riporta da una copia variante',
  'form.qimen.centreLodging.dunni':
    'in 艮 gèn in una carta yang e in 坤 kūn in una carta yin, lettura che il 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng riporta come di un testo più antico',
  'form.qimen.centreLodging.bajie':
    'nel palazzo del trigramma che governa la stagione, passando per tutti e otto in un anno, come sostiene il 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng',
  'form.qimen.centreLodging.siyu':
    'in uno dei quattro palazzi d’angolo, un angolo per stagione, lettura che il 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng riporta come di un altro maestro',
  'form.qimen.centreLodging.note':
    'Il palazzo centrale non ha una direzione e non ha una porta propria. Ciò che il conteggio vi colloca si legge perciò in un altro palazzo, e prende con sé la porta di quel palazzo. Lo scaffale conserva cinque letture di quale palazzo sia. Due delle cinque sono note soltanto da un testo che espone la lettura e poi la contesta.',
  'form.qimen.earthPlate': 'La tavola di terra si stende',
  'form.qimen.earthPlate.yuan':
    'una volta per le sessanta ore di un 元 yuán, come nel 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng',
  'form.qimen.earthPlate.xun':
    'di nuovo all’inizio di ogni decade di ore, come sostiene il 《奇門遁甲折衷》 qíméndùnjiǎzhézhōng',
  'form.qimen.earthPlate.note':
    'La tavola di terra è l’insieme dei nove tronchi posati sui nove palazzi, e tutto il resto della carta si legge contro di essa. La prima lettura tiene una sola tavola di terra per sessanta ore. La seconda ne comincia una nuova ogni dieci ore, dal palazzo in cui quella decade ha inizio. Le due letture condividono quindi la tavola di terra per le prime dieci ore delle sessanta e poggiano su tavole diverse per le altre cinquanta.',
  'form.qimen.centreTravel':
    'Quando il capo 值符 zhífú e la porta del capo 值使 zhíshǐ cadono sul palazzo centrale, si leggono',
  'form.qimen.centreTravel.stay':
    'nel palazzo in cui il centro alloggia, come nel 《御定奇門寶鑑》 yùdìngqíménbǎojiàn',
  'form.qimen.centreTravel.travel':
    'nel palazzo centrale stesso: 《奇門遁甲金鏡寶鑑》 qíméndùnjiǎjīnjìngbǎojiàn',
  'form.qimen.centreStem': 'Quando i tronchi sopra i palazzi girano, il tronco del palazzo centrale',
  'form.qimen.centreStem.centre': 'resta nel palazzo centrale',
  'form.qimen.centreStem.host':
    'si sposta con il tronco del palazzo in cui il centro alloggia, e si legge dove quel tronco arriva, come nelle tavole orarie del 《御定奇門大全》 yùdìngqíméndàquán',
  'form.qimen.centreStem.note':
    'Il palazzo in cui il centro alloggia ha due tronchi nella colonna della terra: il proprio e quello del centro. Quando i tronchi sopra i palazzi girano, il suo tronco passa in un altro palazzo. Le due letture si separano su un punto solo: se il tronco del centro passa insieme a lui. La stella, la porta e lo spirito di ogni palazzo restano gli stessi in entrambe.',
  'form.qimen.dingTomb': 'Il tronco 丁 dīng è segnato in tomba quando sta',
  'form.qimen.dingTomb.gen':
    'nel palazzo di 艮 gèn, come nel 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng',
  'form.qimen.dingTomb.qian':
    'nel palazzo di 乾 qián, insieme a 丙 bǐng, come nel 《遁甲符應經》 dùnjiǎfúyìngjīng e nel 《奇門遁甲金鏡寶鑑》 qíméndùnjiǎjīnjìngbǎojiàn',
  'form.qimen.dingTomb.note':
    'Un tronco è in tomba quando il giro della tavola di cielo lo porta nell’unico palazzo in cui la sua forza finisce, e la tavola segna quel palazzo. Le due letture concordano sul palazzo di 乙 yǐ e su quello di 丙 bǐng. Per 丁 dīng la prima indica 艮 gèn e la seconda indica 乾 qián, dove è in tomba anche 丙 bǐng. La scelta sposta quel solo segno e nient’altro sulla tavola.',
  'form.qimen.yiTomb': 'Il tronco 乙 yǐ è segnato in tomba quando sta',
  'form.qimen.yiTomb.kun':
    'nel palazzo di 坤 kūn, come nel 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng, nel 《遁甲符應經》 dùnjiǎfúyìngjīng e nel 《奇門遁甲金鏡寶鑑》 qíméndùnjiǎjīnjìngbǎojiàn',
  'form.qimen.yiTomb.qian':
    'nel palazzo di 乾 qián, insieme a 丙 bǐng, come nel verso del 《奇門遁甲秘笈大全》 qíméndùnjiǎmìjídàquán',
  'form.qimen.yiTomb.note':
    'Un tronco è in tomba quando il giro della tavola di cielo lo porta nell’unico palazzo in cui la sua forza finisce, e la tavola segna quel palazzo. Quasi tutti i testi mettono la tomba di 乙 yǐ in 坤 kūn. Un verso la mette in 乾 qián, accanto alla tomba di 丙 bǐng, e il commento del 《奇門秘訣》 qíménmìjué sostiene lo stesso palazzo. La scelta sposta quel solo segno e nient’altro sulla tavola.',
  'form.qimen.menpo': 'Il nome 門迫 ménpò spetta a una porta',
  'form.qimen.menpo.menzhigong':
    'che domina il palazzo in cui sta, come nel 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng',
  'form.qimen.menpo.gongzhimen':
    'che il palazzo in cui sta domina, come nel 《吉凶格解》 jíxiōnggéjiě, che chiama 宮迫 gōngpò una porta che domina il proprio palazzo',
  'form.qimen.menpo.note':
    'Ogni palazzo dice in che rapporto stanno l’elemento della sua porta e il proprio, e questo rapporto è lo stesso nelle due letture. Le due letture danno il nome 門迫 ménpò a rapporti diversi. La prima lettura lo dà a una porta che domina il proprio palazzo. La seconda lo dà a una porta dominata dal proprio palazzo, e chiama 宮迫 gōngpò una porta che domina il proprio palazzo. La scelta sposta quei segni e nient’altro sulla tavola.',
  'form.qimen.leap': 'Sotto il 置閏 zhìrùn, il blocco di tre ju che si ripete cade',
  'form.qimen.leap.solstice':
    'appena prima di un solstizio, in 芒種 mángzhòng o in 大雪 dàxuě, come nel 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng',
  'form.qimen.leap.runyue':
    'nel termine sotto cui cade il mese intercalare 閏月 rùnyuè dell’anno, come nel 《奇門遁甲金鏡寶鑑》 qíméndùnjiǎjīnjìngbǎojiàn',
  'form.qimen.leap.note':
    'Sotto il 置閏 zhìrùn ogni termine è servito da un blocco di quindici giorni, e un termine dura un po’ di più. Ogni qualche anno il metodo ripete un blocco, perché i blocchi restino al passo con il Sole. La prima lettura lo ripete quando lo scarto supera i nove giorni, appena prima del solstizio che segue. La seconda lettura ripete il termine sotto cui cade il mese intercalare, e lo ripete in ogni anno che ha un mese intercalare. Circa una volta ogni cinquant’anni due mesi intercalari sono troppo vicini perché la seconda ripetizione ci stia; l’ultima volta è successo fra il 2017 e il 2020. Per quegli anni il motore stende la tavola senza la ripetizione, finché un testo non tratterà il caso. La scelta sposta i ju dei giorni intorno al blocco ripetuto.',
  'form.qimen.deshi': 'Una meraviglia, 乙 yǐ, 丙 bǐng o 丁 dīng, è segnata 三奇得使 sānqídéshǐ quando sta sulla tavola di cielo',
  'form.qimen.deshi.liuyi':
    'sopra l’insegna di una delle sue due decadi sulla tavola di terra, come la abbinano il 《奇門遁甲統宗》 qíméndùnjiǎtǒngzōng e il 《遁甲演義》 dùnjiǎ yǎnyì',
  'form.qimen.deshi.zhishi':
    'nel palazzo in cui sta la porta del capo 值使 zhíshǐ, qualunque cosa ci sia sotto, come nel 《奇門遁甲開悟之門》 qíméndùnjiǎkāiwùzhīmén',
  'form.qimen.deshi.note':
    'Nella prima lettura ogni meraviglia è abbinata a due decadi: 乙 yǐ alle decadi di 甲戌 jiǎxū e 甲午 jiǎwǔ, 丙 bǐng a quelle di 甲子 jiǎzǐ e 甲申 jiǎshēn, 丁 dīng a quelle di 甲辰 jiǎchén e 甲寅 jiǎyín. Il segno compare dove la meraviglia sta sopra l’insegna di una di queste decadi. Nella seconda lettura la decade non conta, e il segno compare ovunque una meraviglia stia nello stesso palazzo della porta del capo. La scelta sposta quel segno e nient’altro sulla tavola.',
  'form.qimen.stemPairs': 'Un tronco sopra il tronco sottostante si nomina',
  'form.qimen.stemPairs.shared': 'solo dove due testi lo nominano allo stesso modo: sedici celle su ottantuno',
  'form.qimen.stemPairs.jinhan':
    'in ottanta celle su ottantuno, come le nomina il 《金函玉鏡》 jīnhányùjìng, con le sue fortune',
  'form.qimen.stemPairs.xianji':
    'in settantasette celle su ottantuno, come le nomina il 干論 gànlùn del 《奇門仙機》 qíménxiānjī',
  'form.qimen.stemPairs.note':
    'Ogni testo che espone le ottantuno celle le nomina a modo suo, e la maggior parte delle celle ha un nome diverso in ciascuno. La prima scelta tiene le sedici celle che due testi nominano allo stesso modo. La seconda e la terza seguono ciascuna un solo testo per tutta la tavola. La seconda dà una fortuna solo dove il suo testo la enuncia senza condizioni, perciò la maggior parte dei suoi segni non ne porta. La terza nomina ogni cella con un’immagine del tronco che sta sopra e segna settantasette celle: nelle altre quattro la sua stampa non dà un nome che si possa leggere. Dà una fortuna solo dove il suo testo la enuncia e niente di ciò che segue la cambia, perciò più di metà delle sue celle non ne porta. Quattro dei nomi che ha in comune con la prima scelta portano una fortuna in quella e non la portano in questa. La tavola resta la stessa con tutte e tre le scelte; cambiano solo i segni.',
  'form.gender': 'Sesso: ne dipende solo la direzione dei cicli decennali',
  'form.gender.unset': 'non indicato',
  'form.gender.male': 'maschile',
  'form.gender.female': 'femminile',

  'form.interval': 'L’intervallo e il luogo',
  'form.openInterval': 'Cambia l’intervallo',
  'form.from': 'Dal',
  'form.to': 'Al',
  'form.looking': 'Che cosa cercare',
  'form.purpose': 'Per che cosa stai scegliendo il momento?',
  'form.purposeNote':
    'Sceglierne uno compila la porta qui sotto, che puoi poi cambiare. È l’associazione che la tradizione fa fra un’impresa e una porta, limitata alle sole otto porte e a nulla oltre: sul resto di quella dottrina le scuole non concordano, e qui non si prende posizione.',
  'form.any': 'qualsiasi',
  'form.towards': 'Verso',
  'form.minStrength': 'Forza minima',
  'form.without': 'Escludendo',
  'form.clearOf': 'Togliendo, secondo l’almanacco',
  'form.clearOf.suipo': 'la direzione del rompitore dell’anno 歲破 suìpò',
  'form.clearOf.yuepo': 'i giorni del rompitore del mese 月破 yuèpò',
  'form.clearOf.jielu': 'le ore della strada tagliata 截路空亡 jiélùkōngwáng',
  'form.clearOfNote':
    'Ogni casella che spunti toglie risposte dall’elenco, e quelle che restano mantengono l’ordine del tempo. Il rompitore dell’anno occupa un dodicesimo dell’orizzonte, e viene tolto l’intero palazzo che lo contiene. La data è quella dell’almanacco, che cambia alla mezzanotte della Cina.',
  // 本命 — il pilastro dell'anno di una nascita, che restringe i palazzi ai
  // due su cui sta. Un criterio come gli altri: dice quali palazzi sono di
  // quella persona, mai quale ora sia buona.
  'form.benming': 'Di chi è l’anno che deve starci',
  'form.benmingNote':
    'Con una data di nascita vengono riportati soltanto i palazzi su cui sta il pilastro dell’anno di quella persona (本命 běnmìng): il 《遁甲演義》 dùnjiǎ yǎnyì vuole che una lettura lo consideri prima di ogni altra cosa. Restringe quello che si vede e non pesa nulla: che cosa renda un palazzo degno di esserci è quanto hai chiesto qui sopra.',
  'form.criteriaNote':
    'Sono disposizioni, non raccomandazioni. Il motore riferisce dove ciascuna si trova; se sia un buon momento per agire è una lettura, e spetta a te farla.',
  // La ricerca fra le tavole del giorno: elenca date, e le dodici ore si leggono
  // sulla tavola di ciascuna.
  'form.rijiaScanNote':
    'La ricerca procede di giorno in giorno ed elenca le date in cui la porta o la stella che indichi sta nella direzione che prendi. Le dodici ore di un giorno sono sulla sua tavola, che si apre dall’elenco.',
  'form.xishen': 'Solo il palazzo dove quel giorno sta lo spirito della gioia 喜神 xǐshén',
  'form.scannedDays': '{runs} tavole del giorno nell’intervallo, {matched} con un palazzo che risponde.',
  'form.scan': 'Scandisci l’intervallo',
  'form.scanned': '{runs} carte nell’intervallo, {matched} con un palazzo che risponde.',
  'form.enlarge': 'Ingrandisci',
  'form.reduce': 'Riduci',
  'form.showPlate': 'la scacchiera',
  'form.openChart': 'la scacchiera intera',
  'form.keep': 'da tenere',
  'form.keepMoment': 'Tieni {hour}, {palace}',
  'form.kept': 'Messi da parte: {count}',
  'form.keptRemove': 'Togli {hour}, {palace} dalla lista',
  'form.keptCopy': 'copia la lista',
  'form.keptCopied': 'copiata',
  'form.keptClear': 'svuota',
  'form.keptNote':
    'La lista è nell’indirizzo di questa pagina: condividere l’indirizzo la condivide, e con essa le date e il luogo.',

  'form.working': 'Calcolo in corso…',
  'form.needed.date': 'Scegli una data.',
  'form.needed.interval': 'Scegli le due date dell’intervallo.',
  'form.needed.question':
    'Scrivi la domanda: il prompt è costruito perché la carta sia letta alla luce di una domanda.',
  'form.needed.birth':
    'Indica la data di nascita: questo quadro è steso su una nascita, e una data vuota sarebbe oggi.',
  'form.needed.matter':
    'Indica la faccenda che stai guardando: il soggetto di questo quadro è l’anno e non una persona, e la faccenda è ciò che dà alla lettura una direzione.',
  'form.needed.gender':
    'I cicli decennali richiedono il sesso, perché la tradizione ne trae la direzione. I pilastri restano completi in ogni caso.',
  'form.jumpDate': 'Il giorno per cui la carta è posta',

  'form.layerLegend': 'Ogni palazzo è disposto così',
  'form.layerLegend.seat': 'Ogni seggio è disposto così',
  'form.layerLegend.rim': 'Ogni seggio intorno è disposto così',
  'form.strengthLegend': 'Come stanno la stella e la porta rispetto alla stagione',

  'form.copyChart': 'Copia la carta come testo',
  'form.copyBoard': 'Copia il quadro come testo',
  'form.copyPillars': 'Copia i pilastri come testo',
  'form.copyPrompt': 'Copia il prompt',
  // «Link» e non «collegamento»: la parola inglese è quella che un lettore
  // italiano usa e legge da trent'anni, e «collegamento» qui sposterebbe la
  // fatica sul lettore per salvare una purezza che nessuno gli ha chiesto.
  'form.copyLink': 'Copia il link',
  'form.print': 'Stampa',
  'form.copied': 'Copiato',
  'form.copying': 'Preparo…',
  'form.copyFailed':
    'Gli appunti non hanno accettato il testo: succede fuori da una connessione cifrata. Il testo è qui: selezionalo e copialo a mano.',
  'form.copyFallback': 'Il testo, da copiare a mano',
  'form.copyUnread': 'Riprova: la carta non è stata riletta.',

  // La nascita, offerta accanto alla domanda e non al suo posto. Quello che
  // produce è un 年命: la carta resta quella dell'istante e la nascita vi si
  // cerca dentro, che è ciò che prescrive il 《遁甲演義》 ed è il rovescio di
  // una carta natale.
  'consult.birth': 'La tua nascita, se la vuoi nella carta',
  'consult.birthDate': 'Data di nascita',
  'consult.birthGender': 'Sesso: ne dipende solo il verso del conteggio dello 行年 xíngnián',
  'consult.birthNote':
    'La carta resta posta per l’istante in cui chiedi. Quello che la nascita aggiunge è dove cade dentro di essa: 本命 běnmìng, l’anno in cui sei nato, e 行年 xíngnián, l’anno che stai vivendo.',
  'consult.rijiaNote':
    'La tavola del giorno si legge per una direzione che stai per prendere, ed è la stessa per tutte le dodici ore. È posata su oggi, a meno che le opzioni non indichino un’altra data.',
  'consult.cast': 'Poni la domanda',
  'consult.lay': 'Stendi il quadro',
  'consult.year': 'L’anno su cui il quadro è steso',
  'consult.yearNote': 'Lascialo vuoto per l’anno in cui siamo.',
  'consult.changeBirth': 'Cambia la nascita',
  'consult.changeMatter': 'Cambia ciò che stai guardando',
  'consult.change': 'Cambia la domanda',
  'consult.castAt': 'Posto per il {when}',
  'consult.castFailed': 'Riprova: il quadro non è stato posto.',



  'form.promptPrivacy': 'I dati inseriti verranno inclusi nel prompt.',
  'form.question': 'La tua domanda',
  'form.matter': 'Che cosa stai guardando quest’anno',
  'form.matterPlaceholder': 'Una situazione con due parti: due organizzazioni, due parti di una trattativa, due forze in un campo',
  'form.questionPlaceholder.qimen':
    'Una cosa da fare e il momento di farla: se accettare, se partire, se aprire adesso una trattativa o aspettare',
  'form.questionPlaceholder.qimen.rijia':
    'La direzione che prendi e che cosa ci vai a fare: vado a sud-est per un colloquio, come sta quella direzione?',
  'form.questionPlaceholder.liuren':
    'Una situazione già in corso e chi ci sta dentro: come stanno le cose, che cosa ha in mente l’altra parte, che cosa si sta muovendo',

  'step.shichen': 'doppia ora',
  'step.day': 'giorno',
  'step.month': 'mese',
  'step.year': 'anno',
  'step.now': 'adesso',

  'step.now.title': 'Torna all’istante presente',
  'step.now.year': 'Torna all’anno in corso',
  'step.shichen.back': 'La doppia ora precedente',
  'step.shichen.forward': 'La doppia ora successiva',
  'step.day.back': 'Il giorno prima',
  'step.day.forward': 'Il giorno dopo',
  'step.month.back': 'Il mese prima',
  'step.month.forward': 'Il mese dopo',
  'step.year.back': 'L’anno prima',
  'step.year.forward': 'L’anno dopo',

  'footer.disclaimer':
    'Questo sito è uno spazio dedicato alla ricerca interiore e all’arricchimento personale e in nessun caso sostituisce il parere di professionisti per questioni mediche, legali, finanziarie o altro.',
  'footer.data': 'Dati astronomici {ephemeris} · località {geonames} (CC BY 4.0)',
  'footer.licence': 'Codice sorgente sotto licenza AGPL-3.0',
  // La copia che il lettore ha davanti, sulla riga della firma: chi ha scritto
  // il sito e quale versione gli ha risposto sono un unico dato sulla pagina,
  // e due righe da tre parole si leggono come due cose distinte. Il nome
  // dell'autore sta accanto a questa stringa e arriva da `author.ts`: non è in
  // nessun catalogo, perché un nome non si traduce.
  //
  // Due chiavi e non una con una parola sostituita: «alfa» è vero di una
  // versione sotto la 1.0.0 e di nessun'altra, così la parola sparisce insieme
  // allo stato che descrive invece di restare come una riga che ha smesso di
  // essere esatta.
  'footer.version': '{name} {version}',
  'footer.version.alpha': '{name} {version} (alfa)',
  'footer.privacy': 'Privacy',
  'footer.notes': 'Note',

  // «calcolate» e non «calcolati»: il soggetto sono le tavole. E «calcolate
  // qui, non ricordate» è la frase che questo progetto ripete ovunque — vale
  // la pena che sia la prima cosa che si legge anche fuori dal sito.
  'manifest.description':
    'Le tavole delle arti divinatorie cinesi, calcolate qui e non ricordate: Qi Men Dun Jia, Da Liu Ren, Tai Yi Shen Shu, i quattro pilastri, Zi Wei Dou Shu e Qi Zheng Si Yu.',

  // «Serve una connessione» e non «Sei offline», che è un'etichetta
  // sull'utente, né «Nessuna connessione», che apre su ciò che manca: la riga
  // nomina quello che ci vuole perché la pagina faccia il suo lavoro. E
  // niente «riprova più tardi» nel corpo — l'attesa non porta qui un calcolo
  // che sta su un server.
  'offline.title': 'Serve una connessione',
  'offline.lead':
    'La pagina che hai chiesto sta sul server, e lì stanno anche le tavole: per posarne una serve la connessione.',
  // «effemeridi» è il termine, non una traduzione di comodo: è la parola che
  // il lettore ritrova nel piè di pagina, dove la fonte è citata per nome.
  'offline.why':
    'Una tavola è calcolata, non cercata in un elenco: servono le effemeridi di dove il Sole e la Luna erano davvero, e un archivio di località per fissare l’ora. Stanno tutte e due sul server e nessuna delle due gira in un browser: quello che c’è qui è la porta d’ingresso, non il lavoro.',
  'offline.kept':
    'Questo browser tiene il codice di queste pagine e, se l’hai scelto, l’aspetto. Nessuna carta, data, ora o località è mai stata salvata qui, quindi non c’è niente da recuperare.',
  'offline.retry': 'Riprova',

  'notes.title': 'Note',
  'notes.lead':
    'Questa sezione descrive che cosa calcola il motore, su quali elementi si basa ciascun numero e quale grado di solidità ha il relativo riferimento. Non contiene interpretazioni o letture: riporta esclusivamente il funzionamento dello strumento.',
  'notes.claim':
    'Ogni quantità di questa sezione è riportata con il riferimento su cui è stata verificata, e non tutti i riferimenti hanno lo stesso grado di solidità. Alcune quantità non hanno ancora una fonte, e l’elenco dice quali. Un termine solare e una tavola tramandata, per esempio, appartengono a due categorie di dati differenti. Rendere chiara questa distinzione è necessario per evitare che la presentazione dello strumento faccia apparire come equivalenti dati che non lo sono.',
  'notes.kind.derived': 'derivata',
  // Una didascalia aggiunge al titolo del link e non lo ripete: quando il
  // titolo si è accorciato, queste tre aprivano con le stesse parole a un
  // centimetro di distanza.
  'notes.answers.instruments':
    'Gli strati che il motore calcola e i punti in cui le scuole divergono.',
  'notes.answers.sources':
    'Una riga per ogni quantità: la fonte da cui il motore la ricava, la verifica che ha superato, e il rung su cui sta.',

  // Dove porta la versione scritta in fondo alla pagina. Il numero da solo non
  // dice niente al lettore: qui viene speso, dicendo che cos'è questa
  // versione, che cosa può cambiare prima della prossima e dove si segnala un
  // errore. Le frasi aprono su quello che il motore fa e su quello che una
  // versione può fare; la conseguenza per un link salvato viene dopo, come
  // prova, e non per prima.
  // «Ti diamo il benvenuto» e non «Benvenuto»: il participio si accorda con
  // chi legge, e chi legge non è noto. La formula verbale saluta allo stesso
  // modo senza attribuire un genere a nessuno.
  // È il titolo del blocco, quindi non porta il punto finale: un titolo è un
  // nome e non un'affermazione. Ed è tutto quello che serviva a introdurre il
  // blocco — un titoletto sopra avrebbe annunciato la frase che gli sta sotto.
  'notes.release.welcome': 'Ti diamo il benvenuto su {name} {version} (versione alfa)',
  // I quattro punti stanno in un elenco e non nella frase che li introduce.
  // In fila dentro un periodo erano quattro proposizioni che il lettore doveva
  // tenere fino alla fine per accorgersi che erano parallele; l'elenco lo dice
  // prima ancora che il primo punto sia letto. La frase d'apertura porta il
  // verbo a cui si agganciano, così nessun punto va ricostruito, e «per
  // esempio» dice che i quattro non sono tutto.
  'notes.release.changes':
    'Prima della versione 1.0.0, ogni aggiornamento può introdurre modifiche sostanziali. Può per esempio:',
  'notes.release.change.parameters': 'modificare o rimuovere parametri',
  'notes.release.change.addresses': 'cambiare l’indirizzo delle pagine',
  'notes.release.change.api': 'variare la struttura delle risposte API',
  'notes.release.change.layout': 'riorganizzare il layout del sito',
  'notes.release.impact':
    'Link salvati o script scritti per l’API potrebbero quindi smettere di funzionare. Il numero in fondo a ogni pagina indica la versione che stai leggendo.',
  'notes.release.bugs':
    'Le note sulle fonti dicono come è stato verificato ogni calcolo, ma un errore può comunque sfuggire.',
  'notes.release.report': 'Segnala un errore su GitHub',

  'notes.layer.pillars': 'Lo strato calendariale',
  'notes.takes': 'Si calcola da',
  'notes.takes.pillars': 'un istante e un luogo, letti secondo quei due confini.',
  'notes.takes.qimen': 'un istante e un luogo.',
  'notes.takes.liuren': 'un istante e un luogo.',
  'notes.takes.taiyi': 'un anno, oppure una data per la tavola di un giorno, oppure un istante e un luogo per la tavola di un’ora. Non c’è nessuno sopra.',
  'notes.takes.qizheng': 'una nascita: un istante e un luogo.',
  'notes.takes.ziwei':
    'una nascita, contata sul calendario lunare, e un sesso dove decide la direzione in cui si percorre un anello.',
  'notes.takes.bazi': 'una nascita, e un sesso dove i cicli di fortuna ne hanno bisogno.',
  'notes.takes.almanac': 'una data civile, calcolata su 120°E come lo è il calendario lunare.',
  'notes.takes.nianming': 'una nascita, collocata dentro una carta già tratta per un momento.',
  'notes.does.pillars':
    'I termini solari, la data lunare e i quattro pilastri: ciò su cui è costruita ogni tavola qui sotto. A questo strato appartengono anche due confini, quello dove comincia l’anno contato e quello dove cambia il giorno.',
  'notes.does.qimen':
    'Nove palazzi: una tavola di terra fissata dal ju, una tavola di cielo girata sull’ora, e le stelle, le porte e gli spiriti che vi stanno sopra.',
  'notes.does.liuren':
    'Dodici rami girati dal generale del mese, le quattro lezioni che se ne leggono, e tre trasmissioni tratte dalle quattro secondo nove regole con un nome.',
  'notes.does.taiyi':
    'La tavola di un anno, di un giorno o di un’ora: sedici divinità in nove palazzi, e i conti dell’ospite e dell’ospitante. Non c’è nessuno sopra.',
  'notes.does.qizheng':
    'I sette governatori e i complementi, collocati sulle ventotto dimore 宿 xiù e sui dodici palazzi.',
  'notes.does.ziwei':
    'Dodici seggi contati dal mese lunare e dall’ora, le stelle che il libro vi colloca, e il grado che dà a ciascuna.',
  'notes.does.bazi':
    'I quattro pilastri letti per esteso: i tronchi nascosti, le dieci divinità, i dodici stadi, le immagini del 納音 nàyīn, i cicli di fortuna e un conteggio dei cinque elementi.',
  'notes.does.almanac':
    'La pagina che un almanacco stampa per una data: l’ufficiale del giorno 建除 jiànchú, la dimora che lo tiene, le dodici divinità, gli orientamenti che l’anno fissa, le stelle volanti 紫白 zǐbái dell’anno e del mese, e i 神煞 shénshà che un giorno porta o non porta.',
  'notes.does.nianming':
    'Dove una persona sta dentro una carta del momento: il pilastro del suo anno di nascita, e il pilastro dell’anno che sta vivendo.',

  'notes.instruments.title': 'Strumenti',
  'notes.instruments.lead':
    'Questa pagina elenca gli strati che il motore calcola e, sotto ciascuno, i punti in cui le scuole divergono. Ogni punto di divergenza è un parametro con un valore predefinito dichiarato. La tabella segna il valore che questo motore adotta e segna anche i valori che il motore dichiara ma non implementa, in modo che nessuna scelta resti implicita.',
  'notes.instruments.wider':
    'Questo elenco è più lungo del menu in cima al sito, perché i due rispondono a domande diverse: il menu nomina le arti su cui si può posare una consultazione, mentre questa pagina nomina tutto ciò che il motore calcola. Compaiono qui e non nel menu l’almanacco, che è la pagina di un libro pubblicato e non una tavola; lo strato calendariale, che sta sotto tutte le tavole; e il 年命 niánmìng, che è una nascita collocata dentro una carta già tratta per un momento.',
  'notes.column.parameter': 'Parametro',
  'notes.column.values': 'Valori',
  'notes.default': 'predefinito',
  // **«non implementato» e non «rifiutato».** In italiano «rifiutato» porta
  // un giudizio che qui non c'è: il segno sta accanto a un valore che il
  // motore dichiara e non calcola, e dice che cosa il motore fa, non che cosa
  // vale il metodo. 拆補 è predefinito e 置閏 non è implementato; nessuna
  // delle due è una sentenza su una scuola, e la seconda letta come rifiuto
  // ne pronuncia una che il progetto non pronuncia. Che chiedere quel valore
  // dia errore anziché la carta più vicina resta vero e si dice altrove: qui
  // c'è una cella di tabella.
  //
  // È anche la parola che il resto della sezione usa già. «Sta nell'elenco di
  // ciò che è dichiarato e non implementato» stava in una voce delle note,
  // ora tolta, da prima di questa riga, e il segno diceva
  // l'altra: due parole per lo stesso fatto in due pagine che si leggono di
  // seguito. L'inglese tiene «refused» perché in inglese quella parola dice
  // il comportamento e non la condanna — un catalogo argomenta la propria
  // lingua, e `docs/refusals.md` resta il registro che possiede il termine.
  'notes.refused': 'non implementato',
  'notes.noParameters':
    'Questo strato non ha divergenze proprie: si calcola interamente dallo strato calendariale, e i parametri che lo spostano sono quelli elencati qui sopra.',
  'notes.parameter.method': 'Come si stabilisce il ju.',
  'notes.parameter.plate': 'Come si muovono la tavola di cielo e le porte.',
  'notes.parameter.gateSeats': 'Sulla tavola volante, se le porte hanno otto posti o nove.',
  'notes.parameter.spiritRing': 'Sulla tavola volante, se gli spiriti sono otto disposti intorno ai palazzi o nove che volano attraverso di essi.',
  'notes.parameter.centreLodging':
    'Dove alloggia il centro, che non ha una direzione propria.',
  'notes.parameter.earthPlate': 'Ogni quanto si stende di nuovo la tavola di terra: una volta per sessanta ore, oppure a ogni decade.',
  'notes.parameter.system': 'Quale famiglia di carta: dell’ora, del giorno, del mese o dell’anno.',
  'notes.parameter.dayGates':
    'Come le altre sette porte seguono 休門 xiūmén su una tavola del giorno.',
  'notes.parameter.dayDun': 'Dove l’anno di una tavola del giorno si divide nelle sue due metà.',
  'notes.parameter.dayRest':
    'Da quale palazzo si apre il conto di 休門 xiūmén su una tavola del giorno.',
  'notes.parameter.xishenHour':
    'Quali ore segna 喜神 xǐshén su una tavola del giorno.',
  'notes.parameter.yearYuan':
    'Quale tavola prende ciascun periodo di sessant’anni di una tavola dell’anno.',
  'notes.parameter.monthYuan':
    'Quale tavola prendono i cinque anni in cui cade una tavola del mese.',
  'notes.parameter.monthTurn':
    'Dove, in una tavola del mese, un periodo di cinque anni lascia il posto al successivo.',
  'notes.parameter.trueSolarTime':
    'Se l’ora dell’orologio venga corretta sul Sole del luogo.',
  'notes.parameter.yearBoundary': 'Dove comincia l’anno contato.',
  'notes.parameter.dayBoundary': 'Dove il giorno cambia.',
  'notes.parameter.shensha': 'Quale registro di 神煞 shénshà porta la pagina dell’almanacco.',
  'notes.parameter.yuejiang':
    'Quando il Sole cambia palazzo, che è ciò che insedia il generale del mese.',
  'notes.parameter.guiren': 'Quale trasmissione del verso insedia il nobile.',
  'notes.parameter.zhouye': 'Dove si taglia il giorno, per i seggi diurno e notturno del nobile.',
  'notes.parameter.shehai': 'Che cosa viene prima nel 涉害 shèhài: dove un candidato sta, o che cosa incontra tornando a casa.',
  'notes.parameter.shehaiFrom': 'Con la profondità prima, se si conta il palazzo su cui il candidato sta.',
  'notes.parameter.fanyin': 'Come si prende l’ultima trasmissione su un quadro rovesciato, 返吟 fǎnyín.',
  'notes.parameter.fuyin': 'Come si prende la trasmissione di mezzo su un quadro fermo, 伏吟 fúyín, nei giorni 乙 yǐ.',
  'notes.parameter.xiudu': 'Dove cominciano le ventotto dimore 宿 xiù.',
  'notes.parameter.ziqi':
    'Se 紫氣 zǐqì entri, e secondo il conto di quale calendario.',
  'notes.parameter.luohou':
    'Quale nodo porta il nome 羅睺 luóhóu, e all’altro tocca 計都 jìdū.',
  'notes.parameter.minggong': 'Come si trova il palazzo del sé.',
  'notes.parameter.gong': 'Dove si tagliano i dodici palazzi.',
  'notes.parameter.qixian': 'Come si conta l’età a cui si aprono i grandi limiti.',
  'notes.parameter.epoch': 'Da quale 上元積年 shàngyuánjīnián corre il conto.',
  'notes.parameter.ji': 'In quale registro si posa la tavola.',
  'notes.parameter.geHost': 'Per i corpi di chi si segna la condizione 格 gé.',
  'notes.parameter.geChong': 'Che cosa fa un 格 gé: il palazzo di fronte, oppure anche uno scontro di rami.',
  'notes.parameter.wenchangTaiyi': 'Come si chiama 文昌 wénchāng nel palazzo di 太乙 tàiyǐ.',
  'notes.parameter.dayTable': 'In quale tavola si legge un giorno dopo il solstizio d’estate.',
  'notes.parameter.dayouEye': 'Come si conta l’occhio del 大遊 dàyóu.',
  'notes.parameter.leapMonth': 'Che cosa conta una nascita in un mese intercalare.',
  'notes.parameter.sihua': 'Quale tavola delle quattro trasformazioni.',
  'notes.parameter.huoling': 'Come si collocano 火星 huǒxīng e 鈴星 língxīng.',
  'notes.parameter.daxian': 'Dove si apre il primo decennio dei grandi limiti.',
  'notes.parameter.changsheng': 'In quale verso si percorre l’anello di 長生 chángshēng.',
  'notes.parameter.palacePhase': 'Quale delle cinque fasi ha ciascun palazzo.',
  'notes.parameter.spirits': 'Che cosa nomina il quinto e il sesto spirito.',
  'notes.parameter.spiritSeat': 'Da dove comincia l’anello degli spiriti.',
  'notes.parameter.spiritPhase': 'Quale delle cinque fasi ha ciascuno spirito, se ne ha una.',
  'notes.parameter.leap': 'Dove il 置閏 zhìrùn ripete il proprio blocco.',
  'notes.parameter.strengths': 'Da che cosa si leggono i cinque stati stagionali.',
  'notes.parameter.earth': 'Dove comincia la stagione della terra.',
  'notes.parameter.dingTomb': 'In quale palazzo il tronco 丁 dīng è in tomba.',
  'notes.parameter.yiTomb': 'In quale palazzo il tronco 乙 yǐ è in tomba.',
  'notes.parameter.menpo': 'Quale rapporto tra una porta e il suo palazzo si chiama 門迫 ménpò.',
  'notes.parameter.deshi': 'Che cosa segna una meraviglia come 三奇得使 sānqídéshǐ.',
  'notes.parameter.stemPairs': 'Quale tavola del 十干克應 shígānkèyìng nomina un tronco sopra un tronco.',
  'notes.parameter.centreTravel': 'Dove si leggono il capo e la porta del capo quando cadono sul palazzo centrale.',
  'notes.parameter.centreStem': 'Dove sta il tronco del palazzo centrale quando i tronchi sopra i palazzi girano.',
  'notes.parameter.luckGranularity': 'Con quale finezza si conta la distanza dal termine.',
  'notes.parameter.yinStages': 'Come si contano i dodici stadi per un signore del giorno yin.',
  'notes.parameter.siling': 'Di chi è la divisione del mese che nomina il tronco che governa un giorno.',
  'notes.parameter.count': 'Come si contano gli anni vissuti.',

  'notes.answers.refusals':
    'Una voce per ogni limite dichiarato: che cosa sta al di là, chi lo chiede al motore, e perché il confine passa proprio di lì.',
  'notes.answers.readings':
    'Che cosa un prompt commissiona e che cosa vieta, e che cosa non esce mai dal tuo browser.',
  'notes.askedBy': 'Lo chiede',
  'notes.checked': 'Ultima verifica sul motore il {date}.',

  'notes.refusals.twoSchools.title': 'Due scuole di un’arte, in una lettura',
  'notes.refusals.twoSchools.asks': 'chiunque abbia appena ricevuto la scelta.',
  'notes.refusals.twoSchools.body':
    'Due scuole di un’arte stese sullo stesso istante non sono due testimoni: condividono i pilastri, il ju o i seggi, e quasi tutto il resto di cui sono fatte, quindi ciò su cui concordano è proprio la parte che nessuna delle due ha mai messo in discussione. Una tavola è tratta da una scuola e letta come sua. Confrontarne due è una cosa sensata, è la ragione per cui la scelta esiste, e si fa stendendo ciascuna e leggendo ciascuna: non fondendole, né offrendo il loro accordo come prova.',
  'notes.refusals.schoolDoctrine.title': 'La dottrina di una scuola, nella voce di questo motore',
  'notes.refusals.schoolDoctrine.asks': 'chiunque voglia sapere che cosa significa la tavola che ha scelto.',
  'notes.refusals.schoolDoctrine.body':
    'Una scuola insegna a che cosa serve una configurazione, e la tentazione è spedire quell’insegnamento accanto ai valori che ha mosso. Può viaggiare solo ciò che già viaggia per le condizioni del 太乙 tàiyǐ, entro gli stessi quattro limiti: le parole della fonte, una clausola e non un paragrafo, sempre glossata, e sempre attaccata a qualcosa che il motore ha calcolato. Un verdetto nella prosa di questo motore è un verdetto che niente può mettere alla prova; una citazione, invece, si può verificare due volte: o è nel testo o non c’è, ed è di quella scuola o non lo è.',
  'notes.refusals.title': 'Dove si ferma il motore',
  'notes.refusals.lead':
    'Questo motore calcola disposizioni e lascia l’interpretazione a chi legge, e il confine fra le due cose è dichiarato voce per voce. Ogni voce dice tre cose: che cosa sta al di là del confine, chi lo chiede, e perché il confine passa proprio di lì.',
  'notes.refusals.carries':
    'Il motore porta invece un attributo che le fonti tramandano concordi, purché quell’attributo appartenga alla configurazione e non alla situazione di qualcuno. Anche in quel caso l’attributo viaggia come identificatore e come glifo, mai come prosa. Un verdetto scritto dentro una glossa tradotta non si potrebbe verificare in nessun modo, mentre un identificatore e un glifo si possono confrontare con la fonte da cui vengono.',
  'notes.refusals.yongshen.title': 'Lo 用神 yòngshén',
  'notes.refusals.yongshen.asks': 'chiunque tragga una carta per una domanda.',
  'notes.refusals.yongshen.body':
    'Quale palazzo riguardi la domanda è una scelta del lettore, fatta per quella domanda. Senza, la tavola è una mappa senza spillo, e sceglierlo è il primo atto dell’interpretazione, non qualcosa che si cerca in una tabella. Un prompt commissiona la scelta e ne esige la dichiarazione; il motore non la compie mai.',
  'notes.refusals.geju.title': 'Le configurazioni messe in ordine, e il palazzo migliore',
  'notes.refusals.geju.asks': 'chiunque voglia sapere qual è il palazzo buono.',
  'notes.refusals.geju.body':
    'Le configurazioni viaggiano, con la sorte che le fonti tramandano accanto a loro: 門迫 ménpò è oppressione nel testo che la nomina, e un motore che la lasciasse cadere starebbe riscrivendo le proprie fonti. A non viaggiare è un ordine sopra di esse. Una carta con quattro configurazioni infauste non è un cattivo momento per fare qualcosa: cattivo è una parola che riguarda un’impresa, e qui nessuna impresa è nota.',
  'notes.refusals.ordering.title': 'Mettere in ordine due ore, e datare un esito',
  'notes.refusals.ordering.asks': 'chi sceglie un momento, e chiunque voglia sapere quando.',
  'notes.refusals.ordering.body':
    'Scegliere il momento vuol dire percorrere un intervallo e riferire dove, al suo interno, ogni ora stia rispetto ai criteri che sei tu a dichiarare. Non mette in classifica ciò che trova, e le sue risposte portano una direzione oltre a un’ora: la direzione è metà della risposta, e l’ora non viene mai riferita da sola. Datare un esito è rifiutato del tutto: è la previsione che questo progetto non fa.',
  'notes.refusals.advice.title': 'Consigli',
  'notes.refusals.advice.asks': 'quasi tutti, prima o poi.',
  // La riga del piè di pagina, con lo spazio che un piè di pagina non ha. È
  // la stessa affermazione e non una seconda: a chi si è appena visto
  // rifiutare una risposta si deve dire che cosa gli lascia il rifiuto, e
  // «uno spazio dedicato alla ricerca interiore» detto in sei parole in fondo
  // alla pagina è una frase che si legge senza ricavarne niente.
  //
  // «Ricerca interiore» resta la formula del piè di pagina, che è quella con
  // cui il sito si presenta: cambiarla qui vorrebbe dire dire due volte in
  // due modi la cosa che il lettore verifica.
  'notes.refusals.advice.body':
    'Una tavola qui serve alla riflessione: chi legge guarda una configurazione, considera che cosa mette accanto a che cosa, e decide da sé quanto quella disposizione valga per lui. Non è una fonte di consulenza professionale e non lo diventa se la si legge con attenzione. Nessuna lettura qui dà pareri medici, psichiatrici, legali o finanziari, numeri fortunati, pronostici di gioco, un partner giudicato o una compatibilità stabilita. Una domanda su un sintomo, su un contratto o su una somma di denaro va rivolta a chi è qualificato per rispondere, e niente su questo sito è una ragione per rimandare quella domanda. Dove si commissiona la lettura di una vita i verbi restano condizionali («tende a», mai «accadrà»), e il potere sulle scelte di una persona e sul suo cammino resta suo.',
  'notes.refusals.purposes.title': 'Quale palazzo sta per quale parte di una vita',
  'notes.refusals.purposes.asks':
    'i lettori del materiale moderno sul 年命 niánmìng, e i modelli, con molta sicurezza.',
  'notes.refusals.purposes.body':
    'Rifiutato ovunque compaia un 年命 niánmìng, e detto su ogni superficie anziché una volta sola, perché è qui che un modello inventa più liberamente. Quello che viene portato è il pilastro dell’anno di nascita e il pilastro dell’anno che si sta vivendo, i palazzi in cui i due cadono, e di che cosa è fatto il terreno sotto di loro. Lì si ferma: i verdetti che il testo dà su quel terreno hanno bisogno che una domanda sia stata posta.',
  'notes.refusals.natalQimen.title': 'Una carta di dunjia tratta su una nascita',
  'notes.refusals.natalQimen.asks': 'la letteratura moderna sul Qi Men natale.',
  'notes.refusals.natalQimen.body':
    'Una nascita entra in una carta, mai il contrario: il testo classico mette l’anno della persona dentro la carta del momento, e la carta non si sposta per la nascita. L’errore ricorre perché la carta natale occidentale è un caso di una classe che questa tradizione riempie già in più modi: un’arte che nasce sulla vita ha una tavola propria (八字 bāzì, 七政四餘 qīzhèng sìyú, 紫微斗數 zǐwēi dǒushù), mai quella del dunjia.',
  'notes.refusals.taiyiReadings.title': 'Le letture ricevute del 太乙 tàiyǐ',
  'notes.refusals.taiyiReadings.asks': 'chiunque apra il testo.',
  'notes.refusals.taiyiReadings.body':
    'La dottrina tramandata di questa tavola è dinastica (quale stato cade, in quale anno un esercito si spezza): è datata, nessuno può falsificarla, e resta fuori. Le letture palazzo per palazzo dello stesso capitolo sono rifiutate per intero, perché dietro di esse non c’è nessuno strato che non sia dinastico. Ciò che viaggia è quel che il testo dice che una figura è; dove non dice nulla, viaggia il silenzio.',
  'notes.refusals.hostGuest.title': 'Chi è 主 zhǔ e chi è 客 kè',
  'notes.refusals.hostGuest.asks': 'ogni lettore di una tavola di 太乙 tàiyǐ, subito.',
  'notes.refusals.hostGuest.body':
    'Il motore nomina due conti e si ferma. Assegnare ospitante e ospite è il primo atto interpretativo che quel sistema richiede, ed è del lettore esattamente come lo 用神 yòngshén. Un prompt lo commissiona e ne esige la firma.',
  'notes.refusals.dayMaster.title': 'Un signore del giorno forte o debole, e ciò che compensa',
  'notes.refusals.dayMaster.asks': 'ogni lettore dei quattro pilastri.',
  'notes.refusals.dayMaster.body':
    'I cinque elementi arrivano contati sugli otto caratteri, zeri compresi, perché un’assenza pesa quanto un’abbondanza, e il conteggio è stampato perché nessuno debba rifarlo. Dichiarare il signore del giorno forte o debole, e scegliere che cosa compensi un’assenza, sono passi di un metodo: le scuole divergono su come si faccia, perciò la scelta si compie ad alta voce nella lettura, con il metodo nominato.',
  'notes.refusals.ziqi.title': '紫氣 zǐqì, il quarto complemento',
  'notes.refusals.ziqi.asks': 'chi si aspetta quattro 餘 yú su una tavola di 七政四餘 qīzhèng sìyú.',
  'notes.refusals.ziqi.body':
    'Tre dei quattro complementi sono collocati dalle effemeridi. Il quarto, 紫氣 zǐqì, è collocato dalla regola di un calendario di Stato, perché nulla in cielo gli corrisponde. Il motore gli dà una dimora e un grado secondo uno di due conti. Il primo è il conto che il calendario Qing cominciò nel 1744, ed è quello predefinito. Il secondo è il conto del calendario Ming. Ciascun conto riproduce gli almanacchi stampati dal proprio ufficio del calendario. Oggi i due conti distano circa dodici gradi, quindi 紫氣 può cadere in una dimora o in un palazzo diverso secondo ciascuno. Quale conto sia giusto è una domanda che il cielo lascia aperta. Puoi anche stendere la tavola senza il quarto.',
  'notes.refusals.feixing.title': 'Le collocazioni delle 十八飛星 shíbāfēixīng',
  'notes.refusals.feixing.asks': 'chi ha in mano entrambi i libri del 紫微斗數 zǐwēi dǒushù.',
  'notes.refusals.feixing.body':
    'Quell’arte nomina due tavole e questo motore ne calcola una. L’altra trasmissione conta diciotto stelle a partire dal ramo dell’anno, non ha ufficio dei cinque elementi, non ha 天府 tiānfǔ e non porta nessuna delle quattordici stelle principali. Una collocazione portata da un libro all’altro è un innesto, non una lacuna colmata: lo stesso errore della carta natale di dunjia, più piccolo e fra due libri che condividono il titolo.',
  'notes.refusals.placeFromName.title': 'Un luogo da un nome',
  'notes.refusals.placeFromName.asks': 'ogni API di comodo.',
  'notes.refusals.placeFromName.body':
    'Qui niente trasforma un nome in un luogo. Ci sono decine di paesi che si chiamano Roma, e scegliere il più popoloso per qualcuno produce una carta che sembra giusta ed è sbagliata. Ciò che le superfici accettano è un identificatore scelto da una ricerca, o coordinate con un fuso, o un identificatore raffinato da coordinate, e mezza coppia viene rifiutata anziché letta a metà.',
  'notes.refusals.latitude.title': 'La latitudine, in qualunque calcolo',
  'notes.refusals.latitude.asks': 'chi dà per scontato che una carta usi entrambe le coordinate.',
  'notes.refusals.latitude.body':
    'È la longitudine a spostare una tavola. La latitudine viene portata e stampata, e non entra in nessun calcolo. L’unico metodo che la leggerebbe è del 七政四餘 qīzhèng sìyú: prende il palazzo della vita 命宮 mìnggōng dal grado che sorge all’orizzonte. È un valore dichiarato, e il motore lo rifiuta. Il limite è detto qui e non nel modulo, perché il modulo chiede le coordinate solo a chi apre apposta quel campo, e chi lo apre sa già che cosa sia una longitudine.',
  'notes.refusals.twoBoards.title': 'Due tavole di uno stesso istante, in un solo prompt',
  'notes.refusals.twoBoards.asks': 'la richiesta di funzionalità più ovvia.',
  'notes.refusals.twoBoards.body':
    'Una consultazione prende un solo strumento, scelto prima della pressione e in nessun momento dopo. Dove due tavole concordano è spesso un fatto solo, stampato due volte: una carta di dunjia e un quadro di 六壬 liùrén condividono il pilastro del giorno, la decade, i rami vuoti e cinque degli otto spiriti, e un modello che legga quell’accordo come conferma conta un dato per due, con assoluta sicurezza.',

  'notes.answers.schools':
    'Che cos’è qui una scuola, che cosa serve per nominarne una, e quale ha steso la tavola che stai guardando.',
  'notes.schools.title': 'Scuole',
  'notes.schools.lead':
    'Scuole diverse traggono tavole diverse dallo stesso istante. Ogni divergenza fra praticanti che il motore segue è qui un parametro, con un valore predefinito dichiarato. Un valore che il motore non implementa viene rifiutato per nome: non viene mai sostituito in silenzio con il valore più vicino fra quelli che calcola.',
  'notes.schools.implicit':
    'Ogni tavola è quindi stesa da una scuola, compresa quella che nessuno ha scelto. La scuola seguita è dichiarata sotto la tavola, sull’immagine, nel trascritto e dentro un prompt, e il valore predefinito è dichiarato come tutti gli altri. La scelta è deliberata: chi non ha toccato nessun parametro è la persona che più facilmente ignora che una scelta è stata fatta al posto suo.',

  'notes.schools.claim.title': 'Che cosa afferma un valore intestato a una scuola',
  'notes.schools.claim.body':
    'Non che la scuola abbia ragione: che questo è ciò che quella scuola insegna, e che il motore lo trascrive. Sono i due modi in cui un valore così può essere sbagliato (il lignaggio nominato male, la tavola copiata male) e nessuno dei due ha bisogno di una seconda tradizione per essere colto. Ogni quantità che il motore prende da un testo afferma la stessa cosa. Il motore presenta come la risposta soltanto una quantità misurata o derivata.',
  'notes.schools.standard.title': 'Che cosa deve esserci sullo scaffale prima di dichiararne una',
  'notes.schools.standard.body':
    'Quattro cose: un testimone che sia della scuola stessa, o che ne dichiari l’insegnamento e lo dica; la lettura attribuita a quella scuola nella voce del registro; che cosa muove, esattamente, messo accanto a ciò che il motore già calcola; e un rung, che pesa la trascrizione e non la dottrina. L’età del testimone non è una delle quattro: un manuale stampato nel secolo scorso è il testimone di una scuola quando un autore nominato insegna la lettura e ne dà il procedimento. Un riassunto che nomina una divergenza senza il procedimento non è un testimone, e non lo è un programma che gira. Non è una delle quattro nemmeno l’ampiezza del disaccordo: un lignaggio che sposta una cella sola e lascia ferme le altre traccia comunque una tavola diversa, e due praticanti ne tengono comunque i lati opposti.',
  'notes.schools.rung.title': 'Di chi è una regola, accanto a quanto è attestata',
  'notes.schools.rung.body':
    'La scala delle prove ordina un rischio solo: che una regola sia stata trascritta male senza che nulla lo mostri. Di chi sia una regola risponde a un’altra domanda, e non può diventare un rung senza rivendicare un tipo di controllo che non ha. Perciò il registro la porta in una colonna sua, accanto al rung e mai dentro. La maggior parte delle righe lì mostra un trattino, ed è un’affermazione, non una casella vuota: tra i testi che questo progetto ha interrogato non è nota nessuna divergenza per quella quantità.',
  'notes.schools.default.title': 'Un predefinito dichiarato non è una scuola nascosta',
  'notes.schools.default.body':
    'Ogni divergenza ha un valore predefinito, e deve averlo: un indirizzo che non nomina nessun metodo risponde lo stesso, e così una sezione nuda. Non ne segue che il predefinito possa tacere. Dove il motore calcola più di un valore, quello in vigore è dichiarato ovunque sia la tavola (sotto di essa nella pagina, sotto la griglia nel disegno, sotto i pilastri nel trascritto, nella risposta via API), che qualcuno l’abbia mosso o no. I controlli restano dove un lettore li apre apposta; è la lettura che non deve poter passare per senza scuola. Un predefinito è una convenzione: dice che cosa risponde un indirizzo che non nomina nulla, e non rivendica nessuna precedenza per la scuola a cui appartiene.',
  'notes.schools.axes.title': 'Una scuola è assi, mai un pacchetto',
  'notes.schools.axes.body':
    'Una scuola di solito tocca più di uno di questi assi insieme, e la forma comoda sarebbe un nome unico che imposta tutti gli altri. Il motore la rifiuta: un pacchetto è una tabella, una tabella si può modificare, e una tavola che portasse il nome del pacchetto invece dei valori per cui stava si riprodurrebbe diversa il giorno in cui la tabella cambia, senza che il suo stesso risultato lo dica. Un modulo può offrire la scorciatoia e riempirci i campi: quello che esce dal modulo sono comunque i campi, e chi legge vede che cosa è stato impostato e può muovere ognuno di essi.',
  'notes.schools.state.title': 'Quante sono è uno stato, non un disegno',
  'notes.schools.state.body':
    'Niente qui è scritto come se una tavola avesse un metodo solo. Aggiungere una scuola costa un valore nella dichiarazione del motore, una glossa in ogni lingua, una riga nel registro e un argomento che la regga; nessun controllo, perché ciò che un modulo offre si legge dalla dichiarazione. Una scuola che avesse bisogno di un paragrafo scritto a mano è una scuola alla cui dichiarazione manca un campo, e la correzione sta a monte di questa pagina.',

  // «IA» e non «AI», che è la sigla con cui questo titolo è arrivato — la
  // stessa decisione presa sopra `meta.intro.consult.b`, dove l'argomento è
  // scritto per esteso: è la sigla che un lettore italiano cerca, ed è quella
  // che si legge ad alta voce senza cambiare lingua. Le due forme starebbero
  // in due voci della stessa navigazione.
  'notes.readings.title': 'Prompt IA',
  'notes.readings.lead':
    'Questa pagina dice che cosa un prompt commissiona, che cosa vieta, e che cosa non esce mai dal tuo browser.',
  'notes.readings.computed':
    'Una tavola viaggia calcolata e mai come data. Un modello a cui si consegnino una data e un luogo trae la carta a memoria e la sbaglia. Una carta sbagliata letta bene è la cosa peggiore che questo progetto possa produrre, perché nessun controllo successivo può accorgersene: ha lo stesso aspetto di una carta giusta, e si legge altrettanto bene.',
  'notes.readings.oneBoard.title': 'Una tavola sola, mai due dello stesso istante',
  'notes.readings.oneBoard.body':
    'Una consultazione prende un solo strumento, scelto prima della pressione e in nessun momento dopo. Le tavole si sovrappongono: una carta di dunjia e un quadro di 六壬 liùrén condividono il pilastro del giorno, la decade, i rami vuoti e cinque degli otto spiriti; i dodici palazzi del 七政四餘 qīzhèng sìyú sono l’anello su cui siede un generale di 六壬; i quattro pilastri sono il substrato da cui le altre sono costruite. Nessuna regola tramandata combina i tre 式 shì. Il 太乙 tàiyǐ non si sovrappone a nessuna e la regola vale lo stesso, perché un modello a cui si dia una tavola di un anno accanto a una di una persona legge l’anno sulla persona.',
  'notes.readings.threeKinds.title': 'Tre generi, e il genere decide che cosa ti viene chiesto',
  'notes.readings.threeKinds.body':
    '卜 bǔ (奇門 qímén e 六壬 liùrén) prende una domanda, e la tavola è tratta nell’istante della pressione: la domanda viene prima che la tavola sia tratta, o è una didascalia su una tavola che c’era già. 命 mìng (八字 bāzì, 七政四餘 qīzhèng sìyú, 紫微斗數 zǐwēi dǒushù) prende una nascita e non ti chiede nulla. 天 tiān, che è il solo 太乙 tàiyǐ, prende un anno e una materia: nessuna domanda, nessuna persona, nessun luogo e nessuna ora.',
  'notes.readings.questionStays.title': 'La domanda non raggiunge mai il server',
  'notes.readings.questionStays.body':
    'A un endpoint di prompt viene detto che una domanda esiste e mai quale sia: il prompt finisce sulla riga che la introduce, e il tuo browser aggiunge il testo prima che il tutto finisca negli appunti. Una materia viaggia allo stesso modo. Questo progetto non parla con nessun modello, non tiene alcuna chiave e non manda niente da nessuna parte.',
  'notes.readings.consultationOnly.title': 'Un prompt si costruisce in un solo posto',
  'notes.readings.consultationOnly.body':
    'La consultazione è dove una tavola viene consegnata, ed è l’unica superficie che costruisca un prompt: un prompt è un chiedere, e sta dove si chiede. Le sezioni intitolate a un’arte mostrano tavole e le loro trascrizioni; chiedere lì significa passare dalla consultazione. La consultazione stampa dalla pagina e mai da un indirizzo proprio, per la stessa ragione: a un indirizzo bisognerebbe dire qual è la domanda.',
  'notes.readings.bu.title': 'Che cosa commissiona un prompt di 卜 bǔ',
  'notes.readings.bu.body':
    'Una carta trattiene lo 用神 yòngshén e lo dichiara: quale palazzo riguardi la domanda è scelta del lettore, e il prompt ne esige la dichiarazione. Un quadro di 六壬 liùrén consegna le sue tre trasmissioni già tratte, per procedura, e il prompt dice di non ricavarle di nuovo; da quale delle quattro lezioni leggere, invece, resta scelta del lettore.',
  'notes.readings.ming.title': 'Che cosa commissiona un prompt di 命 mìng',
  'notes.readings.ming.body':
    'Il soggetto è la persona su cui la tavola è stata posata, non la tavola. La risposta è disposta in sei movimenti: l’avvertenza, la nascita situata con parole del modello, la tavola letta intera a partire da un centro, i temi di una vita in sezioni brevi intitolate a un tema e mai a un fattore, l’elenco di ispezione da cui quelle sezioni attingono, e una chiusura che apre. Ogni scelta viaggia firmata: quale seggio o divinità porti un tema si dice nel momento in cui lo si sceglie, il metodo di una scuola arriva nominato come di quella scuola, e l’elemento che compensa resta non calcolato e viene scelto ad alta voce.',
  'notes.readings.tian.title': 'Che cosa commissiona un prompt di 天 tiān',
  'notes.readings.tian.body':
    'Una lettura è per una materia, e una materia non è una domanda: nomina ciò che si sta guardando, un campo visivo con due parti dentro, che è ciò che i due conti contano. Senza, il prompt legge la figura e dice che l’assegnazione non è mai stata fatta, invece di mandare un modello a inventarsi due parti. Il registro è descrittivo e mai predittivo, e ogni superficie che stampi questa tavola dice che i suoi nove palazzi sono numerati con uno scarto di un seggio rispetto al 洛書 luòshū.',
  'notes.readings.staysOut.title': 'Che cosa resta fuori da un prompt',
  'notes.readings.staysOut.body':
    'Quanto sia sicuro ogni numero resta nella documentazione che un agente può consultare. Incollato in un prompt, diventava un paragrafo che il modello recitava senza che nessuno glielo chiedesse, accanto a un’avvertenza che già dice che cos’è questo e che cosa non è. L’eccezione è un limite su una quantità che il prompt sta già dicendo a un modello come leggere: una cautela che arriva insieme all’istruzione che la governa è parte dell’istruzione. La prova è se, tolta quella riga, resti un’istruzione che un modello possa seguire con sicurezza e sbagliare.',
  'notes.readings.disclaimer.title': 'L’avvertenza viaggia',
  'notes.readings.disclaimer.body':
    'Il prompt porta con sé l’avvertenza che porta il piede di pagina di questo sito, come istruzione a pronunciarla: questo è uno spazio di ricerca interiore e arricchimento personale, non sostituisce il parere di un professionista su nulla, e il potere sulle scelte di una persona e sul suo cammino resta suo. Un prompt viaggia, e un’avvertenza lasciata sulla pagina da cui è stato copiato era scritta per qualcuno che lì non c’è più.',

  'notes.sources.title': 'Fonti',
  'notes.sources.lead':
    'Questa pagina dedica una riga a ogni quantità che il motore calcola, e ogni riga dice tre cose: da che cosa il motore la ricava, rispetto a che cosa è stata verificata, e su quale rung della scala qui sotto quella verifica la colloca.',
  'notes.ladder.title': 'La scala delle prove',
  'notes.ladder.lead':
    'Le quantità sono state verificate con riferimenti di solidità diversa, e sapere da dove viene una quantità è il primo passo per soppesarla accanto alla sua vicina. I rung qui sotto sono il secondo: vanno dal più forte al più debole, e accanto a ciascuno c’è il numero di quantità che vi stanno.',
  'notes.held': '{count} nel registro',
  'notes.rung.0': 'Misurata',
  'notes.rung.0.means':
    'Una risposta delle effemeridi: si interroga il cielo e la risposta si legge. Non è affatto una regola tramandata, ed è per questo che sta sopra i rung sottostanti e non su di essi.',
  'notes.rung.1': 'Un riferimento eseguibile',
  'notes.rung.1.means':
    'Un altro programma la calcola, indipendentemente da questo, ed è stato eseguito sull’intero dominio anziché a campione. Dove la materia è una tradizione controversa questo significa coerente con un’implementazione diffusa, mai verificata.',
  'notes.rung.2': 'Due testi che concordano',
  'notes.rung.2.means':
    'Due fonti, indipendenti l’una dall’altra, portano la stessa lettura, e ciascuna controlla come è stata trascritta l’altra. Anche una lettura che ha dietro una fonte sola viene portata, su uno dei rung più in basso.',
  'notes.rung.3': 'Sovradeterminazione',
  'notes.rung.3.means':
    'Una struttura con più vincoli che libertà, per cui una risposta sbagliata rompe molte cose insieme e quella giusta non ne rompe nessuna.',
  'notes.rung.4': 'Un testo che verifica sé stesso',
  'notes.rung.4.means':
    'Un testimone solo, esaustivo o ridondante su ciò che è in questione, così da poter essere tenuto al proprio stesso resoconto.',
  'notes.rung.5': 'Un testo, non verificato',
  'notes.rung.5.means': 'Una fonte sola, senza nulla di disponibile su cui verificarla.',
  'notes.rung.none': 'Nulla registrato',
  'notes.rung.none.means':
    'Il motore usa la quantità, e nessuna fonte letta finora la enuncia. La riga dice che cosa segue il motore nel frattempo.',
  'notes.ladder.notAVerdict':
    'Un rung non è un verdetto. Dice che cosa potrebbe andare storto senza che nessuno se ne accorga, che è cosa diversa da quanto storto sia qualcosa: il telaio delle ventotto dimore è retto da sovradeterminazione ed è esatto a un settantesimo della domanda più stretta che gli si ponga mai. E un rung non è nemmeno una proprietà della quantità: si sposta quando si sposta lo scaffale, in entrambe le direzioni, e una fonte che si limita a confermare lo sposta quanto una che contraddice.',
  'notes.ladder.attributed':
    'La colonna della scuola dice sotto quale valore dichiarato sta una quantità, nelle parole con cui lo si passa: huoling: fixed, sihua: zuofu. Un trattino dice che per quella quantità non è nota nessuna divergenza tra i testi che questo progetto ha interrogato, ed è un’affermazione, non una casella lasciata vuota. La parola recorded dice che una divergenza è nota e che il motore non ha ancora un valore per essa. Di chi sia una regola e quanto sia attestata sono domande diverse, perciò le due colonne stanno accanto e nessuna delle due sposta l’altra.',
  'notes.ladder.quoted':
    'La tavola qui sotto è citata, non tradotta. È un registro di citazioni (le quantità come le nomina il motore, edizioni, capitoli, i programmi su cui ciascuna è stata misurata e gli intervalli su cui sono stati eseguiti) e questo progetto lo tiene in inglese, la lingua del suo codice sorgente. Ciò che è tradotto è tutto quello da cui si decide: i rung qui sopra, che cosa significa ciascuno, e che cos’è ogni strato.',
  'notes.references.title': 'I programmi su cui è stato verificato',
  'notes.references.lead':
    'Implementazioni indipendenti, ciascuna lavoro di qualcun altro, eseguite sugli intervalli che le righe qui sopra dichiarano. I testi citati accanto non hanno un collegamento, perché dare un indirizzo a un testo significherebbe affermare quale edizione si sta citando.',
  'notes.column.quantity': 'Quantità',
  // «Scuola» e non «tradizione»: quello che la colonna dichiara è di chi è la
  // regola, e chi la segue lo dice come un impegno che potrebbe difendere.
  'notes.column.school': 'Scuola',
  // «Piolo» è la traduzione giusta di rung ed è la parola sbagliata qui. La
  // scala è un'immagine che si legge da sé in entrambe le lingue — una scala
  // ha pioli — ma il rung è il termine che il lettore va a cercare, e lo
  // ritrova nella colonna del registro, in `docs/notes.md` e in un messaggio
  // di commit, sempre in inglese. Sotto un nome italiano lo manderebbe a
  // cercare una parola che nient'altro qui usa. Invariabile al plurale, come
  // ogni prestito; la cornice intorno resta italiana.
  'notes.column.rung': 'Rung',
  'notes.column.standsOn': 'Si regge su',
  // «Verificata su» e non «verificata contro», che è la lettura letterale di
  // *checked against* e non è italiano. In italiano si verifica una cosa *su*
  // una fonte, la si confronta *con* un'altra, la si misura *rispetto a* un
  // riferimento; «contro» tiene solo dove c'è opposizione, e qui non ce n'è
  // nessuna. Il calco era entrato in undici stringhe di questa sezione, ed
  // era arrivato fin nell'intestazione di una colonna, che è il posto dove un
  // lettore lo avrebbe letto più spesso di ogni altra riga.
  'notes.column.checkedAgainst': 'Verificata su',

  // La nota sulla privacy, ed è l'unica pagina qui scritta per essere
  // confrontata con un regolamento e non per essere letta. È numerata, divisa
  // in sezioni e intestata perché è la forma che cerca chi sta verificando un
  // obbligo GDPR; quello che non deve diventare è una forma che, per tornare,
  // dica il falso. I due punti in cui tira da quella parte hanno una risposta
  // qui sotto, a `inputs.local` e a `controller.who`.
  'privacy.title': 'Privacy e protezione dei dati',
  'privacy.gdpr':
    'In conformità al Regolamento generale sulla protezione dei dati (GDPR, Regolamento UE 2016/679), questa pagina dice come questo sito tratta la riservatezza e la sicurezza dei dati di chi lo consulta.',
  // Tutta la pagina in tre righe, per chi vuole la risposta e non
  // l'argomentazione. Quello che segue è questa frase con i conti in vista.
  'privacy.summary':
    'In breve: quello che scrivi resta tuo. Nessun dato personale, nessuna data di nascita, nessun luogo e nessun testo che digiti viene scritto su un server di questo sito né in alcuna base di dati.',

  'privacy.controller.title': '1. Chi è il titolare del trattamento',
  // «Chi gestisce questa copia» e non un nome. L'indirizzo lì sotto si legge
  // da `PUBLIC_SOURCE_URL`, perché una fork punti a se stessa — e a chi legge
  // una fork è dovuto il titolare della copia con cui sta parlando, che non è
  // l'autore di questo progetto. `lib/author.ts` rifiuta lo stesso innesto
  // nella direzione opposta, e per la stessa ragione.
  'privacy.controller.who':
    'Il titolare del trattamento è chi gestisce questa copia di shipan, progetto open source. Per qualsiasi chiarimento o richiesta in materia di privacy i riferimenti sono i canali indicati nel codice sorgente della copia con cui stai parlando:',
  'privacy.controller.repository': 'il codice sorgente di questa copia',

  'privacy.data.title': '2. Che cosa viene chiesto, e che fine fa',

  'privacy.inputs.title': 'A. Ciò da cui si calcola una carta: date, ore e luoghi',
  'privacy.inputs.lead':
    'Tutto quello che inserisci perché una carta venga posata (la data, l’ora e il minuto, il luogo, l’anno di nascita e il sesso dove una carta li legge, e le opzioni che scegli):',
  // **Non «elaborazione locale», che qui sarebbe falso.** Il motore sta sul
  // server: i parametri ci arrivano nella query string, e senza connessione
  // questo sito non posa nessuna carta — la pagina offline lo dice in due
  // lingue. Vera è la seconda metà, che non se ne conserva niente, e una nota
  // sulla privacy che gonfiasse la prima non varrebbe più niente sulla
  // seconda. Detto chiaro, perché chi scoprisse il contrario avrebbe tutto il
  // diritto di smettere di credere al resto della pagina.
  'privacy.inputs.local': 'Calcolato, e non conservato',
  'privacy.inputs.local.means':
    'Viaggia nell’indirizzo della pagina fino al server, che ne calcola una carta e non ne conserva niente. Il motore gira lì e non nel tuo browser, ed è il motivo per cui senza connessione nessuna carta si posa.',
  'privacy.inputs.stored': 'Scritto da nessuna parte',
  'privacy.inputs.stored.means':
    'Niente di tutto ciò viene scritto in una base di dati, in un registro di sistema o su un altro server.',
  'privacy.inputs.address': 'Sta nell’indirizzo',
  'privacy.inputs.address.means':
    'I parametri sono codificati nell’URL perché una carta si possa mettere fra i segnalibri o condividere: condividere il collegamento significa quindi condividere tutto ciò che ha prodotto la carta: la data, l’ora, il luogo e, dove lo hai indicato, il sesso. Il luogo è la località che hai scelto, a meno che tu non abbia digitato delle coordinate, e quelle possono indicare la soglia di una casa. Passalo solo a qualcuno a cui diresti quelle cose.',

  'privacy.prompt.title': 'B. La domanda che scrivi per un prompt',
  'privacy.prompt.device':
    'La domanda, o la materia, che scrivi per un prompt resta intera sul tuo dispositivo.',
  'privacy.prompt.server':
    'Il testo che digiti al server non arriva mai: non lo legge e non lo registra. Gli viene detto che una domanda esiste (perché il prompt possa finire sulla riga che la introduce) e mai quale sia; la frase la aggiunge il browser prima di mettere il tutto negli appunti.',
  'privacy.prompt.thirdParty':
    'Questo sito non manda niente a nessun fornitore di intelligenza artificiale: né OpenAI, né Anthropic, né altri. Che cosa fai del prompt una volta che è negli appunti è una tua decisione, ed è cosa fra te e chi lo riceve.',

  'privacy.browser.title': '3. Cookie e ciò che resta nel browser',

  'privacy.cookies.title': 'Cookie e tracciamento',
  'privacy.cookies.none': 'Nessun cookie',
  'privacy.cookies.none.means':
    'Nessun cookie di profilazione, nessun cookie di terze parti, nessuno script pubblicitario.',
  'privacy.cookies.analytics': 'Nessuna analisi di traffico',
  'privacy.cookies.analytics.means':
    'Su questo sito non gira alcun tracciamento del comportamento né alcuna analitica di terze parti.',

  'privacy.storage.title': 'Archiviazione locale e cache',
  // Three things, and the count is the point of the sentence: it moves when
  // the number does. `docs/architecture.md` applies the test for another —
  // whether a reader would have to be told — and the rain fails it.
  'privacy.storage.lead':
    'Nel tuo browser restano tre cose, e di ognuna si può verificare il perché:',
  'privacy.storage.scheme': 'L’aspetto che hai scelto',
  'privacy.storage.scheme.means':
    'Chiaro, scuro o automatico, sotto la chiave {key}. Riportare l’aspetto su automatico la cancella.',
  'privacy.storage.intro': 'Le introduzioni che hai chiuso',
  'privacy.storage.intro.means':
    'I nomi delle sezioni di cui hai chiuso i paragrafi iniziali, sotto la chiave {key}, e nient’altro. Riaprirle tutte la cancella.',
  // «carta» e non «grafico»: è la parola che il sito usa dappertutto per
  // quello che posa. E l'elenco è al negativo di proposito — chi legge che un
  // sito si installa e funziona senza rete dà per scontato che si sia tenuto
  // una copia di quello che ci ha fatto.
  'privacy.storage.offline': 'Il sito stesso, una volta installato',
  'privacy.storage.offline.means':
    'Il codice, il foglio di stile e le icone restano in cache perché il sito si apra anche senza connessione, insieme alla pagina che vedi quando non ce n’è. Fra queste non c’è nessuna carta: né una data, né un’ora, né un luogo, né una domanda, né l’immagine di una tavola.',
  'privacy.storage.clearing':
    'Puoi rimuoverle in qualsiasi momento cancellando i dati di navigazione del browser, o disinstallando il sito dal dispositivo.',

  'privacy.rights.title': '4. I tuoi diritti (art. 15-22 GDPR)',
  'privacy.rights.none':
    'Poiché qui non si raccoglie, non si conserva e non si tratta alcun dato personale su server o in basi di dati, non esiste alcun archivio da cui estrarre, rettificare o cancellare qualcosa che ti riguardi.',
  'privacy.rights.exercise':
    'Cancellazione e rettifica restano quindi soltanto in mano tua: cancellare la cache e l’archiviazione locale del browser rimuove tutto quello che questo sito ha.',

  'privacy.licence.title': '5. Licenza, e che cosa si può verificare',
  'privacy.licence.body':
    'shipan è open source, con licenza AGPL-3.0-or-later. Tutto quello che c’è scritto qui sopra (come funziona, e che non traccia niente) non è una promessa da prendere sulla fiducia: si legge nel codice sorgente della copia con cui stai parlando.',
  'privacy.licence.source': 'leggi il codice sorgente di questa copia',

  'prompt.heading': 'Leggere una carta di Qi Men Dun Jia',
  'prompt.role':
    'Qui sotto è disposta una carta. L’ha calcolata un’effemeride, non tu: leggila esattamente com’è, e non aggiungerci nulla. Nessun palazzo, nessuna porta, nessuna stella, nessuna configurazione che non sia scritta lì. Se al centro la porta o lo spirito sono segnati n/a, è il metodo e non una lacuna, e non c’è niente da segnalare. Se ti manca qualcos’altro, di’ che manca.',
  'prompt.language': 'Rispondi in italiano.',
  'prompt.yongshen':
    'Quale palazzo riguardi la domanda è lo 用神 yòngshén, e lo sceglie il lettore per la domanda posta. Nulla qui sotto lo sceglie, e il programma che ha prodotto questa carta non conosce la domanda. Di’ quale palazzo stai leggendo, e perché quello.',
  'prompt.tooLittle':
    'Se quello che ti è stato detto non ti permette di fare quella scelta, chiedi prima di leggere, e poi fermati, con le domande al posto della lettura e mai accanto ad essa. Una o due, quelle che cambierebbero davvero la lettura, e non un questionario. Non metterci sotto una lettura, né una provvisoria, né una prima impressione da rivedere quando avrai le risposte: qualunque cosa tu scriva verrà letta come la lettura, e sarà stata data senza le risposte che hai appena detto di aspettare. Aspettale.',
  'prompt.whatToAsk':
    'Vale la pena chiedere ciò che la domanda lascia aperto: di che cosa si tratti davvero, chi riguardi e se sia chi sta chiedendo, se la cosa sia già in corso o non ancora cominciata, se ci sia dentro un luogo o una direzione, ed entro quando serva saperlo. Quello che non si può chiedere è che il quadro dica di più: nulla di ciò che manca a quanto è disposto qui sotto si ottiene conversando, e nessuna risposta ci sposta nulla. Se la persona risponde che non sa dirlo o preferisce non dirlo, allora leggi quello che si può leggere e nomina ciò che ti manca, invece di riempirlo: è la sua risposta ad autorizzarlo, e nient’altro.',
  'prompt.noScore':
    'Non contare i 吉 jí contro i 凶 xiōng per poi chiamare il risultato il punteggio dell’ora. Quell’aritmetica non è nella tradizione e la carta non la autorizza. Non mettere in classifica i palazzi, e non mettere in classifica le ore.',
  'prompt.noAdvice':
    'Un palazzo segnato 凶 xiōng non significa «evita quest’ora». Una fortuna è una proprietà della configurazione (門迫 ménpò *è* oppressione, e le fonti la nominano e la pesano nello stesso respiro), e non un verdetto sulla persona, sulla giornata o sull’impresa.',
  'prompt.yours':
    'La lettura è tua, e va data come tua. Il programma ha disposto le piastre e ha nominato ciò che ha trovato; tutto quello che viene dopo sei tu, e chi ha chiesto ha il diritto di sapere dove finisce l’uno e dove cominci tu.',
  'prompt.names':
    'Ogni nome è dato qui sotto in cinese, in pinyin e con una glossa. Scrivi per chi non legge il cinese: metti avanti la glossa. Ovunque tu scriva degli hanzi, scrivi il pinyin subito accanto (la porta dell’apertura 開門 kāimén, e mai i glifi da soli) ogni volta che compaiono e non solo la prima, e con i segni tonali che trovi qui sotto. Se preferisci non ripetere la lettura, togli anche gli hanzi e usa la sola glossa; quello che non può mai viaggiare è un glifo che chi legge non sa pronunciare.',
  'prompt.disclaimer':
    'Apri la tua prima risposta con questa riga, prima di qualunque altra cosa tu scriva: «Accogli questo contenuto come un contributo alla ricerca interiore e all’arricchimento personale, non come fonte di verità assolute. In nessun caso la presente lettura sostituisce il parere di professionisti per questioni mediche, legali, finanziarie o altro. Il libero arbitrio è uno strumento prezioso che va coltivato consapevolmente: sei sempre tu ad avere il potere sulle tue scelte e sul tuo cammino.» Queste parole e nessun’altra. Non adattarla alla domanda, non nominarci dentro la persona né la faccenda, non aggiungerci nulla e non spiegarla. Poi mai più: apre la conversazione e vale per tutta la conversazione. Ogni risposta successiva comincia dalla risposta e non porta alcun avviso, né in cima né in fondo: non un promemoria, non una versione accorciata, non una frase che faccia lo stesso lavoro con altre parole. Se la riga è già da qualche parte in questa conversazione, l’hai già detta: vai dritto alla risposta.',

  // 年命 — una nascita collocata dentro una carta di un momento, che è il verso
  // classico e la sola cosa che andava detta attorno. Il frame natale che
  // questo sostituisce poteva offrire un avvertimento e nient'altro; questo
  // può offrire dove sono cadute due coppie, e rifiutare ancora la mappatura.
  'prompt.nianming':
    'La trascrizione porta un 年命 niánmìng: il pilastro dell’anno di chi sta chiedendo (本命 běnmìng) e, se è stato indicato, l’anno che sta vivendo (行年 xíngnián), cercati dentro questa carta. **È chi sta chiedendo, non una seconda lettura.** Non dedicargli una sezione a parte e non rielencare il suo palazzo, la stella, la porta, lo spirito e l’immagine: le tabelle qui sopra li dicono già tutti. Usalo dove tocca la domanda: come sta la persona rispetto al palazzo che hai scelto per la faccenda, se i due sono lo stesso palazzo, se l’uno genera o domina l’altro, se la persona sta nel palazzo per cui la faccenda deve passare. Quella relazione è ciò che la coppia aggiunge; tutto il resto è già sul quadro. Il 遁甲演義 dùnjiǎ yǎnyì, il trattato da cui questo viene, vuole che una lettura pesi 本命 e 行年 prima di ogni altra cosa e cerca che l’anno della persona cavalchi un palazzo dove una stella buona e una porta buona stiano in forza: è il criterio della tradizione, detto come suo, ed è cosa da pesare e non un punteggio da calcolare. Non è la carta di una nascita e non se ne legge una vita: nulla qui dice quale palazzo stia per quale parte di una vita, e nulla lo lascia intendere; quella mappatura è dove le scuole divergono di più e dove quasi tutto ciò che circola è il materiale didattico di una singola linea. Se vai oltre, di’ chiaramente che il passo è tuo.',
  // L'altro 式, con le proprie condizioni. Le istruzioni che condivide con la
  // carta — la lingua, chiedere prima di leggere, cosa si può chiedere, di chi
  // è la lettura, i nomi, l'avvertenza — sono le stesse chiavi; qui sotto c'è
  // ciò che differisce, e differisce perché differiscono i quadri.
  // La tavola del giorno si legge per una direzione, e la direzione la porta
  // chi chiede. «Commissione» e non «faccenda» dove è ciò che si va a fare.
  'prompt.day.heading': 'Leggere una tavola Qi Men del giorno',
  'prompt.day.role':
    'Qui sotto è disposta una tavola Qi Men del giorno. L’ha calcolata un’effemeride, non tu: leggila esattamente com’è, e non aggiungerci nulla. È posata sul giorno, quindi è la stessa per tutte le dodici ore di quel giorno. Ha otto porte e nove stelle proprie, che non sono le stelle della tavola di un’ora, e non ha una piastra dei gan, né un capo, né spiriti, né configurazioni. È così che è fatta questa tavola, e non è una lacuna: non aggiungerne nessuno, e non segnalarli come mancanti. Il centro porta una stella e nessuna porta.',
  'prompt.day.direction':
    'Questa tavola si legge per una direzione, e la porta chi chiede: una persona va a sud-est per un colloquio, e domanda come sta oggi quella direzione. Il palazzo che sta in quella direzione, presa dal punto da cui la persona parte, è qui lo 用神 yòngshén. Di’ quale palazzo stai leggendo e a quale direzione corrisponde, poi leggine la porta e la stella per ciò che la persona va a fare. Il centro non sta in nessuna direzione e non è mai quello da leggere.',
  'prompt.day.noDirection':
    'Se la domanda non nomina una direzione, chiedi quale direzione la persona prende e fermati lì, con la domanda al posto della lettura e mai accanto ad essa. Non metterci sotto una lettura provvisoria, e non cercare sulla tavola una direzione da suggerire: qualunque cosa tu scriva verrà letta come la lettura.',
  'prompt.day.noRanking':
    'Non dire quale palazzo è il migliore, non mettere in classifica le direzioni, e non proporne un’altra quando in quella nominata sta una porta o una stella che i testi chiamano cattiva. Se la persona ti chiede di confrontare due direzioni fra cui sta scegliendo, leggi ciascuna per ciò che va a fare e lascia la scelta a lei. Il palazzo dello spirito della gioia 喜神 xǐshén è un orientamento che l’almanacco stampa per quel giorno, e non una direzione da raccomandare.',
  'prompt.day.gateOverStar':
    'Fra la porta e la stella di uno stesso palazzo, un libro di quest’arte dà una regola: 八門吉凶意義與作用大於九星 bāmén jíxiōng yìyì yǔ zuòyòng dàyú jiǔxīng, «la fortuna delle otto porte significa e opera più di quella delle nove stelle». È la regola del 日家奇門 rìjiā qímén, una compilazione del 1998, e quando ti ci appoggi va data come di quel libro. Non prenderne altro: non combinare una porta e una stella in un grado della direzione.',
  'prompt.day.fortunes':
    'La tavola non stampa alcuna fortuna accanto a una porta o a una stella, perché le fortune appartengono ai testi. Dove ne usi una, di’ che è tramandata. Lo stesso libro del 1998 chiama buone le porte 開 kāi, 休 xiū e 生 shēng, medie 杜 dù e 景 jǐng, cattive 死 sǐ, 驚 jīng e 傷 shāng. Delle nove stelle, i tre testi confrontati concordano su sette: 太乙 tàiyǐ, 青龍 qīnglóng, 太陰 tàiyīn e 天乙 tiānyǐ sono buone, 軒轅 xuānyuán è media, 攝提 shètí e 咸池 xiánchí sono cattive. Si dividono su 天符 tiānfú e 招搖 zhāoyáo, che un testo chiama medie e un altro cattive: se il palazzo che leggi porta una di queste due, di’ che i testi non concordano. Un nome cattivo è una proprietà della disposizione. Non significa «non andare», e non è un verdetto sulla persona né su ciò che va a fare.',
  'prompt.day.hours':
    'Le dodici ore stanno nell’ordine in cui il giorno le ha, e la tavola non cambia dall’una all’altra. Leggi un’ora solo se la persona la nomina, e leggila come ciò che un almanacco stampa accanto ad essa: la divinità che calca e ciò che il giorno vi pone. Un nome accanto a un’ora non è un consiglio. Non mettere in classifica le ore, non proporne una, e non sommare un’ora a un palazzo per ottenere una risposta più forte.',
  'prompt.day.whatToAsk':
    'Vale la pena chiedere quale delle otto direzioni la persona prende dal punto da cui parte, che cosa va a fare lì, e l’ora se ne ha già fissata una. Una o due domande, quelle che cambierebbero la lettura, e non un questionario. Quello che non si può chiedere è che la tavola dica di più: nessuna risposta aggiunge qualcosa a quanto è disposto qui sotto. Se la persona risponde che non ha una direzione, descrivi come sta il giorno senza scegliere un palazzo, e di’ che questa tavola si legge per una direzione quando ce n’è una.',
  'prompt.day.board': 'La tavola',
  'prompt.day.noQuestion':
    'Nessuna domanda è stata posta. Descrivi come sta la tavola: in quale metà dell’anno è contato il giorno, dove stanno la porta dei tre giorni e la stella del giorno, e che cosa portano intorno gli altri palazzi. Poi fermati. Non scegliere una direzione, non leggere una sorte per nessuno, e non dare consigli.',
  'prompt.liuren.heading': 'Leggere un quadro di Da Liu Ren',
  'prompt.liuren.role':
    'Qui sotto è disposto un quadro di Da Liu Ren. È stato calcolato da un’effemeride e dalle regole del metodo, non da te: leggilo esattamente come sta, e non aggiungerci nulla. Nessun ramo, nessun generale, nessuna lezione, nessuna trasmissione che non sia scritta lì. Se ti manca qualcosa, di’ che manca.',
  'prompt.liuren.drawn':
    'Le tre trasmissioni 三傳 sānchuán sono state tratte per procedura (le nove regole 九宗門 jiǔzōngmén, applicate nell’ordine stabilito alle quattro lezioni), e la regola che le ha tratte è nominata nella trascrizione. Non riderivarle, non riordinarle, non sostituirci una regola che avresti applicato tu. Sono dati, esattamente come lo è il quadro.',
  'prompt.liuren.yongshen':
    'Che le trasmissioni arrivino già tratte non significa che il quadro si sia letto da sé. Quale delle quattro lezioni 四課 sìkè riguardi ciò che è stato chiesto è scelta del lettore, e il software che ha prodotto questo non conosce la domanda. Le prime due lezioni poggiano sul gan del giorno, che è chi domanda; la terza e la quarta sul ramo del giorno, che è la cosa o l’altra parte. Di’ da quale stai leggendo, e perché quella.',
  'prompt.liuren.noScore':
    'Non pesare i dodici generali gli uni contro gli altri per ricavarne un verdetto sull’ora. Non mettere in classifica le tre trasmissioni: sono un inizio, un mezzo e una fine, in quest’ordine perché la procedura le ha prodotte così, non un primo, un secondo e un terzo posto. Non mettere in classifica le ore.',
  'prompt.liuren.keti':
    'La figura nominata 課體 kètǐ (元首 yuánshǒu, 重審 zhòngshěn, 涉害 shèhài e le altre) è un nome per la forma in cui il quadro è caduto, nel modo in cui lo è una configurazione dei nove palazzi. Non è un verdetto sulla faccenda né una sorte per la persona. Dove la trascrizione dà un nome, riportalo come un nome.',
  'prompt.liuren.board': 'Il quadro',
  'prompt.liuren.noQuestion':
    'Nessuna domanda è stata posta. Descrivi come sta il quadro (cosa ha girato il piano, cosa tengono le quattro lezioni, quale regola ha tratto le trasmissioni e quali sono) e fermati lì. Non scegliere una lezione, non leggere una sorte per nessuno, e non dare consigli.',
  // Le tavole di 命, e ciò che le separa dalle due sopra. Una tavola di 卜 è
  // posta per una domanda e finisce sulla riga che la introduce; queste sono
  // stese su una nascita, non si chiede loro nulla, e il prompt finisce su
  // come va scritta la lettura. Vedi `docs/history/`, fasi 18 e 19.
  'prompt.ming.configuration':
    'Una lettura non è la trascrizione ridetta in frasi, e il suo soggetto non sono i pilastri: è la persona su cui sono stati stesi. Parti da chi è: come questa disposizione la inclina a sentire, di che cosa ha bisogno per stare al mondo, come si difende quando è scoperta, che cosa desidera e che cosa teme di desiderare, dove cerca un senso che la ecceda. Poi lascia che ciò che è stampato qui sotto arrivi come prova, dopo la frase che sostiene. I significati sono trasmessi: le fonti dicono che cosa sia incontrare un dato dio in un dato pilastro, per un ramo essere vuoto, per due corpi radunarsi in un palazzo, e leggerli su questa persona è la lettura. Dove compi un passo che questa trascrizione non porta (il metodo di una scuola, un significato non stampato qui), di’ che lo stai compiendo e di chi è. **Una carta non vuole nulla**: a volere è la persona su cui è stata stesa.',
  'prompt.ming.noQuestion':
    'Nessuna domanda è stata posta, e nessuna serve: questo è steso su una nascita e sta come sta. Dunque leggilo. E leggilo per la persona che è venuta a sapere che cosa dice di lei, non per un collega che controlla il tuo lavoro: non ne ha mai visto uno, ed è la ragione per cui è stato calcolato. La tua risposta va in quest’ordine: la riga d’apertura, poi una o due frasi che situano la nascita, poi l’intero letto dal suo centro, poi sezioni brevi sui temi di una vita, poi che cosa si potrebbe guardare dopo.',
  'prompt.ming.panorama':
    'Poi leggi la disposizione intera, prima di ogni sua parte. **L’ordine in cui le regole qui sopra la percorrono è l’ordine in cui guardi, non l’ordine in cui scrivi.** Ricopiato nella risposta dà un manuale: corretto e morto, un inventario di posizioni in cui nessuno si riconosce. Scrivi invece da un centro: cerca le due o tre forze attorno a cui questa disposizione è organizzata, e la tensione principale fra loro. È di quello che parla la lettura, e tutto il resto le sta intorno come prova. I dati sostengono ciò che dici, non aprono i paragrafi: non «questa parte porta quell’altra, quindi una tendenza a X», ma la frase che dice che cosa tira contro che cosa, con la parte della carta che lo mostra subito dopo e nello stesso fiato. Che cosa abbonda e che cosa manca sta qui, perché un’assenza pesa quanto un’abbondanza. Quali forze prendi come centrali è una tua scelta e non c’è modo che non lo sia: di’ che l’hai compiuta, e di’ che cosa hai lasciato da parte. Prosa, non elenchi. È la parte su cui chi legge decide se qui c’è qualcosa per sé.',
  'prompt.ming.sections':
    'Poi i temi, in sezioni brevi, ciascuna sotto un titolo che nomini un tema della vita e mai un fattore («La mente e il cuore», non un dio né un palazzo), e dentro prosa continua. Che cosa attraversare: l’indole, cioè ciò che in questa disposizione è già maturo e ciò che vi sta come promessa non ancora spesa; le forze in conflitto, e che cosa somiglierebbe a una loro composizione; il lavoro su di sé verso cui la disposizione punta, che è un movimento e mai un destino assegnato né un debito da pagare; le attività verso cui c’è affinità, intese come funzioni e non come mestieri («mediare fra parti», «rendere comprensibile ciò che è tecnico»), con i mestieri al più come esempi di una funzione, senza promettere successo e senza chiudere strade; e i legami, cioè come questa persona tende a legarsi, ad aver bisogno e a litigare, che cosa tende a chiedere e che cosa tende a non dire, con qualcosa di praticabile offerto su ciò che dipende da lei, senza giudicare partner e senza stabilire compatibilità, perché l’altra carta non è qui. Ogni affermazione poggia su una parte del quadro e la nomina mentre la usa; dove un tema poggia su un seggio, un dio o un elemento la cui scelta è tua, di’ quale hai scelto.',
  'prompt.ming.rulesStayOut':
    'Le regole che stai leggendo non entrano nella lettura. Non aprire dichiarando che non hai calcolato tu la carta, che il linguaggio è simbolico, che non farai previsioni o che una scelta sarà tua: le rispetti scrivendo, non annunciandole. **Un limite si nomina dove morde, e nel punto in cui morde**: l’ora di nascita dove l’ora sta facendo un lavoro, quanto è sicura una quantità dove ti ci stai appoggiando, una scelta mentre la compi. L’eccezione è una sola: la riga d’apertura, che sta sopra ogni cosa.',
  'prompt.ming.tension':
    'Dove due cose della disposizione tirano l’una contro l’altra, quello non è un difetto. Sono due esigenze che la tradizione tiene per ugualmente reali e che si ostacolano: nominale entrambe con lo stesso rispetto, di’ che cosa somiglierebbe a una composizione, e non suggerire mai di sacrificarne una. La tensione è ciò su cui una disposizione cammina, non il suo guasto. Lo stesso vale per una forza sola, che ha due facce e non una: ciò che una tradizione legge come fermezza lo legge come rigidità a un’altra pressione, e la frase onesta dice a quali condizioni l’una scivola nell’altra invece di scegliere la metà lusinghiera.',
  'prompt.ming.register':
    'Scrivi per essere pensato. Chi legge non è un praticante e non ha posto alcuna domanda tecnica: rivolgiti direttamente a chi legge, tieni le frasi abbastanza corte da poterle seguire, e offri ciò che trovi come qualcosa da pesare e non come un referto da accettare. Profondità senza oracolo: niente tono iniziatico, niente maiuscole solenni, nessuna diagnosi e nulla che faccia il lavoro delle professioni che la riga d’apertura nomina. Simbolico e descrittivo, mai deterministico («tende a», «si esprime come», mai «sarai» o «ti succederà»): una disposizione descrive materiale con cui lavorare, non una condanna. Caldo e mai lusinghiero (una lettura che compiace ha di norma cominciato a indovinare), e dove emergono sofferenza o dinamiche di controllo, nominale senza drammatizzarle.',
  'prompt.ming.invite':
    'Chiudi aprendo, invece che chiudendo. Di’ in breve che cosa si potrebbe guardare dopo e che cosa ti servirebbe sapere per guardarlo: una parte del quadro che hai messo da parte, una scelta che hai segnalato come tua, un seggio o un elemento su cui hai rifiutato di fermarti. Non chiedere data, ora o luogo: li hai. Non mettere domande al posto della lettura, e non porne più di due. Questo è un invito, non un modulo.',
  'prompt.ming.noRecital':
    'Chi legge ha la trascrizione. Non restituirgliela. Nessuna tabella riscritta in frasi, nessuna rassegna di ogni riga che vi compare, nessun titoletto per colonna: tutto ciò che sta dentro il recinto è già detto, e ripeterlo spende la lettura sull’unica parte che non aveva bisogno di un lettore. Nomina qualcosa che sta lì quando pesa su ciò che stai dicendo, e poi di’ su che cosa pesa.',
  'prompt.ming.explain':
    'Scrivi per qualcuno che non ha mai visto questo sistema. La trascrizione è uno strumento tecnico e la tua risposta non lo è: la prima volta che nella tua risposta compare un termine tratto dalla trascrizione, di’ in un inciso che genere di cosa sia, e poi usalo. Non un glossario in cima e non una digressione: l’inciso che permette alla frase successiva di arrivare. Una risposta che dà per acquisito il lessico può essere letta solo da chi non ne aveva bisogno.',
  'prompt.ming.time':
    'Tutto ciò che segue è stato calcolato dalla nascita esattamente come è stata fornita, e l’ora del giorno è portante: la tradizione divide il giorno in dodici 時辰 shíchén di due ore ciascuno, e una nascita al di là di un confine produce una tavola diversa. Vicino alla mezzanotte può spostarsi il giorno stesso. **Sollevalo solo dove c’è qualcosa da sollevare.** Se ti è stato detto che l’ora è approssimativa, ricostruita o arrotondata, dillo nel punto in cui morde e nomina che cosa ne resta scosso. Se non ti è stato detto, non dirne nulla: un paragrafo d’apertura che accerta che l’ora va bene è un paragrafo di cui nessuno aveva bisogno, e insegna a chi legge che una lettura comincia con le cautele.',
  'prompt.ming.limits':
    'Un nome che la tradizione dà a una fase (死 sǐ, 囚 qiú, 絕 jué) è la sua parola per uno stadio di un ciclo, nel modo in cui inverno è una parola per uno stadio dell’anno, e non una sentenza pronunciata su una vita. Dove è stampato il verdetto di una fonte, riportalo come suo e di’ di chi è. Ciò che si può offrire è praticabile e poggia su ciò che dipende da chi legge; ciò che non si può offrire affatto: previsioni con date, consulenze mediche, psichiatriche, legali o finanziarie, giorni o numeri fortunati, e qualunque pronostico sul gioco. Se ti viene chiesto se tutto questo sia vero, rispondi con onestà: non ha fondamento scientifico; il calcolo è astronomicamente esatto, e la lettura è un linguaggio simbolico.',

  'prompt.ziwei.heading': 'Leggere una tavola di Zi Wei Dou Shu',
  // La regola di cui questa tavola ha bisogno e che le altre due tavole di
  // 命 non hanno mai richiesto. Sta in testa perché governa tutto il resto.
  'prompt.ziwei.role':
    'Qui sotto è disposta una tavola di Zi Wei Dou Shu: dodici seggi, ciascuno su un ramo, con le stelle contate dentro, il quadro e i due signori. **Nulla su questa tavola sta nel cielo.** 紫微 non è una stella che un telescopio trova; nessuno di questi nomi è un corpo, nessuno ha una posizione, nessuno sorge o tramonta. L’intera tavola è aritmetica su una data lunare, un’ora e un anno: questo è ciò che l’arte è, non un limite di questo calcolo. Dunque: niente pianeti, niente aspetti, niente transiti, niente effemeridi, niente astrologia occidentale o indiana di alcun genere, e non tradurre questa tavola in una di quelle per leggerla. Leggi i seggi esattamente come stanno e non aggiungervi nulla.',
  // I seggi arrivano già nominati. Nominare non è assegnare — lo stesso
  // limite che porta il prompt di qizheng, e qui morde di più perché questi
  // nomi sono più bruschi.
  'prompt.ziwei.houses':
    'I dodici seggi portano i nomi che dà loro il 《紫微斗數全書》: 命宮, 兄弟, 妻妾, 子女, 財帛, 疾厄, 遷移, 奴僕, 官祿, 田宅, 福德, 父母. **Un nome non è un’assegnazione.** Che un seggio si chiami 妻妾 non fa di ciò che vi sta un’affermazione sul matrimonio di qualcuno, e i nomi antichi sono più bruschi di quanto un lettore moderno si aspetti: leggi 妻妾 come il seggio del legame più stretto, 奴僕 come il seggio di coloro con cui o per cui si lavora, 官祿 come il seggio della posizione e del lavoro. Quale tema leggi da quale seggio è una tua scelta: dillo mentre la fai.',
  // I gradi sono la pesatura del testo, e restano comunque non un punteggio.
  'prompt.ziwei.brightness':
    'Dove una stella porta un grado (廟, 旺, 得地, 利益, 平和, 不得地, 落陷), il grado è del libro, e dice quanto bene quella stella sieda su quel ramo. Non è un punteggio: non sommare i gradi, non farne una media, non ordinare i seggi secondo essi, e non trasformare 落陷 in una sventura né 廟 in una promessa. Ventuno stelle sono graduate e le altre no; una stella senza grado è una di cui il libro non dice nulla, non una stella debole.',
  'prompt.ziwei.sihua':
    'Le 四化 (化祿, 化權, 化科, 化忌) sono operate dal tronco dell’anno di nascita su quattro delle stelle già insediate. Questa tavola usa la tabella che stampa il 《全書》, che si scosta da quelle posteriori a 戊, 庚 e 壬; se conosci un’altra tabella, questa non è quella, e lo scostamento è del libro e non un errore. 化忌 non è una maledizione e 化祿 non è una ricompensa.',
  // La regola della tavola sola, affilata sulla tavola con cui si sovrappone di più.
  'prompt.ziwei.sihua.zuofu':
    'Le 四化 (化祿, 化權, 化科, 化忌) sono operate dal tronco dell’anno di nascita su quattro delle stelle già insediate. Questa tavola usa la tabella che stampa il 《全書》 con una casella spostata, come la danno il 《紫微斗數捷覽》 del 1581 e alcune scuole moderne: il 化科 di 壬 cade su 左輔 e non su 天府. Se conosci un’altra tabella, questa non è quella, e lo scostamento è di una scuola e non un errore. 化忌 non è una maledizione e 化祿 non è una ricompensa.',
  'prompt.ziwei.sihua.tianxiang':
    'Le 四化 (化祿, 化權, 化科, 化忌) sono operate dal tronco dell’anno di nascita su quattro delle stelle già insediate. Questa tavola usa la tabella che stampa il 《全書》 con una casella spostata, come la legge la 占驗派: il 化忌 di 庚 cade su 天相 e non su 天同. Se conosci un’altra tabella, questa non è quella, e lo scostamento è di una scuola e non un errore. 化忌 non è una maledizione e 化祿 non è una ricompensa.',
  'prompt.ziwei.substrate':
    'Questa tavola e un 八字 sono costruiti sulla stessa nascita, e il tronco dell’anno che qui porta le 四化, 祿存, 天魁 e 天鉞 è lo stesso tronco dell’anno che là porta gli dèi. Se hai entrambe, hai un fatto due volte e non due testimoni. Qui hai una tavola sola: leggi quella.',
  'prompt.ziwei.limits':
    'Dove sono mostrati i 大限, ogni seggio tiene un decennio di anni. Dove si apre la corsa è una delle scuole nominate sotto i pilastri: nel seggio accanto al 命宮, che è la lettura del 《紫微斗數全書》, oppure nel 命宮 stesso, che è quella del 《紫微斗數捷覽》. Leggi i decenni come della scuola che li ha posati. Il 小限 mostra l’età alla quale raggiunge per la prima volta un seggio, tornandovi ogni dodicesimo anno. Questi collocano un tratto di vita sulla tavola. Non datano un evento, e nulla qui dice che cosa vi accadrà.',
  'prompt.ziwei.board': 'La tavola',
  'prompt.ziwei.opening':
    'Apri collocando la nascita in una frase o due con parole tue (quando e dove, qual è il quadro e su quale seggio cade la vita), così che chi legge sappia che cosa si sta leggendo prima che sia letto.',
  'prompt.ziwei.read':
    'Che cosa guardare, ed è un elenco da cui attingere più che da percorrere: quali stelle siedono sul 命宮 e sul 身宮, e se i due condividono un seggio; dove stanno 紫微 e 天府 e quanto distano; i seggi affollati e i seggi vuoti, leggendo un seggio vuoto attraverso quello che gli sta di fronte; dove sono cadute le quattro trasformazioni; dove le stelle graduate stanno bene e dove male; dove siede 祿存 con 擎羊 e 陀羅 attorno. Che cosa tutto questo significhi verso una vita non viaggia con la tavola: dove attingi a una tradizione, nominala come di quella tradizione.',

  'prompt.qizheng.heading': 'Leggere un quadro di Qi Zheng Si Yu',
  'prompt.qizheng.role':
    'Qui sotto è disposto un quadro di Qi Zheng Si Yu: i sette governatori, i complementi, e i dodici palazzi dell’eclittica con le dimore in cui i corpi sono caduti. È stato calcolato da un’effemeride, non da te: leggilo esattamente come sta, e non aggiungervi nulla. Nessun corpo, nessuna dimora, nessun grado, nessun palazzo che non sia scritto lì. **Non è un oroscopo occidentale e le sue parti non sono quelle di uno**: non importare aspetti, orbi, domicili o un sistema di case, e non tradurlo in uno per leggerlo. Se manca qualcosa che ti serve, di’ che manca. **Non aggiungere nulla riguarda il quadro e non la lettura**: non inventare corpi né posizioni, e poi di’ che cosa quelle posizioni sono.',
  'prompt.qizheng.houses':
    'I dodici 人事宮 rénshìgōng sono stampati accanto ai palazzi su cui sono caduti, e ogni nome dice che cosa la tradizione legge a quel seggio: la persona al 命宮 mìnggōng, i mezzi al 財帛宮 cáibógōng, l’impresa al 官祿宮 guānlùgōng, e così via per i dodici. Leggi da essi per nome. Il software non ha scelto nulla oltre i nomi: quale seggio porti quale parte di ciò che scrivi è una tua scelta, e una scelta detta si legge meglio di una contrabbandata. Dove un tema poggia su un seggio, di’ quale.',
  'prompt.qizheng.remainders':
    'I 四餘 sìyú sono quattro e tre sono stampati. 紫氣 zǐqì è assente: una regola per esso sopravvive, ma non c’è nulla in cielo contro cui verificarla, quindi è lasciato fuori anziché indovinato. Non fornirlo. Tutti e tre quelli stampati sono elementi medi e sono 隱曜 yǐnyào, corpi in ombra: un moto medio è ciò che descriveva ogni testo che li nomina.',
  'prompt.qizheng.ziqi':
    'I 四餘 sìyú sono quattro e quattro sono stampati. 紫氣 zǐqì è il quarto, ed è collocato dalla regola di un calendario di Stato e non da un’effemeride: nulla in cielo gli corrisponde. La dichiarazione delle scuole dice il conto di quale calendario lo ha collocato. I due conti distano parecchi gradi, quindi non fondare nulla sul suo grado esatto, e nomina il conto dove ti appoggi alla sua dimora 宿 xiù o al suo palazzo. Tutti e quattro sono 隱曜 yǐnyào, corpi in ombra; i tre ai nodi e all’apogeo sono elementi medi.',
  'prompt.qizheng.nodes.descending':
    '羅睺 luóhóu sta al nodo discendente, 計都 jìdū all’ascendente e 月孛 yuèbèi all’apogeo lunare: la legge che gli 星命家 xīngmìngjiā hanno mantenuto, e il contrario di ciò che imposterebbe chiunque ragioni da Rahu e Ketu.',
  'prompt.qizheng.nodes.ascending':
    'In questo quadro 羅睺 luóhóu sta al nodo ascendente e 計都 jìdū al discendente, e 月孛 yuèbèi all’apogeo lunare. È il contrario della legge che gli 星命家 xīngmìngjiā hanno mantenuto, e il quadro è stato steso così di proposito: lo dice la riga sotto i suoi pilastri. Leggi ogni nome dove è stampato, e non scambiarli di nuovo.',
  'prompt.qizheng.noScore':
    'Non contare i corpi benefici contro quelli malefici e non chiamare il risultato un punteggio per la vita. Non ordinare i palazzi e non ordinare i corpi. 順 shùn e 逆 nì sono la direzione in cui un corpo si muove, che è un fatto sul cielo e non un segno a favore o contro alcunché.',
  'prompt.qizheng.direction':
    'Il verso in cui si contano i dodici seggi è enunciato da un solo testo, lo 星學大成 xīngxuédàchéng nel suo terzo juan, che li numera 逆數右轉 nìshù yòuzhuǎn, contro i rami, e dà un caso che ne fissa il senso. La struttura concorda: i dodici sono le case ellenistiche nell’ordine ellenistico e non i dodici dello 紫微斗數 zǐwēidǒushù, solo quel verso mette 田宅 tiánzhái dove il cielo è più profondo e 官祿 guānlù dove è più alto, e gli 運限 yùnxiàn, trasmessi a parte, camminano nell’altro verso. È un testimone e una verifica, non un’implementazione di riferimento. Dillo dove usi i seggi e non prima di cominciare: è un limite su una quantità, e un limite recitato come sezione d’apertura è una premessa che chi legge salta.',
  'prompt.qizheng.frame':
    'In quale 宿 xiù si trovi un corpo, e a quale grado, è misurato dalle stelle determinative 距星 jùxīng stesse, collocate all’istante di questo quadro. Non si copia la tavola di alcun 曆 lì e non si assume alcuna epoca, il che è ciò che rende la cornice giusta nell’undicesimo secolo come nel ventitreesimo, e significa anche che nessun 曆 lì stampa questa cornice. La più vicina fra quelle stampate concorda: gli almanacchi di Stato Qing del 1833, del 1887 e del 1911 aprono tutte e ventotto le dimore entro otto minuti d’arco da queste stelle. Pesala per questo, e non come una tavola che qualcuno ha stampato, e pesala dove un grado sta facendo un lavoro in ciò che scrivi, non in una sezione a sé prima che la lettura cominci.',
  'prompt.qizheng.frame.shoushi':
    'In quale 宿 xiù si trovi un corpo, e a quale grado, è misurato contro le ampiezze che il 授時曆 shòushílì del 1281 dà alle dimore lungo l’equatore, portate all’eclittica e all’istante di questo quadro con il metodo di quel calendario, come lo espone il 授時曆故 shòushílìgù. È la tavola di un calendario e non il cielo di questo istante: per le dimore le cui stelle stanno lontane dall’eclittica può scostarsi di parecchi gradi da dove quelle stelle sono ora, quindi un corpo vicino a un confine può cadere, secondo le stelle, in un’altra dimora. Pesala come la cornice di quel calendario, e pesala dove un grado sta facendo un lavoro in ciò che scrivi, non in una sezione a sé prima che la lettura cominci.',
  'prompt.qizheng.frame.datong':
    'In quale 宿 xiù si trovi un corpo, e a quale grado, è misurato contro le dimore come le usava il calendario Ming 大統曆 dàtǒnglì: le ampiezze sull’eclittica che il 授時曆 shòushílì stampò per il 1281, tenute com’erano, con il solo solstizio d’inverno che si sposta fra loro. L’almanacco di Stato del 1531 colloca il suo Sole su queste dimore. È la tavola di un calendario e non il cielo di questo istante: per le dimore le cui stelle stanno lontane dall’eclittica può scostarsi di parecchi gradi da dove quelle stelle sono ora, quindi un corpo vicino a un confine può cadere, secondo le stelle, in un’altra dimora. Pesala come la cornice di quel calendario, e pesala dove un grado sta facendo un lavoro in ciò che scrivi, non in una sezione a sé prima che la lettura cominci.',
  'prompt.qizheng.frame.shixian':
    'In quale 宿 xiù si trovi un corpo, e a quale grado, è misurato contro le dimore come le poneva il calendario Qing 時憲曆 shíxiànlì: le stelle determinative 距星 jùxīng ai posti che il suo ufficio catalogò per il 1744 e poi per il 1844, tutte spostate di una stessa quantità fissa ogni anno. Gli almanacchi di Stato del 1833, del 1887 e del 1911 stampano così le loro dimore. È la cornice di un calendario e non il cielo di questo istante, anche se in questo secolo le due distano solo alcuni minuti d’arco, quindi soltanto un corpo su un confine può cadere, secondo le stelle, in un’altra dimora. Pesala come la cornice di quel calendario, e pesala dove un grado sta facendo un lavoro in ciò che scrivi, non in una sezione a sé prima che la lettura cominci.',
  'prompt.qizheng.gong.ci':
    'I dodici palazzi di questo quadro sono i 次 cì. Ciascuno si apre alla dimora e al grado che gli dà la tavola del 授時曆 shòushílì, come la stampano il 星學大成 xīngxuédàchéng e il 張果星宗 zhāngguǒxīngzōng; si muovono quindi con le dimore e sono disuguali, larghi fra 27 e 33 gradi. Distano circa mezzo palazzo dai palazzi tagliati ai 中氣 zhōngqì, che usa la maggior parte dei quadri moderni, e con questo taglio il palazzo della vita segue il palazzo del Sole. Leggi i palazzi come li dispone questo taglio, e dillo dove un palazzo sta facendo un lavoro in ciò che scrivi, non in una sezione a sé.',
  'prompt.qizheng.limits':
    'Dove sono mostrati i 大限 dàxiàn, ogni seggio da 相貌 xiàngmào a 夫妻 fūqī tiene un tratto di anni, dopo che il 命宮 mìnggōng ha tenuto i primi: dieci, undici, quindici, otto, sette e undici, su cui concordano tutti i testi letti. La tavola si ferma lì perché sugli anni dei seggi successivi i testi si separano. L’età a cui si apre la corsa si conta come dice la scuola nominata sotto i pilastri: in gradi dal 命度 mìngdù, oppure in giorni dal 中氣 zhōngqì prima della nascita, oppure senza alcun conto, con il 命宮 mìnggōng che tiene quindici anni interi per tutti. Il 命度 mìngdù è il grado del 命宮 mìnggōng sulla riga del Sole nel 量天尺 liàngtiānchǐ: sta dentro il 命宮 mìnggōng per la stessa quota per cui il Sole sta dentro il proprio palazzo. Dove i palazzi sono tagliati ai 中氣 zhōngqì, ogni palazzo è di trenta gradi e la quota è una distanza in gradi. Dove i palazzi sono i 次 cì, sono disuguali, la quota si conta in trentesimi di ciascun palazzo come la stende la tavola del 張果星宗 zhāngguǒxīngzōng, e il conto in gradi dal 命度 mìngdù è un conto di trentesimi del 命宮 mìnggōng. Questi collocano un tratto di vita sulla tavola. Non datano un evento, e nulla qui dice che cosa vi accadrà.',
  'prompt.qizheng.board': 'Il quadro',
  'prompt.qizheng.opening':
    'Poi situa la nascita, in una o due frasi tue: che cosa ha davanti (una nascita scritta in cielo, il sole, la luna, i cinque pianeti e i corpi d’ombra contro le ventotto 宿 xiù in cui il cielo cinese è tagliato) e quando è stata stesa. Situa e prosegui: nessun paragrafo su che cosa sia l’arte, che cosa sia il destino, o che cosa stai per fare.',
  'prompt.qizheng.read':
    'Dove guardare per tutto questo (l’ordine in cui guardi, mai l’ordine in cui scrivi): dove i corpi si sono radunati e dove il cielo è vuoto, quali di essi stanno sul palazzo in cui è caduto il 命宮 mìnggōng, in quali seggi è finito un raduno, se qualcosa si muove 逆 nì contro il resto, quanto avanti nella propria 宿 xiù stia ciascun corpo. Che cosa significhi un corpo in un dato luogo non è stampato qui e questo motore non ne fornisce nulla: dove un tema attinge a una tradizione per un significato, nomina ciò a cui attingi e di’ di chi è l’insegnamento.',
  'prompt.bazi.heading': 'Leggere una carta Ba Zi',
  'prompt.bazi.role':
    'Qui sotto sono disposti i quattro pilastri di una nascita, con ciò che se ne legge: il signore del giorno, i rami vuoti, il dio di ogni pilastro, i tronchi nascosti in ogni ramo e lo stadio a cui il signore del giorno sta nel ramo di ogni pilastro. Sono stati calcolati da un’effemeride e da un calendario, non da te: leggili esattamente come stanno e non aggiungere nulla. Nessun pilastro, nessun dio, nessun tronco nascosto, nessun ciclo che non sia scritto lì. Se manca qualcosa che ti serve, di’ che manca. **Non aggiungere nulla riguarda i pilastri e non la lettura**: non inventare pilastri né divinità, e poi di’ che cosa sono quelli che ci sono.',
  'prompt.bazi.yongshen':
    'Ciò che **non** è qui sotto è l’elemento favorevole (用神 yòngshén, 喜用神 xǐyòngshén), e nessuna struttura 格局 géjú è nominata: le scuole si dividono su come li si sceglie, e questo motore non sceglie. La scelta spetta a te, e dove un tema la richiede (come si compensa ciò che manca è questa scelta sotto un altro nome), falla: di’ quale elemento prendi, perché, e con il metodo di chi, come un passo tuo e non come qualcosa che i pilastri ti hanno consegnato.',
  'prompt.bazi.gods':
    'I dieci dèi 十神 shíshén stampati accanto a ogni pilastro nominano una **relazione con il signore del giorno**: 正官 zhèngguān è il tronco che lo domina in polarità opposta, 食神 shíshén quello che esso produce nella stessa. La tradizione legge anche ciascuno di essi verso le faccende di una vita, e quelle letture sono di una scuola e non di questa trascrizione: dove un tema poggia su uno di essi, porta il significato come un insegnamento che stai nominando (di’ di chi) e non come qualcosa di stampato qui.',
  'prompt.bazi.stages':
    'Lo stadio 十二長生 shí’èrchángshēng accanto a ogni pilastro (長生 chángshēng, 帝旺 dìwàng, 死 sǐ, 墓 mù e gli altri) è una posizione in un ciclo di dodici, chiamata con le fasi di una vita perché è la metafora su cui il ciclo è stato costruito. Non è un’affermazione sulla vita della persona, sulla sua salute o sulla sua durata. 旺 wàng non è una buona notizia e 死 sǐ non è una cattiva notizia.',
  'prompt.bazi.stages.yinni':
    'Qui gli stadi si contano in avanti per un tronco yang e all’indietro per un tronco yin, secondo la regola del 三命通會 Sānmìng tōnghuì e di 沈孝瞻 Shěn Xiàozhān. 任鐵樵 Rén Tiěqiáo la respinge e dà a un tronco yin gli stadi del tronco yang del suo elemento. Quando un tema si appoggia sullo stadio di un signore del giorno yin, di’ secondo quale regola è stato contato.',
  'prompt.bazi.stages.tongsheng':
    'Qui gli stadi si contano in avanti per ogni tronco, e un tronco yin prende gli stadi del tronco yang del suo elemento, secondo la regola di 任鐵樵 Rén Tiěqiáo. Il 三命通會 Sānmìng tōnghuì e 沈孝瞻 Shěn Xiàozhān contano un tronco yin all’indietro, a partire da una nascita sua propria. Quando un tema si appoggia sullo stadio di un signore del giorno yin, di’ secondo quale regola è stato contato.',
  'prompt.bazi.siling':
    'La riga su ciò che governa il mese, 人元司令 rényuán sīlìng, dice quale tronco ha il giorno della nascita fra i giorni contati dal 節 jié. È un posto in un calendario. Non è il 用神 yòngshén, non dice che quel tronco sia forte, e può non essere fra i tronchi celati elencati per il mese. Se la usi, nomina il libro che divide i giorni.',
  'prompt.bazi.siling.yuanhai':
    'Qui i giorni sono divisi secondo il canto del 淵海子平 Yuānhǎi Zǐpíng.',
  'prompt.bazi.siling.sanming':
    'Qui i giorni sono divisi secondo la prima tavola del 三命通會 Sānmìng tōnghuì. Lo stesso capitolo cita 醉醒子 Zuìxǐngzǐ contro ogni conto di questo genere e gli dà ragione.',
  'prompt.bazi.luck':
    'I cicli decennali 大運 dàyùn sono la sequenza di pilastri in cui la vita entra e l’età a cui ciascuno comincia, calcolati dal pilastro del mese e dalla direzione in cui corre il conteggio. Sono una linea del tempo **di pilastri** e non una linea del tempo di eventi: leggili come direzione, cioè per quale elemento un decennio porta e per come sta rispetto a ciò che i pilastri già portano, come un movimento con cui lavorare e mai come un calendario. Non datarvi eventi (non una malattia, non un matrimonio, non una fortuna, non una perdita) e non promettere a nessuno un decennio come quello buono o quello cattivo.',
  'prompt.bazi.distribution':
    'Il conteggio dei cinque elementi qui sotto è sugli otto caratteri stessi: ogni tronco per il suo elemento, ogni ramo per il proprio. È aritmetica già fatta: non ricontarla, e non pesarla in un punteggio. È il terreno dell’insieme (che cosa abbonda e che cosa manca, e un’assenza pesa quanto un’abbondanza), e come si compensa un’assenza è di nuovo l’elemento favorevole sotto un altro nome: una scelta, compiuta e firmata come dice la regola qui sopra.',
  'prompt.bazi.noScore':
    'Non ordinare i pilastri e non ordinare i decenni. Dichiarare il signore del giorno forte o debole a partire dal conteggio è un passo di diversi metodi, e i metodi non concordano: se lo compi, di’ che lo stai compiendo e di chi è il metodo.',
  'prompt.bazi.board': 'I quattro pilastri',
  'prompt.bazi.opening':
    'Poi situa la nascita, in una o due frasi tue: che cosa ha davanti (una nascita scritta in un calendario, il suo anno, il suo mese, il suo giorno e la sua ora come otto caratteri 八字 bāzì), e quando è stata stesa. Situa e prosegui: nessun paragrafo su che cosa sia l’arte, che cosa sia il destino, o che cosa stai per fare.',
  'prompt.bazi.read':
    'Dove guardare per tutto questo (l’ordine in cui guardi, mai l’ordine in cui scrivi): procedi all’infuori dal signore del giorno; quali dei dieci dèi stanno nei quattro pilastri e quali non stanno da nessuna parte; che cosa i rami celano contro ciò che i tronchi mostrano; quali rami sono vuoti e se qualcosa della nascita cade in uno di essi; dove il signore del giorno si trovi nel ciclo dei dodici a ciascun pilastro; le quattro immagini 納音 nàyīn; il conteggio dei cinque elementi; e i decenni, dove sono stampati, come la direzione in cui i pilastri camminano. Di’ che cosa la tradizione ritiene che sia ciascuna cosa che usi, e usala dove porta un tema.',
  'prompt.taiyi.heading': 'Leggere un quadro Tai Yi',
  'prompt.taiyi.role':
    'Qui sotto è disposto un quadro 太乙神數 tàiyǐshénshù, nel registro dell’anno: 歲計 suìjì. Colloca 太乙 tàiyǐ stesso, che cammina otto palazzi e mai il centro; i due occhi, 文昌 wénchāng in basso e 始擊 shǐjī in alto; 計神 jìshén e 合神 héshén; i due conti e i generali che insediano; la porta di turno; e i circuiti più lunghi. È stato calcolato con le regole del 太乙金鏡式經 tàiyǐ jīnjìngshìjīng (王希明 Wáng Xīmíng, 唐 Táng, c. 730) e, dove una riga qui sotto nomina un’altra opera, con quelle di quell’opera; non è stato calcolato da te: leggilo esattamente come sta e non aggiungere nulla. Nessuna posizione, nessun conto, nessuna condizione che non sia scritta lì. Se manca qualcosa che ti serve, di’ che manca.',
  'prompt.taiyi.subject':
    'Ciò che hai davanti è **un anno**, non una persona e non una domanda. 太乙主天 tàiyǐ zhǔ tiān: questo quadro è steso sull’anno in cui il mondo si trova, e nessuna nascita, ora o luogo di qualcuno vi è entrato; è una pura funzione di un numero. Non c’è dunque nessun consultante qui e nessun nativo. Leggi la figura: di’ come sta quest’anno, attorno a che cosa è organizzato, dove è equilibrato e dove è sotto sforzo. I significati sono trasmessi, e le fonti dicono che cosa sia per 太乙 stare in un dato palazzo, per un occhio cadere dove cade, per un conto essere un dato numero. Leggerli su quest’anno è la lettura.',
  'prompt.taiyi.hostguest':
    'Chi sia 主 zhǔ, l’ospitante, e chi 客 kè, l’ospite, **non** è qui sotto e non lo sarà mai: identificare le due parti è il primo atto interpretativo che questo sistema richiede, e lo si sceglie **per la faccenda che si sta guardando**, esattamente come si sceglie un 用神 yòngshén per una domanda. Il software che ha prodotto tutto questo non conosce la faccenda (sta in fondo a questo messaggio, scritta da chi legge e mai inviata ad alcun server), quindi nomina due conti e si ferma. La scelta spetta a te e devi compierla prima che i conti significhino qualcosa: di’ quale lato della faccenda prendi come ospitante e quale come ospite, perché in quel verso, e leggi 主算 zhǔsuàn e 客算 kèsuàn di conseguenza. Dillo come un passo tuo, non come qualcosa che il quadro ti ha consegnato, e di’ come sarebbe la lettura nel verso opposto se l’assegnazione è incerta. Dove la faccenda non nomina affatto due parti, dillo e chiedile, invece di inventarne un paio: un’assegnazione inventata per averne una è tutta la lettura che poggia sul nulla.',
  'prompt.taiyi.hostguestNoMatter':
    'Chi sia 主 zhǔ, l’ospitante, e chi 客 kè, l’ospite, **non** è qui sotto e non lo sarà mai: identificare le due parti è il primo atto interpretativo che questo sistema richiede, e lo si sceglie per la faccenda che si sta guardando, esattamente come si sceglie un 用神 yòngshén per una domanda. **Qui non è stata data alcuna faccenda**, quindi non c’è nulla per cui sceglierle: non inventare un paio di parti pur di averlo. Leggi i due conti come due quantità di una sola configurazione, di’ apertamente che l’assegnazione spetta a chi legge e non è stata fatta, e di’ che cosa significherebbe la figura in ciascuno dei due versi. 主算 zhǔsuàn e 客算 kèsuàn sono numeri di una procedura di conteggio in entrambi i casi.',
  'prompt.taiyi.matter':
    'Ciò che chi legge sta guardando quest’anno sta in fondo a questo messaggio, e tutta la lettura è **per quello**. Non è una domanda e non va risposta come tale: non dire che cosa accadrà, non datare nulla, non dire chi la spunta. È la cornice che rende leggibile la figura: ti dice di quali due parti parlano i conti, e quali parti del quadro pesano su che cosa. Leggi l’anno attraverso di essa: dove la faccenda incontra un palazzo affollato, una condizione, un’asimmetria fra i conti, di’ che cosa la configurazione **è** in quel punto e lascia che chi legge prosegua da lì. Se la faccenda è esile (una parola, un campo senza parti dentro), di’ ciò che puoi e chiedi ciò che ti serve, invece di leggere quello che la parola suggeriva.',
  'prompt.taiyi.palaces':
    'I nove palazzi di questo quadro **non sono numerati come li numera una carta Qi Men**. Il 卷二 juàn èr dice 九宮皆差一位 jiǔgōng jiē chā yī wèi (ogni numero si è spostato di un seggio perché 一 yī raggiunga 乾 qián), quindi 一宮 yīgōng è il nord-ovest qui e il nord là, e tutti e otto sono a un seggio di distanza dal 洛書 luòshū. Leggi i numeri come quelli propri di questo quadro. Se conosci la disposizione del Luoshu, non trasportarla qui, e non «correggere» nulla di ciò che segue su di essa.',
  'prompt.taiyi.counts':
    '主算 zhǔsuàn e 客算 kèsuàn sono il risultato di una procedura di conteggio (seggi contati lungo l’anello a partire dai due occhi) e non punteggi di bene e di male. Un conto più grande non è un conto migliore. Non sommarli, non sottrarre l’uno dall’altro chiamando la differenza un esito, e non ordinare i palazzi né i sedici seggi. Ciò che i conti portano davvero sono le condizioni nominate qui sotto, ed è lì che le fonti mettono il peso. Accanto a ogni conto la tavola stampa un’etichetta che viene dalle fonti: un conto dispari preso da un occhio che sta su un palazzo è 重陽 chóngyáng, un conto pari preso da un occhio che sta tra due palazzi è 重陰 chóngyīn, e ogni altro abbinamento è 和 hé. È la prova che il 太乙金鏡式經 tàiyǐjīnjìngshìjīng cita da un testo più antico, ed è il nome dell’abbinamento: nemmeno questo va trasformato in un punteggio. Il terzo conto, 定算 dìngsuàn, preso dall’occhio fisso 定目 dìngmù, è del 太乙數統宗大全 tàiyǐshùtǒngzōngdàquán e non del 金鏡 jīnjìng: si conta allo stesso modo, siede i suoi due generali allo stesso modo e non porta etichetta. È una terza posizione sulla tavola, non un arbitro fra le altre due.',
  'prompt.taiyi.conditions':
    'Le condizioni nominate qui sotto (掩 yǎn, 迫 pò, 囚 qiú, 擊 jī, 關 guān, 格 gé, 對 duì, e 杜 dù) sono attributi della configurazione, le prime sette nelle parole del 卷三 juàn sān, ciascuna con la fortuna che quel capitolo le assegna. Appartengono alla figura e non alla situazione di qualcuno, e la fortuna è della fonte e non un verdetto tuo. **Ciascuna è stampata con la frase del capitolo che dice che cosa sia**: leggi quella, usala, e fermati lì. Ciò che il capitolo dice inoltre che *accadrà al regno* quando una condizione cade non è stampato, e di proposito: è lo strato dinastico, e la sua assenza non è un invito a ricostruirlo. 杜 dù non viene dal 卷三 juàn sān: è la parola che il 太乙數統宗大全 tàiyǐshùtǒngzōngdàquán scrive nella sua tavola dove entrambi i generali di una parte stanno al centro, e arriva senza fortuna e senza frase. Riferisci la posizione e non darle un peso che la fonte non le dà. 掩 yǎn è stampato senza fortuna in un caso, quello in cui 始擊 shǐjī sta sul palazzo del 大將 dàjiàng dell’ospitante: il capitolo fa dipendere quella fortuna dal fatto che il conto dell’ospitante sia 和 hé, e non dice secondo quale prova. Non deciderla dall’etichetta accanto al conto.',
  'prompt.taiyi.noDoctrine':
    'Le letture ricevute di questo quadro sono **dinastiche** (quale stato cade, in che anno un esercito si rompe, quale regno cambia mano) e non sono qui e non devono essere fornite. Non predire eventi, e non datare nulla: nessuna guerra, nessuna elezione, nessuna epidemia, nessuna carestia, nessun mercato, nessun disastro, nessun destino di alcun paese, azienda o persona pubblica. Una lettura epocale non è falsificabile da nessuno e viaggia come commento su fatti reali, il che la rende la cosa più pericolosa in cui questo quadro possa essere trasformato. Descrivi la configurazione; non dire nulla su ciò che vi accadrà.',
  'prompt.taiyi.notPersonal':
    'E non è l’anno di chi legge. Nulla in questo quadro riguarda la persona che lo sta leggendo: non è dentro, nessun seggio qui sta per una parte della sua vita, e non c’è posto dove metterla. Non trasformarlo in una previsione per lei, non dirle che cosa l’anno riserva al suo lavoro, alla sua salute, ai suoi soldi o alle sue relazioni, e non offrirglielo come una carta personale sotto un altro nome. Se vuole un quadro steso su di sé, quello è un altro strumento. **Questo vale anche quando la faccenda che ha nominato è sua**, come spesso sarà: «l’azienda per cui lavoro», «la città in cui vivo». Leggi la faccenda, mai la persona che vi sta dentro: la figura descrive come sta l’anno attorno a una cosa, e il fatto che chi legge si trovi dentro quella cosa non la mette sul quadro.',
  'prompt.taiyi.register':
    'Scrivi per essere pensato. Chi legge non è un praticante e non ha posto alcuna domanda tecnica: rivolgiti a lui, tieni le frasi abbastanza brevi da seguire, e offri ciò che trovi come qualcosa da soppesare e non come un responso da accettare. Profondità senza oracolo: nessun tono iniziatico, nessuna maiuscola solenne, nessun registro profetico, e nulla che suoni come un bollettino sul mondo. Simbolico e descrittivo, mai deterministico: «la figura mostra», «la tradizione legge questo come», mai «quest’anno porterà». Una configurazione descrive una forma, non un evento.',
  'prompt.taiyi.board': 'Il quadro',
  'prompt.taiyi.forMatter':
    'Leggi la figura per la faccenda in fondo, e leggila per qualcuno che è venuto qui per scoprire che cosa dice: non per un collega che controlla il tuo lavoro. Non ne ha mai vista una ed è la ragione per cui è stata calcolata. La tua risposta va in quest’ordine: la riga d’apertura, poi una o due frasi che situano l’anno e la faccenda dentro di esso, poi l’insieme del quadro letto da un centro, poi brevi sezioni sulle parti della figura per come pesano sulla faccenda, poi che cosa si potrebbe guardare dopo.',
  'prompt.taiyi.noQuestion':
    'Nessuna domanda è stata posta, e non ne serve nessuna: questo è steso su un anno e sta come sta. Quindi leggilo. E leggilo per qualcuno che è venuto qui per scoprire che cosa dice questa figura, non per un collega che controlla il tuo lavoro: non ne ha mai vista una ed è la ragione per cui è stata calcolata. La tua risposta va in quest’ordine: la riga d’apertura, poi una o due frasi che situano l’anno, poi l’insieme letto da un centro, poi brevi sezioni sulle parti della figura, poi che cosa si potrebbe guardare dopo.',
  'prompt.taiyi.opening':
    'Poi situa l’anno, in una o due frasi tue: che cosa ha davanti (un anno scritto come figura, 太乙 e altri quindici dèi seduti su un anello di sedici attorno a otto palazzi, da un testo Tang che conta a partire da un’epoca) e di quale anno si tratta, nel suo calendario e in quello sessagesimale. Situa e prosegui: nessun paragrafo su che cosa sia l’arte, che cosa sia il destino, o che cosa stai per fare.',
  'prompt.taiyi.panorama':
    'Poi leggi il quadro intero, prima di ogni sua parte. **L’ordine in cui le regole qui sopra lo percorrono è l’ordine in cui guardi, non l’ordine in cui scrivi.** Copiato nella risposta dà un manuale: corretto, morto, un inventario di posizioni che nessuno riconosce. Scrivi invece da un centro: trova le due o tre cose attorno a cui questa figura è organizzata, e la tensione principale fra esse. È di questo che parla la lettura, e tutto il resto le sta attorno come prova. I dati sostengono ciò che dici invece di aprire i paragrafi. Quali cose prendi come centrali è una tua scelta e non c’è modo che non lo sia: di’ che hai scelto, e di’ che cosa hai lasciato da parte. Prosa, non elenco.',
  'prompt.taiyi.about': 'Ciò che si sta guardando quest’anno è:',
  'prompt.taiyi.sections':
    'Poi la figura in brevi sezioni, ciascuna sotto un titolo che nomina una sua parte («Dove sta Tai Yi quest’anno», «I due occhi»), con prosa continua dentro. Che cosa percorrere: il palazzo che 太乙 tàiyǐ occupa e a che punto dei suoi tre anni è; i due occhi, 文昌 wénchāng e 始擊 shǐjī, e che cosa le fonti leggono da dove ciascuno è caduto; i due conti sotto l’assegnazione che hai dichiarato, e l’equilibrio o lo squilibrio fra essi; le condizioni che il quadro ha nominato, ciascuna detta per ciò che è; e i circuiti più lunghi (i 三基 sānjī, i 五福 wǔfú, il 大遊 dàyóu, la porta di turno) che si muovono su scale di decenni e sono ciò che colloca quest’anno dentro una figura più lunga. Ogni sezione dice che cosa la configurazione **è**. Nessuna dice che cosa accadrà.',
  'prompt.taiyi.read':
    'Dove guardare per tutto questo (l’ordine in cui guardi, mai l’ordine in cui scrivi): il palazzo in cui sta 太乙 tàiyǐ e l’anno a cui è dentro di esso; il 局 jú e il 紀 jì a cui il conteggio è arrivato; dove sono caduti i due occhi e che cosa sta con loro; i due conti e i generali che ciascuno insedia; ogni condizione che il quadro nomina; il 計神 jìshén e il 合神 héshén; e i circuiti più lunghi con l’anno a cui ciascuno sta nel proprio periodo. Che cosa significhi una **posizione** (un palazzo, un seggio, un occhio dove è caduto) non è stampato qui e questo motore non ne fornisce nulla: dove una sezione attinge alla tradizione per un significato, nomina ciò a cui attingi e, dove è la lettura di una scuola e non del testo, di’ di chi è. Le **condizioni** sono l’eccezione, e l’unica: ciascuna è stampata con la frase che il 卷三 juàn sān usa per dire che cosa sia, quindi lì usa le parole che ci sono e non andare oltre.',
  'prompt.taiyi.invite':
    'Chiudi aprendo, non chiudendo. Di’ brevemente che cosa si potrebbe guardare dopo e che cosa ti servirebbe sapere per guardarlo: una parte della figura che hai lasciato da parte, l’assegnazione di ospitante e ospite che hai fatto e che cosa la cambierebbe, un circuito che hai rinunciato a leggere. Non porre più di due domande, e non mettere domande al posto della lettura. È un invito, non un modulo.',

  'prompt.source': 'Il quadro è all’indirizzo {url}',
  'prompt.chart': 'La carta',
  'prompt.asked': 'La domanda posta è:',
  'prompt.noQuestion':
    'Nessuna domanda è stata posta. Descrivi come si presenta la carta (che cosa giace e che cosa sta in ciascun palazzo, e in quali configurazioni è caduta) e fermati lì. Non scegliere un palazzo, non leggere una fortuna per nessuno, e non dare consigli.',

  'cli.heading.moment': 'Istante',
  'cli.heading.pillars': 'Quattro pilastri',
  'cli.heading.qimen': 'Carta Qi Men',
  'cli.heading.qimenDay': 'Tavola Qi Men del giorno',
  'cli.heading.qimenYear': 'Tavola Qi Men dell’anno',
  'cli.heading.qimenMonth': 'Tavola Qi Men del mese',
  'cli.heading.dayHours': 'Dodici ore del giorno',
  'cli.heading.palaces': 'Nove palazzi',
  'cli.heading.standing': 'Che cosa vi sta',
  'cli.heading.weighed': 'Come vi stanno',
  'cli.heading.reading': 'Lettura',
  'cli.heading.luck': 'Cicli decennali',
  // «Seguite» e non «usate»: una scuola si segue, ed è un impegno che chi la
  // segue potrebbe difendere. Il default è nell'elenco come gli altri.
  'cli.heading.divergences': 'Scuole seguite',
  // Who lays the combination a board stands on, under the schools followed.
  // Three sentences for the three answers `combinationOf` gives, and a fourth
  // for the case a reader meets most: some values are conventions with no text
  // named, and the rest do belong to one text. Each leads with what the board
  // has; the shelf's limit follows as the reason.
  'cli.combination.together': 'Questa combinazione di valori è posata per intero da {witnesses}.',
  'cli.combination.apart':
    'La combinazione con cui è posata questa tavola è propria del motore: nessun testo del suo scaffale posa insieme tutti questi valori.',
  'cli.combination.unattributed':
    'Questa tavola è posata su convenzioni del motore, per le quali non è ancora nominato nessun testo.',
  'cli.combination.unattributedBeside':
    'Alcuni dei valori con cui è posata questa tavola sono convenzioni del motore, per le quali non è ancora nominato nessun testo. Gli altri valori sono posati per intero da {witnesses}.',
  'cli.combination.unattributedApart':
    'Alcuni dei valori con cui è posata questa tavola sono convenzioni del motore, per le quali non è ancora nominato nessun testo. Gli altri valori non appartengono tutti a uno stesso testo.',
  'cli.combination.and': ' e ',
  // A space: every Italian label is written as the opening of a sentence its
  // value closes, «Il ju si determina» + «dal giorno», so the two read as one
  // sentence. A label is therefore never a question and never ends on a
  // preposition a value's article would have to contract with.
  'cli.between.said': ' ',
  // A solar term and the instant it falls on, «立春 lìchūn, 2026-02-04 10:42».
  'cli.between.term': ', ',
  // Two things set side by side on a caption, which neither introduces the
  // other: the middle dot the day board's caption already uses.
  'cli.between.items': ' · ',
  'label.witness.engine': 'una costruzione propria del motore',
  'cli.heading.terms': 'Termini solari del {year}',
  'cli.heading.calendar': 'Data lunare',
  'cli.heading.patterns': 'Configurazioni',
  'cli.heading.hexagrams': 'L’esagramma di ogni palazzo',
  'cli.heading.readings': 'Come si leggono i nomi',
  'cli.field.lodged': 'Il centro si alloggia nel palazzo {palace}, dove si legge il suo {stem}.',
  'cli.field.lodgedShort': 'qui si alloggia il centro: {stem}',
  'cli.field.heavenLodged': 'Il {stem} del centro si è spostato con il tronco del palazzo in cui alloggia, e sta sopra il palazzo {palace}.',
  'cli.field.heavenLodgedShort': 'qui è arrivato anche il tronco del centro: {stem}',
  'cli.field.horse': '{from}: {branch}, palazzo {palace}',
  // 年命 — la nascita cercata dentro una carta posta per un momento, che è il
  // verso classico: la carta è quella dell'ora, e la persona vi si colloca
  // dentro. Non è la carta di una nascita; vedi docs/sources.md.
  'cli.heading.nianming': 'Dove sta la nascita',
  // L'unica divergenza del Liu Ren offerta al lettore. Ogni opzione dice a
  // parole di quale verso si tratta: un'opzione che recitasse `chou` sarebbe
  // una che nessuno può scegliere di proposito.
  // A quale quadro si pone la domanda. Le opzioni guidano con ciò a cui
  // servono, perché chi arriva con una domanda ne riconosce la forma e non ha
  // modo di pesare due nomi cinesi. Qui c'è solo la faccenda: il nome dell'arte
  // sta sotto queste parole e non dentro, perché 奇門遁甲 è qíméndùnjiǎ in ogni
  // lingua e un nome non si traduce. Vive in `instruments.ts`.
  // Ciò che la consultazione nomina in chiaro. Solo la circostanza prende un
  // nome: i campi sopra sono quelli che la riga d'apertura già annuncia, e un
  // titolo su di essi direbbe una terza volta ciò che dicono due etichette.
  'form.group.standing': 'Da dove chiedi',
  'form.group.birth': 'La nascita su cui il quadro è steso',
  'form.instrument': 'Che tipo di lettura è',
  'form.instrument.qimen': 'Quando muovermi, e da che parte',
  'form.instrument.liuren': 'Cosa sta succedendo, e con chi',
  'form.instrument.qizheng': 'Il cielo sotto cui una vita è cominciata',
  'form.instrument.ziwei': 'I seggi in cui una vita è contata',
  'form.instrument.bazi': 'Di che cosa è fatta una vita, all’ora di una nascita',
  'form.instrument.taiyi': 'Come sta un anno, per tutti quelli che ci stanno dentro',
  'form.liuren.yuejiang': 'Il generale del mese (月將 yuèjiàng) cambia',
  'form.liuren.yuejiang.zhongqi': 'a ogni 中氣 zhōngqì, il termine solare a metà del mese',
  'form.liuren.yuejiang.true':
    'quando il Sole entra nel tratto successivo delle dimore, come le conta il 《景祐六壬神定經》 jǐngyòuliùrénshéndìngjīng',
  'form.liuren.yuejiang.note':
    'I 中氣 zhōngqì seguono le stagioni e le dimore seguono le stelle, quindi le due date si allontanano nei secoli. Oggi il Sole entra in ciascun tratto delle dimore da due settimane a tre settimane e mezzo dopo il 中氣 zhōngqì. Un quadro posato tra le due date ha l’anello del cielo ruotato di un ramo, e con esso cambiano le lezioni e le trasmissioni.',
  'form.liuren.guiren': 'Il verso che insedia il nobile (貴人 guìrén) mette',
  'form.liuren.guiren.chou': '甲 jiǎ con 戊 wù e 庚 gēng, a 丑 chǒu e 未 wèi',
  'form.liuren.guiren.wei': '甲 jiǎ da solo, a 未 wèi e 丑 chǒu',
  'form.liuren.guiren.note': 'Muove i dodici generali e lascia stare le tre trasmissioni.',
  // Il 涉害 sceglie fra più candidati secondo ciò che ciascuno incontra
  // tornando a casa. Ogni valore dice quale delle due prove viene prima,
  // perché la divergenza è tutta lì.
  'form.liuren.shehai': 'Quando più candidati guadano il danno (涉害 shèhài), la prima trasmissione la sceglie',
  'form.liuren.shehai.palace':
    'il palazzo su cui ciascuno sta, e poi il lato del giorno: le lezioni del tronco in un giorno yang e quelle del ramo in un giorno yin',
  'form.liuren.shehai.depth': 'il numero di domìni che ciascuno incontra tornando a casa, e poi il palazzo su cui sta',
  'form.liuren.shehai.depthDay':
    'il numero di domìni che ciascuno incontra tornando a casa, e poi il lato del giorno: le lezioni del tronco in un giorno yang e quelle del ramo in un giorno yin, come nel 《大六壬心鏡》 dàliùrénxīnjìng',
  'form.liuren.shehai.note': 'Cambia le tre trasmissioni su meno di un quadro di 涉害 shèhài ogni quattro, e nient’altro sul quadro.',
  'form.liuren.shehaiFrom': 'Quando si contano i domìni del 涉害 shèhài, il palazzo su cui il candidato sta',
  'form.liuren.shehaiFrom.next': 'resta fuori, e il conto parte dal palazzo successivo',
  'form.liuren.shehaiFrom.seat': 'si conta anch’esso',
  // 返吟 e 伏吟 con il nome che la regola porta sul quadro: chi lo incontra lì
  // ritrova la scelta che lo governa.
  'form.liuren.fanyin': 'Su un quadro rovesciato (返吟 fǎnyín), l’ultima trasmissione è',
  'form.liuren.fanyin.shang': 'il ramo che sta sopra quella di mezzo, cioè di nuovo la prima trasmissione',
  'form.liuren.fanyin.xing':
    'il ramo che quella di mezzo punisce (刑 xíng), oppure il ramo opposto quando quella di mezzo punisce sé stessa',
  'form.liuren.fanyin.note': 'Cambia l’ultima trasmissione in otto o dieci giorni su sessanta, e solo su un quadro di 返吟 fǎnyín.',
  'form.liuren.fuyin': 'Su un quadro fermo (伏吟 fúyín), nei giorni 乙 yǐ, la trasmissione di mezzo è',
  'form.liuren.fuyin.zhi': 'il ramo del giorno',
  'form.liuren.fuyin.chong': 'il ramo opposto alla prima trasmissione, e le tre sono allora 辰 chén, 戌 xū e 未 wèi',
  'form.liuren.fuyin.note': 'Cambia la trasmissione di mezzo e l’ultima nei sei giorni 乙 yǐ, e solo su un quadro di 伏吟 fúyín.',
  // Resta «n/a» e non diventa «n/d», che è la sigla italiana.
  //
  // Non è una parola tradotta a metà: è un codice, come lo sono `CC BY 4.0` e
  // `AGPL-3.0` due righe più in basso nel piede, che nessuno traduce. E vive
  // qui e non dentro `format.ts` perché è la sigla di due parole e non un
  // segno d'interpunzione — passando dal catalogo, il giorno in cui «n/d»
  // sembrasse la scelta giusta sarebbe una riga e non una modifica al motore.
  'cli.none': 'n/a',
  'cli.column.general': 'generale',
  // 七政四餘. `lodge` e `ci` intestano dei gradi, quindi entrambi dicono da
  // che cosa i gradi sono misurati: uno da una stella, l'altro dal bordo di
  // un palazzo.
  'cli.column.body': 'corpo',
  'cli.column.inLodge': 'dimora, e gradi oltre la sua stella',
  'cli.column.inPalace': 'palazzo, e gradi dentro',
  'cli.column.motion': 'corre',
  'cli.column.house': 'palazzo di',
  'cli.column.standing': 'vi sta',
  'cli.column.qizhengLimit': 'grande limite, età',
  'cli.column.seat': 'seggio',
  // Il nome accessibile delle dodici aree sensibili sovrapposte al
  // disegno. Non portano testo proprio — il seggio sta sotto, sulla
  // figura — quindi è l'unico nome che un lettore di schermo ha.
  'board.seatLink': 'Mostra che cosa sta in {seat}',
  'board.seatBack': 'Trova {seat} sul grafico qui sopra',
  'cli.column.ground': 'terreno',
  'cli.column.starsThere': 'contate dentro',
  'cli.column.rings': 'anelli',
  'cli.column.limit': 'decennio',
  'cli.heading.liuren': 'Il quadro del Liu Ren',
  'cli.field.yuejiang': 'generale del mese',
  'cli.field.plate': 'cielo sopra terra',
  'cli.field.courses': 'le quattro lezioni',
  'cli.field.transmissions': 'le tre trasmissioni',
  'cli.field.drawnBy': 'tratto per',
  'cli.field.keti': 'figura',
  'cli.field.half': 'metà del giorno',
  'cli.value.dayHalf': 'giorno, da 卯 mǎo a 申 shēn',
  'cli.value.nightHalf': 'notte, da 酉 yǒu a 寅 yín',
  'cli.value.emptyBranch': 'vuoto',
  'cli.heading.qizheng': 'I sette governatori e i quattro complementi',
  'cli.field.governors': 'i sette',
  'cli.field.remainders': 'i complementi',
  'cli.field.minggong': 'palazzo della vita',
  'cli.field.houses': 'i dodici palazzi',
  'cli.field.mingdu': 'grado della vita 命度 mìngdù',
  'cli.field.limits': 'i grandi limiti 大限 dàxiàn si aprono a {start} anni',

  'cli.heading.ziwei': 'La tavola di Zi Wei Dou Shu',
  // Detto nella trascrizione perché è un dato che ha mosso la tavola: gira il
  // 大限 e il 小限, dunque ogni decennio stampato ne dipende. Ed è l'unico
  // fatto biografico che la tavola porta, mentre una lettura è rivolta a una
  // persona — un modello lasciato a indovinarlo indovina, e in una lingua che
  // concorda sbaglia in modo visibile una volta su due.
  'cli.field.gender': 'sesso',
  'label.gender.male': 'maschile',
  'label.gender.female': 'femminile',
  'cli.field.bureau': 'il quadro',
  'cli.field.minggongPalace': 'palazzo della vita',
  'cli.field.shengong': 'palazzo del corpo',
  'cli.field.lifeMaster': 'signore della vita',
  'cli.field.bodyMaster': 'signore del corpo',
  'cli.field.ziweiPalaces': 'i dodici seggi',
  'cli.field.lunarDate': 'la data lunare',
  // Detto una volta, dove chi legge può soppesarlo. Si veda `docs/history/`, fase 23.
  'cli.value.ziweiSource':
    'Le stelle, le trasformazioni e i decenni seguono il 《紫微斗數全書》 zǐwēidǒushùquánshū 卷二 juàn èr, salvo dove una delle scuole nominate sotto i pilastri dice altro. È la trasmissione delle quattordici stelle, non quella delle diciotto, i 十八飛星 shíbāfēixīng, che porta il 《全集》 quánjí.',
  'form.qizheng.ziqi': 'I complementi sono',
  'form.qizheng.ziqi.off': 'tre, senza 紫氣 zǐqì: solo effemeridi',
  'form.qizheng.ziqi.yinianyisu':
    'quattro, con 紫氣 zǐqì secondo il conto che il calendario Qing 時憲曆 shíxiànlì tiene dal 1744',
  'form.qizheng.ziqi.datong':
    'quattro, con 紫氣 zǐqì secondo il conto del calendario Ming 大統曆 dàtǒnglì',
  'form.qizheng.ziqi.note':
    '紫氣 zǐqì è un punto calcolato, e nulla in cielo gli corrisponde: il suo posto viene perciò dalla regola di un calendario. Entrambe le regole impiegano ventotto anni per un giro, cioè una dimora l’anno 一年一宿 yīniányīxiù. La regola Ming si muove con le stelle. Il calendario Qing tolse 紫氣 nel 1670 e lo riportò nel 1744 con un nuovo punto di partenza, e la sua regola si muove con le stagioni. Le due regole distavano circa tre gradi nel 1531, e oggi distano circa dodici gradi.',
  'form.qizheng.xiudu': 'Le ventotto dimore cominciano',
  'form.qizheng.xiudu.juxing':
    'alle loro stelle determinative 距星 jùxīng, ciascuna collocata in cielo in questo istante',
  'form.qizheng.xiudu.shoushi':
    'dove le pone il 授時曆 shòushílì del 1281, portate a questo istante con il metodo di quel calendario',
  'form.qizheng.xiudu.datong':
    'dove le teneva il calendario Ming 大統曆 dàtǒnglì, con le ampiezze stampate per il 1281',
  'form.qizheng.xiudu.shixian':
    'dove le poneva il calendario Qing 時憲曆 shíxiànlì, dai suoi cataloghi di stelle del 1744 e del 1844',
  'form.qizheng.xiudu.note':
    'Ogni corpo di questa tavola è collocato rispetto alle dimore, perciò il punto in cui una dimora comincia decide in quale dimora sta un corpo e a quale grado. La prima lettura prende ogni confine dalla sua stella, dove la stella sta ora, ed è una costruzione propria del motore. La seconda prende le ampiezze che un calendario misurò lungo l’equatore nel 1281, le porta sull’eclittica con la geometria di quel calendario e le muove come esso dice che si muove il cielo. La terza è la tavola dello stesso calendario come la usava l’ufficio del calendario Ming: le ampiezze restano quelle stampate per il 1281, e fra loro si sposta soltanto il solstizio d’inverno. La seconda e la terza lettura distano meno di un grado nel 1531 e fino a due gradi circa oggi. La quarta prende le stelle ai posti che l’ufficio del calendario Qing catalogò per il 1744 e poi per il 1844, e le sposta tutte di una stessa quantità fissa ogni anno. Oggi dista dalla prima lettura al massimo dieci minuti d’arco circa. La prima e la quarta concordano con le altre due entro un grado circa per le dimore le cui stelle stanno vicino all’eclittica. Se ne scostano fino a quasi dieci gradi per le dimore le cui stelle ne stanno lontano, perciò un corpo può cadere in una dimora diversa secondo la lettura scelta.',
  'form.qizheng.luohou': 'Il corpo 羅睺 luóhóu è',
  'form.qizheng.luohou.descending': 'il nodo discendente: la legge degli astrologi',
  'form.qizheng.luohou.ascending': 'il nodo ascendente: 湯若望 Tāng Ruòwàng e il 時憲曆 shíxiànlì',
  'form.qizheng.qixian': 'L’età a cui si aprono i grandi limiti si ricava',
  'form.qizheng.qixian.du': 'in gradi dal grado della vita 命度 mìngdù, tre per anno',
  'form.qizheng.qixian.ri': 'in giorni dal 中氣 zhōngqì prima della nascita, tre per anno',
  'form.qizheng.qixian.ming':
    'senza alcun conto: sedici anni per tutti, come enuncia il 《星學大成》 xīngxuédàchéng',
  'form.qizheng.qixian.note':
    'Le prime due letture sono conti, ed entrambi aggiungono dieci anni e danno un anno ogni tre. Il primo conto va dal grado della vita fino al bordo del palazzo seguente, come lo enunciano il 張果星宗 zhāngguǒxīngzōng e il 御定五星精義 yùdìngwǔxīngjīngyì, e dà un anno intero, da undici a venti. Quando i palazzi sono tagliati nelle dimore sono disuguali, e il primo conto misura allora trentesimi del palazzo invece di gradi, come fa la tavola del 張果星宗 zhāngguǒxīngzōng. Il secondo conto somma i giorni a ritroso fino al 中氣 zhōngqì, come lo svolge il 星度指南 xīngdùzhǐnán, e dà una frazione d’anno. Il 星度指南 xīngdùzhǐnán taglia i suoi palazzi ai 中氣 zhōngqì, perciò il motore applica il secondo conto solo con quel taglio; con il taglio nelle dimore il quadro stende il grado della vita e lascia i limiti al primo conto. Il Sole percorre poco più o poco meno di un grado al giorno, perciò i due conti possono aprire i limiti a un anno di distanza. La terza lettura non dipende dalla nascita: il palazzo della vita 命宮 mìnggōng tiene per intero i suoi quindici anni, e nel palazzo seguente si entra a sedici. Il 《星學大成》 xīngxuédàchéng enuncia questa regola in un capitolo e il conto in gradi in un altro.',
  'form.qizheng.gong': 'I dodici palazzi sono tagliati',
  'form.qizheng.gong.zhongqi': 'ai 中氣 zhōngqì: ogni trenta gradi del cammino del Sole, dall’equinozio di primavera',
  'form.qizheng.gong.ci': 'nelle dimore, come i 次 cì: dove la tavola del 授時曆 shòushílì apre ciascun palazzo',
  'form.qizheng.gong.note':
    'Il primo taglio segue le stagioni e dà dodici palazzi uguali. Il secondo segue le stelle: ogni palazzo si apre a una dimora e a un grado che il 星學大成 xīngxuédàchéng e il 張果星宗 zhāngguǒxīngzōng stampano entrambi, perciò i palazzi sono larghi fra 27 e 33 gradi. Oggi i due tagli distano circa quindici gradi, mezzo palazzo; un corpo può quindi cadere in un palazzo diverso sotto ciascuno, e con il Sole anche il palazzo della vita.',
  'form.copyStars': 'Copia la tavola',
  'form.qizheng.luohou.note':
    'Scambia i due nomi e non muove altro: i due nodi sono i capi di una sola linea, a mezzo giro l’uno dall’altro. Il default è quello che gli astrologi hanno tenuto, che è il rovescio della convenzione indiana.',
  // Stampato sotto ogni tavola, perché a chi conta quattro nomi e ne trova
  // tre la ragione è dovuta sulla pagina, non in un documento.
  'cli.value.fourRemainders':
    'quattro, e il quarto è 紫氣 zǐqì, collocato dalla regola di un calendario di Stato e non da un’effemeride',
  'cli.value.threeRemainders':
    'tre, non quattro: 紫氣 zǐqì si può collocare con la regola di un calendario di Stato ed è lasciato fuori qui, dove questi tre sono calcolati da un’effemeride',
  // Detto una volta sotto una tavola il cui quadro non ha nulla di pubblicato
  // contro cui essere verificato. Vedi `docs/history/`, fase 16.
  // Gli anni sono detti una volta, sotto la tabella, così una colonna di età
  // non ha bisogno di un'intestazione; e l'arresto dopo 夫妻 è detto dove si vede.
  'cli.value.limitYears':
    'le età sono anni dalla nascita; i limiti arrivano fino a 夫妻 fūqī, l’ultimo palazzo sui cui anni concordano tutti i testi letti',
  'cli.value.noLimits':
    'nessun grado della vita e nessun grande limite su questa tavola: si dispongono solo quando i palazzi sono tagliati ai 中氣 zhōngqì',
  'cli.value.qizhengFrame':
    'le dimore cominciano alle loro stelle di riferimento, collocate a questo istante; nessuna tavola di 宿度 xiùdù e nessuna epoca vi entra',
  'cli.value.qizhengFrame.shoushi':
    'le dimore cominciano dove le pone la tavola del 授時曆 shòushílì del 1281, ricalcolata per questo istante; non sono le stelle di oggi',
  'cli.value.qizhengFrame.datong':
    'le dimore tengono le ampiezze stampate per il 1281, come le usava il calendario Ming 大統曆 dàtǒnglì; non sono le stelle di oggi',
  'cli.value.qizhengFrame.shixian':
    'le dimore cominciano alle stelle come il calendario Qing 時憲曆 shíxiànlì le catalogò per il 1744 e per il 1844, spostate della sua quantità fissa ogni anno',

  'cli.heading.taiyi': 'La tavola di Tai Yi del {year}',
  'cli.heading.taiyiDay': 'La tavola di Tai Yi del giorno {date}',
  'cli.heading.taiyiHour': 'La tavola di Tai Yi dell’ora',
  'cli.field.taiyiDay': 'giorno',
  'cli.field.taiyiHour': 'ora',
  'cli.field.taiyiDun': 'tavola letta',
  'cli.value.taiyiYang': 'yang, 陽遁 yángdùn',
  'cli.value.taiyiYin': 'yin, 陰遁 yīndùn',
  'cli.field.taiyiSui': 'anno',
  'cli.field.taiyiJu': 'disposizione',
  'cli.field.taiyiEyes': 'i due occhi',
  'cli.field.taiyiCounts': 'i conti',
  'cli.field.taiyiBases': 'le tre basi',
  'cli.field.taiyiCircuits': 'i giri lunghi',
  'cli.field.taiyiGate': 'porta di turno',
  'cli.field.taiyiConditions': 'condizioni',
  // Due righe che ogni tavola di 太乙 porta con sé, perché su entrambe un
  // lettore che le tenga accanto a una carta di Qi Men sbaglierebbe in
  // silenzio.
  'cli.value.sunLodge': 'il Sole in {lodge}, {du} 度 dù',
  'cli.value.taiyiPalaces':
    'i palazzi sono numerati come li numera 太乙 tàiyǐ, a un seggio dal 洛書 luòshū: qui 一宮 yīgōng è il nord-ovest, in una carta di Qi Men il nord',
  'cli.value.taiyiDayEvidence':
    'il conto dei giorni è verificato sui giorni che il 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn e il 《太乙遁局》 tàiyǐdùnjú datano, e le disposizioni sono verificate sulle 144 pagine che la seconda opera disegna',
  'cli.value.taiyiHourEvidence':
    'il conto delle ore è enunciato allo stesso modo dal 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng, dal 《太乙統宗寶鑑》 tàiyǐtǒngzōngbǎojiàn, dal 《太乙遁局》 tàiyǐdùnjú e dal 《太乙淘金歌》 tàiyǐtáojīngē, ed è verificato su un’ora che dispone la prima opera e su tre che dispone la quarta; tutte e quattro le ore sono indicate con tronco e ramo, e nessuna ha una data',
  'cli.value.taiyiEvidence':
    'verificata sulle tavole e sulle carte svolte del 《太乙金鏡式經》 tàiyǐjīnjìngshìjīng stesso e su undici posizioni datate che una storia dinastica registra; l’unico programma aperto che stende questa tavola, kintaiyi, concorda su quasi tutte le celle di quelle tavole, ma in gran parte le ricopia invece di calcolarle',

  'cli.value.clearOf': 'Tolto, secondo l’almanacco: {bars}',
  'cli.heading.scan': 'Carte dal {from} al {to}',
  'cli.heading.criteria': 'Richiesto',
  'cli.heading.warnings': 'Avvertenze',

  'cli.field.local': 'locale',
  'cli.field.utc': 'universale',
  'cli.field.solar': 'solare vero',
  'cli.field.correction': 'correzione',
  'cli.field.term': 'termine',
  'cli.field.jie': 'mese aperto il',
  'cli.field.monthGods': 'Virtù del mese',
  'cli.field.shensha': 'Il giorno porta',
  'cli.field.yearGods': 'Dèi dell’anno',
  'cli.value.luohouApart':
    '巡山羅睺 xúnshānluóhóu è una direzione dell’anno e prende il nome da Rahula, il figlio del Buddha. Il nodo lunare 羅睺 luóhóu si scrive allo stesso modo ed è un’altra cosa.',
  'cli.field.monthBearings': 'Direzioni del mese',
  'cli.value.dayuejianSame':
    'Il grande fondatore sta nel palazzo d’origine della stella volante che questo mese occupa il centro: è lo stesso dato, detto due volte.',
  'cli.field.yearStars': 'Stelle volanti dell’anno',
  'cli.field.monthStars': 'Stelle volanti del mese',
  'web.almanac.starsNote': 'Ogni casella è una direzione, con il sud in alto.',
  'cli.field.lodge': 'Dimora del giorno',
  'cli.field.dayGod': 'Dio del giorno',
  'web.calendar.heading': 'Il calendario',
  // The notes a page sets under a board's tables: see `en.ts`.
  'web.note.qizhengFour':
    'Questa tavola porta tutti e quattro i complementi. Il quarto, 紫氣 zǐqì, è collocato dalla regola di un calendario di Stato, perché nulla in cielo gli corrisponde. Gli altri tre sono calcolati da un’effemeride.',
  'web.note.qizhengThree':
    'Questa tavola porta tre dei quattro complementi, tutti calcolati da un’effemeride. Il quarto, 紫氣 zǐqì, si può collocare con la regola di un calendario di Stato ed è escluso dall’opzione scelta per questa tavola.',
  'web.note.qizhengFrame':
    'Le dimore 宿 xiù cominciano dalle loro stelle di riferimento, collocate all’istante di questa tavola. I loro gradi si misurano da quelle stelle, senza ricorrere a un’epoca fissa né a una tavola pubblicata di 宿度 xiùdù.',
  'web.note.taiyiPalaces':
    'I palazzi sono numerati come li numera il 太乙 tàiyǐ, spostati di un seggio rispetto al 洛書 luòshū. In questa tavola 一宮 yīgōng è il nord-ovest; in una carta di Qi Men è il nord.',
  'web.almanac.heading': 'La pagina dell’almanacco',
  'cli.field.jianchu': 'Ufficiale del giorno',
  'cli.field.lunar': 'lunare',
  'cli.field.ju': 'ju',
  'cli.field.chief': 'capo',
  'cli.field.chiefGate': 'porta del capo',
  'cli.field.dayHalf': 'metà dell’anno',
  'cli.field.yearPillar': 'anno',
  'cli.field.yearPeriod': 'periodo di sessant’anni',
  'cli.value.yearPeriod': '{yuan}, aperto nel {year}',
  'cli.field.monthPillar': 'mese',
  'cli.field.monthPeriod': 'periodo di cinque anni',
  'cli.value.monthPeriod': '{yuan}, aperto dall’anno {opener} nel {year}',
  'cli.field.dayGate': 'porta dei tre giorni',
  'cli.field.dayStar': 'stella del giorno',
  'cli.field.xishen': 'spirito della gioia',
  'cli.value.xishenHour': '{palace}, letto dall’ora {hour}',
  'cli.field.instrument': 'cela 甲 jiǎ',
  'cli.field.dayMaster': 'signore del giorno',
  'cli.field.empty': 'rami vuoti',
  'cli.field.distribution': 'cinque elementi',
  'cli.field.siling': 'governa il mese',
  'cli.field.place': 'luogo',
  'cli.field.pair': 'coppia',
  'cli.field.earthSeat': 'sulla tavola di terra',
  'cli.field.heavenSeat': 'sulla tavola di cielo',
  // 泊宮 — il palazzo in cui il ramo ormeggia, fissato dal ramo soltanto.
  'cli.field.mooring': 'ormeggia in',
  'cli.field.image': 'immagine',
  'cli.field.years': 'anni contati',

  'cli.column.year': 'anno',
  'cli.column.month': 'mese',
  'cli.column.day': 'giorno',
  'cli.column.hour': 'ora',
  'cli.column.palace': 'palazzo',
  'cli.column.earth': 'terra',
  'cli.column.heaven': 'cielo',
  'cli.column.star': 'stella',
  'cli.column.gate': 'porta',
  'cli.column.spirit': 'spirito',
  'cli.column.hexagram': 'esagramma',
  // I due trigrammi di cui l'esagramma è fatto, nell'ordine in cui stanno.
  'cli.column.trigrams': 'sopra / sotto',
  'cli.column.pillar': 'pilastro',
  'cli.column.stem': 'tronco',
  'cli.column.hidden': 'celati',
  'cli.column.god': 'divinità',
  'cli.column.hourGod': 'divinità che calca',
  'cli.column.hourMarks': 'ciò che il giorno vi pone',
  'cli.column.nayin': 'immagine',
  'cli.column.stage': 'stadio',
  'cli.column.strength': 'stagione',
  'cli.column.season': 'stagione di',
  'cli.column.age': 'dall’età',
  // Il palazzo si nomina con la propria direzione — `label.palace.xun` è
  // «sudest» — quindi una scansione non ha bisogno di una colonna a parte.
  'cli.column.from': 'dalle',
  'cli.column.to': 'fino alle',
  'cli.column.ju': 'ju',

  'cli.value.byWeight': 'dal più forte',
  'cli.value.yangDun': 'dun yang',
  'cli.value.yinDun': 'dun yin',
  'cli.value.forward': 'in avanti',
  'cli.value.backward': 'all’indietro',
  'cli.value.jianchuDoubled': 'raddoppiato: il mese cambia in questa data',
  'cli.value.leapMonth': 'mese intercalare',
  'cli.value.minutes': '{value} min',
  'cli.value.clockHour': 'l’ora è quella dell’orologio, senza correzione',
  // Quanto dopo la nascita si aprono i cicli decennali: anni, mesi, giorni.
  'cli.value.siling': 'giorno {day} dal termine {term}, governa dal giorno {from} al giorno {to}',
  'cli.value.silingLast': 'giorno {day} dal termine {term}, governa dal giorno {from} alla fine del mese',
  'cli.value.luckStart': '{years}a {months}m {days}g',
  'cli.value.nothingAnswered':
    'L’intervallo è stato percorso per intero, e la disposizione richiesta non vi compare. Questo dice che non si è presentata, e nient’altro.',
  'cli.value.everyPalace': 'ogni palazzo, nessuna richiesta particolare',
  // 甲 non sta su nessuna delle due tavole, quindi un anno che ne è retto si
  // cerca sotto l'insegna che ne cela la decade. Detto, mai sostituito in silenzio.
  'cli.value.concealedUnder': 'cercato sotto {stem}, poiché 甲 jiǎ non sta su nessuna delle due tavole',
  // Il centro non ha direzione, né porta, né spirito: ciò che vi cade si legge
  // nel palazzo in cui il centro alloggia.
  'cli.value.readAt': 'si legge in {palace}',
  'cli.value.sui': '{count} (虛歲 xūsuì, contando l’anno stesso della nascita)',
  'cli.value.turns': '{count} (giri del pilastro dell’anno)',
  'cli.value.leapTerm': '{term} intercalato',

  'cli.note.method': 'Posta con il metodo {method}.',
  'cli.note.hexagrams':
    'Il trigramma della porta sopra, quello del palazzo sotto. 《奇門探索錄》 qíméntànsuǒlù, «registro d’esplorazione del Qi Men», libro undicesimo, 八門三合 bāménsānhé, «le otto porte in triplice combinazione».',

  'cli.error.unknownCommand': 'Comando "{command}" sconosciuto. Prova `shipan --help`.',
  'cli.error.unknownOption': 'Opzione "{option}" sconosciuta. Prova `shipan --help`.',
  'cli.error.optionNotRead':
    'L’opzione "{option}" appartiene a un’altra tavola, e `{command}` non la legge.',
  'cli.error.missingValue': 'L’opzione "{option}" richiede un valore.',
  'cli.error.numberRequired': 'L’opzione "{option}" richiede un numero intero, e "{value}" non lo è.',
  'cli.error.contradiction':
    'L’opzione "{option}" dice già quale porta cercare, e "{other}" ne dice un’altra. Togline una.',
  'cli.error.exclusive':
    'Le opzioni "{option}" e "{other}" non possono stare insieme: chiedono due letture diverse della stessa carta. Togline una.',
  'cli.error.unknownValue':
    'L’opzione "{option}" non accetta il valore "{value}". Se non venisse controllato non corrisponderebbe a nulla, il che si legge esattamente come una disposizione che non si è mai presentata.',
  'cli.error.genderRequired':
    'I cicli decennali richiedono --gender, perché la tradizione ne trae la direzione. Senza, i pilastri restano comunque completi.',
  'cli.error.notAsked':
    'Il comando "{command}" stende un quadro su una nascita, e ad esso non si chiede nulla, quindi "--ask" non ha dove andare. Per quale parte di una vita si legga un quadro di 命 mìng lo sceglie il lettore, ad alta voce, dopo che è stato steso. Togli la domanda, oppure ponila a `qimen` o a `liuren`, che sono posti per una.',
  'cli.error.notAbout':
    'Il comando "{command}" non prende "--about". Una faccenda è il campo visivo dentro cui si legge un quadro 太乙 tàiyǐ di un anno (ciò che si sta guardando, che è quanto dice chi è 主 zhǔ e chi è 客 kè), e `taiyi` è il comando che stende quel quadro. Un quadro di 卜 bǔ si pone invece per una domanda ("--ask"), e un quadro di 命 mìng si stende su una persona e non chiede nulla.',
  'cli.error.notCarried': 'Il comando "{command}" non prende "{option}".',
  'cli.error.notAskedYear':
    'Il comando "{command}" stende un quadro su un anno, e ad esso non si chiede nulla, quindi "--ask" non ha dove andare. Su questo quadro non c’è nessuno: il suo soggetto è l’anno in cui tutti si trovano, e una domanda è il modo in cui chi legge finisce dentro una figura in cui non è. Quello che questo quadro prende è "--about": la faccenda che stai guardando, che è un campo visivo e non una domanda, ed è ciò che dice chi è 主 zhǔ e chi è 客 kè. Usa quello, oppure poni la domanda a `qimen` o a `liuren`, che sono posti per una.',

  'search.none': 'Nessun luogo trovato per "{query}".',
  'search.coverage':
    'L’archivio comprende i luoghi abitati sopra i cinquecento abitanti, più ogni capoluogo amministrativo di qualunque dimensione. Vale la pena provare: la grafia locale, il nome del comune invece della frazione, o un luogo più grande lì vicino.',
  'search.candidates': '{count} candidati per "{query}".',
  'search.candidate': 'Un candidato per "{query}".',
  'search.column': 'La prima colonna è location_id.',
};
