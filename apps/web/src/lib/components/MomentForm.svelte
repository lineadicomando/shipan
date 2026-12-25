<script lang="ts">
  import Choice from './Choice.svelte';
  import Named from './Named.svelte';
  import type { Snippet } from 'svelte';
  import type { MessageKey, Translator } from '@shipan/i18n';
  import type { Location } from '$lib/moment';
  import LocationSearch from './LocationSearch.svelte';

  import {
    choose,
    ofLayer,
    offered,
    offeredValues,
    shown,
    wire,
    type Chosen,
    type Divergence,
    type Families,
  } from '$lib/parameters';

  let {
    t,
    date = $bindable(''),
    time = $bindable(''),
    place = $bindable<Location | undefined>(undefined),
    latitude = $bindable(''),
    longitude = $bindable(''),
    timezone = $bindable(''),
    trueSolarTime = $bindable(true),
    chosen = $bindable<Chosen>({}),
    board = undefined,
    families = false,
    when = 'fields',
    openLegend,
    beside,
    extra,
    extraLegend,
    extraSet = 0,
  }: {
    t: Translator;
    date?: string;
    time?: string;
    place?: Location | undefined;
    /**
     * The place said in degrees — a refinement of the one above, or the whole
     * of it. Passed straight through: the field that asks for a place is the
     * field that has to be able to sharpen one, and every section that has
     * the first has the second by having it. See `LocationSearch`.
     */
    latitude?: string;
    longitude?: string;
    timezone?: string;
    /**
     * The one divergence that is not a list, and the one this asks for by
     * name: a boolean is a checkbox, and `docs/parameters.md` says so where it
     * says everything else is a value.
     */
    trueSolarTime?: boolean;
    /**
     * Every other divergence in force, keyed by the name it travels under.
     *
     * One field rather than one per school. What is offered is read off the
     * declaration in `$lib/parameters` — the board's own and the layers' —
     * so a value that lands in the engine is a control here the same day, and
     * the markup below has no idea which boards exist. It replaced four
     * `$bindable` props, four `<select>` blocks with their options written out
     * by hand, and four lines in the count on the summary.
     *
     * Written back whole and never a key at a time: what a reader has chosen
     * is a read-only record — an address is read into it and the engine is
     * handed it — so choosing replaces it.
     */
    chosen?: Chosen;
    /**
     * Which board's divergences to offer beside the layers' — the section's
     * own, or the instrument a consultation is set to.
     *
     * Absent where the moment is not laid on a board at all: the scan asks for
     * an interval and offers the pillars' two and dunjia's, since what it
     * walks is charts.
     */
    board?: string | undefined;
    /**
     * The families of the board this lays: all of them, with the choice asked
     * here, on 奇門's section; a list on the consultation, which asks it itself.
     */
    families?: Families;
    /**
     * A name for the fields this asks in the open, where they need one.
     *
     * Given only where the section around it puts another named group beside
     * them — the consultation does, and there the place would otherwise be the
     * one thing on the panel standing outside every box. Left off everywhere
     * else, because a box around the only group there is names it twice.
     */
    openLegend?: MessageKey;
    /**
     * Where the date and the time are asked for.
     *
     * `fields` — beside the place, because the moment *is* the question: a
     * chart of a date, an interval, four pillars of a birth.
     *
     * `options` — under the disclosure, empty, and empty means now. That is
     * the consultation: the chart is cast for the instant the question is
     * put, and a reader who wants another instant can still say so. A field
     * a section fills in for nine readers out of ten is a field that belongs
     * where the tenth can find it, not in front of all of them.
     */
    when?: 'fields' | 'options';
    /**
     * Anything else a section asks for in the open, under the moment.
     *
     * The counterpart of `extra`, and the line between them is whether the
     * board is a function of it. 八字 and 紫微斗數 read the sex to run the
     * 大運 and the 大限, so a board laid without it is a smaller board than
     * the one that was asked for: that is a field, and a field stands where
     * the date and the place stand. Behind the fold it read as a refinement
     * somebody could decline, and it stood under the options rather than over
     * them, which put it after the one thing on the panel that can be shut.
     */
    beside?: Snippet;
    /**
     * Anything else a section wants under the same disclosure.
     *
     * A field that changes what is asked rather than how the moment is read
     * belongs beside the other things a reader opens on purpose, not above
     * the button in the plain form.
     */
    extra?: Snippet;
    /** What that group is called. A group of fields with no name is a list. */
    extraLegend?: MessageKey;
    /** How many of the extras are filled in, for the count on the summary. */
    extraSet?: number;
  } = $props();

  /** Unique within the page: two forms may stand on one, and ids may not. */
  const uid = $props.id();

  /**
   * How much is set in there, counted for the one line the reader can see.
   *
   * A disclosure hides what is inside it, including what somebody put there —
   * come back to a page whose address carried a date and a birth and the
   * options read exactly like the options of a form with nothing in them. So
   * the summary carries the count, and a form that arrives with something set
   * opens itself rather than waiting to be found.
   *
   * Only what departs from what the engine would have done anyway is counted:
   * an untouched form says nothing, which is the point of saying anything.
   */
  function set(): number {
    let count = extraSet;
    // Only under the disclosure. Where they stand in the open the reader is
    // looking at them, and a badge counting a field in plain sight is noise.
    if (when === 'options') {
      if (date) count += 1;
      if (time) count += 1;
    }
    if (!trueSolarTime) count += 1;
    // Every divergence standing somewhere other than where the engine would
    // have left it, counted off the declaration rather than named one by one.
    for (const row of offered(board, families)) {
      if (chosen[wire(row)] && chosen[wire(row)] !== row.fallback) count += 1;
    }
    return count;
  }

  const changed = $derived(set());
  // svelte-ignore state_referenced_locally
  let open = $state(set() > 0);
