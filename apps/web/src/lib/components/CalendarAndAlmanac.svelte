<!--
  What stands under a board, and what stands beside it.

  Two groups, named apart, because they are two relations and not one list.
  The **calendar** is what the chart was cast *from*: the term decides the ju,
  the jie opens the month the pillars are read by. The **almanac** is the page
  the chart was read *against* — no part of the board, answering nothing, the
  same page for everybody who opens it on that date.

  They used to be neither. The calendar was absent from the page altogether,
  and the almanac was a run of glyphs under the pillars with nothing to say
  which layer it belonged to — so a reader met 定 dìng beside 庚戌 and had no
  way to tell a second art from another field of the first. That is the exact
  mistake this project refuses everywhere else, and it was sitting in the
  markup.

  One component, used by both boards and by the pillars, because there were
  two copies of it and the copy that drifts is never the one being looked at.
-->
<script lang="ts">
  import type { MessageKey, Translator } from '@shipan/i18n';
  import type { Moment, YearGodSeat } from '@shipan/core';

  /**
   * The moment as data, not as a type: the client imports only types from
   * `core`, and what arrives here has crossed HTTP as JSON in any case.
   *
   * `almanac` is false in one place, the Four Pillars, and the reason is the
   * one this component was written to enforce rather than an exception to it.
   * The calendar belongs there more than it belongs here — the 節 is what the
   * month pillar turns at, so a birth three hours from 立秋 has a column that
   * hangs on it. The almanac does not: 曆注 is 擇日, a day weighed as the
   * occasion of an undertaking, and a birth is not an undertaking. Beside four
   * pillars read as a person it would be read as a remark about the person,
   * and three things make that certain rather than likely — 建除 is a function
   * of the month and day branches printed a hand's width above, 天德 月德 天馬
   * 劫煞 三合 六合 太陰 白虎 大耗 are all names the 八字 tradition also uses and
   * derives otherwise, and no source reads this page against a nativity. That
   * is the graft the natal Qi Men was made of. See `docs/history/` phase 15.
   */
  /**
   * `onSide` is whether a sheet has the calendar beside the pillars' plate, by
   * another copy of this, and leaves it out here.
   */
  let {
    moment,
    t,
    almanac = true,
    onSide = false,
  }: { moment: Moment | null; t: Translator; almanac?: boolean; onSide?: boolean } = $props();

  /**
   * Every field is guarded on its own, and the guard is not superstition.
   *
   * A chart is cached `private` for a day, so the first thing a field added to
   * the engine meets is an answer cast before it existed. One guard round the
   * whole block would throw the calendar away to protect a 神煞.
   */
  const page = $derived(almanac ? moment?.almanac : undefined);

  /** The palaces as a board seats them, the south at the top. */
  const SQUARE = [4, 9, 2, 3, 5, 7, 8, 1, 6];
</script>

