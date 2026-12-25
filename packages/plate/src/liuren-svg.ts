import { broken, escape, fitted, folded, round } from './fit.js';
import { FONT_STACK, styleSheet } from './palette.js';
import { drawReadingColumns, readingDepth, said, type Said } from './readings.js';
import { drawSchools, schoolDepth } from './schools.js';
import { marks, type BoardLayer } from './marks.js';
import type {
  PlateCourse,
  PlateLiuren,
  PlateLiurenLabels,
  PlateLiurenOptions,
  PlateTransmission,
} from './types.js';

/**
 * The Liu Ren board, drawn the way the tradition prints it.
 *
 * Not a grid of nine. The 六壬 board is a **ring of twelve**: the branches sit
 * round the edge of a square four cells to a side, and the twelve perimeter
 * cells are the twelve palaces of the 地盤 — which never move. What moves is
 * what stands over them, so each cell carries three things stacked: the
 * general on top, the 天盤 branch large in the middle, and the palace's own
 * branch small underneath, faint, because it is the ground and not the news.
 *
 * The ring is not a decision this file made. 巳午未申 across the top, 亥子丑寅
 * across the bottom, 辰卯 and 酉戌 down the sides: that is the arrangement
 * every printed 課式 uses, and it puts the south at the top like the compass
 * on the other board in this package.
 *
 * Above it stand the two things drawn *from* the ring — the four lessons,
 * written right to left as the tradition writes them, and the three
 * transmissions, read downwards. The middle of the ring is left for what the
 * board turned out to be: the rule that drew the transmissions and the name of
 * the shape.
 *
 * Like the chart, it holds no catalog and knows no language. Words arrive
 * already chosen.
 */

/**
 * What the drawing marks: see `marks.ts`. A palace of the ring is its own
 * branch, a lesson its number and a transmission its position.
 */
const { board: BOARD, tagged, seated } = marks('liuren');

/** Name and word as one register, for marking: see `tagged`. */
const joined = (...lines: (string | string[])[]): string => lines.flat().filter(Boolean).join('\n');

/** The five phases, as classes the sheet turns into ink colours. */
const PHASES = ['mu', 'huo', 'tu', 'jin', 'shui'] as const;

/**
 * How many columns the band is set in.
 *
 * **The columns are the whole of what this band borrowed, and the numerals
 * are not.** 紫微斗數 and 七政四餘 key their cells to the list because a glyph
 * stands in them with nothing beside it; here every register on the ring
 * already carries its word, and the band is a pronunciation guide rather than
 * a lookup — a numeral in each palace would be an index into a list nobody has
 * to search. What the columns buy is the same either way: a group of twelve
 * read down a column is found by eye, where the same twelve run end to end
 * behind interpuncts are a paragraph.
 *
 * Four, as the chart's is, and for the chart's reason: an entry that is a name
 * and a reading and no word is half the width of one that carries a word, so
 * three columns of them leave a third of the band empty. The boards that gloss
 * in the band keep three.
 */
const COLUMNS = 4;

/** The size of a word in the reader's language, as a share of a cell. */
const WORD = 0.082;

/** Side of the square, in pixels, unless told otherwise. */
export const DEFAULT_LIUREN_SIZE = 900;

/**
 * Where each branch sits on the ring, as (row, column) of a four by four.
 *
 * Indexed by the branch's own number, 子 first. Reading them in order walks
 * the ring: 子 at the bottom, anticlockwise along the foot to 寅 in the corner,
 * up the left side, across the top, down the right.
 */
const SEAT: readonly (readonly [number, number])[] = [
  [3, 2], // 子
  [3, 1], // 丑
  [3, 0], // 寅
  [2, 0], // 卯
  [1, 0], // 辰
  [0, 0], // 巳
  [0, 1], // 午
  [0, 2], // 未
  [0, 3], // 申
  [1, 3], // 酉
  [2, 3], // 戌
  [3, 3], // 亥
];

