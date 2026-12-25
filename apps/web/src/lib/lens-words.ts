/**
 * How a lens says what it shows, board by board: a name, a seat, and where a
 * name stands.
 *
 * A lens knows no board (`lib/lens.ts`), and what it hands a reader is keys —
 * a seat, a layer, an identifier. Saying them is the board's: which catalog a
 * name's word is in, what a seat is called, whether a seat is a palace, a
 * lesson or a seat of a rim. Written once here so that a section and the
 * consultation, which lays the same boards, say them alike.
 *
 * Every name is said with its gloss first, then its hanzi and its reading —
 * the order the rest of the page says names in (`glyph`).
 */
import type {
  Bazi,
  DayChart,
  MonthChart,
  YearChart,
  LiurenBoard,
  QimenChart,
  QizhengBoard,
  TaiyiBoard,
  TaiyiDayBoard,
  ZiweiBoard,
} from '@shipan/core';
import type { MessageKey, Translator } from '@shipan/i18n';
import { age, degrees } from './figures';
import { glyph } from './glyph';
import { spotOfKey, type ShownLink } from './lens';
import { PALACES, TRIGRAMS } from './vocabulary';

/** The words a relation is said in from the name pressed: one sentence, or one for each way it may run. */
export const relationKey = (link: Pick<ShownLink, 'relation' | 'way'>): MessageKey =>
  `lens.relation.${link.relation}${link.way ? `.${link.way}` : ''}` as MessageKey;

/**
 * A relation in words, from the name pressed. One that holds through something
 * else names both ends and what it holds by, whichever end was pressed: a
 * reader who sees 戊 joined to 申 is told that 戊 lodges in 巳, and one who sees
 * 戊 joined to 丑 that 癸 covers 丑.
 */
export function sayRelation(
  t: Translator,
  link: ShownLink,
  focusName: string,
  { nameAt, seatPlace }: Pick<LensWords, 'nameAt' | 'seatPlace'>,
): string {
  if (!link.through) return t(relationKey(link), { thing: focusName });
  if (link.through.kind === 'stem' && link.relation !== 'wuhe') return sayFlight(t, link, link.through, { nameAt, seatPlace });
  const { seat, layer, id } = spotOfKey(link.to);
  const other = nameAt(seat, layer, id) ?? '';
  if (link.relation === 'wuhe') {
    const [branch, stem] = link.through.end === 'from' ? [focusName, other] : [other, focusName];
    return t('lens.covered.wuhe', { branch, stem, covering: said(t, `label.stem.${link.through.id}`, link.through) });
  }
  const [stem, branch] = link.through.end === 'from' ? [focusName, other] : [other, focusName];
  return t(`lens.lodged.${link.relation}` as MessageKey, {
    stem,
    branch,
    lodging: said(t, `label.branch.${link.through.id}`, link.through),
  });
}

/**
 * A transformation a palace's stem sends to a star, in one sentence from
 * either end: the palace by its name, since the line starts from its ground.
 */
function sayFlight(
  t: Translator,
  link: ShownLink,
  through: NonNullable<ShownLink['through']>,
  { nameAt, seatPlace }: Pick<LensWords, 'nameAt' | 'seatPlace'>,
): string {
  const [ground, star] = (through.end === 'from' ? [link.from, link.to] : [link.to, link.from]).map(spotOfKey) as [
    ReturnType<typeof spotOfKey>,
    ReturnType<typeof spotOfKey>,
  ];
  const flown = t(`lens.flown.${link.relation}` as MessageKey, {
    stem: said(t, `label.stem.${through.id}`, through),
    palace: seatPlace(ground.seat, ground.layer),
    star: nameAt(star.seat, star.layer, star.id) ?? '',
  });
  return ground.seat === star.seat ? t('lens.flown.self', { flown }) : flown;
}

/** A word in the reader's language, and the name it renders where there is one. */
export interface SaidName {
  word: string;
  glyph?: string;
}

/** What stands in a seat, said whole, for the column beside the board. */
export interface SeatContents {
  name: SaidName;
  /** The ground of the seat, as it is written and read. */
  ground: string;
  /** What the seat is asked about, where that is not its name: the 人事宮 of a 七政四餘 palace. */
  role?: SaidName;
  /** Every name in the seat in the board's order, by its marks, with what the board hangs on it. */
  names: readonly (SaidName & { layer: string; id: string; notes: readonly SaidName[] })[];
  /** What is said where no name stands in the seat. */
  empty: string;
  /** What is true of the whole seat, a line each. */
  lines: readonly SaidName[];
}

