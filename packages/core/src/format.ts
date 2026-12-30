import type { MessageKey, Translator } from '@shipan/i18n';
import type { Almanac, NineStarSeat, YearGodSeat } from './almanac.js';
import { ELEMENTS, type Bazi } from './bazi/index.js';
import { palace, YUAN_HANZI, YUAN_PINYIN, type QimenChart } from './dunjia/index.js';
import type { DayChart } from './dunjia/rijia.js';
import type { MonthChart, YearChart } from './dunjia/nianjia.js';
import { BRANCHES, type Ganzhi } from './ganzhi.js';
import type { LunarDate } from './lunar.js';
import {
  COURSE_NAMES,
  KETI,
  LIUREN_RULES,
  TRANSMISSION_NAMES,
  type Course,
  type LiurenBoard,
  type Transmission,
} from './liuren.js';
import { NIANMING_NAMES, type Nianming, type Placement, type Seat } from './nianming.js';
import type { Moment } from './pillars.js';
import { combinationOf, divergencesInForce } from './parameters.js';
import { WITNESSES, type Witness, type WitnessId } from './witnesses.js';
import type { ChartOptions } from './types.js';
import {
  MOTIONS,
  type Placement as QizhengPlacement,
  type QizhengBoard,
} from './qizheng.js';
import type { AlmanacBarId, DayScanMatch, ScanMatch } from './scan.js';
import type { ZiweiBoard, ZiweiPalace } from './ziwei/index.js';
import {
  taiyiPalace,
  type AnyTaiyiBoard,
  isTaiyiDay,
  isTaiyiHour,
  type TaiyiGod,
  type TaiyiPattern,
  type TaiyiSide,
} from './taiyi.js';
import type { SolarTerm } from './solar-terms.js';
import { qizhengFrameKey, sayGanzhi } from './labels.js';
import { fromJulianDay } from './time.js';

/**
 * The dense rendering, for a terminal and for an agent.
 *
 * Every name is printed as the hanzi it is, followed by a gloss in the
 * requested locale. Neither stands alone: the hanzi is the name, and a reader
 * who does not read Chinese still needs to know that 休門 is the gate of rest.
 * An agent gets both and can quote either.
 *
 * Nothing here decides anything. The engine reports arrangements and what the
 * tradition calls them, and these functions report that more legibly — in the
 * order the engine found them, never sorted by fortune, which would be this
 * layer inventing a ranking the engine refuses to have.
 */

/**
 * A name in its script and said aloud: `休門 xiūmén`.
 *
 * The hanzi *is* the name, and it stays: without it nothing here can be
 * checked against a book or a second implementation. The pinyin is beside it
 * because this output is read by someone who does not read Chinese, and for
 * them a glyph is a shape with no sound — they cannot say it, look it up, or
 * ask anyone about it. The transliteration is what turns the name into
 * something they can carry out of the terminal.
 *
 * It is not a locale and does not vary with one: 休門 is xiūmén to an Italian
 * reader and to an English one. Only the gloss beside it changes.
 */
function glyph(entity: { hanzi: string; pinyin: string; symbol?: string }): string {
  // The trigram drawn leads the trigram written, where there is one. Only a
  // palace has it, and not the centre, so every other name here is unchanged.
  const written = entity.symbol ? `${entity.symbol} ${entity.hanzi}` : entity.hanzi;
  return `${written} ${entity.pinyin}`;
}

/**
 * `Rest 休門 xiūmén` — the word first, the name after it.
 *
 * The word goes first and the name second, because most people reading this
 * cannot read the glyph, and a line they cannot read is a line they skip.
 */
function named(
  entity: { hanzi: string; pinyin: string; symbol?: string },
  key: MessageKey,
  t: Translator,
): string {
  return `${t(key)} ${glyph(entity)}`;
}

/**
 * How many columns a string takes in a terminal.
 *
 * Hanzi occupy two and Latin letters one. Counting code points would misalign
 * every table on the page.
 */
function printedWidth(value: string): number {
  let printed = 0;
  for (const character of value) printed += /[⺀-鿿＀-｠]/.test(character) ? 2 : 1;
  return printed;
}

function pad(value: string, width: number): string {
  return value + ' '.repeat(Math.max(0, width - printedWidth(value)));
}

/**
 * Rows of cells laid out as a table, each column as wide as its own content.
 *
 * The widths used to be constants. That is a thing which works in exactly one
 * language: every one of them had been measured against English, and in
 * Italian — where `Ricchezza Indiretta` stands for `Indirect Wealth` — several
 * overflowed and welded two columns into one unreadable word. Some overflowed
 * in English too, once a cell held three concealed stems instead of two.
 *
 * A width read off the content cannot do that, in any locale, however long a
 * name the transliteration adds. The last cell of a row is never padded, so
 * no line carries trailing blanks.
 */
function columns(rows: readonly (readonly string[])[], gutter = 2): string[] {
  const widths: number[] = [];
  for (const row of rows) {
    for (const [index, cell] of row.entries()) {
      widths[index] = Math.max(widths[index] ?? 0, printedWidth(cell));
    }
  }

  return rows.map((row) =>
    row
      .map((cell, index) =>
        index === row.length - 1 ? cell : pad(cell, (widths[index] as number) + gutter),
      )
      .join(''),
  );
}

/** The same, indented two spaces, which is how every block here is set. */
function table(rows: readonly (readonly string[])[], gutter = 2): string[] {
  return columns(rows, gutter).map((line) => `  ${line}`);
}

function ganzhi(pair: Ganzhi, t: Translator): string {
  return `${sayGanzhi(pair, t)}  ${glyph(pair)}`;
}

function timeOf(julianDayUT: number, timezone: string): string {
  return fromJulianDay(julianDayUT, timezone).toFormat('yyyy-MM-dd HH:mm');
}

function term(solarTerm: SolarTerm, timezone: string, t: Translator): string {
  const gloss = named(solarTerm.term, `label.term.${solarTerm.term.id}` as MessageKey, t);
  return `${gloss}${t('cli.between.term')}${timeOf(solarTerm.julianDayUT, timezone)}`;
}

function lunar(date: LunarDate, t: Translator): string {
  const leap = date.leap ? `${t('cli.value.leapMonth')} ` : '';
  return `${date.year} · ${leap}${date.month}/${date.day}`;
}

/**
 * Where a year god stands, said in the reader's language.
 *
 * A branch for most of them and a stem for 歲德 and its 合, because that is
 * what the source gives and neither is turned into the other here.
 */
function seatOf(seat: YearGodSeat, t: Translator): string {
  if (seat.kind === 'branch') {
    return `${t(`label.branch.${seat.branch.id}` as MessageKey)} ${seat.branch.hanzi}`;
  }
  if (seat.kind === 'stem') {
    return `${t(`label.stem.${seat.stem.id}` as MessageKey)} ${seat.stem.hanzi}`;
  }
  if (seat.kind === 'trigram') {
    return `${t(`label.palace.${seat.trigram.id}` as MessageKey)} ${glyph(seat.trigram)}`;
  }
  if (seat.kind === 'mountain') {
    return `${t(`label.palace.${seat.palace.id}` as MessageKey)} ${glyph(seat.stem)}`;
  }
  if (seat.kind === 'pair') return seat.seats.map((one) => seatOf(one, t)).join(', ');
  // 金神 holds several at once, and they are said as a run rather than as a
  // list: the source names them that way too, 午未申酉.
  return seat.branches
    .map((b) => `${t(`label.branch.${b.id}` as MessageKey)} ${b.hanzi}`)
    .join(', ');
}

/**
 * The nine in three rows with the south at the top, as a board is printed.
 *
 * Every cell says its direction, so the arrangement is a help and not a code.
 */
function nineStars(seats: readonly NineStarSeat[], t: Translator): string[] {
  const cells = [[4, 9, 2], [3, 5, 7], [8, 1, 6]].map((row) =>
    row.map((number) => {
      const { palace, star } = seats.find((seat) => seat.palace.number === number) as NineStarSeat;
      const where = t(`label.palace.${palace.id}` as MessageKey);
      return `${where} · ${star.hanzi} ${star.pinyin} ${t(`label.ninestar.${star.id}` as MessageKey)}`;
    }),
  );
  const width = Math.max(...cells.flat().map(printedWidth));
  return cells.map((row) => `    ${row.map((cell) => pad(cell, width)).join('   ').trimEnd()}`);
}