export function renderLiurenSvg(board: PlateLiuren, options: PlateLiurenOptions = {}): string {
  const size = options.size ?? DEFAULT_LIUREN_SIZE;
  const labels = options.labels ?? {};

  // Every measurement is a fraction of the side, so `size` settles the
  // intrinsic size and nothing else — as on the other board.
  const margin = size * 0.02;
  const headingRoom = options.heading ? size * 0.055 : 0;
  const ring = size - margin * 2;
  const cell = ring / 4;
  // Folded to the ring's width: it is a sentence, in whatever language the
  // caller speaks, and an SVG would run it off both edges of the paper.
  const footSize = size * 0.024;
  const footStep = size * 0.032;
  const footLines =
    board.unverified && labels.unverified ? folded(labels.unverified, ring / footSize) : [];
  const foot = footLines.length ? size * 0.05 + footStep * (footLines.length - 1) : 0;

  // The names said aloud, under the ring. The layout needs a width and the
  // paper needs the layout, and here the width is settled before either — the
  // ring is the side less two margins, and no band moves it.
  const reading = size * 0.017;
  const readingStep = size * 0.023;
  const aloud = options.readings ? saidOnBoard(board) : [];
  const bandLines = aloud.length
    ? readingDepth(aloud, { size: reading, maxWidth: ring, columns: COLUMNS })
    : 0;
  // The air over the heading is the ring's own rule doubled: the cells are
  // drawn edge to edge and a line set close under them reads as a thirteenth
  // palace rather than as something said about the twelve.
  const band = bandLines ? size * 0.05 + readingStep * bandLines + size * 0.012 : 0;

  const schools = options.schools ?? [];
  const schoolBand = schoolDepth(schools, ring / reading, readingStep, size * 0.026);
  const height = margin + headingRoom + ring + band + schoolBand + margin + foot;

  const ringTop = margin + headingRoom;

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${round(height)}" ` +
      `width="${size}" height="${round(height)}" ${BOARD} role="img" aria-label="${escape(ariaLabel(board))}">`,
    `<style>${styleSheet(options.scheme ?? 'auto')}
      .qmdj { font-family: ${FONT_STACK}; }
      .qmdj text { fill: var(--qmdj-ink); }
      .qmdj .faint { fill: var(--qmdj-faint); }
      .qmdj .word { fill: var(--qmdj-word); }
      ${PHASES.map((phase) => `.qmdj .${phase} { fill: var(--qmdj-ink-${phase}); }`).join('\n      ')}
      .qmdj .rule { stroke: var(--qmdj-rule); fill: none; }
      /* No fill declared here, so the tint each palace carries as an
         attribute is the one that lands: a declaration would outrank it,
         which is the trap the chart's stylesheet notes for its anchors. */
      .qmdj .cell { stroke: var(--qmdj-rule); }
      .qmdj .ground { fill: var(--qmdj-ground); }
    </style>`,
    '<g class="qmdj">',
    `<rect x="0" y="0" width="${size}" height="${round(height)}" class="ground"/>`,
  ];

  if (options.heading) {
    parts.push(text(size / 2, margin + headingRoom * 0.62, options.heading, size * 0.028, 'faint'));
  }

  parts.push(...ringOf(board, labels, { left: margin, top: ringTop, cell }));
  parts.push(...middle(board, labels, { left: margin, top: ringTop, cell }));
  parts.push(...drawnFrom(board, labels, { left: margin + cell, top: ringTop + cell, cell }));

  if (bandLines > 0) {
    parts.push(
      ...drawReadingColumns(aloud, options.readings as string, {
        columns: COLUMNS,
        x: margin,
        heading: ringTop + ring + size * 0.05,
        first: ringTop + ring + size * 0.05 + readingStep * 0.8,
        step: readingStep,
        size: reading,
        maxWidth: ring,
      }),
    );
  }

  if (schools.length > 0) {
    parts.push(
      ...drawSchools(schools, {
        x: margin,
        first: ringTop + ring + band + size * 0.026,
        step: readingStep,
        size: reading,
        maxWidth: ring,
      }),
    );
  }

  const footTop = ringTop + ring + band + schoolBand + margin + size * 0.025;
  footLines.forEach((line, index) => {
    parts.push(text(size / 2, footTop + footStep * index, line, footSize, 'faint'));
  });

  parts.push('</g>', '</svg>');
  return parts.join('\n');
}

