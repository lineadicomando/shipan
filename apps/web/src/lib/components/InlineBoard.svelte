<!--
  A drawn board set in the page itself, so the page can tell what is under a
  pointer.

  An `<img>` is a picture and nothing more: the drawing inside it marks every
  seat and every name (`spotOf` in `$lib/board`), and none of it reaches
  the page. So the same address is fetched as text and set in a shadow root —
  a root of its own because the drawing's sheet would otherwise reach every
  other drawing on the page, and a board on screen and its copy for paper are
  two schemes of one sheet.

  **The picture first, and the drawing over it once it is here.** What the
  server sends is the `<img>`, so the board is on the page before any script
  runs and stays there for a reader who runs none; the fetch then finds it in
  the cache it was just put in. Where the fetch fails the picture simply
  stays, and nothing answers a pointer.

  It reports what is under the pointer and decides nothing about it: `onhover`
  as the pointer moves from one marked thing to another, and `onpick` when one
  is pressed. That, the tip and the relations of a lens are `BoardOverlay`'s,
  which the four pillars share, being a grid of the page and no drawing.

  **`tip` is the one thing it shows of its own**: a short line set over the
  spot, in words the caller chose. A mouse shows it by resting and hides it by
  leaving; a finger has no resting, so a tap shows it and a tap anywhere else,
  or Escape, puts it away. Nothing else on the page moves for it. A page whose
  board already answers a press with something else says `pin={false}`, or where
  on the board it does, and then a tap is the caller's alone and only a mouse is told the layer.

  `ondrawn` reports the size of what is on screen, the picture's or the
  drawing's, and whether it is the drawing yet: a page laying anything over
  the board measures it from there rather than assuming it.

  Hidden from assistive technology, as the picture was with `alt=""`, and the
  tip with it: the board is said in full in the table under it, and a tip
  read aloud would be the sixth time a reader heard which column a name is in.

  **`lens` is what the reader asked to see** (`$lib/lens`): what it keeps
  stays as drawn and everything else in a seat recedes, the ground of the
  seat excepted, and the relations of a focus are laid over the drawing by
  `BoardOverlay`. Both are applied to the drawing once it is here and to nothing
  before: the picture is the whole board, which is also what a reader who
  runs no script is owed. Paper always gets the whole board.
