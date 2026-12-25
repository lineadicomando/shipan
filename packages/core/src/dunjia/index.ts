import type { Stem } from '../ganzhi.js';
import { CHART_PARAMETERS, requireImplemented } from '../parameters.js';
import type { Moment } from '../pillars.js';
import { ChartError } from '../errors.js';
import type { ChartOptions, Element } from '../types.js';
import { hexagramOfSeats, type Hexagram } from './hexagram.js';
import { horseOf, type Horse } from './horse.js';
import { determineJu, type Ju } from './ju.js';
import { findPatterns, type Pattern } from './patterns.js';
import { relationOf, type Relation } from './relation.js';
import { seasonAt, strengthOf, type Strength } from './strength.js';
import { STEMS } from '../ganzhi.js';
import { PALACES, centreHost, lodge, palace, type Palace } from './palaces.js';
import {
  chiefGate,
  chiefGatePalace,
  chiefStar,
  flownPlates,
  carriedGatePalace,
  ninefoldChiefGate,
  ninefoldGatePalace,
  ninefoldGatePlate,
  ninefoldSpiritPlate,
  carriedGatePlate,
  carriedPlates,
  decadeInstrument,
  earthPlate,
  gatePlate,
  heavenPlate,
  hostLanding,
  palaceOf,
  spiritPlate,
  starPlate,
  type Gate,
  type Spirit,
  type Star,
} from './plates.js';

/** Everything standing over one palace. */
export interface PalaceContents {
  palace: Palace;
  /** The stem lying on the earth plate. Fixed by the ju alone. */
  earth: Stem;
  /** The stem the heaven plate brought here. */
  heaven: Stem;
  star: Star;
  /** Absent in the centre, which has no gate. */
  gate?: Gate;
  /** Absent in the centre, which has no spirit. */
  spirit?: Spirit;
  /** How the star stands to the season (旺相休囚死). */
  starStrength: Strength;
  /** How the gate does. Absent with the gate. */
  gateStrength?: Strength;
  /** How the star stands to this palace (星宮). */
  starRelation: Relation;
  /** How the gate does (門宮). Absent with the gate. */
  gateRelation?: Relation;
  /**
   * The hexagram the gate makes over this palace: the gate's trigram above,
   * this palace's below (八門宣明克應動靜占驗).
   *
   * Derived from two things already here and carrying nothing new — which is
   * the whole of what travels. Absent with the gate, the centre being a seat
   * and not a trigram, and it is the one register of this board that a reader
   * with no Chinese can meet as a figure rather than as a name.
   *
   * The gate is the one *standing* here and not the one this palace is home
   * to, so it moves with the hour like everything else on the plate. See
   * `hexagram.ts`, and `docs/refusals.md` for the reading that is not here.
   */
  hexagram?: Hexagram;
  /**
   * The centre's stem, when this is the palace the centre lodges in (寄宮).
   * Present on exactly one palace of every chart, and on the centre never.
   *
   * The centre has no direction, no gate and no spirit, so what the ju puts
   * there is read at its host — which is why `chiefGate` and the flight of
   * the gates already pass through `lodge`. Without this the consequence was
   * computed and not reported: a reader standing at 坤 saw one stem where the
   * doctrine gives them two, and nothing in the chart said the centre lodges
   * here at all.
   *
   * **One stem and not two**, because under 轉盤 the turn runs along the ring
   * of eight and never reaches the centre: what the ju puts there stands on
   * both plates, so `palace 5` reports the same stem twice and there is only
   * one thing to lodge. Schools that instead glue the lodged stem to its
   * host and turn the two together get a heaven plate that carries it
   * elsewhere — a divergence in how the plate is derived, not one this field
   * decides. It is said here in the second place it is read, and not moved
   * out of the first: `palace 5` still carries it.
   *
   * **That divergence is `centreTravel`**, and it is not this field's: it
   * moves where the 值符 and the 值使 are reported and leaves every plate
   * alone. 《奇門遁甲金鏡寶鑑》 卷之一 states the two halves apart in one
   * clause — 「其星寄」 for the star, 「符使不必寄於二，徑排入中宮」 for the
   * moving pair — and 《御定奇門寶鑑》 lodges the pair out where that lodges it
   * in. Both are Qing imperial prints, which is what a parameter is for.
   * `docs/sources.md` carries the collation.
   */
  lodged?: Stem;
  /**
   * The centre's stem, when it rides the heaven plate to this palace with its
   * host's (`centreStem: host`).
   *
   * The heaven-plate twin of `lodged`: there the centre's stem is read at its
   * host on the earth plate, here it travels on with the host's when the plate
   * turns, so the palace the host's stem comes to holds two. Absent under
   * `centreStem: centre`, which leaves it in the fifth, and on the flown plate,
   * where nothing lodges.
   */
  heavenLodged?: Stem;
}

