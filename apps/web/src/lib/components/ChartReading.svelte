<!--
  A chart said in full: the ju, the nine palaces, the configurations.

  Everything the two places that show a chart have in common, which since the
  board came to the scan is everything either of them shows. It exists because
  they were about to hold two copies of it — and the copy that drifts is never
  the one being looked at.

  What it deliberately does *not* hold is the drawing. The picture is sized by
  the room its container has, and those two rooms are not alike: a page gives
  it the measure of the reading, a dialog gives it whichever of the window's
  two dimensions runs out first. So each caller draws its own board and hands
  this the words that go under it.
-->
<script lang="ts">
  import { glyph } from '$lib/glyph';
  import type { MessageKey, Translator } from '@shipan/i18n';
  import type { QimenChart } from '@shipan/core';
  import HexagramTable from './HexagramTable.svelte';
  import PalaceTable from './PalaceTable.svelte';
  import CalendarAndAlmanac from './CalendarAndAlmanac.svelte';
  import PillarPlate from './PillarPlate.svelte';

  /**
   * The chart as data, not as a type.
   *
   * The client imports only types from `core`, and a value import would drag
   * the ephemerides and a native module into the browser bundle. What arrives
   * here has crossed HTTP as JSON in any case.
   */
  /**
   * `palaces` is whether the nine palaces are part of this, or the caller's.
   *
   * Six columns of two lines is the widest thing a chart has to show, and it
   * does not fit in a column beside a drawing — it scrolls sideways there
   * before it has shown one palace whole, which is a table nobody can read.
   * A caller laying the reading out in two columns takes the table off this
   * and puts it under both, at the width it needs. It is still one component's
   * worth of markup: `PalaceTable` was always its own, and what this exists to
   * keep in one place is the ju, the horses and the configurations.
   */
  /**
   * `wide` is whether this reading stands under a board of the page's width.
   *
   * It does in the two sections that give the drawing a page to itself, and
   * there the ju and the four pillars are the caption to that drawing: they
   * take its measure and centre on it, the way the drawing's own caption sits
   * centred above the grid. It does not in the scan's dialog, where the words
   * are a column beside the board and a heading centred in a column is a
   * heading that has lost its left edge.
   */
  /**
   * `pillars` is whether the four pairs are drawn here, or the caller's.
   *
   * The 奇門 section sets the Four Pillars' own plate over its board, whole,
   * and the pairs drawn again under it would be the same four twice.
   */
  /**
   * `side` is this reading's share of what a sheet sets beside the pillars'
   * plate, and nothing else of it: `.facts` in `app.css`.
   */
  let {
    chart,
    t,
    palaces = true,
    wide = false,
    pillars = true,
    side = false,
  }: {
    chart: QimenChart;
    t: Translator;
    palaces?: boolean;
    wide?: boolean;
    pillars?: boolean;
    side?: boolean;
  } = $props();

  /** Largest to smallest, as every almanac and the drawing's caption have it. */
  const PILLARS = ['year', 'month', 'day', 'hour'] as const;

  /**
   * The chart's own four pairs, in the shape the squares are drawn from.
   *
   * A god and a stage are not among them and that is the whole of the
   * mapping: the engine hands a Qi Men chart four `Ganzhi`, and what the
   * other method reads off them stays in the other method's section.
   */
  const squares = $derived(
    PILLARS.map((position) => ({ position, ganzhi: chart.moment.pillars[position] })),
  );

</script>

