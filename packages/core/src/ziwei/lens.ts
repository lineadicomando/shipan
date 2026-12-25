import { BRANCHES } from '../ganzhi.js';
import { lensNames, phaseTable, type Lens, type LensLink, type LensThing } from '../lens.js';
import type { ZiweiBoard, ZiweiPalace } from './index.js';
import { TRANSFORMS, type TransformId } from './stars.js';
import { sihuaTable } from './tables.js';

/**
 * What a reader may ask a 紫微斗數 board to show them: the board's `Lens`.
 *
 * **Between stars, by the phases the board is inked by.** 卷二 gives a phase
 * to every star it places bar thirteen (`ZiweiStar.elements`, and its row in
 * `docs/sources.tsv`), so a lens shows the five relations between any two
 * stars that have one. **Three stars have two** — 天同屬水金, 貪狼屬水木,
 * 七殺屬火金 — and the book means both: a relation needs one phase at each
 * end, so a lens keeps them by their kind rather than pick one, which is the
 * same thing the drawing does when it inks a star in one colour. The thirteen
 * the book passes over are kept by kind too.
 *
 * **Between a star and the palace it fell in, and no other palace.** 卷三 says
 * how: 「次看落於何宮，如廉貞屬火在寅宮，乃木鄉能生廉貞之火」, the star's phase
 * read against the phase of its own palace. So the ground of a palace has a
 * phase and is `seatbound`: it stands to the stars in it and to nothing across
 * the board. Which phase it has is `palacePhase` (`ZiweiPalace.element`), the
 * one the cell is tinted by. 受制 and 得地, the texts' words for two of the
 * relations, are not said: a lens names the relation and not its worth.
 *
 * **The art's own relations between palaces: 三方 and 對宮, which together
 * are the 三方四正.** Read on the Ming 南陽堂 woodblock of the 全書: 卷五 譚星
 * 要論 names the 三方 of the life palace — 「三看遷移財帛官祿三方星辰」 — and a
 * facing pair, 「以福德對財帛宮也」; 卷三's worked case under 安流祿流羊流陀訣
 * puts a 小限 in 亥 and calls 卯, 未 and 巳 「三方四正」, the triad of 亥 and the
 * palace facing it. So `sanfang` links each palace to the two of its branch's
 * triad (三合, four apart), and `duigong` to the palace six away. Each is a
 * link between palaces, drawn between their names, and neither says how a
 * star stands to another across it: the 全書 reads phases between a star and
 * the palace it sits in, and no passage read reads them across palaces.
 *
 * **And the 四化 a palace's stem sends out, which is a school's.** Each palace's
 * stem transforms four stars as the birth year's does, and each of the four is
 * a link from the ground of the palace, where the drawing writes the stem, to
 * the star, wherever it stands: 「發射宮位：四化飛化出的宮位；接收宮位：四化飛入的
 * 宮位」, 《中國絕學》第六冊, and 自化 where the two are one palace. By the table
 * `sihua` lays the birth year's with. Four teachers of one modern anthology
 * hold it and no passage of the 全書 read so far does, so the lens marks the
 * four relations as a school's (`Lens.ofSchool`). What a transformation means
 * where it lands is not said. `docs/sources.md` § "The 四化 a palace's stem
 * sends out".
 *
 * A palace holds many stars, so the two layers of stars are `crowded` and a
 * name is told apart by its star. A pair is laid on two palaces.
 */

/** The layers of a 紫微斗數 board, as the drawing marks them. */
export type ZiweiLayer = 'rings' | 'star' | 'minor' | 'ground' | 'house';

export const ZIWEI_LAYERS: readonly ZiweiLayer[] = ['rings', 'star', 'minor', 'ground', 'house'];

/** The two layers of stars, of which a palace may hold several names. */
export const ZIWEI_STAR_LAYERS: readonly ZiweiLayer[] = ['star', 'minor'];

