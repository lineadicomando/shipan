<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';
  import { page } from '$app/state';
  import { appearance } from '$lib/appearance.svelte';
  import { HeldLens } from '$lib/held-lens.svelte';
  import { taiyiWords } from '$lib/lens-words';
  import type { AnyTaiyiBoard, TaiyiLens } from '@shipan/core';
  import LensReading from '$lib/components/LensReading.svelte';
  import LensSide from '$lib/components/LensSide.svelte';
  import { momentQuery, sayFailure, sayPlace, type MomentInput } from '$lib/moment';
  import { DIVERGENCES, shown, wire } from '$lib/parameters';
  import { step, type Unit, type Wall } from '$lib/step';
  import InlineBoard from '$lib/components/InlineBoard.svelte';
  import FormPanel from '$lib/components/FormPanel.svelte';
  import MomentForm from '$lib/components/MomentForm.svelte';
  import SubmitButton from '$lib/components/SubmitButton.svelte';
  import LayerLegend from '$lib/components/LayerLegend.svelte';
  import NameKey from '$lib/components/NameKey.svelte';
  import { taiyiKeyOf } from '$lib/key';
  import MomentSteps from '$lib/components/MomentSteps.svelte';
  import PageHead from '$lib/components/PageHead.svelte';
  import Schools from '$lib/components/Schools.svelte';
  import SectionIntro from '$lib/components/SectionIntro.svelte';
  import Takeaway from '$lib/components/Takeaway.svelte';
  import TaiyiReading from '$lib/components/TaiyiReading.svelte';

  /**
   * The 太乙 board of a year, of a day or of an hour. The first two are the only
   * boards here with no form to speak of; the hour's is laid on an instant and
   * a place, and has the panel every board of an hour has.
   *
   * Every other section asks for an instant and most of them for a place. This
   * board is 太乙主天 and its subject is the year the world is standing in, so
   * the whole of the input is a number — and the whole of the address is that
   * number, which is why this is the first page on this site that can be
   * linked, shared, indexed and cached in public.
   *
   * That is why the fields never open into a panel. Everywhere else the
   * instant, the place and the school are a page of controls that withdraws
   * once it has answered; here there is one number, so what the other sections
   * are left with *after* they withdraw is the whole of it — a bar over the
   * board carrying the year, the two steps that move it, the way back to the
   * year being lived, and what can be done with the answer. A disclosure over
   * a single field is a door in front of a doorway.
   *
   * There is no prompt **here**, and that is now the ordinary rule rather than
   * a decision about this board. `/[lang]` is the only surface that builds one,
   * and since phase 21 this board is one of its instruments: a reader who wants
   * to hand a year to a model goes there, as they do for the other four. What
   * this section keeps is what every section that is an address keeps — the
   * board, its transcript, and the two ways out that do not involve asking
   * anything. See `docs/history/` phases 20 and 21.
   */
  let { data } = $props();

  /**
   * How much taller than wide the drawing is, read off the drawing when it
   * arrives: what a board holds under its ring moves its height, so the
   * figure written on the picture is a placeholder. `--board` is worked out
   * from it, so the whole board stands in the window under the bar.
   */
  let aspect = $state(1);
  const t = $derived(data.t);

  const board = $derived<AnyTaiyiBoard | undefined>(data.result?.taiyi);
  /** The board of a day, 日計, where that is the register the address names. */
  const ofDay = $derived(board && 'date' in board ? board : undefined);
  const ofYear = $derived(board && 'year' in board ? board : undefined);
  /** The moment under the board of an hour, 時計. */
  const laidOn = $derived(data.result?.moment);
  const cast = $derived<Wall | undefined>(
    laidOn && { date: laidOn.input.date, time: laidOn.input.time },
  );
  /** What the select shows: the register asked for, whether or not it was laid. */
  const register = $derived(
    data.register === 'riji' || data.register === 'shiji' ? data.register : 'nianji',
  );
  const failure = $derived(data.failure ? sayFailure(t, data.failure) : '');

  let busy = $state(false);

  /** The fields of the hour's panel, refilled from the address as elsewhere. */
  // svelte-ignore state_referenced_locally
  let asked = $state<MomentInput | undefined>(data.moment && { ...data.moment });
  $effect(() => {
    asked = data.moment && { ...data.moment };
  });
  let panel: FormPanel | undefined = $state();
  const where = $derived(data.moment ? sayPlace(data.moment) : '');

  /** The schools the address names, which every address built here goes on naming. */
  const schools = $derived(
    [...page.url.searchParams].filter(([name]) => name.startsWith('taiyi.') && name !== 'taiyi.ji'),
  );

  /** Those of them the other register reads as well, for the step across. */
  const readUnder = (ji: string) =>
    schools.filter(([name]) => {
      const row = DIVERGENCES.find((one) => wire(one) === name);
      return row === undefined || shown(row, { 'taiyi.ji': ji });
    });

  /**
   * The year the drawing and the transcript are asked for.
   *
   * Read off the board rather than off the address, so that the picture beside
   * the reading is a picture of the reading: where the address names no year,
   * what «now» means was settled by the endpoint at 立春, and an address
   * repeated back here would ask the other endpoints the same open question
   * and could get a different answer across the boundary.
   */
  const address = $derived(
    data.moment && cast
      ? momentQuery({ ...data.moment, ...cast }, { lang: t.locale })
      : new URLSearchParams([
      ...(ofDay
        ? [['taiyi.ji', 'riji'], ['date', ofDay.date]]
        : [['year', String(ofYear?.year)]]),
      ...schools,
      ['lang', t.locale],
    ]).toString(),
  );
  const plate = $derived(`/api/taiyi/plate?${address}&scheme=${appearance.current}&bare=true&numerals=false`);

  /**
   * The same board, drawn for paper.
   *
   * An `<img>` carries its colours in its address, so no stylesheet here can
   * turn a dark board light on its way to a printer. A second copy in the
   * light scheme, hidden on screen, warmed as soon as the board arrives —
   * `beforeprint` is synchronous and cannot wait for a picture.
   *
   * Two copies in every scheme: a sheet cannot be pointed at, so the printed
   * board alone has the numerals and the list they point to.
   */
  const paper = $derived(`/api/taiyi/plate?${address}&scheme=light&bare=true`);
  $effect(() => {
    if (!board) return;
    const warm = new Image();
    warm.src = paper;
    void warm.decode().catch(() => {});
  });

  /**
   * The lens: what the reader asked to see on the board, if anything. The
   * state, its fragment and what a press does are `HeldLens`'s; what is this
   * section's is how a god and its seat are said. The words are the page's,
   * as the key's are (`lib/key.ts`): the endpoint is told no language.
   */
  const lens = $derived<TaiyiLens | undefined>(data.result?.lens);

  /** How the board's names and seats are said, shared with the consultation. */
  const words = $derived(taiyiWords(board, t));

  const held = new HeldLens({ lens: () => lens, t: () => t, words: () => words });

  /**
   * Asking is navigating, and the answer arrives as the page's own data.
   *
   * `replaceState`, as on the chart: a year gets stepped a dozen times in a
   * row, and a back button that has to walk back through every one of them is
   * a back button nobody can use.
   */
  async function show(to: Record<string, string>): Promise<void> {
    await open(
      new URLSearchParams([
        ...Object.entries(to),
        ...readUnder(to['taiyi.ji'] ?? 'nianji'),
      ]).toString(),
    );
  }

  /** The board of an hour, whose schools are in the moment with the rest. */
  async function lay(next: MomentInput): Promise<void> {
    await open(momentQuery(next));
  }

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (asked) await lay(asked);
    if (!data.failure) await panel?.close();
  }

  async function open(query: string): Promise<void> {
    busy = true;
    try {
      // The lens goes with it: it is in the fragment, and a step of the year
      // is a new board looked at the same way.
      const fragment = held.fragment;
      const target = `${page.url.pathname}${query ? `?${query}` : ''}`;
      // The present asked again is no navigation, and is a new board.
      if (target === `${page.url.pathname}${page.url.search}`) await invalidateAll();
      else await goto(`${target}${fragment ? `#${fragment}` : ''}`, {
        replaceState: true,
        noScroll: true,
        keepFocus: true,
      });
    } finally {
      busy = false;
    }
  }

  /**
   * The year, typed rather than stepped.
   *
   * It stays a field beside the steps for the reason the day does on the
   * chart: the board of 1644 is one gesture away here and three hundred and
   * eighty presses away there. Nothing is submitted — the field *is* the form,
   * so changing it asks.
   */
  function jump(value: string): void {
    const year = Number(value);
    if (Number.isInteger(year) && year >= 1 && year <= 9999) void show({ year: String(year) });
  }

  /** The address of a day's board: the register is said, being no default. */
  const onDay = (date?: string) => ({ 'taiyi.ji': 'riji', ...(date ? { date } : {}) });

  /** From one register to the other, each opening on the present of its own. */
  function relay(to: string): void {
    void show(to === 'riji' ? onDay() : to === 'shiji' ? { 'taiyi.ji': 'shiji' } : {});
  }

  function moved(unit: Unit, by: number): void {
    if (data.moment) {
      if (cast) void lay({ ...data.moment, ...step(cast, unit, by) });
      return;
    }
    if (ofDay) {
      void show(onDay(step({ date: ofDay.date, time: '12:00' }, unit, by).date));
      return;
    }
    // Stepped from the board on the page, so there is nothing to step from
    // when the year in the address was refused: the field and the way back to
    // the year being lived are how that gets corrected.
    if (ofYear === undefined) return;
    const year = ofYear.year + by;
    if (year >= 1 && year <= 9999) void show({ year: String(year) });
  }

  /** The year being lived, or today: the address says it by naming neither. */
  function now(): void {
    if (data.moment) {
      void lay({ ...data.moment, date: '', time: '' });
      return;
    }
    void show(register === 'riji' ? onDay() : {});
  }