/**
 * Everything the ring names, gathered register by register.
 *
 * Two groups of twelve and a short third, and the two twelves are on every
 * board there is: the 天盤 is the 地盤 turned, so all twelve branches stand
 * somewhere whatever the hour, and the twelve generals are one to a palace.
 * What varies is the stems — the day's, under the first lesson, and whichever
 * the transmissions came covered by, between one and four of them, which is a
 * line either way. So this band, like the chart's, is very nearly the same
 * height at every hour.
 *
 * The branches are taken from the 天盤 rather than from the ground under it,
 * although both print the same twelve: the ground is written out inside this
 * file and the heaven arrives from the engine with its reading on it. The rule
 * and the 課體 are not here at all — they are set in the middle of the ring as
 * words in the reader's language, and a word has no reading to give.
 */
function saidOnBoard(board: PlateLiuren): Said[][] {
  const branches = said([...board.heaven].sort((one, other) => one.index - other.index));
  // 一課 stands on the day stem and the other three stand on branches, and the
  // shape this file was handed does not say which is which. It does not have
  // to: the twelve branches are all in the group above, so whatever was said
  // there is not a stem and is not said twice.
  const already = new Set(branches.map((one) => one.hanzi));
  const stems = said([
    ...board.courses.map((course) => course.lower),
    ...board.transmissions.map((transmission) => transmission.hiddenStem),
  ]).filter((one) => !already.has(one.hanzi));

  return [branches, said(board.generals), stems].filter((group) => group.length > 0);
}

/**
 * The three transmissions and the four lessons, in the space the ring leaves.
 *
 * Inside the ring and not over it, so the whole figure is a square: a board is
 * bounded by the height of the window it is read in, and a block standing over
 * the ring was a third of that height taken from every name on the board.
 *
 * The transmissions first, read downwards in the order they were drawn, under
 * the name of the rule that drew them. The lessons under those, written right
 * to left — 一課 outermost, where a reader of the tradition looks for it.
 */
function drawnFrom(
  board: PlateLiuren,
  labels: PlateLiurenLabels,
  box: { left: number; top: number; cell: number },
): string[] {
  const parts: string[] = [];
  const { cell } = box;
  const pad = cell * 0.06;
  const left = box.left + pad;
  const width = cell * 2 - pad * 2;

  const glyph = cell * 0.165;
  const small = cell * WORD;
  const under = small * 1.3;

  // Each on one baseline: the name of the position, the branch, the general
  // riding it, and the stem covering it — or the word for the absence of one,
  // which is what 空亡 is. Each name takes its word underneath, on one line and
  // never two: a second would stand on the next row's names.
  const SLOTS = { branch: 0.168, general: 0.352, stem: 0.745 };
  board.transmissions.forEach((transmission: PlateTransmission, index) => {
    const y = box.top + cell * (0.46 + index * 0.285);
    const row: string[] = [];

    const name = labels.transmission?.[transmission.position];
    if (name) {
      row.push(text(left, y, name, fitted(name, small * 0.9, width * (SLOTS.branch - 0.02)), 'faint', 'start'));
    }

    const slot = (
      layer: BoardLayer<'liuren'>,
      one: { id: string; hanzi: string },
      at: number,
      to: number,
      size: number,
      fill: string | undefined,
      word: string | undefined,
    ): string =>
      tagged(
        layer,
        one,
        joined(
          text(left + width * at, y, one.hanzi, size, fill, 'start'),
          word
            ? text(left + width * at, y + under, word, fitted(word, small, width * (to - at - 0.012)), 'word', 'start')
            : [],
        ),
      );

    const { branch, general, hiddenStem } = transmission;
    row.push(
      slot('branch', branch, SLOTS.branch, SLOTS.general, glyph, branch.element, labels.branch?.[branch.id]),
      slot('general', general, SLOTS.general, SLOTS.stem, small * 1.4, 'faint', labels.general?.[general.id]),
    );
    if (hiddenStem) {
      row.push(
        slot('stem', hiddenStem, SLOTS.stem, 1.02, small * 1.4, hiddenStem.element, labels.stem?.[hiddenStem.id]),
      );
    } else if (labels.empty) {
      // The absence of a stem is a word and nothing stands there to point at.
      row.push(text(left + width * SLOTS.stem, y, labels.empty, small, 'faint', 'start'));
    }

    parts.push(seated('transmission', transmission.position, row));
  });

  // What stands over, what it stands on, and a word under each. The lower of
  // the first lesson is the day stem and takes a stem's word, which is why the
  // two maps are separate and why the lesson chooses between them: 戊 and 午
  // are both `wu`.
  const column = width / 4;
  const top = box.top + cell * 1.38;
  board.courses.forEach((course: PlateCourse, index) => {
    const x = left + width - column * (index + 0.5);
    const name = (
      layer: BoardLayer<'liuren'>,
      one: PlateCourse['upper'],
      y: number,
      words: Record<string, string> | undefined,
    ): string =>
      tagged(
        layer,
        one,
        joined(
          text(x, y, one.hanzi, glyph, one.element),
          // One line and shrunk, never two: the lesson's number stands under it.
          text(x, y + under * 0.95, words?.[one.id] ?? '', fitted(words?.[one.id] ?? '', small, column * 0.96), 'word'),
        ),
      );
    parts.push(
      seated('course', course.number, [
        name('upper', course.upper, top, labels.branch),
        name('lower', course.lower, top + cell * 0.295, course.number === 1 ? labels.stem : labels.branch),
        text(x, top + cell * 0.525, String(course.number), small, 'faint'),
      ]),
    );
  });

  return parts;
}

