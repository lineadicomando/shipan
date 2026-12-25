import {
  matchDays,
  matchRuns,
  scanCharts,
  scanDays,
  type DayScanMatch,
  type ScanMatch,
} from '@shipan/core';
import { json } from '@sveltejs/kit';
import {
  ephemerisContext,
  readCriteria,
  readDayCriteria,
  readInterval,
  refuseUnreadCriteria,
} from '$lib/server/params';
import { isHttpError, toHttpError } from '$lib/server/errors';
import type { ScannedDay, ScannedMoment } from '$lib/moment';
import { laidBy } from '$lib/server/laid';
import type { RequestHandler } from './$types';

/**
 * `GET /api/moments?from=2026-09-01&to=2026-09-08&locationId=1816670&gate=kaimen`
 *
 * Every chart standing over an interval, narrowed to the palaces that answer
 * what was asked. The oldest use of the art, and the one the other endpoints
 * cannot serve: they answer *what stands now*, and this answers *when, and
 * which way to face*.
 *
 * It reports and does not rank. There is no score in the answer and no order
 * but time, because a palace answering a question is a fact and a palace
 * being a good place to be is a reading.
 *
 * With `qimen.system=rijia` it walks boards of the day and answers with days,
 * asked of a gate, a star of that board, a direction and `xishen=true`. The
 * other criteria name what that board has not and are refused.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const { from, to, place, options, label } = readInterval(url.searchParams);
    refuseUnreadCriteria(url.searchParams, options);
    const { criteria, scanned, moments } =
      options.system === 'rijia'
        ? days(url.searchParams, from, to, place, options)
        : hours(url.searchParams, from, to, place, options);

    // `private`, as a chart is: the answer is a pure function of its URL, but
    // that URL holds a place and a stretch of somebody's calendar. An
    // interval is always fixed — `from` and `to` are required — so unlike a
    // chart there is no "now" here to keep something stale.
    setHeaders({ 'cache-control': 'private, max-age=86400' });

    return json({
      from: from.date,
      to: to.date,
      place: label ?? null,
      timezone: place.timezone,
      criteria,
      // The options every chart of the interval was laid from, at the top
      // level because there is no board here to carry them: an answer is a
      // set of hours that would be a different set under another method, and
      // one that did not say could not be laid again from itself.
      options,
      // Who lays the combination those options make, beside them.
      laidBy: laidBy('qimen', options),
      scanned,
      moments,
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};

type Walked = Parameters<typeof scanCharts> extends [...infer Asked, unknown] ? Asked : never;

function hours(params: URLSearchParams, ...asked: Walked) {
  const criteria = readCriteria(params);
  const runs = scanCharts(...asked, ephemerisContext());
  return { criteria, scanned: runs.length, moments: matchRuns(runs, criteria).map(project) };
}

function days(params: URLSearchParams, ...asked: Walked) {
  const criteria = readDayCriteria(params);
  const runs = scanDays(...asked, ephemerisContext());
  return { criteria, scanned: runs.length, moments: matchDays(runs, criteria).map(projectDay) };
}

function projectDay({ run, palaces }: DayScanMatch): ScannedDay {
  const { start, end, at, chart } = run;
  return { start, end, at, day: chart.moment.pillars.day, yang: chart.yang, palaces };
}

/**
 * One run, cut down to what the answer is about.
 *
 * A month is some four hundred runs, and a whole chart apiece would be
 * megabytes of nine palaces to deliver an answer about one. The engine does
 * not make that cut — it does not know which palace the caller cared about
 * until the criteria say — so the surface makes it, and says here that it did.
 *
 * `/api/qimen` remains the way to get the whole board for any of these
 * moments, which is what the interface links each row to.
 */
function project({ run, palaces }: ScanMatch): ScannedMoment {
  const numbers = new Set(palaces.map((cell) => cell.palace.number));

  return {
    start: run.start,
    end: run.end,
    hour: run.chart.moment.pillars.hour,
    ju: run.chart.ju,
    palaces,
    // The configurations of the palaces that answered, and those of the whole
    // board. The ones that fell elsewhere are about a palace nobody asked for.
    patterns: run.chart.patterns.filter(
      (found) => found.palace === undefined || numbers.has(found.palace),
    ),
  };
}
