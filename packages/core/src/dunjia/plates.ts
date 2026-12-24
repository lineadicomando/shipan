import { STEMS, type Ganzhi, type Stem } from '../ganzhi.js';
import type { ChartOptions } from '../types.js';
import {
  CENTRE_HOST,
  FLIGHT_ASCENDING,
  FLIGHT_DESCENDING,
  RING_CLOCKWISE,
  RING_COUNTERCLOCKWISE,
  lodge,
  orbitFrom,
  step,
  type ByPalace,
} from './palaces.js';

/**
 * The nine stars, each named by the palace it belongs to when nothing has
 * moved. The centre's star travels with the centre and is read at its host.
 */
export interface Star {
  id: StarId;
  hanzi: string;
  /** The name said aloud, e.g. `tiānpéng`. */
  pinyin: string;
  /** Luoshu number of the palace the star sits in at rest. */
  home: number;
}

export type StarId =
  | 'tianpeng' | 'tianrui' | 'tianchong' | 'tianfu' | 'tianqin'
  | 'tianxin' | 'tianzhu' | 'tianren' | 'tianying';

export const STARS: readonly Star[] = [
  { id: 'tianpeng', hanzi: '天蓬', pinyin: 'tiānpéng', home: 1 },
  { id: 'tianrui', hanzi: '天芮', pinyin: 'tiānruì', home: 2 },
  { id: 'tianchong', hanzi: '天沖', pinyin: 'tiānchōng', home: 3 },
  { id: 'tianfu', hanzi: '天輔', pinyin: 'tiānfǔ', home: 4 },
  { id: 'tianqin', hanzi: '天禽', pinyin: 'tiānqín', home: 5 },
  { id: 'tianxin', hanzi: '天心', pinyin: 'tiānxīn', home: 6 },
  { id: 'tianzhu', hanzi: '天柱', pinyin: 'tiānzhù', home: 7 },
  { id: 'tianren', hanzi: '天任', pinyin: 'tiānrèn', home: 8 },
  { id: 'tianying', hanzi: '天英', pinyin: 'tiānyīng', home: 9 },
];

/**
 * The eight gates.
 *
 * Two of them collide once the tones are dropped — 驚門 is jīng and 景門 is
 * jǐng — so those two, and only those two, carry the tone number in their
 * identifier. Every other identifier in the project stays toneless; `pinyin`
 * is where the tone is kept for all of them, and is what a reader is shown.
 */
export interface Gate {
  id: GateId;
  hanzi: string;
  /** The name said aloud. Where the identifiers collide, this is what parts them. */
  pinyin: string;
  /** Luoshu number of the palace the gate belongs to at rest. */
  home: number;
}

export type GateId =
  | 'xiumen' | 'shengmen' | 'shangmen' | 'dumen'
  | 'jing3men' | 'simen' | 'jing1men' | 'kaimen'
  | 'zhong';

/** At rest, in the order the gates are always recited and always laid out. */
export const GATES: readonly Gate[] = [
  { id: 'xiumen', hanzi: '休門', pinyin: 'xiūmén', home: 1 },
  { id: 'shengmen', hanzi: '生門', pinyin: 'shēngmén', home: 8 },
  { id: 'shangmen', hanzi: '傷門', pinyin: 'shāngmén', home: 3 },
  { id: 'dumen', hanzi: '杜門', pinyin: 'dùmén', home: 4 },
  { id: 'jing3men', hanzi: '景門', pinyin: 'jǐngmén', home: 9 },
  { id: 'simen', hanzi: '死門', pinyin: 'sǐmén', home: 2 },
  { id: 'jing1men', hanzi: '驚門', pinyin: 'jīngmén', home: 7 },
  { id: 'kaimen', hanzi: '開門', pinyin: 'kāimén', home: 6 },
];

/**
 * The ninth seat of the gates under `gateSeats: nine`, at home in the centre.
 *
 * Not one of the eight, and never laid by any board but that one: it exists
 * because 《奇門旨歸》 prints it as a gate on every one of its 1080 boards —
 * 「休死傷杜中開驚生景」, the 中 with a 使 beside it when it is the 直使 — and
 * 《奇門遁甲鳴法》 counts the 直使 onto it, 「直使為五」, though it calls the
 * seat 五 and says it has no gate. Named as the print names it, by the one
 * character, and kept out of `GATES` so that nothing iterating the eight
 * finds a ninth.
 */
