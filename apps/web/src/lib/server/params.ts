import {
  GATES,
  DAY_STARS,
  requireReadCriteria,
  ALMANAC_BAR_IDS,
  type AlmanacBarId,
  type DayScanCriteria,
  type DayStarId,
  type FamilyCriterion,
  DEFAULT_ZIWEI_OPTIONS,
  ChartError,
  DEFAULT_LIUREN_OPTIONS,
  DEFAULT_QIZHENG_OPTIONS,
  DEFAULT_TAIYI_OPTIONS,
  ALL_GATES,
  PATTERN_IDS,
  SPIRIT_IDS,
  STARS,
  STEMS,
  currentMoment,
  initEphemeris,
  julianDayFromMillis,
  refuseOtherFamily,
  refuseOtherRegister,
  resolveMoment,
  systemTimezone,
  taiyiBoard,
  taiyiDateAt,
  taiyiDayBoard,
  taiyiHourBoard,
  taiyiYearAt,
  yearsLived,
  zoneMeridian,
  DEFAULT_OPTIONS,
  type ChartOptions,
  type Direction,
  type EphemerisContext,
  type Ganzhi,
  type GateId,
  type Gender,
  type LiurenOptions,
  type LocalMoment,
  type Moment,
  type NianmingOptions,
  type PatternId,
  type QizhengOptions,
  type Place,
  type ScanCriteria,
  type SpiritId,
  type StarId,
  type StemId,
  type StrengthId,
  type TaiyiBoard,
  type AnyTaiyiBoard,
  type TaiyiOptions,
  type BaziOptions,
  type ZiweiOptions,
} from '@shipan/core';
import { getLocation } from '@shipan/geo';
import { genderBelongsToBoard, type InstrumentId } from '$lib/instruments';
import { DIVERGENCES, belongsTo, wire } from '$lib/parameters';
import { resolveLocale, type Locale } from '@shipan/i18n';
import { error } from '@sveltejs/kit';

/**
 * Reading the query string, in one place.
 *
 * Every endpoint takes the same moment and the same options, so they are read
 * here rather than four times over. It also keeps one promise the API makes:
 * a chart is a pure function of its parameters, so the same URL always
 * produces the same chart — which is only true if every endpoint reads the
 * URL the same way.
 */

let ephemeris: EphemerisContext | undefined;

export function ephemerisContext(): EphemerisContext {
  ephemeris ??= initEphemeris();
  return ephemeris;
}

export function readLocale(params: URLSearchParams, header?: string | null): Locale {
  return resolveLocale(params.get('lang'), header);
}

/**
 * A whole number out of the address, where the endpoint has a default.
 *
 * Absent or empty, the answer is `undefined` and the default stands. Present,
 * it has to read as an integer, and refusal is the point: `Number('abc')` is
 * NaN, and NaN slides through every `Math.min`/`Math.max` clamp downstream —
 * both comparisons are false — to be served as garbage that looks like an
 * answer. `bounds` are for the one caller whose sane range is not a clamp.
 */
export function readInteger(
  params: URLSearchParams,
  name: string,
  bounds?: { least: number; most: number },
): number | undefined {
  const value = params.get(name);
  if (value === null || value === '') return undefined;

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || (bounds && (parsed < bounds.least || parsed > bounds.most))) {
    invalidNumber(name, value);
  }
  return parsed;
}

/**
 * A year out of the address, bounded, with no default of its own.
 *
 * The bounds are here rather than at each caller because they are one
 * decision: the counts these years drive run one a year in either direction
 * without limit, and a refusal beats a week of shared caches holding whatever
 * year 999999 makes of a board. Five endpoints restated them, which is five
 * places for one of them to be tightened and four to be forgotten.
 */
export function readYear(params: URLSearchParams): number | undefined {
  return readInteger(params, 'year', { least: 1, most: 9999 });
}

/**
 * The year a 太乙 board is laid on, and whether the address named it.
 *
 * The second half is not bookkeeping: it is what decides whether the answer
 * may be cached in public. A board of a named year is a pure function of its
 * URL and keeps for as long as anybody likes; a board of *no* named year is a
 * function of the server's clock, and a shared cache that kept it would go on
 * serving last year's board into the new year — which is the one failure the
 * chart endpoints already guard with `momentIsFixed`.
 *
 * The year being lived is asked of the engine and never of the calendar here.
 * `taiyiYearAt` cuts it where the address's own `taiyi.yearBoundary` says —
 * at 立春 unless it names 冬至 — as the CLI does, so the section, the four
 * endpoints and the command all lay one board for one instant. A boundary the
 * engine refuses is refused here, before a year is guessed for it. Read from
 * `new Date()` instead,
 * they disagreed for the month between New Year and 立春 — and the web half
 * disagreed with itself, the pages reading a local calendar and the endpoints
 * a UTC one.
 */
