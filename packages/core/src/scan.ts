import {
  computeQimenChart,
  type Direction,
  type GateId,
  type PalaceContents,
  type PatternId,
  type QimenChart,
  type SpiritId,
  type StarId,
  type StrengthId,
} from './dunjia/index.js';
import { computeDayChart, type DayChart, type DayStarId } from './dunjia/rijia.js';
import { ChartError } from './errors.js';
import type { EphemerisContext } from './ephemeris.js';
import { almanacAt, roadCutOff, type Almanac } from './almanac.js';
import { palaceOfBranch } from './dunjia/palaces.js';
import { decadeInstrument } from './dunjia/plates.js';
import type { Ganzhi, StemId } from './ganzhi.js';
import { calendarDayNumber } from './lunar.js';
import { resolveMoment, type Moment } from './pillars.js';
import { fromJulianDay, resolveTime, type LocalMoment } from './time.js';
import type { ChartOptions, Place } from './types.js';
import { DateTime } from 'luxon';

/**
 * Every chart an interval contains.
 *
 * The engine casts charts for an instant. Choosing a time is the other
 * question — which instants, in a stretch of days, hold which chart — and it
 * is the older of the two: 擇時擇方 is what the art was for long before it was
 * used to answer questions.
 *
 * Nothing here selects, ranks or recommends. A scan reports the charts that
 * stand over an interval and where each one stands; which of them is worth
 * anything is a reading, and readings are not made in this package.
 */

/** A stretch of time over which one chart holds: the hour's, unless it says. */
export interface ScanRun<C = QimenChart> {
  /** When it opens, as local clock time at the place. ISO 8601. */
  start: string;
  /** When the next one opens. Half-open, so runs neither gap nor overlap. */
  end: string;
  /** The chart, cast for the instant the run opens. */
  chart: C;
  /**
   * The pages of the almanac the run stands under.
   *
   * Two where a date turns inside it, the hour of 子 being the usual one: a
   * page belongs to a date reckoned on 120°E, and nothing holds a run to one.
   * A run of days has one, the page of the instant that names it (`at`).
   *
   * Worked out when asked for and not enumerable: only `clearOf` reads it, and
   * a page is far larger than the answer it would travel in.
   */
  readonly pages: readonly Almanac[];
}

/** A stretch of time over which one board of the day holds. */
export interface DayScanRun extends ScanRun<DayChart> {
  /**
   * An instant inside the run, which is what names it: noon where the run has
   * one, and otherwise its middle, to the minute.
   *
   * A day of the sixty opens the evening before, at 子時 and on the Sun's clock,
   * so `start` carries the date before the one a reader means by that day.
   */
  at: string;
}

/**
 * The longest interval that may be scanned at once.
 *
 * A year of double hours is some four thousand charts. The limit is here
 * rather than at a surface because an unbounded loop in a pure function is a
 * trap laid for whoever calls it next; a surface is free to be stricter.
 */
export const MAX_SCAN_DAYS = 366;

/** How finely the interval is walked before a change is looked for, in hours. */
const PROBE_HOURS = 1;

/** The same for boards of the day, which turn once a day and at a term. */
const DAY_PROBE_HOURS = 6;

/** How closely a boundary is then pinned down, in days. */
const TOLERANCE = 1 / 1440;

/** The Julian day of 1970-01-01, midnight UT. */
const UNIX_EPOCH = 2_440_587.5;

/**
 * Walks an interval and reports the charts standing over it.
 *
 * The bounds are half-open, `[from, to)`.
 *
 * **A run is not a double hour**, though it usually is one. Two things can
 * end a run, and only one of them is the hour pillar:
 *
 * - The hour turns over, which under true solar time happens at an instant
 *   the clock does not name — the correction runs to over an hour, and it
 *   drifts through the year with the equation of time.
 * - The yuan turns over. Under 拆補 the ju changes five days into the term,
 *   counted from the instant the term began, and that instant is not
 *   midnight: the third yuan of 處暑 2026 opens on 2 September at 10:18:48,
 *   in the middle of the double hour of 巳. A double hour can therefore open
 *   under one ju and close under the next, and the two halves are different
 *   charts.
 *
 * So the double hours are neither computed nor trusted. The interval is
 * probed at a fixed step, and wherever two probes disagree the boundary
 * between them is bisected to the minute. Probing alone would place that ju
 * change at 11:00 and claim for the preceding run forty-two minutes it does
 * not hold; bisecting costs some seven casts a boundary and says where it
 * really falls.
 */
