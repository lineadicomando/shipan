import {
  divergenceLines,
  qizhengBoard,
  qizhengLabels,
} from '@shipan/core';
import { createTranslator } from '@shipan/i18n';
import { renderQizhengSvg } from '@shipan/plate';
import {
  ephemerisContext,
  momentIsFixed,
  readLocale,
  readMoment,
  readQizhengOptions,
  readPlateOptions,
} from '$lib/server/params';
import { isHttpError, toHttpError } from '$lib/server/errors';
import type { RequestHandler } from './$types';

/**
 * `GET /api/qizheng/plate?date=1968-03-12&time=14:30&locationId=3169070`
 *
 * The 七政四餘 board as a picture: the same ring of twelve the 六壬 board is
 * drawn on, because it is the same twelve — thirty-degree stretches of the
 * ecliptic under the branches that name them — with the eleven listed and
 * glossed above it.
 *
 * It carries its two standing lines on its own face, and that matters more
 * here than on either other board: this picture will be looked at beside an
 * almanac, and a reader comparing degrees needs to know on the sheet that
 * these 宿 begin at their stars rather than at a printed table, and that the
 * count of remainders is three on purpose.
 */
export const GET: RequestHandler = ({ url, request, setHeaders }) => {
  try {
    const locale = readLocale(url.searchParams, request.headers.get('accept-language'));
    const t = createTranslator(locale);
    const { moment } = readMoment(url.searchParams);

    const options = readQizhengOptions(url.searchParams);

    const board = qizhengBoard(
      { julianDay: moment.julianDayUT, hour: moment.hourBranch },
      options,
      ephemerisContext(),
    );

    const { size, scheme, bare, numerals } = readPlateOptions(url.searchParams);

    const svg = renderQizhengSvg(board, {
      schools: bare ? [] : divergenceLines('qizheng', options, moment.options, t),
      size,
      scheme,
      // Bare, the two lines under the ring — how many remainders, where the
      // 宿 begin — are set by the page under its tables, in its own type.
      labels: bare
        ? { ...qizhengLabels(t, board), remainders: undefined, frame: undefined }
        : qizhengLabels(t, board),
      // The instant, and nothing else. 六壬 heads itself with the day pillar
      // because a pillar *is* that board's ground; here the ground is the sky
      // at a moment, and the moment is the whole of it. 紫微斗數 heads the same
      // way this does, for its own reason — see that endpoint.
      // Bare, the page sets that line in its own type under the board.
      heading: bare
        ? undefined
        : `${moment.input.date} ${moment.input.time} · ${moment.input.timezone}`,
      // No numerals, no key: a numeral with nothing to point at is noise.
      readings: numerals ? t('cli.heading.readings') : undefined,
      // Bare, the numerals stay in the board and the key to them is set by
      // the page beside it, read off the same numbering — see `lib/key.ts`.
      band: !bare,
    });

    setHeaders({
      'cache-control': momentIsFixed(url.searchParams) ? 'private, max-age=86400' : 'no-store',
      vary: 'Accept-Language',
    });
    return new Response(svg, { headers: { 'content-type': 'image/svg+xml; charset=utf-8' } });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