export function readTaiyiYear(params: URLSearchParams): { year: number; named: boolean } {
  const named = readYear(params);
  if (named !== undefined) return { year: named, named: true };
  return {
    year: taiyiYearAt(julianDayFromMillis(Date.now()), readTaiyiOptions(params), ephemerisContext()),
    named: false,
  };
}

/** What a 太乙 address lays, and what a surface owes to its being laid. */
export interface ReadTaiyi {
  board: AnyTaiyiBoard;
  /** The moment under a board of an hour, and the place it was read at. */
  moment?: Moment;
  place?: string | undefined;
  /** What the board is a function of, as an address writes it: the year, or the register and the date, with the time under the hour's. */
  pinned: Record<string, string>;
  /** Whether the address named it, or the server's clock did. */
  named: boolean;
  cacheControl: string;
}

/**
 * The 太乙 board an address asks for, in the register it names.
 *
 * One reader for the board, its transcript and its drawing. Under
 * `taiyi.ji=riji` the board is of a day and takes `date`; without one it is
 * today on 120°E, where the calendar is reckoned, and the answer says which
 * date that was. A `year` there is refused by the engine rather than read as
 * its first of January.
 *
 * Under `taiyi.ji=shiji` it is of an hour, and takes the instant and the place
 * as every board of an hour does.
 *
 * **A day is never `public`, and an hour is not.** It holds nobody's place and nobody's hour, and
 * it is still what a birth date is: the key of a shared cache would be one.
 */
export function readTaiyi(params: URLSearchParams): ReadTaiyi {
  const options = readTaiyiOptions(params);
  if (options.ji === 'riji' && !params.has('year')) {
    const asked = params.get('date');
    const date = asked ?? taiyiDateAt(julianDayFromMillis(Date.now()));
    return {
      board: taiyiDayBoard({ date }, options, ephemerisContext()),
      pinned: { 'taiyi.ji': 'riji', date },
      named: asked !== null,
      cacheControl: asked === null ? 'no-store' : 'private, max-age=86400',
    };
  }
  if (options.ji === 'shiji' && !params.has('year')) {
    const { moment, label } = readMoment(params);
    const named = momentIsFixed(params);
    return {
      board: taiyiHourBoard(moment, options, ephemerisContext()),
      moment,
      place: label,
      pinned: { 'taiyi.ji': 'shiji', ...laidAt(moment) },
      named,
      cacheControl: named ? 'private, max-age=86400' : 'no-store',
    };
  }
  refuseDate(params, options);
  const { year, named } = readTaiyiYear(params);
  return {
    board: taiyiBoard({ year }, options),
    pinned: { year: String(year) },
    named,
    cacheControl: taiyiCacheControl(named),
  };
}

/**
 * Refuses a date beside the register of the year, which takes none.
 *
 * Passed over, it is answered with the board of the year being lived, and an
 * address naming a day of 1561 comes back as this year's with nothing said.
 */
export function refuseDate(params: URLSearchParams, { ji }: Pick<TaiyiOptions, 'ji'>): void {
  if (ji === 'nianji' && params.has('date')) throw new ChartError('REGISTER_WANTS_YEAR', { register: ji });
}

/**
 * How long the answer of a 太乙 board of a year may be kept.
 *
 * `public` either way, because a 歲計 board holds nobody's data — that much is
 * a property of the board and does not turn on the address. What does turn on
 * it is the *keeping*: a named year is a pure function of the URL and keeps
 * for a week, while an address that names none is a function of the server's
 * clock, and a shared cache holding that one for a week goes on serving last
 * year's board for the first week of the new one.
 *
 * An hour rather than `no-store`, which is what an unfixed chart gets: the
 * answer here changes once a year and not once an hour, so the window this
 * leaves is one hour of a wrong board at 立春 against a whole year of hits on
 * the most-visited address on the site.
 */
export function taiyiCacheControl(named: boolean): string {
  return named ? 'public, max-age=604800' : 'public, max-age=3600';
}

/**
 * Whether the glosses have to vary with a header.
 *
 * A localized answer turns with the reader, so it must not be served from one
 * cache key to all of them — but `Accept-Language` is very nearly a
 * fingerprint (q-values, ordering, the whole list a system sends), so keying
 * on it fragments a public cache into one entry per browser configuration.
 * Where the address says `lang` the answer is a pure function of the URL and
 * the header decided nothing, which is every link this site emits.
 */
export function localeVary(params: URLSearchParams): Record<string, string> {
  return params.get('lang') ? {} : { vary: 'Accept-Language' };
}