export function scanCharts(
  from: LocalMoment,
  to: LocalMoment,
  place: Place,
  options: ChartOptions,
  context: EphemerisContext,
): ScanRun[] {
  const page = pagesOf(options, context);
  return walk(from, to, place, options, context, {
    cast: computeQimenChart,
    same: sameChart,
    hours: PROBE_HOURS,
  }).map((run) =>
    // The last minute and not the bound, which is the next run's first.
    withPages(run, () => [page(dayOf(run.start)), page(dayOf(run.end) - TOLERANCE)]),
  );
}

/**
 * Walks an interval and reports the boards of the day standing over it,
 * 日家奇門, under the same bounds.
 *
 * **A run is a day, except where a term falls inside one.** The board is read
 * off the day pillar and the half of the year, and under `dayRest: siqi` off
 * the term too, and a solstice falls at an instant and not at the turn of a
 * day: the day that holds one has two boards, and is two runs.
 *
 * The twelve hours are on each run's board and are nothing a scan asks about.
 */
export function scanDays(
  from: LocalMoment,
  to: LocalMoment,
  place: Place,
  options: ChartOptions,
  context: EphemerisContext,
): DayScanRun[] {
  const page = pagesOf(options, context);
  return walk(from, to, place, options, context, {
    cast: computeDayChart,
    same: sameDay,
    hours: DAY_PROBE_HOURS,
  }).map((run) => {
    const at = insideOf(run, from.timezone);
    return withPages({ ...run, at }, () => [page(dayOf(at))]);
  });
}

/** A run as the walk finds it, before the almanac is laid beside it. */
type Bare<R> = Omit<R, 'pages'>;

function withPages<R extends object>(run: R, read: () => Almanac[]): R & { pages: readonly Almanac[] } {
  let pages: readonly Almanac[] | undefined;
  return Object.defineProperty(run, 'pages', {
    get: () => (pages ??= [...new Set(read())]),
    enumerable: false,
  }) as R & { pages: readonly Almanac[] };
}

/** The page of an instant, laid once a date: an interval asks for each a dozen times. */
function pagesOf(options: ChartOptions, context: EphemerisContext): (julianDay: number) => Almanac {
  const laid = new Map<number, Almanac>();
  return (julianDay) => {
    const date = calendarDayNumber(julianDay);
    const page = laid.get(date) ?? almanacAt(julianDay, options, context);
    laid.set(date, page);
    return page;
  };
}

/** The Julian day of a bound as a run states it. */
const dayOf = (iso: string): number => DateTime.fromISO(iso).toMillis() / 86_400_000 + UNIX_EPOCH;

/** Noon where the run holds one, and its middle where it does not. */
function insideOf(run: Bare<ScanRun<DayChart>>, timezone: string): string {
  const start = DateTime.fromISO(run.start, { zone: timezone });
  const end = DateTime.fromISO(run.end, { zone: timezone });
  const noon = [start, end]
    .map((bound) => bound.startOf('day').set({ hour: 12 }))
    .find((candidate) => candidate >= start && candidate < end);
  const middle = start.plus({ milliseconds: end.diff(start).milliseconds / 2 }).startOf('minute');
  return (noon ?? middle).toISO({ suppressMilliseconds: true, suppressSeconds: true }) as string;
}

/** What a walk needs to know of the board it lays. */
interface Walked<C> {
  cast: (moment: Moment, options: ChartOptions) => C;
  same: (a: C, b: C) => boolean;
  /** The step, in hours. No board may be left and returned to inside one. */
  hours: number;
}

