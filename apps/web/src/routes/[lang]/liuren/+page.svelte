<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { appearance } from '$lib/appearance.svelte';
  import { HeldLens } from '$lib/held-lens.svelte';
  import { liurenWords } from '$lib/lens-words';
  import type { LiurenBoard, LiurenLens } from '@shipan/core';
  import type { MessageKey } from '@shipan/i18n';
  import LensReading from '$lib/components/LensReading.svelte';
  import LensSide from '$lib/components/LensSide.svelte';
  import { momentQuery, sayFailure, sayPlace, type MomentInput } from '$lib/moment';
  import FormPanel from '$lib/components/FormPanel.svelte';
  import InlineBoard from '$lib/components/InlineBoard.svelte';
  import LayerLegend from '$lib/components/LayerLegend.svelte';
  import NameKey from '$lib/components/NameKey.svelte';
  import { liurenKeyOf } from '$lib/key';
  import MomentForm from '$lib/components/MomentForm.svelte';
  import LiurenReading from '$lib/components/LiurenReading.svelte';
  import PageHead from '$lib/components/PageHead.svelte';
  import Schools from '$lib/components/Schools.svelte';
  import SectionIntro from '$lib/components/SectionIntro.svelte';
  import Takeaway from '$lib/components/Takeaway.svelte';
  import SubmitButton from '$lib/components/SubmitButton.svelte';

  let { data } = $props();

  /**
   * How much taller than wide the drawing is, read off the drawing when it
   * arrives: what a board holds under its ring moves its height, so the
   * figure written on the picture is a placeholder. `--board` is worked out
   * from it, so the whole board stands in the window under the bar.
   */
  let aspect = $state(1);
  const t = $derived(data.t);

  // svelte-ignore state_referenced_locally
  let asked = $state<MomentInput>({ ...data.moment });
  // svelte-ignore state_referenced_locally
  $effect(() => {
    asked = { ...data.moment };
  });

  const board = $derived(data.result?.liuren);
  const moment = $derived(data.result?.moment);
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
   * The lens: what the reader asked to see on the board, if anything. The
   * state, its fragment and what a press does are `HeldLens`'s; what is this
   * section's is how a name and a seat are said.
   */
  const lens = $derived<LiurenLens | undefined>(data.result?.lens);

  /** How the board's names and seats are said, shared with the consultation. */
  const words = $derived(liurenWords(board as LiurenBoard | undefined, t));

  const held = new HeldLens({ lens: () => lens, t: () => t, words: () => words });

  let busy = $state(false);
  let panel: FormPanel | undefined = $state();

  // The address the answer was laid for, so the picture and the words agree.
  const address = $derived(
    momentQuery(
      { ...data.moment, date: moment?.input.date ?? data.moment.date, time: moment?.input.time ?? data.moment.time },
      { lang: t.locale },
    ),
  );

  const plate = $derived(`/api/liuren/plate?${address}&scheme=${appearance.current}&bare=true`);

  /**
   * The same board, drawn for paper.
   *
   * An `<img>` carries its colours in its address, so no stylesheet here can
   * turn a dark board light on its way to a printer. A second copy in the
   * light scheme, hidden on screen, warmed as soon as the board is laid —
   * `beforeprint` is synchronous and cannot wait for a picture. Exactly the
   * pair the chart draws, for exactly the reason set out there.
   */
  const onPaper = $derived(appearance.current !== 'light');
  const paper = $derived(`/api/liuren/plate?${address}&scheme=light&bare=true`);
  $effect(() => {
    if (!board || !onPaper) return;
    const warm = new Image();
    warm.src = paper;
    void warm.decode().catch(() => {});
  });

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    busy = true;
    try {
      const query = momentQuery(asked);
      // The lens goes with it: it is in the fragment, and a new board is
      // looked at the same way.
      const fragment = held.fragment;
      await goto(`${page.url.pathname}${query ? `?${query}` : ''}${fragment ? `#${fragment}` : ''}`, {
        replaceState: true,
        noScroll: true,
        keepFocus: true,
      });
    } finally {
      busy = false;
    }
    if (!data.failure && data.result) await panel?.close();
  }

</script>

<svelte:window onclick={held.pressedOutside} onkeydown={held.escaped} />

<PageHead {t} />

