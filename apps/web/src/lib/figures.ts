/** How the figures of a 七政四餘 board are written, in its tables and in the column beside it. */

export const degrees = (value: number): string => `${value.toFixed(2)}°`;

/**
 * A degree of one of the eleven: to two decimals where the sky was asked, whole
 * and with its margin, `19±5°`, where a rule places the body. `core`'s
 * `aboutDegrees` writes the same, and a test holds the two together.
 */
export const placedDegrees = (one: { resolution: string; margin?: number }, value: number): string =>
  one.margin === undefined ? degrees(value) : `${Math.floor(value)}±${Math.ceil(one.margin)}°`;

/** An age in years: whole where the count gave a whole year, else to a tenth. */
export const age = (years: number): string => (Number.isInteger(years) ? String(years) : years.toFixed(1));
