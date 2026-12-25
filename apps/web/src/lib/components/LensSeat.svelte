<!--
  What stands in the seat being read, in the column beside the board.

  The drawing of a crowded seat can afford the word for one of its names, and
  the table that says them all is a page away from it. This says the seat whole
  where the board is still in view, since a seat is read against the others.
  It stands last in the column, so nothing moves as one seat gives way to
  another. In one column it stands first, directly under the board: under the
  circle and the controls it would be off a telephone's screen.

  A name with a phase starts the lens from it, and is underlined; the others
  are text. Nothing here is the table's replacement, which is what is printed.
-->
<script lang="ts">
  import type { Translator } from '@shipan/i18n';
  import type { HeldLens } from '$lib/held-lens.svelte';
  import type { SaidName } from '$lib/lens-words';
  import { glyph } from '$lib/glyph';
  import { spotOfKey } from '$lib/lens';
  import type { MessageKey } from '@shipan/i18n';
  import LensStroke from './LensStroke.svelte';

  let { t, held }: { t: Translator; held: HeldLens } = $props();

  const seat = $derived(held.state.open ?? '');

  /**
   * What this palace is joined to, kind by kind, a palace or a name in one: what the lines on the board
   * say, for whoever does not see them, and the key to their strokes.
   */
  const joined = $derived(
    [...new Set(held.view.links.map((link) => link.relation))].map((relation) => ({
      relation,
      name: held.lens?.names.relations[relation] as { hanzi: string; pinyin: string },
      ends: held.view.links
        .filter((link) => link.relation === relation)
        .map((link) => {
          const to = spotOfKey(link.to);
          if (!held.lens?.phased.includes(to.layer)) return held.seatName(to.seat);
          return t('lens.at', { layer: held.nameAt(to.seat, to.layer, to.id) ?? '', where: held.seatPlace(to.seat, to.layer) });
        }),
    })),
  );
</script>

{#snippet said(one: SaidName)}
  {one.word}{#if one.glyph}{' '}<span class="glyph">{one.glyph}</span>{/if}
{/snippet}

<!-- Always there, so that what opens in it is announced. -->
<div class="seat" class:closed={!held.opened} aria-live="polite">
  {#if held.opened}
    {@const opened = held.opened}
    <p class="name">{@render said(opened.name)} <span class="glyph">· {opened.ground}</span></p>
    {#if opened.role}<p>{@render said(opened.role)}</p>{/if}
    {#if opened.names.length > 0}
      <ul>
        {#each opened.names as one (`${one.layer}:${one.id}`)}
          <li>
            {#if held.starts(seat, one.layer, one.id)}
              <button type="button" class="start" onclick={() => held.start(seat, one.layer, one.id)}>{@render said(one)}</button>
            {:else}
              {@render said(one)}
            {/if}
            {#each one.notes as note, index (index)}
              {' '}<span class="note">· {@render said(note)}</span>
            {/each}
          </li>
        {/each}
      </ul>
    {:else}
      <p class="hint">{opened.empty}</p>
    {/if}
    {#if opened.lines.length > 0}
      <p class="lines">
        {#each opened.lines as line, index (index)}{#if index > 0}{' · '}{/if}{@render said(line)}{/each}
      </p>
    {/if}
    {#each joined as { relation, name, ends } (relation)}
      <p class="joined">
        <LensStroke {relation} />
        {t(`label.relation.${relation}` as MessageKey)} <span class="glyph">{glyph(name)}</span>:
        {#each ends as end, index (end)}{#if index > 0}{', '}{/if}<span class="end">{end}</span>{/each}
      </p>
    {/each}
    {#if opened.names.some((one) => held.starts(seat, one.layer, one.id))}
      <p class="hint">{t('lens.seat.pick')}</p>
    {/if}
    <div>
      <button type="button" class="act" onclick={held.compare}>{t('lens.seat.compare')}</button>
    </div>
  {/if}
</div>

<style>
  .seat {
    display: grid;
    gap: 0.5rem;
    font-size: 0.9rem;
    border-block-start: 1px solid var(--rule);
    padding-block-start: 0.8rem;
  }
  /* Out of the flow while it is empty, so that it takes no gap. */
  .closed { position: absolute; border: 0; padding: 0; }
  p { margin: 0; }
  .name { font-size: 1rem; }
  .glyph { color: var(--faint); font-size: 0.85em; }
  .note .glyph { white-space: nowrap; }
  .end { display: inline-block; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.12rem; }
  li { line-height: 1.35; }
  .note, .hint, .lines { color: var(--faint); font-size: 0.88em; }
  button { font: inherit; background: none; color: var(--ink); cursor: pointer; }
  .start {
    padding: 0;
    border: 0;
    text-align: start;
    text-decoration: underline;
    text-decoration-color: var(--faint);
    text-decoration-thickness: 1px;
    text-underline-offset: 0.2em;
  }
  .start:hover, .start:focus-visible { text-decoration-color: currentColor; }
  .act {
    font-size: 0.85rem;
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--edge, currentColor);
    border-radius: 999px;
  }
  /* One column: directly under the board. The complement of the two-column
     bench in `app.css`. */
  @media not all and (min-width: 64rem) and (orientation: landscape) {
    .seat { order: -1; }
    .seat:not(.closed) { border-block-start: 0; padding-block-start: 0; }
  }
  @media print { .seat { display: none; } }
</style>