/**
 * How big a drawing is asked for, and in which colours.
 *
 * The four plate endpoints draw four different boards and take the same two
 * parameters, so the bounds and the list of schemes are one decision each. The
 * size is clamped rather than refused — it is the intrinsic size of a picture
 * a stylesheet overrides anyway, and it matters only to whoever saves the file
 * — while a scheme nobody knows falls back to `auto`, which is what an
 * unstyled reader gets in any case.
 */
export function readPlateOptions(params: URLSearchParams): {
  size: number;
  scheme: 'light' | 'dark' | 'auto';
  /**
   * The board alone: no heading over it and none of the bands under it.
   *
   * A drawing fetched by itself carries what it needs to be read alone: the
   * configurations, how its names are said, the schools it was laid by. A page
   * that sets all of that in type under the drawing asks for the board bare,
   * so that nothing is said twice a hand's width apart.
   */
  bare: boolean;
  /**
   * Whether the names carry the numerals that key them to their list. A page
   * that says a name where it is pressed asks for the board without them, and
   * for the copy it prints with them. Read by 紫微斗數,
   * 七政四餘 and 太乙.
   */
  numerals: boolean;
} {
  const asked = params.get('scheme');
  return {
    bare: params.get('bare') === 'true',
    numerals: params.get('numerals') !== 'false',
    size: Math.min(2048, Math.max(240, readInteger(params, 'size') ?? 900)),
    scheme: asked === 'light' || asked === 'dark' ? asked : 'auto',
  };
}

/** The refusal `readInteger` and the coordinates share: a code, never prose. */
function invalidNumber(name: string, value: string): never {
  error(400, {
    message: `"${value}" is not a valid number for ${name}.`,
    code: 'INVALID_NUMBER',
    messageKey: 'web.error.INVALID_NUMBER',
    params: { parameter: name, value },
  });
}

/**
 * A coordinate out of the address: a float, and present means readable.
 *
 * Not `readInteger` — a latitude has a fraction — and not its absence rule
 * either: the parameter is already known to be present, so an empty one is
 * refused rather than defaulted. `Number('')` is 0, which would answer with
 * a chart for the Gulf of Guinea as if it had been asked for; `Number('abc')`
 * is NaN, which serializes as `null` and looks like an answer too.
 */
function readCoordinate(name: string, value: string): number {
  const parsed = Number(value);
  if (value.trim() === '' || !Number.isFinite(parsed)) invalidNumber(name, value);
  return parsed;
}

/**
 * The instant a board was laid at, as an address says it.
 *
 * What `pageAddress` pins when the request left the instant open — see there
 * for why an address that says nothing is an address that answers with
 * something else.
 */
export function laidAt(moment: Moment): Record<string, string> {
  return { date: moment.input.date, time: moment.input.time };
}

/**
 * The address of the page a board is read at, built from the API's own.
 *
 * The one place here that writes an address rather than reading one, and it
 * is the same promise from the other side: the interface and the API take the
 * same query string, so the page is this URL with the section's path and
 * without the parameters only the API answers to. It travels inside what
 * gets copied, so that a reading pasted into a conversation somewhere else
 * still says which chart it was made from — and so that anybody can cast it
 * again and see whether it says what the reading claimed.
 *
 * **Every board cites the section that holds it, and the consultation holds
 * none.** A section is an address: `/[lang]/liuren` reads the instant, the
 * place and the divergences out of the query string and lays the board again,
 * so the sentence this address travels inside — «the board is at {url}» — is
 * true there and nowhere else. The two boards of 卜 pointed at `/[lang]`
 * instead, on the argument that a board cast at the instant of asking belongs
 * to the form that would cast it again; what that produced was a link to a
 * consultation standing uncast, on whichever instrument the address named —
 * which for a 六壬 prompt is Qi Men, since a link that carries no instrument
 * opens on the default. The instant is in the query string either way: the
 * consultation pins the one it cast rather than the fields it cast from.
 * Which is why `section` takes no default. There is no board here whose
 * honest address is the root, and a default is how the omission repeated
 * itself across four endpoints.
 */
