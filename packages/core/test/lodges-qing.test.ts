import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { LODGES } from '../src/almanac.js';
import { initEphemeris, type EphemerisContext } from '../src/ephemeris.js';
import { lodgeBoundaries } from '../src/qizheng.js';
import { SHIXIAN_PLACES, shixianBoundaries } from '../src/shixian.js';

/**
 * The lodges of three state almanacs, against the two catalogues of the Qing
 * office and against the engine's own stars.
 *
 * docs/sources.md § "The lodges of three Qing almanacs, and the star that opens 奎".
 */
const GONG = [...'戌酉申未午巳辰卯寅丑子亥'];
const YEARS = [1833, 1887, 1911] as const;

const signed = (degrees: number): number => ((((degrees + 180) % 360) + 360) % 360) - 180;

/** Every opening the cells give, in degrees: the place in the 宮 less the place in the lodge. */
const openings = new Map<string, number[]>();
const cells = readFileSync(new URL('./lodges-qing.txt', import.meta.url), 'utf8')
  .split('\n')
  .filter((line) => line !== '' && !line.startsWith('#'));
for (const line of cells) {
  const [year, , , , gong, du, fen, lodge, past, pastFen] = line.split(' ') as string[];
  const key = `${year} ${lodge}`;
  const opens =
    GONG.indexOf(gong as string) * 30 + Number(du) - Number(past) + (Number(fen) - Number(pastFen)) / 60;
  openings.set(key, [...(openings.get(key) ?? []), signed(opens)]);
}
const opening = (year: number, lodge: string): number => {
  const all = [...(openings.get(`${year} ${lodge}`) as number[])].sort((a, b) => a - b);
  return all[Math.floor(all.length / 2)] as number;
};

/** The first months of each almanac, where the cells were read. */
const instant = (year: number): number => 2451544.5 + (year + 0.3 - 2000) * 365.2425;

describe('the lodges of the almanacs of 1833, 1887 and 1911', () => {
  it('opens every lodge in every year at one place, whatever body stands in it', () => {
    for (const year of YEARS) {
      for (const { hanzi } of LODGES) {
        const all = openings.get(`${year} ${hanzi}`) ?? [];
        expect(all.length, `${year} ${hanzi}`).toBeGreaterThan(0);
        for (const one of all) {
          expect(Math.abs(signed(one - opening(year, hanzi))) * 60, `${year} ${hanzi}`).toBeLessThan(1.01);
        }
      }
    }
  });

  it('is the catalogue of 1744 at 51″ a year in 1833, and that of 1844 at 52″ after', () => {
    for (const year of YEARS) {
      const laid = shixianBoundaries(instant(year));
      LODGES.forEach(({ hanzi }, index) => {
        const apart = signed(opening(year, hanzi) - (laid[index] as number)) * 60;
        expect(Math.abs(apart), `${year} ${hanzi}`).toBeLessThan(1.1);
      });
    }
  });

  it('has a second catalogue made from the first, 1° 25′ on, but for nine stars moved by half minutes', () => {
    const gong = (at: string) => GONG.indexOf(at) * 30;
    const seconds = (id: (typeof LODGES)[number]['id']) => {
      const [a, b] = SHIXIAN_PLACES[id];
      const all = ([g, d, m, s]: typeof a) => (gong(g) + d) * 3600 + m * 60 + s;
      return all(b) - all(a);
    };
    const moved = LODGES.filter(({ id }) => seconds(id) !== 5100);
    expect(moved.map((lodge) => lodge.hanzi).join('')).toBe('斗牛女虛危奎觜參井');
    for (const { id } of moved) {
      expect(seconds(id) % 30).toBe(0);
      expect(Math.abs(seconds(id) - 5100)).toBeLessThanOrEqual(150);
    }
  });

  it('stands still for a year and takes up the second catalogue without a jump', () => {
    expect(shixianBoundaries(instant(1911))).toEqual(shixianBoundaries(instant(1911) + 100));
    const before = shixianBoundaries(instant(1843));
    const after = shixianBoundaries(instant(1844));
    after.forEach((edge, index) => {
      expect(Math.abs(signed(edge - (before[index] as number))) * 60).toBeLessThan(3.5);
    });
  });

  describe('against the stars the engine reads', () => {
    let context: EphemerisContext;
    beforeAll(() => {
      context = initEphemeris();
    });

    it('agrees within eight minutes on all twenty-eight', () => {
      for (const year of YEARS) {
        const stars = lodgeBoundaries(2451544.5 + (year - 2000) * 365.2425, context);
        LODGES.forEach(({ hanzi }, index) => {
          const apart = signed(opening(year, hanzi) - (stars[index] as number)) * 60;
          expect(Math.abs(apart), `${year} ${hanzi}`).toBeLessThan(8);
        });
      }
    });
  });
});