/**
 * The twelve palaces, and what has come to stand on each.
 *
 * Three registers to a cell, and only two of them take a word. The general
 * and the branch standing over the palace are what the board *says*, and a
 * reader who does not read Chinese needs both said — the same bargain the
 * chart strikes with its stars and its stems. The palace's own branch takes
 * none: it is the ground, it never moves, and the twelve of them in order are
 * the frame rather than the news. The chart's compass ring is written in
 * hanzi alone for exactly that reason.
 */
function ringOf(
  board: PlateLiuren,
  labels: PlateLiurenLabels,
  box: { left: number; top: number; cell: number },
): string[] {
  const parts: string[] = [];
  const { left, top, cell } = box;
  const room = cell * 0.88;

  for (let branch = 0; branch < 12; branch += 1) {
    const [row, column] = SEAT[branch] as readonly [number, number];
    const x = left + column * cell;
    const y = top + row * cell;
    const middleX = x + cell / 2;

    // The tint comes from the palace's **own** branch and therefore never
    // moves: the ring is a fixed ground, and what changes from hour to hour is
    // the ink standing on it. The chart tints a palace by its phase for the
    // same reason and to the same faintness — enough to group the board at a
    // glance, never enough to be read instead of the glyphs.
    const general = board.generals[branch];
    const over = board.heaven[branch];
    const ground = { id: BRANCH_IDS[branch] as string };

    // The rhythm is set by the branch, which is the headline: at 0.24 of the
    // cell its glyph rises about 0.19 above its own baseline, so the register
    // over it has to have finished by 0.45 — and a general's word runs to two
    // lines often enough (`the celestial queen`, `the six harmonies`) that the
    // room for the second is reserved rather than hoped for.
    parts.push(
      seated('palace', ground.id, [
        `<rect x="${round(x)}" y="${round(y)}" width="${round(cell)}" height="${round(cell)}" ` +
          `fill="var(--qmdj-element-${GROUND[branch]})" class="cell"/>`,
        tagged(
          'general',
          general,
          joined(
            text(middleX, y + cell * 0.145, general?.hanzi ?? '', cell * 0.13, 'faint'),
            worded(middleX, y + cell * 0.26, labels.general?.[general?.id ?? ''], cell * WORD, room),
          ),
        ),
        tagged(
          'heaven',
          over,
          joined(
            text(middleX, y + cell * 0.68, over?.hanzi ?? '', cell * 0.24, over?.element),
            worded(middleX, y + cell * 0.8, labels.branch?.[over?.id ?? ''], cell * WORD, room),
          ),
        ),
        tagged('earth', ground, text(middleX, y + cell * 0.95, HANZI[branch] as string, cell * 0.115, 'faint')),
      ]),
    );
  }

  return parts;
}

