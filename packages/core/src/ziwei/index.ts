import {
  BRANCHES,
  STEMS,
  decade,
  ganzhiFrom,
  yearGanzhi,
  type Branch,
  type BranchId,
  type Ganzhi,
  type Stem,
} from '../ganzhi.js';
import { ZIWEI_PARAMETERS, requireImplemented } from '../parameters.js';
import type { Moment } from '../pillars.js';
import type { Element } from '../types.js';
import { nayin, type Nayin } from '../bazi/nayin.js';
import type { Gender } from '../bazi/luck.js';
import { TWELVE_STAGES, type TwelveStage } from '../bazi/hidden-stems.js';
import {
  JIELAN_PALACE_PHASE,
  BODY_MASTER,
  BRIGHTNESS,
  CHANGSHENG_START,
  HUOLING,
  JIELU,
  KUIYUE,
  LIFE_MASTER,
  LUCUN,
  SIHUA_READINGS,
  sihuaTable,
  TIANMA,
  XIAOXIAN_START,
  YIN_STEM,
  ZIWEI_BY_DAY,
} from './tables.js';
import {
  BOSHI_GODS,
  BRIGHTNESSES,
  BUREAUS,
  TRANSFORMS,
  ZIWEI_HOUSES,
  star,
  type BoshiGod,
  type Brightness,
  type Bureau,
  type Transform,
  type ZiweiHouse,
  type ZiweiStar,
  type ZiweiStarId,
} from './stars.js';

export * from './stars.js';
export {
  BRIGHTNESS,
  KUIYUE,
  JIELAN_PALACE_PHASE,
  LUCUN,
  SIHUA,
  SIHUA_TIANXIANG,
  SIHUA_ZUOFU,
  TIANMA,
  ZIWEI_BY_DAY,
  sihuaTable,
} from './tables.js';