function walk<C>(
  from: LocalMoment,
  to: LocalMoment,
  place: Place,
  options: ChartOptions,
  context: EphemerisContext,
  { cast: lay, same, hours }: Walked<C>,
): Bare<ScanRun<C>>[] {
  const opens = resolveTime(from).time.julianDayUT;
  const closes = resolveTime(to).time.julianDayUT;

  if (closes <= opens) {
    throw new ChartError('EMPTY_INTERVAL', { from: from.date, to: to.date });
  }
  if (closes - opens > MAX_SCAN_DAYS) {
    throw new ChartError('INTERVAL_TOO_LONG', {
      days: Math.ceil(closes - opens),
      maximum: MAX_SCAN_DAYS,
    });
  }

  const zone = from.timezone;
  const cast = (julianDay: number): C =>
    lay(resolveMoment(clockAt(julianDay, zone), place, options, context), options);
  const say = (julianDay: number): string =>
    fromJulianDay(julianDay, zone).toISO({ suppressMilliseconds: true }) as string;

  const step = hours / 24;
  // Counted up front and indexed, never accumulated: a twenty-fourth of a day
  // is not a binary fraction, and adding it round a day leaves the last probe
  // a few nanoseconds short of the closing instant — which is inside the
  // interval by the comparison and outside it by the clock, and shows up as a
  // spurious run of no length.
  const probes = Math.ceil((closes - opens) / step);

  let previous = { julianDay: opens, chart: cast(opens) };
  const runs: Bare<ScanRun<C>>[] = [{ start: say(opens), end: say(closes), chart: previous.chart }];

  for (let i = 1; i <= probes; i++) {
    const julianDay = Math.min(opens + i * step, closes);
    const chart = cast(julianDay);

    // One probe window can hold more than one boundary: a yuan turning in the
    // middle of a double hour opens a run shorter than the probe, and the
    // hour's own turn then falls inside the same window. Each bisection finds
    // the first change after `held`; the search resumes from there until the
    // chart standing agrees with the probe's.
    let held = previous;
    while (!same(chart, held.chart)) {
      const boundary = firstChange(held.julianDay, julianDay, held.chart, cast, same);
      if (boundary >= closes) break;
      const opened = cast(boundary);
      (runs.at(-1) as Bare<ScanRun<C>>).end = say(boundary);
      runs.push({ start: say(boundary), end: say(closes), chart: opened });
      held = { julianDay: boundary, chart: opened };
    }

    previous = { julianDay, chart };
  }

  return runs;
}

/**
 * The instant a chart stops holding, between a probe that has it and one that
 * does not.
 *
 * Bisection, to within a minute. Nothing here is continuous — a chart is one
 * thing and then another — but a chart once left is never returned to inside
 * a probe window, so "still the chart that holds" is monotonic, which is all
 * a bisection needs. It finds the first change only; when a window holds two,
 * the caller searches again from the boundary.
 */
function firstChange<C>(
  holds: number,
  broken: number,
  chart: C,
  cast: (julianDay: number) => C,
  same: (a: C, b: C) => boolean,
): number {
  let lo = holds;
  let hi = broken;

  while (hi - lo > TOLERANCE) {
    const middle = (lo + hi) / 2;
    if (same(cast(middle), chart)) lo = middle;
    else hi = middle;
  }

  return hi;
}

/**
 * An instant as the clock reads it where the scan is being made.
 *
 * The walk is over instants and the clock is derived from them, never the
 * other way about. An interval spanning a change of summer time has a clock
 * hour that comes round twice and one that never comes at all; walking the
 * clock would scan the first of those twice and be refused the second.
 */
function clockAt(julianDay: number, timezone: string): LocalMoment {
  const clock = fromJulianDay(julianDay, timezone);
  return {
    date: clock.toFormat('yyyy-MM-dd'),
    // To the second: a boundary bisected to the minute is not on a minute,
    // and a chart cast for 10:18 when the probe asked for 10:18:45 is the
    // chart of a different double hour twice a day.
    time: clock.toFormat('HH:mm:ss'),
    timezone,
  };
}