export interface QimenChart {
  /** The instant, its pillars and everything they were derived from. */
  moment: Moment;
  ju: Ju;
  /** The instrument concealing 甲 for the hour's decade (符首). */
  instrument: Stem;
  /** The hour's stem, or the instrument standing in for it when it is 甲. */
  hourStem: Stem;
  /**
   * The chief and its palace (值符). The palace is the fifth only under
   * `centreTravel: travel`; under `stay` it is where the star plate carries
   * the star, which is the seat a reader can find it at.
   */
  chief: { star: Star; palace: Palace };
  /** The chief gate and where it came to rest (值使). `centreTravel` again. */
  chiefGate: { gate: Gate; palace: Palace };
  /** The nine palaces, in Luoshu order. */
  palaces: PalaceContents[];
  /** The element the season belongs to, which the strengths are read against. */
  season: Element;
  /** The post horse of the day and of the hour (驛馬), and where each falls. */
  horses: Horse[];
  /** The configurations the chart has fallen into. Facts, never verdicts. */
  patterns: Pattern[];
  /** The options this chart was cast with. A saved chart must reproduce. */
  options: ChartOptions;
}

/**
 * Casts a Qi Men chart for a moment.
 *
 * The order is forced by what depends on what:
 *
 * 1. The term and the yuan fix the dun and the ju number.
 * 2. The ju alone fixes the earth plate — nine stems, one to a palace.
 * 3. The hour's decade names the instrument concealing 甲, and the palace that
 *    instrument occupies names the chief and the chief gate.
 * 4. The heaven plate turns until the instrument stands over the hour's stem,
 *    carrying the nine stars with it.
 * 5. The gates do not turn but fly, counting through the Luoshu numbers.
 * 6. The spirits follow the chief, clockwise or not according to the dun,
 *    from the seat `spiritSeat` gives them.
 *
 * Nothing here is interpreted. Which gate stands over which palace is a fact
 * about the arrangement; whether that is a good thing to know belongs to
 * whoever reads it.
 */
