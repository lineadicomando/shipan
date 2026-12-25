<script lang="ts">
  import type { MessageKey, Translator } from '@shipan/i18n';
  import { snow, toggleSnow } from '$lib/rain.svelte';

  let { t }: { t: Translator } = $props();

  const name = (on: boolean): string => t(`snow.${on ? 'on' : 'off'}` as MessageKey);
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
    <path
      d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</button>

<style>
  /* The appearance button's metrics, as the rain's are. */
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
  svg { width: 1.15rem; height: 1.15rem; }
</style>
