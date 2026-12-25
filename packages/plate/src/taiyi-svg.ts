import { broken, escape, fitted, folded, round } from './fit.js';
import { FONT_STACK, styleSheet } from './palette.js';
import {
  drawReadingColumns,
  readingDepth,
  ringRoom,
  ringed,
  said,
  type Said,
} from './readings.js';
import { drawSchools, schoolDepth } from './schools.js';
import { marks } from './marks.js';
import type {
  PlateTaiyi,
  PlateTaiyiGod,
  PlateTaiyiLabels,
  PlateTaiyiOptions,
  PlateTaiyiSide,
} from './types.js';

/**
 * The 太乙 board: nine palaces with an empty middle, and sixteen seats round them.
 *
 * **It is a grid and not a ring, and that is the whole of the drawing's
 * argument.** The eight 宮 of this board *are* the nine palaces of a Qi Men
 * chart less the middle one, in the same 洛書 arrangement of directions — so
 * laying them as a circle would say they were the ring 六壬 and 七政四餘
 * share, which they are not, and a reader who had just looked at a chart would
 * learn a false thing about both figures at once.
 *
 * **The middle stays empty and the emptiness is content.** 太乙不入中宮: it
 * walks eight and never nine, and a centre filled with anything at all would
 * be the drawing answering a question the method refuses.
 *
 * The sixteen fall out of the geometry exactly. A five by five has sixteen
 * border cells and a three by three inside it; the four corners of that border
 * land on the four corner trigrams, and the four edge-middles on 子午卯酉,
 * which is precisely where 卷二 seats them. Nothing is squeezed to fit.
 *
 * **The numbers written in the palaces are this board's own.** 卷二 shifts
 * every one of them a seat from the Luoshu so that 一 reaches 乾, so 一宮 here
 * is the north-west and not the north. The drawing places a palace by the
 * direction it is handed and never by its number, so a figure that looks like
 * a chart cannot quietly be laid out like one; and a line under the grid says
 * so to the reader, because the picture cannot.
 *
 * **Every cell is tinted by its phase, and every name in one is glossed.** The
 * board is drawn at the measure of a page rather than of a column, so a cell
 * has room for a second line under the name — and what goes in it is the word
 * in the reader's language, as it is in every other drawing here. The reading
 * is not what belongs there: 太蔟 tàicù under a glyph tells a reader who does
 * not read Chinese how to *say* a thing they still cannot place, where «la
 * grande adunata» tells them what it is. The readings are said all together in
 * the band under the grid, which is the one lookup that stays a lookup.
 *
 * **The five that stand in the palaces are glossed too, and they were the
 * hole in that rule.** Sixteen names on the border carried their word and
 * 太乙 itself, with the four generals, stood in the squares as bare glyphs —
 * so the one part of this figure that *moves* from year to year was the one
 * part a reader without Chinese could not read. The palaces have less room
 * than the border does, being crossed by a number as well, so a stack that
 * cannot hold its words at a legible size keeps the names and drops them.
 *
 * **The band is columned and keyed, on 紫微斗數's precedent.** Sixteen names
 * run as three long lines of `名 reading · 名 reading` were a paragraph to be
 * searched rather than a list to be scanned; in three columns they are found
 * by eye. The ringed numeral in the corner of a border cell is the way back:
 * a reader meeting 呂申 on the board has the glyph and nothing else, and
 * without the key the only road from the glyph to the band runs through the
 * reading, which is what they came to look up.
 *
 * The tint is the seat's own element, which 卷六 states for the ring and which
 * the eight palaces inherit from the seat each of them stands on: nothing here
 * is a phase this board's own text does not hand down. The middle is left the
 * colour of the paper, because it stands on no seat and has no element to
 * take.
 *
 * Like the other three it holds no catalog and knows no language. South is at
 * the top, as everywhere here.
 */

/**
 * What the drawing marks: see `marks.ts`. A palace is its trigram and never its
 * number, which is this board's own and one seat off the 洛書; a seat of the
 * border is its branch or its corner trigram, and the unit tells the corner
 * 乾 from the palace 乾.
 */
const { board: BOARD, tagged, seated } = marks('taiyi');

