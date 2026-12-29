/**
 * A lens on a board: what the reader asked to see, and what that leaves lit.
 *
 * **The reader picks, and this module only carries the pick out.** A board
 * opens whole and alike; a lens is switched on by somebody — a kind of thing
 * kept, a phase kept, a name pressed — and what it does is recede the rest.
 * Within what is kept everything stands alike, with no order among it. See
 * `docs/refusals.md` § "Where to look first", which is the rule this is.
 *
 * **Every relation is looked up, none is worked out.** The engine hands the
 * page a `Lens` beside the board: its seats and layers, every thing with a
 * phase, the five relations for every pair of phases, and the board's own
 * relations as links — on 奇門, 對宮 and 五合. This reads those tables and
 * computes nothing a source would have to stand behind; the client imports
 * only types from `core`.
 *
 * **Nothing here knows which board it is on.** A seat is a string in the
 * board's own terms, a layer is whatever the board marks, and both are read
 * off the descriptor.
 *
 * **Where the reader looked is theirs.** The state lives in the page and in
 * the address's fragment, which no request carries: it never reaches the
 * server, a prompt, or the address the board is shared at.
 */
import type { Element, Lens, LensThing, LensThrough, RelationId } from '@shipan/core';

export const ELEMENTS: readonly Element[] = ['mu', 'huo', 'tu', 'jin', 'shui'];

/**
 * A thing the reader started from, named by what it is and not where it
 * stands: stepped to the next hour, 丙 on the heaven plate is still 丙 on the
 * heaven plate, wherever the turn has carried it.
 *
 * Where the board says one name twice in a layer — a branch over two lessons
 * of 六壬, or 戊 and 午 under two, which are both `wu` — the seat pressed says
 * which, and the name is looked for elsewhere only when it has left it.
 */
export interface Focus {
  layer: string;
  id: string;
  seat?: string;
}

/** The focus a press on this name gives: its seat only where the board says the name more than once. */
export function focusOn(lens: Lens, seat: string | undefined, layer: string, id: string): Focus | undefined {
  const named = lens.things.filter((thing) => thing.layer === layer && thing.id === id);
  if (named.length === 0) return undefined;
  return named.length > 1 && seat ? { layer, id, seat } : { layer, id };
}

/**
 * Whether a press on a name of a seat that can be read starts the lens from
 * it, rather than opening the seat. A name with one phase does. A name read
 * against its own seat alone, the ground of a 紫微斗數 palace, does once the
 * reader is among names (`among`): with nothing laid it opens the seat, since
 * started from there it is related to nothing until a kind is chosen.
 */
export function startsAt(lens: Lens, seat: string | undefined, layer: string, id: string, among: boolean): boolean {
  return (among || !lens.seatbound.includes(layer)) && focusOn(lens, seat, layer, id) !== undefined;
}

export interface LensState {
  /** The kinds of thing kept. Empty keeps every kind. */
  layers: readonly string[];
  /** The phases kept. Empty keeps every phase. */
  phases: readonly Element[];
  /** What the reader started from, if they pressed something. */
  focus?: Focus;
  /**
   * The seats pressed by their ground, one or two, in the board's own terms.
   * Never at the same time as a focus: a name pressed starts from the name, a
   * ground pressed starts a pair.
   */
  pair?: readonly string[];
  /**
   * The seat whose contents are read beside the board, on a board whose words
   * say what a seat holds (`LensWords.contents`). Nothing recedes for it. It
   * stays under a focus started from it, so letting the name go comes back to
   * the seat.
   */
  open?: string;
  /** The kinds of thing a focus is related to. */
  toward: readonly string[];
  /**
   * The names pressed inside the two palaces of a pair, by where they stand.
   * Only these are compared, and nothing until one is pressed in each.
   */
  chosen?: readonly SpotKey[];
  /** Whether a focus shows the five relations of the phases. */
  shengke: boolean;
  /** Which of the other relations a focus shows. */
  links: readonly string[];
  /**
   * Whether every control is offered at once. Without it the lens is laid one
   * way at a time — two palaces, one name, or one phase — with one kind or
   * one phase chosen at a time, and the circle of the five phases beside it.
   * It is in the fragment with the rest and kept nowhere else: a reader who
   * never switches leaves nothing behind.
   */
  extended: boolean;
}

