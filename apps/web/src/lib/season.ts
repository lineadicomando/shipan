/**
 * When the snow is in season: from one day of the year to another, both
 * included, and usually across the turn of it.
 *
 * The two days are `MM-DD` and carry no year, so an installation sets them
 * once. They come from `PUBLIC_SNOW_FROM` and `PUBLIC_SNOW_TO`, read by the
 * layout and passed in, which leaves this file something a test can import.
 */
export const SNOW_FROM = '12-21';
export const SNOW_TO = '01-06';

/**
 * One zone for everybody, and not the reader's.
 *
 * The page is rendered on the server and again in the browser. Read on each
 * one's own clock, the two would disagree for some hours at either end of the
 * season, and the button would appear or vanish as the page came alive.
 */
const ZONE = 'Europe/Rome';

const DAY = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** The day of the year an instant falls on in `ZONE`, as `MM-DD`. */
function dayOf(instant: Date): string {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: ZONE,
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const part = (type: string): string => parts.find((each) => each.type === type)?.value ?? '';
  return `${part('month')}-${part('day')}`;
}

/**
 * Whether the snow is in season at an instant.
 *
 * If either day is unset or is not a day, both fall back to the defaults:
 * half of somebody's season joined to half of ours is a season nobody chose.
 */
export function inSnowSeason(instant: Date, from?: string, to?: string): boolean {
  const given = from !== undefined && to !== undefined && DAY.test(from) && DAY.test(to);
  const first = given ? from : SNOW_FROM;
  const last = given ? to : SNOW_TO;
  const day = dayOf(instant);
  // `MM-DD` sorts as the year runs. A season that ends on an earlier day than
  // it begins is one that crosses the new year.
  return first <= last ? day >= first && day <= last : day >= first || day <= last;
}