/** The layers whose names may have a phase: the stars, and the ground of a palace. */
export const ZIWEI_LENS_LAYERS: readonly ZiweiLayer[] = [...ZIWEI_STAR_LAYERS, 'ground'];

/** The relations between palaces the art reads across. */
export type ZiweiLinkId = 'sanfang' | 'duigong' | TransformId;

export type ZiweiLens = Lens<ZiweiLayer, ZiweiLinkId>;

/** 三方 and 對宮 between the twelve palaces, each pair once, drawn between the palaces' names. */
function palaceLinks(): LensLink<ZiweiLayer, ZiweiLinkId>[] {
  const links: LensLink<ZiweiLayer, ZiweiLinkId>[] = [];
  const at = (index: number) => ({ seat: RING[index % 12] as string, layer: 'house' as const });
  for (let index = 0; index < 12; index++) {
    // The triad: four branches on, each pair once.
    links.push({ relation: 'sanfang', between: 'seats', a: at(index), b: at(index + 4) });
  }
  for (let index = 0; index < 6; index++) {
    links.push({ relation: 'duigong', between: 'seats', a: at(index), b: at(index + 6) });
  }
  return links;
}

const layerOf = (star: ZiweiPalace['stars'][number]['star']): ZiweiLayer => (star.starClass === 'main' ? 'star' : 'minor');

/** The four transformations of each palace's stem, kind by kind, from the palace's ground to the star. */
function flights(board: ZiweiBoard): LensLink<ZiweiLayer, ZiweiLinkId>[] {
  const table = sihuaTable(board.options.sihua);
  const seats = board.palaces.flatMap((palace) => palace.stars.map(({ star }) => ({ star, seat: palace.branch.id })));
  return TRANSFORMS.flatMap((transform, at) =>
    board.palaces.flatMap(({ branch, stem }) =>
      seats
        .filter(({ star }) => star.id === table[stem.id][at])
        .map(({ star, seat }) => ({
          relation: transform.id,
          between: 'things' as const,
          a: { seat: branch.id, layer: 'ground' as const, id: branch.id },
          b: { seat, layer: layerOf(star), id: star.id },
          through: { kind: 'stem' as const, id: stem.id, hanzi: stem.hanzi, pinyin: stem.pinyin },
        })),
    ),
  );
}

const TRANSFORM_IDS: readonly TransformId[] = TRANSFORMS.map((transform) => transform.id);

const RING: readonly string[] = BRANCHES.map((branch) => branch.id);

/** What a lens may show on this board: every star with one phase, and the ground it stands on. */
export function ziweiLens(board: ZiweiBoard): ZiweiLens {
  const things: LensThing<ZiweiLayer>[] = [];
  for (const palace of board.palaces) {
    for (const { star } of palace.stars) {
      const [element, ...more] = star.elements;
      if (!element || more.length > 0) continue;
      things.push({
        seat: palace.branch.id,
        layer: layerOf(star),
        id: star.id,
        element,
      });
    }
    things.push({ seat: palace.branch.id, layer: 'ground', id: palace.branch.id, element: palace.element });
  }
  return {
    board: 'ziwei',
    seats: RING,
    pairSeats: RING,
    layers: ZIWEI_LAYERS,
    phased: ZIWEI_LENS_LAYERS,
    crowded: ZIWEI_STAR_LAYERS,
    seatbound: ['ground'],
    things,
    phases: phaseTable(),
    linkIds: ['sanfang', 'duigong', ...TRANSFORM_IDS],
    directed: TRANSFORM_IDS,
    ofSchool: TRANSFORM_IDS,
    weighed: [],
    links: [...palaceLinks(), ...flights(board)],
    names: lensNames<ZiweiLinkId>({
      sanfang: { hanzi: '三方', pinyin: 'sānfāng' },
      duigong: { hanzi: '對宮', pinyin: 'duìgōng' },
      ...(Object.fromEntries(TRANSFORMS.map((one) => [one.id, one])) as Record<TransformId, (typeof TRANSFORMS)[number]>),
    }),
  };
}