/**
 * A word under a name, on at most two lines.
 *
 * Two and never three: a third would run into the register below it, and the
 * register below it is another name. Where no split leaves both halves inside
 * the width the word comes back whole and is shrunk to fit, which is the only
 * answer left for a language that puts `the winter snake, eyes covered` where
 * the hanzi put four characters.
 */
function worded(
  x: number,
  y: number,
  word: string | undefined,
  size: number,
  room: number,
  anchor: 'start' | 'middle' = 'middle',
): string[] {
  if (!word) return [];
  const lines = broken(word, size, room);
  return lines.map((line, index) =>
    text(x, y + index * size * 1.15, line, fitted(line, size, room), 'word', anchor),
  );
}

/**
 * What the board turned out to be, at the head of the space the ring leaves.
 *
 * The room is two cells wide and no wider, and the words arrive from a caller
 * in a language this file does not know — an English gloss is three times the
 * width of the hanzi it renders. So the type is fitted to the space rather
 * than set at a size and hoped for: a caption that would overrun the middle
 * comes down until it does not, and the ring is never written over.
 */
function middle(
  board: PlateLiuren,
  labels: PlateLiurenLabels,
  box: { left: number; top: number; cell: number },
): string[] {
  const centre = box.left + box.cell * 2;
  const top = box.top + box.cell;
  const room = box.cell * 1.85;
  const rule = labels.rule?.[board.rule];
  const named = board.keti ? labels.keti?.[board.keti] : undefined;
  // 八專, 別責 and 涉害 name the shape with the same words as the rule that
  // found it, so a board drawn by one of those would carry the same line
  // twice. Said once.
  const keti = named === rule ? undefined : named;

  return [
    text(centre, top + box.cell * (keti ? 0.135 : 0.18), rule ?? '', fitted(rule ?? '', box.cell * 0.13, room)),
    text(centre, top + box.cell * 0.245, keti ?? '', fitted(keti ?? '', box.cell * 0.095, room), 'faint'),
  ];
}

/** The twelve branches, for the ground of each palace, and their phases. */
const HANZI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

/** The same twelve by the identifiers the engine gives them, for the marks. */
const BRANCH_IDS = ['zi', 'chou', 'yin', 'mao', 'chen', 'si', 'wu', 'wei', 'shen', 'you', 'xu', 'hai'] as const;

/**
 * The phase of each palace of the 地盤, which is the phase of its own branch.
 *
 * Written out rather than taken from the board, because the ground is not
 * something a board reports: 子 is water at every hour of every day, and a
 * drawing that had to be told so could be told wrongly.
 */
const GROUND = ['shui', 'tu', 'mu', 'mu', 'tu', 'huo', 'huo', 'tu', 'jin', 'jin', 'tu', 'shui'] as const;

function ariaLabel(board: PlateLiuren): string {
  const three = board.transmissions.map((t) => t.branch.hanzi).join('');
  return `大六壬 ${board.day.hanzi}日 ${board.hour.hanzi}時 · 月將${board.yuejiang.branch.hanzi} · 三傳${three}`;
}

function text(
  x: number,
  y: number,
  content: string,
  size: number,
  className?: string,
  anchor: 'start' | 'middle' = 'middle',
): string {
  if (!content) return '';
  const cls = className ? ` class="${className}"` : '';
  return (
    `<text x="${round(x)}" y="${round(y)}" font-size="${round(size)}" ` +
    `text-anchor="${anchor}"${cls}>${escape(content)}</text>`
  );
}

/**
 * How the names on the board are said, as the band under it lists them. For a
 * page that sets the band beside a board drawn without one; the list is the
 * drawing's own, so the two cannot disagree.
 */
export function liurenReadings(board: PlateLiuren): Said[][] {
  return saidOnBoard(board);
}