/**
 * Whether two instants stand under the same chart.
 *
 * The hour pillar and the ju settle the plates between them, but not quite
 * the chart: the day pillar rules the horse and 五不遇時, and under a
 * `midnight` day boundary it turns in the middle of the double hour of 子,
 * where the hour pillar does not. So the day is compared too. And under 置閏
 * the ju holds straight across a jie, where the month pillar turns — and
 * with it the season every strength is weighed against, and at 立春 the year
 * pillar besides. So the month is compared as well; it turns at the jie
 * exactly, so it answers for the year too. Comparing the whole chart would
 * be comparing nine palaces to learn what four numbers already say.
 */
function sameChart(a: QimenChart, b: QimenChart): boolean {
  return (
    a.moment.pillars.hour.index === b.moment.pillars.hour.index &&
    a.moment.pillars.day.index === b.moment.pillars.day.index &&
    a.moment.pillars.month.index === b.moment.pillars.month.index &&
    a.ju.number === b.ju.number &&
    a.ju.yang === b.ju.yang
  );
}

/**
 * Whether two instants stand under the same board of the day.
 *
 * The day settles the hours and 喜神, and with where 休門 and 太乙 stand and the
 * half they are counted in it settles every gate and star, under each value of
 * `dayGates`, `dayDun` and `dayRest`. A term that turns and moves none of these
 * opens no run.
 */
function sameDay(a: DayChart, b: DayChart): boolean {
  return (
    a.moment.pillars.day.index === b.moment.pillars.day.index &&
    a.yang === b.yang &&
    a.rest.number === b.rest.number &&
    a.taiyi.number === b.taiyi.number
  );
}

/**
 * What the almanac holds against a time or a bearing, and a scan can be told
 * to leave out.
 *
 * - `suipo`, 歲破: the bearing facing the year. It stands on a branch and a
 *   palace is wider than one, so the palace that holds the branch is left out
 *   whole.
 * - `yuepo`, 月破: the day facing its month, which is the officer 破.
 * - `jielu`, 截路空亡: the hour whose stem is 壬 or 癸.
 *
 * **Asked for by name and by nobody else.** Each takes answers away and orders
 * none of what is left, and none is in force unless it was asked for: an hour
 * that is clear of all three has not been called a good one.
 */
export type AlmanacBarId = 'suipo' | 'yuepo' | 'jielu';

export const ALMANAC_BAR_IDS: readonly AlmanacBarId[] = ['suipo', 'yuepo', 'jielu'];

/** The bars one family of board can be asked for. The hours of a day are not searched. */
export function almanacBarsOf(system: ChartOptions['system']): readonly AlmanacBarId[] {
  return system === 'rijia' ? ['suipo', 'yuepo'] : ALMANAC_BAR_IDS;
}

/**
 * Whether the almanac leaves the run standing, by the bars that are of a time.
 *
 * A run under two pages is held to both, so what comes back is clear from its
 * first minute to its last.
 */
function dayClear(run: Pick<ScanRun<unknown>, 'pages'>, clearOf: readonly AlmanacBarId[] = []): boolean {
  return !(clearOf.includes('yuepo') && run.pages.some((page) => page.officer.id === 'po'));
}

/** The palaces 歲破 stands in over a run: one, and two only across 立春. */
function yearBroken(run: Pick<ScanRun<unknown>, 'pages'>, clearOf: readonly AlmanacBarId[] = []): number[] {
  if (!clearOf.includes('suipo')) return [];
  return run.pages.flatMap((page) =>
    page.yearGods.flatMap(({ id, seat }) =>
      id === 'suipo' && seat.kind === 'branch' ? [palaceOfBranch(seat.branch)] : [],
    ),
  );
}

/**
 * What a caller is looking for among the palaces of a scan.
 *
 * Every field states a **structural** condition — a gate standing somewhere,
 * a configuration present or absent — and the engine tests it. It does not
 * hold that a palace answering these is a good place to be, any more than
 * `findPatterns` holds that 青龍返首 is fortunate. The criteria come from
 * whoever is asking; the meaning stays with them.
 *
 * This is deliberately not a list of purposes. The transmitted mapping from
 * an undertaking to its 用神 — the open gate for negotiation, the life gate
 * for money — varies by school, and putting one of them here would make a
 * school implicit in the engine. It belongs in a table with its sources
 * declared, and there is no such table yet.
 *
 * An empty criteria object answers with every palace of every run, which is
 * the scan itself.
 */