export function formatAlmanac(page: Almanac, t: Translator): string {
  // Two lines, because they answer two questions. The first is what kind of
  // day this is; the second is which way things stand, which is the axis
  // dunjia shares with the almanac and no other art here has.
  const gods = page.yearGods
    .map(
      (god) =>
        `${god.hanzi} ${god.pinyin} ${t(`label.yeargod.${god.id}` as MessageKey)} → ${seatOf(god.seat, t)}`,
    )
    .join('\n' + ' '.repeat(24));
  // The virtues of the month: where each sits, and 「所值之日」 marked where
  // this day is one of them.
  const virtues = page.monthGods
    .map((god) => {
      const seat = god.seat ? seatOf(god.seat, t) : t('cli.none');
      return `${god.hanzi} ${god.pinyin} → ${seat}${god.onDay ? ' ·' : ''}`;
    })
    .join('   ');

  const month = page.monthBearings.map(
    ({ id, hanzi, pinyin, palace }) =>
      `${hanzi} ${pinyin} ${t(`label.monthbearing.${id}` as MessageKey)} → ${t(`label.palace.${palace.id}` as MessageKey)} ${glyph(palace)}`,
  );

  // The 神煞 the day carries, and only those: the list is mostly absences —
  // 天赦 falls a few times a year — and printing every «no» would bury the one
  // «yes». What each is *for* is 宜忌 and is not here.
  const seasonal = page.shensha
    .filter((god) => god.onDay)
    .map(
      (god) =>
        `${god.hanzi} ${god.pinyin} ${t(`label.shensha.${god.id}` as MessageKey)} ${god.valence.hanzi}`,
    )
    .join('   ');

  return [
    `  ${pad(t('cli.field.jianchu'), 20)}${officer(page, t)}`,
    ...(seasonal ? [`  ${pad(t('cli.field.shensha'), 20)}  ${seasonal}`] : []),
    `  ${pad(t('cli.field.monthGods'), 20)}  ${virtues}`,
    // The year's own pillar, then the gods that stand on it. A middle dot
    // and not a dash: the pillar is hanzi and the mark sits against it, and
    // `→` is spoken for one level down, where each god names its seat.
    `  ${pad(t('cli.field.yearGods'), 20)}${page.year.hanzi} · ${gods}`,
    `${' '.repeat(24)}${t('cli.value.luohouApart')}`,
    `  ${pad(t('cli.field.monthBearings'), 20)}  ${month.join('\n' + ' '.repeat(24))}`,
    `${' '.repeat(24)}${t('cli.value.dayuejianSame')}`,
    `  ${pad(t('cli.field.yearStars'), 20)}  紫白 zǐbái`,
    ...nineStars(page.nineStars.year, t),
    `  ${pad(t('cli.field.monthStars'), 20)}  紫白 zǐbái`,
    ...nineStars(page.nineStars.month, t),
  ].join('\n');
}

/**
 * The day's officer, said with its ganzhi.
 *
 * The pillar is printed beside it because the page's day is not always the
 * chart's: it turns on 120°E and on the date. A reader who sees the two agree
 * learns nothing and loses nothing; a reader who sees them differ has been
 * told why in the one place it could matter.
 */
function officer(page: Almanac, t: Translator): string {
  const name = `${page.officer.hanzi} ${page.officer.pinyin} ${t(`label.officer.${page.officer.id}` as MessageKey)}`;
  const doubled = page.doubled ? `  (${t('cli.value.jianchuDoubled')})` : '';
  // The lodge carries its 七政 because that is half of how it is named — 鬼 is
  // 鬼金 to anyone who has met it, and the planet is what ties the count to a
  // weekday and lets a reader catch it if it ever slipped.
  const lodge = `${page.lodge.hanzi}${page.lodge.planet.hanzi} ${page.lodge.pinyin} ${t(`label.lodge.${page.lodge.id}` as MessageKey)}`;
  // The god carries its 吉 or 凶 as a `Pattern` does: the source names and
  // weighs it in one line, and what it hangs on that — the 宜忌 — is not here.
  const god = `${page.god.hanzi} ${page.god.pinyin} ${t(`label.daygod.${page.god.id}` as MessageKey)} ${page.god.valence.hanzi}`;
  return `${name}  · ${page.day.hanzi}${doubled}  ·  ${lodge}  ·  ${god}`;
}

/**
 * The instant, its pillars, and the calendrical facts they rest on.
 *
 * `almanac` is false in two places and neither for tidiness.
 *
 * **The prompt**, because the officer is a function of the month branch and
 * the day branch, **both of which the block below already prints**, so a model
 * handed the two together reads one datum twice and calls the second a
 * corroboration of the first.
 *
 * **The Four Pillars**, because there the same instant is read as a person.
 * 曆注 weighs a day as the occasion of an undertaking and a birth is not an
 * undertaking; no source reads this page against a nativity; and 天德 月德
 * 天馬 劫煞 三合 六合 太陰 白虎 大耗 are names the 八字 tradition also uses and
 * derives otherwise, so beside four pillars a reader folds two arts into one.
 * The double-counting argument holds there too, and by eye rather than by
 * inference: the two branches the officer comes from are inches above it.
 *
 * Everywhere else the layer is shown, because everywhere else the pillars
 * describe an instant rather than somebody. See `docs/history/` phase 15 and the
 * tests that keep both of these true.
 */
export function formatMoment(
  moment: Moment,
  t: Translator,
  {
    almanac = true,
    divergences,
  }: {
    almanac?: boolean;
    /**
     * The board this instant is being read for, and its own options.
     *
     * Given wherever a board is being printed, which is everywhere but the
     * bare calendar: the block under the pillars says which schools laid it.
     * The moment's own options are added to these, since a board carries its
     * own divergences and stands on the pillars'.
     */
    divergences?: { board: string; options: object };
  } = {},
): string {
  const zone = moment.input.timezone;
  const fields: string[][] = [
    [t('cli.field.local'), moment.local],
    [t('cli.field.utc'), moment.utc],
  ];

  if (moment.options.trueSolarTime) {
    // One count of minutes, rounded once: rounded apart, the seconds past
    // 59.5 printed as `:60` beside an hour that had not moved. The wrap is
    // for the last half-minute of the day, which rounds to the top of the
    // next one; the date it lands on is `dayShift`'s to report, not this line's.
    const minutesOfDay = Math.round(moment.solar.hour * 60) % 1440;
    const hours = Math.floor(minutesOfDay / 60);
    const minutes = minutesOfDay % 60;
    fields.push([
      t('cli.field.solar'),
      `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}` +
        `  (${t('cli.field.correction')} ${t('cli.value.minutes', { value: moment.solar.correctionMinutes.toFixed(1) })})`,
    ]);
  } else {
    // Said as well when it is off: a line that is only missing tells nobody
    // which clock the hour was read from.
    fields.push([t('cli.field.solar'), t('cli.value.clockHour')]);
  }

  fields.push(
    [t('cli.field.term'), term(moment.solarTerm, zone, t)],
    [t('cli.field.jie'), term(moment.jie, zone, t)],
    [t('cli.field.lunar'), lunar(moment.lunar, t)],
  );
  if (almanac) fields.push([t('cli.field.jianchu'), officer(moment.almanac, t)]);

  // One pillar to a line rather than four across the page. Said in words and
  // then in glyphs and then aloud, a pillar is some forty columns wide, and
  // four of those is a table nothing can show without folding it in half.
  const pillars = (['year', 'month', 'day', 'hour'] as const).map((position) => [
    t(`cli.column.${position}` as MessageKey),
    sayGanzhi(moment.pillars[position], t),
    glyph(moment.pillars[position]),
  ]);

  return [
    `${t('cli.heading.moment')}`,
    ...table(fields, 4),
    '',
    `${t('cli.heading.pillars')}`,
    ...table(pillars),
    ...(divergences ? ['', formatDivergences(divergences.board, divergences.options, moment.options, t)] : []),
  ].join('\n');
}

/**
 * Which schools the board was laid by, whether or not anybody chose them.
 *
 * **The default is in here.** A reader who moved nothing is exactly the reader
 * who does not know a choice was made on their behalf, and a board handed to a
 * model without this is a board that reads as *the* board of its instant. See
 * `docs/parameters.md` § "A declared default is not a hidden school" and
 * `docs/readings.md` § "The school travels with the board".
 *
 * **Derived, and that is the whole of why it is here rather than written into
 * six formatters.** What appears is every divergence of this board and of the
 * layers under it that the engine computes more than one value of; a school
 * landing in `parameters.ts` says itself on every surface the same day, and
 * nothing in this file knows which schools exist.
 *
 * A parameter with one implemented value says nothing: what would be reported
 * is not a school but the absence of a second one, which is `TODO.md` § 1's
 * business and not a board's.
 */
/**
 * The divergences in force, said — a pair of words apiece.
 *
 * The block above sets them in two columns and the drawing writes them one to
 * a line, so what is shared is the saying and not the setting. A surface that
 * has room for a table gets a table; the picture, which travels furthest from
 * the page that made it, gets the same words in the space it has.
 */
export function saidDivergences(
  board: string,
  options: object,
  layers: object | null,
  t: Translator,
): readonly { label: string; said: string }[] {
  return divergencesInForce(board, options, layers).map(({ parameter, value }) => ({
    label: t(parameter.label as MessageKey),
    said: t(value.says as MessageKey),
  }));
}

/**
 * The same, as finished lines — for a surface that draws rather than sets.
 *
 * The seam is here and not at four callers: a drawing writes what it is
 * handed, so the one place that decides how a divergence reads on a picture is
 * this one. `saidDivergences` stays beside it for a caller that has a table.
 */
export function divergenceLines(
  board: string,
  options: object,
  layers: object | null,
  t: Translator,
): string[] {
  // The seam is the catalog's: an em dash in English, where several glosses
  // carry a colon of their own, and a space in Italian, whose labels open a
  // sentence the value closes.
  const between = t('cli.between.said');
  const lines = saidDivergences(board, options, layers, t).map(
    (row) => `${row.label}${between}${row.said}`,
  );
  const combination = saidCombination(board, options, t);
  return combination === undefined ? lines : [...lines, combination];
}