/** What a section holding a lens gives `HeldLens`, besides the lens. */
export interface LensWords {
  /** A name on the board in words, from where the drawing marks it. */
  nameAt: (seat: string, layer: string, id?: string) => string | undefined;
  /** A seat as a pair says it. */
  seatName: (seat: string) => string;
  /**
   * Where a name stands, said after its layer. The layer is given because a
   * seat's name may be shared by two kinds of seat — a corner of the 太乙 rim
   * and a palace — whose layers do not meet.
   */
  seatPlace: (seat: string, layer?: string) => string;
  /**
   * The hanzi of a name on the board, from where the drawing marks it — what
   * the key under the board is matched on, so a name the lens keeps in view
   * is the entry that stays in view there.
   */
  hanziAt: (seat: string, layer: string, id?: string) => string | undefined;
  /** Why a name of another seat stands in this one, where it does: 奇門's centre in its host. */
  lodgedAt?: (seat: string, layer: string, id?: string) => string | undefined;
  /**
   * What stands in a seat, or nothing for a seat that is not one of those: the
   * rows of a 七政四餘 board name one body each. Only a board whose seats hold more than their
   * drawing can say gives it, and it is what offers the way «one palace».
   */
  contents?: (seat: string) => SeatContents | undefined;
  /** What a pointer is told over a name, where that is more than its layer. */
  tipAt?: (seat: string, layer: string, id?: string) => string | undefined;
}

type Named = { id: string; hanzi: string; pinyin?: string; symbol?: string };

/** A name with what the board hangs on it, in one line: what a pointer is told over it. */
const sayWhole = (one: SeatContents['names'][number] | undefined): string | undefined =>
  one && [one, ...one.notes].map(({ word, glyph }) => (glyph ? `${word} ${glyph}` : word)).join(' · ');

/** A name in words: its gloss from the catalog, then its hanzi and reading. */
const said = (t: Translator, key: string, thing: Named): string => `${t(key as MessageKey)} ${glyph(thing)}`;

/** The 奇門 board of an hour or of a day: nine palaces by their Luoshu number. */
export function qimenWords(chart: QimenChart | DayChart | YearChart | MonthChart | undefined, t: Translator): LensWords {
  const ofTheDay = chart?.options.system === 'rijia';
  const PREFIX: Record<string, string> = {
    heaven: 'stem',
    earth: 'stem',
    palace: 'palace',
    // The day's nine stars are not the hour's, and have words of their own.
    star: ofTheDay ? 'dayStar' : 'star',
    gate: 'gate',
    spirit: 'spirit',
  };
  const at = (seat: string) =>
    (chart?.palaces as readonly { palace: { number: number } }[] | undefined)?.find(
      (cell) => String(cell.palace.number) === seat,
    ) as Record<string, Named | undefined> | undefined;
  // The palace that hosts the centre holds its stem beside its own, told apart by the identifier.
  const LODGED: Record<string, string> = { heaven: 'heavenLodged', earth: 'lodged' };
  const thingAt = (seat: string, layer: string, id?: string): Named | undefined => {
    const cell = at(seat);
    const lodged = cell?.[LODGED[layer] ?? ''];
    return lodged && lodged.id === id ? lodged : cell?.[layer];
  };
  const nameAt = (seat: string, layer: string, id?: string): string | undefined => {
    const thing = thingAt(seat, layer, id);
    return thing && said(t, `label.${PREFIX[layer] ?? layer}.${thing.id}`, thing);
  };
  return {
    nameAt,
    hanziAt: (seat, layer, id) => thingAt(seat, layer, id)?.hanzi,
    lodgedAt: (seat, layer, id) => {
      const stem = nameAt(seat, layer, id);
      if (!stem || id === undefined || at(seat)?.[LODGED[layer] ?? '']?.id !== id) return undefined;
      return t(layer === 'heaven' ? 'cli.field.heavenLodgedShort' : 'cli.field.lodgedShort', { stem });
    },
    seatName: (seat) => `${seat} ${nameAt(seat, 'palace') ?? ''}`,
    seatPlace: (seat) => t('lens.where.palace', { palace: seat }),
  };
}

/**
 * The 六壬 board: the twelve palaces of the ring by their branch, the lessons
 * by number, the transmissions by position. The heaven plate holds all twelve
 * branches, so a palace's own branch is found among them.
 */