export function computeQimenChart(moment: Moment, options: ChartOptions): QimenChart {
  // The options carry every school divergence from day one, which means some
  // values exist in the type before they exist in the engine. Asking for one
  // of those is an error, exactly as it is for the method: a chart cast under
  // a silently substituted option looks right and is not. Which values those
  // are is `CHART_PARAMETERS`'s to say — the lodging in particular decides
  // which palace the chief and the chief gate are read from, so its two
  // values are two different charts and neither may stand in for the other.
  requireImplemented(
    CHART_PARAMETERS,
    options,
    'plate',
    'gateSeats',
    'spiritRing',
    'system',
    'centreLodging',
    'earthPlate',
    'spirits',
    'spiritSeat',
    'spiritPhase',
    'strengths',
    'earth',
    'centreTravel',
    'centreStem',
    'dingTomb',
    'yiTomb',
    'menpo',
    'deshi',
    'stemPairs',
    // The day board's, which this one does not read: a value nobody computes
    // is refused wherever it is asked, and never only where it would bite.
    'dayGates',
    'dayDun',
    'dayRest',
    'xishenHour',
  );
  // A family is a board of its own, and this one is the hour's: a day board
  // has no plate of stems for anything below to stand on. `computeDayChart`.
  if (options.system !== 'shijia') {
    throw new ChartError('OPTION_NOT_IMPLEMENTED', {
      option: 'system',
      value: options.system,
      implemented: 'shijia',
    });
  }

  const ju = determineJu(moment, options);
  const hourGanzhi = moment.pillars.hour;

  // One plate a 元, the six 儀 pinned to the six 甲 — or one a decade, 六戊還原:
  // 「如陽遁一局第二旬首甲戌在坤二宮，即從坤二上起甲，逆宮而佈」. The decade's
  // plate is the ordinary layout begun from the palace its 甲 stands in on the
  // 元's, so 甲 is concealed under 戊 in every decade and the chief star and
  // gate are the ones the 元's plate gives. 「仍照常例，惟不分貼六儀耳」.
  const ofTheYuan = earthPlate(ju.yang, ju.number);
  const pinned = decadeInstrument(hourGanzhi);
  const byDecade = options.earthPlate === 'xun';
  const earth = byDecade ? earthPlate(ju.yang, palaceOf(ofTheYuan, pinned)) : ofTheYuan;
  const instrument = byDecade ? (STEMS.find((stem) => stem.id === 'wu') as Stem) : pinned;

  // Where the centre lodges, which every ring below reads the centre at.
  const host = centreHost(options.centreLodging, ju.yang, ju.term.id);
  // 甲 never appears on a plate: where the hour's stem is 甲, the instrument
  // concealing it stands in. That is what 遁甲 names.
  const hourStem = hourGanzhi.stem.id === 'jia' ? instrument : hourGanzhi.stem;

  // Turned round the ring of eight, the centre left where it is; flown
  // through all nine as the 折衷 has it, the gates still turned below; or the
  // earth plate carried whole as the 法竅 has it, the gates carried too.
  const carried = options.plate === 'fei';
  const flown =
    options.plate === 'xingfei'
      ? flownPlates(earth, instrument, hourStem, ju.yang)
      : carried
        ? carriedPlates(earth, instrument, hourStem)
        : undefined;
  const heaven = flown?.heaven ?? heavenPlate(earth, instrument, hourStem, host);
  const stars = flown?.stars ?? starPlate(earth, instrument, hourStem, host);

  // 「此云天芮帶到」: under `centreStem: host` the centre's stem goes where the
  // host's does. Nothing lodges on the flown plate, so nothing rides there.
  const rides =
    options.centreStem === 'host' && flown === undefined
      ? hostLanding(earth, instrument, hourStem, host)
      : undefined;

  const chief = chiefStar(earth, instrument);
  // Where 值符隨時干 and 值使隨時支 send the pair, before the centre is
  // decided: the palace of the hour's stem, and the palace the gate's count
  // falls on. Either can be the fifth, which is the whole of `centreTravel`.
  const chiefLanding = palaceOf(earth, hourStem);

  // Under 飛盤 the gates have eight seats or nine. Over eight the count never
  // stands in the centre, so its landing is its seat; over nine the centre is
  // one of the seats, and nothing lodges.
  const ninefoldGates = carried && options.gateSeats === 'nine';
  const ninefoldSpirits = carried && options.spiritRing === 'nine';
  const gate = ninefoldGates ? ninefoldChiefGate(earth, instrument) : chiefGate(earth, instrument, host);
  const gateLanding = ninefoldGates
    ? ninefoldGatePalace(earth, instrument, hourGanzhi, ju.yang)
    : carried
      ? carriedGatePalace(earth, instrument, hourGanzhi, ju.yang, host)
      : chiefGatePalace(earth, instrument, hourGanzhi, ju.yang);
  // The eight gates ring from the lodged seat whatever the option says, and so
  // do the spirits, which lodge inside `spiritPlate`. Neither ring has a place
  // for the centre: what `centreTravel` moves is where the pair is *reported*,
  // never where the other seven stand.
  const gates = ninefoldGates
    ? ninefoldGatePlate(gate, gateLanding)
    : carried
      ? carriedGatePlate(gate, gateLanding)
      : gatePlate(gate, lodge(gateLanding, host));
  // 「如遇己庚辛壬癸五時為陰者，看地盤直符坐何宮，即於何宮起直符」: under
  // `spiritSeat: yinshi` the ring starts from the instrument's palace on the
  // earth plate at a 己 to 癸 hour, and at any hour the heaven-plate 值符
  // lands in the centre. By the index and not by `yang`, which makes 庚 and
  // 壬 yang stems: the commentary's yin hours are the five after 戊.
  const fromEarth =
    options.spiritSeat === 'yinshi' && (hourGanzhi.stem.index >= 5 || chiefLanding === 5);
  const spiritSeat = fromEarth ? palaceOf(earth, instrument) : chiefLanding;
  const spirits = ninefoldSpirits
    ? ninefoldSpiritPlate(spiritSeat, ju.yang, options.spirits)
    : spiritPlate(spiritSeat, ju.yang, options.spirits, host);

  // 「行活局，符使不必寄於二，徑排入中宮」 — on the turning board the 符 and the
  // 使 need not lodge at 坤二 but go into the fifth palace itself. The clause
  // is the parameter: 「不必寄於二」 presupposes that lodging there is the
  // other answer, and 《御定奇門寶鑑》 gives it — 「甲辰在中宮，寄於坤二」.
  //
  // It is stated of the pair alone. The same leaf lodges the *star* in the
  // same breath — 其星寄 — so no plate moves under either value, and
  // 「二五同宮，其志不同」 is the designation and the rendering coming apart on
  // purpose. A chart under `stay` reads 值符 天禽 → 坤二, which is the second
  // print's own sentence; under `travel` 天禽 goes to the hour's palace, which
  // is the first's.
  const travels = options.centreTravel === 'travel';
  // A flown 值符 that lands on the centre stands there: it is a star among nine
  // and the centre is one of its palaces, so there is nothing to lodge.
  const chiefPalace = palace(
    travels || flown !== undefined ? chiefLanding : lodge(chiefLanding, host),
  );
  const gatePalace = palace(travels || ninefoldGates ? gateLanding : lodge(gateLanding, host));

  // Read off the moment's closing 節 only where the reading asks for it.
  const season = seasonAt(
    moment.pillars.month.branch,
    options.earth,
    () => moment.jieEnd.julianDayUT - moment.julianDayUT,
  );

  const palaces = PALACES.map((current): PalaceContents => {
    const star = stars[current.number] as Star;
    // A star and a gate take the element of the palace they belong to at
    // rest, so nothing extra has to be stored to weigh them — against the
    // season, which is the strength, or against the ground they have come to
    // stand on, which is the relation.
    const starElement = palace(star.home).element;
    const contents: PalaceContents = {
      palace: current,
      earth: earth[current.number] as Stem,
      heaven: heaven[current.number] as Stem,
      star,
      starStrength: strengthOf(starElement, season),
      starRelation: relationOf(starElement, current.element),
    };
    const gateHere = gates[current.number];
    const spiritHere = spirits[current.number];
    if (gateHere) {
      const gateElement = palace(gateHere.home).element;
      contents.gate = gateHere;
      contents.gateStrength = strengthOf(gateElement, season);
      contents.gateRelation = relationOf(gateElement, current.element);
      // The gate's home trigram above, this palace's below. Read off the same
      // `home` the element and the relation above are read off, so the three
      // can never disagree about which trigram the gate is of.
      // 中 has no trigram of its own, so it makes no figure.
      const figure = gateHere.home === 5 ? undefined : hexagramOfSeats(gateHere.home, current.number);
      if (figure) contents.hexagram = figure;
    }
    if (spiritHere) contents.spirit = spiritHere;
    // Read off `lodge` rather than off the constant, so that the palace named
    // here and the palace the chief gate is read at can never come apart.
    // Under nine gates and nine spirits nothing is read at a host: 「何必寄宮艮坤矣」.
    if (current.number !== 5 && host === current.number && !(ninefoldGates && ninefoldSpirits)) {
      contents.lodged = earth[5] as Stem;
    }
    if (rides === current.number) contents.heavenLodged = earth[5] as Stem;
    return contents;
  });

  const patterns = findPatterns({
    earth,
    heaven,
    stars,
    gates,
    dayStem: moment.pillars.day.stem,
    hourGanzhi,
    dingTomb: options.dingTomb,
    yiTomb: options.yiTomb,
    menpo: options.menpo,
    deshi: options.deshi,
    chiefGateAt: lodge(gateLanding, host),
    decade: pinned,
    chiefAt: chiefPalace.number,
    stemPairs: options.stemPairs,
    ...(rides === undefined ? {} : { carried: { palace: rides, stem: earth[5] as Stem } }),
  });

  return {
    moment,
    ju,
    instrument,
    hourStem,
    chief: { star: chief, palace: chiefPalace },
    chiefGate: { gate, palace: gatePalace },
    palaces,
    season,
    // Both, and in the order the pillars are recited. Which of the two bears
    // on a question is not a thing this knows — see `horse.ts`.
    horses: [
      horseOf('day', moment.pillars.day.branch),
      horseOf('hour', hourGanzhi.branch),
    ],
    patterns,
    options,
  };
}

