<!--
  Which of a page's two boards the lens is on, and the way to move it.

  A press on either board moves it as well; this says where it is, and is the
  way over for a reader on the keyboard. At the head of the column, over the
  circle, where nothing that grows below can move it.
-->
<script lang="ts">
  import type { MessageKey, Translator } from '@shipan/i18n';
  import type { HeldLens } from '$lib/held-lens.svelte';

  let { t, held, first, second }: { t: Translator; held: HeldLens; first: MessageKey; second: MessageKey } = $props();
</script>

<div class="boards" role="group" aria-label={t('lens.on')}>
  <span class="lead">{t('lens.on')}</span>
  <button type="button" aria-pressed={!held.onBeside} onclick={() => held.turn(false)}>{t(first)}</button>
  <button type="button" aria-pressed={held.onBeside} onclick={() => held.turn(true)}>{t(second)}</button>
</div>

<style>
  .boards { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; font-size: 0.9rem; }
  .lead { margin-inline-end: 0.35rem; }
  button {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--edge, currentColor);
    border-radius: 999px;
    background: none;
    color: var(--ink);
    cursor: pointer;
  }
  button[aria-pressed='true'] { background: var(--ink); color: var(--ground); }
  @media print { .boards { display: none; } }
</style>