/** The ways a lens is laid when it is laid one at a time. `seat` only where a seat can be read (`LensWords.contents`). */
export type Way = 'seat' | 'pair' | 'focus' | 'phase';
export const WAYS: readonly Way[] = ['seat', 'pair', 'focus', 'phase'];

/** Which way the state is laid, where it says. */
export function wayOf(state: LensState): Way | undefined {
  if (state.pair) return 'pair';
  if (state.focus) return 'focus';
  if (state.open) return 'seat';
  if (state.phases.length > 0 || state.layers.length > 0) return 'phase';
  return undefined;
}

/**
 * The same state, reduced to what is laid one way at a time: one kind, one
 * phase, and the five relations of the phases without the other two.
 */
export function oneAtATime(state: LensState): LensState {
  return {
    ...state,
    layers: [],
    phases: state.phases.slice(0, 1),
    toward: state.toward.slice(0, 1),
    chosen: state.chosen?.length ? state.chosen : undefined,
    shengke: true,
    links: [],
    extended: false,
  };
}

/** No lens: the whole board, alike. */
export const WHOLE: LensState = { layers: [], phases: [], toward: [], shengke: true, links: [], extended: false };

/**
 * Where a thing is on the drawing: the seat and the layer, as the marks say,
 * and the identifier as well in a layer a seat holds several names in
 * (`Lens.crowded`). A key without one names the whole layer of a seat, and
 * lights every name in it.
 */
export type SpotKey = `${string}:${string}`;
export const keyOf = (seat: string, layer: string, id?: string): SpotKey =>
  id ? `${seat}:${layer}:${id}` : `${seat}:${layer}`;

/** The seat, the layer and, where it carries one, the identifier a key names. None of them holds a colon. */
export function spotOfKey(key: SpotKey): { seat: string; layer: string; id?: string } {
  const [seat = '', layer = '', id] = key.split(':');
  return id ? { seat, layer, id } : { seat, layer };
}
const seatOfKey = (key: SpotKey): string => spotOfKey(key).seat;

/** The key of a name on this board: with its identifier where its layer is crowded. */
export function keyOfThing(lens: Lens, thing: { seat: string; layer: string; id?: string }): SpotKey {
  return keyOf(thing.seat, thing.layer, lens.crowded.includes(thing.layer) ? thing.id : undefined);
}

/** One of the five relations of the phases, or a link of the board's own. */
export type ShownRelation = RelationId | (string & {});

/** One relation drawn, always from the focus to the thing it names. */
export interface ShownLink {
  from: SpotKey;
  to: SpotKey;
  relation: ShownRelation;
  /** Which way it runs, for a relation of the board's own that runs one way (`Lens.directed`). */
  way?: 'out' | 'in';
  /**
   * What one end holds it by where it is not by itself (`LensLink.through`),
   * and which end that is: on 六壬 the day stem, by the branch it lodges in;
   * on 紫微斗數 the ground of a palace, by its stem.
   */
  through?: LensThrough & { end: 'from' | 'to' };
}

/** What a lens leaves on the board. */
export interface LensView {
  /** Whether anything is receded at all. With no lens, nothing is. */
  active: boolean;
  /** The things kept. Everything else on the board recedes. */
  lit: ReadonlySet<SpotKey>;
  /** The focus, where there is one on this board. */
  focus?: SpotKey;
  /** The seats of a pair, in the board's order, where a pair is being laid. */
  seats: readonly string[];
  /** The kind of seat they are, on a board where two kinds share a name (`Lens.pairOn`). */
  unit?: string;
  links: readonly ShownLink[];
}

const INACTIVE: LensView = { active: false, lit: new Set(), seats: [], links: [] };

/**
 * Whether a relation is read from the focus outwards: the focus generates or
 * controls the other. The converse two run inwards, and the three left have
 * no direction.
 */