/** The five phases, as classes the sheet turns into ink colours. */
const PHASES = ['mu', 'huo', 'tu', 'jin', 'shui'] as const;

/**
 * How many columns the band is set in.
 *
 * Three, as 紫微斗數's is. Sixteen entries make six lines of three, which is a
 * block the eye takes in whole; in two it is a column of eight that has to be
 * read down, and in four the entries — a name, a reading and a word — start
 * breaking for want of width.
 */
const COLUMNS = 3;

/** Side of the square, in pixels, unless told otherwise. */
export const DEFAULT_TAIYI_SIZE = 900;

/**
 * The sixteen border cells of a five by five, in ring order from 子.
 *
 * Read as (row, column) with south at the top, so north is row four and east
 * is column zero. Walking the compass forward from 子 — 子丑艮寅卯辰巽… — runs
 * anticlockwise on the sheet, because east and west are the other way round
 * from a European map.
 */
const RING_SEAT: readonly (readonly [number, number])[] = [
  [4, 2], // 子, north
  [4, 1], // 丑
  [4, 0], // 艮, north-east
  [3, 0], // 寅
  [2, 0], // 卯, east
  [1, 0], // 辰
  [0, 0], // 巽, south-east
  [0, 1], // 巳
  [0, 2], // 午, south
  [0, 3], // 未
  [0, 4], // 坤, south-west
  [1, 4], // 申
  [2, 4], // 酉, west
  [3, 4], // 戌
  [4, 4], // 乾, north-west
  [4, 3], // 亥
];

/** Where each direction sits in the inner three by three, south at the top. */
const PALACE_SEAT: Record<string, readonly [number, number]> = {
  se: [1, 1],
  s: [1, 2],
  sw: [1, 3],
  e: [2, 1],
  w: [2, 3],
  ne: [3, 1],
  n: [3, 2],
  nw: [3, 3],
};