/** A witness as a reader meets it: the title written and said, and its year. */
function sayWitness(id: WitnessId, t: Translator): string {
  const witness: Witness = WITNESSES[id];
  const title =
    witness.name !== undefined
      ? `${witness.name.hanzi} ${witness.name.pinyin}`
      : (witness.latin ?? t('label.witness.engine'));
  return witness.year === undefined ? title : `${title} (${witness.year})`;
}

/**
 * Who lays the combination the board stands on, in a sentence.
 *
 * `combinationOf` is the fact and this is the saying, kept apart for the
 * reason the divergences are: a surface with a structure of its own takes the
 * fact, and the transcript, the prompt's fence and the drawing take the line.
 * It is the engine's statement about its shelf and never a verdict on the
 * board — a combination no text lays is still a board, laid as declared.
 */
export function saidCombination(board: string, options: object, t: Translator): string | undefined {
  const combination = combinationOf(board, options);
  if (combination === undefined) return undefined;

  const names = (ids: readonly WitnessId[]): string =>
    ids.map((id) => sayWitness(id, t)).join(t('cli.combination.and'));

  switch (combination.state) {
    case 'together':
      return t('cli.combination.together', { witnesses: names(combination.by) });
    case 'apart':
      return t('cli.combination.apart');
    case 'unattributed':
      if (combination.together.length > 0) {
        return t('cli.combination.unattributedBeside', { witnesses: names(combination.together) });
      }
      return combination.attributed
        ? t('cli.combination.unattributedApart')
        : t('cli.combination.unattributed');
  }
}

export function formatDivergences(
  board: string,
  options: object,
  layers: object | null,
  t: Translator,
): string {
  const inForce = divergencesInForce(board, options, layers);
  const combination = saidCombination(board, options, t);
  if (inForce.length === 0 && combination === undefined) return '';

  const rows = saidDivergences(board, options, layers, t).map((row) => [row.label, row.said]);

  // No `note` here: a note compares the readings a form lists, and this block
  // names one of them.

  // Who lays the combination, last: it is about all the rows above and about
  // the parameters that have no row, so it closes the block rather than
  // joining the table.
  return [
    `${t('cli.heading.divergences')}`,
    ...table(rows),
    ...(combination === undefined ? [] : [...(rows.length ? [''] : []), `  ${combination}`]),
  ].join('\n');
}

/**
 * A board of the day, said in full: what the three days share, what the day
 * has alone, and the nine palaces.
 *
 * One table and not three. A palace of the hour board answers three questions
 * and this one answers one — what stands in it — there being no plate of stems
 * under the gates and nothing weighed against a season.
 */
export function formatDayChart(chart: DayChart, t: Translator): string {
  const rest = chart.palaces.find((cell) => cell.palace.number === chart.rest.number);
  const taiyi = chart.palaces.find((cell) => cell.palace.number === chart.taiyi.number);
  const seat = (palace: DayChart['rest']): string =>
    named(palace, `label.palace.${palace.id}` as MessageKey, t);

  return [
    `${t('cli.heading.qimenDay')}`,
    ...table(
      [
        [
          t('cli.field.dayHalf'),
          `${chart.yang ? t('cli.value.yangDun') : t('cli.value.yinDun')} · ` +
            `${chart.term.hanzi} ${chart.term.pinyin} ${t(`label.term.${chart.term.id}` as MessageKey)}`,
        ],
        [
          t('cli.field.dayGate'),
          `${rest?.gate ? named(rest.gate, `label.gate.${rest.gate.id}` as MessageKey, t) : t('cli.none')} → ${seat(chart.rest)}`,
        ],
        [
          t('cli.field.dayStar'),
          `${taiyi ? named(taiyi.star, `label.dayStar.${taiyi.star.id}` as MessageKey, t) : t('cli.none')} → ${seat(chart.taiyi)}`,
        ],
        [
          `${t('cli.field.xishen')} ${chart.xishen.hanzi} ${chart.xishen.pinyin}`,
          t('cli.value.xishenHour', {
            palace: seat(chart.xishen.palace),
            hour: named(chart.xishen.hour, `label.branch.${chart.xishen.hour.id}` as MessageKey, t),
          }),
        ],
      ],
      4,
    ),
    '',
    `${t('cli.heading.palaces')}`,
    ...table([
      [t('cli.column.palace'), t('cli.column.gate'), t('cli.column.star')],
      ...chart.palaces.map((cell) => [
        `${cell.palace.number} ${seat(cell.palace)}`,
        cell.gate ? named(cell.gate, `label.gate.${cell.gate.id}` as MessageKey, t) : t('cli.none'),
        named(cell.star, `label.dayStar.${cell.star.id}` as MessageKey, t),
      ]),
    ]),
    '',
    `${t('cli.heading.dayHours')}`,
    ...table([
      [t('cli.column.hour'), t('cli.column.hourGod'), t('cli.column.hourMarks')],
      ...chart.hours.map((hour) => [
        ganzhi(hour.ganzhi, t),
        `${hour.god.hanzi} ${hour.god.pinyin} ${t(`label.daygod.${hour.god.id}` as MessageKey)} ${hour.god.valence.hanzi}`,
        hour.marks.length === 0
          ? t('cli.none')
          : hour.marks
              .map(
                (mark) =>
                  `${mark.hanzi} ${mark.pinyin} ${t(`label.hourmark.${mark.id}` as MessageKey)}` +
                  (mark.valence ? ` ${mark.valence.hanzi}` : ''),
              )
              .join(' · '),
      ]),
    ]),
  ].join('\n');
}

/**
 * The board of a year: the year, its 元, the ju, the chief, and the nine
 * palaces in two tables.
 *
 * Two tables and not the hour board's four, because the year board carries
 * what its holders lay and no more: no strengths, there being no season to
 * weigh a star against, and no hexagrams or configurations, which are the
 * hour board's.
 */
export function formatYearChart(chart: YearChart, t: Translator): string {
  const yuan = named(chart.yuan, `label.yuan.${chart.yuan.id}` as MessageKey, t);
  return formatPillarBoard(chart, t, t('cli.heading.qimenYear'), [
    [t('cli.field.yearPillar'), ganzhi(chart.year, t)],
    [t('cli.field.yearPeriod'), t('cli.value.yearPeriod', { yuan, year: String(chart.yuan.opened) })],
  ]);
}

/**
 * The board of a month: the month, the year whose five it falls in, and the
 * rest as the year's, the two being one procedure on two pillars.
 */
export function formatMonthChart(chart: MonthChart, t: Translator): string {
  const yuan = named(chart.yuan, `label.yuan.${chart.yuan.id}` as MessageKey, t);
  return formatPillarBoard(chart, t, t('cli.heading.qimenMonth'), [
    [t('cli.field.monthPillar'), ganzhi(chart.month, t)],
    [t('cli.field.yearPillar'), ganzhi(chart.year, t)],
    [
      t('cli.field.monthPeriod'),
      t('cli.value.monthPeriod', {
        yuan,
        opener: ganzhi(chart.yuan.opener, t),
        year: String(chart.yuan.opened),
      }),
    ],
  ]);
}

/** What a board laid on a pillar prints under the rows that say which pillar. */
function formatPillarBoard(
  chart: YearChart | MonthChart,
  t: Translator,
  heading: string,
  cast: string[][],
): string {
  const where = (cell: YearChart['palaces'][number], full: boolean): string =>
    full
      ? `${cell.palace.number} ${named(cell.palace, `label.palace.${cell.palace.id}` as MessageKey, t)}`
      : `${cell.palace.number} ${glyph(cell.palace)}`;
  return [
    heading,
    ...table(
      [
        ...cast,
        [t('cli.field.ju'), `${t('cli.value.yinDun')} ${chart.ju.number}`],
        [
          t('cli.field.instrument'),
          named(chart.instrument, `label.stem.${chart.instrument.id}` as MessageKey, t),
        ],
        [
          t('cli.field.chief'),
          `${named(chart.chief.star, `label.star.${chart.chief.star.id}` as MessageKey, t)} → ` +
            `${named(chart.chief.palace, `label.palace.${chart.chief.palace.id}` as MessageKey, t)}`,
        ],
        [
          t('cli.field.chiefGate'),
          `${named(chart.chiefGate.gate, `label.gate.${chart.chiefGate.gate.id}` as MessageKey, t)} → ` +
            `${named(chart.chiefGate.palace, `label.palace.${chart.chiefGate.palace.id}` as MessageKey, t)}`,
        ],
      ],
      4,
    ),
    '',
    `${t('cli.heading.palaces')}`,
    ...table([
      [t('cli.column.palace'), t('cli.column.earth'), t('cli.column.heaven')],
      ...chart.palaces.map((cell) => [
        where(cell, true),
        named(cell.earth, `label.stem.${cell.earth.id}` as MessageKey, t),
        named(cell.heaven, `label.stem.${cell.heaven.id}` as MessageKey, t),
      ]),
    ]),
    ...lodging(chart, t),
    '',
    `${t('cli.heading.standing')}`,
    ...table([
      [t('cli.column.palace'), t('cli.column.star'), t('cli.column.gate'), t('cli.column.spirit')],
      ...chart.palaces.map((cell) => [
        where(cell, false),
        named(cell.star, `label.star.${cell.star.id}` as MessageKey, t),
        cell.gate ? named(cell.gate, `label.gate.${cell.gate.id}` as MessageKey, t) : t('cli.none'),
        cell.spirit
          ? named(cell.spirit, `label.spirit.${cell.spirit.id}` as MessageKey, t)
          : t('cli.none'),
      ]),
    ]),
  ].join('\n');
}