export function direction(relation: ShownRelation): 'out' | 'in' | 'none' {
  if (relation === 'wosheng' || relation === 'woke') return 'out';
  if (relation === 'shengwo' || relation === 'kewo') return 'in';
  return 'none';
}

/** Which way a drawn relation runs: as the board says of its own, or as the phases have it. */
export function runs(link: { relation: ShownRelation; way?: 'out' | 'in' }): 'out' | 'in' | 'none' {
  return link.way ?? direction(link.relation);
}

/**
 * Whether two names may stand in a relation of the phases: always, unless one
 * is of a layer read only against what shares its seat (`Lens.seatbound`), or
 * the two are one name read in two seats (`LensThing.lodged`).
 */
function meets(lens: Lens, one: LensThing, other: LensThing): boolean {
  // One name read in two seats stands in no relation to itself.
  if ((one.lodged || other.lodged) && one.layer === other.layer && one.id === other.id) return false;
  return one.seat === other.seat || ![one, other].some((thing) => lens.seatbound.includes(thing.layer));
}

/**
 * The kinds a pressed name may be related to: every kind with a phase, bar
 * its own where that is read only against what shares its seat.
 */
export function towardOf(lens: Lens, focus: Focus | undefined): readonly string[] {
  return lens.phased.filter((layer) => layer !== focus?.layer || !lens.seatbound.includes(layer));
}

/**
 * The relations of the board's own that can be drawn: all of them from a name
 * pressed, and in a pair only those that hold between names a pair compares.
 * That leaves out what starts from a layer read within its seat alone, and
 * what no two seats of a pair hold: 六壬's 五合 stands on the first lesson, and
 * its 內戰 and 外戰 hold inside one seat, between a general and the branch under it.
 */
export function offered(lens: Lens, pair: boolean): readonly string[] {
  if (!pair) return lens.linkIds;
  const bound = new Set(
    lens.links
      .filter((link) => link.between === 'things' && lens.seatbound.includes(link.a.layer))
      .map((link) => link.relation),
  );
  const paired = new Set(
    lens.links
      .filter((link) => link.a.seat !== link.b.seat)
      .filter((link) => lens.pairSeats.includes(link.a.seat) && lens.pairSeats.includes(link.b.seat))
      .map((link) => link.relation),
  );
  return lens.linkIds.filter((id) => paired.has(id) && !bound.has(id));
}

/**
 * Whether an end of a link is a seat itself and not a name standing in one: any
 * end of a link between seats, and in a link between things the end in a layer
 * with no phase, as the palace a governor of 七政四餘 is at home in.
 */
const isSeat = (lens: Lens, link: Lens['links'][number], end: { layer: string }): boolean =>
  link.between === 'seats' || !lens.phased.includes(end.layer);

/** The relations of the board's own a seat being read can be joined by: those with a seat at one end. */
export function offeredToSeat(lens: Lens): readonly string[] {
  return lens.linkIds.filter((id) =>
    lens.links.some((link) => link.relation === id && (isSeat(lens, link, link.a) || isSeat(lens, link, link.b))),
  );
}

/** The relations asked for from a seat, to other seats or to names, kind by kind, whatever stands in it. */
function seatLinks(lens: Lens, state: LensState, seat: string): ShownLink[] {
  return offeredToSeat(lens)
    .filter((relation) => state.links.includes(relation))
    .flatMap((relation) =>
      lens.links
        .filter((link) => link.relation === relation)
        .flatMap((link) => {
          const here = (end: { seat: string; layer: string }) => end.seat === seat && isSeat(lens, link, end);
          const ends = here(link.a) ? [link.a, link.b] : here(link.b) ? [link.b, link.a] : undefined;
          const [mine, other] = ends ?? [];
          return mine && other ? [{ from: keyOfThing(lens, mine), to: keyOfThing(lens, other), relation }] : [];
        }),
    );
}

/** The things a focus is, on this board: none if it is not on it. */
function find(lens: Lens, focus: Focus | undefined) {
  if (!focus) return undefined;
  const named = lens.things.filter((thing) => thing.layer === focus.layer && thing.id === focus.id);
  return named.find((thing) => thing.seat === focus.seat) ?? named.find((thing) => !thing.lodged) ?? named[0];
}