<!-- The heading, and under it what this section is, said to somebody who has
     not met the art. Two paragraphs, two columns: see `SectionIntro`. -->
<SectionIntro {t} />

<FormPanel {t} bind:this={panel} closable={board !== undefined} onsubmit={submit}>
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
      board="liuren"
    />
    <SubmitButton {t} label="cli.heading.liuren" {busy} />
  {/snippet}
  {#snippet controls()}
    {#if board}
      <Takeaway {t} copyLabel="form.copyBoard" copyUrl="/api/liuren/text?{address}" {address} />
    {/if}
  {/snippet}

  {#snippet summary()}
    {data.moment.date || '—'}
    {data.moment.time}
    {where ? `· ${where}` : ''}
  {/snippet}
</FormPanel>

{#if failure}<p class="failure" role="alert">{failure}</p>{/if}

{#if board}
  <div class="result board-measure" class:stale={busy} aria-busy={busy} style:--aspect={aspect}>
    <!-- The bench: the board, and beside it the key to its names. See
         `docs/architecture.md` § "The bench". -->
<p class="cast-at">
      {t('consult.castAt', {
        when: `${moment.input.date} ${moment.input.time.slice(0, 5)}`,
      })}{where ? ` · ${where}` : ''}
    </p>
    <div class="bench">
      <div class="board leaf" class:swapped={onPaper}>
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
        {#if onPaper}<img src={paper} alt="" width="900" height="900" class="paper" />{/if}
        <p class="laid">
          {t(`label.stem.${board.day.stem.id}` as MessageKey)} ·
          {t(`label.branch.${board.day.branch.id}` as MessageKey)}
          <span class="glyph">{board.day.hanzi} · {board.hour.hanzi}</span> ·
          {t('cli.field.yuejiang')}
          <span class="glyph">{board.yuejiang.hanzi} {board.yuejiang.branch.hanzi}</span>
        </p>
        <LayerLegend {t} board="liuren" />
      </div>
      <div class="side">
        <!-- The circle, the mode and the lens. -->
        <LensSide {t} {held} />
      </div>
      <!-- The key to the names, under the board and outside the column: what
           grows in the column as the lens is used must move nothing under it. -->
      <div class="under"><NameKey
          {t}
          groups={data.result ? liurenKeyOf(data.result.readings, data.result.liuren, t) : []}
          inView={held.inView}
        /></div>
    </div>

    <!-- What the lens draws, said in words, at the page's measure. -->
    <LensReading {t} {held} />

    <div>
      <LiurenReading {board} {t} {moment} />
      <Schools
        {t}
        board="liuren"
        options={board.options}
        layers={moment.options}
        laidBy={data.result?.laidBy}
      />

    </div>
  </div>
{/if}

<style>

  /* One column with a floor of zero, so that the table under the board
     scrolls inside its own frame instead of widening the page. The same rule
     the 七政四餘 board carries, and written out where that one is: this board
     has the narrower tables and only broke at about 360px, which is a phone
     rather than a corner case. */
  .result {
    transition: opacity 0.15s ease-out;
    display: grid;
    gap: 2rem;
    grid-template-columns: minmax(0, 1fr);
  }
  .stale { opacity: 0.5; }

  /* Centred, as the chart's board is, and now at the chart's measure as well:
     `--board` in `app.css`. An earlier version pushed the picture to the
     margin so that it shared a left edge with the reading; sharing an **axis**
     is the same fix made on the right half — the words are centred as a block
     under it and stay left-aligned inside themselves, because a centred line
     of prose is a line nobody can come back to. */
  .board img, .screen { width: 100%; inline-size: var(--board); height: auto; display: block; margin-inline: auto; }
  .board .paper { display: none; }

  .failure { color: var(--alarm); }

  @media (prefers-reduced-motion: reduce) {
    .result { transition: none; }
  }

  /**
   * On paper.
   *
   * The picture swaps for the copy drawn in the colours of a sheet, and the
   * button that started the printing does not print itself. What the table
   * under it owes a printer is settled in `LiurenReading`, where the table is.
   */
  @media print {
    .result { display: block; }
    /* Only where there is a copy to swap in: in the light scheme there is
       none, and hiding the board would print a sheet with a hole in it. */
    .swapped .screen { display: none; }
    .board .paper { display: block; }
  }
</style>
