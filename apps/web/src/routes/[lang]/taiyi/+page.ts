import { lookupPlace, momentQuery, readMoment, type Failure, type MomentInput } from '$lib/moment';
import type { AnyTaiyiBoard, Moment, TaiyiLens } from '@shipan/core';
import type { LaidBy } from '$lib/laid';
import type { PageLoad } from './$types';

interface Answer {
  taiyi: AnyTaiyiBoard;
  moment?: Moment;
  laidBy: LaidBy | null;
  lens: TaiyiLens;
}

/**
 * The one section on this site whose whole address can be a number, or a date.
 *
 * No place, no hour, no birth: the 歲計 board is a function of the year and of
 * nothing else, so the load is a year and a fetch. An empty address is the
 * year being stood in, which is the right default here in a way it is nowhere
 * else — a board of now is the board everybody is standing in.
 *
 * **The year is not decided here, and that is the point.** What the address
 * says is passed to the endpoint as it stands, and the year that comes back is
 * the board's own. Two things follow, and both were wrong when this load
 * answered for itself: a year the endpoint refuses — 16444 for a mistyped
 * 1644, or one outside the bounds — arrives as a failure the reader can see,
 * instead of being replaced in silence by the current year under an address
 * still naming the year they asked for; and an *empty* address is answered by
 * 立春 rather than by the browser's calendar, so the section and the endpoint
 * agree in January, which they did not while one read a local year and the
 * other a UTC one.
 *
 * Under `taiyi.ji=riji` the board is of a day and the address carries `date`.
 * An empty one is the reader's own today, said by the browser: the server
 * knows no clock but its own.
 *
 * Under `taiyi.ji=shiji` it is of an hour, and the address is the one every
 * board of an hour has: an instant, a place, and nothing for now.
 *
 * No `lang` either: the board is identifiers, hanzi and numbers, and the
 * endpoint never reads one. Sending it split a shared week-long cache into a
 * copy per locale of an identical answer.
 */
export const load: PageLoad = async ({ url, fetch, parent }) => {
  // Any register but the year's goes to the endpoint as it stands, so that one
  // it does not lay comes back refused by name.
  const register = url.searchParams.get('taiyi.ji') ?? 'nianji';
  if (register === 'shiji' && !url.searchParams.has('year')) {
    const { locale } = await parent();
    const { input, locationId } = readMoment(url, 'taiyi');
    const { place, failure: unknownPlace } = await lookupPlace(fetch, locationId, locale);
    const moment: MomentInput = { ...input, place };
    const none = { asked: null, register, moment };
    if (unknownPlace) return { ...none, result: undefined, failure: unknownPlace };

    // A school of another register is refused by the endpoint and by name, so it
    // goes to it as the address wrote it, where the form would have dropped it.
    const schools = Object.fromEntries(
      [...url.searchParams].filter(([name]) => name.startsWith('taiyi.')),
    );
    const response = await fetch(`/api/taiyi?${momentQuery(moment, schools)}`);
    const body = await response.json();
    return response.ok
      ? { ...none, result: body as Answer, failure: undefined }
      : { ...none, result: undefined, failure: body as Failure };
  }
  const field = register === 'nianji' ? 'year' : 'date';
  const asked = url.searchParams.get(field);
  const params = new URLSearchParams();
  if (register !== 'nianji') params.set('taiyi.ji', register);
  // The schools travel as the address wrote them, and one the register does
  // not read comes back refused. Left behind, an address citing a board laid
  // under one value opened on the board of the default.
  for (const [name, value] of url.searchParams) {
    if (name.startsWith('taiyi.') && name !== 'taiyi.ji') params.set(name, value);
  }
  if (asked !== null && asked !== '') params.set(field, asked);
  else if (register === 'riji') params.set('date', today());
  const query = params.size > 0 ? `?${params}` : '';

  const response = await fetch(`/api/taiyi${query}`);
  const body = await response.json();

  return response.ok
    ? { asked, register, moment: undefined, result: body as Answer, failure: undefined }
    : { asked, register, moment: undefined, result: undefined, failure: body as Failure };
};

/** The date on the reader's own clock, `YYYY-MM-DD`. */
function today(): string {
  const now = new Date();
  return [
    String(now.getFullYear()).padStart(4, '0'),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}
