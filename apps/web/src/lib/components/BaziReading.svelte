<!--
  The four pillars read out: the day master, the pillars at a glance, the same
  four in a table with what each one carries, the stems their branches conceal
  with the god each of those is, and the decades where a direction was given.

  The last of the four boards to get a component of its own, and it got one for
  the reason the other three had theirs: the consultation shows what it is about
  to hand over. 八字 was here first, as the substrate a chart is cast from, and
  nothing had ever asked it to appear anywhere but its own section — so the
  markup lived in that page. Two copies of a table this size is two things to
  keep in step, and the pillars are the one board where a column drifting apart
  would be hard to see: every cell of it is a name.

  What it deliberately does **not** hold is the calendar the pillars were cast
  from. That is `CalendarAndAlmanac`, and it belongs beside this rather than
  inside it — the section shows it in full, and the consultation has its own
  reasons about what stands under a board it is handing over.
-->
<script lang="ts">
  import { glyph } from '$lib/glyph';
  import type { MessageKey, Translator } from '@shipan/i18n';
  // Types only. A value import would drag the ephemerides and a native module
  // into the browser bundle — the rule `TaiyiReading` states for all four.
  import type { Bazi, ElementCount, Ganzhi } from '@shipan/core';

  /**
   * `side` is this reading's share of what a sheet sets beside the pillars'
   * plate, and nothing else of it: `.facts` in `app.css`.
   */
  let { bazi, t, side = false }: { bazi: Bazi; t: Translator; side?: boolean } = $props();

  const say = (pair: Ganzhi): string =>
    `${t(`label.stem.${pair.stem.id}` as MessageKey)} · ${t(`label.branch.${pair.branch.id}` as MessageKey)}`;

  // All five, zeroes included, in the order `formatBazi` prints them: the
  // count exists to show what is absent as much as what abounds.
  const elements = ['mu', 'huo', 'tu', 'jin', 'shui'] as const;
  const counted = (distribution: ElementCount): string =>
    elements
      .map((element) => `${t(`label.element.${element}` as MessageKey)} ${distribution[element]}`)
      .join(' · ');

  const governor = $derived(
    (bazi.siling.governor.stem
      ? `label.stem.${bazi.siling.governor.id}`
      : `label.siling.${bazi.siling.governor.id}`) as MessageKey,
  );
  const governs = $derived.by(() => {
    const { day, from, to, jie } = bazi.siling;
    const said = { day, from, term: `${t(`label.term.${jie.term.id}` as MessageKey)} ${glyph(jie.term)}` };
    return to === null ? t('cli.value.silingLast', said) : t('cli.value.siling', { ...said, to });
  });
</script>

