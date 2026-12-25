<!--
  The four pillars as a board that answers a pointer: `PillarPlate` with a lens
  laid over it.

  The plate is a grid of the page's own type and not a drawing, so it is said
  aloud as it stands, and there is nothing to fetch. It carries the marks a
  drawing carries, and `BoardOverlay` reads them as it does there.
-->
<script lang="ts">
  import type { Bazi } from '@shipan/core';
  import type { Translator } from '@shipan/i18n';
  import type { BoardHold } from '$lib/held-lens.svelte';
  import { spotOfKey, type SpotKey } from '$lib/lens';
  import BoardOverlay from './BoardOverlay.svelte';
  import PillarPlate from './PillarPlate.svelte';

  let { pillars, t, held }: { pillars: Bazi['pillars']; t: Translator; held: BoardHold } = $props();

  let frame: HTMLDivElement | undefined = $state();

  /** The name itself and not its cell: two cells touch, and an arrow between them would have no length. */
  function nameAt(key: SpotKey): Element | null {
    const { seat, layer, id } = spotOfKey(key);
    return frame?.querySelector(`[data-seat="${seat}"][data-layer="${layer}"]${id ? `[data-id="${id}"]` : ''} .pair`) ?? null;
  }
</script>

<!-- `screen` is what a press may land on without putting the lens away (`HeldLens`). -->
<div class="held screen" bind:this={frame}>
  <PillarPlate {pillars} {t} lens={held.view} />
  <BoardOverlay
    {frame}
    host={frame}
    drawn={pillars}
    {nameAt}
    seatAt={() => null}
    tip={held.tip}
    onpick={held.pick}
    lens={held.view}
  />
</div>

<style>
  .held { position: relative; }
  /* The hand a link has, as over the names of a drawing: one is pressed to lay the lens. */
  .held :global([data-layer]) { cursor: pointer; }
</style>