{#snippet bearing(seat: YearGodSeat)}
  {#if seat.kind === 'branch'}
    {t(`label.branch.${seat.branch.id}` as MessageKey)}
  {:else if seat.kind === 'stem'}
    {t(`label.stem.${seat.stem.id}` as MessageKey)}
  {:else if seat.kind === 'trigram'}
    {t(`label.palace.${seat.trigram.id}` as MessageKey)}
  {:else if seat.kind === 'mountain'}
    {t(`label.palace.${seat.palace.id}` as MessageKey)}
    <span class="glyph">{seat.stem.hanzi} {seat.stem.pinyin}</span>
  {:else if seat.kind === 'branches'}
    {seat.branches.map((b) => t(`label.branch.${b.id}` as MessageKey)).join(', ')}
  {:else}
    {#each seat.seats as one, index}{#if index}{', '}{/if}{@render bearing(one)}{/each}
  {/if}
{/snippet}

<div class="beside" class:on-side={onSide && !page}>
  <!--
    The calendar: what the chart was cast from. The term is first because it is
    what the ju is counted from, and the jie beside it because that is the one
    the month pillar turns at — a reader who sees only «term» cannot tell which
    of the two moved their chart.

    Neither carries the instant it began. The CLI prints it and this does not:
    the moment arrives here as JSON, where a term is a Julian day and turning
    one into a local time needs the date library the client does not load. The
    first attempt printed the chart's own instant beside the jie instead, which
    is not a mistake a reader could have caught — it is a plausible number in
    the right place.
  -->
  <section class:on-side={onSide}>
    <h3>{t('web.calendar.heading')}</h3>
    <dl>
      {#if moment?.solarTerm}
        <dt>{t('cli.field.term')}</dt>
        <dd>
          <span class="glyph">{moment.solarTerm.term.hanzi} {moment.solarTerm.term.pinyin}</span>
          {t(`label.term.${moment.solarTerm.term.id}` as MessageKey)}
        </dd>
      {/if}
      {#if moment?.jie}
        <dt>{t('cli.field.jie')}</dt>
        <dd>
          <span class="glyph">{moment.jie.term.hanzi} {moment.jie.term.pinyin}</span>
          {t(`label.term.${moment.jie.term.id}` as MessageKey)}
        </dd>
      {/if}
      {#if moment?.lunar}
        <dt>{t('cli.field.lunar')}</dt>
        <dd>
          {moment.lunar.year} ·
          {#if moment.lunar.leap}{t('cli.value.leapMonth')}{/if}
          {moment.lunar.month}/{moment.lunar.day}
        </dd>
      {/if}
    </dl>
  </section>

  <!--
    The almanac: the page the board was read against, and never a field of it.
    Its own ganzhi is printed beside the officer because the page's day need
    not be the chart's — it turns on 120°E and on the date, where the pillars
    turn on the zone and the hour, so in the 子 hours and before a 節 strikes
    the two differ and each is right about a different question.
  -->
  {#if page}
    <section>
      <div>
        <h3>
          {t('web.almanac.heading')}
          <span class="glyph">曆注 lìzhù</span>
        </h3>
        <dl>
          <dt>{t('cli.field.jianchu')}</dt>
          <dd>
            <span class="glyph">{page.officer.hanzi} {page.officer.pinyin}</span>
            {t(`label.officer.${page.officer.id}` as MessageKey)}
            · <span class="glyph">{page.day.hanzi}</span>
            {#if page.doubled}<span class="note">({t('cli.value.jianchuDoubled')})</span>{/if}
          </dd>

          <dt>{t('cli.field.lodge')}</dt>
          <dd>
            <span class="glyph">{page.lodge.hanzi}{page.lodge.planet.hanzi} {page.lodge.pinyin}</span>
            {t(`label.lodge.${page.lodge.id}` as MessageKey)}
          </dd>

          <dt>{t('cli.field.dayGod')}</dt>
          <dd>
            <span class="glyph">{page.god.hanzi} {page.god.pinyin}</span>
            {t(`label.daygod.${page.god.id}` as MessageKey)}
            <span class="glyph">{page.god.valence.hanzi}</span>
          </dd>

          {#if page.monthGods}
            <dt>{t('cli.field.monthGods')}</dt>
            <dd>
              {#each page.monthGods as god}
                <span class="entry">
                  <span class="glyph" class:onday={god.onDay}>{god.hanzi}</span>
                  {god.seat
                    ? god.seat.kind === 'stem'
                      ? t(`label.stem.${god.seat.stem.id}` as MessageKey)
                      : t(`label.palace.${god.seat.trigram.id}` as MessageKey)
                    : t('cli.none')}
                </span>
              {/each}
            </dd>
          {/if}

          {#if page.shensha?.some((god) => god.onDay)}
            <dt>{t('cli.field.shensha')}</dt>
            <dd>
              {#each page.shensha.filter((god) => god.onDay) as god}
                <span class="entry">
                  <span class="glyph">{god.hanzi}</span>
                  {t(`label.shensha.${god.id}` as MessageKey)}
                  <span class="glyph">{god.valence.hanzi}</span>
                </span>
              {/each}
            </dd>
          {/if}

          {#if page.yearGods}
            <dt>{t('cli.field.yearGods')} <span class="glyph">{page.year.hanzi}</span></dt>
            <dd>
              {#each page.yearGods as god}
                <span class="entry">
                  <span class="glyph">{god.hanzi}</span>
                  {@render bearing(god.seat)}
                </span>
              {/each}
              <span class="bearing note">{t('cli.value.luohouApart')}</span>
            </dd>
          {/if}

          {#if page.monthBearings}
            <dt>{t('cli.field.monthBearings')}</dt>
            <dd>
              {#each page.monthBearings as bearing}
                <span class="bearing">
                  <span class="glyph">{bearing.hanzi} {bearing.pinyin}</span>
                  {t(`label.monthbearing.${bearing.id}` as MessageKey)}
                  · {t(`label.palace.${bearing.palace.id}` as MessageKey)}
                </span>
              {/each}
              <span class="bearing note">{t('cli.value.dayuejianSame')}</span>
            </dd>
          {/if}
        </dl>
      </div>
      {#if page.nineStars}
        <div class="squares">
          <div class="stars">
            {#each [
              { label: 'cli.field.yearStars', seats: page.nineStars.year },
              { label: 'cli.field.monthStars', seats: page.nineStars.month },
            ] as const as plate}
              <figure>
                <figcaption>{t(plate.label)} <span class="glyph">紫白 zǐbái</span></figcaption>
                <ul>
                  {#each SQUARE as number}
                    {@const seat = plate.seats.find((one) => one.palace.number === number)}
                    {#if seat}
                      <li>
                        <span class="where">{t(`label.palace.${seat.palace.id}` as MessageKey)}</span>
                        <span>{t(`label.ninestar.${seat.star.id}` as MessageKey)}</span>
                        <span class="glyph">{seat.star.hanzi} {seat.star.pinyin}</span>
                      </li>
                    {/if}
                  {/each}
                </ul>
              </figure>
            {/each}
          </div>
          <p class="note">{t('web.almanac.starsNote')}</p>
        </div>
      {/if}
    </section>
  {/if}
</div>

<style>
  /*
   * Quieter than the board and clearly not it. Two sections side by side where
   * there is room and stacked where there is not — the almanac is the longer
   * of the two and must be free to run on without stretching the calendar.
   * Room is 26rem a column: a label and the widest entry beside it, which may
   * not be split, and which in two narrower columns ran off the page.
   */
  .beside {
    display: grid;
    gap: 1rem 2rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
    margin-block-start: 1rem;
    font-size: 0.85em;
    color: var(--faint);
  }
  h3 {
    font-size: 1em;
    font-weight: 500;
    margin: 0 0 0.35rem;
    color: var(--ink);
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.15rem 0.75rem;
    margin: 0;
  }
  dt { grid-column: 1; white-space: nowrap; }
  dd { grid-column: 2; margin: 0; }
  /* On a phone the term stands over what it names. Beside it, the widest
     entry — 金神 on six branches is 265px — and a label of 107px ran the page
     51px past the edge, and an entry may not be split to make room. */
  @media (max-width: 34rem) {
    dl { grid-template-columns: 1fr; }
    dt, dd { grid-column: 1; }
    dd + dt { margin-block-start: 0.35rem; }
  }
  /* A run of gods wraps as a run, and no entry is ever split across a line. */
  .entry { display: inline-block; margin-inline-end: 0.6rem; white-space: nowrap; }
  /* Two of them, each with its name in full: a line apiece, free to wrap. */
  .bearing { display: block; }
  /* The virtue the day actually holds is the news. Weight, not colour, so the
     mark survives a sheet of paper. */
  .onday { font-weight: 600; }
  .note { opacity: 0.75; }
  /* Two squares of nine, side by side where the column holds both. */
  .stars {
    display: grid;
    gap: 0.75rem 1rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    margin-block-start: 0.75rem;
  }
  figure { margin: 0; break-inside: avoid; }
  .stars + .note { margin-block: 0.5rem 1rem; }
  figcaption { margin-block-end: 0.35rem; }
  .stars ul {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    list-style: none;
    margin: 0;
    padding: 0;
    border: 1px solid var(--rule);
  }
  .stars li {
    display: grid;
    justify-items: center;
    text-align: center;
    padding: 0.35rem 0.2rem;
    border: 0 solid var(--rule);
  }
  .stars li:not(:nth-child(3n)) { border-inline-end-width: 1px; }
  .stars li:nth-child(-n + 6) { border-block-end-width: 1px; }
  .where { opacity: 0.75; }

  /* On paper the sheet may turn between two rows of the list, and between the
     list and the squares, which carry captions of their own. Each row stays
     whole. Held together they are taller than what most sheets have left. */
  @media print {
    .beside { display: block; }
    section + section { margin-block-start: 1rem; }
    section:first-child, .squares, dt, dd { break-inside: avoid; }
    h3 { break-after: avoid; }
  }
</style>