export interface ZiweiOptions {
  /**
   * Needed for everything the tradition walks in a direction: the 大限, the
   * 小限, the ring of 長生 and the ring of 博士 all read it together with the
   * polarity of the year. Omit it and the seats are still complete; only
   * those four are left out, exactly as `computeBazi` leaves out its cycles.
   */
  gender?: Gender;
  /**
   * What a birth in an intercalary month counts as.
   *
   * `following` is the text: 「又若閏正月生者要在二月內起安身命，凡有閏月
   * 俱要依此為例」 — a leap month is reckoned as the month after it, and the
   * closing clause generalises it to every month-counted placement, which is
   * why 左輔, 右弼, 天刑 and 天姚 follow the same adjusted month. The other
   * two values name what other schools do — count it as the month it repeats,
   * or split it at the middle of the month — and neither is in this book.
   */
  leapMonth: 'following' | 'current' | 'split';
  /**
   * Which table of the four transformations.
   *
   * `quanshu` is 《紫微斗數全書》's own, which both editions and the Ming
   * recension carry. `zuofu` is that table with 壬's 科 moved to 左輔, which
   * is where the 中州派 manual and 《紫微斗數 北派》 both part from it — one
   * cell, which is the whole of what the shelf attests and enough to owe a
   * value: it changes what the board shows, and two practitioners hold
   * opposite sides of it.
   *
   * The tables that differ at 戊 and 庚 belong to lineages nobody here has
   * read, and a lineage nobody has read is not a value — the `tongzong`
   * precedent, which is about a text and not about the size of a divergence.
   */
  sihua: 'quanshu' | 'zuofu' | 'tianxiang';
  /**
   * How 火星 and 鈴星 are placed.
   *
   * `fixed` is all 卷二 states: a seat apiece from the triplicity of the
   * birth year, with the hour nowhere in the verse. `hour` names the
   * practice of counting on from those seats by the birth hour, which one
   * modern manual on the shelf prints whole. The two agree on the seats and
   * part on the count.
   * See `docs/sources.md`.
   */
  huoling: 'fixed' | 'hour';
  /**
   * Where the first decade of the 大限 falls.
   *
   * `adjacent` is 《紫微斗數全書》, in both copies verbatim: 「陽男陰女從命前
   * 一宮起順行 是父母宮。陰男陽女從命後一宮起逆行 是兄弟宮」 — the run opens
   * in the palace *beside* the 命宮, never in it. `ming` is 《紫微斗數捷覽》
   * (1581): 「凡命俱以命宮爲主，假如陽男陰女命立子宮，屬金四局，即在子宮起
   * 四歲，順行，丑宮爲十四，每十年過一宮」 — the run opens in the 命宮 itself.
   * The two agree on the age the first decade opens at and on the direction,
   * and part by one palace along the whole run.
   */
  daxian: 'adjacent' | 'ming';
  /**
   * Which way the ring of 長生 is walked from the seat of the bureau.
   *
   * `gender` is 《紫微斗數全書》 as it states it, 「男命順數、女命逆數」: a man
   * forward and a woman back, whatever the year. `polarity` is 《紫微斗數捷覽》
   * (1581), 「陽男陰女順行…如陰男陽女，逆行」, worked both ways. The two agree
   * for a birth in a yang year and walk opposite ways for one in a yin year.
   * The charts the Ming block of the 《全書》 draws follow the second, against
   * the block's own sentence. See `docs/sources.md` § "The 114 charts of
   * 卷之六, and what the 捷覽 states for the same seats".
   */
  changsheng: 'gender' | 'polarity';
  /**
   * Which phase of the five each palace has: what a star's phase is read
   * against where it fell, and what the drawing tints the cell by.
   *
   * `branch` gives a palace its branch's. The 《全書》 works one palace and no
   * more, 「在寅宮，乃木鄉」, and the other eleven are that case carried on, so
   * no text holds the value. `jielan` is the table 《紫微斗數捷覽》 states whole:
   * 「寅卯辰屬木，巳申屬土，午未屬火，酉戌屬金，亥子丑屬水，宮分各有所屬」. The two
   * part at six palaces and agree at 寅. No star moves under either.
   */
  palacePhase: 'branch' | 'jielan';
  /**
   * Which reckoning gives the year its stem and branch.
   *
   * The board counts its month and its day on the lunar calendar, so
   * `chunjie` — the year that opened at 正月初一 — is the reckoning coherent
   * with the rest of it, and it is the default here for that reason. The
   * book says nothing either way, which is precisely why this is a parameter
   * and not a silence: the year stem carries the 四化, 祿存, 天魁 and 天鉞,
   * so a birth in the weeks between 正月初一 and 立春 lays out two different
   * boards and only one of them can be printed.
   */
  yearBoundary: 'lichun' | 'chunjie';
}

export const DEFAULT_ZIWEI_OPTIONS: ZiweiOptions = Object.freeze({
  leapMonth: 'following',
  sihua: 'quanshu',
  huoling: 'fixed',
  daxian: 'adjacent',
  changsheng: 'gender',
  palacePhase: 'branch',
  yearBoundary: 'chunjie',
});

/** A star in the seat it was counted into. */
export interface ZiweiSeat {
  star: ZiweiStar;
  /**
   * The grade the table of 卷二 gives this star in this branch, where it
   * grades it at all. Twenty-one stars have one; the rest are `null`, which
   * says the book is silent and not that the seat is poor.
   */
  brightness: Brightness | null;
  /** The transformation the birth year's stem works on it, if any. */
  transform: Transform | null;
  /**
   * Whether this is a seat the declared tables disagree about.
   *
   * True on both sides of a divergence and not on the one that was moved:
   * under `quanshu` it is 天府 that carries a contested 科 at 壬, under
   * `zuofu` it is 左輔, and a mark that appeared only on the second would be
   * this engine calling its own default the plain reading. What it says is
   * that a school is standing here — `docs/parameters.md` § "A declared
   * default is not a hidden school" — and it is absent on every board whose
   * year stem no table parts over, which is nine stems in ten.
   */
  contested?: boolean;
}

