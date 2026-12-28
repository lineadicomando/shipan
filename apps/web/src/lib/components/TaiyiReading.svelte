<script lang="ts">
  import Named from './Named.svelte';
  import type { MessageKey, Translator } from '@shipan/i18n';
  import type { AnyTaiyiBoard, TaiyiFief, TaiyiPalace } from '@shipan/core';
  import { glyph } from '$lib/glyph';

  /**
   * A 太乙 board said in words, under the picture of it.
   *
   * Three tables. The first is what the year put where — the two eyes, the two
   * counts, the four generals — and it is laid out so that **the host's column
   * and the guest's are the same width and neither comes first**: naming the
   * two parties is the reader's first act, for the reason choosing a 用神 is,
   * and a layout that led with one of them would have made the choice.
   *
   * The sixteen gods are not listed here. They stand on the drawing above, each
   * in its own cell with its word under it and its reading in the tip.
   *
   * The second is the conditions, in the order the engine found them. The third
   * is the longer circuits — the gate on duty, the three bases,
   * the five blessings, the great circuit — each of which turns on a scale of
   * decades and is therefore the part of this board a reader is most likely to
   * be checking against a date.
   *
   * It takes the board as the API returns it. The client imports only types
   * from `core`: a value import would drag the ephemerides and a native module
   * into the browser bundle.
   */
  let { board, t }: { board: AnyTaiyiBoard; t: Translator } = $props();

  /** The boards of a day and of an hour, which have no circuits of years under them. */
  const ofDay = $derived('date' in board ? board : undefined);
  const ofHour = $derived('hour' in board ? board : undefined);
  const turned = $derived('dun' in board ? board : undefined);
  const ofYear = $derived('dun' in board ? undefined : board);

  const sides = $derived([
    { key: 'host', eye: board.wenchang, side: board.host, eyeWord: 'label.taiyi.wenchang', count: 'label.taiyi.hostCount' },
    { key: 'guest', eye: board.shiji, side: board.guest, eyeWord: 'label.taiyi.shiji', count: 'label.taiyi.guestCount' },
  ]);

  /** A palace of this board: the trigram, and the number *this* board gives it. */
  const seat = (palace: TaiyiPalace): string => `${glyph(palace)} ${palace.number}`;

  /**
   * 三基 — the three bases, each said over the period it runs on.
   *
   * The period is read off the fief and **not written here**. 卷五 gives the
   * three bases three different periods over one ring of twelve, and the
   * engine carries the number rather than leaving it to the reader for the
   * reason `TaiyiFief.period` states: 民基 at `1/1` is a base that moves every
   * year and can never say anything else, where a bare `1` beside a sovereign
   * at `23` reads as a structure newly begun — a fact nobody computed. Written
   * as literals in the markup, that number was one quantity kept in two
   * places, and the copy here could not be wrong in a way any test would see.
   */
  const bases = $derived<[MessageKey, TaiyiFief][]>(
    ofYear
      ? [
          ['label.taiyi.junji', ofYear.sanji.jun],
          ['label.taiyi.chenji', ofYear.sanji.chen],
          ['label.taiyi.minji', ofYear.sanji.min],
        ]
      : [],
  );
</script>

