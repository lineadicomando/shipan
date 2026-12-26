<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';
  import { page } from '$app/state';
  import { appearance } from '$lib/appearance.svelte';
  import { HeldLens } from '$lib/held-lens.svelte';
  import { baziWords, qimenWords } from '$lib/lens-words';
  import type { BaziLens, DayLens, QimenLens } from '@shipan/core';
  import type { MessageKey } from '@shipan/i18n';
  import LensBoards from '$lib/components/LensBoards.svelte';
  import LensReading from '$lib/components/LensReading.svelte';
  import LensSide from '$lib/components/LensSide.svelte';
  import { carried } from '$lib/parameters';
  import { momentQuery, sayFailure, sayPlace, type MomentInput } from '$lib/moment';
  import { step, type Unit, type Wall } from '$lib/step';
  import ChartReading from '$lib/components/ChartReading.svelte';
  import DayReading from '$lib/components/DayReading.svelte';
  import YearReading from '$lib/components/YearReading.svelte';
  import PageHead from '$lib/components/PageHead.svelte';
  import Schools from '$lib/components/Schools.svelte';
  import SectionIntro from '$lib/components/SectionIntro.svelte';
  import Takeaway from '$lib/components/Takeaway.svelte';
  import FormPanel from '$lib/components/FormPanel.svelte';
  import InlineBoard from '$lib/components/InlineBoard.svelte';
  import MomentForm from '$lib/components/MomentForm.svelte';
  import MomentSteps from '$lib/components/MomentSteps.svelte';
  import LayerLegend from '$lib/components/LayerLegend.svelte';
  import NameKey from '$lib/components/NameKey.svelte';
  import { qimenKeyOf } from '$lib/key';
  import StrengthLegend from '$lib/components/StrengthLegend.svelte';
  import SubmitButton from '$lib/components/SubmitButton.svelte';
  import PillarBoard from '$lib/components/PillarBoard.svelte';

  let { data } = $props();
  const t = $derived(data.t);

  /**
   * The fields are edited, so they are state; the address is what they were
   * last asked as, so arriving at one puts them back.
   */
  // svelte-ignore state_referenced_locally
  let asked = $state<MomentInput>({ ...data.moment });
  $effect(() => {
    asked = { ...data.moment };
  });

  const chart = $derived(data.chart);
  /**
   * Whether what came back is a board of the day.
   *
   * A family is a board of its own and the endpoint answers either under one
   * name; `options.system` is what every board carries and what tells them
   * apart. The drawing is asked of one address for both.
   */
  const ofTheDay = $derived(data.chart?.options.system === 'rijia');
  /**
   * Whether it is a board of the year or of the month: the hour's grid laid on
   * a pillar, with nothing weighed.
   */
  const ofTheYear = $derived(
    data.chart?.options.system === 'nianjia' || data.chart?.options.system === 'yuejia',
  );
  const failure = $derived(data.failure ? sayFailure(t, data.failure) : '');

  /**
   * Where the answer says it was cast, on the bar and on paper.
   *
   * The place if that is all there is, and the coordinates with it when they
   * were given: a line saying only «Roma» over a board laid at a pair of
   * degrees somebody typed would be claiming a place that was refined away.
   */
  const where = $derived(sayPlace(data.moment));

  /**
   * The instant the answer was actually computed for.
   *
   * An address that says nothing means now, and the server resolved that now
   * **in the place's own zone**. Stepping from the browser's clock instead
   * would jump by hours for a chart cast in Beijing and read in Rome.
   */
  const cast = $derived<Wall | undefined>(
    data.chart && { date: data.chart.moment.input.date, time: data.chart.moment.input.time },
  );

  // The picture answers for the moment the data answers for — pinned to the
  // instant, so that "now" is a new address every time and not one image
  // cached over a day of different charts.
  const plate = $derived(
    `/api/qimen/plate?${momentQuery({ ...data.moment, ...cast }, { lang: t.locale, scheme: appearance.current })}&bare=true`,
  );

  /**
   * The same board, drawn for paper.
   *
   * An `<img>` carries its colours in its address, so no stylesheet here can
   * turn a dark board light on its way to a printer: what there is instead is
   * a second copy in the light scheme, hidden on screen and shown only in
   * print. Not asked for when the reader is already in light, since then the
   * board on screen is the board for paper. See the consultation, where the
   * same pair is drawn and the reasoning is set out in full.
   */
  const onPaper = $derived(appearance.current !== 'light');
  const paper = $derived(
    `/api/qimen/plate?${momentQuery({ ...data.moment, ...cast }, { lang: t.locale, scheme: 'light' })}&bare=true`,
  );
  $effect(() => {
    if (!chart || !onPaper) return;
    const warm = new Image();
    warm.src = paper;
    void warm.decode().catch(() => {});
  });

  /**
   * The same chart, for whatever is asked of it in words.
   *
   * Pinned to the instant like the drawing, and for the same reason: what is
   * copied has to be the chart on screen, and «now» is a different chart an
   * hour later.
   */
  const address = $derived(momentQuery({ ...data.moment, ...cast }, { lang: t.locale }));

  /**
   * The same instant, in the section that opens its pillars out.
   *
   * Pinned like the other two: a link that said «now» would land on a
   * different moment than the one whose pillars are on screen — and worse,
   * the pillars page has no «now» at all, since a chart of birth cast for
   * whoever opened it is a wrong answer rather than a lesser one.
   *
   * The ju is left behind on purpose. `method` decides how Qi Men counts its
   * ju and means nothing to the four pillars; carried across it
   * would sit in an address that never reads them, looking like settings that
   * bear on the answer. `dayBoundary` and the solar correction do go, because
   * both sections reckon the same day and the same hour from them — a moment
   * handed over under one boundary and read under another would come back
   * with a different day pillar than the chart was cast on.
   */
  const pillars = $derived(
    momentQuery({ ...data.moment, ...cast, chosen: carried(data.moment.chosen, 'bazi') }),
  );

  /**
   * Where each step stands, shown on the step that moves it.
   *
   * Cut from the instant the answer was cast for, not from the fields: the
   * fields say nothing when the chart is the present one, and a row of steps
   * that read as empty beside a chart of today would be lying about it.
   */
  const values = $derived(
    cast && {
      year: cast.date.slice(0, 4),
      month: cast.date.slice(5, 7),
      day: cast.date.slice(8, 10),
      // The present arrives from the engine to the second, and the seconds
      // are neither stepped nor read: what a step moves is the clock time.
      shichen: cast.time.slice(0, 5),
    },
  );

  /**
   * The lens: what the reader asked to see on the board, if anything. The
   * state, its fragment and what a press does are `HeldLens`'s. Each answer,
   * of the hour or of the day, carries its own lens.
   */
  const lens = $derived<QimenLens | DayLens | undefined>(data.lens);

  /** How the board's names and seats are said, shared with the consultation. */
  const words = $derived(qimenWords(chart, t));

  /**
   * The pillars over the board answer the same lens, on one of the two at a
   * time: nothing in `core` relates a pillar to a palace, and the board is
   * laid from the pillars, so an arrow between them would show one fact twice.
   */
  const pillarLens = $derived<BaziLens | undefined>(data.baziLens);
  const pillarWords = $derived(baziWords(data.bazi, t));

  const held = new HeldLens({
    lens: () => lens,
    t: () => t,
    words: () => words,
    beside: { board: 'bazi', lens: () => pillarLens, words: () => pillarWords },
  });
  const onBoard = held.on(false);
  const onPillars = held.on(true);

  let busy = $state(false);
  let panel: FormPanel | undefined = $state();
  /**
   * How far the column beside the board travels before it lets go.
   *
   * The pillars stand over the board, so the board starts lower than the
   * column does. The column is held under the top of the window while they
   * scroll past, and released where the frame of the drawing reaches it: the
   * height of the pillars, and then the 0.02 of the paper the frame stands in
   * from its top edge (`margin - compass.band` in `geometry.ts`).
   */
  let pillarsHeight = $state(0);
  let paperWidth = $state(0);
  const lead = $derived(pillarsHeight + paperWidth * 0.02);

  /**
   * Asking is navigating, and the answer arrives as the page's own data.
   *
   * `replaceState`: a moment gets stepped a dozen times in a row, and a back
   * button that has to walk back through every one of them is a back button
   * nobody can use. Back leaves the chart, which is what a reader means by it.
   */
  async function show(next: MomentInput): Promise<void> {
    const query = momentQuery(next);
    const target = `${page.url.pathname}${query ? `?${query}` : ''}`;
    busy = true;
    try {
      // Asking the present for the present again is not a navigation, and
      // SvelteKit would rightly do nothing with it. It is still a new chart.
      // The lens goes with it: it is in the fragment, and a step of the hour
      // is a new board looked at the same way.
      const fragment = held.fragment;
      if (target === `${page.url.pathname}${page.url.search}`) await invalidateAll();
      else await goto(`${target}${fragment ? `#${fragment}` : ''}`, { replaceState: true, noScroll: true, keepFocus: true });
    } finally {
      busy = false;
    }
  }

  /**
   * Asking closes the fields, once they have answered.
   *
   * Only on the submit, and only when the answer is a chart: a failure leaves
   * the panel open, because what has to be corrected is in it.
   */
  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    await show(asked);
    if (!data.failure) await panel?.close();
  }

  /** The day, moved without reopening the fields. The hour stays where it is. */
  function jump(date: string): void {
    if (date) void show({ ...data.moment, date, time: cast?.time ?? data.moment.time });
  }

  function moved(unit: Unit, by: number): void {
    if (cast) void show({ ...data.moment, ...step(cast, unit, by) });
  }

  /**
   * Which family of board is laid, changed from the bar.
   *
   * The hour's board and the day's are two boards of one instant, and which
   * one is on screen is the first thing a reader of this section chooses —
   * so it stands beside the date rather than inside the form. The options of
   * the other family drop out of the address on their own (`chosenFields`).
   */
  const SYSTEM = 'qimen.system';
  const system = $derived(data.moment.chosen[SYSTEM] ?? 'shijia');
  function relay(value: string): void {
    // The instant as the address had it: a board of now stays a board of now.
    void show({ ...data.moment, chosen: { ...data.moment.chosen, [SYSTEM]: value } });
  }

  /** The present is what the address says by not saying a date. */
  function now(): void {
    void show({ ...data.moment, date: '', time: '' });
  }
