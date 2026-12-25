import { faces, harms, joins, punishes } from './branch-relations.js';
import { wuhePartner } from './dunjia/lens.js';
import { BRANCHES, type Branch, type Stem } from './ganzhi.js';
import { relationOf } from './dunjia/relation.js';
import { lensNames, phaseTable, type Lens, type LensLink, type LensSpot, type LensThing } from './lens.js';
import { coveringStem, lodgingOf, type GeneralId, type LiurenBoard } from './liuren.js';
import type { Element } from './types.js';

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
 * **內戰 and 外戰 are the one thing a general does by its own phase**, and only
 * with the branch it rides: 卷十's 殃咎課, 「凡將克神為外戰…神克將為內戰」. Two
 * links that run from the one that controls, on the ring and on the
 * transmissions, where the drawing shows a general; the lessons show none. The
 * 畢法賦's rules 85 and 86 work them day by day, and the test lays every case.
 *
 * **And the relations between branches the art names. 支合 and 支沖:**
 * 《六壬大全》卷一 gives both, 「一支合，即六合也。子與丑合，寅與亥合，卯與戌合，
 * 辰與酉合，巳與申合，午與未合」 and 「支沖　即對宮」. They are said under those
 * names, since on this board 六合 is also one of the twelve generals. Each is
 * a link between two names, wherever on the board the two branches stand; the
 * stem covering a transmission stands in none of these, and a general rides a
 * branch and is none.
 *
 * **支刑, 支害 and 支破, from the tables of the same 卷一.** 害 and 破 hold both
 * ways. 刑 runs one way, from the branch that punishes, save 子 and 卯 which
 * punish each other; it is the table the 伏吟 board is drawn by, with 未刑丑
 * and 申刑寅, which the article 刑 of 卷一 refuses. The four that punish
 * themselves punish no other and are joined to nothing by it.
 *
 * **The day stem stands in three of them by the branch it lodges in**, 寄宮,
 * as 卷一 reads it: 「凡日干與支上神相合，支辰與干上神相合，名交車格」, where 亥 is
 * joined to 甲 because 甲 lodges in 寅. The same passage reads 害 and 沖 so.
 * 刑 and 破 are not drawn from the stem: its one case of 刑, on a 癸卯 day, runs
 * against its own table, and it has none of 破. Such a link says the branch it
 * holds by (`LensLink.through`), and the stem keeps its own phase.
 *
 * **五合, between the day stem and the stem hidden over it.** 卷一's verse on the
 * courses has it, 「合歡日上遁干合」, and 卷六's 合歡課 works it: on a 戊申 day with
 * 丑 over the stem, 「戊日天干上丑遁得癸作合」. The covering stem is the decade's, as
 * on the transmissions, and the drawing does not show it on a lesson: so the
 * link runs between the branch over the day and the day stem, and says the
 * stem it holds by. Nothing is drawn to the covering stems of the
 * transmissions, which no text read joins so.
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
type BranchLinkId = 'zhihe' | 'zhichong' | 'zhixing' | 'zhihai' | 'zhipo';

/** Between a general and the branch it rides: the branch controls it, or it controls the branch. */
type GeneralLinkId = 'neizhan' | 'waizhan';

/** Those, and the one between two stems. */
export type LiurenLinkId = 'wuhe' | BranchLinkId | GeneralLinkId;

export type LiurenLens = Lens<LiurenLayer, LiurenLinkId>;

const RING: readonly string[] = BRANCHES.map((branch) => branch.id);

/**
 * Whether two branches, by index from 子, stand in a relation, the first to
 * the second: 合 where the two sum to 子 and 丑, 沖 six apart, 害 where they
 * sum to 子 and 未, and 破 where a yang branch meets the fourth behind it and
 * a yin one the fourth before, both ends counted.
 */
const HOLDS: Readonly<Record<BranchLinkId, (a: number, b: number) => boolean>> = {
  zhihe: joins,
  zhichong: faces,
  zhixing: punishes,
  zhihai: harms,
  zhipo: (a, b) => (a + (a % 2 === 0 ? 9 : 3)) % 12 === b,
};

const BRANCH_LINKS: readonly BranchLinkId[] = ['zhihe', 'zhichong', 'zhixing', 'zhihai', 'zhipo'];

const LINK_IDS: readonly LiurenLinkId[] = ['wuhe', ...BRANCH_LINKS, 'neizhan', 'waizhan'];

/** The ones that run one way: from the branch that punishes, and from whichever of a general and its branch controls. */
const DIRECTED: readonly LiurenLinkId[] = ['zhixing', 'neizhan', 'waizhan'];

/**
 * The phase of each general, its 家's, from 《六壬大全》卷二. Read by 內戰 and
 * 外戰 alone: everything else a general is judged by is the branch it rides.
 */
