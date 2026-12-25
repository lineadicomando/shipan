import { BRANCHES, type Branch } from './ganzhi.js';
import { lensNames, phaseTable, type Lens, type LensLink, type LensSpot, type LensThing } from './lens.js';
import type { LiurenBoard } from './liuren.js';

/**
 * What a reader may ask a 六壬 board to show them: the board's `Lens`.
 *
 * **The relation the art is made of.** The four lessons and the three
 * transmissions are found by 生剋 between a branch and what it stands on, so
 * a lens here shows the same five relations the board was drawn by, between
 * any two names that have a phase: the branches of the two plates, the
 * branch over and the ground under each lesson — the first lesson's ground is
 * the day stem — and the branch of each transmission with the stem covering
 * it. One row in `docs/sources.tsv`.
 *
 * **The twelve generals are related by the branch they ride.** 《六壬大全》卷二
 * gives each a phase, its 家's, and says in the same breath that a reader
 * takes the 生剋 from the heaven-plate branch under the general:
 * 「用者專取天盤乘神決之」. So a lens keeps the generals by their kind, relates
 * that branch, and the drawing leaves them uncoloured (`docs/sources.md`
 * § "The phases of the twelve generals, read in 《六壬大全》卷二").
 *
 * **And the two relations between branches the art names: 支合 and 支沖.**
 * 《六壬大全》卷一 gives both, 「一支合，即六合也。子與丑合，寅與亥合，卯與戌合，
 * 辰與酉合，巳與申合，午與未合」 and 「支沖　即對宮」. They are said under those
 * names, since on this board 六合 is also one of the twelve generals. Each is
 * a link between two names, wherever on the board the two branches stand; the
 * day stem under the first lesson and the stem covering a transmission are
 * stems and stand in neither, and a general rides a branch and is none.
 *
 * Three kinds of seat, as the drawing marks them, and no two share a name:
 * the twelve palaces of the ring by their branch, the lessons by number, the
 * transmissions by position. A pair is laid on two palaces of the ring.
 */

/** The layers of a 六壬 board, as the drawing marks them. */
export type LiurenLayer = 'general' | 'heaven' | 'earth' | 'upper' | 'lower' | 'branch' | 'stem';

export const LIUREN_LAYERS: readonly LiurenLayer[] = ['general', 'heaven', 'earth', 'upper', 'lower', 'branch', 'stem'];

/** Every layer but the generals', which are related by the branch they ride. */
export const LIUREN_LENS_LAYERS: readonly LiurenLayer[] = ['heaven', 'earth', 'upper', 'lower', 'branch', 'stem'];

/** The relations between two branches the art names. */
export type LiurenLinkId = 'zhihe' | 'zhichong';

export type LiurenLens = Lens<LiurenLayer, LiurenLinkId>;

const RING: readonly string[] = BRANCHES.map((branch) => branch.id);

/** Whether two branches, by index from 子, stand in a relation: 合 where the two sum to 子 and 丑, 沖 six apart. */
const HOLDS: Readonly<Record<LiurenLinkId, (a: number, b: number) => boolean>> = {
  zhihe: (a, b) => (a + b) % 12 === 1,
  zhichong: (a, b) => (a + 6) % 12 === b,
};

const LINK_IDS: readonly LiurenLinkId[] = ['zhihe', 'zhichong'];

/** A branch where it stands on the board. */
interface Seated {
  branch: Branch;
  spot: LensSpot<LiurenLayer>;
}

/**
 * Every branch the board shows. Read off the board and not off the names with
 * a phase, whose identifiers alone cannot say: 戊 and 午 are both `wu`, and 戊
 * stands under the first lesson of its days.
 */
function seatedBranches(board: LiurenBoard): Seated[] {
  const seated: Seated[] = [];
  const put = (seat: string, layer: LiurenLayer, branch: Branch | undefined): void => {
    if (branch) seated.push({ branch, spot: { seat, layer } });
  };
  BRANCHES.forEach((ground, index) => {
    put(ground.id, 'heaven', board.heaven[index]);
    put(ground.id, 'earth', ground);
  });
  for (const course of board.courses) {
    put(String(course.number), 'upper', course.upper);
    if (!course.lowerIsStem) put(String(course.number), 'lower', course.lower as Branch);
  }
  for (const transmission of board.transmissions) put(transmission.position, 'branch', transmission.branch);
  return seated;
}

/** 支合 and 支沖 between every two branches on the board, each pair of names once. */
function branchLinks(board: LiurenBoard): LensLink<LiurenLayer, LiurenLinkId>[] {
  const seated = seatedBranches(board);
  return LINK_IDS.flatMap((relation) =>
    seated.flatMap((one, at) =>
      seated
        .slice(at + 1)
        .filter((other) => HOLDS[relation](one.branch.index, other.branch.index))
        .map((other) => ({ relation, between: 'things' as const, a: one.spot, b: other.spot })),
    ),
  );
}

/** What a lens may show on this board: every name with a phase, the five relations, and the two between branches. */
export function liurenLens(board: LiurenBoard): LiurenLens {
  const things: LensThing<LiurenLayer>[] = [];
  BRANCHES.forEach((ground, index) => {
    const over = board.heaven[index];
    if (over) things.push({ seat: ground.id, layer: 'heaven', id: over.id, element: over.element });
    things.push({ seat: ground.id, layer: 'earth', id: ground.id, element: ground.element });
  });
  for (const course of board.courses) {
    const seat = String(course.number);
    things.push({ seat, layer: 'upper', id: course.upper.id, element: course.upper.element });
    things.push({ seat, layer: 'lower', id: course.lower.id, element: course.lower.element });
  }
  for (const transmission of board.transmissions) {
    const seat = transmission.position;
    things.push({ seat, layer: 'branch', id: transmission.branch.id, element: transmission.branch.element });
    if (transmission.hiddenStem) {
      things.push({ seat, layer: 'stem', id: transmission.hiddenStem.id, element: transmission.hiddenStem.element });
    }
  }
  return {
    board: 'liuren',
    seats: [...RING, '1', '2', '3', '4', 'chu', 'zhong', 'mo'],
    pairSeats: RING,
    layers: LIUREN_LAYERS,
    phased: LIUREN_LENS_LAYERS,
    crowded: [],
    seatbound: [],
    things,
    phases: phaseTable(),
    linkIds: LINK_IDS,
    links: branchLinks(board),
    names: lensNames<LiurenLinkId>({
      zhihe: { hanzi: '支合', pinyin: 'zhīhé' },
      zhichong: { hanzi: '支沖', pinyin: 'zhīchōng' },
    }),
  };
}
