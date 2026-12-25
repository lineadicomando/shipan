import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cycleRain, rain, snow, toggleSnow } from '../src/lib/rain.svelte';
import { inSnowSeason, SNOW_FROM, SNOW_TO } from '../src/lib/season';

const at = (iso: string): Date => new Date(iso);

describe('the season of the snow', () => {
  it('runs from 21 December to 6 January, both included', () => {
    expect(inSnowSeason(at('2026-12-20T12:00:00Z'))).toBe(false);
    expect(inSnowSeason(at('2026-12-21T12:00:00Z'))).toBe(true);
    expect(inSnowSeason(at('2026-12-31T12:00:00Z'))).toBe(true);
    expect(inSnowSeason(at('2027-01-06T12:00:00Z'))).toBe(true);
    expect(inSnowSeason(at('2027-01-07T12:00:00Z'))).toBe(false);
    expect(inSnowSeason(at('2027-07-01T12:00:00Z'))).toBe(false);
  });

  it('turns at midnight in Rome, wherever it is asked', () => {
    expect(inSnowSeason(at('2026-12-20T22:59:59Z'))).toBe(false);
    expect(inSnowSeason(at('2026-12-20T23:00:00Z'))).toBe(true);
    expect(inSnowSeason(at('2027-01-06T22:59:59Z'))).toBe(true);
    expect(inSnowSeason(at('2027-01-06T23:00:00Z'))).toBe(false);
  });

  it('takes two other days, within one year too', () => {
    expect(inSnowSeason(at('2026-02-10T12:00:00Z'), '02-01', '02-28')).toBe(true);
    expect(inSnowSeason(at('2026-12-25T12:00:00Z'), '02-01', '02-28')).toBe(false);
  });

  it('falls back whole when either day is missing or is not a day', () => {
    for (const [from, to] of [['02-01', undefined], ['', ''], ['02-01', '31-02'], ['2-1', '02-28']]) {
      expect(inSnowSeason(at('2026-02-10T12:00:00Z'), from, to)).toBe(false);
      expect(inSnowSeason(at('2026-12-25T12:00:00Z'), from, to)).toBe(true);
    }
  });

  it('has the same defaults in the container and in the example', () => {
    const read = (path: string): string =>
      readFileSync(fileURLToPath(new URL(`../../../${path}`, import.meta.url)), 'utf8');
    for (const [name, day] of [['PUBLIC_SNOW_FROM', SNOW_FROM], ['PUBLIC_SNOW_TO', SNOW_TO]]) {
      expect(read('compose.yaml')).toContain(`${name}: "\${${name}:-${day}}"`);
      expect(read('.env.example')).toContain(`${name}=${day}`);
    }
  });
});

describe('one thing falls at a time', () => {
  beforeEach(() => {
    if (rain.turning) cycleRain();
    rain.mode = 'off';
    snow.on = true;
  });

  it('puts the snow away when the rain is lit, and does not bring it back', () => {
    cycleRain();
    expect([rain.mode, snow.on]).toEqual(['ink', false]);
    while (rain.mode !== 'off') cycleRain();
    expect(snow.on).toBe(false);
  });

  it('puts the rain away when the snow is lit, its turning included', () => {
    vi.useFakeTimers();
    try {
      cycleRain(true);
      expect(rain.turning).toBe(true);
      toggleSnow();
      vi.advanceTimersByTime(60_000);
      expect([rain.mode, rain.turning, snow.on]).toEqual(['off', false, true]);
    } finally {
      vi.useRealTimers();
    }
  });
});