export function pageAddress(
  url: URL,
  locale: Locale,
  section: InstrumentId,
  pinned: Record<string, string> = {},
): string {
  const page = new URL(url);
  page.pathname = `/${locale}/${section}`;
  // What leaves is of two kinds and neither is «a parameter the section might
  // not read»: a section reads what its board is a function of, and dropping
  // any of that is how an address comes to name a smaller board than the one
  // it is cited under.
  //
  // The parameters only the API answers to. `about` joins `asked` because both
  // are booleans a prompt endpoint reads and neither is a parameter of a board:
  // a link back to a section carrying one would say the section knows what
  // somebody was looking at, which it does not and must not.
  //
  // And the **birth put inside somebody else's board** — the 年命, which is
  // `born` with its hour, its zone, the count its 行年 steps by, and the sex
  // that gives that count its direction. The section does not take it, nobody's
  // address should carry it, and the transcript this link travels inside has
  // already written it out. `gender` is the one of those five that is not
  // always half of a birth: under 八字 and 紫微斗數 it is a parameter of the
  // board itself and stays, or the address opens on a chart with no 大運 under
  // the sentence saying the board is there. `genderBelongsToBoard` is where
  // the two readings are told apart, for this surface and for the nav alike.
  //
  // A parameter of *another* board is the third kind, and it is dropped by its
  // name rather than by a list: `qimen.method` in an address that says the
  // board is at `/it/liuren` is a parameter that section does not read, and
  // `belongsTo` is the whole of the test. `nianming.count` belongs to no
  // section and leaves with the birth it is half of, which is why it is not in
  // the list below any more.
  const dropped = ['lang', 'asked', 'about', 'born', 'bornTime', 'bornTz'];
  if (!genderBelongsToBoard(section)) dropped.push('gender');
  for (const only of dropped) {
    page.searchParams.delete(only);
  }
  for (const name of [...page.searchParams.keys()]) {
    if (!belongsTo(name, section)) page.searchParams.delete(name);
  }
  // What the board is a function of, where the request left it unsaid — and
  // only there. `/api/liuren/prompt?locationId=3169070` means now, and an
  // address as silent as the request would lay whatever board is standing when
  // somebody follows it: the same sentence, a different board, and no way to
  // tell from either end. Written here rather than at the callers so that the
  // one endpoint whose board is a function of a year says it the same way.
  //
  // An address that already fixes it is left alone. The request said it, the
  // page reads it, and rewriting `date=2024-06-15` as noon of that date would
  // be this function correcting a caller who was right.
  for (const [name, value] of Object.entries(pinned)) {
    if (!page.searchParams.has(name)) page.searchParams.set(name, value);
  }
  return page.toString();
}

/**
 * The coordinates the address gives, if it gives them at all.
 *
 * Both or neither. One of the two is refused rather than half-read: a
 * latitude with no longitude would otherwise be answered on the meridian of
 * Greenwich, and a longitude with no latitude on the equator, and both look
 * exactly like the chart that was asked for.
 */
function readCoordinates(params: URLSearchParams): { latitude: number; longitude: number } | undefined {
  const latitude = params.get('latitude');
  const longitude = params.get('longitude');

  if (latitude !== null && longitude !== null) {
    return {
      latitude: readCoordinate('latitude', latitude),
      longitude: readCoordinate('longitude', longitude),
    };
  }
  if (latitude !== null || longitude !== null) {
    error(400, {
      message: 'A place takes both of its coordinates.',
      code: 'INCOMPLETE_COORDINATES',
      messageKey: 'web.error.INCOMPLETE_COORDINATES',
      params: {},
    });
  }
  return undefined;
}

/** A pair of coordinates said the way `search_location` says them. */
function sayCoordinates(place: Place): string {
  return `${place.latitude.toFixed(4)}, ${place.longitude.toFixed(4)}`;
}

/**
 * Where the chart is cast from.
 *
 * A place is never inferred from a name here either: the API takes an
 * identifier from `/api/locations`, or a pair of coordinates, or an
 * identifier **refined by** a pair of coordinates — and nothing else.
 *
 * The third is the one worth explaining. GeoNames knows the town and not the
 * hamlet three valleys up, and the longitude is what the correction to true
 * solar time is made of, so a reader who knows where they were born to the
 * minute must be able to say so without losing the zone and the name that
 * only the identifier carries. Given both, the coordinates win and the zone
 * does not: a hamlet near Rome keeps Rome's clock, and `timezone` is ignored
 * beside an identifier for the same reason — the place already answered it.
 *
 * The label then carries both, because a sheet that says «Roma» for a board
 * laid fifty kilometres away says something untrue and nothing further on
 * could tell.
 *
 * With only a timezone, the place is taken to sit on the meridian the zone's
 * clock keeps at the chart's moment — which makes the longitude correction
 * zero rather than wrong. That longitude needs the date, which is read later,
 * so `meridianAssumed` marks it as a stand-in for `readMoment` to fill.
 */
export function readPlace(params: URLSearchParams): {
  place: Place;
  label?: string;
  meridianAssumed?: boolean;
} {
  const coordinates = readCoordinates(params);
  const locationId = params.get('locationId');

  if (locationId) {
    const found = getLocation(Number(locationId));
    if (!found) {
      error(400, {
        message: `No location has the identifier ${locationId}.`,
        code: 'UNKNOWN_LOCATION',
        messageKey: 'web.error.UNKNOWN_LOCATION',
        params: { id: locationId },
      });
    }
    const place: Place = {
      latitude: coordinates?.latitude ?? found.latitude,
      longitude: coordinates?.longitude ?? found.longitude,
      timezone: found.timezone,
    };
    const name = [found.name, found.region, found.country].filter(Boolean).join(', ');
    return { place, label: coordinates ? `${name} · ${sayCoordinates(place)}` : name };
  }

  const timezone = params.get('timezone') ?? systemTimezone();

  if (coordinates) {
    const place: Place = { ...coordinates, timezone };
    return { place, label: `${sayCoordinates(place)} (${timezone})` };
  }

  return { place: { latitude: 0, longitude: 0, timezone }, meridianAssumed: true };
}