export interface ScanCriteria {
  gate?: GateId;
  star?: StarId;
  spirit?: SpiritId;
  /** A stem on either plate of the palace: the heaven one or the earth one. */
  stem?: StemId;
  /** Where the palace must lie. The centre has none and answers to none. */
  directions?: readonly Direction[];
  /** The weakest state the palace's star and gate may stand in (旺相休囚死). */
  minStrength?: StrengthId;
  /**
   * 本命 — the year pillar of a birth, admitting only the palaces it falls in.
   *
   * The criterion 《遁甲演義》 asks for, and the reason the natal question is
   * answerable here at all: 「必人生年命乘本局吉星奇門生旺之方」 — the person's
   * year is to ride a palace of the chart where a good star and gate stand in
   * strength. That second half is the other criteria, which a caller sets as
   * they always did; this half is the first, and it does nothing but narrow
   * the palaces to the two the pair stands on.
   *
   * A pair headed by 甲 is looked for under the instrument concealing its
   * decade, because 甲 stands on no plate. Both plates count, as they do for
   * `stem`: which of the two bears on a question is a reading.
   */
  benming?: Ganzhi;
  /** Configurations the palace, or the chart, must have fallen into. */
  requires?: readonly PatternId[];
  /** Configurations that rule the palace, or the chart, out. */
  excludes?: readonly PatternId[];
  /** What the almanac holds against the hour or the bearing. See `AlmanacBarId`. */
  clearOf?: readonly AlmanacBarId[];
}

/** A run, and the palaces of it that answered. */
export interface ScanMatch {
  run: ScanRun;
  /** In Luoshu order, and never empty: a run with none is not a match. */
  palaces: PalaceContents[];
}

/** Strongest first. `minStrength` admits a state and everything above it. */
const STRENGTH_ORDER: readonly StrengthId[] = ['wang', 'xiang', 'xiu', 'qiu', 'si'];

/**
 * The runs of a scan in which some palace answers, and which palaces do.
 *
 * The palace is the answer and not the run, because the answer to *when* is
 * half an answer. A chart is consulted for a direction as much as for an
 * hour: an interval does not hold a good hour, it holds an hour in which
 * something stands to the southeast. A caller shown times alone has been
 * handed the part of the tradition every other art already has.
 */
export function matchRuns(runs: readonly ScanRun[], criteria: ScanCriteria): ScanMatch[] {
  const matches: ScanMatch[] = [];

  for (const run of runs) {
    if (!dayClear(run, criteria.clearOf)) continue;
    if (criteria.clearOf?.includes('jielu') && roadCutOff(run.chart.moment.pillars.hour)) continue;
    const broken = yearBroken(run, criteria.clearOf);

    // Configurations belonging to no palace — 伏吟 and 反吟 are of the whole
    // board — are settled once, for the chart, before any palace is looked at.
    const overall = new Set(
      run.chart.patterns.filter((found) => found.palace === undefined).map((found) => found.id),
    );
    if (criteria.excludes?.some((id) => overall.has(id))) continue;

    const palaces = run.chart.palaces.filter(
      (cell) => !broken.includes(cell.palace.number) && answers(cell, run.chart, criteria, overall),
    );
    if (palaces.length > 0) matches.push({ run, palaces });
  }

  return matches;
}

