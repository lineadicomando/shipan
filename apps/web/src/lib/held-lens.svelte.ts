/**
 * A lens held by a section: the state, the fragment it lives in, and what a
 * press on the board, on the page or on Escape does to it.
 *
 * Every section that lays a board with a lens holds one of these, so the
 * wiring is written once: the board answers through `pick` and `tip`, the
 * column beside it through `LensSide`, what is read under it through
 * `LensReading`, and the page through `pressedOutside` and `escaped` on its
 * window. Which board it is on is the descriptor's business (`Lens` in
 * `core`), and how its names and seats are said is `lib/lens-words.ts`'s,
 * shared by a section and the consultation.
 *
 * Nothing is on when the page opens. The lens is kept across a step of the
 * moment — a focus is a thing and follows it to wherever the turn carries it
 * — and written into the address's fragment, which no request carries, so a
 * link can be sent with it and the server never learns of it.
 *
 * A page may lay a second board, as 奇門 sets the Four Pillars over its own
 * (`beside`). One lens serves both and is on one of them at a time: a press on
 * the other board puts it away and starts there, and the board it is not on
 * stays whole. The fragment names the second board and never the first.
 *
 * Constructed while a component is being set up, since it holds effects.
 */
import { replaceState } from '$app/navigation';
import { page } from '$app/state';
import { untrack } from 'svelte';
import type { Lens } from '@shipan/core';
import type { MessageKey, Translator } from '@shipan/i18n';
import { sayLayer, type BoardSpot } from './board';
import { glyph } from './glyph';
import { sayRelation, type LensWords, type SeatContents } from './lens-words';
import {
  WHOLE,
  boardOf,
  emptySeats,
  focusOn,
  inPair,
  keyOf,
  pairSeatOf,
  pressed,
  pressedInPair,
  pressedOpen,
  pressedSeat,
  readLens,
  spotOfKey,
  startsAt,
  viewOf,
  wayOf,
  writeLens,
  type LensState,
  type LensView,
  type Way,
} from './lens';

export interface HeldLensOptions {
  /** The board's lens, where the answer carried one. */
  lens: () => Lens | undefined;
  t: () => Translator;
  /** How the board's names and seats are said (`lib/lens-words.ts`). */
  words: () => LensWords;
  /** A second board of the page the same lens can be laid on. */
  beside?: {
    /** What the fragment calls it. */
    board: string;
    lens: () => Lens | undefined;
    words: () => LensWords;
  };
}

/** What one board of a page needs of the lens: how it looks, and what answers a pointer there. */
export interface BoardHold {
  readonly view: LensView;
  /** Empty where nothing recedes: see `HeldLens.inView`. */
  readonly inView: ReadonlySet<string>;
  tip: (spot: BoardSpot) => string | undefined;
  pick: (spot: BoardSpot | undefined) => void;
}

const NOTHING: ReadonlySet<string> = new Set();

/**
 * A press on the page's own ground puts the lens away — and only there. Not
 * in the bar the moment is stepped from, since a lens is kept across a step;
 * not in the column of controls, nor in what is read off the board, where a
 * press selects text; not on anything that does something of its own. The
 * board answers for itself through `pick`.
 */
const KEEP =
  '.screen, .bench > .side, .panel, .reading, header, footer, a, button, input, select, textarea, label, summary, [role="dialog"]';

export class HeldLens {
  state = $state<LensState>(WHOLE);
  /** The way the reader chose to lay the lens, where one was chosen. */
  way = $state<Way | undefined>();
  /** Whether the lens is on the page's second board. */
  onBeside = $state(false);

  /** The board the lens is on, whichever that is. */
  readonly #options: HeldLensOptions;
  /** The page's boards as they were handed over. */
  readonly #given: HeldLensOptions;
  /** Whether a seat of this board can be read beside it (`LensWords.contents`). */
  readonly opens: boolean;
  /** What stands in the seat being read, while one is and nothing is laid over it. */
  readonly opened: SeatContents | undefined;
  readonly view: LensView;
  /** Whether a lens is laid at all, so there is something to put away. */
  readonly laid: boolean;
  /** The pressed name in words, where one is pressed and on this board. */
  readonly focusName: string | undefined;
  /** The seats of a pair in words, where one or two are pressed. */
  readonly pairSaid: string | undefined;
  /** One sentence for each seat of a whole pair that holds nothing to compare. */
  readonly emptySaid: readonly string[];
  /**
   * The hanzi of every name the lens keeps in view, where it keeps any: what
   * the key under the board is matched on, so its entries recede with the
   * board's. Empty with no lens laid, and then nothing in the key recedes.
   */
  readonly inView: ReadonlySet<string>;