export const CENTRE_GATE: Gate = { id: 'zhong', hanzi: '中', pinyin: 'zhōng', home: 5 };

/** Every gate a board can carry, the ninth of `gateSeats: nine` last: what a scan can ask for. */
export const ALL_GATES: readonly Gate[] = [...GATES, CENTRE_GATE];

export interface Spirit {
  id: SpiritId;
  hanzi: string;
  /** The name said aloud, e.g. `zhífú`. */
  pinyin: string;
}

export type SpiritId =
  | 'zhifu' | 'tengshe' | 'taiyin' | 'liuhe'
  | 'gouchen' | 'baihu' | 'zhuque' | 'xuanwu'
  | 'jiudi' | 'jiutian' | 'taichang';

/**
 * The eight spirits, in the order they are laid out from the chief.
 *
 * The fifth and sixth differ between a yang chart and a yin one in the
 * convention followed here — 陰陽異名: 勾陳 and 朱雀 preside while the yang
 * half of the year runs, 白虎 and 玄武 while the yin half does.
 *
 * **Other traditions do it otherwise, and that is `spirits`.** Three readings,
 * all three laid by `spiritRing` below and all three named in the block under
 * every board: this one, 《御定奇門寶鑑》's eight standing in both dun, and
 * 《奇門遁甲全局》's yang board, which holds 白虎 at the fifth seat and puts
 * 勾陳 at the sixth.
 *
 * **What the schools part over is which fact selects the middle pair**, and not
 * which eight names exist — a parameter naming rosters would not have expressed
 * it. 《奇門遁甲金鏡寶鑑》 is the fourth answer and the one that is not a value:
 * it pairs the seats as this file does and then chooses between the two names
 * by **what is being asked** — 「如占病、占賊，則勾、雀二神可換虎、武用」, said
 * once for each dun — which is a licence to read and not a rule for laying. See
 * `docs/refusals.md` § "The middle pair named by the matter".
 * `docs/sources.md` carries the witnesses.
 */
export const SPIRITS_YANG: readonly Spirit[] = [
  { id: 'zhifu', hanzi: '值符', pinyin: 'zhífú' },
  { id: 'tengshe', hanzi: '螣蛇', pinyin: 'téngshé' },
  { id: 'taiyin', hanzi: '太陰', pinyin: 'tàiyīn' },
  { id: 'liuhe', hanzi: '六合', pinyin: 'liùhé' },
  { id: 'gouchen', hanzi: '勾陳', pinyin: 'gōuchén' },
  { id: 'zhuque', hanzi: '朱雀', pinyin: 'zhūquè' },
  { id: 'jiudi', hanzi: '九地', pinyin: 'jiǔdì' },
  { id: 'jiutian', hanzi: '九天', pinyin: 'jiǔtiān' },
];

export const SPIRITS_YIN: readonly Spirit[] = [
  { id: 'zhifu', hanzi: '值符', pinyin: 'zhífú' },
  { id: 'tengshe', hanzi: '螣蛇', pinyin: 'téngshé' },
  { id: 'taiyin', hanzi: '太陰', pinyin: 'tàiyīn' },
  { id: 'liuhe', hanzi: '六合', pinyin: 'liùhé' },
  { id: 'baihu', hanzi: '白虎', pinyin: 'báihǔ' },
  { id: 'xuanwu', hanzi: '玄武', pinyin: 'xuánwǔ' },
  { id: 'jiudi', hanzi: '九地', pinyin: 'jiǔdì' },
  { id: 'jiutian', hanzi: '九天', pinyin: 'jiǔtiān' },
];