function answers(
  cell: PalaceContents,
  chart: QimenChart,
  criteria: ScanCriteria,
  overall: ReadonlySet<PatternId>,
): boolean {
  if (criteria.gate && cell.gate?.id !== criteria.gate) return false;
  if (criteria.star && cell.star.id !== criteria.star) return false;
  if (criteria.spirit && cell.spirit?.id !== criteria.spirit) return false;
  if (criteria.stem && cell.heaven.id !== criteria.stem && cell.earth.id !== criteria.stem) {
    return false;
  }

  if (criteria.benming) {
    const stem =
      criteria.benming.stem.id === 'jia'
        ? decadeInstrument(criteria.benming)
        : criteria.benming.stem;
    if (cell.heaven.index !== stem.index && cell.earth.index !== stem.index) return false;
  }

  if (criteria.directions) {
    // The centre faces nowhere, so it answers no question about direction —
    // and there is nothing to walk towards there in any case.
    if (!cell.palace.direction) return false;
    if (!criteria.directions.includes(cell.palace.direction)) return false;
  }

  if (criteria.minStrength) {
    const floor = STRENGTH_ORDER.indexOf(criteria.minStrength);
    if (STRENGTH_ORDER.indexOf(cell.starStrength.id) > floor) return false;
    // A palace with no gate is not held to a condition on gates.
    if (cell.gateStrength && STRENGTH_ORDER.indexOf(cell.gateStrength.id) > floor) return false;
  }

  if (criteria.requires || criteria.excludes) {
    const here = new Set([
      ...overall,
      ...chart.patterns
        .filter((found) => found.palace === cell.palace.number)
        .map((found) => found.id),
    ]);

    if (criteria.requires?.some((id) => !here.has(id))) return false;
    if (criteria.excludes?.some((id) => here.has(id))) return false;
  }

  return true;
}

/**
 * What a caller is looking for among the palaces of a scan of days.
 *
 * What the board of the day has to be asked about: a gate, one of its own nine
 * stars, a direction, and where 喜神 stands. Structural as `ScanCriteria` is,
 * and carrying nothing of what a text calls good.
 *
 * **The hours of the day are not a criterion.** Joining a direction to an hour
 * is the scale 《日家奇門》 closes on, 「大吉時」 over 「大吉方位」, and a scan that
 * looked for both would be walking down it. → `docs/refusals.md`
 */
export interface DayScanCriteria {
  gate?: GateId;
  star?: DayStarId;
  directions?: readonly Direction[];
  /** The palace is the one 喜神 stands in on that day. */
  xishen?: boolean;
  /** What the almanac holds against the day or the bearing: never an hour of it. */
  clearOf?: readonly Exclude<AlmanacBarId, 'jielu'>[];
}

/** A run of days, and the palaces of it that answered. */
export interface DayScanMatch {
  run: DayScanRun;
  /** In Luoshu order, and never empty. */
  palaces: DayChart['palaces'];
}

/** The runs with a palace that answers, in the order of time and no other. */
export function matchDays(
  runs: readonly DayScanRun[],
  criteria: DayScanCriteria,
): DayScanMatch[] {
  return runs.flatMap((run) => {
    if (!dayClear(run, criteria.clearOf)) return [];
    const broken = yearBroken(run, criteria.clearOf);
    const palaces = run.chart.palaces.filter(({ palace, gate, star }) => {
      if (broken.includes(palace.number)) return false;
      if (criteria.gate && gate?.id !== criteria.gate) return false;
      if (criteria.star && star.id !== criteria.star) return false;
      if (criteria.xishen && palace.number !== run.chart.xishen.palace.number) return false;
      if (!criteria.directions) return true;
      return palace.direction !== null && criteria.directions.includes(palace.direction);
    });
    return palaces.length > 0 ? [{ run, palaces }] : [];
  });
}

/** The criteria one family of board is asked about and the other has not. */
const CRITERION_FAMILY = {
  purpose: 'shijia',
  spirit: 'shijia',
  stem: 'shijia',
  minStrength: 'shijia',
  requires: 'shijia',
  excludes: 'shijia',
  benming: 'shijia',
  /** The one bar of the three that is an hour's: see `almanacBarsOf`. */
  jielu: 'shijia',
  xishen: 'rijia',
} as const;

export type FamilyCriterion = keyof typeof CRITERION_FAMILY;

/**
 * Refuses a criterion the board being walked has not, by the name it was given
 * under.
 *
 * Asked before the walk, because one set aside would not fail: the answer would
 * come back longer than what was asked for and look like the answer to it.
 */
export function requireReadCriteria(
  system: ChartOptions['system'],
  given: Partial<Record<FamilyCriterion, string>>,
): void {
  const walked = system === 'rijia' ? 'rijia' : 'shijia';
  for (const [criterion, option] of Object.entries(given)) {
    if (CRITERION_FAMILY[criterion as FamilyCriterion] !== walked) {
      throw new ChartError('OPTION_NOT_READ', { option, system: walked });
    }
  }
}