-->
<script lang="ts">
  import type { BoardSpot } from '$lib/board';
  import { spotOfKey, type LensView, type SpotKey } from '$lib/lens';
  import BoardOverlay from './BoardOverlay.svelte';

  let {
    src,
    width,
    height,
    tip,
    pin = true,
    onhover,
    onpick,
    ondrawn,
    lens,
  }: {
    src: string;
    width: number;
    height: number;
    tip?: (spot: BoardSpot) => string | undefined;
    pin?: boolean | ((spot: BoardSpot | undefined) => boolean);
    onhover?: (spot: BoardSpot | undefined) => void;
    onpick?: (spot: BoardSpot | undefined) => void;
    ondrawn?: (drawing: { width: number; height: number; inline: boolean }) => void;
    lens?: LensView;
  } = $props();

  /**
   * The drawing fills its box, and the box is the page's to size. The
   * drawing's own `width` and `height` are its intrinsic size and would
   * otherwise win over the box.
   *
   * Over a name the cursor is the hand a link has: a name is pressed to lay
   * the lens from it, and the hand says so before anything is. A question
   * mark said the same thing as a doubt, over every name on the board.
   */
  const sheet = $derived(
    ':host { display: block; } svg { display: block; width: 100%; height: auto; }' +
      (tip ? ' [data-layer] { cursor: pointer; }' : '') +
      // What a lens leaves out recedes, and nothing is made heavier: the
      // ground of each seat stays, so the board keeps its shape.
      ' [data-seat] > * { transition: opacity 0.15s ease-out; }' +
      ' svg.lensed [data-seat] > :not(rect):not([data-lens="lit"]) { opacity: 0.16; }' +
      ' @media (prefers-reduced-motion: reduce) { [data-seat] > * { transition: none; } }' +
      ' @media print { svg.lensed [data-seat] > * { opacity: 1; } }',
  );

  let frame: HTMLDivElement | undefined = $state();
  let host: HTMLDivElement | undefined = $state();
  let root: ShadowRoot | undefined;
  /** Whether the shadow root holds a drawing yet. Until it does, the picture shows. */
  let inline = $state(false);
  /** The address of what is on screen now, in either form. */
  let drawn = $state<string>();

  $effect(() => {
    const wanted = src;
    const target = host;
    const style = sheet;
    if (!target) return;

    const controller = new AbortController();
    fetch(wanted, { signal: controller.signal })
      .then((response) => (response.ok ? response.text() : Promise.reject(response.status)))
      .then((svg) => {
        root ??= target.attachShadow({ mode: 'open' });
        // The drawing is this site's own, from its own endpoint, and holds no
        // script: it is set as markup the way the picture was set as pixels.
        root.innerHTML = `<style>${style}</style>${svg}`;
        inline = true;
        drawn = wanted;
        const drawing = root.querySelector('svg');
        if (drawing) {
          ondrawn?.({
            width: Number(drawing.getAttribute('width')),
            height: Number(drawing.getAttribute('height')),
            inline: true,
          });
        }
      })
      .catch(() => {});
    return () => controller.abort();
  });

  /**
   * The lens, set on the drawing as one attribute per name: `lit` or nothing.
   * Re-applied whenever a new drawing arrives, since the marks are new.
   */
  $effect(() => {
    const view = lens;
    void drawn;
    if (!inline || !root) return;
    const drawing = root.querySelector('svg');
    if (!drawing) return;
    drawing.classList.toggle('lensed', view?.active ?? false);
    for (const seat of root.querySelectorAll('[data-seat]')) {
      const number = seat.getAttribute('data-seat');
      for (const name of seat.querySelectorAll(':scope > [data-layer]')) {
        // Lit by its layer in the seat, or — in a layer a seat holds several
        // names in — by itself.
        const layer = name.getAttribute('data-layer');
        const id = name.getAttribute('data-id');
        const lit =
          view?.active &&
          (view.lit.has(`${number}:${layer}` as SpotKey) || (id !== null && view.lit.has(`${number}:${layer}:${id}` as SpotKey)));
        if (lit) name.setAttribute('data-lens', 'lit');
        else name.removeAttribute('data-lens');
      }
    }
  });

  /**
   * The element of a name on the drawing, for the lens to be laid from: the
   * whole of it, or the part the drawing marks to be drawn to (`data-anchor`).
   */
  function nameAt(key: SpotKey): Element | null {
    const { seat, layer, id } = spotOfKey(key);
    const name = root?.querySelector(`[data-seat="${seat}"] > [data-layer="${layer}"]${id ? `[data-id="${id}"]` : ''}`) ?? null;
    return name?.querySelector('[data-anchor]') ?? name;
  }

  /** The ground of a whole palace, for framing the palaces of a pair. */
  const seatAt = (seat: string, unit?: string): Element | null =>
    root?.querySelector(`${unit ? `[data-unit="${unit}"]` : ''}[data-seat="${seat}"] > rect`) ?? null;
</script>

<div class="frame" bind:this={frame}>
  <!-- Presses are read for the tip and for the caller, and the board is
       hidden from assistive technology: there is nothing here a keyboard was
       promised, and the table under it says every name in words. -->
  <div
    bind:this={host}
    class="board"
    class:settling={inline && drawn !== src}
    aria-hidden="true"
  >
    {#if !inline}
      <img
        {src}
        alt=""
        {width}
        {height}
        class:settling={drawn !== src}
        onload={(event) => {
          drawn = src;
          const picture = event.currentTarget as HTMLImageElement;
          ondrawn?.({ width: picture.naturalWidth, height: picture.naturalHeight, inline: false });
        }}
      />
    {/if}
  </div>
  <BoardOverlay
    {frame}
    {host}
    drawn={inline ? drawn : undefined}
    {nameAt}
    {seatAt}
    {tip}
    {pin}
    {onhover}
    {onpick}
    {lens}
  />
</div>

<style>
  .frame { position: relative; }
  .board, img { transition: opacity 0.15s ease-out; }
  img { display: block; width: 100%; height: auto; }
  .settling { opacity: 0.35; }
  @media (prefers-reduced-motion: reduce) {
    .board, img { transition: none; }
  }
  @media print {
    .settling { opacity: 1; }
    /* A drawing in the page is not a picture to a printer: Firefox cuts it
       through a palace where the sheet ends. */
    .frame { break-inside: avoid; }
  }
</style>