<div class="reading">
  {#if turned}
    <p class="caption">
      {#if ofDay}{ofDay.date} ·{:else}{t('cli.field.taiyiDay')}{/if}
      <span class="glyph">{glyph(turned.day)}</span>
      {#if ofHour}· {t('cli.field.taiyiHour')} <span class="glyph">{glyph(ofHour.hour)}</span>{/if}
      · {t('cli.field.taiyiDun')}
      <Named text={t(turned.dun === 'yang' ? 'cli.value.taiyiYang' : 'cli.value.taiyiYin')} />
    </p>
  {/if}
  <p class="caption">
    {t('label.taiyi.taiyi')}
    <strong>{seat(board.taiyi.palace)}</strong>
    <span class="glyph">{board.taiyi.year}/3</span>
    · {t('label.taiyi.ju')} <strong>{board.ju}</strong>
    <!-- Guarded: a board cached before the field existed has no 元. -->
    {#if board.yuan}
      · {t('label.taiyi.yuan')} <strong>{board.yuan.number}</strong>
      <span class="glyph">{glyph(board.yuan.head)}</span>
    {/if}
    · {t('label.taiyi.liuji')} <strong>{board.liuji.number}</strong>
    <span class="glyph">{board.liuji.year}/60</span>
  </p>

  <section class="whole">
    <h2>{t('cli.field.taiyiEyes')}</h2>
    <div class="scroller">
      <table class="eyes">
        <thead>
          <tr>
            <th scope="col"></th>
            <th scope="col">{t('cli.field.taiyiEyes')}</th>
            <th scope="col">{t('cli.field.taiyiCounts')}</th>
            <th scope="col">{t('label.taiyi.accord')}</th>
            <th scope="col">{t('label.taiyi.general')}</th>
            <th scope="col">{t('label.taiyi.assistant')}</th>
          </tr>
        </thead>
        <tbody>
          {#each sides as one}
            <tr>
              <th scope="row">{t(one.eyeWord as MessageKey)}</th>
              <td>
                {t(`label.taiyishen.${one.eye.id}` as MessageKey)}
                <span class="glyph">{glyph(one.eye)}</span>
              </td>
              <td class="count">{one.side.count}</td>
              <!-- Guarded: a board cached before the field existed has none. -->
              <td>
                {#if one.side.accord}
                  {t(`label.taiyiaccord.${one.side.accord.id}` as MessageKey)}
                  <span class="glyph">{glyph(one.side.accord)}</span>
                {/if}
              </td>
              <td>{seat(one.side.general)}</td>
              <td>{seat(one.side.assistant)}</td>
            </tr>
          {/each}
          <!-- The 統宗's third count. No accord, which no source states for it.
               Guarded for a board cached before it, and before its generals. -->
          {#if board.ding}
            <tr>
              <th scope="row">{t('label.taiyi.dingEye')}</th>
              <td>
                {t(`label.taiyishen.${board.ding.eye.id}` as MessageKey)}
                <span class="glyph">{glyph(board.ding.eye)}</span>
              </td>
              <td class="count">{board.ding.count}</td>
              <td></td>
              <td>{#if board.ding.general}{seat(board.ding.general)}{/if}</td>
              <td>{#if board.ding.assistant}{seat(board.ding.assistant)}{/if}</td>
            </tr>
          {/if}
        </tbody>
      </table>
    </div>
  </section>

  <p class="caption">
    {t('label.taiyi.jishen')} <span class="glyph">{glyph(board.jishen)}</span>
    · {t(ofHour ? 'label.taiyi.heshenHour' : ofDay ? 'label.taiyi.heshenDay' : 'label.taiyi.heshen')} <span class="glyph">{glyph(board.heshen)}</span>
  </p>

  {#if board.patterns.length > 0}
    <section class="whole">
      <h2>{t('cli.field.taiyiConditions')}</h2>
      <div class="scroller">
        <table>
          <tbody>
            <!-- In the order the engine found them, never sorted by fortune: a
                 board with six adverse conditions is not a worse board, because
                 worse is a word about somebody's undertaking and no undertaking
                 is known here. -->
            {#each board.patterns as pattern}
              <tr>
                <th scope="row">
                  {t(`label.taiyipattern.${pattern.id}` as MessageKey)}
                  <span class="glyph">{glyph(pattern)}</span>
                </th>
                <td class="glyph">{pattern.valence ? glyph(pattern.valence) : ''}</td>
                <td>{t(`label.taiyi.${pattern.subject}` as MessageKey)}</td>
                <td>
                  {#if pattern.kind}{t(`label.taiyikind.${pattern.kind}` as MessageKey)}{/if}
                  {#if pattern.partner}· {t(`label.taiyi.${pattern.partner}` as MessageKey)}{/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  {/if}

  {#if ofYear}
    <section class="whole">
      <h2>{t('cli.field.taiyiCircuits')}</h2>
      <div class="scroller">
        <table>
          <tbody>
            <tr>
              <th scope="row">{t('label.taiyi.zhishi')}</th>
              <td>{t(`label.gate.${ofYear.gate.gate.id}` as MessageKey)}
                <span class="glyph">{glyph(ofYear.gate.gate)}</span></td>
              <td class="count">{ofYear.gate.year}/30</td>
            </tr>
            <tr>
              <th scope="row">{t('label.taiyi.wufu')}</th>
              <td>
                {t(`label.taiyiwufu.${ofYear.wufu.palace.id}` as MessageKey)}
                <span class="glyph">{glyph(ofYear.wufu.palace)} · {glyph(ofYear.wufu.palace.palace)}</span>
              </td>
              <td class="count">{ofYear.wufu.year}/45</td>
            </tr>
            <tr>
              <th scope="row">{t('label.taiyi.dayou')}</th>
              <td>{seat(ofYear.dayou.station.palace)}
                <span class="glyph">{glyph(ofYear.dayou.wenchang)}</span></td>
              <td class="count">{ofYear.dayou.station.year}/36</td>
            </tr>
            {#each bases as [word, fief]}
              <tr>
                <th scope="row">{t(word)}</th>
                <td class="glyph">{glyph(fief.branch)}</td>
                <td class="count">{fief.year}/{fief.period}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  {/if}

  <!--
    Said where a reader is counting, and never in a footnote: it answers
    whoever has a Qi Men chart open beside this and is about to read every
    palace one seat wrong.

    It used to have a second line beside it, saying what this board was
    checked against. That is a fact about the figure rather than a caption to
    this year's board, and it has gone to the notes with the rest of what this
    engine knows about its own footing; the transcript still carries it, since
    a transcript travels to where no notes page follows it.
  -->
  <p class="note"><Named text={t('web.note.taiyiPalaces')} /></p>
</div>

<style>
  /* Every cell holds one short thing, and none of them wraps — which is also
     what keeps the table from being squeezed under its own content, a cell
     that cannot wrap being as narrow as it is wide. What slides on a narrow
     screen is the frame, which is `.scroller` in `app.css`. The rest of the
     dressing — the measure, the cells, the heading, the caption and the note —
     is `.reading`, there too, and is the same on every board read out here. */
  th, td { white-space: nowrap; }
  .glyph { color: var(--faint); font-size: 0.85em; }
  .count { font-variant-numeric: tabular-nums; }
  @media print {
    /* Six columns, and none may wrap on screen: a third wider than a sheet, so
       here they wrap, a name never parted from its reading. */
    .eyes :is(th, td) { white-space: normal; }
    .eyes tr > :last-child { inline-size: auto; }
    .eyes .glyph, .eyes td:nth-last-child(-n + 2) { white-space: nowrap; }
    /* A heading and its table on one sheet. Each is a few rows long, so it goes
       whole to the next where it does not fit. */
    .whole { break-inside: avoid; }
  }
</style>