export { hexagramOf, hexagramOfSeats, type Hexagram, type Trigram } from './hexagram.js';
export { determineJu, YUAN_HANZI, YUAN_PINYIN, type Ju, type Yuan } from './ju.js';
export {
  PATTERN_IDS,
  STEM_PAIR_IDS,
  VALENCE_IDS,
  findPatterns,
  opposite,
  patternName,
  stemPairIds,
  unmetHour,
  valenceOf,
  type Pattern,
  type PatternId,
  type Valence,
  type ValenceId,
} from './patterns.js';
export { horseBranch, horseOf, type Horse } from './horse.js';
export {
  LENS_LAYERS,
  LENS_RELATION_IDS,
  DAY_LAYERS,
  DAY_LENS_LAYERS,
  dayLens,
  LINKS,
  QIMEN_LAYERS,
  qimenLens,
  wuhePartner,
  type LensLayer,
  type LinkId,
  type LinkName,
  type DayLens,
  type QimenLayer,
  type QimenLens,
} from './lens.js';
export {
  RELATION_IDS,
  relationOf,
  type Relation,
  type RelationId,
} from './relation.js';
export {
  seasonElement,
  strengthOf,
  type Strength,
  type StrengthId,
} from './strength.js';
export {
  CENTRE_HOST,
  centreHost,
  DIRECTIONS,
  FLIGHT_ASCENDING,
  FLIGHT_DESCENDING,
  PALACES,
  RING_CLOCKWISE,
  RING_COUNTERCLOCKWISE,
  branchesOf,
  lodge,
  orbitFrom,
  palace,
  palaceOfBranch,
  step,
  type ByPalace,
  type Direction,
  type Palace,
  type PalaceId,
} from './palaces.js';
export {
  ALL_GATES,
  TAICHANG,
  spiritRing,
  GATES,
  SPIRITS_YANG,
  SPIRITS_YIN,
  SPIRIT_IDS,
  STARS,
  earthPlate,
  palaceOf,
  type Gate,
  type GateId,
  type Spirit,
  type SpiritId,
  type Star,
  type StarId,
} from './plates.js';