/**
 * 《御定奇門寶鑑》's ring, which is the yang names in both dun.
 *
 * 卷二 enumerates it twice — 「一直符。二螣蛇。三太陰。四六合。五勾陳。六朱雀。
 * 七九地。八九天。此陽遁也。陰遁則一直符。二九天。三九地。四朱雀。五勾陳。
 * 六六合。七太陰。八螣蛇」 — and what the yin dun reverses is the **order they
 * are counted in**, not the names: read against the counterclockwise ring this
 * file already lays, the two enumerations land the same eight names on the
 * same eight seats. Its interlinear note pairs the alternates the way this
 * file pairs them, 「朱雀下有元武。勾陳下有白虎」, and needs no trigger for
 * either: nothing selects a name, because there is nothing to select.
 */
const SPIRITS_FIXED = SPIRITS_YANG;

/**
 * 《奇門遁甲全局》's, which renames one seat of the yang ring and not two.
 *
 * A Qing imperial print, collated cell by cell in `docs/sources.md`: its yin
 * board agrees with this file's on all eight names and their order, and its
 * yang board keeps 白虎 at the fifth seat where this file writes 勾陳, putting
 * 勾陳 at the sixth where this file writes 朱雀. Three yang charts with the
 * 直符 in three different palaces show the same pair, so it is a system and
 * not a slip.
 */
const SPIRITS_BAIHU: readonly Spirit[] = SPIRITS_YANG.map((spirit, seat) =>
  seat === 4 ? (SPIRITS_YIN[4] as Spirit) : seat === 5 ? (SPIRITS_YANG[4] as Spirit) : spirit,
);

/**
 * Which eight names the ring carries, and what selects them.
 *
 * Four answers, and they part only at the fifth and sixth seats: the star,
 * the gate, the stem and the palace under either are the same. `dun` is the
 * 陰陽異名 convention, `fixed` is 《御定奇門寶鑑》's eight standing in both
 * dun, `baihu` is 《奇門遁甲全局》's yang board, and `huwu` is the yin names
 * standing in both, as 《御定奇門大全》's hour tables name them. A fourth answer — the names
 * following what is being divined — is refused rather than declared, because
 * it is a licence to read and not a rule for laying: see
 * `docs/refusals.md` § "The middle pair named by the matter".
 */
export function spiritRing(yang: boolean, spirits: ChartOptions['spirits']): readonly Spirit[] {
  if (spirits === 'fixed') return SPIRITS_FIXED;
  if (spirits === 'huwu') return SPIRITS_YIN;
  if (spirits === 'baihu') return yang ? SPIRITS_BAIHU : SPIRITS_YIN;
  return yang ? SPIRITS_YANG : SPIRITS_YIN;
}

/**
 * Every spirit a chart can show, which is eleven and not eight.
 *
 * A chart shows eight, but *which* eight depends on the dun: 勾陳 and 朱雀
 * stand in a yang chart and never in a yin one, 白虎 and 玄武 the other way
 * about. A surface offering only the yang list makes 白虎 unaskable for half
 * the charts of the year, which is why this list exists rather than either
 * plate serving as one. 太常 stands only on a board laid under
 * `spiritRing: nine`.
 */
export const SPIRIT_IDS: readonly SpiritId[] = [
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
];

/**
 * The ninth spirit, seated under `spiritRing: nine` between the middle pair.
 *
 * 「九神者即直符騰蛇太陰六合勾陳太常朱雀九地九天也」, 《奇門遁甲鳴法》 卷上; the
 * same nine in 《奇門旨歸》 卷一's 九神五行, 「太常 土」. 《奇門法竅》 names
 * 「加太常飛九宮」 only as a trade print's practice it rejects.
 */
export const TAICHANG: Spirit = { id: 'taichang', hanzi: '太常', pinyin: 'tàicháng' };

/**
 * The order the stems are laid down on the earth plate: the six instruments,
 * then the three marvels in reverse.
 *
 * 甲 is not among them. It is the hidden one — the 遁甲 the whole art is named
 * for — and travels concealed under whichever instrument leads its decade.
 */
const LAYOUT_ORDER = ['wu', 'ji', 'geng', 'xin', 'ren', 'gui', 'ding', 'bing', 'yi'];

