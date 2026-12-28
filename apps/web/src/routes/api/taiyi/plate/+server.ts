import { divergenceLines, isTaiyiDay, isTaiyiHour, taiyiLabels } from '@shipan/core';
import { createTranslator } from '@shipan/i18n';
import { renderTaiyiSvg } from '@shipan/plate';
import {
  localeVary,
  readLocale,
  readPlateOptions,
  readTaiyi,
} from '$lib/server/params';
import { isHttpError, toHttpError } from '$lib/server/errors';
import type { RequestHandler } from './$types';

/**
 * `GET /api/taiyi/plate?year=2026`
 *
 * The 太乙 board as a picture: the nine palaces with an empty middle, and the
 * sixteen gods on the border around them.
 *
 * **A grid and not a ring**, unlike the two boards drawn before it, and that
 * is a property of the figure rather than a choice of style: the eight 宮 of
 * this board are the outer palaces of a Qi Men chart in the same arrangement
 * of directions, so a ring would say they were the twelve 六壬 and 七政四餘
 * share. The middle is drawn and left empty, because 太乙不入中宮.
 *
 * It carries one standing line on its own face, and it matters more here than
 * either of the 七政四餘 board's: this picture will be looked at beside a
 * chart, and the palace numbers are one seat off the Luoshu's, so a reader
 * carrying the chart's numbering across gets all eight wrong with nothing to
 * warn them.
 *
 * Each of the sixteen is glossed in its own cell — the board is drawn at the
 * measure of a page, and a cell of it has room for the word under the name —
 * and the readings are said together in the band under the grid, as they are
 * on every other drawing here.
 *
 * `public` like the board itself, where that is a year's: a 歲計 board holds
 * nobody's data. A day's and an hour's are `private`, as the boards are.
 */
export const GET: RequestHandler = ({ url, request, setHeaders }) => {
  try {
    const locale = readLocale(url.searchParams, request.headers.get('accept-language'));
    const t = createTranslator(locale);
    const { board, moment, cacheControl } = readTaiyi(url.searchParams);

    const { size, scheme, bare, numerals } = readPlateOptions(url.searchParams);

    const svg = renderTaiyiSvg(board, {
      size,
      scheme,
      // Bare, the page says under the board what the drawing would say under
      // its grid — the conditions and how the palaces are numbered — in its
      // own type. Drawn as well, the copy in the picture is a fiftieth of the
      // board's height and the one nobody reads.
      labels: bare ? { ...taiyiLabels(t), palaces: undefined } : taiyiLabels(t),
      conditions: !bare,
      // The year or the day and its pair, which is the whole of what this board is laid
      // on — no instant, no place, and nobody's birth.
      // Bare, the page sets that line in its own type under the board.
      heading: bare
        ? undefined
        : isTaiyiDay(board)
          ? `${board.date} · ${board.day.hanzi} ${board.day.pinyin}`
          : isTaiyiHour(board)
            ? `${moment?.input.date} ${moment?.input.time.slice(0, 5)} · ${board.day.hanzi} ${board.day.pinyin} · ${board.hour.hanzi} ${board.hour.pinyin}`
            : `${board.year} · ${board.sui.hanzi} ${board.sui.pinyin}`,
      // No numerals, no key: a numeral with nothing to point at is noise.
      readings: numerals ? t('cli.heading.readings') : undefined,
      // Bare, the numerals stay in the board and the key to them is set by
      // the page beside it, read off the same numbering — see `lib/key.ts`.
      band: !bare,
      // Which readings named the conditions, and who lays them together. No
      // layers but the hour's: the others stand on a year or a date.
      schools: bare ? [] : divergenceLines('taiyi', board.options, moment?.options ?? null, t),
    });

    setHeaders({
      'cache-control': cacheControl,
      ...localeVary(url.searchParams),
    });
    return new Response(svg, { headers: { 'content-type': 'image/svg+xml; charset=utf-8' } });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
