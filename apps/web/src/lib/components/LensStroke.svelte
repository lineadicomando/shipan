<!--
  A relation as the lens draws it, small, beside its name: the key to the arrows
  in the panel, and the lines said in words with a palace being read.
-->
<script lang="ts">
  import type { ShownRelation } from '$lib/lens';
  import { colourOf, dashOf, doubled } from './LensLinks.svelte';

  let { relation, directed = false }: { relation: ShownRelation; directed?: boolean } = $props();
</script>

<svg width="44" height="10" aria-hidden="true" style:color={colourOf(relation)}>
  {#if doubled(relation)}
    <line x1="2" y1="3.5" x2="36" y2="3.5" stroke-dasharray={dashOf(relation)} />
    <line x1="2" y1="6.5" x2="36" y2="6.5" stroke-dasharray={dashOf(relation)} />
  {:else}
    <line x1="2" y1="5" x2="36" y2="5" stroke-dasharray={dashOf(relation)} />
  {/if}
  {#if relation === 'wosheng' || relation === 'woke' || directed}<path d="M 36 1 L 43 5 L 36 9 Z" />{/if}
  {#if relation === 'shengwo' || relation === 'kewo'}<path d="M 9 1 L 2 5 L 9 9 Z" />{/if}
</svg>

<style>
  svg { vertical-align: middle; }
  line { stroke: currentColor; stroke-width: 1.8; }
  path { fill: currentColor; }
</style>