/**
 * The divergences one board's address states, read off the declaration.
 *
 * **Every declared value is accepted here and none is judged.** One the
 * engine does not compute travels on to `requireImplemented`, which comes
 * back a 501 naming it; one nobody declares is a 400 saying no school is
 * called that. The third outcome is what this function exists to make
 * impossible: an address asking for one reading, answered under another, in
 * silence.
 *
 * The list is `DIVERGENCES`, not a copy of it. Naming the parameters by hand
 * is how the hole opened the first time — the 奇門 reader named `method` and
 * the retired `yuan` and read neither `plate` nor `system` nor
 * `centreLodging`, so an address asking for 飛盤 was answered with a 轉盤
 * chart and nothing said otherwise.
 *
 * **A `board.` name nobody declares is refused, not ignored.** Passing over a
 * stray field is right and passing over a parameter that used to exist is
 * not: `qimen.yuan=futou` would be dropped in silence and the chart answered
 * under 茅山, which is what that address was written to avoid. A parameter
 * that retires takes its addresses with it, and says so.
 * → `docs/history/40-the-default-was-maoshan.md`
 *
 * The pillars are read here too. Their parameters travel bare, since they stand
 * under every board, so `wire` gives the name and the sweep finds only a
 * `pillars.` nobody declares.
 */
function readDeclared<O>(board: string, params: URLSearchParams, options: O): O {
  const declared = new Set<string>();

  for (const row of DIVERGENCES) {
    if (row.board !== board) continue;

    const name = wire(row);
    declared.add(name);

    const asked = params.get(name);
    if (asked === null) continue;
    if (!row.values.includes(asked)) {
      throw new ChartError('UNKNOWN_IDENTIFIER', { parameter: name, value: asked });
    }
    // One cast, for the reason `requireImplemented` has one: the value has
    // been checked against the declaration on the line above, and an options
    // type is keyed to its own board so that the declaration cannot drift.
    (options as unknown as Record<string, unknown>)[row.id] = asked;
  }

  for (const name of params.keys()) {
    if (!name.startsWith(`${board}.`) || declared.has(name)) continue;
    throw new ChartError('UNKNOWN_IDENTIFIER', {
      parameter: name,
      value: params.get(name) as string,
    });
  }

  return options;
}

/**
 * Whether the address fixes the instant.
 *
 * Cacheability rests on this and not on the endpoint: a chart is a pure
 * function of its URL only where the URL says when. A date alone does — the
 * missing time is noon, not the clock — while `?locationId=1816670` alone
 * means now, and an answer to that kept for a day is yesterday's chart
 * offered as today's.
 */
export function momentIsFixed(params: URLSearchParams): boolean {
  return params.has('date');
}

export function readOptions(params: URLSearchParams): ChartOptions {
  const options: ChartOptions = { ...DEFAULT_OPTIONS };

  const trueSolar = params.get('trueSolarTime');
  if (trueSolar !== null) {
    if (trueSolar !== 'true' && trueSolar !== 'false') {
      throw new ChartError('UNKNOWN_IDENTIFIER', { parameter: 'trueSolarTime', value: trueSolar });
    }
    options.trueSolarTime = trueSolar === 'true';
  }

  // **The pillars' boundaries are read off the declaration, like a board's.**
  // Their values written out here are a second list, and a value added to the
  // engine and to the form is then answered under the default, in silence.
  // The boolean above is not in that list, so it is held to its two words by
  // hand.
  readDeclared('pillars', params, options);
  readDeclared('qimen', params, options);

  // And a parameter of the other family of 奇門 is refused by the name it
  // travels under: `qimen.method` beside `qimen.system=rijia` is read by no
  // board the address lays, and answering without it would look like honouring it.
  const given: Record<string, string> = {};
  for (const [name, value] of params) {
    if (name.startsWith('qimen.')) given[name.slice('qimen.'.length)] = value;
  }
  refuseOtherFamily(given, (parameter) => `qimen.${parameter.id}`);

  // The almanac's register is bare, like the pillars' three and unlike a
  // board's: 曆注 is not a board. It is a page a chart is read *against*,
  // printed beside every one of them, so its name collides with nothing — and
  // it travels in the URL from before there is a second value, because a page
  // cast under one would carry different 神煞 under the same address.
  const shensha = params.get('shensha');
  if (shensha !== null) {
    if (shensha !== 'xieji') {
      throw new ChartError('UNKNOWN_IDENTIFIER', { parameter: 'shensha', value: shensha });
    }
    options.shensha = shensha;
  }

  return options;
}