export const GENERAL_PHASES: Readonly<Record<GeneralId, Element>> = {
  guiren: 'tu',
  tengshe: 'huo',
  zhuque: 'huo',
  liuhe: 'mu',
  gouchen: 'tu',
  qinglong: 'mu',
  tiankong: 'tu',
  baihu: 'jin',
  taichang: 'tu',
  xuanwu: 'shui',
  taiyin: 'jin',
  tianhou: 'shui',
};

/** The ones the day stem stands in, by the branch it lodges in. */
const LODGED_LINKS: readonly BranchLinkId[] = ['zhihe', 'zhichong', 'zhihai'];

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

/** The relations between every two branches on the board: each pair of names once, or once each way it runs. */
function branchLinks(board: LiurenBoard): LensLink<LiurenLayer, LiurenLinkId>[] {
  const seated = seatedBranches(board);
  return BRANCH_LINKS.flatMap((relation) =>
    seated.flatMap((one, at) =>
      seated
        .filter((other, place) => (DIRECTED.includes(relation) ? place !== at : place > at))
        .filter((other) => HOLDS[relation](one.branch.index, other.branch.index))
        .map((other) => ({ relation, between: 'things' as const, a: one.spot, b: other.spot })),
    ),
  );
}

/** The day stem to every branch on the board its lodging is joined to; the stem is always `a`. */
function stemLinks(board: LiurenBoard): LensLink<LiurenLayer, LiurenLinkId>[] {
  const lodging = lodgingOf(board.courses[0].lower as Stem);
  const through = { kind: 'branch' as const, id: lodging.id, hanzi: lodging.hanzi, pinyin: lodging.pinyin };
  const stem: LensSpot<LiurenLayer> = { seat: '1', layer: 'lower' };
  return LODGED_LINKS.flatMap((relation) =>
    seatedBranches(board)
      .filter((other) => HOLDS[relation](lodging.index, other.branch.index))
      .map((other) => ({ relation, between: 'things' as const, a: stem, b: other.spot, through })),
  );
}

/** The branch over the day stem to the stem, where the stem covering that branch is its 五合 partner. */
function hiddenLink(board: LiurenBoard): LensLink<LiurenLayer, LiurenLinkId>[] {
  const [first] = board.courses;
  const covering = coveringStem(board.day, first.upper);
  if (!covering || wuhePartner(covering.id) !== first.lower.id) return [];
  return [
    {
      relation: 'wuhe',
      between: 'things',
      a: { seat: '1', layer: 'upper' },
      b: { seat: '1', layer: 'lower' },
      through: { kind: 'stem', id: covering.id, hanzi: covering.hanzi, pinyin: covering.pinyin },
    },
  ];
}

/**
 * Every general the drawing shows, to the branch it rides, where one of the
 * two controls the other: 內戰 from the branch, 外戰 from the general.
 */
function generalLinks(board: LiurenBoard): LensLink<LiurenLayer, LiurenLinkId>[] {
  const ridden = [
    ...BRANCHES.map((ground, index) => ({
      seat: ground.id,
      layer: 'heaven' as const,
      branch: board.heaven[index] as Branch,
      general: board.generals[index]?.id as GeneralId,
    })),
    ...board.transmissions.map(({ position, branch, general }) => ({
      seat: position as string,
      layer: 'branch' as const,
      branch,
      general: general.id,
    })),
  ];
  return ridden.flatMap(({ seat, layer, branch, general }): LensLink<LiurenLayer, LiurenLinkId>[] => {
    const under: LensSpot<LiurenLayer> = { seat, layer };
    const over: LensSpot<LiurenLayer> = { seat, layer: 'general' };
    const { id } = relationOf(branch.element, GENERAL_PHASES[general]);
    if (id === 'woke') return [{ relation: 'neizhan', between: 'things', a: under, b: over }];
    if (id === 'kewo') return [{ relation: 'waizhan', between: 'things', a: over, b: under }];
    return [];
  });
}

/** What a lens may show on this board: every name with a phase, the five relations, and the art's own. */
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
    directed: DIRECTED,
    ofSchool: [],
    weighed: [],
    links: [...hiddenLink(board), ...branchLinks(board), ...stemLinks(board), ...generalLinks(board)],
    names: lensNames<LiurenLinkId>({
      wuhe: { hanzi: '五合', pinyin: 'wǔhé' },
      zhihe: { hanzi: '支合', pinyin: 'zhīhé' },
      zhichong: { hanzi: '支沖', pinyin: 'zhīchōng' },
      zhixing: { hanzi: '支刑', pinyin: 'zhīxíng' },
      zhihai: { hanzi: '支害', pinyin: 'zhīhài' },
      zhipo: { hanzi: '支破', pinyin: 'zhīpò' },
      neizhan: { hanzi: '內戰', pinyin: 'nèizhàn' },
      waizhan: { hanzi: '外戰', pinyin: 'wàizhàn' },
    }),
  };
}
