<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { momentQuery, sayFailure, sayPlace, type MomentInput } from '$lib/moment';
  import BaziReading from '$lib/components/BaziReading.svelte';
  import CalendarAndAlmanac from '$lib/components/CalendarAndAlmanac.svelte';
  import FormPanel from '$lib/components/FormPanel.svelte';
  import Choice from '$lib/components/Choice.svelte';
  import MomentForm from '$lib/components/MomentForm.svelte';
  import PageHead from '$lib/components/PageHead.svelte';
  import Schools from '$lib/components/Schools.svelte';
  import { HeldLens } from '$lib/held-lens.svelte';
  import { baziWords } from '$lib/lens-words';
  import type { BaziLens } from '@shipan/core';
  import LensReading from '$lib/components/LensReading.svelte';
  import LensSide from '$lib/components/LensSide.svelte';
  import PillarBoard from '$lib/components/PillarBoard.svelte';
  import SectionIntro from '$lib/components/SectionIntro.svelte';
  import SubmitButton from '$lib/components/SubmitButton.svelte';
  import { genderValues } from '$lib/instruments';
  import Takeaway from '$lib/components/Takeaway.svelte';

  let { data } = $props();
  const t = $derived(data.t);

  // The fields are edited, so they are state; the address is what they were
  // last asked as, so arriving at one puts them back.
  // svelte-ignore state_referenced_locally
  let asked = $state<MomentInput>({ ...data.moment });
  // svelte-ignore state_referenced_locally
  let gender = $state(data.gender);
  $effect(() => {
    asked = { ...data.moment };
    gender = data.gender;
  });

  const result = $derived(data.result);
  const failure = $derived(data.failure ? sayFailure(t, data.failure) : '');

  /**
   * Where the answer says it was cast, on the bar and on paper.
   *
   * The place if that is all there is, and the coordinates with it when they
   * were given: a line saying only «Roma» over a board laid at a pair of
   * degrees somebody typed would be claiming a place that was refined away.
   */
  const where = $derived(sayPlace(data.moment));

  let busy = $state(false);
  let panel: FormPanel | undefined = $state();

  /**
   * What the pillars are still waiting for.
   *
   * The date, and nothing else: the place refines the hour and the sex only
   * turns the luck cycles, so a reading without either is shorter rather than
   * wrong. Without a date there is no reading at all — see `+page.ts`.
   */
  const needed = $derived(asked.date ? undefined : ('form.needed.date' as const));

  /**
   * The same pillars, for whatever is asked of them in words.
   *
   * Pinned to the instant the answer was cast for rather than to the fields,
   * as on every other section: the hour the transcript is fetched for has to
   * be the hour the columns on screen were cut from. The sex travels with it,
   * because the decade cycles are in the transcript and their direction is
   * read off it — an address that dropped it would copy a shorter reading
   * than the page is showing.
   */
  const address = $derived(
    momentQuery(
      {
        ...data.moment,
        date: result?.moment.input.date ?? data.moment.date,
        time: result?.moment.input.time ?? data.moment.time,
      },
      { gender: data.gender, lang: t.locale },
    ),
  );

  /** The lens: what the reader asked to see on the pillars, if anything. The rest is `HeldLens`'s. */
  const words = $derived(baziWords(result?.bazi, t));
  const held = new HeldLens({ lens: () => result?.lens as BaziLens | undefined, t: () => t, words: () => words });

  /** Reading is navigating: the address holds the moment, here and on the chart. */
  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    busy = true;
    try {
      const query = momentQuery(asked, { gender });
      // The lens goes with it: it is in the fragment, and a new birth is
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
    // The fields withdraw once they have answered, and stay for a failure:
    // what has to be corrected is in them.
    if (!data.failure && data.result) await panel?.close();
  }
</script>

<svelte:window onclick={held.pressedOutside} onkeydown={held.escaped} />

<PageHead {t} />

<!-- The heading, and under it what this section is, said to somebody who has
     not met the art. Two paragraphs, two columns: see `SectionIntro`. -->
<SectionIntro {t} />