export function liurenWords(board: LiurenBoard | undefined, t: Translator): LensWords {
  const onTheRing = (seat: string) => board?.heaven.some((branch) => branch.id === seat) ?? false;
  const standing = (seat: string, layer: string): { thing: Named; prefix: string } | undefined => {
    if (!board) return undefined;
    const ground = board.heaven.find((branch) => branch.id === seat);
    if (ground) {
      // The ring's palaces are numbered by their own branch: palace `i` is branch `i`.
      const index = ['zi', 'chou', 'yin', 'mao', 'chen', 'si', 'wu', 'wei', 'shen', 'you', 'xu', 'hai'].indexOf(seat);
      if (layer === 'general') return { thing: board.generals[index] as Named, prefix: 'general' };
      if (layer === 'heaven') return { thing: board.heaven[index] as Named, prefix: 'branch' };
      if (layer === 'earth') return { thing: ground, prefix: 'branch' };
      return undefined;
    }
    const course = board.courses.find((one) => String(one.number) === seat);
    if (course) {
      if (layer === 'upper') return { thing: course.upper, prefix: 'branch' };
      if (layer === 'lower') return { thing: course.lower, prefix: course.lowerIsStem ? 'stem' : 'branch' };
      return undefined;
    }
    const transmission = board.transmissions.find((one) => one.position === seat);
    if (!transmission) return undefined;
    if (layer === 'branch') return { thing: transmission.branch, prefix: 'branch' };
    if (layer === 'general') return { thing: transmission.general, prefix: 'general' };
    if (layer === 'stem' && transmission.hiddenStem) return { thing: transmission.hiddenStem, prefix: 'stem' };
    return undefined;
  };
  const nameAt = (seat: string, layer: string): string | undefined => {
    const at = standing(seat, layer);
    return at && said(t, `label.${at.prefix}.${at.thing.id}`, at.thing);
  };
  const seatName = (seat: string): string => nameAt(seat, 'earth') ?? seat;
  return {
    nameAt,
    hanziAt: (seat, layer) => standing(seat, layer)?.thing.hanzi,
    seatName,
    seatPlace: (seat) => {
      if (onTheRing(seat)) return t('lens.where.palace', { palace: seatName(seat) });
      if (['1', '2', '3', '4'].includes(seat)) return t(`label.course.${seat}` as MessageKey);
      return t(`lens.where.transmission.${seat}` as MessageKey);
    },
  };
}

/** The 七政四餘 board: the bodies by their identifier, the palaces of the ring by their 次. */
export function qizhengWords(board: QizhengBoard | undefined, t: Translator): LensWords {
  const thingAt = (seat: string, layer: string, id?: string): { thing: Named; prefix: string } | undefined => {
    if (!board) return undefined;
    if (layer === 'governor' || layer === 'remainder') {
      const body = [...board.governors, ...board.remainders].find((one) => one.body.id === id)?.body;
      return body && { thing: body, prefix: 'qizheng' };
    }
    // A row names a body, and the lodge that body is in.
    if (layer === 'lodge') {
      const row = [...board.governors, ...board.remainders].find((one) => one.body.id === seat);
      return row?.resolution === 'degree' ? { thing: row.lodge, prefix: 'lodge' } : undefined;
    }
    const house = board.houses.find((one) => one.palace.id === seat);
    if (!house) return undefined;
    if (layer === 'palace') return { thing: house.ci, prefix: 'ci' };
    if (layer === 'house') return { thing: house.house, prefix: 'house' };
    return undefined;
  };
  const nameAt = (seat: string, layer: string, id?: string): string | undefined => {
    const at = thingAt(seat, layer, id);
    return at && said(t, `label.${at.prefix}.${at.thing.id}`, at.thing);
  };
  const seatName = (seat: string): string => nameAt(seat, 'palace') ?? seat;
  const word = (key: string): string => t(key as MessageKey);
  const contents = (seat: string): SeatContents | undefined => {
    const palace = board?.houses.find((one) => one.palace.id === seat);
    if (!board || !palace) return undefined;
    const standing = (layer: string, placed: QizhengBoard['governors']) =>
      placed
        .filter((one) => one.palace.id === seat)
        .map((one) => ({
          layer,
          id: one.body.id,
          word: word(`label.qizheng.${one.body.id}`),
          glyph: glyph(one.body),
          notes: [
            // 紫氣 is placed to a palace and to no degree, and none is made up for it.
            ...(one.resolution === 'palace'
              ? []
              : [
                  { word: word(`label.lodge.${one.lodge.id}`), glyph: `${glyph(one.lodge)} ${degrees(one.lodgeDegree)}` },
                  { word: t('lens.seat.inPalace', { degrees: degrees(one.palaceDegree) }) },
                ]),
            { word: word(`label.motion.${one.motion}`), glyph: one.motion === 'ni' ? '逆 nì' : '順 shùn' },
          ],
        }));
    return {
      name: { word: word(`label.ci.${palace.ci.id}`), glyph: glyph(palace.ci) },
      ground: glyph(palace.palace),
      role: { word: word(`label.house.${palace.house.id}`), glyph: glyph(palace.house) },
      names: [...standing('governor', board.governors), ...standing('remainder', board.remainders)],
      empty: t('lens.seat.empty.qizheng'),
      lines: palace.limit
        ? [{ word: `${t('cli.column.qizhengLimit')} ${age(palace.limit.from)}–${age(palace.limit.to)}` }]
        : [],
    };
  };
  return {
    nameAt,
    hanziAt: (seat, layer, id) => thingAt(seat, layer, id)?.thing.hanzi,
    seatName,
    seatPlace: (seat) => t('lens.where.palace', { palace: seatName(seat) }),
    contents,
    // A body on the ring, whole. Any other name with its layer, since the drawing
    // writes a lodge and a 次 without their word, and the other two without
    // their reading.
    tipAt: (seat, layer, id) => {
      const body = sayWhole(contents(seat)?.names.find((one) => one.layer === layer && one.id === id));
      const name = body ?? nameAt(seat, layer, id);
      return body || !name ? name : `${name} · ${t(`label.register.qizheng.${layer}` as MessageKey)}`;
    },
  };
}

