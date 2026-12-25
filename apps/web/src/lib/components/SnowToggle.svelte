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
      <path d="M12 12V2.8M9.7 4.1 12 6.4l2.3-2.3" transform="rotate({turn} 12 12)" />
    {/each}
  </svg>
</button>

<style>
  /* The appearance button's metrics, as the rain's are, and the flake is drawn as
     tall as that circle, stroke included: the three stand as one row. */
  button {
    display: inline-flex;
    padding: 0.25rem;
    border: 0;
    background: none;
    color: var(--faint);
    cursor: pointer;
    line-height: 0;
  }
  button:hover, button:focus-visible { color: var(--ink); background: none; }
  button[data-on='true'] { color: var(--ink); }
  svg {
    width: 1.15rem;
    height: 1.15rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.35;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
