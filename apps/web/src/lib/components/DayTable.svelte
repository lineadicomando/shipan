<script lang="ts">
  import { glyph } from '$lib/glyph';
  import type { MessageKey, Translator } from '@shipan/i18n';
  import type { ScannedDay } from '$lib/moment';
  import { isPlainClick } from '$lib/navigation';

  /**
   * The days a scan of 奇門's boards of the day answered with, as `MomentTable`
   * is to the hours.
   *
   * The date leads and the two ends stand after it: a day of the sixty opens the
   * evening before the date it is known by, and a day a solstice falls in is two
   * rows. Rows are named by `at`, an instant inside the run, so that the board
   * behind a row and the entry of the shortlist are both of that date.
   */
  let {
    days,
    t,
    href,
    picked = '',
    onpick,
    keeping,
    onkeep,
  }: {
    days: readonly ScannedDay[];
    t: Translator;
    /** Where the whole board for a row lives. */
    href: (at: string) => string;
    /** The row whose board is on screen, by its `at`, to the minute. */
    picked?: string;
    /** Choosing a row without leaving the page: see `isPlainClick`. */
    onpick: (at: string) => void;
    keeping: (at: string, palace: string) => boolean;
    onkeep: (at: string, palace: string) => void;
  } = $props();

  const gloss = (prefix: string, id: string): string => t(`label.${prefix}.${id}` as MessageKey);

  // Read as UTC and formatted as UTC, as in `MomentTable`: a calendar date has
  // no instant in it to be shifted.
  const dayFormat = $derived(
    new Intl.DateTimeFormat(t.locale, {
      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
    }),
  );
  const shortFormat = $derived(
    new Intl.DateTimeFormat(t.locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }),
  );
  const said = (format: Intl.DateTimeFormat, iso: string): string =>
    format.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
  const ends = (iso: string): string => `${said(shortFormat, iso)} · ${iso.slice(11, 16)}`;

  const isPicked = (at: string): boolean => picked !== '' && at.slice(0, 16) === picked;

  function choose(event: MouseEvent, at: string): void {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    onpick(at);
  }
</script>

<table>
  <thead>
    <tr>
      <th>{t('cli.column.day')}</th>
      <th>{t('cli.column.pillar')}</th>
      <th>{t('form.from')}</th>
      <th>{t('form.to')}</th>
      <th>{t('cli.column.palace')}</th>
      <th>{t('cli.column.gate')}</th>
      <th>{t('cli.column.star')}</th>
      <th class="act">{t('form.keep')}</th>
      <th class="act"><span class="hidden">{t('form.showPlate')}</span></th>
    </tr>
  </thead>
  <tbody>
    {#each days as day (day.start)}
      {#each day.palaces as cell, index (cell.palace.number)}
        <tr class:picked={isPicked(day.at)}>
          {#if index === 0}
            <th scope="row" rowspan={day.palaces.length}>{said(dayFormat, day.at)}</th>
            <td rowspan={day.palaces.length}>
              <span>{gloss('stem', day.day.stem.id)} · {gloss('branch', day.day.branch.id)}</span>
              <span class="glyph">{glyph(day.day)}</span>
            </td>
            <td rowspan={day.palaces.length}>{ends(day.start)}</td>
            <td rowspan={day.palaces.length}>{ends(day.end)}</td>
          {/if}
          <td>
            <span>{cell.palace.number} {gloss('palace', cell.palace.id)}</span>
            <span class="glyph">{glyph(cell.palace)}</span>
          </td>
          <td>
            {#if cell.gate}
              <span>{gloss('gate', cell.gate.id)}</span>
              <span class="glyph">{glyph(cell.gate)}</span>
            {:else}{t('cli.none')}{/if}
          </td>
          <td>
            <span>{gloss('dayStar', cell.star.id)}</span>
            <span class="glyph">{glyph(cell.star)}</span>
          </td>
          <td class="act">
            <input
              type="checkbox"
              aria-label={t('form.keepMoment', {
                hour: said(dayFormat, day.at),
                palace: gloss('palace', cell.palace.id),
              })}
              checked={keeping(day.at, cell.palace.id)}
              onchange={() => onkeep(day.at, cell.palace.id)}
            />
          </td>
          {#if index === 0}
            <td class="act" rowspan={day.palaces.length}>
              <a
                href={href(day.at)}
                aria-current={isPicked(day.at) ? 'true' : undefined}
                onclick={(event) => choose(event, day.at)}
              >
                {t('form.showPlate')}
              </a>
            </td>
          {/if}
        </tr>
      {/each}
    {/each}
  </tbody>
</table>

<style>
  /* Dressed as `MomentTable`, where the reasons are: the width its content
     asks for inside a frame that scrolls, and the heads that stay in view. */
  table { width: 100%; min-width: max-content; border-collapse: collapse; }
  th, td { text-align: left; padding: 0.35rem 0.5rem; border-bottom: 1px solid var(--rule); vertical-align: baseline; }
  tbody th { font-weight: 400; white-space: nowrap; }
  td span:first-child { display: block; }
  .glyph { display: block; color: var(--faint); font-size: 0.8em; }
  a { color: var(--faint); font-size: 0.85em; }
  input { padding: 0; margin: 0; }
  thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: var(--ground);
    color: var(--faint);
    font-weight: 400;
    font-size: 0.85em;
    border-bottom: 0;
    box-shadow: inset 0 -1px 0 var(--rule);
  }
  thead th:first-child { left: 0; z-index: 3; }
  tbody th { position: sticky; left: 0; z-index: 1; background: var(--ground); }
  .picked th, .picked td { background: var(--tint); }
  .picked th:first-child { box-shadow: inset 2px 0 0 var(--ink); }
  .hidden { display: block; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

  /* On paper there is nothing to press and nothing to scroll: the box to keep
     an hour and the link to its board go, no cell is stuck over another, and
     the table is as wide as its sheet. */
  @media print {
    .act { display: none; }
    table { min-width: 0; font-size: 0.75rem; }
    th, td { padding: 0.2rem 0.4rem; }
    tr { break-inside: avoid; }
    thead th, tbody th { position: static; }
    .picked th, .picked td { background: none; }
    .picked th:first-child { box-shadow: none; }
  }
</style>