/** The thing standing where a key says, if one with a phase does. */
function thingAt(lens: Lens, key: SpotKey): LensThing | undefined {
  return lens.things.find((one) => keyOfThing(lens, one) === key);
}

/**
 * The key, on this board, of the name an address or a step of the hour asks
 * for. A key kept from another board may name a stem that has moved on, or
 * none, where this one says which: it is then the seat's own name in that
 * layer, as a pair compares palaces and what stands in them. Where a layer's
 * names have no seat of their own (the bodies of a 七政四餘 palace) one that
 * has left is not replaced.
 */
function settled(lens: Lens, key: SpotKey): SpotKey | undefined {
  const { seat, layer, id } = spotOfKey(key);
  const here = lens.things.filter((one) => one.seat === seat && one.layer === layer);
  const own = !lens.crowded.includes(layer) || lens.things.some((one) => one.layer === layer && one.lodged);
  const thing = here.find((one) => one.id === id) ?? (own ? here.find((one) => !one.lodged) : undefined);
  return thing && keyOfThing(lens, thing);
}

/** The names pressed inside a pair, by their keys on this board, each once. */
function settledChosen(lens: Lens, state: LensState): SpotKey[] {
  return [...new Set((state.chosen ?? []).flatMap((key) => settled(lens, key) ?? []))];
}

/** The order a pair holds its seats in, for sorting by it. */
const seatIndex = (lens: Lens, seat: string): number => lens.pairSeats.indexOf(seat);

/** Whether a layer is inside the seats a pair is laid on, and not in another kind of seat of the same name. */
const isInPair = (lens: Lens, layer: string): boolean => !lens.pairOn || lens.pairOn.layers.includes(layer);

/** Whether a pair may compare this layer's names: inside its seats, and read against other seats. */
const compares = (lens: Lens, layer: string): boolean => isInPair(lens, layer) && !lens.seatbound.includes(layer);

/** The seat a press lays in a pair, where it is one a pair is laid on. */
export function pairSeatOf(lens: Lens, spot: { unit?: string; seat?: string }): string | undefined {
  if (spot.seat === undefined || !lens.pairSeats.includes(spot.seat)) return undefined;
  return lens.pairOn && lens.pairOn.unit !== spot.unit ? undefined : spot.seat;
}

/**
 * The seats of a whole pair that hold no name a pair compares, on this board:
 * a 太乙 palace nobody stands in this year, or one of a 七政四餘 ring no body
 * is in. None until both seats are chosen.
 */
export function emptySeats(lens: Lens, state: LensState): string[] {
  const seats = pairSeats(lens, state);
  if (seats.length < 2) return [];
  return seats.filter((seat) => !lens.things.some((thing) => thing.seat === seat && compares(lens, thing.layer)));
}

