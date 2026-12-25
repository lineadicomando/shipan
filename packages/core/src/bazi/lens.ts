import { faces, harms, joins, punishes, punishesItself } from '../branch-relations.js';
import { wuhePartner } from '../dunjia/lens.js';
import { lensNames, phaseTable, type Lens, type LensLink, type LensSpot, type LensThing } from '../lens.js';
import type { Bazi, BaziPillar, PillarPosition } from './index.js';

/**
 * What a reader may ask the four pillars to show them: the board's `Lens`.
 *
 * **The five relations, between any two names.** The ten gods are these five
 * read from the day master with the polarity added, so a lens started from
 * the day master shows the relation under each god the board already prints,
 * and draws no god of its own.
 *
 * **And the pairs the art names between the pillars.** 五合 between two stems;
 * 六合, 六沖, 三刑, 自刑 and 六害 between two branches; 三合 where all three
 * branches of a triad stand on the board, 「若三字缺其一則化不成局，不可以三合化局
 * 論」. The tables are 《三命通會》卷二's, chapter by chapter, and 《子平真詮》
 * reads the 合, 會, 刑 and 沖 of a board by the same ones.
 *
 * **Every pair is listed, and none is weighed.** 《子平真詮》 says a union with
 * a stem between is 「合而不敢合也，有若無也」, one from the year to the hour
 * 「半合」, and that a union may undo a clash; its commentator, that a clash may
 * undo a union, 「無一定之方式也」. Whether a pair holds is therefore the
 * reader's, by their school, and `weighed` says so of all of them. What a
 * union turns into (合化) is a judgement of the season and the roots and is
 * not here.
 *
 * The seats are the four pillars. A pillar conceals up to three stems, so
 * `hidden` is `crowded`; a concealed stem stands in the five relations and in
 * no pair. No two pillars are laid as a pair: a name pressed already meets
 * every other pillar.
 */

/** The layers of the four pillars, as the page marks them. */
export type BaziLayer = 'stem' | 'branch' | 'hidden';

export const BAZI_LAYERS: readonly BaziLayer[] = ['stem', 'branch', 'hidden'];

/** The pairs the art names between two pillars. */
export type BaziLinkId = 'wuhe' | 'liuhe' | 'sanhe' | 'liuchong' | 'sanxing' | 'zixing' | 'liuhai';

export type BaziLens = Lens<BaziLayer, BaziLinkId>;

const SEATS: readonly PillarPosition[] = ['year', 'month', 'day', 'hour'];

const LINK_IDS: readonly BaziLinkId[] = ['wuhe', 'liuhe', 'sanhe', 'liuchong', 'sanxing', 'zixing', 'liuhai'];

/** 刑 runs from the branch that punishes; 自刑 is one branch met by its like, and has no direction. */
const DIRECTED: readonly BaziLinkId[] = ['sanxing'];

type Holds = (one: BaziPillar, other: BaziPillar) => boolean;

/** Whether two pillars hold a pair, given every branch on the board. */
function holds(present: ReadonlySet<number>): Readonly<Record<BaziLinkId, Holds>> {
  const branches =
    (test: (a: number, b: number) => boolean): Holds =>
    (one, other) =>
      test(one.ganzhi.branch.index, other.ganzhi.branch.index);
  return {
    wuhe: (one, other) => wuhePartner(one.ganzhi.stem.id) === other.ganzhi.stem.id,
    liuhe: branches(joins),
    // Two branches of one triad, four apart, and the third somewhere on the board.
    sanhe: branches((a, b) => a !== b && a % 4 === b % 4 && [0, 4, 8].every((step) => present.has((a + step) % 12))),
    liuchong: branches(faces),
    sanxing: branches(punishes),
    zixing: branches(punishesItself),
    liuhai: branches(harms),
  };
}

function pairs(pillars: readonly BaziPillar[]): LensLink<BaziLayer, BaziLinkId>[] {
  const test = holds(new Set(pillars.map((pillar) => pillar.ganzhi.branch.index)));
  const spot = (pillar: BaziPillar, relation: BaziLinkId): LensSpot<BaziLayer> => ({
    seat: pillar.position,
    layer: relation === 'wuhe' ? 'stem' : 'branch',
  });
  return LINK_IDS.flatMap((relation) =>
    pillars.flatMap((one, at) =>
      pillars
        .filter((_, place) => (DIRECTED.includes(relation) ? place !== at : place > at))
        .filter((other) => test[relation](one, other))
        .map((other) => ({ relation, between: 'things' as const, a: spot(one, relation), b: spot(other, relation) })),
    ),
  );
}

/** What a lens may show on the four pillars: every name, the five relations, and the art's own pairs. */
export function baziLens({ pillars }: Pick<Bazi, 'pillars'>): BaziLens {
  const things = pillars.flatMap(({ position: seat, ganzhi: { stem, branch }, hidden }): LensThing<BaziLayer>[] => [
    { seat, layer: 'stem', id: stem.id, element: stem.element },
    { seat, layer: 'branch', id: branch.id, element: branch.element },
    ...hidden.map(({ stem: concealed }) => ({
      seat,
      layer: 'hidden' as const,
      id: concealed.stem.id,
      element: concealed.stem.element,
    })),
  ]);
  return {
    board: 'bazi',
    seats: SEATS,
    pairSeats: [],
    layers: BAZI_LAYERS,
    phased: BAZI_LAYERS,
    crowded: ['hidden'],
    seatbound: [],
    things,
    phases: phaseTable(),
    linkIds: LINK_IDS,
    directed: DIRECTED,
    ofSchool: [],
    weighed: LINK_IDS,
    links: pairs(pillars),
    names: lensNames<BaziLinkId>({
      wuhe: { hanzi: '五合', pinyin: 'wǔhé' },
      liuhe: { hanzi: '六合', pinyin: 'liùhé' },
      sanhe: { hanzi: '三合', pinyin: 'sānhé' },
      liuchong: { hanzi: '六沖', pinyin: 'liùchōng' },
      sanxing: { hanzi: '三刑', pinyin: 'sānxíng' },
      zixing: { hanzi: '自刑', pinyin: 'zìxíng' },
      liuhai: { hanzi: '六害', pinyin: 'liùhài' },
    }),
  };
}