{#snippet theJu()}
<p class="ju" class:on-side={!pillars && !side}>
  {chart.ju.yang ? t('cli.value.yangDun') : t('cli.value.yinDun')}
  {chart.ju.number} · {t(`label.yuan.${chart.ju.yuan}` as MessageKey)}
  <!-- Under zhirun the ju's term deserves saying: it can be one the Sun has
       not reached yet, or a repeated one — the intercalation. -->
  {#if chart.options.method === 'zhirun'}
    · <span class="glyph">{chart.ju.leap ? '閏' : ''}{chart.ju.term.hanzi} {chart.ju.leap ? 'rùn' : ''}{chart.ju.term.pinyin ?? ''}</span>
    {chart.ju.leap
      ? t('cli.value.leapTerm', { term: t(`label.term.${chart.ju.term.id}` as MessageKey) })
      : t(`label.term.${chart.ju.term.id}` as MessageKey)}
  {/if}
</p>
{/snippet}

{#snippet theHorses()}
<ul class="horses" class:on-side={!pillars && !side}>
  <!-- The chief and the chief gate, which the drawing closes on when it
       travels alone. Guarded like the horses below, and for their reason. -->
  {#if chart.chief && chart.chiefGate}
    <li>
      {t('cli.field.chief')}:
      {t(`label.star.${chart.chief.star.id}` as MessageKey)}
      <span class="glyph">{glyph(chart.chief.star)}</span>
    </li>
    <li>
      {t('cli.field.chiefGate')}:
      {t(`label.gate.${chart.chiefGate.gate.id}` as MessageKey)}
      <span class="glyph">{glyph(chart.chiefGate.gate)}</span>
    </li>
  {/if}
  {#each chart.horses ?? [] as horse}
    <li>
      {t(`label.horse.${horse.from}` as MessageKey)}:
      {t(`label.branch.${horse.branch.id}` as MessageKey)}
      <span class="glyph">{glyph(horse.branch)}</span>
      <!-- A middle dot and not a dash, because what stands on the other side
           of it is a glyph. A dash beside hanzi is read as one of them — 一 is
           a character this engine prints, inside 知一 — and the mark is here
           joining a name to the palace it stands in, where nothing is lost by
           using the separator the footer and the titles already use. -->
      · {horse.palace}
    </li>
  {/each}
</ul>
{/snippet}

{#if side}
{@render theJu()}
<CalendarAndAlmanac moment={chart.moment} {t} almanac={false} />
{@render theHorses()}
{:else}

<!--
  The ju and the four pillars, as one block with a measure of its own.

  What the chart was cast from, and under a board it is the board's caption:
  the drawing sets its own caption centred over the grid, and these two do the
  same under it. Which is what the box is for — the ju is centred on the
  pillars because the two are one thing, not because a line of text was
  centred on a page.
-->
<div class="cast" class:wide>
<div class="captioned">
{@render theJu()}

<!--
  The four pillars of the instant.

  Not an addition to the chart: they are what it was cast from. The ju is
  counted from the term and the hour, the chief and the gate from the day,
  both post horses from a branch below — so a board read without them is a
  board whose every number has to be taken on trust. The drawing has carried
  them in its caption since it had one; the page had them only in the picture,
  which is `alt=""`, uncopyable, and unreadable to a screen reader.

  Drawn and not listed, everywhere the board is. Four tinted cells are taken
  in at a glance where a line of four pairs has to be read, and it is the form
  every calculator that shows this board shows them in — which is where the
  reader has met them. The plate asks the room it was given how many columns
  it can have, so the same four fit the page under a board and the column of
  the scan's dialog beside one.

  The pair and nothing beside it, where this is drawn — the consultation and
  the scan's dialog. The 奇門 section draws the Four Pillars' own plate over
  its board instead, with the gods, the stages and what the branches conceal,
  and asks this for none (`pillars`).
-->
{#if pillars}<PillarPlate pillars={squares} {t} {wide} />{/if}
</div>

<!--
  The calendar the chart was cast from, and the almanac page it was read
  beside — named apart, because they are two relations and not one list. See
  `CalendarAndAlmanac`.
-->
<CalendarAndAlmanac moment={chart.moment} {t} onSide={!pillars} />
</div>

<!--
  Both post horses, never one of them.

  日馬 and 時馬 are two things the tradition names apart, and showing whichever
  one the software preferred would be a school chosen in a line of markup.
  Which of them bears on a question is the reader's, as the errand of a gate is.

  Guarded, and the guard is not superstition. A chart is cached `private` for a
  day, and the dialog reads one over `fetch`: a reader who was here yesterday
  holds yesterday's JSON, and the first thing a field added to the engine meets
  is a chart cast before it existed. Without this the whole reading throws and
  the dialog sits on «working» for ever — which is exactly what it did, once,
  against a response left over from before the field was built.
-->
{@render theHorses()}

<!-- Six columns of two lines each: on a narrow screen the table scrolls
     inside its frame rather than taking the page with it. -->
{#if palaces}
  <div class="scroller"><PalaceTable palaces={chart.palaces} {t} /></div>

  <!--
    The gate over the palace, named, and the rule stated *under* the table
    rather than over it: the eight rows show the pairing working, and a reader
    who has followed them arrives at the note wanting the source rather than
    the instruction. A heading over it would announce a table that announces
    itself, the four columns saying what this is before any prose could.

    Guarded on the field and not on the flag: a chart is cacheable private for
    a day, so this meets charts cast before the hexagram existed.
  -->
  {#if chart.palaces.some((cell) => cell.hexagram)}
    <div class="scroller"><HexagramTable palaces={chart.palaces} {t} /></div>
    <p class="note">{t('cli.note.hexagrams')}</p>
  {/if}
{/if}

{#if chart.patterns.length > 0}
  <section class="whole">
  <h2>{t('cli.heading.patterns')}</h2>
  <ul class="patterns">
    {#each chart.patterns as pattern}
      <li>
        {t(`label.pattern.${pattern.id}` as MessageKey)}
        <!-- A middle dot, for the reason the horses above carry one. -->
        {#if pattern.palace}· {pattern.palace}{/if}
        <span class="glyph">{glyph(pattern)}</span>
        <!--
          Written in words and in no colour. The fortune is an attribute of the
          arrangement, and green against red would turn a list of configurations
          into a verdict on the hour holding them, which is the one thing this
          is not.
        -->
        {#if pattern.valence}
          <span class="valence">
            {t(`label.valence.${pattern.valence.id}` as MessageKey)}
            <span class="glyph">{glyph(pattern.valence)}</span>
          </span>
        {/if}
      </li>
    {/each}
  </ul>
  </section>
{/if}
{/if}

<style>
  /*
   * Sized in `em` throughout, so the caller decides how loud this is.
   *
   * The same words are a page's answer and a column beside a drawing in a
   * dialog, and the second wants them a shade smaller. One `font-size` on the
   * element that holds this moves all of it together.
   */
  .ju { font-size: 1.1em; margin: 0 0 0.35rem; }
  /*
   * The note under the hexagram table: what the rule is and where it is
   * written. Set like the caption under the drawing, being the same kind of
   * sentence — it qualifies what is above it and is not itself a finding.
   */
  .note { color: var(--faint); font-size: 0.9em; margin: 0.5rem 0 0; }
  /*
   * The caption's measure, which is the board's: `--board`, in `app.css`.
   *
   * It used to be the expression written out a second time, marked as a
   * mirror, on the argument that a custom property set by two pages and read
   * here would hide the coupling instead of naming it. That held while it was
   * two pages coupled to one caption. It is now five boards and their
   * captions at one measure, and an expression copied into nine rules is not
   * a coupling anybody can see either — it is nine places to miss. The token
   * is defined once, for the site, and says what it is for where it is
   * defined.
   */
  .wide {
    inline-size: var(--board);
    margin-inline: auto;
  }
  .wide .ju { text-align: center; }
  /*
   * On paper the board stands at the left of its sheet, narrower than it, and
   * what is read off it takes the sheet's own width.
   *
   * And it stays with what it captions. A page break fell between the ju and
   * the four pillars, which left a line centred at the foot of one sheet over
   * a plate at the head of the next — a caption to nothing, twice. The
   * almanac under them breaks where its own parts allow.
   */
  @media print {
    .wide { inline-size: auto; }
    .wide .ju { text-align: start; }
    /* Nine rows fit a sheet, and Firefox leaves the heads of the columns alone
       at the foot of one and sets the first row on the next. */
    .captioned, .scroller, .whole, .horses { break-inside: avoid; }
  }
  /* Under the ju and above the board: they qualify the whole chart, as the ju
     does, and neither belongs to any one palace of it. */
  .horses {
    list-style: none;
    padding: 0;
    margin: 0 0 0.75rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 1rem;
    font-size: 0.9em;
    color: var(--faint);
  }
  /* The heading over the configurations is `.reading h2` in `app.css`, with
     the headings on every other board. */
  .patterns { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.25rem; }
  .glyph { margin-left: 0.5rem; color: var(--faint); font-size: 0.85em; }
  .valence { margin-left: 0.75rem; color: var(--faint); font-size: 0.9em; }
  .valence .glyph { margin-left: 0.25rem; }
</style>