/**
 * The earth plate (地盤) of a ju.
 *
 * Derived rather than tabulated. Starting from the palace the ju is numbered
 * for, the nine stems are laid one to a palace, counting up through the
 * Luoshu numbers in a yang chart and down in a yin one. Every published table
 * of the eighteen arrangements falls out of those two sentences.
 */
export function earthPlate(yang: boolean, ju: number): ByPalace<Stem> {
  const plate: ByPalace<Stem> = {};
  for (let i = 0; i < LAYOUT_ORDER.length; i += 1) {
    const offset = yang ? i : -i;
    const number = (((ju - 1 + offset) % 9) + 9) % 9 + 1;
    plate[number] = STEMS.find((candidate) => candidate.id === LAYOUT_ORDER[i]) as Stem;
  }
  return plate;
}

/** The palace a stem occupies on the earth plate. */
export function palaceOf(plate: ByPalace<Stem>, stem: Stem): number {
  for (const [number, occupant] of Object.entries(plate)) {
    if (occupant.index === stem.index) return Number(number);
  }
  throw new Error(`stem ${stem.hanzi} is not on the earth plate`);
}

/**
 * The instrument that conceals 甲 for a given decade (旬首 → 符首).
 *
 * The sixty pairs fall into six decades, each headed by a 甲. That 甲 does not
 * appear on the plate; the instrument standing in for it does, and it is the
 * thing the chief and the chief gate are found from.
 */
export function decadeInstrument(hourGanzhi: Ganzhi): Stem {
  const head = Math.floor(hourGanzhi.index / 10);
  // 甲子戊, 甲戌己, 甲申庚, 甲午辛, 甲辰壬, 甲寅癸.
  const order = ['wu', 'ji', 'geng', 'xin', 'ren', 'gui'];
  return STEMS.find((stem) => stem.id === order[head]) as Stem;
}

/**
 * Turns a plate so that what stood over one palace comes to stand over
 * another, carrying everything else round with it.
 *
 * The turn runs along the ring of eight, so the centre neither moves nor
 * receives. A palace named as the centre is read at its host instead — the
 * ring has no place for it.
 */
function turn<T>(source: ByPalace<T>, from: number, to: number, host: number): ByPalace<T> {
  const take = orbitFrom(RING_CLOCKWISE, lodge(from, host));
  const give = orbitFrom(RING_CLOCKWISE, lodge(to, host));

  const result: ByPalace<T> = {};
  for (let i = 0; i < take.length; i += 1) {
    result[give[i] as number] = source[take[i] as number] as T;
  }
  result[5] = source[5] as T;
  return result;
}

/**
 * The heaven plate (天盤): the earth plate turned until the instrument that
 * conceals 甲 stands over the palace of the hour's stem.
 *
 * This single turn is what makes the chart the chart. Everything above the
 * palaces moves with it.
 */
export function heavenPlate(
  earth: ByPalace<Stem>,
  instrument: Stem,
  hourStem: Stem,
  host: number = CENTRE_HOST,
): ByPalace<Stem> {
  return turn(earth, palaceOf(earth, instrument), palaceOf(earth, hourStem), host);
}

/**
 * Where the turn carries the host's stem, which is where the centre's stem
 * rides under `centreStem: host`.
 *
 * The host is the palace the centre lodges in, and the turn takes the centre
 * from there, so this is the palace the host's own stem comes to on the
 * heaven plate — the outer palace whose heaven stem is the host's earth stem.
 */
export function hostLanding(
  earth: ByPalace<Stem>,
  instrument: Stem,
  hourStem: Stem,
  host: number = CENTRE_HOST,
): number {
  const ring = orbitFrom(RING_CLOCKWISE, lodge(palaceOf(earth, instrument), host));
  const landing = orbitFrom(RING_CLOCKWISE, lodge(palaceOf(earth, hourStem), host));
  return landing[ring.indexOf(host)] as number;
}

/** The nine stars, turned by the same amount as the heaven plate. */
export function starPlate(
  earth: ByPalace<Stem>,
  instrument: Stem,
  hourStem: Stem,
  host: number = CENTRE_HOST,
): ByPalace<Star> {
  const atRest: ByPalace<Star> = {};
  for (const star of STARS) atRest[star.home] = star;
  return turn(atRest, palaceOf(earth, instrument), palaceOf(earth, hourStem), host);
}