/** What the lens leaves lit, and which relations it draws. */
export function viewOf(lens: Lens | undefined, state: LensState): LensView {
  if (!lens) return INACTIVE;

  const start = find(lens, state.focus);
  if (start) {
    const from = keyOfThing(lens, start);
    const links: ShownLink[] = [];
    const kept = (element: Element): boolean => state.phases.length === 0 || state.phases.includes(element);

    if (state.shengke) {
      for (const thing of lens.things) {
        if (thing === start || !state.toward.includes(thing.layer) || !kept(thing.element)) continue;
        if (!meets(lens, start, thing)) continue;
        links.push({
          from,
          to: keyOfThing(lens, thing),
          relation: lens.phases[start.element][thing.element],
        });
      }
    }
    // The board's own relations, kind by kind in the order it offers them:
    // a link between seats reaches a name pressed anywhere in either seat, a
    // link between things only the thing at one end.
    for (const relation of lens.linkIds) {
      if (!state.links.includes(relation)) continue;
      for (const link of lens.links) {
        if (link.relation !== relation) continue;
        const reaches = (end: { seat: string; layer: string; id?: string }) =>
          link.between === 'seats' ? end.seat === start.seat : keyOfThing(lens, end) === from;
        const outward = reaches(link.a);
        const other = outward ? link.b : reaches(link.b) ? link.a : undefined;
        if (!other) continue;
        const way = lens.directed.includes(relation) ? { way: outward ? ('out' as const) : ('in' as const) } : {};
        const through = link.through ? { through: { ...link.through, end: outward ? ('from' as const) : ('to' as const) } } : {};
        links.push({ from, to: keyOfThing(lens, other), relation, ...way, ...through });
      }
    }
    return {
      active: true,
      lit: new Set([from, ...links.map((link) => link.to)]),
      focus: from,
      seats: [],
      links,
    };
  }

  if (state.pair && state.pair.length > 0) return pairView(lens, state);

  // A seat being read is framed, and the board round it stays whole: it is
  // read against the others.
  if (state.open && lens.seats.includes(state.open)) {
    return { ...INACTIVE, seats: [state.open], links: seatLinks(lens, state, state.open) };
  }

  if (state.layers.length === 0 && state.phases.length === 0) return INACTIVE;

  // A filter by kind, by phase, or both. A thing with no phase — a spirit —
  // is kept by its kind alone and never by a phase.
  const lit = new Set<SpotKey>();
  const ofKind = (layer: string) => state.layers.length === 0 || state.layers.includes(layer);
  if (state.phases.length > 0) {
    for (const thing of lens.things) {
      if (ofKind(thing.layer) && state.phases.includes(thing.element)) lit.add(keyOfThing(lens, thing));
    }
  } else {
    for (const seat of lens.seats) for (const layer of lens.layers) if (ofKind(layer)) lit.add(keyOf(seat, layer));
  }
  return { active: true, lit, seats: [], links: [] };
}

/**
 * Two seats, and how what stands in one stands to what stands in the other.
 *
 * **Neither seat is the reader's.** The relations are drawn as a flow, from
 * the thing that generates or controls to the thing that is generated or
 * controlled, so one line says the relation both ways round; and the two are
 * held in the board's order — Luoshu order on 奇門 — never in the order they
 * were pressed. Which of two palaces is the asker and which the matter is a
 * reading, and the engine names neither (`docs/refusals.md` § "Who is 主 and
 * who is 客").
 *
 * **Only what the reader pressed is compared**: the names pressed inside
 * the two seats (`chosen`), every one in one seat against every one in the
 * other, and nothing until a name is pressed in each. The board's own links
 * are added where they are asked for and hold: a link between things where
 * it joins two names compared, a link between seats where it joins the two.
 * The same relations are tabulated by `pairTable` and said in words under the
 * board.
 */
function pairView(lens: Lens, state: LensState): LensView {
  const seats = pairSeats(lens, state);
  const chosen = chosenIn(lens, state, seats);
  // Each seat whole until a name is pressed in it, and then what was.
  const lit = new Set<SpotKey>(chosen);
  for (const seat of seats) {
    if (chosen.some((key) => seatOfKey(key) === seat)) continue;
    for (const layer of lens.layers) if (isInPair(lens, layer)) lit.add(keyOf(seat, layer));
  }
  const unit = lens.pairOn ? { unit: lens.pairOn.unit } : {};
  if (seats.length < 2) return { active: true, lit, seats, ...unit, links: [] };

  const [a, b] = seats as [string, string];
  const ones = chosen.filter((key) => seatOfKey(key) === a);
  const others = chosen.filter((key) => seatOfKey(key) === b);
  const asked = lens.links.filter((link) => state.links.includes(link.relation));
  const same = (end: { seat: string; layer: string; id?: string }, key: SpotKey) => keyOfThing(lens, end) === key;
  const links: ShownLink[] = [];

  for (const mine of ones) {
    for (const theirs of others) {
      const one = thingAt(lens, mine);
      const other = thingAt(lens, theirs);
      if (!one || !other || !meets(lens, one, other)) continue;
      if (state.shengke) links.push(flow(mine, theirs, lens.phases[one.element][other.element]));
      for (const relation of lens.linkIds) {
        const between = asked.filter((link) => link.relation === relation && link.between === 'things');
        const onward = between.some((link) => same(link.a, mine) && same(link.b, theirs));
        const back = between.some((link) => same(link.b, mine) && same(link.a, theirs));
        if (lens.directed.includes(relation)) {
          // Drawn as the flows of the phases are, from the one that acts.
          if (onward) links.push({ from: mine, to: theirs, relation, way: 'out' });
          if (back) links.push({ from: theirs, to: mine, relation, way: 'out' });
        } else if (onward || back) links.push({ from: mine, to: theirs, relation });
      }
    }
  }
  for (const relation of lens.linkIds) {
    for (const link of asked) {
      if (link.relation !== relation || link.between !== 'seats') continue;
      const [first, second] = link.a.seat === a ? [link.a, link.b] : [link.b, link.a];
      if (first.seat !== a || second.seat !== b) continue;
      links.push({ from: keyOfThing(lens, first), to: keyOfThing(lens, second), relation });
    }
  }
  return { active: true, lit, seats, ...unit, links };
}

