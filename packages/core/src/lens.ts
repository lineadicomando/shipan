import { RELATION_IDS, relationName, relationOf, type RelationId } from './dunjia/relation.js';
import { ELEMENT_HANZI, ELEMENT_PINYIN, type Element } from './types.js';

/**
 * What a reader may ask a board to show them, handed over as data: the shape
 * every board's lens takes.
 *
 * A lens is the reader's: they pick a thing on the board, or a kind of thing,
 * and the page recedes the rest and shows the relations of what they picked
 * (`docs/refusals.md` § "Where to look first"). Nothing here decides that. A
 * `Lens` states, for one board, **every relation a lens may show**, so the
 * page that draws one looks a relation up and works none out — the client
 * imports only types from `core`, and a relation worked out in the browser
 * would be doctrine without a register.
 *
 * Every board fills the same descriptor, and only the board knows how:
 *
 * - **its seats**, named in its own terms and in the board's order — a Qi Men
 *   palace by its Luoshu number, a seat of a ring by a branch identifier —
 *   the same names the drawing marks its seats with (`data-seat`), and among
 *   them the ones a pair may be laid on. A seat and a layer together name one
 *   place: two kinds of seat may share a name — a corner of the 太乙 rim and
 *   a palace — where their layers do not meet, and a board where they did
 *   would have to tell the kinds apart here first;
 * - **its layers**, as the drawing marks them, and among them the ones whose
 *   things have a phase;
 * - **every thing with a phase**, by seat, layer and identifier;
 * - **the five relations of the phases** for every pair of phases, which are
 *   the same on every board;
 * - **the board's own relations**, each a named link between two seats or
 *   between two things, listed once per pair.
 *
 * Nothing here orders them, and nothing picks one: the tables are whole, the
 * same size whichever thing a reader starts from. Each relation a board lists
 * is a quantity, with its row in `docs/sources.tsv` before it is listed.
 */

/** A name said: hanzi and its reading. */
export interface LensName {
  hanzi: string;
  /** Said aloud, e.g. `duìgōng`. */
  pinyin: string;
}

/** Where a name is on the board: its seat and its layer, as the marks say. */
export interface LensSpot<Layer extends string = string> {
  /** The seat in the board's own terms, as `data-seat` names it. */
  seat: string;
  layer: Layer;
  /** What stands there, where the layer is one a seat holds several names in (`crowded`). */
  id?: string;
}

/** One thing on the board with a phase, addressed as the drawing marks it. */
export interface LensThing<Layer extends string = string> extends LensSpot<Layer> {
  /** What stands there: a stem, star, gate, palace, branch, body identifier. */
  id: string;
  element: Element;
  /**
   * Set where this is a name of another seat read here as well: the stem of
   * 奇門's centre, in the palace that hosts it. The seat has a name of its own
   * in that layer, and the same name stands in the seat it comes from, so the
   * two are one thing read in two places and are never related to each other.
   */
  lodged?: true;
}

/** A name a link holds by, and which kind of name it is. */
export interface LensThrough extends LensName {
  kind: 'branch' | 'stem';
  id: string;
}

/**
 * A relation of the board's own, between two seats or two things.
 *
 * - `seats`: the relation holds between the two seats themselves — 對宮 — and
 *   `a` and `b` are the names standing for each seat, where it is drawn to.
 *   A name pressed anywhere in one seat reaches the other.
 * - `things`: it holds between those two names only — 五合.
 *
 * Listed once per pair, in either order, since a link has no direction unless
 * the board says its relation has (`Lens.directed`): then it runs from `a` to `b`.
 *
 * A link may hold through something that is not at either end, and then it
 * says what (`through`), always standing for `a`.
 */
export interface LensLink<Layer extends string = string, Link extends string = string> {
  relation: Link;
  between: 'seats' | 'things';
  a: LensSpot<Layer>;
  b: LensSpot<Layer>;
  /**
   * What `a` stands in this relation by, where it is not by itself: on 六壬 the
   * branch the day stem lodges in, or the stem that covers a branch, on
   * 紫微斗數 the stem of the palace a transformation leaves. A surface says it, the link being drawn from the
   * mark and not from this.
   */
  through?: LensThrough;
}