/**
 * The heaven plate and the nine stars **flown**, as 《奇門遁甲折衷》 lays them.
 *
 * 「星有九必當飛九宮」: the star of the palace the instrument stands in is the
 * 值符, it is set on the palace of the hour's stem, and the other eight follow
 * it through all nine palaces, the centre among them, each carrying the stem
 * of the palace it came from. Forward under yang and back under yin — 「陽遁…
 * 以次順飛而終於離九，陰遁…以次逆飛而終於坎一」 — and what back means the
 * work shows where it flies a 值符 both ways: 「一加五、二加六、三加七」 forward,
 * 「九加五、一加四、二加三、三加二」 back. The stars are taken in the order of
 * their own palaces either way, and set on rising palaces or on falling ones.
 *
 * Nothing lodges: 天禽 flies like the other eight, and the centre is given a
 * star and a stem like any palace. The worked hours the text prints are the
 * test — 陽遁一局, 丙寅: 「直符加艮八宮為龍返首」; 乙丑: 「乾六宮丁加癸」.
 */
export function flownPlates(
  earth: ByPalace<Stem>,
  instrument: Stem,
  hourStem: Stem,
  yang: boolean,
): { heaven: ByPalace<Stem>; stars: ByPalace<Star> } {
  const home = palaceOf(earth, instrument);
  const landing = palaceOf(earth, hourStem);
  const heaven: ByPalace<Stem> = {};
  const stars: ByPalace<Star> = {};
  for (const star of STARS) {
    const ahead = (((star.home - home) % 9) + 9) % 9;
    const palace = ((((landing - 1 + (yang ? ahead : -ahead)) % 9) + 9) % 9) + 1;
    stars[palace] = star;
    heaven[palace] = earth[star.home] as Stem;
  }
  return { heaven, stars };
}

/**
 * The heaven plate and the nine stars of 《奇門法竅》's 飛盤: the earth plate
 * carried whole.
 *
 * 「以蓬星加坎一宮順排……集為一層，此一局地盤星符定矣……其天盤亦如地盤之法」:
 * the heaven plate is the earth plate gathered into one layer, stars with their
 * stems, and set down with the 值符 on the hour stem's palace. Every star moves
 * the same number of palaces along the Luoshu numbers, the centre among them,
 * under yang and under yin alike — which is where this parts from
 * `flownPlates`, whose yin flight takes the stars in reverse. The work's yin
 * drawings settle it: 陰遁五局 乙丑 has 英 with 癸 on 坎, 蓬 with 壬 on 坤, 輔 with
 * 己 in the centre and 禽 with 戊 on 乾.
 */
export function carriedPlates(
  earth: ByPalace<Stem>,
  instrument: Stem,
  hourStem: Stem,
): { heaven: ByPalace<Stem>; stars: ByPalace<Star> } {
  const shift = palaceOf(earth, hourStem) - palaceOf(earth, instrument);
  const heaven: ByPalace<Stem> = {};
  const stars: ByPalace<Star> = {};
  for (const star of STARS) {
    const palace = ((((star.home - 1 + shift) % 9) + 9) % 9) + 1;
    stars[palace] = star;
    heaven[palace] = earth[star.home] as Stem;
  }
  return { heaven, stars };
}

/** The eight outer palaces in their numbers, which 飛盤's gates are carried along. */
const OUTER: readonly number[] = [1, 2, 3, 4, 6, 7, 8, 9];

/**
 * Where 《奇門法竅》's 直使 stands: counted, and never in the centre.
 *
 * From the instrument's palace one palace an hour through the nine Luoshu
 * numbers, up under yang and down under yin, as the turned board counts it.
 * 「不入中五」: the hour the count would land on the centre it stays on the
 * palace before — 陽遁四局 and 陰遁六局 乙丑 are drawn with every gate at home,
 * and the tables of 卷七–八 mark the gates that way on 1027 of their 1080
 * hours. When the instrument is itself in the centre the 直使 is the host's
 * gate and stands at the host, and the first hour steps out to 六 or to 四:
 * 陽遁五局 乙丑 puts 生門 on 乾六, 陰遁五局 乙丑 死門 on 巽四.
 */
