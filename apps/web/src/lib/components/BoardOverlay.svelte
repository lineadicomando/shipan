<!--
  What is laid over a board: the relations of a lens, and the tip over a name.

  The board under it is a drawing in a shadow root (`InlineBoard`) or a grid of
  the page's own type (`PillarBoard`), and this knows neither: it is handed the
  box the board stands in, the element pointers are read from, and how to find
  a name or a seat on it. The marks are the same on both (`spotOf` in
  `$lib/board`).
-->
<script lang="ts">
  import { sameSpot, spotOf, type BoardSpot } from '$lib/board';
  import type { LensView, ShownLink, SpotKey } from '$lib/lens';
  import LensLinks from './LensLinks.svelte';

  let {
    frame,
    host,
    drawn,
    nameAt,
    seatAt,
    tip,
    pin = true,
    onhover,
    onpick,
    lens,
  }: {
    /** The positioned box this is laid in. */
    frame: HTMLElement | undefined;
    /** What answers a pointer. */
    host: HTMLElement | undefined;
    /** What is on screen now, new for every new board; nothing while no board can be measured. */
    drawn: unknown;
    /** The element of a name, whose box a relation is drawn to. */
    nameAt: (key: SpotKey) => Element | null;
    /** The ground of a seat, whose box a pair is framed by. */
    seatAt: (seat: string, unit?: string) => Element | null;
    tip?: (spot: BoardSpot) => string | undefined;
    /** Whether a tap pins the tip, everywhere or by the spot tapped. */
    pin?: boolean | ((spot: BoardSpot | undefined) => boolean);
    onhover?: (spot: BoardSpot | undefined) => void;
    onpick?: (spot: BoardSpot | undefined) => void;
    lens?: LensView;
  } = $props();

  interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
  }

  /** The frame's size, kept so that the relations follow the board when it is resized. */
  let size = $state({ width: 0, height: 0 });
  $effect(() => {
    const target = frame;
    if (!target) return;
    const watcher = new ResizeObserver(() => {
      size = { width: target.clientWidth, height: target.clientHeight };
    });
    watcher.observe(target);
    return () => watcher.disconnect();
  });

  function boxIn(element: Element | null, origin: DOMRect): Box | undefined {
    if (!element) return undefined;
    const box = element.getBoundingClientRect();
    return { x: box.left - origin.left, y: box.top - origin.top, width: box.width, height: box.height };
  }

  /** The relations of the focus or of the pair, placed. */
  const laid = $derived.by(() => {
    void size;
    void drawn;
    if (!lens || drawn === undefined || !frame) return undefined;
    if (lens.links.length === 0 && lens.seats.length === 0) return undefined;
    const origin = frame.getBoundingClientRect();
    const focus = lens.focus ? boxIn(nameAt(lens.focus), origin) : undefined;
    const seats = lens.seats
      .map((seat) => boxIn(seatAt(seat, lens.unit), origin))
      .filter((box): box is Box => box !== undefined);
    const links: { from: Box; box: Box; relation: ShownLink['relation']; way: ShownLink['way'] }[] = [];
    for (const link of lens.links) {
      const from = boxIn(nameAt(link.from), origin);
      const box = boxIn(nameAt(link.to), origin);
      if (from && box) links.push({ from, box, relation: link.relation, way: link.way });
    }
    return { focus, seats, links };
  });

  /** What the mouse rests on, and what a finger last tapped. */
  let over = $state<BoardSpot>();
  let picked = $state<BoardSpot>();
  $effect(() => {
    // A tip over a name that was on the last board is a tip over nothing.
    void drawn;
    over = picked = undefined;
  });

  function moved(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    const spot = spotOf(event);
    if (sameSpot(spot, over)) return;
    over = spot;
    onhover?.(spot);
  }

  function left(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || over === undefined) return;
    over = undefined;
    onhover?.(undefined);
  }

  function pressed(event: MouseEvent): void {
    const spot = spotOf(event);
    onpick?.(spot);
    // A mouse has its tip already; a click is not asked to pin it.
    if ((event as PointerEvent).pointerType === 'mouse') return;
    if (!(typeof pin === 'function' ? pin(spot) : pin)) {
      picked = undefined;
      return;
    }
    picked = sameSpot(spot, picked) ? undefined : spot;
  }

  /**
   * Listened for on the box itself and not through attributes.
   *
   * An `onclick` attribute is delegated: Svelte listens at the root and walks
   * the event's path back to the handler. With the drawing in a shadow root
   * the handler was reached twice for one press, so a tap pinned its tip and
   * took it away again before it was ever drawn.
   */
  $effect(() => {
    const target = host;
    if (!target) return;
    target.addEventListener('pointermove', moved);
    target.addEventListener('pointerleave', left);
    target.addEventListener('click', pressed);
    return () => {
      target.removeEventListener('pointermove', moved);
      target.removeEventListener('pointerleave', left);
      target.removeEventListener('click', pressed);
    };
  });

  /** The tip shown, and where: over the middle of the name it is about. */
  const shown = $derived.by(() => {
    const spot = over ?? picked;
    if (!spot || !tip || !frame) return undefined;
    const words = tip(spot);
    if (!words) return undefined;
    const box = spot.element.getBoundingClientRect();
    const origin = frame.getBoundingClientRect();
    return {
      words,
      x: box.left + box.width / 2 - origin.left,
      y: box.top - origin.top,
    };
  });

  /**
   * How far the tip is pushed back inside the board.
   *
   * Centred over a name in a cell on the edge, a tip of six words runs off
   * the board and, on a phone, off the screen. Its width is known only once
   * it is set, so it is measured then and moved in by what it overran.
   */
  let tipped: HTMLSpanElement | undefined = $state();
  let nudge = $state(0);
  $effect(() => {
    if (!shown || !tipped || !frame) return;
    const half = tipped.offsetWidth / 2;
    const room = frame.clientWidth;
    nudge = Math.min(0, room - (shown.x + half)) + Math.max(0, half - shown.x);
  });