/** The seats of the pair, in the board's order. */
function pairSeats(lens: Lens, state: LensState): string[] {
  return [...new Set(state.pair ?? [])].sort((x, y) => seatIndex(lens, x) - seatIndex(lens, y));
}

/** The names pressed that stand in the seats of the pair, in board order. */
function chosenIn(lens: Lens, state: LensState, seats: readonly string[]): SpotKey[] {
  const order = (key: SpotKey) => {
    const { seat, layer } = spotOfKey(key);
    return seatIndex(lens, seat) * lens.phased.length + lens.phased.indexOf(layer);
  };
  return settledChosen(lens, state)
    .filter((key) => seats.includes(seatOfKey(key)))
    .sort((x, y) => order(x) - order(y) || (x < y ? -1 : x > y ? 1 : 0));
}

/**
 * A relation between two things written as a flow: from the one that acts to
 * the one acted on. 生我 and 剋我 are the same two relations seen from the
 * other end, so they are turned round rather than drawn as a second kind.
 */
function flow(from: SpotKey, to: SpotKey, relation: RelationId): ShownLink {
  if (relation === 'shengwo') return { from: to, to: from, relation: 'wosheng' };
  if (relation === 'kewo') return { from: to, to: from, relation: 'woke' };
  return { from, to, relation };
}

/** One cell of the table between two seats. */
export interface PairCell {
  /** Where the name of the row stands, in the first seat, and the column's, in the other. */
  row: SpotKey;
  column: SpotKey;
  /** Which way the relation runs: from the row to the column, the other way, or neither. */
  way: 'out' | 'in' | 'none';
  /** The relation, named as the flow: 我生 or 我剋 where it runs, 比和 where it does not. */
  relation: RelationId;
}

/**
 * Every name pressed in the seat first in the board's order against every
 * name pressed in the other, as a flow. Rows are the first seat's, columns
 * the other's, each in the order of the board's `phased` layers.
 */
export function pairTable(lens: Lens, state: LensState): PairCell[] {
  const seats = pairSeats(lens, state);
  if (seats.length < 2) return [];
  const [a, b] = seats as [string, string];
  const chosen = chosenIn(lens, state, seats);
  const cells: PairCell[] = [];
  for (const mine of chosen.filter((key) => seatOfKey(key) === a)) {
    const row = mine;
    const one = thingAt(lens, mine);
    if (!one) continue;
    for (const theirs of chosen.filter((key) => seatOfKey(key) === b)) {
      const column = theirs;
      const other = thingAt(lens, theirs);
      if (!other || !meets(lens, one, other)) continue;
      const relation = lens.phases[one.element][other.element];
      if (relation === 'shengwo') cells.push({ row, column, way: 'in', relation: 'wosheng' });
      else if (relation === 'kewo') cells.push({ row, column, way: 'in', relation: 'woke' });
      else cells.push({ row, column, way: direction(relation), relation });
    }
  }
  return cells;
}