export interface Lens<Layer extends string = string, Link extends string = string> {
  /** The board, as the drawing names itself (`data-board`). */
  board: string;
  /** Every seat a name stands in, in the board's order. */
  seats: readonly string[];
  /**
   * The seats a pair may be laid on, by pressing their ground: on 奇門 all
   * nine palaces, on 六壬 the twelve of the ring and not the lessons or the
   * transmissions, which are rows read off it. Their order is the one a pair
   * is held in.
   */
  pairSeats: readonly string[];
  /**
   * The kind of seat a pair is laid on and the layers inside it, on a board
   * where two kinds of seat share a name: 太乙's palaces, four of which are
   * named as the corners of the rim are. A seat of another kind lays no pair
   * whatever its name, and a layer not listed is in neither seat. Absent where
   * a seat's name is enough.
   */
  pairOn?: { readonly unit: string; readonly layers: readonly Layer[] };
  /** Every layer the drawing marks, in the order the board is read. */
  layers: readonly Layer[];
  /** The layers whose things have a phase, and can stand in a relation. */
  phased: readonly Layer[];
  /**
   * The layers a seat may hold several names in — the governors in one
   * palace of a 七政四餘 ring, the two stems of the 奇門 palace that hosts the
   * centre — where a name is told apart by its identifier as well as its seat
   * and layer. Empty on a board with one name to a layer
   * in every seat.
   */
  crowded: readonly Layer[];
  /**
   * The layers whose names stand in a relation only to what shares their
   * seat: the ground of a 紫微斗數 palace, whose phase the art reads against
   * the stars that fell there and against nothing across the board. A pair,
   * which compares two seats, never compares one of them. Empty on a board
   * whose names are read against each other wherever they stand.
   */
  seatbound: readonly Layer[];
  /** Every thing on the board that has a phase, seat by seat. */
  things: LensThing<Layer>[];
  /**
   * How one phase stands to another, named from the first: `phases.jin.mu`
   * is 我剋, metal controlling wood. Twenty-five cells, the whole of the
   * five relations, so that any two things on the board are one lookup.
   */
  phases: Record<Element, Record<Element, RelationId>>;
  /** The board's own relations, in the order a surface offers them. */
  linkIds: readonly Link[];
  /**
   * Those of them that run one way, from `a` to `b` of each link: 支刑 on
   * 六壬, where 丑 punishes 戌 and 戌 does not punish 丑. Where two things hold
   * such a relation each way, both links are listed.
   */
  directed: readonly Link[];
  /**
   * Those of them that are one school's method and not the art's common
   * ground: the page names the school beside the control that asks for one.
   */
  ofSchool: readonly Link[];
  /**
   * Those of them the art weighs before it counts them: on 八字 a union with
   * a stem standing between, or a clash a union undoes. The link says that
   * the pair is there, and the page says that whether it holds is the
   * reader's to judge.
   */
  weighed: readonly Link[];
  /** Every pair those relations hold between on this board. */
  links: LensLink<Layer, Link>[];
  /**
   * The names a lens says its relations and phases by. Carried here because
   * a page holding the lens imports no values from the engine, and a name is
   * never the page's to write.
   */
  names: {
    relations: Record<RelationId | Link, LensName>;
    elements: Record<Element, LensName>;
  };
}

const ELEMENTS: readonly Element[] = ['mu', 'huo', 'tu', 'jin', 'shui'];

/** The five relations, laid out once for every pair of phases. */
export function phaseTable(): Record<Element, Record<Element, RelationId>> {
  const table = {} as Record<Element, Record<Element, RelationId>>;
  for (const mine of ELEMENTS) {
    table[mine] = {} as Record<Element, RelationId>;
    for (const other of ELEMENTS) table[mine][other] = relationOf(mine, other).id;
  }
  return table;
}

/** Every relation a board's lens can show, and every phase, by hanzi and reading. */
export function lensNames<Link extends string>(links: Record<Link, LensName>): Lens<string, Link>['names'] {
  const relations = {} as Record<RelationId | Link, LensName>;
  for (const id of RELATION_IDS) relations[id] = relationName(id);
  for (const id of Object.keys(links) as Link[]) relations[id] = { hanzi: links[id].hanzi, pinyin: links[id].pinyin };
  const elements = {} as Record<Element, LensName>;
  for (const element of ELEMENTS) {
    elements[element] = { hanzi: ELEMENT_HANZI[element], pinyin: ELEMENT_PINYIN[element] };
  }
  return { relations, elements };
}