</script>

<svelte:window
  onkeydown={(event) => {
    if (event.key === 'Escape') over = picked = undefined;
  }}
  onpointerdown={(event) => {
    // A tap anywhere off the board puts a pinned tip away.
    if (picked && frame && !event.composedPath().includes(frame)) picked = undefined;
  }}
/>

{#if laid}
  <LensLinks width={size.width} height={size.height} focus={laid.focus} seats={laid.seats} links={laid.links} />
{/if}
{#if shown}
  <span
    class="tip"
    aria-hidden="true"
    bind:this={tipped}
    style:left="{shown.x + nudge}px"
    style:top="{shown.y}px"
  >
    {shown.words}
  </span>
{/if}

<style>
  /*
   * Small, and set off the name rather than on it: over the top edge of the
   * register, so the name it is about stays readable under it. The colours
   * are the page's ink reversed, so it reads as the page's and not the
   * drawing's — a seventh thing in the palace is exactly what it must not
   * look like.
   */
  .tip {
    position: absolute;
    transform: translate(-50%, calc(-100% - 0.2rem));
    padding: 0.25rem 0.55rem;
    border-radius: 0.25rem;
    /* A step over the words the drawing sets under its names, so that what is
       said over a name reads as the page speaking and not as one more label
       of the board's — at the board's measure those are a little under 0.8rem. */
    font-size: 0.95rem;
    line-height: 1.3;
    /* One line where it fits, and wrapped where the board is narrower than
       the words: `max-content` is as wide as the line, and no wider than the
       board. */
    inline-size: max-content;
    max-inline-size: 100%;
    text-align: center;
    background: var(--ink);
    color: var(--ground);
    pointer-events: none;
  }
  @media print {
    .tip { display: none; }
  }
</style>