/**
 * Pressing a name inside one of the two seats of a pair: it is compared, or
 * pressed again, it is not. A name with no phase — a 奇門 spirit — is not one
 * a relation can be drawn to, and nothing happens; nor is one read only
 * against what shares its seat.
 */
export function pressedInPair(lens: Lens, state: LensState, seat: string, layer: string, id?: string): LensState {
  const crowded = lens.crowded.includes(layer);
  const thing = lens.things.find(
    (one) => one.seat === seat && one.layer === layer && (!crowded || one.id === id),
  );
  if (!thing || !compares(lens, layer)) return state;
  const key = keyOfThing(lens, thing);
  const chosen = settledChosen(lens, state);
  const next = chosen.includes(key) ? chosen.filter((one) => one !== key) : [...chosen, key];
  return { ...state, chosen: next.length > 0 ? next : undefined };
}

/** Whether a press in this seat is a press inside a complete pair. */
export function inPair(state: LensState, seat: string): boolean {
  return (state.pair?.length ?? 0) === 2 && (state.pair ?? []).includes(seat);
}

/**
 * Pressing the ground of a seat: the first starts a pair, the second
 * completes it, and pressing a seat already in the pair lets go of it. A
 * third seat starts a new pair. A focus is let go of: a name and a pair
 * are two different questions put to the board.
 */
export function pressedSeat(state: LensState, seat: string): LensState {
  const pair = state.pair ?? [];
  let next: string[];
  if (pair.includes(seat)) next = pair.filter((other) => other !== seat);
  else if (pair.length >= 2) next = [seat];
  else next = [...pair, seat];
  // A pair begins with nothing compared, and a palace let go of takes what
  // was pressed in it with it.
  const chosen = (state.chosen ?? []).filter((key) => next.includes(seatOfKey(key)));
  return {
    ...state,
    focus: undefined,
    open: undefined,
    pair: next.length > 0 ? next : undefined,
    chosen: chosen.length > 0 ? chosen : undefined,
  };
}

/**
 * Pressing a seat to read what stands in it: it is opened in place of whatever
 * else was laid, and pressing the one being read closes it.
 */
export function pressedOpen(state: LensState, seat: string): LensState {
  const reading = wayOf(state) === 'seat' && state.open === seat;
  return {
    ...state,
    layers: [],
    phases: [],
    focus: undefined,
    pair: undefined,
    chosen: undefined,
    open: reading ? undefined : seat,
  };
}

/**
 * The state written into the address's fragment, and read back from it.
 *
 * A fragment and not the query: the query is what the board is a function of,
 * and a lens is not — two readers looking at one board in two ways are
 * looking at one board. A fragment is also never sent with a request.
 * Anything it holds that is not a known value of the board's descriptor is
 * dropped rather than guessed; with no descriptor — a board that has no lens
 * yet, or an answer that failed — only the shape of each value is checked, so
 * that a link stays whole until a board that can read it arrives.
 */
export function writeLens(state: LensState, board?: string): string {
  const parts: string[] = [];
  // Said only of a page's second board: a fragment naming none is of its first.
  if (board) parts.push(`board=${board}`);
  if (state.extended) parts.push('extended=1');
  if (state.layers.length > 0) parts.push(`layers=${state.layers.join(',')}`);
  if (state.phases.length > 0) parts.push(`phases=${state.phases.join(',')}`);
  if (state.open) parts.push(`open=${state.open}`);
  if (state.focus) {
    const { layer, id, seat } = state.focus;
    parts.push(`focus=${layer}.${id}${seat ? `.${seat}` : ''}`);
    parts.push(`toward=${state.toward.join(',')}`);
    if (!state.shengke) parts.push('shengke=0');
    if (state.links.length > 0) parts.push(`links=${state.links.join(',')}`);
  } else if (state.pair && state.pair.length > 0) {
    parts.push(`pair=${state.pair.join(',')}`);
    if (state.chosen?.length) parts.push(`chosen=${state.chosen.join(',')}`);
    if (!state.shengke) parts.push('shengke=0');
    if (state.links.length > 0) parts.push(`links=${state.links.join(',')}`);
  } else if (state.open && state.links.length > 0) parts.push(`links=${state.links.join(',')}`);
  return parts.join('&');
}