export interface ZiweiPalace {
  /** Which of the twelve seats this is, 命宮 first. */
  house: ZiweiHouse;
  branch: Branch;
  /** The palace's phase, as `palacePhase` says: its 鄉, the country a star fell in. */
  element: Element;
  /** The palace's own stem, from 五虎遁 on the year stem. */
  stem: Stem;
  stars: ZiweiSeat[];
  /** True where the 身宮 fell — it always shares a palace with another seat. */
  body: boolean;
  /** Where this palace stands in the ring of 長生. Absent without a gender. */
  changsheng: TwelveStage | null;
  /** Which of the 博士十二神 stands here. Absent without a gender. */
  boshi: BoshiGod | null;
  /** The decade of the 大限 this palace holds. Absent without a gender. */
  majorLimit: { from: number; to: number } | null;
  /**
   * The age, one to twelve, at which the 小限 first reaches this palace;
   * every twelfth year after it returns. Absent without a gender.
   */
  minorLimitAge: number | null;
  /** The years of the 童限 that fall here, of the six the verse names. */
  childLimit: number[];
}

export interface ZiweiBoard {
  /** The lunar date the board is counted on, as the calendar gave it. */
  lunar: { year: number; month: number; leap: boolean; day: number };
  /** The month actually counted, after the leap-month rule. */
  countedMonth: number;
  hourBranch: Branch;
  /** The year pillar, reckoned as `yearBoundary` says. */
  yearPillar: Ganzhi;
  /** The stem-branch of the 命宮, whose 納音 cut the bureau. */
  minggongPillar: Ganzhi;
  nayin: Nayin;
  bureau: Bureau;
  /** The twelve, 命宮 first, laid 逆 against the branches. */
  palaces: ZiweiPalace[];
  /** The branch the 身宮 fell on. */
  bodyBranch: Branch;
  /** 命主, by the branch of the 命宮. */
  lifeMaster: ZiweiStar;
  /** 身主, by the branch of the birth year. */
  bodyMaster: ZiweiStar;
  options: ZiweiOptions;
}

const step = (index: number, by: number): number => (((index + by) % 12) + 12) % 12;

const BUREAU_OF: Record<Element, Bureau['id']> = {
  shui: 'shuierju',
  mu: 'musanju',
  jin: 'jinsiju',
  tu: 'tuwuju',
  huo: 'huoliuju',
};

/**
 * A 紫微斗數 board, laid on a birth.
 *
 * **Nothing on this board is in the sky.** The whole of it is counting: from
 * the month and the hour to a 命宮, from the 命宮's 納音 to a bureau, from
 * the bureau and the day of the lunar month to 紫微, and from 紫微 to
 * everything else. No ephemeris is consulted at any point — what the instant
 * supplies is a lunar date, an hour branch and a year pillar, and the rest is
 * arithmetic the text states in verses.
 *
 * It reports where the seats fall and what the book grades them. It does not
 * say what a seat means, which palace matters, or how a life goes: 卷一's fu
 * poems and 卷二's per-palace readings are prose-verdict doctrine, and they
 * stay in the book.
 */
