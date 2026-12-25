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
 * Constructed while a component is being set up, since it holds effects.
 */
import { replaceState } from '$app/navigation';
import { page } from '$app/state';
import { untrack } from 'svelte';
import type { Lens } from '@shipan/core';
import type { MessageKey, Translator } from '@shipan/i18n';
import { sayLayer, type BoardSpot } from './board';
import { glyph } from './glyph';
import { sayRelation, type LensWords } from './lens-words';
import {
  WHOLE,
  emptySeats,
  focusOn,
  inPair,
  keyOf,
  pairSeatOf,
  pressed,
  pressedInPair,
  pressedSeat,
  readLens,
  spotOfKey,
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
}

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

  readonly #options: HeldLensOptions;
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

  constructor(options: HeldLensOptions) {
    this.#options = options;
    this.view = $derived(viewOf(options.lens(), this.state));
    this.laid = $derived(
      Boolean(this.state.focus || this.state.pair || this.state.layers.length > 0 || this.state.phases.length > 0),
    );
    this.focusName = $derived.by(() => {
      if (!this.view.focus) return undefined;
      const { seat, layer, id } = spotOfKey(this.view.focus);
      return options.words().nameAt(seat, layer, id);
    });
    this.pairSaid = $derived.by(() => {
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
      if (hash !== untrack(() => writeLens(this.state))) {
        const state = readLens(hash, untrack(() => this.#options.lens()));
        this.state = state;
        this.way = wayOf(state) ?? untrack(() => this.way);
        arrived = { hash, fragment: writeLens(state) };
      }
      read = true;
    });
    $effect(() => {
      const fragment = writeLens(this.state);
      const hash = untrack(() => page.url.hash.replace(/^#/, ''));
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
    return writeLens(this.state);
  }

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
    const { layer, id } = spot;
    const focus = focusOn(lens, spot.seat, layer, id);
    if (!focus) return;
    this.state = pressed(this.state, focus, lens);
    this.way = 'focus';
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
   * seat, why it stands here; over any other, its layer.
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
    return lodged || sayLayer(spot, t);
  };
}