export function carriedGatePalace(
  earth: ByPalace<Stem>,
  instrument: Stem,
  hourGanzhi: Ganzhi,
  yang: boolean,
  host: number,
): number {
  const flight = yang ? FLIGHT_ASCENDING : FLIGHT_DESCENDING;
  const from = palaceOf(earth, instrument);
  const within = hourGanzhi.index % 10;
  const landing = step(flight, from, within);
  if (landing !== 5) return landing;
  return from === 5 ? host : step(flight, from, within - 1);
}

/**
 * The eight gates of 《奇門法竅》's 飛盤, carried over the eight outer palaces.
 *
 * 「陽遁休死傷杜開驚生景，順飛八宮，不入中五；陰遁依景生驚開杜傷死休，逆飛八宮」:
 * each gate moves as many outer palaces along their numbers as the 直使 has
 * moved from its own, so the eight keep the order of their homes and the
 * centre is passed over — 「中宮無門」.
 */
export function carriedGatePlate(chief: Gate, chiefPalace: number): ByPalace<Gate> {
  const shift = OUTER.indexOf(chiefPalace) - OUTER.indexOf(chief.home);
  const plate: ByPalace<Gate> = {};
  for (const gate of GATES) {
    const at = OUTER[(((OUTER.indexOf(gate.home) + shift) % 8) + 8) % 8] as number;
    plate[at] = gate;
  }
  return plate;
}

const nineFrom = (n: number): number => ((((n - 1) % 9) + 9) % 9) + 1;

/**
 * Where the 直使 stands under `gateSeats: nine`: counted, and the centre among
 * the palaces it may stand on.
 *
 * From the instrument's palace one palace an hour through the nine Luoshu
 * numbers, up under yang and down under yin, and nothing lodged:
 * 「再自地盤七宮甲辰壬逆巳午時，午字在五中宮，即將驚門加之」, 《奇門遁甲鳴法》's
 * worked 陰遁二局 丙午. 《奇門旨歸》 prints the 使 where this puts it on 1077 of
 * the 1078 boards that print one.
 */
export function ninefoldGatePalace(
  earth: ByPalace<Stem>,
  instrument: Stem,
  hourGanzhi: Ganzhi,
  yang: boolean,
): number {
  return nineFrom(palaceOf(earth, instrument) + (yang ? 1 : -1) * (hourGanzhi.index % 10));
}

/** The gate of the instrument's palace under `gateSeats: nine`, the centre's 中 included. */
export function ninefoldChiefGate(earth: ByPalace<Stem>, instrument: Stem): Gate {
  const home = palaceOf(earth, instrument);
  return home === 5 ? CENTRE_GATE : (GATES.find((gate) => gate.home === home) as Gate);
}

/**
 * The nine gate seats under `gateSeats: nine`, carried whole.
 *
 * 「八門九星無分陰陽皆要須順去…蓋以九宮無逆」: the nine keep the order of their
 * homes, 休 死 傷 杜 中 開 驚 生 景 on palaces one to nine, and every one moves as
 * many palaces along the numbers as the 直使 has moved from its own. The board
 * has a gate in every palace.
 */
export function ninefoldGatePlate(chief: Gate, chiefPalace: number): ByPalace<Gate> {
  const shift = chiefPalace - chief.home;
  const plate: ByPalace<Gate> = {};
  for (const gate of [...GATES, CENTRE_GATE]) plate[nineFrom(gate.home + shift)] = gate;
  return plate;
}

/**
 * The nine spirits under `spiritRing: nine`, flown.
 *
 * The eight of `spirits` with 太常 seated after the fifth, laid through the
 * nine palaces in their numbers from the 直符's: forward under yang, back
 * under yin, and the centre among them — 「九神順逆隨遁轉…陽遁順飛，陰遁逆飛」.
 * 《奇門旨歸》's 1080 boards lay 9608 of 9637 legible cells this way.
 */