  constructor(given: HeldLensOptions) {
    const { beside } = given;
    // Everything below reads the board the lens is on.
    const options: HeldLensOptions = {
      ...given,
      lens: () => (beside && this.onBeside ? beside.lens() : given.lens()),
      words: () => (beside && this.onBeside ? beside.words() : given.words()),
    };
    this.#options = options;
    this.#given = given;
    this.opens = $derived(options.lens() !== undefined && options.words().contents !== undefined);
    // An address may ask to open a seat on a board that reads none: it opens nothing.
    this.view = $derived(viewOf(options.lens(), this.opens ? this.state : { ...this.state, open: undefined }));
    this.opened = $derived(
      this.opens && this.state.open && wayOf(this.state) === 'seat'
        ? options.words().contents?.(this.state.open)
        : undefined,
    );
    this.laid = $derived(
      Boolean(this.opened || this.state.focus || this.state.pair || this.state.layers.length > 0 || this.state.phases.length > 0),
    );
    this.focusName = $derived.by(() => {
      if (!this.view.focus) return undefined;
      const { seat, layer, id } = spotOfKey(this.view.focus);
      return options.words().nameAt(seat, layer, id);
    });
    this.pairSaid = $derived.by(() => {
      if (!this.state.pair) return undefined;
      const seats = this.view.seats;
      const t = options.t();
      const { seatName } = options.words();
      if (seats.length === 1) return t('lens.pairOne', { a: seatName(seats[0] as string) });
      if (seats.length === 2) {
        return t('lens.pair', { a: seatName(seats[0] as string), b: seatName(seats[1] as string) });
      }
      return undefined;
    });
    this.emptySaid = $derived.by(() => {
      const lens = options.lens();
      if (!lens) return [];
      return emptySeats(lens, this.state).map((seat) => options.t()('lens.pair.empty', { a: options.words().seatName(seat) }));
    });
    this.inView = $derived.by(() => {
      const view = this.view;
      const lens = options.lens();
      const seen = new Set<string>();
      if (!view.active || !lens) return seen;
      const { hanziAt } = options.words();
      for (const key of view.lit) {
        const { seat, layer, id } = spotOfKey(key);
        // A key without an identifier is a whole layer of a seat: every name
        // standing there, or the one name the layer holds.
        const ids = id
          ? [id]
          : lens.things.filter((thing) => thing.seat === seat && thing.layer === layer).map((thing) => thing.id);
        for (const one of ids.length > 0 ? ids : [undefined]) {
          const hanzi = hanziAt(seat, layer, one);
          if (hanzi) seen.add(hanzi);
        }
      }
      return seen;
    });
    /**
     * The fragment and the state follow each other. An address arriving with
     * a fragment of its own — a link pasted over this page, a step back — is
     * read; a change made here is written. Each side compares before it
     * moves, and the reading side does not watch the state, so neither undoes
     * the other. An address written by hand may say a lens in another order
     * than this page does: it is left as it was written until the lens moves.
     */
    let read = $state(false);
    let arrived: { hash: string; fragment: string } | undefined;
    $effect(() => {
      const hash = page.url.hash.replace(/^#/, '');
      if (hash !== untrack(() => this.fragment)) {
        this.onBeside = beside !== undefined && boardOf(hash) === beside.board;
        const state = readLens(hash, untrack(() => this.#options.lens()));
        this.state = state;
        this.way = wayOf(state) ?? untrack(() => this.way);
        arrived = { hash, fragment: untrack(() => this.fragment) };
      }
      read = true;
    });
    $effect(() => {
      const fragment = this.fragment;
      // The address itself and not `page.url`, which `replaceState` leaves as
      // it was: against that, a lens put away would stay written.
      const hash = window.location.hash.replace(/^#/, '');
      if (!read || fragment === hash) return;
      if (arrived?.hash === hash && arrived.fragment === fragment) return;
      replaceState(`${page.url.pathname}${page.url.search}${fragment ? `#${fragment}` : ''}`, page.state);
    });
  }

  get lens(): Lens | undefined {
    return this.#options.lens();
  }

  /** The state as the fragment carries it, for an address that keeps it across a step. */
  get fragment(): string {
    return writeLens(this.state, this.onBeside ? this.#given.beside?.board : undefined);
  }

  /** Move the lens to the page's other board: what was laid is put away, and the mode is kept. */
  turn = (onBeside: boolean): void => {
    if (onBeside === this.onBeside) return;
    this.onBeside = onBeside;
    this.state = { ...WHOLE, extended: this.state.extended };
    this.way = undefined;
  };

  /**
   * One of two boards on the page. The one the lens is not on stays whole, and
   * its names are still said to a pointer; a press on a seat of it brings the
   * lens over, and a press on its margins is a press off the board.
   */
  on = (onBeside: boolean): BoardHold => {
    const held = this;
    const words = (): LensWords => (onBeside ? held.#given.beside?.words() : undefined) ?? held.#given.words();
    const whole = viewOf(undefined, WHOLE);
    return {
      get view() {
        return held.onBeside === onBeside ? held.view : whole;
      },
      get inView() {
        return held.onBeside === onBeside ? held.inView : NOTHING;
      },
      tip: (spot) => {
        if (held.onBeside === onBeside) return held.tip(spot);
        const { lodgedAt, tipAt } = words();
        const said = spot.seat && spot.layer && (lodgedAt?.(spot.seat, spot.layer, spot.id) || tipAt?.(spot.seat, spot.layer, spot.id));
        return said || sayLayer(spot, held.#given.t());
      },
      pick: (spot) => {
        if (spot?.unit) held.turn(onBeside);
        held.pick(spot);
      },
    };
  };

  nameAt = (seat: string, layer: string, id?: string): string | undefined =>
    this.#options.words().nameAt(seat, layer, id);
  seatName = (seat: string): string => this.#options.words().seatName(seat);
  seatPlace = (seat: string, layer?: string): string => this.#options.words().seatPlace(seat, layer);

  /**
   * Pressing a name with a phase starts from it, and pressing it again lets
   * go. Pressing the ground of a seat, where no name is, lays it in a pair.
   */
  pick = (spot: BoardSpot | undefined): void => {
    const lens = this.lens;
    if (!lens) return;
    // Outside the seats — on the frame, the compass, the branches — a press
    // puts the lens away.
    if (!spot?.unit) {
      this.putAway();
      return;
    }
    // Where a seat can be read, a name with a phase starts the lens and a
    // press anywhere else in the seat reads it, until the reader chooses to
    // compare two seats or to keep a phase.
    if (this.#readable(spot) && spot.seat && this.way !== 'pair' && this.way !== 'phase') {
      const among = this.way === 'focus' || (this.opened !== undefined && this.state.open === spot.seat);
      if (spot.layer && spot.id && startsAt(lens, spot.seat, spot.layer, spot.id, among)) {
        this.start(spot.seat, spot.layer, spot.id);
      } else this.open(spot.seat);
      return;
    }
    // A seat a pair may be laid on: on 六壬 a palace of the ring, and not a
    // lesson or a transmission; on 太乙 a palace, and not the corner of the
    // rim that shares its name.
    const seat = pairSeatOf(lens, spot);
    // Inside the two seats of a pair, a name is pressed to be compared and
    // the ground lets the seat go — in either mode.
    if (seat && inPair(this.state, seat)) {
      this.state = spot.layer
        ? pressedInPair(lens, this.state, seat, spot.layer, spot.id)
        : pressedSeat(this.state, seat);
      return;
    }
    // Laid one way at a time, a press does what that way does: in a pair, a
    // press anywhere in a seat is the seat; with a phase, nothing.
    const guided = !this.state.extended ? this.way : undefined;
    if (guided === 'phase') return;
    if (guided === 'pair' || (!spot.layer && seat)) {
      if (guided === 'focus' || !seat) return;
      this.state = pressedSeat(this.state, seat);
      this.way = 'pair';
      return;
    }
    if (!spot.layer || !spot.id) return;
    // Only a name with a phase can be started from: on 七政四餘 the Sun and
    // the Moon stand in a layer that has phases and have none themselves.
    this.start(spot.seat, spot.layer, spot.id);
  };

  /** Whether a spot is in a seat that can be read beside the board. */
  #readable = (spot: BoardSpot | undefined): boolean =>
    this.opens && spot?.seat !== undefined && this.#options.words().contents?.(spot.seat) !== undefined;

  /**
   * Whether a press at a spot is answered in the column by the seat it is in,
   * so that a tap there pins no tip. A name the lens starts from pins its own,
   * which is where a finger reads what it is.
   */
  reads = (spot: BoardSpot | undefined): boolean => {
    const lens = this.lens;
    if (!this.#readable(spot)) return false;
    return !(lens && spot?.layer && spot.id && startsAt(lens, spot.seat, spot.layer, spot.id, false));
  };

  /** Whether a name can be started from: it has one phase on this board. */
  starts = (seat: string, layer: string, id: string): boolean => {
    const lens = this.lens;
    return lens !== undefined && focusOn(lens, seat, layer, id) !== undefined;
  };

  /** Start from a name; let go of, it gives back the seat it was started from. */
  start = (seat: string | undefined, layer: string, id: string): void => {
    const lens = this.lens;
    const focus = lens && focusOn(lens, seat, layer, id);
    if (!focus) return;
    this.state = pressed(this.state, focus, lens);
    this.way = wayOf(this.state) ?? 'focus';
  };

  /** Read what stands in a seat, or close it if it is the one being read. */
  open = (seat: string): void => {
    if (!this.opens) return;
    this.state = pressedOpen(this.state, seat);
    this.way = 'seat';
  };

  /** Compare the seat being read with another: it is the first of a pair. */
  compare = (): void => {
    if (!this.opened || !this.state.open) return;
    this.state = pressedSeat(this.state, this.state.open);
    this.way = 'pair';
  };

  /** The whole board again, in the mode the reader was in. */
  putAway = (): void => {
    if (!this.laid) return;
    this.state = { ...WHOLE, extended: this.state.extended };
    this.way = undefined;
  };

  pressedOutside = (event: MouseEvent): void => {
    if (!this.laid) return;
    const kept = event.composedPath().some((node) => node instanceof Element && node.matches(KEEP));
    if (!kept) this.putAway();
  };

  /** Escape puts the lens away, unless it is being typed into something. */
  escaped = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.laid) return;
    const target = event.target;
    if (target instanceof Element && target.closest('input, select, textarea, [role="dialog"]')) return;
    this.putAway();
  };

  /**
   * Over a name a relation is drawn to, the relation; over a name of another
   * seat, why it stands here; over any other, its layer, or
   * the name itself where the board's words say more than that.
   */
  tip = (spot: BoardSpot): string | undefined => {
    const t = this.#options.t();
    const view = this.view;
    const lens = this.lens;
    // A name is a key of its layer, or of itself where its layer is crowded.
    const keys =
      spot.seat && spot.layer
        ? [keyOf(spot.seat, spot.layer), ...(spot.id ? [keyOf(spot.seat, spot.layer, spot.id)] : [])]
        : [];
    if (lens && view.seats.length === 2 && keys.length > 0) {
      const name = (at: (typeof keys)[number]) => {
        const { seat, layer, id } = spotOfKey(at);
        return this.nameAt(seat, layer, id) ?? '';
      };
      const said = view.links
        .filter((link) => keys.includes(link.to) || keys.includes(link.from))
        .map((link) =>
          link.relation === 'wosheng' || link.relation === 'woke' || link.relation === 'bihe' || link.way
            ? t(`lens.flow.${link.relation}.said` as MessageKey, { from: name(link.from), to: name(link.to) })
            : `${t(`label.relation.${link.relation}` as MessageKey)} ${glyph(lens.names.relations[link.relation] as { hanzi: string; pinyin: string })}`,
        );
      if (said.length > 0) return said.join(' · ');
    }
    const focusName = this.focusName;
    if (view.focus && focusName && keys.length > 0) {
      const said = view.links
        .filter((link) => keys.includes(link.to))
        .map((link) => sayRelation(t, link, focusName, this));
      if (said.length > 0) return said.join(' · ');
    }
    const lodged = spot.seat && spot.layer && this.#options.words().lodgedAt?.(spot.seat, spot.layer, spot.id);
    const own = spot.seat && spot.layer && this.#options.words().tipAt?.(spot.seat, spot.layer, spot.id);
    // From the seat being read to one it is joined to: the name, then how.
    const joined =
      this.opened && this.state.open
        ? view.links
            .filter((link) => keys.includes(link.to))
            .map((link) =>
              // A relation that ends on a name is said of the name, and the palace is its other end.
              lens?.phased.includes(spotOfKey(link.to).layer)
                ? t(`lens.joined.${link.relation}` as MessageKey, { palace: this.seatName(this.state.open as string) })
                : sayRelation(t, link, this.seatName(this.state.open as string), this),
            )
        : [];
    if (joined.length > 0) return [own, ...joined].filter(Boolean).join(' · ');
    return lodged || own || sayLayer(spot, t);
  };
}
