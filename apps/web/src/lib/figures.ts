/** How the figures of a 七政四餘 board are written, in its tables and in the column beside it. */

export const degrees = (value: number): string => `${value.toFixed(2)}°`;

/** An age in years: whole where the count gave a whole year, else to a tenth. */
export const age = (years: number): string => (Number.isInteger(years) ? String(years) : years.toFixed(1));