</script>

<!-- The date and the time, in whichever of the two places this section asks
     for them. One markup, so they are the same pair either way. -->
{#snippet moment()}
  <label>
    {t('cli.column.day')}
    <!-- ISO whatever the locale: a shared address must mean one thing. -->
    <input
      type="date"
      bind:value={date}
      aria-describedby={when === 'options' ? `${uid}-now` : undefined}
    />
  </label>
  <label>
    {t('cli.column.hour')}
    <input
      type="time"
      bind:value={time}
      aria-describedby={when === 'options' ? `${uid}-now` : undefined}
    />
  </label>
{/snippet}

<!--
  One divergence, handed to the control every choice on this site is asked
  with. What is read off the row is the question, the values, and the note
  standing under the one in force; the rest is `Choice`, where the argument
  for radios and for the question being a `legend` is written.
-->
{#snippet divergence(row: Divergence)}
  {@const name = wire(row)}
  {@const value = chosen[name] ?? row.fallback}
  {@const note = row.notes?.[value]}
  <Choice
    ask={t(row.label!)}
    values={offeredValues(row, chosen).map(([option, said]) => ({
      value: option,
      said: t(said),
    }))}
    chosen={value}
    onchoose={(option) => (chosen = choose(row, option, chosen))}
    note={note ? t(note, { [row.id]: value }) : undefined}
  />
{/snippet}

<!--
  How the moment is read, which is the same set of choices wherever the moment
  came from. Last under the disclosure: it is what a reader changes once, if
  ever, and never on the way to asking something.

  **Two groups and not one list**, along the line `wire` already draws. A
  board's divergences are that art's and are asked in its section alone; the
  layers' say how an instant is read into pillars and are asked under every
  board there is. Run together they came out interleaved — two Qi Men choices,
  two about the calendar, two more Qi Men — and a reader had no way to see
  which of the six belonged to the art they had come for. The section's own
  lead, since that is what was opened; how the instant is read follows, being
  the same question on every section.

  Neither group knows which board it is on: what is in each comes from
  `$lib/parameters`, so a school landing in the declaration lands here.
-->
{#snippet reading()}
  {@const rows = offered(board, families).filter((row) => shown(row, chosen))}
  {@const own = rows.filter((row) => !ofLayer(row))}
  {@const layers = rows.filter((row) => ofLayer(row))}
  {#if own.length > 0}
    <fieldset>
      <legend>{t('form.group.board')}</legend>
      <div class="stack">
        {#each own as row (wire(row))}{@render divergence(row)}{/each}
      </div>
    </fieldset>
  {/if}
  <fieldset>
    <legend>{t('form.group.instant')}</legend>
    <div class="stack">
      <label class="check">
        <input type="checkbox" bind:checked={trueSolarTime} />
        <span>{t('form.trueSolarTime')}</span>
      </label>
      {#each layers as row (wire(row))}{@render divergence(row)}{/each}
    </div>
  </fieldset>
{/snippet}

  <!-- What is asked in the open, side by side where there is room and stacked
       where there is not. Three things where the moment is the question, and
       one where it is now: the place, which fixes the hour wherever the
       instant came from. -->
  {#if openLegend}
    <fieldset class="open">
      <legend>{t(openLegend)}</legend>
      <div class="row" class:sole={when === 'options'}>
        {#if when === 'fields'}{@render moment()}{/if}
        <LocationSearch {t} bind:selected={place} bind:latitude bind:longitude bind:timezone />
      </div>
    </fieldset>
  {:else}
    <div class="row" class:sole={when === 'options'}>
      {#if when === 'fields'}{@render moment()}{/if}
      <LocationSearch {t} bind:selected={place} bind:latitude bind:longitude bind:timezone />
    </div>
  {/if}

  <!-- What the section asks for beside the moment, in the open and above the
       fold. See `beside`. -->
  {@render beside?.()}

  <details bind:open>
    <!-- A label, not the note: what a disclosure is called has to say what
         opening it offers. The note is information, and it belongs inside
         with the options it is about. -->
    <summary>
      {t('form.options')}
      {#if changed > 0}
        <!-- The number is read as a number by anyone who can see it beside
             the word. Anyone who cannot gets the sentence instead. -->
        <span class="badge" aria-hidden="true">{changed}</span>
        <span class="offscreen">{t('form.optionsSet', { count: changed })}</span>
      {/if}
    </summary>

    {#if when === 'options'}
      <fieldset>
        <legend>{t('form.moment')}</legend>
        <div class="stack">
          <div class="row pair">{@render moment()}</div>
          <!-- Under the two fields and tied to them: a date input has no
               placeholder to say what empty means, so the sentence has to. -->
          <p class="note" id="{uid}-now"><Named text={t('form.momentNote')} /></p>
          <!-- Only here, and only while there is an instant to leave: under a
               birth there is no now to go back to, and over empty fields the
               button would press to nothing. Named for the state it restores —
               empty — which the note above has just finished defining. -->
          {#if date || time}
            <button type="button" class="now" onclick={() => { date = ''; time = ''; }}>
              {t('form.momentNow')}
            </button>
          {/if}
        </div>
      </fieldset>
    {/if}

    <!-- Named or absent: a group with no name is one this board has no
         fields for. -->
    {#if extra && extraLegend}
      <fieldset>
        <legend>{t(extraLegend)}</legend>
        <div class="stack">{@render extra()}</div>
      </fieldset>
    {/if}

    <!-- Named boxes of its own, always: what is in here is two groups on
         every section, and a name apiece is what says where one ends. -->
    {@render reading()}
  </details>

<style>
  /*
   * Named like the groups under the disclosure, so a panel that has both reads
   * as one form rather than as a box beside some loose fields.
   *
   * No margin under it, and the reason is that this component has no single
   * root: the group in the open and the fold below it are two items of
   * whichever grid the page stacks them in, and that grid's gap is already
   * between them. A margin here was that gap counted twice — which is nothing
   * much where three fields stand over a fold, and a hole where the open group
   * holds one search box and the fold is one small line.
   */
  fieldset.open { margin: 0; }
  /*
   * As many columns as there is room for, and no breakpoint anywhere.
   *
   * `auto-fit` asks the row how much room it was given rather than asking the
   * screen how wide it is: the same three fields come out in three columns on
   * a page, in two on a tablet and in one on a phone, and the panel they sit
   * in is free to be any width without this having to know.
   */
  /*
   * The bound is on the row and not on the column, and it has to be.
   *
   * The three of them shared whatever the panel had, so on a wide page a field
   * for a date came out twenty rems long — a box the width of a sentence
   * holding eight characters, which reads as a mistake and is one. But capping
   * the *track* caps it on a phone too, and there a field narrower than the
   * screen is the mistake in the other direction. Capping the row leaves the
   * columns at `1fr`: they still divide whatever they are given, and what they
   * are given stops at a width three fields can honestly use.
   *
   * `min-inline-size: 0` is not hygiene here, it is what makes the cap safe.
   * `auto-fit` counts its repetitions against the available space, and where
   * that space is indefinite — which is exactly what sizing this row as an
   * item of the form's own grid asks for — it counts them against the
   * `max-width` instead. So the row's minimum became three whole columns, and
   * on a phone it carried the fields off the right of the screen. At zero the
   * minimum is the container's, and `auto-fit` settles on the one column that
   * fits.
   */
  .row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.9rem;
    max-width: 46rem;
    min-inline-size: 0;
  }
  /* The same cap, taken down to what the row actually holds: a width for
     three fields around one is a search box the length of the page, and a
     field far wider than what goes in it reads as the wrong field. */
  .sole { max-width: 22rem; }
  /* Two columns and not one: the cap has to clear two whole tracks *and* the
     gap between them, or `auto-fit` counts the room for one and stacks a date
     over a time that belong on a line together. */
  .pair { max-width: 28rem; }
  /* Each field keeps its own height and hangs from the top of the row: a
     chosen place makes the row taller, and stretching would push the fields
     beside it down along with it. */
  .row > :global(*) { align-self: start; }
  label { display: grid; gap: 0.2rem; font-size: 0.9em; color: var(--faint); }
  label :global(input) { color: var(--ink); }
  /* The one divergence that is a checkbox, dressed like an answer inside a
     `Choice` so that the group it stands at the head of reads as one list.
     `start` for the same reason: the words may take two lines. */
  .check { display: flex; gap: 0.45rem; align-items: start; }
  .check input { margin-block-start: 0.2em; }
  .check span { color: var(--ink); }
  summary { cursor: pointer; color: var(--faint); font-size: 0.85em; }
  details { display: grid; gap: 0.6rem; }
  /* The options are read, not filled in: a line of prose stays a line the eye
     can come back from, however wide the panel is. */
  details label:not(.check) { max-width: 26rem; }
  .note { margin: 0; color: var(--faint); font-size: 0.8em; max-width: 42rem; }

  /* A link and not a block: it undoes a detour, it does not submit anything,
     and a filled button under the fields would outrank the one that asks. */
  .now {
    justify-self: start;
    border: 0;
    padding: 0;
    background: none;
    color: var(--faint);
    font: inherit;
    font-size: 0.85em;
    text-decoration: underline;
    text-underline-offset: 0.2em;
    cursor: pointer;
  }
  .now:hover, .now:focus-visible { color: var(--ink); }

  /*
   * A group of fields, named — and named to the machine as well.
   *
   * `fieldset` and `legend` are what a screen reader reads out before every
   * field in the group, which is how «Date» comes out as the date of a birth
   * rather than the date of the chart. A paragraph in bold over the same
   * fields looks identical and says it to nobody.
   *
   * The fields hang in a `div` and not off the fieldset itself: a `legend` is
   * laid out by rules of its own, and a fieldset made a grid puts it wherever
   * the browser happens to think it belongs.
   */
  fieldset { border: 0; margin: 0; padding: 0; min-inline-size: 0; }
  /* On top of the gap between them: a group is a step apart from the group
     above it, not another field in the same list. */
  fieldset + fieldset { margin-top: 0.9rem; }
  /* In the ink and a shade heavier than the labels under it. Set in the same
     grey at the same weight, a name for a group of fields reads as one more
     label, and then the groups are three lists nobody can see the edges of. */
  legend { padding: 0 0 0.45rem; font-size: 0.9em; font-weight: 600; color: var(--ink); }
  .stack { display: grid; gap: 0.6rem; }

  /* How much is set behind a summary that says nothing about it. Small,
     round, in the ink rather than in a colour that means nothing here. */
  .badge {
    display: inline-block;
    min-inline-size: 1.5em;
    padding-inline: 0.4em;
    border-radius: 999px;
    background: var(--ink);
    color: var(--ground);
    font-size: 0.8em;
    line-height: 1.5;
    text-align: center;
  }
</style>