export function ninefoldSpiritPlate(
  chiefPalace: number,
  yang: boolean,
  naming: ChartOptions['spirits'] = 'dun',
): ByPalace<Spirit> {
  const eight = spiritRing(yang, naming);
  const nine = [...eight.slice(0, 5), TAICHANG, ...eight.slice(5)];
  const plate: ByPalace<Spirit> = {};
  nine.forEach((spirit, i) => {
    plate[nineFrom(chiefPalace + (yang ? i : -i))] = spirit;
  });
  return plate;
}

/**
 * The star standing over the instrument's palace: the chief (值符).
 *
 * Not lodged. When the instrument sits in the centre the chief is 天禽, and
 * saying so is more use than reporting the star of the palace it would be
 * read at — a surface that wants the lodged reading can ask for it.
 */
export function chiefStar(earth: ByPalace<Stem>, instrument: Stem): Star {
  const home = palaceOf(earth, instrument);
  return STARS.find((star) => star.home === home) as Star;
}

/** The gate belonging to the instrument's palace: the chief gate (值使). */
export function chiefGate(
  earth: ByPalace<Stem>,
  instrument: Stem,
  host: number = CENTRE_HOST,
): Gate {
  // Lodged, unlike the chief star: the centre has no gate at all, so there is
  // nothing there to name. 「有宮寄則有門」 — the gate is its host's, whichever
  // palace that is.
  const home = lodge(palaceOf(earth, instrument), host);
  return GATES.find((gate) => gate.home === home) as Gate;
}

/**
 * Where the chief gate's count lands, before the centre is decided.
 *
 * Unlike the plates, the gates *fly*: from the instrument's palace they count
 * on through the Luoshu numbers, one step for each pair the hour stands into
 * its decade. Counting up in a yang chart and down in a yin one, and passing
 * through the centre, which the turning ring never does.
 *
 * **The landing is returned where it falls, the fifth palace included**, and
 * the caller decides twice from it. The ring the eight gates are laid round is
 * always the lodged seat, because `orbitFrom` has no place for the centre;
 * whether the 值使 is *reported* there or in the centre it landed on is
 * `centreTravel`'s to say. Lodging here would settle both at once and settle
 * one of them wrongly.
 */
export function chiefGatePalace(
  earth: ByPalace<Stem>,
  instrument: Stem,
  hourGanzhi: Ganzhi,
  yang: boolean,
): number {
  const flight = yang ? FLIGHT_ASCENDING : FLIGHT_DESCENDING;
  const from = palaceOf(earth, instrument);
  const within = hourGanzhi.index % 10;
  return step(flight, from, within);
}

/**
 * The eight gates, laid from the chief gate round the ring.
 *
 * Their order among themselves never changes — rest, life, harm, block,
 * view, death, shock, open — so naming where the chief gate landed names
 * every other.
 */
export function gatePlate(chief: Gate, chiefPalace: number): ByPalace<Gate> {
  const start = GATES.findIndex((gate) => gate.id === chief.id);
  const ring = orbitFrom(RING_CLOCKWISE, chiefPalace);

  const plate: ByPalace<Gate> = {};
  for (let i = 0; i < ring.length; i += 1) {
    plate[ring[i] as number] = GATES[(start + i) % GATES.length] as Gate;
  }
  return plate;
}

/**
 * The eight spirits, laid from the chief's palace.
 *
 * They follow the ring clockwise in a yang chart and counter-clockwise in a
 * yin one — the one place in the whole layout where the two halves of the
 * year genuinely run in opposite directions.
 */
export function spiritPlate(
  chiefPalace: number,
  yang: boolean,
  naming: ChartOptions['spirits'] = 'dun',
  host: number = CENTRE_HOST,
): ByPalace<Spirit> {
  const spirits = spiritRing(yang, naming);
  const ring = orbitFrom(
    yang ? RING_CLOCKWISE : RING_COUNTERCLOCKWISE,
    lodge(chiefPalace, host),
  );

  const plate: ByPalace<Spirit> = {};
  for (let i = 0; i < ring.length; i += 1) {
    plate[ring[i] as number] = spirits[i] as Spirit;
  }
  return plate;
}