export function renderTaiyiSvg(board: PlateTaiyi, options: PlateTaiyiOptions = {}): string {
  const size = options.size ?? DEFAULT_TAIYI_SIZE;
  const labels = options.labels ?? {};

  const margin = size * 0.02;
  const headingRoom = options.heading ? size * 0.055 : 0;
  // Four rows: the two eyes and the two counts. Fixed, because this board
  // produces exactly two of each at every year there has ever been.
  const upper = size * 0.15;
  const grid = size - margin * 2;
  const cell = grid / 5;
  // The cells are wider than they are tall by what the block over them takes,
  // so the figure is a square: a board is bounded by the height of the window
  // it is read in, and a word wants the width of a cell and not its height.
  const row = (grid - upper) / 5;
  const gridDepth = row * 5;

  const listed = options.conditions !== false && board.patterns.length > 0;
  const conditions = listed ? size * 0.028 * (board.patterns.length + 1) : 0;

  // The standing line, wrapped: it is a sentence rather than a caption, and a
  // sentence set on one line runs off the sheet in either language and off the
  // wider one first. An SVG neither wraps nor clips of its own accord, so the
  // wrapping is done here or not at all.
  const noteSize = size * 0.016;
  const noteStep = size * 0.023;
  const notes = labels.palaces ? folded(labels.palaces, grid / noteSize) : [];
  const foot = notes.length ? noteStep * notes.length + size * 0.02 : 0;

  const reading = size * 0.017;
  const readingStep = size * 0.023;
  // Numbered only where the band is drawn at all: sixteen numerals in the
  // cells with no list under the grid to meet them would be a key to a door
  // that is not there.
  const aloud = options.readings ? numbered(saidOnBoard(board, labels.god ?? {})) : [];
  const key = new Map<string, number>(
    aloud.flat().map((one) => [one.hanzi, one.index as number] as const),
  );
  // Laid out once and measured rather than counted: an entry whose word will
  // not fit beside its reading takes two lines, and the columns are filled to
  // an even number of lines rather than of names.
  const bandLines = aloud.length && options.band !== false
    ? readingDepth(aloud, { size: reading, maxWidth: grid, columns: COLUMNS })
    : 0;
  const band = bandLines ? size * 0.05 + readingStep * bandLines + size * 0.012 : 0;

  const gridTop = margin + headingRoom + upper;
  const schools = options.schools ?? [];
  const schoolBand = schoolDepth(schools, grid / reading, readingStep, size * 0.026);
  const height = gridTop + gridDepth + conditions + band + schoolBand + margin + foot;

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
      /* No fill declared here, unlike the frame above it: every cell on this
         board carries its own, and a declaration in the sheet would beat the
         attribute that says which phase the cell is. */
      .qmdj .cell { stroke: var(--qmdj-rule); }
      .qmdj .ground { fill: var(--qmdj-ground); }
      .qmdj .ring { fill: none; stroke: var(--qmdj-faint); stroke-width: 0.7; }
    </style>`,
    '<g class="qmdj">',
    `<rect x="0" y="0" width="${size}" height="${round(height)}" class="ground"/>`,
  ];

  if (options.heading) {
    parts.push(text(size / 2, margin + headingRoom * 0.62, options.heading, size * 0.028, 'faint'));
  }

  parts.push(...listing(board, labels, { size, margin, top: margin + headingRoom, height: upper }));
  parts.push(...palaces(board, labels, { left: margin, top: gridTop, cell, row }));
  parts.push(...ring(board, labels, key, { left: margin, top: gridTop, cell, row }));

  if (listed) {
    parts.push(...conditionsOf(board, labels, { size, margin, top: gridTop + gridDepth }));
  }

  if (bandLines > 0) {
    const top = gridTop + gridDepth + conditions + size * 0.05;
    parts.push(
      ...drawReadingColumns(aloud, options.readings as string, {
        columns: COLUMNS,
        x: margin,
        heading: top,
        first: top + readingStep * 0.8,
        step: readingStep,
        size: reading,
        maxWidth: grid,
      }),
    );
  }

  if (schools.length > 0) {
    parts.push(
      ...drawSchools(schools, {
        x: margin,
        first: gridTop + gridDepth + conditions + band + size * 0.026,
        step: readingStep,
        size: reading,
        maxWidth: grid,
      }),
    );
  }

  notes.forEach((note, index) => {
    parts.push(
      text(
        margin,
        height - margin * 0.4 - noteStep * (notes.length - 1 - index),
        note,
        noteSize,
        'faint',
        'start',
      ),
    );
  });

  parts.push('</g>', '</svg>');
  return parts.join('\n');
}

/**
 * The eyes and their counts, above the grid: the two parties', and 定's.
 *
 * Side by side and neither first: 文昌 belongs to the host and 始擊 to the
 * guest, and **which party is which is not on this sheet and never will be**.
 * Deciding that is the reader's first act, for the reason choosing a 用神 is,
 * so the two columns are the same width and carry the same registers.
 *
 * 定 has a third column and is nobody's: its eye, its count and its two
 * generals are said here and not in the palaces, where no text read gives
 * them a phase. No text gives its count an accord either, so that line is empty.
 */
function listing(
  board: PlateTaiyi,
  labels: PlateTaiyiLabels,
  box: { size: number; margin: number; top: number; height: number },
): string[] {
  const { size, margin, top, height } = box;
  const parts: string[] = [];

  const sides: [PlateTaiyiGod, PlateTaiyiSide, string | undefined, string | undefined][] = [
    [board.wenchang, board.host, labels.wenchang, labels.hostCount],
    [board.shiji, board.guest, labels.shiji, labels.guestCount],
  ];
  if (board.ding) sides.push([board.ding.eye, board.ding, labels.dingEye, labels.dingCount]);
  const columnWidth = (size - margin * 2) / sides.length;
  const room = columnWidth * 0.94;

  sides.forEach(([eye, side, eyeWord, countWord], index) => {
    const left = margin + columnWidth * index;
    const middle = left + columnWidth / 2;

    parts.push(
      tagged(
        'eye',
        eye,
        [
          eyeWord ? text(middle, top + height * 0.14, eyeWord, fitted(eyeWord, size * 0.019, room), 'word') : '',
          text(middle, top + height * 0.42, eye.hanzi, size * 0.042, eye.element),
        ]
          .filter(Boolean)
          .join('\n'),
      ),
    );

    const generals = [
      `${labels.general ?? ''} ${side.general.hanzi}${side.general.number}`,
      `${labels.assistant ?? ''} ${side.assistant.hanzi}${side.assistant.number}`,
    ]
      .filter(Boolean)
      .join(' · ');
    const count = `${countWord ?? ''} ${side.count}`.trim();
    // How the count stands to its eye: a line under it, and an empty one under
    // the third, for which no text states any.
    const accord = side.accord
      ? `${labels.accord?.[side.accord.id] ?? ''} ${side.accord.hanzi}`.trim()
      : '';
    parts.push(
      text(middle, top + height * 0.61, count, fitted(count, size * 0.022, room)),
      text(middle, top + height * 0.77, accord, fitted(accord, size * 0.019, room), 'word'),
      text(middle, top + height * 0.93, generals, fitted(generals, size * 0.019, room), 'faint'),
    );
  });

  return parts;
}

/**
 * The eight palaces, and the empty middle.
 *
 * Each carries its trigram and this board's number for it, and under them
 * whatever the year put there — 太乙 itself, the four generals, the 大遊 —
 * each with the word for it under the glyph, as on the border. A palace with
 * nothing in it is drawn all the same, because the eight are the board whether
 * or not anything landed on them.
 *
 * The tint is the phase of the seat the palace stands on, taken from the god
 * seated there rather than declared again here: 卷六 states the element of the
 * sixteen, and the eight 正宮 are eight of the sixteen — 子 is the north and is
 * water, 卯 the east and wood, 艮 the north-east and earth. So a palace and the
 * border cell it touches are the same colour, which is the one thing about
 * this figure a reader should be able to see before reading anything.
 */
function palaces(
  board: PlateTaiyi,
  labels: PlateTaiyiLabels,
  box: { left: number; top: number; cell: number; row: number },
): string[] {
  const parts: string[] = [];
  const { left, top, cell, row: depth } = box;

  // Which number each direction carries, taken from the eight gods that stand
  // at a palace rather than from the numbers themselves. This is the one
  // place the drawing could quietly become a Qi Men chart, and it is closed
  // here: no number on this sheet decides where anything is drawn.
  const numberAt = new Map<string, number>();
  const phaseAt = new Map<string, string>();
  board.gods.forEach((god, index) => {
    const direction = SEAT_DIRECTION[index];
    if (!direction) return;
    if (god.palace !== undefined) numberAt.set(direction, god.palace);
    phaseAt.set(direction, god.element);
  });

  // The glyph is the drawing's and the word beside it is the caller's, which
  // is the same division the border cells work under. Keyed by the part each
  // plays rather than by its glyph: the caller has a word for the host's great
  // general, not for the two characters that write it.
  const words = labels.standing ?? {};
  const standing = new Map<number, Standing[]>();
  const put = (palace: number | undefined, role: Role, glyph: string, word: string | undefined) => {
    if (palace === undefined) return;
    standing.set(palace, [...(standing.get(palace) ?? []), { role, glyph, word }]);
  };
  put(board.taiyi.palace.number, 'taiyi', '太乙', words.taiyi);
  put(board.host.general.number, 'hostGeneral', '主將', words.hostGeneral);
  put(board.host.assistant.number, 'hostAssistant', '主參', words.hostAssistant);
  put(board.guest.general.number, 'guestGeneral', '客將', words.guestGeneral);
  put(board.guest.assistant.number, 'guestAssistant', '客參', words.guestAssistant);

  for (const [direction, seat] of Object.entries(PALACE_SEAT)) {
    const [row, column] = seat;
    const x = left + column * cell;
    const y = top + row * depth;
    const middle = x + cell / 2;

    // The colour of the paper where the caller handed over no phase, never a
    // phase picked here: a wrongly coloured palace is a wrong statement about
    // the board, and an uncoloured one is only a plainer drawing.
    const phase = phaseAt.get(direction);
    const trigram = TRIGRAM_AT[direction] as string;
    const cellParts = [
      `<rect x="${round(x)}" y="${round(y)}" width="${round(cell)}" height="${round(depth)}" ` +
        `fill="${phase ? `var(--qmdj-element-${phase})` : 'var(--qmdj-ground)'}" class="cell"/>`,
    ];

    const number = numberAt.get(direction);
    if (number !== undefined) {
      cellParts.push(
        tagged('number', { id: trigram }, text(x + cell * 0.14, y + depth * 0.25, String(number), cell * 0.19, 'faint')),
      );

      // The number in the corner and the stack beside it: the number is how a
      // palace is named, and the stack is what happens to be standing in it
      // this year and wants the whole depth of the cell.
      cellParts.push(
        ...stacked(standing.get(number) ?? [], {
          middle,
          top: y + depth * 0.03,
          room: depth * 0.92,
          cell,
        }),
      );
    }

    parts.push(seated('palace', trigram, cellParts));
  }

  // The middle. 太乙不入中宮 — it walks eight and never nine — so the cell is
  // drawn and 太乙 is never in it, and that emptiness is content rather than a
  // gap. **A general can be there, and then it is drawn.** A count that
  // reduces to five seats its 大將 in the centre, which is what the 立成 of
  // 卷三 prints at 隂局 1; the drawing shows it rather than swallowing it,
  // because the listing above already says 中5 and a grid that then held
  // nothing would read as a mistake in one of the two.
  // Left the colour of the paper while the eight around it are tinted, which
  // says with a colour what the method says in four characters: the middle is
  // on no seat, takes no phase from one, and is not walked.
  const centre = left + cell * 2;
  parts.push(
    seated('palace', 'zhong', [
      `<rect x="${round(centre)}" y="${round(top + depth * 2)}" width="${round(cell)}" ` +
        `height="${round(depth)}" fill="var(--qmdj-ground)" class="cell"/>`,
      text(centre + cell * 0.14, top + depth * 2.25, '中', cell * 0.16, 'faint'),
      ...stacked(standing.get(5) ?? [], {
        middle: centre + cell / 2,
        top: top + depth * 2.03,
        room: depth * 0.92,
        cell,
      }),
    ]),
  );

  return parts;
}

/** Which of the five pieces stands in a palace, by the key its word goes by. */
type Role = 'taiyi' | 'hostGeneral' | 'hostAssistant' | 'guestGeneral' | 'guestAssistant';

/** One thing standing in a palace: the glyph the drawing writes, and its word. */
interface Standing {
  role: Role;
  glyph: string;
  word?: string | undefined;
}

/**
 * A palace's occupants, set as names with their words under them.
 *
 * **Shrunk to fit, and the words dropped before the names are.** A palace is
 * crossed by its own number and holds whatever the year put in it — usually
 * one thing, sometimes two, and there is no year in which a rule of this
 * drawing can promise otherwise. Scaling the whole stack answers the ordinary
 * case; where even scaled it would set a word at a size nobody reads, the
 * words go and the names stay, because a name with no word is a lookup and a
 * word too small to read is a smudge over one.
 *
 * 太乙 is set larger than what stands beside it. It is the one occupant that
 * is not a party's piece — the board is named for it, and where it stands is
 * the first thing anybody reads off this figure.
 */
function stacked(
  entries: readonly Standing[],
  at: { middle: number; top: number; room: number; cell: number },
): string[] {
  if (entries.length === 0) return [];
  const { middle, top, room, cell } = at;
  const width = cell * 0.88;

  const measure = (worded: boolean) =>
    entries.map((one) => {
      const size = cell * (one.glyph === '太乙' ? 0.19 : 0.145);
      // The border's own word size, so a palace and the cell beside it set
      // the reader's language at one measure wherever the stack is not
      // crowded enough to be scaled.
      const wordSize = cell * 0.085;
      const lines = worded && one.word ? broken(one.word, wordSize, width) : [];
      return { one, size, wordSize, lines, height: size * 1.2 + lines.length * wordSize * 1.2 };
    });

  const depth = (stack: ReturnType<typeof measure>) =>
    stack.reduce((height, entry) => height + entry.height, 0);

  // Below this the word is a grey smear that costs the name its room and gives
  // nothing back, so the stack is measured again without the words.
  const KEEP = 0.72;
  let stack = measure(true);
  let scale = depth(stack) > room ? room / depth(stack) : 1;
  if (scale < KEEP) {
    stack = measure(false);
    scale = depth(stack) > room ? room / depth(stack) : 1;
  }

  const parts: string[] = [];
  // Centred in the depth it has, so one name stands in the middle of its cell.
  let y = top + (room - depth(stack) * scale) / 2;
  for (const entry of stack) {
    const size = entry.size * scale;
    const wordSize = entry.wordSize * scale;
    y += size;
    const piece = [text(middle, y, entry.one.glyph, size)];
    for (const line of entry.lines) {
      y += wordSize * 1.2;
      piece.push(text(middle, y, line, fitted(line, wordSize, width), 'word'));
    }
    // 太乙 is the board's own and the other four are the parties' generals.
    const { role } = entry.one;
    parts.push(tagged(role === 'taiyi' ? 'taiyi' : 'general', { id: role }, piece.join('\n')));
    y += size * 0.2;
  }
  return parts;
}

/**
 * The sixteen, on the border of the grid.
 *
 * Each cell carries the seat it stands on — a branch, or a corner trigram —
 * the god's name under it, and under that the word for the name in the
 * reader's language, on at most two lines. The same bargain the other three
 * drawings strike: the hanzi is the name and the word beside it is what makes
 * the board legible to the reader this is built for, who would otherwise be
 * looking at sixteen shapes.
 *
 * The cell is tinted by the seat's own phase and the name is inked in it. The
 * two eyes are ruled rather than tinted: they are the only two of the sixteen
 * the year singles out, and a tint would have to compete with the phase
 * already there.
 *
 * The numeral in the corner keys the cell to the band, and it sits in the
 * corner because everything else here is centred: a key is not read with the
 * name, it is read when somebody has gone looking for one.
 */
function ring(
  board: PlateTaiyi,
  labels: PlateTaiyiLabels,
  key: ReadonlyMap<string, number>,
  box: { left: number; top: number; cell: number; row: number },
): string[] {
  const parts: string[] = [];
  const { left, top, cell, row: depth } = box;
  const room = cell * 0.88;

  board.gods.forEach((god, index) => {
    const [row, column] = RING_SEAT[index] as readonly [number, number];
    const x = left + column * cell;
    const y = top + row * depth;
    const middle = x + cell / 2;

    const cellParts = [
      `<rect x="${round(x)}" y="${round(y)}" width="${round(cell)}" height="${round(depth)}" ` +
        `fill="var(--qmdj-element-${god.element})" class="cell"/>`,
    ];

    if (god.id === board.wenchang.id || god.id === board.shiji.id) {
      const inset = cell * 0.06;
      cellParts.push(
        `<rect x="${round(x + inset)}" y="${round(y + inset)}" ` +
          `width="${round(cell - inset * 2)}" height="${round(depth - inset * 2)}" class="rule"/>`,
      );
    }

    // The seat, the name, and the word for it. The room for a second line of
    // word is reserved rather than hoped for: «la virtù della concordia» and
    // `the great gathering` are the ordinary case in every language this is
    // written in, not the exception, and a line that ran on would run into
    // the cell below.
    const numeral = key.get(god.hanzi);
    const seat = RIM_IDS[index] as string;

    cellParts.push(
      tagged('seat', { id: seat }, text(middle, y + depth * 0.25, SEAT_GLYPH[index] as string, cell * 0.155, 'faint')),
      tagged(
        'god',
        god,
        [
          numeral !== undefined ? ringed(numeral, x + cell * 0.06, y + depth * 0.17, cell * 0.085) : '',
          text(middle, y + depth * 0.56, god.hanzi, cell * 0.18, god.element),
          ...worded(middle, y + depth * 0.745, labels.god?.[god.id], cell * 0.085, room),
        ]
          .filter(Boolean)
          .join('\n'),
      ),
    );

    parts.push(seated('rim', seat, cellParts));
  });

  return parts;
}

/**
 * The conditions, listed under the grid in the order the engine found them.
 *
 * Never sorted by fortune: a board with six adverse conditions is not a worse
 * board, because worse is a word about somebody's undertaking and no
 * undertaking is known here.
 */
function conditionsOf(
  board: PlateTaiyi,
  labels: PlateTaiyiLabels,
  box: { size: number; margin: number; top: number },
): string[] {
  const step = box.size * 0.028;
  return board.patterns.map((pattern, index) =>
    text(
      box.margin,
      box.top + step * (index + 1),
      `${pattern.hanzi}${pattern.valence ? ` ${pattern.valence.hanzi}` : ''}  ${labels.pattern?.[pattern.id] ?? ''}`,
      box.size * 0.02,
      'faint',
      'start',
    ),
  );
}

/** Which direction each of the sixteen seats faces, in ring order from 子. */
const SEAT_DIRECTION: readonly (string | null)[] = [
  'n', null, 'ne', null, 'e', null, 'se', null, 's', null, 'sw', null, 'w', null, 'nw', null,
];

/**
 * The trigram of each inner palace, by the direction it faces: the identifier
 * a palace is marked with, since its number is this board's own.
 */
const TRIGRAM_AT: Readonly<Record<string, string>> = {
  n: 'kan', ne: 'gen', e: 'zhen', se: 'xun', s: 'li', sw: 'kun', w: 'dui', nw: 'qian',
};

/** The sixteen seats by identifier, in ring order from 子, for the marks. */
const RIM_IDS: readonly string[] = [
  'zi', 'chou', 'gen', 'yin', 'mao', 'chen', 'xun', 'si',
  'wu', 'wei', 'kun', 'shen', 'you', 'xu', 'qian', 'hai',
];

/** The seat each of the sixteen stands on: a branch, or a corner trigram. */
const SEAT_GLYPH: readonly string[] = [
  '子', '丑', '艮', '寅', '卯', '辰', '巽', '巳',
  '午', '未', '坤', '申', '酉', '戌', '乾', '亥',
];

/**
 * A word under a name, on at most two lines.
 *
 * Two and never three: a third would run into the cell below, and the cell
 * below is another name. Where no split leaves both halves inside the width
 * the word comes back whole and is shrunk to fit, which is the only answer
 * left for a language that puts «il signore della terra» where the hanzi put
 * two characters. The same helper the ring of twelve has, kept local as that
 * one is: the two drawings measure different rooms and share no geometry.
 */
function worded(x: number, y: number, word: string | undefined, size: number, room: number): string[] {
  if (!word) return [];
  return broken(word, size, room).map((line, index) =>
    text(x, y + index * size * 1.15, line, fitted(line, size, room), 'word'),
  );
}

/**
 * The band's entries counted from one.
 *
 * One run of numbers over one group, which is all this board has: the sixteen
 * are named in the order they are seated, from 子, so the list and the border
 * are walked the same way round and a reader who has found 8 knows which way
 * 9 lies.
 */
function numbered(groups: Said[][]): Said[][] {
  let count = 0;
  return groups.map((group) => group.map((one) => ({ ...one, index: (count += 1) })));
}

function saidOnBoard(board: PlateTaiyi, words: Record<string, string>): Said[][] {
  return [said(board.gods, words)].filter((group) => group.length > 0);
}

function ariaLabel(board: PlateTaiyi): string {
  return (
    `太乙 ${board.date ?? board.year} ${(board.day ?? board.sui)?.hanzi ?? ''} · ` +
    `太乙${board.taiyi.palace.hanzi}${board.taiyi.palace.number}宮 · ` +
    `主算${board.host.count} 客算${board.guest.count}${board.ding ? ` 定算${board.ding.count}` : ''}`
  );
}

function text(
  x: number,
  y: number,
  content: string,
  size: number,
  className?: string | undefined,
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
 * The key to the numerals the board carries, as the band under it lists them:
 * every name, its reading, its word and its number. For a page that sets the
 * key beside the board in its own type, with the board drawn `band: false`;
 * the numbering is the drawing's own, so the two cannot disagree.
 */
export function taiyiKey(board: PlateTaiyi, labels: PlateTaiyiLabels = {}): Said[][] {
  return numbered(saidOnBoard(board, labels.god ?? {}));
}