</script>

<svelte:window onclick={held.pressedOutside} onkeydown={held.escaped} />

<PageHead {t} />

<!-- The heading, and under it what this section is, said to somebody who has
     not met the art. Two paragraphs, two columns: see `SectionIntro`. -->
<SectionIntro {t} />

<FormPanel {t} bind:this={panel} closable={chart !== undefined} onsubmit={submit}>
  {#snippet fields()}
    <MomentForm
      {t}
      bind:date={asked.date}
      bind:time={asked.time}
      bind:place={asked.place}
      bind:latitude={asked.latitude}
      bind:longitude={asked.longitude}
      bind:timezone={asked.timezone}
      bind:trueSolarTime={asked.trueSolarTime}
      bind:chosen={asked.chosen}
      board="qimen"
      families
    />
    <!-- Nothing here can be missing: a chart of no date is the chart of now. -->
    <SubmitButton {t} label="cli.heading.qimen" {busy} />
  {/snippet}
  {#snippet summary()}
    <!--
      The day stays a field with the panel shut.

      It is the one thing asked for here that the steps beside it cannot
      reach in a reasonable number of presses — a chart of a date next spring
      is one gesture away rather than four dozen — and it is also the answer
      to which moment this is. The instant it was cast for, not the one that
      was asked: an empty form means now, and the reader should be told which
      now.
    -->
    <input
      type="date"
      class="day"
      value={cast?.date ?? ''}
      aria-label={t('form.jumpDate')}
      disabled={busy}
      onchange={(event) => jump(event.currentTarget.value)}
    />
    {#if where}<span>· {where}</span>{/if}
  {/snippet}
  {#snippet controls()}
    <MomentSteps {t} disabled={busy} {values} onstep={moved} onnow={now} />
    <!-- After the steps and not beside the day: there it left the steps no room,
         and the bar stood three lines tall on a laptop. Here the first line is
         every other section's, and this shares the second with what is taken
         away. -->
    <label class="system">
      <span>{t('form.qimen.system.bar')}</span>
      <select value={system} disabled={busy} onchange={(event) => relay(event.currentTarget.value)}>
        <option value="shijia">{t('form.qimen.system.bar.shijia')}</option>
        <option value="rijia">{t('form.qimen.system.bar.rijia')}</option>
        <option value="yuejia">{t('form.qimen.system.bar.yuejia')}</option>
        <option value="nianjia">{t('form.qimen.system.bar.nianjia')}</option>
      </select>
    </label>
    <!-- The same corner in every section: finding them once is finding them
         everywhere. Only where there is something to take away. -->
    {#if chart}
      <Takeaway {t} copyLabel="form.copyChart" copyUrl="/api/qimen/text?{address}" {address} />
    {/if}
  {/snippet}
</FormPanel>

{#if failure}<p class="failure" role="alert">{failure}</p>{/if}

{#if chart}
  <!--
    While the next chart is being cast, the one on screen is last question's
    answer: it is shown as spent rather than swapped without warning. A press
    that changed nothing visible for half a second is a press people make
    twice.
  -->
  <section class="result board-measure" class:stale={busy} aria-busy={busy}>
    <!--
      Which chart this is, on paper and nowhere else.

      On screen the bar of the shut panel says it and the fields are one press
      away. Neither survives a printer: the panel does not print, and a sheet
      of nine palaces with no date on it is a sheet of somebody's guess. The
      consultation says the same thing over its board, where it is also the
      answer to a question.
    -->
    <p class="cast-at">
      {t('consult.castAt', {
        when: `${cast?.date ?? ''} ${cast?.time?.slice(0, 5) ?? ''}`,
      })}{where ? ` · ${where}` : ''}
    </p>
    <!-- The picture and the data together: a drawing carries the glyphs but
         not the warnings, so it is never shown on its own. -->
    <!--
      The board asked for bare: the grid and its caption, a square.

      What it carries under the grid when it travels alone — the
      configurations, how its names are said, the schools — is set in type
      below, so the box reserved here is the drawing's and does not move with
      how many configurations the hour fell into.
    -->
    <!-- The board and the key to its marks are one thing in this grid: the
         gap between the picture and the reading is two rems, and a legend
         standing in it would belong to neither. -->
    <!--
      The bench: the board, and beside it what is used while reading it.

      A board is bounded by the height of the window and never by its width,
      so on a landscape screen the width beside it is free. What stands there
      is what a reader operates on the board in view — the circle and the
      lens — in a column beside it, so nothing pressed in it moves the
      board. On a narrow screen the column
      goes under the board, for the same reason. What chooses the board, the
      date and its steps, stays in the bar above: a different errand. See
      `docs/architecture.md` § "The bench".
    -->
    <div class="bench">
      <div class="board" class:swapped={onPaper}>
        <!--
          The Four Pillars of the instant, over the board and at the width of
          its frame: the plate of the 八字 section, whole — the gods, the
          stages, what the branches conceal. It replaces the bare pairs the
          readings below used to carry, so the pillars are on the page once.
        -->
        {#if data.bazi}
          <div class="pillars" bind:clientHeight={pillarsHeight}>
            <div class="plate-row">
              <PillarBoard pillars={data.bazi.pillars} {t} held={onPillars} />
              <!-- On a sheet alone: what the board was cast from, between the
                   pillars it comes out of and the board it gives. -->
              <div class="facts">
                {#if ofTheYear}<YearReading {chart} {t} side />
                {:else if ofTheDay}<DayReading {chart} {t} side />
                {:else}<ChartReading {chart} {t} side />{/if}
              </div>
            </div>
          </div>
        {/if}
        <!-- The drawing and its keys, side by side on a sheet: `.leaf` in `app.css`. -->
        <div class="leaf">
        <div class="screen" bind:clientWidth={paperWidth}>
          <InlineBoard src={plate} width={900} height={900} tip={onBoard.tip} onpick={onBoard.pick} lens={onBoard.view} />
        </div>
        <!-- The same board in the colours of paper, drawn only where the two
             differ and shown only by a printer. -->
        {#if onPaper}
          <div class="paper"><img src={paper} alt="" width="900" height="900" /></div>
        {/if}
        <p class="laid" class:on-side={data.bazi}>
          {#if ofTheDay}
            {chart.yang ? t('cli.value.yangDun') : t('cli.value.yinDun')} ·
            {t(`label.term.${chart.term.id}` as MessageKey)} <span class="glyph">{chart.term.hanzi}</span>
          {:else if ofTheYear}
            {t('cli.value.yinDun')} {chart.ju.number} ·
            {t(`label.yuan.${chart.yuan.id}` as MessageKey)} <span class="glyph">{chart.yuan.hanzi}</span>
          {:else}
            {chart.ju.yang ? t('cli.value.yangDun') : t('cli.value.yinDun')} {chart.ju.number}
          {/if}
        </p>
        {#if !ofTheDay}<LayerLegend {t} board="qimen" />{/if}
        <!-- The key to the marks of strength, under the board whose marks
             it reads, which a day board has not. -->
        {#if !ofTheDay && !ofTheYear}<StrengthLegend {t} />{/if}
        </div>
      </div>
      <div class="side" style:--lead="{lead}px">
        <!-- Held under the top of the window while the pillars scroll past,
             and let go where the board's frame reaches it: see `lead`. -->
        <div class="held">
        <!-- The circle, the mode and the lens, from the lens the section holds. -->
        {#if pillarLens || held.onBeside}<LensBoards {t} {held} first="nav.qimen" second="cli.heading.pillars" />{/if}
        <LensSide {t} {held} />
        </div>
        <div class="lead" aria-hidden="true"></div>
        <!-- How the names are said, where every other board's key stands. A
             board of the day keeps its own at the foot of its reading. -->
      </div>
      <!-- The key to the names, under the board and outside the column: what
           grows in the column as the lens is used must move nothing under it. -->
      <div class="under">{#if !ofTheDay}<NameKey {t} groups={qimenKeyOf(chart, t)} inView={onBoard.inView} />{/if}</div>
    </div>

    <!-- What the lens draws, said in words, at the page's measure. -->
    <LensReading {t} {held} />

    {#if ofTheYear}
      <div class="reading">
        <YearReading {chart} {t} />
        <Schools
          {t}
          board="qimen"
          options={chart.options}
          layers={chart.moment.options}
          laidBy={data.laidBy}
        />
      </div>
    {:else if ofTheDay}
      <div class="reading">
        <DayReading {chart} {t} pillars={false} />
        <Schools
          {t}
          board="qimen"
          options={chart.options}
          layers={chart.moment.options}
          laidBy={data.laidBy}
        />
      </div>
    {:else}

    <!-- `reading`: the measure everything read off a board is set at, and the
         dressing of the tables in it. Said once in `app.css`. -->
    <div class="reading">
      <!-- `wide`: the board above has the page to itself, so what it was cast
           from is set as its caption — at the drawing's own measure, centred
           on it. See `ChartReading`. -->
      <!--
        The chart in words, and nothing more.

        Taking a chart to something that will read it is a different errand and
        lives in its own section, because there the question comes before the
        casting and here it could only come after: a field for one under this
        board would teach the wrong order. What used to stand here was a line
        pointing at that section, and at the pillars beside it — both of which
        the header already lists, and already carries this moment to. A
        signpost to a door in the same room is furniture.
      -->
      <ChartReading {chart} {t} wide pillars={false} />
      <Schools
        {t}
        board="qimen"
        options={chart.options}
        layers={chart.moment.options}
        laidBy={data.laidBy}
      />
    </div>
    {/if}
  </section>
{/if}

<style>
  .failure { color: var(--alarm); }
  .paper { display: none; }
  /* In the closed bar, beside text rather than under a label of its own. */
  .day { font-size: 0.9rem; padding: 0.15rem 0.35rem; color: var(--ink); }
  /* Set like the day: the two choose which board is on screen. */
  .system { display: inline-flex; align-items: baseline; gap: 0.4rem; font-size: 0.9rem; color: var(--faint); }
  .system select { font-size: 0.9rem; padding: 0.15rem 0.35rem; color: var(--ink); }
  @media print { .system { display: none; } }
  /*
   * One column, and the drawing as large as the reading is wide.
   *
   * Beside the table it had to fit in a column of it, and every palace holds
   * five words, five names and a mark: at that size the board was read with
   * an effort nobody should be asked for. The table follows it instead —
   * a picture first, then the same thing said in full.
   */
  .result { display: grid; gap: 2rem; grid-template-columns: minmax(0, 1fr); }
  /* The picture and its legend, as one item of that grid. Allowed to shrink:
     a grid item will not go below its own min-content otherwise, and the
     picture's is nine hundred pixels. */
  .board { min-inline-size: 0; }
  /*
   * The pillars at the width of the board's frame.
   *
   * The frame of directions stands 0.02 of the paper in from each edge
   * (`margin - compass.band` in `geometry.ts`), so the plate takes 0.96 of
   * the board and meets the frame edge to edge. `flow-root`, so the plate's
   * own margin is inside the height `lead` measures.
   */
  .pillars { display: flow-root; }
  .pillars :global(.plate) { inline-size: calc(var(--board) * 0.96); }
  .held { display: grid; gap: 1.25rem; align-content: start; }
  .lead { display: none; }
  @media (min-width: 64rem) and (orientation: landscape) {
    .held { position: sticky; top: 1rem; }
    /* Less the gap `.side` sets between its children. */
    .lead { display: block; block-size: calc(var(--lead) - 1.25rem); }
  }
  @media print {
    .held { position: static; }
    .lead { display: none; }
    /* Over the frame of the drawing, which stands at the left of the sheet. */
    .pillars :global(.plate) {
      inline-size: calc(var(--paper-board) * 0.96);
      margin: 0 0 0.6rem calc(var(--paper-board) * 0.02);
    }
  }
  .result, img { transition: opacity 0.15s ease-out; }
  .stale { opacity: 0.5; }
  /*
   * As large as the page allows short of touching its walls, and centred in
   * it.
   *
   * It stopped at 46rem inside a shell of 72 and hung off the left edge, which
   * left a third of the page empty beside the one thing anybody came here to
   * read: a palace carries six names, each with a word under it, and at that
   * measure they were set at seven pixels. The measure is the shell's now —
   * this is a picture and not a paragraph, and nothing about it wants the
   * width a line of prose wants.
   *
   * `--board` is that measure, and what it is derived from is written where it
   * is defined. It began here and is no longer this page's: three other boards
   * are drawn at it.
   *
   * `width` first, so a browser that does not know `svh` still gets the
   * column's measure rather than the image's own 900 pixels.
   *
   * The board on screen is a box holding the drawing (`InlineBoard`), and the
   * box takes the measure the picture for paper takes.
   */
  img, .screen {
    display: block;
    margin-inline: auto;
    width: 100%;
    inline-size: var(--board);
    block-size: auto;
  }
  @media (prefers-reduced-motion: reduce) {
    .result, img { transition: none; }
  }

  /*
   * On paper: the board in the colours of paper, the instant it answers for,
   * and the reading. What goes is everything that leads somewhere — the
   * clipboard, the printer itself, and the two lines pointing at the other
   * sections, which on a sheet are directions to nowhere.
   *
   * `.swapped` guards the exchange of boards: where the reader is already in
   * the light scheme there is no second copy, and hiding the first would
   * print a sheet with a hole in it.
   */
  @media print {
    /*
     * Blocks, not a grid.
     *
     * The answer is one column either way, so the grid buys nothing here —
     * and it costs a page. A grid container broken across sheets is measured
     * by Chrome as though its rows were whole, which left the footer alone on
     * a third page under half a page of nothing.
     */
    .result { display: block; }
    .board { margin-bottom: 1.2rem; }
    .stale { opacity: 1; }
    /* The box beside it says how wide: `.leaf` in `app.css`. */
    img { inline-size: 100%; }
    .swapped .screen { display: none; }
    /* The box is what keeps the board whole: Firefox slices a picture where
       the sheet ends, and does not read `break-inside` on the picture. */
    .paper { display: block; break-inside: avoid; }
  }
</style>