</script>

<svelte:window onclick={held.pressedOutside} onkeydown={held.escaped} />

<PageHead {t} />

<!-- The heading, and under it what this section is, said to somebody who has
     not met the art. Two paragraphs, two columns: see `SectionIntro`. -->
<SectionIntro {t} />

<!--
  The whole of the form, dressed and laid out as what the other sections leave
  behind: the field at the near end of the row, what moves it at the far end,
  and the clipboard and the printer on a line of their own under them.

  Not a `FormPanel`: there is nothing here to fold away, and a panel would put
  a «change the year» link in front of the one field it holds. But the shape
  of a closed one is what a reader arrives here already knowing, and a bar
  that dealt its three controls out differently because it had fewer of them
  would make somebody look for the printer twice.
-->
{#snippet which()}
  <!-- Which board, beside what it is laid on, as 奇門's bar has it. -->
  <label class="register">
    <span>{t('form.taiyi.ji.bar')}</span>
    <select value={register} disabled={busy} onchange={(event) => relay(event.currentTarget.value)}>
      <option value="nianji">{t('form.taiyi.ji.bar.nianji')}</option>
      <option value="riji">{t('form.taiyi.ji.bar.riji')}</option>
      <option value="shiji">{t('form.taiyi.ji.bar.shiji')}</option>
    </select>
  </label>
{/snippet}

{#if data.moment && asked}
  <FormPanel {t} bind:this={panel} closable={board !== undefined} onsubmit={submit}>
    {#snippet fields()}
      <MomentForm
        {t}
        bind:date={asked!.date}
        bind:time={asked!.time}
        bind:place={asked!.place}
        bind:latitude={asked!.latitude}
        bind:longitude={asked!.longitude}
        bind:timezone={asked!.timezone}
        bind:trueSolarTime={asked!.trueSolarTime}
        bind:chosen={asked!.chosen}
        board="taiyi"
      />
      <SubmitButton {t} label="cli.heading.taiyiHour" {busy} />
    {/snippet}
    {#snippet summary()}
      <input
        type="date"
        class="day"
        value={cast?.date ?? ''}
        aria-label={t('form.jumpDate')}
        disabled={busy}
        onchange={(event) =>
          event.currentTarget.value &&
          data.moment &&
          void lay({ ...data.moment, date: event.currentTarget.value, time: cast?.time ?? data.moment.time })}
      />
      {#if where}<span>· {where}</span>{/if}
    {/snippet}
    {#snippet controls()}
      <MomentSteps
        {t}
        disabled={busy}
        values={cast && {
          year: cast.date.slice(0, 4),
          month: cast.date.slice(5, 7),
          day: cast.date.slice(8, 10),
          shichen: cast.time.slice(0, 5),
        }}
        onstep={moved}
        onnow={now}
      />
      {@render which()}
      {#if board}
        <Takeaway {t} copyLabel="form.copyTaiyi" copyUrl="/api/taiyi/text?{address}" {address} />
      {/if}
    {/snippet}
  </FormPanel>
{:else}
<div class="bar">
  <div class="row">
    <span class="field">
      {#if register === 'riji'}
        <input
          type="date"
          class="day"
          value={data.asked ?? ofDay?.date ?? ''}
          aria-label={t('form.jumpDate')}
          disabled={busy}
          onchange={(event) => event.currentTarget.value && void show(onDay(event.currentTarget.value))}
        />
      {:else}
        <input
          type="number"
          class="year"
          inputmode="numeric"
          min="1"
          max="9999"
          value={data.asked ?? ofYear?.year ?? ''}
          aria-label={t('form.year')}
          disabled={busy}
          onchange={(event) => jump(event.currentTarget.value)}
        />
      {/if}
      {@render which()}
    </span>
    {#if register === 'riji'}
      <MomentSteps
        {t}
        units={['year', 'month', 'day']}
        disabled={busy}
        values={{ year: ofDay?.date.slice(0, -6), month: ofDay?.date.slice(-5, -3), day: ofDay?.date.slice(-2) }}
        onstep={moved}
        onnow={now}
      />
    {:else}
      <MomentSteps
        {t}
        units={['year']}
        nowTitle="step.now.year"
        disabled={busy}
        values={{ year: String(ofYear?.year ?? '') }}
        onstep={moved}
        onnow={now}
      />
    {/if}
  </div>
  <!-- The same corner in every section: finding them once is finding them
       everywhere. Only where there is something to take away. -->
  {#if board}
    <Takeaway {t} copyLabel="form.copyTaiyi" copyUrl="/api/taiyi/text?{address}" {address} />
  {/if}
</div>
{/if}

{#if failure}<p class="failure" role="alert">{failure}</p>{/if}

{#if board}
  <div class="result board-measure" class:stale={busy} aria-busy={busy} style:--aspect={aspect}>
    <!-- The bench: the board, and beside it the key to its names. See
         `docs/architecture.md` § "The bench". -->
    <div class="bench">
      <div class="board leaf">
        <div class="screen">
          <InlineBoard
            src={plate}
            width={900}
            height={900}
            tip={held.tip}
            onpick={held.pick}
            lens={held.view}
            ondrawn={(drawing) => (aspect = drawing.height / drawing.width)}
          />
        </div>
        <img src={paper} alt="" width="900" height="900" class="paper" />
        <p class="laid">
          {#if 'date' in board}
            {board.date} · <span class="glyph">{board.day.hanzi} {board.day.pinyin}</span>
          {:else if 'hour' in board}
            {cast?.date} {cast?.time.slice(0, 5)}{where ? ` · ${where}` : ''} ·
            <span class="glyph">{board.day.hanzi} {board.day.pinyin} · {board.hour.hanzi} {board.hour.pinyin}</span>
          {:else}
            {board.year} · <span class="glyph">{board.sui.hanzi} {board.sui.pinyin}</span>
          {/if}
        </p>
        <LayerLegend {t} board="taiyi" />
      </div>
      <div class="side">
        <!-- The circle, the mode and the lens. -->
        <LensSide {t} {held} />
      </div>
      <!-- The key to the numerals of the printed board, on the sheet alone. -->
      <div class="under on-paper"><NameKey {t} groups={board ? taiyiKeyOf(board, t) : []} /></div>
    </div>

    <!-- What the lens draws, said in words, at the page's measure. -->
    <LensReading {t} {held} />

    <div>
      <TaiyiReading {board} {t} />
      <!-- Which register this is, and whose names the conditions bear. The
           layers under an hour alone: neither a year nor a date is read into
           pillars here. -->
      <Schools {t} board="taiyi" options={board.options} layers={laidOn?.options} laidBy={data.result?.laidBy} />
    </div>
  </div>
{/if}

<style>
  /* The closed bar of a `FormPanel`, in the one section that never opens one:
     the box has to read as the same object here as it does everywhere else,
     because it is doing the same job. Its measurements are that panel's, and
     changing one of them here is how two boxes stop being one thing. */
  .bar {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    border: 1px solid var(--rule);
    border-radius: 8px;
    background: var(--tint);
    padding: 0.5rem 0.8rem;
    margin-bottom: 2rem;
  }
  /*
   * The field at one end and what moves it at the other, as on the chart.
   *
   * `space-between` and not a row that fills from the left: on the chart the
   * fields sit at the near end and the steps at the far one, and it is the
   * ends that make the two bars the same bar — a stepper tucked against its
   * field here would read as a different control from the one over there.
   * `baseline`, so the year in the field and the year in the steps sit on one
   * line rather than on two that nearly agree. Takeaway keeps the corner it
   * keeps everywhere: in a column its own auto margin sends it to the end.
   */
  .row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.4rem 1rem;
    flex-wrap: wrap;
  }
  .field { display: inline-flex; align-items: baseline; flex-wrap: wrap; gap: 0.4rem 0.8rem; }
  .register { display: inline-flex; align-items: baseline; gap: 0.4rem; font-size: 0.9rem; }
  .register select { font-size: 0.9rem; max-width: 100%; }
  .day { font-size: 0.9rem; padding: 0.15rem 0.35rem; color: var(--ink); }
  /* Dressed as the day is on the chart's bar: a field among text, not a form. */
  .year {
    width: 6rem;
    font-size: 0.9rem;
    padding: 0.15rem 0.35rem;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }

  /* `minmax(0, 1fr)` is leave for the track to be narrower than its contents,
     which is what makes the scrolling frames under the board work at all. See
     the same note on every other board's page. */
  .result {
    transition: opacity 0.15s ease-out;
    display: grid;
    gap: 2rem;
    grid-template-columns: minmax(0, 1fr);
  }
  .stale { opacity: 0.5; }

  .board img, .screen { width: 100%; inline-size: var(--board); height: auto; display: block; margin-inline: auto; }
  .board .paper { display: none; }

  .failure { color: var(--alarm); }

  @media (prefers-reduced-motion: reduce) {
    .result { transition: none; }
  }

  /* On a narrow screen the bar is most of the page, as the panel is: the rule
     and the inset cost more width than they are worth. */
  @media (max-width: 30rem) {
    .bar { padding: 0.5rem 0.6rem; margin-bottom: 1.4rem; }
  }

  /*
   * On paper.
   *
   * The picture swaps for the copy drawn in the colours of a sheet, and the
   * bar goes: a printed board is a board, and a control on it is furniture
   * nobody can use.
   */
  @media print {
    .bar { display: none; }
    .result { display: block; }
    .screen { display: none; }
    .board .paper { display: block; }
  }
</style>