/** The 紫微斗數 board: the stars by their identifier, a palace by the seat that fell there. */
export function ziweiWords(board: ZiweiBoard | undefined, t: Translator): LensWords {
  const thingAt = (seat: string, layer: string, id?: string): { thing: Named; prefix: string } | undefined => {
    const palace = board?.palaces.find((one) => one.branch.id === seat);
    if (!palace) return undefined;
    if (layer === 'star' || layer === 'minor') {
      const star = palace.stars.find((one) => one.star.id === id)?.star;
      return star && { thing: star, prefix: 'ziwei' };
    }
    if (layer === 'house') return { thing: palace.house, prefix: 'ziweihouse' };
    if (layer === 'ground') return { thing: palace.branch, prefix: 'branch' };
    return undefined;
  };
  const nameAt = (seat: string, layer: string, id?: string): string | undefined => {
    const at = thingAt(seat, layer, id);
    return at && said(t, `label.${at.prefix}.${at.thing.id}`, at.thing);
  };
  const seatName = (seat: string): string => nameAt(seat, 'house') ?? seat;
  const word = (key: string): string => t(key as MessageKey);
  const contents = (seat: string): SeatContents | undefined => {
    const palace = board?.palaces.find((one) => one.branch.id === seat);
    if (!palace) return undefined;
    const { house, stem, branch, changsheng, boshi, majorLimit } = palace;
    return {
      name: { word: word(`label.ziweihouse.${house.id}`), glyph: glyph(house) },
      ground: `${stem.hanzi}${branch.hanzi} ${stem.pinyin}${branch.pinyin}`,
      names: palace.stars.map(({ star, brightness, transform, contested }) => ({
        layer: star.starClass === 'main' ? 'star' : 'minor',
        id: star.id,
        word: word(`label.ziwei.${star.id}`),
        glyph: glyph(star),
        notes: [
          ...(brightness ? [{ word: word(`label.brightness.${brightness.id}`), glyph: brightness.hanzi }] : []),
          ...(transform ? [{ word: word(`label.transform.${transform.id}`), glyph: transform.hanzi }] : []),
          ...(contested ? [{ word: t('label.contested') }] : []),
        ],
      })),
      empty: t('lens.seat.empty'),
      lines: [
        ...(palace.body ? [{ word: t('cli.field.shengong'), glyph: '身 shēn' }] : []),
        ...(changsheng ? [{ word: word(`label.stage.${changsheng.id}`), glyph: glyph(changsheng) }] : []),
        ...(boshi ? [{ word: word(`label.boshi.${boshi.id}`), glyph: glyph(boshi) }] : []),
        ...(majorLimit ? [{ word: `${t('cli.column.limit')} ${majorLimit.from}–${majorLimit.to}` }] : []),
      ],
    };
  };
  return {
    nameAt,
    hanziAt: (seat, layer, id) => thingAt(seat, layer, id)?.thing.hanzi,
    seatName,
    seatPlace: (seat) => t('lens.where.palace', { palace: seatName(seat) }),
    contents,
    tipAt: (seat, layer, id) => {
      if (layer === 'house') return nameAt(seat, layer);
      return sayWhole(contents(seat)?.names.find((one) => one.layer === layer && one.id === id));
    },
  };
}