/**
 * The 紫微斗數 divergences an address states, with the board's own defaults.
 *
 * One reader for four endpoints, which is what the 六壬 and 七政四餘 halves of
 * this already do at their own: a board that came back cut at 立春 through
 * `/text` and at 正月初一 through `/api` would be two boards under one address.
 *
 * `yearBoundary` is the one a reader can move, and it is not the pillars'. The
 * pillars are cut at 立春 because that is what an almanac printing four
 * pillars does; this board counts its month and its day on the lunar calendar,
 * so the year that opened at 正月初一 is the reckoning coherent with the rest
 * of it — and the year stem is what seats the four transformations, so a birth
 * in the weeks between the two lays out two different boards. Hence the prefix
 * on the wire: `ziwei.yearBoundary` and the pillars' `yearBoundary` are two
 * questions that were one word.
 */
export function readZiweiOptions(params: URLSearchParams): ZiweiOptions {
  const options: ZiweiOptions = { ...DEFAULT_ZIWEI_OPTIONS };

  const gender = params.get('gender');
  if (gender === 'male' || gender === 'female') options.gender = gender;

  return readDeclared('ziwei', params, options);
}

/**
 * 八字's own divergence, read from the address as every other board's is.
 *
 * One reader for the four endpoints, for the reason the other two boards have
 * one: a chart whose decades opened on one reading through `/api` and on
 * another through `/text` would be two charts under one address.
 */
export function readBaziOptions(params: URLSearchParams): BaziOptions {
  const options: BaziOptions = {};

  const gender = params.get('gender');
  if (gender === 'male' || gender === 'female') options.gender = gender;

  return readDeclared('bazi', params, options);
}

/**
 * The 六壬 divergences an address states, with the board's own defaults.
 *
 * One reader for the four endpoints, like 紫微斗數's and 八字's above: a board
 * that came back with the general turned at the 中氣 through `/api` and at the
 * 節氣 through `/text` would be two boards under one address. Written out four
 * times it read `guiren` and nothing else, so `liuren.yuejiang=jieqi` — half a
 * term earlier, and four different lessons — was passed over in silence.
 */
export function readLiurenOptions(params: URLSearchParams): LiurenOptions {
  return readDeclared('liuren', params, { ...DEFAULT_LIUREN_OPTIONS });
}

/**
 * The 七政四餘 divergences an address states, with the board's own defaults.
 *
 * One reader for the four endpoints, for the reason 六壬 has one. Written out
 * four times it read `luohou` and `ziqi` — the two with a second implemented
 * value — so `qizheng.xiudu=shoushi` was passed over and the board came back
 * on the 距星 frame under an address naming the 授時曆's table.
 */
export function readQizhengOptions(params: URLSearchParams): QizhengOptions {
  return readDeclared('qizheng', params, { ...DEFAULT_QIZHENG_OPTIONS });
}

/**
 * The 太乙 divergences an address states, with the board's own defaults.
 *
 * Every one of them had a single implemented value once, which is why the
 * four endpoints passed `DEFAULT_TAIYI_OPTIONS` straight through and an
 * address asking for the 月計 got the 歲計 in silence. A parameter with one
 * value is not a parameter nobody may name — it is one whose other values
 * come back a 501.
 */
export function readTaiyiOptions(params: URLSearchParams): TaiyiOptions {
  const options = readDeclared('taiyi', params, { ...DEFAULT_TAIYI_OPTIONS });
  const given: Record<string, string> = {};
  for (const [name, value] of params) {
    if (name.startsWith('taiyi.')) given[name.slice('taiyi.'.length)] = value;
  }
  refuseOtherRegister(given, (parameter) => `taiyi.${parameter.id}`);
  return options;
}

export interface ReadMoment {
  moment: Moment;
  place: Place;
  label?: string | undefined;
}

/**
 * The instant the address asks about.
 *
 * **A date without a time is noon on that date, not the hour it is asked at.**
 * Falling back to the clock would make the same address answer with a
 * different chart every time, which is the one thing a chart may never do: it
 * is a pure function of its URL, and a saved one has to reproduce. Noon is
 * the convention `bornTime` already declares. Omitting *both* is the other
 * case entirely — there the instant of asking is the instant that is cast.
 */
