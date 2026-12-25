<!--
  Two palaces, and how what stands in one stands to what stands in the other.

  A table, because it is every name the reader pressed in one palace against
  every name pressed in the other, and nothing until one is pressed in each:
  five by five at most, which as lines over the board would be a web
  and as a grid is read in one look. The rows are the lower-numbered palace's
  and the columns the other's — Luoshu order, never the order they were
  pressed in — and each cell is a flow: → from the row to the column, ← the
  other way. So each relation is said once and both ways round, and neither
  palace is made the reader's (`pairTable` in `$lib/lens`).

  Each cell carries its relation as a sentence for a screen reader, since an
  arrow is a shape: «Fire yang 丙 bǐng generates Earth yang 戊 wù».

  Off paper, with the rest of the lens.
-->
<script lang="ts">
  import type { MessageKey, Translator } from '@shipan/i18n';
  import type { Lens, RelationId } from '@shipan/core';
  import { glyph } from '$lib/glyph';
  import { pairTable, spotOfKey, type LensState, type LensView, type SpotKey } from '$lib/lens';

  let {
    t,
    lens,
    view,
    state,
    nameAt,
    seatName,
    seatPlace,
  }: {
    t: Translator;
    lens: Lens;
    view: LensView;
    /** The lens, for the names pressed inside the pair. */
    state: LensState;
    nameAt: (seat: string, layer: string, id?: string) => string | undefined;
    /** A seat in words, as the heading says it. */
    seatName: (seat: string) => string;
    /** Where a name stands, in words, as a row or a column is headed: «palace 9». */
    seatPlace: (seat: string, layer?: string) => string;
  } = $props();

  const seats = $derived(view.seats);
  const cells = $derived(pairTable(lens, state));
  // The names compared, each a row or a column, in the order the table gives them.
  const rows = $derived([...new Set(cells.map((cell) => cell.row))]);
  const columns = $derived([...new Set(cells.map((cell) => cell.column))]);
  const cellOf = (row: SpotKey, column: SpotKey) => cells.find((cell) => cell.row === row && cell.column === column);

  const layerWord = (key: SpotKey): string => t(`label.register.${lens.board}.${spotOfKey(key).layer}` as MessageKey);
  /** A name compared, in words, from where it stands. */
  const named = (key: SpotKey): string => {
    const { seat, layer, id } = spotOfKey(key);
    return nameAt(seat, layer, id) ?? '';
  };

  /** The relations that are not a cell: the board's own links, where they were drawn. */
  const others = $derived(view.links.filter((link) => lens.linkIds.includes(link.relation)));
  const said = (relation: RelationId | string) => lens.names.relations[relation] as { hanzi: string; pinyin: string };
</script>

<div class="pair" aria-live="polite">
  {#if seats.length === 2 && cells.length > 0}
    {@const [a, b] = seats as [string, string]}
    <p class="heading">{t('lens.pair.heading', { a: seatName(a), b: seatName(b) })}</p>
    <div class="scroller">
      <table>
        <thead>
          <tr>
            <td></td>
            {#each columns as column (column)}
              <th scope="col">
                <span>{layerWord(column)} · {seatPlace(b, spotOfKey(column).layer)}</span>
                <span class="glyph">{named(column)}</span>
              </th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each rows as row (row)}
            <tr>
              <th scope="row">
                <span>{layerWord(row)} · {seatPlace(a, spotOfKey(row).layer)}</span>
                <span class="glyph">{named(row)}</span>
              </th>
              {#each columns as column (column)}
                {@const cell = cellOf(row, column)}
                {@const one = named(row)}
                {@const other = named(column)}
                <td
                  aria-label={cell
                    ? cell.way === 'in'
                      ? t(`lens.flow.${cell.relation}.said` as MessageKey, { from: other, to: one })
                      : t(`lens.flow.${cell.relation}.said` as MessageKey, { from: one, to: other })
                    : undefined}
                >
                  {#if cell}
                    <span aria-hidden="true">
                      {cell.way === 'out' ? '→' : cell.way === 'in' ? '←' : '='}
                      {t(`lens.flow.${cell.relation}` as MessageKey)}
                    </span>
                  {/if}
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <p class="caption">{t('lens.pair.caption')}</p>
    {#if others.length > 0}
      <ul>
        {#each others as link, index (index)}
          {@const from = spotOfKey(link.from)}
          {@const to = spotOfKey(link.to)}
          <li>
            {#if link.way}
              {t(`lens.flow.${link.relation}.said` as MessageKey, { from: named(link.from), to: named(link.to) })}
            {:else}
              {nameAt(from.seat, from.layer, from.id)} · {nameAt(to.seat, to.layer, to.id)}:
              {t(`label.relation.${link.relation}` as MessageKey)}
            {/if}
            <span class="glyph">{glyph(said(link.relation))}</span>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</div>

<style>
  .pair { font-size: 0.9rem; }
  .heading { margin: 0.5rem 0 0.3rem; }
  .scroller { overflow-x: auto; }
  table { border-collapse: collapse; min-inline-size: max-content; }
  th, td { padding: 0.25rem 0.5rem; text-align: start; vertical-align: top; border-block-end: 1px solid var(--rule, currentColor); }
  th span { display: block; }
  .glyph { color: var(--faint); font-size: 0.85em; }
  .caption { margin: 0.3rem 0 0; color: var(--faint); }
  ul { margin: 0.4rem 0 0; padding-inline-start: 1.1rem; }
  @media print { .pair { display: none; } }
</style>