/** The Qi Men chart: the ju, the chief, and the nine palaces. */
export function formatQimenChart(chart: QimenChart, t: Translator): string {
  const dun = chart.ju.yang ? t('cli.value.yangDun') : t('cli.value.yinDun');
  const yuan = named(
    { hanzi: YUAN_HANZI[chart.ju.yuan], pinyin: YUAN_PINYIN[chart.ju.yuan] },
    `label.yuan.${chart.ju.yuan}` as MessageKey,
    t,
  );

  // Under zhirun the ju's term is worth a word of its own: it can be a term
  // the Sun has not reached yet (超神), or a repeated one (閏). Under chaibu
  // it is always the term in force, which the moment above already shows.
  const served =
    chart.options.method === 'zhirun'
      ? ` · ${chart.ju.leap ? '閏' : ''}${chart.ju.term.hanzi} ${chart.ju.leap ? 'rùn' : ''}${chart.ju.term.pinyin} ${
          chart.ju.leap
            ? t('cli.value.leapTerm', {
                term: t(`label.term.${chart.ju.term.id}` as MessageKey),
              })
            : t(`label.term.${chart.ju.term.id}` as MessageKey)
        }`
      : '';

  const lines = [
    `${t('cli.heading.qimen')}`,
    ...table(
      [
        [t('cli.field.ju'), `${dun} ${chart.ju.number} · ${yuan}${served}`],
        [
          t('cli.field.instrument'),
          named(chart.instrument, `label.stem.${chart.instrument.id}` as MessageKey, t),
        ],
        [
          t('cli.field.chief'),
          `${named(chart.chief.star, `label.star.${chart.chief.star.id}` as MessageKey, t)} → ` +
            `${named(chart.chief.palace, `label.palace.${chart.chief.palace.id}` as MessageKey, t)}`,
        ],
        [
          t('cli.field.chiefGate'),
          `${named(chart.chiefGate.gate, `label.gate.${chart.chiefGate.gate.id}` as MessageKey, t)} → ` +
            `${named(chart.chiefGate.palace, `label.palace.${chart.chiefGate.palace.id}` as MessageKey, t)}`,
        ],
      ],
      4,
    ),
  ];

  const strong = (state: { id: string } | undefined): string =>
    state ? t(`label.strength.${state.id}` as MessageKey) : t('cli.none');
  // How it stands to the ground it is on, after how it stands to the season.
  // The two are different questions of the same thing and are told apart by
  // the glyph, which names the second and never the first.
  const stands = (relation: { id: string; hanzi: string; pinyin: string } | undefined): string =>
    relation ? ` · ${named(relation, `label.relation.${relation.id}` as MessageKey, t)}` : '';

  /**
   * The palace, named in full for the first table and in short for the others.
   *
   * The direction is what a reader needs to find the palace on the board, and
   * they need it once. Under the two tables that follow it, the first of which
   * has just given it three lines above, it is nine repetitions of a word
   * nobody is reading — and nine columns the tables cannot spare.
   */
  const where = (cell: (typeof chart.palaces)[number], full: boolean): string =>
    full
      ? `${cell.palace.number} ${named(cell.palace, `label.palace.${cell.palace.id}` as MessageKey, t)}`
      : `${cell.palace.number} ${glyph(cell.palace)}`;

  /**
   * Three tables and not one, because a palace answers three questions.
   *
   * What lies in it — the two plates of stems, which the ju and the hour fix.
   * What stands in it — the star, the gate and the spirit, which move. And how
   * those stand, to the season and to the ground they came to rest on.
   *
   * It used to be one table of six columns, which was already the widest thing
   * this prints and became unreadable once every name carried its reading as
   * well as its glyph: a hundred and seventy-six columns, which no terminal
   * shows and every terminal folds in half. Three tables of three or four are
   * each under a hundred, and the seam between them falls where the reading
   * has a seam anyway.
   */
  lines.push(
    '',
    `${t('cli.heading.palaces')}`,
    ...table([
      [t('cli.column.palace'), t('cli.column.earth'), t('cli.column.heaven')],
      ...chart.palaces.map((cell) => [
        where(cell, true),
        named(cell.earth, `label.stem.${cell.earth.id}` as MessageKey, t),
        named(cell.heaven, `label.stem.${cell.heaven.id}` as MessageKey, t),
      ]),
    ]),
    // Under the table and not in it: a fourth column empty on eight rows of
    // nine would cost every reader width to tell one of them something.
    ...lodging(chart, t),
    '',
    `${t('cli.heading.standing')}`,
    ...table([
      [t('cli.column.palace'), t('cli.column.star'), t('cli.column.gate'), t('cli.column.spirit')],
      ...chart.palaces.map((cell) => [
        where(cell, false),
        named(cell.star, `label.star.${cell.star.id}` as MessageKey, t),
        cell.gate ? named(cell.gate, `label.gate.${cell.gate.id}` as MessageKey, t) : t('cli.none'),
        cell.spirit
          ? named(cell.spirit, `label.spirit.${cell.spirit.id}` as MessageKey, t)
          : t('cli.none'),
      ]),
    ]),
    '',
    `${t('cli.heading.weighed')}`,
    ...table([
      [t('cli.column.palace'), t('cli.column.star'), t('cli.column.gate')],
      ...chart.palaces.map((cell) => [
        where(cell, false),
        `${strong(cell.starStrength)}${stands(cell.starRelation)}`,
        cell.gate ? `${strong(cell.gateStrength)}${stands(cell.gateRelation)}` : t('cli.none'),
      ]),
    ]),
    '',
    // A fourth table, and the only one with eight rows instead of nine: the
    // centre is a seat and not a trigram, so it makes no hexagram and a row
    // saying so would be a row about nothing.
    //
    // The name and no more. What the chapter this comes from reads in each
    // one is declined entire; `docs/refusals.md` says which refusals it would
    // cross. The note under the table is where the rule and its source are.
    `${t('cli.heading.hexagrams')}`,
    ...table([
      [
        t('cli.column.palace'),
        t('cli.column.gate'),
        t('cli.column.trigrams'),
        t('cli.column.hexagram'),
      ],
      ...chart.palaces
        .filter((cell) => cell.hexagram)
        .map((cell) => {
          const figure = cell.hexagram as NonNullable<typeof cell.hexagram>;
          return [
            where(cell, false),
            cell.gate ? named(cell.gate, `label.gate.${cell.gate.id}` as MessageKey, t) : '',
            `${figure.upper.symbol} ${figure.lower.symbol}`,
            // `glyph` already leads with the figure, as it does for a trigram:
            // the field is called the same thing and read the same way.
            named(figure, `label.hexagram.${figure.number}` as MessageKey, t),
          ];
        }),
    ]),
    t('cli.note.hexagrams'),
  );

  if (chart.patterns.length > 0) {
    lines.push(
      '',
      `${t('cli.heading.patterns')}`,
      // A middle dot and not a dash, which is what `ChartReading` prints for
      // this same join: `copy.svelte.ts` keeps the transcript and the page one
      // text, and a configuration stands beside a palace whose name is hanzi.
      ...table(
        chart.patterns.map((pattern) => {
          const where = pattern.palace
            ? `· ${palaceOf(chart, pattern.palace, t)}`
            : pattern.layer
              ? `· ${t(`label.layer.${pattern.layer}` as MessageKey)}`
              : '';
          return [
            t(`label.pattern.${pattern.id}` as MessageKey),
            glyph(pattern),
            pattern.valence === undefined
              ? ''
              : named(pattern.valence, `label.valence.${pattern.valence.id}` as MessageKey, t),
            where,
          ];
        }),
      ),
    );
  }

  lines.push(
    '',
    `  ${t('cli.column.season')} ${t(`label.element.${chart.season}` as MessageKey)}`,
  );

  // Both horses, always, and each said with the pillar it was reckoned from.
  // Naming only one of them would be choosing a school in a line of output.
  for (const horse of chart.horses) {
    lines.push(
      `  ${t('cli.field.horse', {
        from: t(`label.horse.${horse.from}` as MessageKey),
        branch: named(horse.branch, `label.branch.${horse.branch.id}` as MessageKey, t),
        palace: `${horse.palace} ${named(palace(horse.palace), `label.palace.${palace(horse.palace).id}` as MessageKey, t)}`,
      })}`,
    );
  }

  // The method and the yuan used to be said here, in two lines this file
  // wrote by hand. They are in the block under the pillars now, with every
  // other divergence in force and with the boards that have their own — a
  // caution attached to dunjia's method alone was a caution six boards did
  // without.
  return lines.join('\n');
}

/** `4 巽 southeast`, for naming where a configuration fell. */
/**
 * Where the centre lodges, and with what (寄宮).
 *
 * A line rather than a column, and printed under the plates it is about. The
 * centre has no direction, no gate and no spirit, so its stem is read at a
 * palace that has all three — and a chart that showed the host's own stem and
 * nothing else left the reader to know that from somewhere other than the
 * chart.
 */