/** The board a fragment says its lens is on, where it says one. */
export function boardOf(fragment: string): string | undefined {
  return new URLSearchParams(fragment.replace(/^#/, '')).get('board') ?? undefined;
}

export function readLens(fragment: string, lens?: Lens): LensState {
  const fields = new URLSearchParams(fragment.replace(/^#/, ''));
  // An identifier: toneless pinyin, or a role's name in camel case (`hostGeneral`).
  const WORD = /^[A-Za-z0-9]+$/;
  const known = (allowed: readonly string[] | undefined) => (value: string) =>
    allowed ? allowed.includes(value) : WORD.test(value);
  const list = (name: string, keep: (value: string) => boolean): string[] =>
    (fields.get(name) ?? '').split(',').filter((value) => value !== '' && keep(value));

  const isLayer = known(lens?.layers);
  const isPhased = known(lens?.phased);
  const isSeat = known(lens?.pairSeats);
  const state: LensState = {
    layers: list('layers', isLayer),
    phases: list('phases', (value) => (ELEMENTS as readonly string[]).includes(value)) as Element[],
    toward: list('toward', isPhased),
    shengke: fields.get('shengke') !== '0',
    links: list('links', known(lens?.linkIds)),
    extended: fields.get('extended') === '1',
  };
  const open = fields.get('open') ?? '';
  if (known(lens?.seats)(open)) state.open = open;
  const [layer, id, seat] = (fields.get('focus') ?? '').split('.');
  if (layer && id && isPhased(layer) && WORD.test(id)) {
    const stands = seat !== undefined && WORD.test(seat) && (!lens || lens.seats.includes(seat));
    state.focus = stands ? { layer, id, seat } : { layer, id };
  } else {
    const pair = [...new Set((fields.get('pair') ?? '').split(','))].filter((seat) => seat !== '' && isSeat(seat)).slice(0, 2);
    if (pair.length > 0) {
      state.pair = pair;
      delete state.open;
      const chosen = list('chosen', (key) => {
        if (!/^[a-z0-9]+:[a-z]+(:[A-Za-z0-9]+)?$/.test(key)) return false;
        const { seat, layer: at } = spotOfKey(key as SpotKey);
        return pair.includes(seat) && isPhased(at) && (!lens || compares(lens, at));
      }).map((key) => key as SpotKey);
      if (chosen.length > 0) state.chosen = [...new Set(chosen)];
    }
  }
  return state;
}

/**
 * Pressing a thing on the board: it becomes the focus, and pressing it again
 * puts the lens away. The kinds it is related to start as its own kind — the
 * gates against the gates — and are the reader's to widen; nothing else is
 * chosen for them. A name read only against what shares its seat has no kind
 * of its own there to start from, and starts from none.
 */
export function pressed(state: LensState, thing: Focus, lens?: Lens): LensState {
  const held = state.focus;
  if (held && held.layer === thing.layer && held.id === thing.id && held.seat === thing.seat) {
    return { ...state, focus: undefined };
  }
  const toward = state.focus ? state.toward : lens?.seatbound.includes(thing.layer) ? [] : [thing.layer];
  return { ...state, focus: thing, toward, pair: undefined, chosen: undefined };
}

/**
 * The phases of what the lens has in it, for the circle of the five phases:
 * the pressed name's, the names pressed inside a pair, or the phases kept.
 * None when nothing is chosen, and the circle stands whole.
 */
export function activePhases(lens: Lens | undefined, state: LensState): Element[] {
  if (!lens) return [];
  if (state.focus) {
    const thing = find(lens, state.focus);
    return thing ? [thing.element] : [];
  }
  if (state.pair?.length === 2 && state.chosen?.length) {
    const chosen = new Set<string>(settledChosen(lens, state));
    return [...new Set(lens.things.filter((one) => chosen.has(keyOfThing(lens, one))).map((one) => one.element))];
  }
  return [...state.phases];
}