/** The four pillars: a stem, a branch and what the branch conceals, in the pillar each stands in. */
export function baziWords(bazi: Pick<Bazi, 'pillars'> | undefined, t: Translator): LensWords {
  const thingAt = (seat: string, layer: string, id?: string): { thing: Named; prefix: string } | undefined => {
    const pillar = bazi?.pillars.find((one) => one.position === seat);
    if (!pillar) return undefined;
    if (layer === 'stem') return { thing: pillar.ganzhi.stem, prefix: 'stem' };
    if (layer === 'branch') return { thing: pillar.ganzhi.branch, prefix: 'branch' };
    const hidden = pillar.hidden.find((one) => one.stem.stem.id === id)?.stem.stem;
    return hidden && { thing: hidden, prefix: 'stem' };
  };
  const seatPlace = (seat: string): string => t(`lens.where.pillar.${seat}` as MessageKey);
  return {
    nameAt: (seat, layer, id) => {
      const at = thingAt(seat, layer, id);
      return at && said(t, `label.${at.prefix}.${at.thing.id}`, at.thing);
    },
    hanziAt: (seat, layer, id) => thingAt(seat, layer, id)?.thing.hanzi,
    seatName: seatPlace,
    seatPlace,
  };
}

/** The roles in 太乙's palaces, as the drawing names them, and their hanzi. */
const ROLE_NAMES: Record<string, Named> = {
  taiyi: { id: 'taiyi', hanzi: '太乙', pinyin: 'tàiyǐ' },
  hostGeneral: { id: 'hostGeneral', hanzi: '主大將', pinyin: 'zhǔdàjiàng' },
  hostAssistant: { id: 'hostAssistant', hanzi: '主參將', pinyin: 'zhǔcānjiàng' },
  guestGeneral: { id: 'guestGeneral', hanzi: '客大將', pinyin: 'kèdàjiàng' },
  guestAssistant: { id: 'guestAssistant', hanzi: '客參將', pinyin: 'kècānjiàng' },
};

/**
 * The 太乙 board: the sixteen gods by the seat of the rim they stand on, and
 * 太乙 and the generals by the palace they stand in. A palace is said by its
 * direction and trigram and never by its number, which is 太乙's own and one
 * seat off the 洛書's; the page says so beside the board.
 */
export function taiyiWords(board: TaiyiBoard | TaiyiDayBoard | undefined, t: Translator): LensWords {
  const palaceName = (seat: string): string => {
    const palace = PALACES.find((one) => one.id === seat);
    return palace ? said(t, `label.palace.${seat}`, { ...palace, symbol: TRIGRAMS[seat] }) : t(`label.palace.${seat}` as MessageKey);
  };
  const godAt = (seat: string) =>
    board?.gods.find((god) => (god.seat.kind === 'branch' ? god.seat.branch.id === seat : god.seat.palace.id === seat));
  const seatName = (seat: string): string => {
    const god = godAt(seat);
    // A palace off the corners, whose name no seat of the rim carries.
    if (!god) return PALACES.some((one) => one.id === seat) ? palaceName(seat) : seat;
    return god.seat.kind === 'branch'
      ? said(t, `label.branch.${god.seat.branch.id}`, god.seat.branch)
      : said(t, `label.palace.${god.seat.palace.id}`, god.seat.palace);
  };
  const nameAt = (seat: string, layer: string, id?: string): string | undefined => {
    if (layer === 'taiyi' || layer === 'general') {
      const role = ROLE_NAMES[layer === 'taiyi' ? 'taiyi' : (id ?? '')];
      return role && said(t, `label.taiyi.${role.id}`, role);
    }
    if (layer !== 'god') return undefined;
    const god = godAt(seat);
    return god && said(t, `label.taiyishen.${god.id}`, god);
  };
  return {
    hanziAt: (seat, layer, id) => {
      if (layer === 'taiyi' || layer === 'general') return ROLE_NAMES[layer === 'taiyi' ? 'taiyi' : (id ?? '')]?.hanzi;
      return layer === 'god' ? godAt(seat)?.hanzi : undefined;
    },
    nameAt,
    // The drawing writes the word for a name and never its reading. 太乙 alone
    // is its own layer, and is said once.
    tipAt: (seat, layer, id) => {
      const name = nameAt(seat, layer, id);
      if (!name || layer === 'taiyi') return name;
      return `${name} · ${t(`label.register.taiyi.${layer}` as MessageKey)}`;
    },
    seatName,
    seatPlace: (seat, layer) =>
      layer === 'taiyi' || layer === 'general'
        ? t('lens.where.palace', { palace: palaceName(seat) })
        : t('lens.where.seat', { seat: seatName(seat) }),
  };
}