function lodging(chart: QimenChart | YearChart | MonthChart, t: Translator): string[] {
  const palaces: readonly (QimenChart | YearChart)['palaces'][number][] = chart.palaces;
  const host = palaces.find((cell) => cell.lodged);
  if (!host?.lodged) return [];
  const where = (cell: (QimenChart | YearChart)['palaces'][number]): string =>
    `${cell.palace.number} ${named(cell.palace, `label.palace.${cell.palace.id}` as MessageKey, t)}`;

  const lines = [
    `  ${t('cli.field.lodged', {
      palace: where(host),
      stem: named(host.lodged, `label.stem.${host.lodged.id}` as MessageKey, t),
    })}`,
  ];
  // And where it rode the turn, under `centreStem: host`.
  const rode = palaces.find((cell) => cell.heavenLodged);
  if (rode?.heavenLodged) {
    lines.push(
      `  ${t('cli.field.heavenLodged', {
        palace: where(rode),
        stem: named(rode.heavenLodged, `label.stem.${rode.heavenLodged.id}` as MessageKey, t),
      })}`,
    );
  }
  return lines;
}

/**
 * 年命 — where a birth stands in the chart above it.
 *
 * Printed under the chart and never instead of it: what this adds is two
 * pairs and the palaces they fall in, and everything that weighs those
 * palaces — the star, the gate, the spirit, the strengths — the reader has
 * three tables up. Nothing is repeated here, and nothing is concluded: the
 * 演義 weighs a 本命 by 生旺 or 囚死, and that is a reading, which needs a
 * question this does not have.
 */
/**
 * The Liu Ren board, for a terminal and for an agent.
 *
 * The plate is printed as three rows against the twelve palaces of the earth,
 * because that is what it is: the earth never moves, and what a reader needs
 * to see is what has come to stand over each of its branches and which general
 * rides there. The four lessons and the three transmissions follow, then the
 * rule that drew them and the shape it turned out to be.
 *
 * Nothing is ranked and nothing is chosen. Which transmission a reader takes
 * for their matter is theirs, and this prints them in the order the board
 * produced them.
 */
/** What seated the general: the 中氣 in force, or the Sun's place among the lodges. */
function yuejiangSeat({ yuejiang }: LiurenBoard, t: Translator): string {
  if (yuejiang.sun) {
    return t('cli.value.sunLodge', {
      lodge: glyph(yuejiang.sun.lodge),
      du: yuejiang.sun.du.toFixed(1),
    });
  }
  return yuejiang.term
    ? named(yuejiang.term, `label.term.${yuejiang.term.id}` as MessageKey, t)
    : '';
}

export function formatLiuren(board: LiurenBoard, t: Translator): string {
  const lines = [t('cli.heading.liuren')];

  lines.push(
    ...table(
      [
        [
          t('cli.field.yuejiang'),
          `${named(board.yuejiang, `label.yuejiang.${board.yuejiang.id}` as MessageKey, t)} · ` +
            `${glyph(board.yuejiang.branch)} · ${yuejiangSeat(board, t)}`,
        ],
        [
          t('cli.field.half'),
          t(board.half === 'day' ? 'cli.value.dayHalf' : 'cli.value.nightHalf'),
        ],
      ],
      4,
    ),
  );

  // Three rows over the same twelve columns: the ground, what stands on it,
  // and who rides there. Aligned by `columns`, which counts a hanzi as the two
  // terminal cells it occupies.
  lines.push(
    '',
    `  ${t('cli.field.plate')}`,
    ...table(
      [
        ['地', ...BRANCHES.map((branch) => branch.hanzi)],
        ['天', ...board.heaven.map((branch) => branch.hanzi)],
        ['將', ...board.generals.map((general) => general.hanzi)],
      ],
      1,
    ).map((line) => `  ${line}`),
  );

  lines.push(
    '',
    `  ${t('cli.field.courses')}`,
    ...table(board.courses.map((course) => courseRow(course, t)), 3).map((line) => `  ${line}`),
  );

  lines.push(
    '',
    `  ${t('cli.field.transmissions')}`,
    ...table(
      board.transmissions.map((transmission) => transmissionRow(transmission, t)),
      3,
    ).map((line) => `  ${line}`),
  );

  const rule = LIUREN_RULES[board.rule];
  const drawnBy = named(rule, `label.liurenRule.${board.rule}` as MessageKey, t);
  const rows: string[][] = [[t('cli.field.drawnBy'), drawnBy]];
  if (board.keti) {
    // 八專, 別責 and 涉害 name the shape with the same words as the rule that
    // found it. Said once rather than twice — as the drawing says it once.
    const keti = named(KETI[board.keti], `label.keti.${board.keti}` as MessageKey, t);
    if (keti !== drawnBy) rows.push([t('cli.field.keti'), keti]);
  }
  lines.push('', ...table(rows, 4));

  return lines.join('\n');
}

/**
 * The board of the seven and the four, as two tables and a line.
 *
 * A row says the same position twice, because the board holds two frames at
 * once and neither is the other's approximation: the 宿 with the degrees past
 * its 距星, and the 宮 with the degrees into it. The tropical longitude they
 * are both derived from is not printed — it is the engine's working, not the
 * board's reading, and a third number would only invite arithmetic.
 */
/**
 * A 紫微斗數 board, printed.
 *
 * The twelve seats go down the page rather than round a square, because a
 * transcript is read in a line and a reader following one is following the
 * order of the palaces, not a compass. One line closes it, and it is the one
 * a reader cannot supply for themselves: which book the placements came out
 * of, and where its tables part from the modern ones.
 */
export function formatZiwei(board: ZiweiBoard, t: Translator): string {
  const lines = [t('cli.heading.ziwei')];

  const leap = board.lunar.leap ? `${t('cli.value.leapMonth')} ` : '';
  lines.push(
    '',
    ...table(
      [
        [
          t('cli.field.lunarDate'),
          `${board.lunar.year} · ${leap}${board.lunar.month}/${board.lunar.day}` +
            ` · ${glyph(board.hourBranch)}` +
            ` · ${glyph(board.yearPillar)}`,
        ],
        [
          t('cli.field.bureau'),
          `${named(board.bureau, `label.bureau.${board.bureau.id}` as MessageKey, t)}` +
            ` · ${glyph(board.minggongPillar)} ${glyph(board.nayin)}`,
        ],
        [t('cli.field.minggongPalace'), glyph(board.palaces[0]!.branch)],
        [t('cli.field.shengong'), glyph(board.bodyBranch)],
        // Absent when it was not given, exactly as the 大限 blocks are: a row
        // reading «sesso —» would be the board asserting a gap rather than
        // leaving one.
        ...(board.options.gender
          ? [
              [
                t('cli.field.gender'),
                t(`label.gender.${board.options.gender}` as MessageKey),
              ] as [string, string],
            ]
          : []),
        [
          t('cli.field.lifeMaster'),
          named(board.lifeMaster, `label.ziwei.${board.lifeMaster.id}` as MessageKey, t),
        ],
        [
          t('cli.field.bodyMaster'),
          named(board.bodyMaster, `label.ziwei.${board.bodyMaster.id}` as MessageKey, t),
        ],
      ],
      4,
    ),
  );

  lines.push(
    '',
    `  ${t('cli.field.ziweiPalaces')}`,
    ...table(board.palaces.map((palace) => ziweiPalaceRow(palace, t)), 2).map(
      (line) => `  ${line}`,
    ),
  );

  lines.push('', `  ${t('cli.value.ziweiSource')}`);

  return lines.join('\n');
}

/**
 * One seat: which of the twelve it is, the ground it stands on, and what was
 * counted into it.
 *
 * A star prints its grade and its transformation beside it where it has one,
 * because both are attributes of that star in that seat and a reader looking
 * them up separately would be reading a different board.
 */
function ziweiPalaceRow(palace: ZiweiPalace, t: Translator): string[] {
  const stars = palace.stars
    .map((seat) => {
      const grade = seat.brightness ? ` ${seat.brightness.hanzi}` : '';
      const change = seat.transform ? ` ${seat.transform.hanzi}` : '';
      return `${seat.star.hanzi}${grade}${change}`;
    })
    .join(' ');
  const marks: string[] = [];
  if (palace.body) marks.push('身');
  if (palace.changsheng) marks.push(palace.changsheng.hanzi);
  if (palace.boshi) marks.push(palace.boshi.hanzi);
  const limit = palace.majorLimit ? `${palace.majorLimit.from}–${palace.majorLimit.to}` : '';
  return [
    named(palace.house, `label.ziweihouse.${palace.house.id}` as MessageKey, t),
    `${palace.stem.hanzi}${palace.branch.hanzi} ${palace.stem.pinyin}${palace.branch.pinyin}`,
    stars,
    marks.join(' '),
    limit,
  ];
}

/**
 * An age in years from the birth: whole where the count gave a whole year, to
 * a tenth where it gave a fraction, since `qixian: ri` counts days.
 */
function age(years: number): string {
  return Number.isInteger(years) ? String(years) : years.toFixed(1);
}

