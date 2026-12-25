<script lang="ts">
  import type { MessageKey, Translator } from '@shipan/i18n';
  import { snow, toggleSnow } from '$lib/rain.svelte';

  let { t }: { t: Translator } = $props();

  const name = (on: boolean): string => t(`snow.${on ? 'on' : 'off'}` as MessageKey);

  /** Six arms and all of them barbed: with fewer barbs it reads as an x. */
  const ARMS = [0, 60, 120, 180, 240, 300];
</script>

<!--
  A flake that is drawn, and not 雪.

  `docs/i18n.md` allows one glyph to stand as a mark, the rain's beside this,
  and says a second would drop the rule rather than bound it.
-->
<button
  type="button"
  onclick={toggleSnow}
  data-on={snow.on}
  aria-label={t('snow.switch', { current: name(snow.on), next: name(!snow.on) })}
  title="{t('snow.label')}: {name(snow.on)}"
>
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {#each ARMS as turn (turn)}
      <path d="M12 12V2M9.6 3.6 12 6l2.4-2.4" transform="rotate({turn} 12 12)" />
    {/each}
  </svg>
</button>

<style>
  /* The appearance button's metrics, as the rain's are, but for the drawing: it
     is larger by what the padding gives up, since the barbs need the room. */
  button {
    display: inline-flex;
    padding: 0.175rem;
    border: 0;
    background: none;
    color: var(--faint);
    cursor: pointer;
    line-height: 0;
  }
  button:hover, button:focus-visible { color: var(--ink); background: none; }
  button[data-on='true'] { color: var(--ink); }
  svg {
    width: 1.3rem;
    height: 1.3rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