export function readMoment(params: URLSearchParams): ReadMoment {
  const { place, label, meridianAssumed } = readPlace(params);
  const now = currentMoment(place.timezone);
  const date = params.get('date');

  const input = {
    date: date ?? now.date,
    time: params.get('time') ?? (date === null ? now.time : '12:00'),
    timezone: place.timezone,
  };
  if (meridianAssumed) place.longitude = zoneMeridian(input);

  const moment = resolveMoment(input, place, readOptions(params), ephemerisContext());

  return { moment, place, label };
}

/**
 * 年命 — the birth to be looked up inside a chart, when one is asked for.
 *
 * `born=1990-06-01` is the whole of what is required; `bornTime` and `bornTz`
 * exist because a birth within hours of 立春 belongs to the year before, and
 * there the hour and the zone decide it. Everything else about the birth is
 * never asked for and never sent: only the year pillar is read from it.
 *
 * `gender` is read for the direction of the 行年 count and for nothing else —
 * the rule runs forward from 寅 or back from 申 — and without it only the
 * 本命 is placed.
 *
 * Nothing here is inferred. No birth, no 年命, and an unreadable one is an
 * error rather than a silently dropped parameter: a chart that quietly lost
 * the birth it was asked to place looks exactly like one that never had it.
 */
export function readNianming(
  params: URLSearchParams,
  chart: { moment: Moment },
): { birthYear: Ganzhi; years?: number; gender?: Gender } | undefined {
  const born = params.get('born');
  if (!born) return undefined;

  const place = readPlace(params).place;
  const input: LocalMoment = {
    date: born,
    // Noon for a date given alone: it decides nothing but a birth within
    // hours of 立春, and there the hour has to be given.
    time: params.get('bornTime') ?? '12:00',
    timezone: params.get('bornTz') ?? place.timezone,
  };
  const birth = resolveMoment(
    { ...input },
    { ...place, timezone: input.timezone, longitude: zoneMeridian(input) },
    chart.moment.options,
    ephemerisContext(),
  );

  const gender = params.get('gender');
  if (gender !== null && gender !== 'male' && gender !== 'female') {
    throw new ChartError('UNKNOWN_IDENTIFIER', { parameter: 'gender', value: gender });
  }

  const options = readNianmingOptions(params);

  return {
    birthYear: birth.pillars.year,
    ...(gender ? { years: yearsLived(birth, chart.moment, options), gender } : {}),
  };
}

/**
 * The count of years the 行年 steps by, read the same way everywhere.
 *
 * Literally everywhere, which it was not: this coerced an unrecognised count
 * to 虛歲 and the reader beside it refused the same string, so one address
 * answered two ways depending on which function opened it.
 */
export function readNianmingOptions(params: URLSearchParams): NianmingOptions {
  return readDeclared('nianming', params, { count: 'sui' } as NianmingOptions);
}

/**
 * The longest interval this surface will scan.
 *
 * The engine allows a year; a request is not the place to spend the seconds
 * that would take. A month is what somebody choosing a time actually looks
 * at, and it walks in under two seconds with true solar time on.
 */
export const MAX_WEB_SCAN_DAYS = 31;

export interface ReadInterval {
  from: LocalMoment;
  to: LocalMoment;
  place: Place;
  options: ChartOptions;
  label?: string | undefined;
}

/**
 * The two ends of a scan, and where it is made from.
 *
 * `from` and `to` are dates and both are required: an interval defaulting to
 * "now" is not an interval, and a scan is the one thing here that cannot be
 * asked without saying when. They open at midnight unless a time says
 * otherwise, because `from=2026-09-01` names a day and means all of it.
 */
export function readInterval(params: URLSearchParams): ReadInterval {
  const from = params.get('from');
  const to = params.get('to');

  if (!from) throw new ChartError('INVALID_DATE', { date: '' });
  if (!to) throw new ChartError('INVALID_DATE', { date: '' });

  const { place, label, meridianAssumed } = readPlace(params);
  const opens: LocalMoment = { date: from, time: params.get('fromTime') ?? '00:00', timezone: place.timezone };
  const closes: LocalMoment = { date: to, time: params.get('toTime') ?? '00:00', timezone: place.timezone };

  if (meridianAssumed) place.longitude = zoneMeridian(opens);

  const days = daysBetween(opens, closes);
  if (days > MAX_WEB_SCAN_DAYS) {
    throw new ChartError('INTERVAL_TOO_LONG', {
      days: Math.ceil(days),
      maximum: MAX_WEB_SCAN_DAYS,
    });
  }

  return { from: opens, to: closes, place, options: readOptions(params), label };
}

/** Whole days between two dates, near enough to refuse an interval by. */
function daysBetween(from: LocalMoment, to: LocalMoment): number {
  return (Date.parse(`${to.date}T00:00Z`) - Date.parse(`${from.date}T00:00Z`)) / 86_400_000;
}