export function formatQizheng(board: QizhengBoard, t: Translator): string {
  const lines = [t('cli.heading.qizheng')];

  lines.push(
    '',
    `  ${t('cli.field.governors')}`,
    ...table(board.governors.map((placement) => placementRow(placement, t)), 2).map(
      (line) => `  ${line}`,
    ),
  );

  lines.push(
    '',
    `  ${t('cli.field.remainders')}`,
    ...table(board.remainders.map((placement) => placementRow(placement, t)), 2).map(
      (line) => `  ${line}`,
    ),
  );

  lines.push(
    '',
    ...table(
      [
        [
          t('cli.field.minggong'),
          `${glyph(board.minggong.palace)} · ` +
            named(board.minggong.ci, `label.ci.${board.minggong.ci.id}` as MessageKey, t),
        ],
      ],
      4,
    ),
  );

  // The 命度 under the palace of the life it belongs to: a lodge and a degree,
  // said as a body's are.
  if (board.mingdu) {
    lines.push(
      ...table(
        [
          [
            t('cli.field.mingdu'),
            `${glyph(board.mingdu.lodge)} ${degrees(board.mingdu.lodgeDegree)}  ` +
              `${glyph(board.mingdu.palace)} ${degrees(board.mingdu.palaceDegree)}`,
          ],
        ],
        4,
      ),
    );
  }

  // The twelve are a labelling of the twelve palaces and are printed as one:
  // the palace first, since that is what a body was already placed in, and
  // the name of the house after it, and the years its limit holds after that.
  lines.push(
    '',
    `  ${t('cli.field.houses')}`,
    ...table(
      board.houses.map((seat) => [
        glyph(seat.palace),
        named(seat.house, `label.house.${seat.house.id}` as MessageKey, t),
        seat.limit ? `${age(seat.limit.from)}–${age(seat.limit.to)}` : '',
      ]),
      2,
    ).map((line) => `  ${line}`.trimEnd()),
  );
  if (board.limitStart !== null) {
    lines.push(
      '',
      `  ${t('cli.field.limits', { start: age(board.limitStart) })}`,
      `  ${t('cli.value.limitYears')}`,
    );
  } else {
    lines.push('', `  ${t('cli.value.noLimits')}`);
  }

  // Both said on the page and not in a document: a reader counting the
  // remainders is owed the reason where they are counting, and the frame is
  // the one thing here nothing published can be held against. Which of the two
  // remainder notes is printed follows the board and not the option, because
  // the board is what the reader is looking at.
  const carriesZiqi = board.remainders.some((one) => one.body.id === 'ziqi');
  lines.push(
    '',
    `  ${t(carriesZiqi ? 'cli.value.fourRemainders' : 'cli.value.threeRemainders')}`,
    `  ${t(qizhengFrameKey(board))}`,
  );

  return lines.join('\n');
}

/**
 * The 太乙 board of a year, printed.
 *
 * Two lines close it and neither is decoration. The palaces of this board are
 * numbered one seat off the Luoshu, so a reader who has just looked at a Qi
 * Men chart will read every one of them wrong unless told; and the board is
 * checked against the text that states it rather than against anything that
 * runs, which is weaker evidence and is said where the numbers are.
 */
export function formatTaiyi(board: AnyTaiyiBoard, t: Translator): string {
  // The day's board says which day and which half of the year; the rest of the
  // rows are the same, and the circuits that count years are the year's alone.
  const ofDay = isTaiyiDay(board) ? board : undefined;
  // The hour's names no instant: the moment is printed over it, by whoever holds
  // it, as over every board of an hour.
  const ofHour = isTaiyiHour(board) ? board : undefined;
  const turned = ofDay ?? ofHour;
  const ofYear = isTaiyiDay(board) || isTaiyiHour(board) ? undefined : board;
  const lines = [
    ofDay
      ? t('cli.heading.taiyiDay', { date: ofDay.date })
      : ofHour
        ? t('cli.heading.taiyiHour')
        : t('cli.heading.taiyi', { year: String(ofYear?.year) }),
  ];

  lines.push(
    '',
    ...table([
      ...(ofYear ? [[t('cli.field.taiyiSui'), ganzhi(ofYear.sui, t)]] : []),
      ...(turned
        ? [
            [t('cli.field.taiyiDay'), ganzhi(turned.day, t)],
            ...(ofHour ? [[t('cli.field.taiyiHour'), ganzhi(ofHour.hour, t)]] : []),
            [t('cli.field.taiyiDun'), t(turned.dun === 'yang' ? 'cli.value.taiyiYang' : 'cli.value.taiyiYin')],
          ]
        : []),
      [
        t('cli.field.taiyiJu'),
        // The 局 leads, the row being its own; the 元 follows it, which is the
        // other half of how the witnesses address a board: 第五壬子元五十八局.
        `${board.ju} · ${t('label.taiyi.yuan')} ${board.yuan.number} ${glyph(board.yuan.head)}` +
          ` · ${t('label.taiyi.liuji')} ${board.liuji.number}/${board.liuji.year}`,
      ],
      [
        t('label.taiyi.taiyi'),
        `${glyph(board.taiyi.palace)} ${board.taiyi.palace.number} · ${board.taiyi.year}/3`,
      ],
      [t('label.taiyi.jishen'), glyph(board.jishen)],
      [t(ofHour ? 'label.taiyi.heshenHour' : ofDay ? 'label.taiyi.heshenDay' : 'label.taiyi.heshen'), glyph(board.heshen)],
    ]),
  );

  lines.push(
    '',
    `  ${t('cli.field.taiyiEyes')}`,
    ...table(
      [
        [t('label.taiyi.wenchang'), taiyiGod(board.wenchang, t)],
        [t('label.taiyi.shiji'), taiyiGod(board.shiji, t)],
      ],
      2,
    ).map((line) => `  ${line}`),
  );

  lines.push(
    '',
    `  ${t('cli.field.taiyiCounts')}`,
    ...table(
      [
        [t('label.taiyi.hostCount'), ...taiyiSide(board.host, t)],
        [t('label.taiyi.guestCount'), ...taiyiSide(board.guest, t)],
        // The 統宗's third count, with its eye where the other two have an
        // accord: no test of accord is stated for it.
        [
          t('label.taiyi.dingCount'),
          String(board.ding.count),
          `${t('label.taiyi.dingEye')} ${taiyiGod(board.ding.eye, t)}`,
          `${t('label.taiyi.general')} ${glyph(board.ding.general)} ${board.ding.general.number}`,
          `${t('label.taiyi.assistant')} ${glyph(board.ding.assistant)} ${board.ding.assistant.number}`,
        ],
      ],
      2,
    ).map((line) => `  ${line}`),
  );

  if (ofYear) {
    lines.push(
      '',
      ...table([
        [
          t('cli.field.taiyiGate'),
          `${glyph(ofYear.gate.gate)} · ${ofYear.gate.year}/30`,
        ],
        [
          t('label.taiyi.wufu'),
          `${glyph(ofYear.wufu.palace)} ${glyph(ofYear.wufu.palace.palace)} · ${ofYear.wufu.year}/45`,
        ],
        [
          t('label.taiyi.dayou'),
          `${glyph(ofYear.dayou.station.palace)} ${ofYear.dayou.station.palace.number} · ` +
            `${ofYear.dayou.station.year}/36 · ${taiyiGod(ofYear.dayou.wenchang, t)}`,
        ],
      ]),
    );

    lines.push(
      '',
      `  ${t('cli.field.taiyiBases')}`,
      ...table(
        (
          [
            ['junji', ofYear.sanji.jun],
            ['chenji', ofYear.sanji.chen],
            ['minji', ofYear.sanji.min],
          ] as const
        ).map(([id, fief]) => [
          t(`label.taiyi.${id}` as MessageKey),
          // The period beside the count, as every other circuit here prints one.
          // The three bases are the only ones that ran without it, and the count
          // alone is unreadable in a way that does not look unreadable: 民基
          // moves a fief a year, so its `1` is a constant and was read as a base
          // that had just begun. `1/1` cannot be read that way.
          `${glyph(fief.branch)} · ${fief.year}/${fief.period}`,
        ]),
        2,
      ).map((line) => `  ${line}`),
    );
  }

  // In the order the engine found them, never sorted by fortune: a board with
  // six adverse conditions is not a worse board, because worse is a word about
  // somebody's undertaking and no undertaking is known here.
  if (board.patterns.length > 0) {
    lines.push(
      '',
      `  ${t('cli.field.taiyiConditions')}`,
      // The row, and under it what 卷三 says the condition is — where the
      // chapter says it. Indented under its own row rather than made a column,
      // because a sentence in a table cell is a sentence nobody reads, and
      // because 對 has none: a column would print an empty cell where the
      // absence is the entry. See `PATTERNS` in `taiyi.ts`.
      ...table(board.patterns.map((pattern) => taiyiPattern(pattern, t)), 2).flatMap(
        (line, index) => {
          const meaning = board.patterns[index]?.meaning;
          const said = board.patterns[index]?.id;
          return meaning === undefined
            ? [`  ${line}`]
            : [
                `  ${line}`,
                // The chapter's own sentence, then what it says. A middle dot
                // and not a colon: three of the six glosses carry a colon of
                // their own — «prigionia: il senso dell’usurpazione» — and two
                // of them in one line is one too many.
                `      ${meaning} · ${t(`label.taiyimeaning.${said}` as MessageKey)}`,
              ];
        },
      ),
    );
  }

  lines.push(
    '',
    `  ${t('cli.value.taiyiPalaces')}`,
    `  ${t(ofHour ? 'cli.value.taiyiHourEvidence' : ofDay ? 'cli.value.taiyiDayEvidence' : 'cli.value.taiyiEvidence')}`,
  );

  // Which readings named the conditions above, and who lays them together.
  // No layers: this board stands on a year or a date and opened no calendar of
  // hours. The hour's did, and they are said with the moment above it.
  const schools = ofHour ? '' : formatDivergences('taiyi', board.options, null, t);
  if (schools) lines.push('', schools);

  return lines.join('\n');
}