{#snippet theMaster()}
  <p class="master" class:on-side={!side}>
    {t('cli.field.dayMaster')}: {t(`label.stem.${bazi.dayMaster.id}` as MessageKey)}
    <span class="glyph">{glyph(bazi.dayMaster)}</span>
  </p>
{/snippet}

{#if side}
  {@render theMaster()}
  <!-- One to a line, where the five are compared down a column. -->
  <div>
    <p class="count">{t('cli.field.distribution')}</p>
    <ul class="phases">
      {#each elements as element (element)}
        <li><span>{t(`label.element.${element}` as MessageKey)}</span> <span>{bazi.distribution[element]}</span></li>
      {/each}
    </ul>
  </div>
{:else}

<!--
  The reading as one block, at the page's own measure.

  `.reading` is that measure and the dressing of the tables in it, said once in
  `app.css` for the components that read a board out. The plate above is centred
  at a board's measure, as the other boards are; what is read off it runs from
  one wall of the page to the other, which is where the form above and the
  schools under it already stood.
-->
<div class="reading">
  {@render theMaster()}

  <p class="master on-side">{t('cli.field.distribution')}: {counted(bazi.distribution)}</p>

  <!-- Five columns that do not break: on a narrow screen it is the table that
       scrolls, not the page.

       Every cell here is a name, and every name carries its reading under it —
       the way the pair always did and the way `formatBazi` says all four. The
       god and the stage used to arrive as a gloss with no glyph, which is the
       half of the rule that does not stand on its own: a reader who cannot look
       up 傷官 shāngguān cannot check a word this page is asking them to trust. -->
  <div class="scroller">
    <table>
      <thead>
        <tr>
          <th scope="col"></th>
          <th scope="col">{t('cli.column.pillar')}</th>
          <th scope="col">{t('cli.column.god')}</th>
          <th scope="col">{t('cli.column.stage')}</th>
          <th scope="col">{t('cli.column.nayin')}</th>
        </tr>
      </thead>
      <tbody>
        {#each bazi.pillars as pillar}
          <tr>
            <th scope="row">{t(`cli.column.${pillar.position}` as MessageKey)}</th>
            <td>
              <span>{say(pillar.ganzhi)}</span>
              <span class="glyph">{glyph(pillar.ganzhi)}</span>
            </td>
            <td>
              {#if pillar.stemGod}
                <span>{t(`label.god.${pillar.stemGod.id}` as MessageKey)}</span>
                <span class="glyph">{glyph(pillar.stemGod)}</span>
              {:else}—{/if}
            </td>
            <td>
              <span>{t(`label.stage.${pillar.stage.id}` as MessageKey)}</span>
              <span class="glyph">{glyph(pillar.stage)}</span>
            </td>
            <!-- 納音, computed for every pillar and shown until now against a
                 年命 alone. Its phase stands for the gloss it has none of: the
                 last character of 天上火 *is* the phase, and that is precisely
                 what this page's reader cannot see. -->
            <td>
              <span>{t(`label.element.${pillar.nayin.element}` as MessageKey)}</span>
              <span class="glyph">{glyph(pillar.nayin)}</span>
            </td>
          </tr>
          <!-- 人元司令, under the one pillar it is read off. -->
          {#if pillar.position === 'month'}
            <tr class="siling">
              <th scope="row">{t('cli.field.siling')}</th>
              <td colspan="4">
                <span>{t(governor)}</span>
                <span class="glyph">{glyph(bazi.siling.governor)}</span>
                <span class="days">{governs}</span>
              </td>
            </tr>
          {/if}
        {/each}
      </tbody>
    </table>
  </div>

  <!--
    藏干, with the god each concealed stem is.

    Out of the table above and into one of its own, exactly as `formatBazi`
    puts it: three stems to a pillar do not fit a cell, and the cell they were
    crammed into showed the stems with no gods at all — so the page said four
    relations where the engine had computed eleven, and the largest half of
    what a set of pillars holds was on no surface anywhere.
  -->
  <section class="whole">
  <h2>{t('cli.column.hidden')} <small>{t('cli.value.byWeight')}</small></h2>
  <div class="scroller">
    <table class="hidden">
      <thead>
        <tr>
          <th scope="col"></th>
          <th scope="col">{t('cli.column.stem')}</th>
          <th scope="col">{t('cli.column.god')}</th>
        </tr>
      </thead>
      <!-- A tbody to the pillar, so the position is one header spanning its
           group rather than a word repeated beside three different stems. -->
      {#each bazi.pillars as pillar}
        <tbody>
          {#each pillar.hidden as hidden, rank}
            <tr>
              {#if rank === 0}
                <th scope="rowgroup" rowspan={pillar.hidden.length}>
                  {t(`cli.column.${pillar.position}` as MessageKey)}
                </th>
              {/if}
              <td>
                <span>{t(`label.stem.${hidden.stem.stem.id}` as MessageKey)}</span>
                <span class="glyph">{glyph(hidden.stem.stem)}</span>
              </td>
              <td>
                <span>{t(`label.god.${hidden.god.id}` as MessageKey)}</span>
                <span class="glyph">{glyph(hidden.god)}</span>
              </td>
            </tr>
          {/each}
        </tbody>
      {/each}
    </table>
  </div>
  </section>

  {#if bazi.luck}
    <section class="whole">
    <h2>{t('cli.heading.luck')}</h2>
    <ul class="cycles">
      {#each bazi.luck.cycles as cycle}
        <!-- The pair as the table above has it: the words, and under them the
             glyphs and their reading. -->
        <li>
          <small>{cycle.startAge}</small>
          <span>
            {say(cycle.ganzhi)}
            <span class="glyph">{glyph(cycle.ganzhi)}</span>
          </span>
        </li>
      {/each}
    </ul>
    </section>
  {:else}
    <!-- Not `cli.error.genderRequired`: that one names `--gender`, which is a
         flag nobody reading a web page has. -->
    <p class="note">{t('form.needed.gender')}</p>
  {/if}
</div>
{/if}

<style>
  /* The order is the whole of what ranks the concealed stems, so it is said
     where they are and not in a note underneath. */
  h2 small { color: var(--faint); font-weight: 400; margin-left: 0.4rem; }
  /* Every cell here holds one name, and none of them wraps.
     That is also what keeps the table from being squeezed under what is in it:
     a cell that cannot wrap is as narrow as it is wide, so the table's own
     floor is already its content. What slides on a narrow screen is the frame
     around it — `.scroller`, on screen and unpicked on paper, in `app.css`,
     where the rest of the dressing is too. */
  th, td { white-space: nowrap; }
  .glyph { display: block; color: var(--faint); font-size: 0.8em; }
  .siling .glyph { display: inline; margin-inline: 0.35rem 0.8rem; }
  .siling .days { white-space: normal; color: var(--faint); }
  .siling th { font-weight: 400; }
  .master { margin: 0 0 1rem; }
  .phases { list-style: none; padding: 0; }
  .phases li { display: grid; grid-template-columns: 5rem auto; justify-content: start; font-variant-numeric: tabular-nums; }
  .cycles {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
    gap: 0.3rem 1rem;
  }
  .cycles li { display: flex; align-items: baseline; }
  /* A heading goes to the next sheet with what it heads: Firefox ignores
     `break-after: avoid`. */
  @media print {
    .whole { break-inside: avoid; }
    /* A name and its reading on one line: the table is half as tall, and
       stands under the pillars it reads. */
    .hidden .glyph { display: inline; margin-inline-start: 0.35rem; }
  }
  .cycles small { color: var(--faint); margin-right: 0.4rem; min-inline-size: 2ch; text-align: end; }
</style>