/** One identifier or a list of them off an address, each checked. */
function checked(params: URLSearchParams) {
  const refuse = (parameter: string, value: string): never => {
    throw new ChartError('UNKNOWN_IDENTIFIER', { parameter, value });
  };
  const one = <T extends string>(name: string, known: readonly string[]): T | undefined => {
    const value = params.get(name);
    if (value === null || value === '') return undefined;
    return known.includes(value) ? (value as T) : refuse(name, value);
  };
  const many = <T extends string>(name: string, known: readonly string[]): T[] =>
    (params.get(name) ?? '')
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => (known.includes(entry) ? (entry as T) : refuse(name, entry)));
  const ids = (entries: readonly { id: string }[]): string[] => entries.map((entry) => entry.id);
  return { one, many, ids };
}

/** What the almanac is asked to leave out. */
const barsAsked = (params: URLSearchParams): AlmanacBarId[] =>
  checked(params).many<AlmanacBarId>('clearOf', ALMANAC_BAR_IDS);

/** Refuses the criteria the board being walked has not, by the name on the wire. */
export function refuseUnreadCriteria(params: URLSearchParams, { system }: ChartOptions): void {
  const names: Record<Exclude<FamilyCriterion, 'purpose' | 'jielu'>, string> = {
    spirit: 'spirit',
    stem: 'stem',
    minStrength: 'minStrength',
    requires: 'with',
    excludes: 'without',
    benming: 'born',
    xishen: 'xishen',
  };
  requireReadCriteria(system, {
    ...Object.fromEntries(Object.entries(names).filter(([, name]) => params.get(name))),
    // One field carries three, and one of the three is an hour's.
    ...(barsAsked(params).includes('jielu') ? { jielu: 'clearOf=jielu' } : {}),
  });
}

/** What a scan of boards of the day was asked for. See `readCriteria`. */
export function readDayCriteria(params: URLSearchParams): DayScanCriteria {
  const { one, many, ids } = checked(params);
  const gate = one<GateId>('gate', ids(GATES));
  const star = one<DayStarId>('star', ids(DAY_STARS));
  const clearOf = barsAsked(params);
  const directions = many<Direction>('towards', DIRECTIONS);
  return {
    ...(gate ? { gate } : {}),
    ...(star ? { star } : {}),
    ...(directions.length ? { directions } : {}),
    ...(one('xishen', ['true', 'false']) === 'true' ? { xishen: true } : {}),
    ...(clearOf.length ? { clearOf: clearOf as DayScanCriteria['clearOf'] } : {}),
  };
}

/**
 * What the scan was asked for.
 *
 * Every identifier is checked against the ones the engine knows. An unchecked
 * one would not fail: it would match nothing, and the answer would say the
 * arrangement never occurred — which is what a correct question can also be
 * told, and indistinguishable from it.
 */
export function readCriteria(params: URLSearchParams): ScanCriteria {
  const criteria: ScanCriteria = {};
  const { one, many, ids } = checked(params);

  // 本命 as a criterion: the palaces the person's own year stands on, which
  // is the half of 「年命乘本局吉星奇門生旺之方」 that can be computed. What
  // makes a palace worth standing on is the other criteria.
  const born = params.get('born');
  if (born) {
    const place = readPlace(params).place;
    const input: LocalMoment = {
      date: born,
      time: params.get('bornTime') ?? '12:00',
      timezone: params.get('bornTz') ?? place.timezone,
    };
    criteria.benming = resolveMoment(
      input,
      { ...place, timezone: input.timezone, longitude: zoneMeridian(input) },
      readOptions(params),
      ephemerisContext(),
    ).pillars.year;
  }

  const gate = one<GateId>('gate', ids(ALL_GATES));
  const star = one<StarId>('star', ids(STARS));
  // Every name a board can carry and not one plate's eight: a scan crosses terms.
  const spirit = one<SpiritId>('spirit', SPIRIT_IDS);
  const stem = one<StemId>('stem', ids(STEMS));
  const minStrength = one<StrengthId>('minStrength', STRENGTHS);
  const directions = many<Direction>('towards', DIRECTIONS);
  const excludes = many<PatternId>('without', PATTERN_IDS);
  const requires = many<PatternId>('with', PATTERN_IDS);

  if (gate) criteria.gate = gate;
  if (star) criteria.star = star;
  if (spirit) criteria.spirit = spirit;
  if (stem) criteria.stem = stem;
  if (minStrength) criteria.minStrength = minStrength;
  if (directions.length) criteria.directions = directions;
  if (excludes.length) criteria.excludes = excludes;
  if (requires.length) criteria.requires = requires;
  const clearOf = barsAsked(params);
  if (clearOf.length) criteria.clearOf = clearOf;

  return criteria;
}

export const DIRECTIONS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const;
export const STRENGTHS = ['wang', 'xiang', 'xiu', 'qiu', 'si'] as const;