/** A god of the sixteen, with the seat it stands on and the palace if it is one. */
function taiyiGod(god: TaiyiGod, t: Translator): string {
  const seat =
    god.seat.kind === 'branch' ? glyph(god.seat.branch) : glyph(god.seat.palace);
  const at = god.palace === undefined ? '' : ` ${god.palace}`;
  return `${named(god, `label.taiyishen.${god.id}` as MessageKey, t)} → ${seat}${at}`;
}

/** A count and the two generals it seats, both of which it always seats. */
function taiyiSide(side: TaiyiSide, t: Translator): string[] {
  const general = `${t('label.taiyi.general')} ${glyph(side.general)} ${side.general.number}`;
  const assistant = `${t('label.taiyi.assistant')} ${glyph(side.assistant)} ${side.assistant.number}`;
  const accord = named(side.accord, `label.taiyiaccord.${side.accord.id}` as MessageKey, t);
  return [String(side.count), accord, general, assistant];
}

function taiyiPattern(pattern: TaiyiPattern, t: Translator): string[] {
  const where =
    pattern.kind !== undefined
      ? t(`label.taiyikind.${pattern.kind}` as MessageKey)
      : pattern.palace === undefined
        ? ''
        : `${glyph(taiyiPalace(pattern.palace))} ${pattern.palace}`;
  return [
    named(pattern, `label.taiyipattern.${pattern.id}` as MessageKey, t),
    pattern.valence === undefined ? '' : glyph(pattern.valence),
    t(`label.taiyi.${pattern.subject}` as MessageKey),
    pattern.partner === undefined ? '' : t(`label.taiyi.${pattern.partner}` as MessageKey),
    where,
  ];
}

/**
 * One of the eleven on a row.
 */
function placementRow(placement: QizhengPlacement, t: Translator): string[] {
  const name = named(placement.body, `label.qizheng.${placement.body.id}` as MessageKey, t);
  const motion = named(MOTIONS[placement.motion], `label.motion.${placement.motion}` as MessageKey, t);
  return [
    name,
    `${glyph(placement.lodge)} ${degrees(placement.lodgeDegree)}`,
    `${glyph(placement.palace)} ${degrees(placement.palaceDegree)}`,
    motion,
  ];
}

/** `12.34°`, which is as fine as any of this is ever read. */
function degrees(value: number): string {
  return `${value.toFixed(2)}°`;
}

function courseRow(course: Course, t: Translator): string[] {
  const name = COURSE_NAMES[course.number - 1] as { hanzi: string; pinyin: string };
  return [
    named(name, `label.course.${course.number}` as MessageKey, t),
    glyph(course.upper),
    '/',
    glyph(course.lower),
  ];
}

function transmissionRow(transmission: Transmission, t: Translator): string[] {
  return [
    named(
      TRANSMISSION_NAMES[transmission.position],
      `label.transmission.${transmission.position}` as MessageKey,
      t,
    ),
    glyph(transmission.branch),
    named(
      transmission.general,
      `label.general.${transmission.general.id}` as MessageKey,
      t,
    ),
    // The decade covers ten branches and the board has twelve, so two of them
    // carry no stem. That absence is the 空亡 and is reported as one.
    transmission.hiddenStem ? glyph(transmission.hiddenStem) : t('cli.value.emptyBranch'),
  ];
}

export function formatNianming(nianming: Nianming, t: Translator): string {
  const lines = [`${t('cli.heading.nianming')}`, ...placed(nianming.benming, 'benming', t)];

  if (nianming.xingnian && nianming.years !== undefined) {
    lines.push(
      '',
      ...placed(nianming.xingnian, 'xingnian', t),
      ...table(
        [
          [
            t('cli.field.years'),
            t(`cli.value.${nianming.options.count}` as MessageKey, { count: nianming.years }),
          ],
        ],
        4,
      ).map((line) => `  ${line}`),
    );
  }
  return lines.join('\n');
}

function placed(placement: Placement, which: 'benming' | 'xingnian', t: Translator): string[] {
  const rows: string[][] = [
    [t('cli.field.pair'), ganzhi(placement.ganzhi, t)],
    [t('cli.field.earthSeat'), seat(placement.earth, t)],
    [t('cli.field.heavenSeat'), seat(placement.heaven, t)],
    [
      t('cli.field.mooring'),
      `${placement.mooring.number} ${named(placement.mooring, `label.palace.${placement.mooring.id}` as MessageKey, t)}`,
    ],
    [
      t('cli.field.image'),
      `${glyph(placement.nayin)} · ${named(placement.nayinRelation, `label.relation.${placement.nayinRelation.id}` as MessageKey, t)}`,
    ],
  ];

  return [
    `  ${named(NIANMING_NAMES[which], `label.nianming.${which}` as MessageKey, t)}`,
    ...table(rows, 4).map((line) => `  ${line}`),
    // Said under the rows it explains, because it is about how the pair was
    // looked up and not about where it landed.
    ...(placement.concealed
      ? [
          `      ${t('cli.value.concealedUnder', {
            stem: named(placement.stem, `label.stem.${placement.stem.id}` as MessageKey, t),
          })}`,
        ]
      : []),
  ];
}

function seat(where: Seat, t: Translator): string {
  const here = `${where.palace.number} ${named(where.palace, `label.palace.${where.palace.id}` as MessageKey, t)}`;
  if (!where.host) return here;
  return `${here} · ${t('cli.value.readAt', {
    palace: `${where.host.number} ${named(where.host, `label.palace.${where.host.id}` as MessageKey, t)}`,
  })}`;
}

function palaceOf(chart: QimenChart, number: number, t: Translator): string {
  const cell = chart.palaces.find((candidate) => candidate.palace.number === number);
  if (!cell) return String(number);
  return `${cell.palace.number} ${t(`label.palace.${cell.palace.id}` as MessageKey)}`;
}

/** The Four Pillars, read out: concealed stems, gods, images and stages. */
const governorKey = ({ siling: { governor } }: Bazi): MessageKey =>
  (governor.stem ? `label.stem.${governor.id}` : `label.siling.${governor.id}`) as MessageKey;

/** Which day of the month it is, and which days whoever governs it has. */
function saySiling({ siling: { day, from, to, jie } }: Bazi, t: Translator): string {
  const said = {
    day,
    from,
    term: named(jie.term, `label.term.${jie.term.id}` as MessageKey, t),
  };
  return to === null ? t('cli.value.silingLast', said) : t('cli.value.siling', { ...said, to });
}