<FormPanel {t} bind:this={panel} closable={result !== undefined} onsubmit={submit}>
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
      board="bazi"
    >
      <!-- Asked for, never assumed: only the direction of the cycles needs it,
           and the question says so rather than leaving it to be guessed.

           In the open and over the fold, which is what `beside` is for: the
           pillars run their decades from it, so it is a field of the birth
           like the hour, and not a way of reading one. -->
      {#snippet beside()}
        <Choice
          ask={t('form.gender')}
          values={genderValues(t)}
          chosen={gender}
          onchoose={(value) => (gender = value)}
        />
      {/snippet}
    </MomentForm>
    <SubmitButton {t} label="cli.heading.reading" {busy} {needed} />
  {/snippet}
  {#snippet controls()}
    {#if result}
      <!-- The same corner the other sections keep them in: nothing here is
           worth stepping, but a cast board is worth taking away. -->
      <Takeaway {t} copyLabel="form.copyPillars" copyUrl="/api/bazi/text?{address}" {address} />
    {/if}
  {/snippet}
  {#snippet summary()}
    {data.moment.date || '—'}
    {data.moment.time}
    {where ? `· ${where}` : ''}
  {/snippet}
</FormPanel>

{#if failure}<p class="failure" role="alert">{failure}</p>{/if}

{#if result}
  <!-- Spent while the next reading is on its way, rather than swapped without
       warning: see the chart, where the same rule holds. -->
  <div class="result board-measure" class:stale={busy} aria-busy={busy}>
    <!-- The bench: the four pillars at a glance and the lens beside them,
         then the same four read out in full. -->
<p class="cast-at">
      {t('consult.castAt', {
        when: `${result.moment.input.date} ${result.moment.input.time.slice(0, 5)}`,
      })}{where ? ` · ${where}` : ''}
    </p>
    <div class="bench">
      <div class="plate-row">
        <PillarBoard pillars={result.bazi.pillars} {t} {held} />
        <!-- On a sheet alone: the pillars in brief, and what they were cast from. -->
        <div class="facts">
          <BaziReading bazi={result.bazi} {t} side />
          <CalendarAndAlmanac moment={result.moment} {t} almanac={false} />
        </div>
      </div>
      <div class="side"><LensSide {t} {held} /></div>
    </div>
    <!-- What the lens draws, said in words, at the page's measure. -->
    <LensReading {t} {held} />
    <BaziReading bazi={result.bazi} {t} />

    <!--
      The calendar the pillars were cast from, and here the case is stronger
      than on the chart: there the term decides the ju, here the 節 decides one
      of the four columns above it. A birth three hours from 立秋 stood on a
      boundary, and until this line the page gave no sign of it.

      Without the almanac, and that is the component's own rule rather than an
      exception to it — see `CalendarAndAlmanac`. 曆注 weighs a day as the
      occasion of an undertaking; a birth is not one, and beside pillars read
      as a person the page would be read as a remark about the person.

      The component carries no measure of its own — it is laid out by whatever
      holds it, on the chart at the full width of the page — and here that is
      the page too: the reading above it and the schools below it both run
      wall to wall, so it needs no box to keep it on their axis.
    -->
    <CalendarAndAlmanac moment={result.moment} {t} almanac={false} onSide />
    <!-- Which schools laid the pillars, last, as in every section. -->
    <Schools
      {t}
      board="bazi"
      options={result.bazi.options}
      layers={result.moment.options}
      laidBy={result.laidBy}
    />
  </div>
{/if}

<style>
  /* What is read *off* the pillars is dressed in `BaziReading`, which is where
     that markup went: a style left behind here would be one nobody could find
     from the thing it styles. */
  /* The one field the pillars ask for beyond the moment is a `Choice` now,
     and dressed there: it is the same control the options are asked with, and
     a copy of its measure here would be the one that drifts. */
  /* The measure everything under the plate is set at is the page's, and is
     `.reading` in `app.css`: nothing here has one of its own to name. */
  .result { transition: opacity 0.15s ease-out; }
  .stale { opacity: 0.5; }
  .failure { color: var(--alarm); }
  @media (prefers-reduced-motion: reduce) {
    .result { transition: none; }
  }
</style>