export function computeZiwei(moment: Moment, options: ZiweiOptions): ZiweiBoard {
  requireImplemented(
    ZIWEI_PARAMETERS,
    options,
    'leapMonth',
    'sihua',
    'huoling',
    'daxian',
    'changsheng',
    'palacePhase',
    'yearBoundary',
  );

  const lunar = moment.lunar;
  const yearPillar =
    options.yearBoundary === 'chunjie' ? yearGanzhi(lunar.year) : moment.pillars.year;
  const yearStem = yearPillar.stem;
  const yearBranch = yearPillar.branch;
  const hour = moment.hourBranch;

  // 「又若閏正月生者要在二月內起安身命，凡有閏月俱要依此為例」.
  const countedMonth = lunar.month + (lunar.leap ? 1 : 0);

  // 「大抵人命俱從寅上起正月，順數至本生月止，又自人生月起子時逆至本生時
  // 安命，順至本生時安身。」
  const monthSeat = step(BRANCHES[2].index, countedMonth - 1);
  const mingIndex = step(monthSeat, -hour.index);
  const bodyIndex = step(monthSeat, hour.index);

  // 起五行寅例: the year stem puts a stem on 寅, and the rest follow the ring.
  const yinStem = STEMS.find((s) => s.id === YIN_STEM[yearStem.id])!;
  // The stems are dealt out walking the ring forward from 寅, so the count
  // is taken mod twelve *before* it is taken mod ten: 子 is ten steps along
  // and not two steps back. The two are the same number of branches and
  // different stems, and the difference lands on the 納音 that cuts the
  // bureau — which is to say on every star that hangs off 紫微.
  const stemAt = (branchIndex: number): Stem =>
    STEMS[(yinStem.index + (((branchIndex - 2) % 12) + 12) % 12) % 10] as Stem;

  const minggongPillar = ganzhiFrom(stemAt(mingIndex).index, mingIndex);
  const image = nayin(minggongPillar);
  const bureau = BUREAUS.find((b) => b.id === BUREAU_OF[image.element])!;

  const seats = new Map<number, ZiweiSeat[]>();
  const place = (id: ZiweiStarId, branchIndex: number): void => {
    const list = seats.get(branchIndex) ?? [];
    list.push({ star: star(id), brightness: null, transform: null });
    seats.set(branchIndex, list);
  };

  // 紫微 by bureau and by the day of the lunar month, then the thirteen that
  // hang off it — 「紫微天機逆行旁，隔一陽武天同當，又隔二位廉貞地，空三復見
  // 紫微郎」 and 「天府太陰與貪狼，巨門天相及天梁，七殺空三破軍位」.
  const ziweiBranchId = ZIWEI_BY_DAY[bureau.id][lunar.day - 1];
  const ziweiIndex = BRANCHES.findIndex((b) => b.id === ziweiBranchId);
  place('ziwei', ziweiIndex);
  place('tianji', step(ziweiIndex, -1));
  place('taiyang', step(ziweiIndex, -3));
  place('wuqu', step(ziweiIndex, -4));
  place('tiantong', step(ziweiIndex, -5));
  place('lianzhen', step(ziweiIndex, -8));

  // 「天府惟寅申二宮紫府同宮，餘宮俱各填協作對如紫居丑則府居卯矣」 — the
  // reflection that fixes 寅 and 申, which is what the caption describes.
  const tianfuIndex = step(4 - ziweiIndex, 0);
  place('tianfu', tianfuIndex);
  place('taiyin', step(tianfuIndex, 1));
  place('tanlang', step(tianfuIndex, 2));
  place('jumen', step(tianfuIndex, 3));
  place('tianxiang', step(tianfuIndex, 4));
  place('tianliang', step(tianfuIndex, 5));
  place('qisha', step(tianfuIndex, 6));
  place('pojun', step(tianfuIndex, 10));

  // 昌曲 by the hour, 輔弼 by the month.
  place('wenchang', step(10, -hour.index));
  place('wenqu', step(4, hour.index));
  const zuofuIndex = step(4, countedMonth - 1);
  const youbiIndex = step(10, -(countedMonth - 1));
  place('zuofu', zuofuIndex);
  place('youbi', youbiIndex);

  // 魁鉞, 天馬, 祿存 with 羊陀 about it, 火鈴 — all off the year.
  const [kui, yue] = KUIYUE[yearStem.id];
  place('tiankui', BRANCHES.findIndex((b) => b.id === kui));
  place('tianyue', BRANCHES.findIndex((b) => b.id === yue));
  place('tianma', BRANCHES.findIndex((b) => b.id === TIANMA[yearBranch.id]));
  const lucunIndex = BRANCHES.findIndex((b) => b.id === LUCUN[yearStem.id]);
  place('lucun', lucunIndex);
  place('qingyang', step(lucunIndex, 1));
  place('tuoluo', step(lucunIndex, -1));
  // `fixed`: the seat, which is all 卷二 states. `hour`: 「由卯宮起子時，順行
  // 一宮加一時辰，……數到生時之宮位安火星」 — the seat is where the 子 hour
  // stands and both stars are counted forward from it, one palace an hour.
  const [huo, ling] = HUOLING[yearBranch.id];
  const counted = options.huoling === 'hour' ? hour.index : 0;
  place('huoxing', step(BRANCHES.findIndex((b) => b.id === huo), counted));
  place('lingxing', step(BRANCHES.findIndex((b) => b.id === ling), counted));

  // 「亥上起子順安劫，逆向便是天空鄉」.
  place('dijie', step(11, hour.index));
  place('tiankong', step(11, -hour.index));

  // 天傷 and 天使 are anchored by palace and not by branch: the verse counts
  // six either way, and the prose beside it settles which six —
  // 「天傷安在奴僕宮，天使安在疾厄宮」.
  place('tianshang', step(mingIndex, -7));
  place('tianshi', step(mingIndex, -5));

  // The only two placements 《全書》 shares with the 十八飛星 transmission, and
  // across that gap the two agree word for word. Every other quantity on this
  // board rests on one lineage; these rest on two that agree about nothing
  // else. Do not "tidy" them — see docs/sources.md.
  place('tianxing', step(9, countedMonth - 1));
  place('tianyao', step(1, countedMonth - 1));
  place('santai', step(zuofuIndex, lunar.day - 1));
  place('bazuo', step(youbiIndex, -(lunar.day - 1)));

  // 「天哭天虛起午宮。午宮起子兩分蹤。哭逆巳兮虛順未。」
  place('tianku', step(6, -yearBranch.index));
  place('tianxu', step(6, yearBranch.index));
  // 「龍池子順辰，鳳閣子戌逆。」
  place('longchi', step(4, yearBranch.index));
  place('fengge', step(10, -yearBranch.index));
  place('taifu', step(6, hour.index));
  place('fenggao', step(2, hour.index));
  // 「卯上起子逆數之，數到當生太歲支，坐守此宮紅鸞位，對宮天喜不差移。」
  const hongluanIndex = step(3, -yearBranch.index);
  place('hongluan', hongluanIndex);
  place('tianxi', step(hongluanIndex, 6));
  place('jieshen', step(10, -yearBranch.index));

  for (const branchId of JIELU[yearStem.id]) {
    place('jielukongwang', BRANCHES.findIndex((b) => b.id === branchId));
  }
  // The year this board counts from, as for every year-branch star above: under
  // `lichun` a birth between 立春 and 正月初一 takes its 旬 from the new year.
  for (const branch of decade(yearPillar).empty) {
    place('xunzhongkongwang', branch.index);
  }

  // 四化: the birth year's stem transforms four of the stars already seated.
  const transforms = sihuaTable(options.sihua)[yearStem.id];
  // And which of the four the declared tables part over at this stem, derived
  // from the tables themselves so that one landing later marks its own cells.
  // Both sides carry the mark: under `quanshu` it is 天府 that holds a
  // contested 科 at 壬 and under `zuofu` it is 左輔, and a mark on the second
  // alone would be this engine calling its own default the plain reading.
  const contested = new Set(
    transforms.filter((starId, at) =>
      SIHUA_READINGS.some((reading) => sihuaTable(reading)[yearStem.id][at] !== starId),
    ),
  );
  for (const [n, starId] of transforms.entries()) {
    for (const list of seats.values()) {
      for (const seat of list) {
        if (seat.star.id === starId) {
          seat.transform = TRANSFORMS[n];
          if (contested.has(starId)) seat.contested = true;
        }
      }
    }
  }

  // The four quantities that need a gender, and the polarity they read it
  // against: 陽男陰女 one way, 陰男陽女 the other.
  const gender = options.gender;
  const yang = yearStem.yang;
  const yangManYinWoman = gender ? (gender === 'male') === yang : null;
  const forwardByGender = gender ? gender === 'male' : null;

  const changshengStart = BRANCHES.findIndex(
    (b) => b.id === CHANGSHENG_START[bureau.id],
  );
  const xiaoxianStart = BRANCHES.findIndex(
    (b) => b.id === XIAOXIAN_START[yearBranch.id],
  );

  const changshengAt = new Map<number, TwelveStage>();
  const boshiAt = new Map<number, BoshiGod>();
  const limitAt = new Map<number, { from: number; to: number }>();
  const minorAt = new Map<number, number>();
  if (gender) {
    // `gender`: 「男命順數、女命逆數」. `polarity`: 「陽男陰女順行…如陰男陽女，逆行」.
    const forward = options.changsheng === 'polarity' ? yangManYinWoman : forwardByGender;
    for (const [n, stage] of TWELVE_STAGES.entries()) {
      changshengAt.set(step(changshengStart, forward ? n : -n), stage);
    }
    // 「陽男陰女順推輪，陰男陽女逆流行」, walking from 祿存.
    for (const [n, god] of BOSHI_GODS.entries()) {
      boshiAt.set(step(lucunIndex, yangManYinWoman ? n : -n), god);
    }
    // `adjacent`: 「陽男陰女從命前一宮起順行 是父母宮。陰男陽女從命後一宮起
    // 逆行 是兄弟宮」. `ming`: 「凡命俱以命宮爲主…即在子宮起四歲」, the 捷覽's.
    // One rule for the age and the direction; the palace it opens in is the
    // whole of what the two part over.
    const first =
      options.daxian === 'ming' ? mingIndex : step(mingIndex, yangManYinWoman ? 1 : -1);
    for (let n = 0; n < 12; n += 1) {
      const from = bureau.number + n * 10;
      limitAt.set(step(first, yangManYinWoman ? n : -n), { from, to: from + 9 });
    }
    // 「不論陰陽男俱順數不論陰陽女俱逆數」, age one at the branch the year's
    // triplicity names.
    for (let n = 0; n < 12; n += 1) {
      minorAt.set(step(xiaoxianStart, forwardByGender ? n : -n), n + 1);
    }
  }

  // 「一命二財三疾厄，四妻五福六官祿」 — six ages on six named palaces.
  const CHILD: Record<number, number> = { 0: 1, 4: 2, 5: 3, 2: 4, 10: 5, 8: 6 };

  const palaces: ZiweiPalace[] = ZIWEI_HOUSES.map((house, position) => {
    // 「男女俱從逆轉切忌莫順去」.
    const branchIndex = step(mingIndex, -position);
    const branch = BRANCHES[branchIndex];
    const stars = (seats.get(branchIndex) ?? []).map((seat) => ({
      ...seat,
      brightness: brightnessOf(seat.star.id, branch.id),
    }));
    return {
      house,
      branch,
      element: options.palacePhase === 'jielan' ? JIELAN_PALACE_PHASE[branch.id] : branch.element,
      stem: stemAt(branchIndex),
      stars,
      body: branchIndex === bodyIndex,
      changsheng: changshengAt.get(branchIndex) ?? null,
      boshi: boshiAt.get(branchIndex) ?? null,
      majorLimit: limitAt.get(branchIndex) ?? null,
      minorLimitAge: minorAt.get(branchIndex) ?? null,
      childLimit: CHILD[position] ? [CHILD[position]] : [],
    };
  });

  return {
    lunar: { year: lunar.year, month: lunar.month, leap: lunar.leap, day: lunar.day },
    countedMonth,
    hourBranch: hour,
    yearPillar,
    minggongPillar,
    nayin: image,
    bureau,
    palaces,
    bodyBranch: BRANCHES[bodyIndex],
    lifeMaster: star(LIFE_MASTER[BRANCHES[mingIndex].id]),
    bodyMaster: star(BODY_MASTER[yearBranch.id]),
    options,
  };
}

function brightnessOf(id: ZiweiStarId, branch: BranchId): Brightness | null {
  const grade = BRIGHTNESS[id]?.[branch];
  return grade ? BRIGHTNESSES.find((b) => b.id === grade)! : null;
}