export function formatBazi(bazi: Bazi, t: Translator): string {
  const lines = [
    `${t('cli.heading.reading')}`,
    ...table(
      [
        [
          t('cli.field.dayMaster'),
          named(bazi.dayMaster, `label.stem.${bazi.dayMaster.id}` as MessageKey, t),
        ],
        [
          t('cli.field.empty'),
          bazi.emptyBranches
            .map((branch) => named(branch, `label.branch.${branch.id}` as MessageKey, t))
            .join(', '),
        ],
        // All five, zeroes included: the count exists to show what is absent
        // as much as what abounds, and a row that skipped the zero would show
        // half of that.
        [
          t('cli.field.distribution'),
          ELEMENTS.map(
            (element) => `${t(`label.element.${element}` as MessageKey)} ${bazi.distribution[element]}`,
          ).join(' · '),
        ],
        [t('cli.field.siling'), `${named(bazi.siling.governor, governorKey(bazi), t)} · ${saySiling(bazi, t)}`],
      ],
      4,
    ),
    '',
    // The pair alone, without the words for it: the block of pillars above
    // has just said all four in full, and repeating that here bought a
    // column forty wide to hold what the reader had read one line earlier.
    ...table([
      [
        '',
        t('cli.column.pillar'),
        t('cli.column.god'),
        t('cli.column.stage'),
        t('cli.column.nayin'),
      ],
      ...bazi.pillars.map((pillar) => [
        t(`cli.column.${pillar.position}` as MessageKey),
        glyph(pillar.ganzhi),
        pillar.stemGod
          ? named(pillar.stemGod, `label.god.${pillar.stemGod.id}` as MessageKey, t)
          : t('cli.none'),
        named(pillar.stage, `label.stage.${pillar.stage.id}` as MessageKey, t),
        // 納音, computed for every pillar since the day this table existed and
        // printed by nobody but `formatNianming`. A pair carries its image
        // wherever it appears, and a reader who meets it against 本命 and not
        // against the four pillars meets it as a property of that lookup.
        //
        // With its phase, because an image has no gloss of its own in the
        // catalog and 天上火 alone is a glyph nobody can weigh — the last
        // character *is* the phase, which is exactly what the reader this is
        // written for cannot see.
        `${glyph(pillar.nayin)} · ${t(`label.element.${pillar.nayin.element}` as MessageKey)}`,
      ]),
    ]),
    '',
    // 藏干, with the god each concealed stem *is* — which is the larger half
    // of what a set of pillars says and was the one thing the transcript
    // dropped. The column this replaces stood inside the table above and
    // printed the phase alone: `Earth, Fire, Wood`, three words that name
    // neither the stem nor its relation to the day master, so the richest
    // thing computed here reached no surface at all. It left that table
    // because three rows to a pillar do not fit a cell, and it keeps the
    // order the table is built in — strongest first, the first being the
    // stem the branch itself is.
    `  ${t('cli.column.hidden')} — ${t('cli.value.byWeight')}`,
    ...table(
      bazi.pillars.flatMap((pillar) =>
        pillar.hidden.map((hidden, rank) => [
          // Once to a pillar. Repeating it down the group would set three
          // identical words beside three different stems and read as three
          // pillars of one name.
          rank === 0 ? t(`cli.column.${pillar.position}` as MessageKey) : '',
          named(hidden.stem.stem, `label.stem.${hidden.stem.stem.id}` as MessageKey, t),
          named(hidden.god, `label.god.${hidden.god.id}` as MessageKey, t),
        ]),
      ),
    ).map((line) => `  ${line}`),
  ];

  if (bazi.luck) {
    const direction = bazi.luck.forward ? t('cli.value.forward') : t('cli.value.backward');
    // The gender rides beside the direction it decided, rather than in a field
    // of its own: 陽男陰女 turns the run one way and 陰男陽女 the other, so the
    // two belong in one breath. Printed here and not higher up because without
    // a gender there is no run and nothing to say.
    const who = t(`label.gender.${bazi.luck.gender}` as MessageKey);
    lines.push(
      '',
      `${t('cli.heading.luck')} — ${who}, ${direction}, ${t('cli.value.luckStart', bazi.luck.start)}`,
      ...table(
        bazi.luck.cycles.map((cycle) => [
          String(cycle.startAge).padStart(3),
          sayGanzhi(cycle.ganzhi, t),
          glyph(cycle.ganzhi),
        ]),
      ),
    );
  }

  return lines.join('\n');
}

/** The twenty-four terms of a year, as read at a place. */
export function formatSolarTerms(
  terms: SolarTerm[],
  year: number,
  timezone: string,
  t: Translator,
): string {
  return [
    t('cli.heading.terms', { year }),
    ...table(
      terms.map((entry) => [
        t(`label.term.${entry.term.id}` as MessageKey),
        timeOf(entry.julianDayUT, timezone),
        glyph(entry.term),
      ]),
    ),
  ].join('\n');
}

/** Whatever the calculation wants the caller to know, translated. */
export function formatWarnings(moment: Moment, t: Translator): string {
  if (moment.warnings.length === 0) return '';
  const lines = [t('cli.heading.warnings')];
  for (const warning of moment.warnings) {
    lines.push(`  ${t(`core.warning.${warning.code}` as MessageKey, warning.params)}`);
  }
  return lines.join('\n');
}

/**
 * An instant of a scan as the table prints it.
 *
 * Already local clock time at the place, and already ISO: the date and the
 * hour are read off it rather than converted through a zone a second time.
 * Split at the `T`, never at a fixed offset — an ISO year runs to six digits
 * and a sign either side of our era, and a slice measured against four would
 * show such a date with its clock cut mid-year.
 */
function clock(iso: string): string {
  const at = iso.indexOf('T');
  return `${iso.slice(0, at)} ${iso.slice(at + 1, at + 6)}`;
}

/**
 * A scan, read out: which schools laid it, then when each chart holds and
 * which palaces answered.
 *
 * The palace leads the line and not the hour, because the answer to *when* is
 * half an answer. A chart is consulted for a direction as much as for a time,
 * and a reader handed times alone has been given the part of this tradition
 * that every other art already has.
 *
 * **The options are required and not optional**, which is the whole of what
 * this argument is for. A scan is a function of the school twice over: the
 * method decides which hour carries which 局 — 拆補 and 茅山 disagree about
 * three hours in five — and `spirits` decides which spirits are on the board
 * a `spirit` criterion is asked against. An answer that did not say would be
 * a set of hours nobody could lay again. It was optional nowhere: it was
 * absent, on all four surfaces that scan, and an optional argument with a
 * sensible default is how the same thing goes missing in a printer nobody is
 * looking at. See `docs/parameters.md` § "A declared default is not a hidden
 * school".
 *
 * The layer options and the board's are one object here, and that is a fact
 * about a scan rather than a shortcut: every chart in the interval is laid
 * from the one set, which is what makes the interval comparable with itself.
 */
export function formatScan(
  matches: readonly ScanMatch[],
  t: Translator,
  options: ChartOptions,
): string {
  const schools = formatDivergences('qimen', options, options, t);
  const said = schools === '' ? [] : [schools, ''];

  if (matches.length === 0) {
    return [...said, `  ${t('cli.value.nothingAnswered')}`].join('\n');
  }

  const rows: string[][] = [
    [
      t('cli.column.from'),
      t('cli.column.to'),
      t('cli.column.hour'),
      t('cli.column.ju'),
      t('cli.column.palace'),
      t('cli.column.gate'),
      t('cli.column.star'),
      t('cli.column.spirit'),
    ],
  ];

  for (const { run, palaces } of matches) {
    const dun = run.chart.ju.yang ? t('cli.value.yangDun') : t('cli.value.yinDun');
    const strong = (state: { id: string } | undefined): string =>
      state ? ` ${t(`label.strength.${state.id}` as MessageKey)}` : '';

    for (const [index, cell] of palaces.entries()) {
      // The hour is written once for the run and left blank under itself:
      // repeating it down the column turns three palaces of one hour into
      // what reads as three hours.
      const first = index === 0;
      rows.push([
        first ? clock(run.start) : '',
        first ? clock(run.end) : '',
        // The pillar in words and then as the pair it is, as every other table
        // here sets it: 甲寅 alone is a line most readers of this skip.
        first ? ganzhi(run.chart.moment.pillars.hour, t) : '',
        first ? `${dun} ${run.chart.ju.number}` : '',
        `${cell.palace.number} ${named(cell.palace, `label.palace.${cell.palace.id}` as MessageKey, t)}`,
        // Gloss and strength, without the glyph and the reading the chart's
        // own tables now carry. Not an oversight and not the rule bending:
        // this row already holds four named things behind four that identify
        // the run, and naming all four in full takes it past two hundred
        // columns. Closing it wants the two-level layout the chart got, which
        // is a change to how a scan reads and not to what it says.
        cell.gate
          ? `${t(`label.gate.${cell.gate.id}` as MessageKey)}${strong(cell.gateStrength)}`
          : t('cli.none'),
        `${t(`label.star.${cell.star.id}` as MessageKey)}${strong(cell.starStrength)}`,
        cell.spirit ? t(`label.spirit.${cell.spirit.id}` as MessageKey) : t('cli.none'),
      ]);
    }
  }

  return [...said, ...table(rows)].join('\n');
}

/**
 * What a scan was told to leave out, said over its answer.
 *
 * A list shorter than the interval holds has to say what shortened it, or a day
 * that is missing reads as a day on which nothing stood.
 */
export function formatClearOf(clearOf: readonly AlmanacBarId[] | undefined, t: Translator): string {
  if (!clearOf?.length) return '';
  const bars = clearOf.map((id) => t(`form.clearOf.${id}`)).join(' · ');
  return `  ${t('cli.value.clearOf', { bars })}`;
}

/**
 * The boards of the day an interval holds, and the palaces of each that answered.
 *
 * The date leads, since a board of the day opens the evening before the date it
 * is known by, and the two ends stand beside it to say so. Every name is given
 * in full: four columns fewer than the hours' table leave the room for it.
 */
export function formatDayScan(
  matches: readonly DayScanMatch[],
  t: Translator,
  options: ChartOptions,
): string {
  const schools = formatDivergences('qimen', options, options, t);
  const said = schools === '' ? [] : [schools, ''];
  if (matches.length === 0) {
    return [...said, `  ${t('cli.value.nothingAnswered')}`].join('\n');
  }

  const rows: string[][] = [
    [
      t('cli.column.day'),
      t('cli.column.pillar'),
      t('cli.column.from'),
      t('cli.column.to'),
      t('cli.column.palace'),
      t('cli.column.gate'),
      t('cli.column.star'),
    ],
  ];
  for (const { run, palaces } of matches) {
    for (const [index, { palace, gate, star }] of palaces.entries()) {
      const first = index === 0;
      rows.push([
        first ? (clock(run.at).split(' ')[0] as string) : '',
        first ? ganzhi(run.chart.moment.pillars.day, t) : '',
        first ? clock(run.start) : '',
        first ? clock(run.end) : '',
        `${palace.number} ${named(palace, `label.palace.${palace.id}` as MessageKey, t)}`,
        gate ? named(gate, `label.gate.${gate.id}` as MessageKey, t) : t('cli.none'),
        named(star, `label.dayStar.${star.id}` as MessageKey, t),
      ]);
    }
  }
  return [...said, ...table(rows)].join('\n');
}
