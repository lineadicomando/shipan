import { describe, expect, it } from 'vitest';
import { createTranslator } from '@shipan/i18n';
import {
  DEFAULT_LIUREN_OPTIONS,
  DEFAULT_OPTIONS,
  DEFAULT_ZIWEI_OPTIONS,
  combinationOf,
  divergenceLines,
  saidCombination,
} from '../src/index.js';

/**
 * Who lays the combination a board stands on.
 *
 * `docs/parameters.md` § "A declared default is not a hidden school": axes are
 * independent in the engine and lines hold them together, so every board says
 * whether a text lays its combination. These pin the three answers and the
 * rules of the count, on boards whose attributions the register argues.
 */
describe('the combination a board stands on', () => {
  it('names the text that holds every value in force', () => {
    // 《大六壬精解》 holds the 中氣, the verse's seats, the branch division, and
    // 涉害 by depth counting the seat, which it teaches in the 視斯's words.
    expect(
      combinationOf('liuren', { ...DEFAULT_LIUREN_OPTIONS, shehai: 'depth', shehaiFrom: 'seat' }),
    ).toEqual({ state: 'together', by: ['jingjie'] });
  });

  it('names two texts for the default, 陳公獻\'s and the 經緯, each laying every value in force', () => {
    // The grade by palace is 陳公獻's 增注's; the 中氣, the verse's seats and the
    // branch division are his 125 cases' practice. 《六壬經緯》卷一 states all four.
    expect(combinationOf('liuren', DEFAULT_LIUREN_OPTIONS)).toEqual({
      state: 'together',
      by: ['jingwei', 'zhinan'],
    });
  });

  it('says no text lays it where every value has a holder and none holds them all', () => {
    // The table that stands 甲 apart is the 直指's, which does not reach 涉害.
    expect(
      combinationOf('liuren', { ...DEFAULT_LIUREN_OPTIONS, shehai: 'depth', guiren: 'wei' }),
    ).toEqual({ state: 'apart' });
  });

  it('counts a parameter nobody could have moved', () => {
    // 紫微斗數's 大限 has one computed value and no line in the block, and it
    // is 《全書》's like the three beside it: the year boundary alone is not.
    expect(combinationOf('ziwei', DEFAULT_ZIWEI_OPTIONS)).toEqual({
      state: 'unattributed',
      attributed: true,
      together: ['quanshu'],
    });
    // Move the one cell the 捷覽 and the modern schools hold, and no text holds the rest
    // with it.
    expect(combinationOf('ziwei', { ...DEFAULT_ZIWEI_OPTIONS, sihua: 'zuofu' })).toEqual({
      state: 'unattributed',
      attributed: true,
      together: [],
    });
  });

  it('says the pillars stand on a convention once their year has a holder', () => {
    // 《中國古代算命術》 turns the year at 立春 and 《命理新論》 casts by true
    // solar time; the day turned at the 子 hour is named by no text, and no
    // text holds the other two together.
    expect(combinationOf('pillars', {})).toEqual({
      state: 'unattributed',
      attributed: true,
      together: [],
    });
  });

  it('answers nothing for a board with no parameter of its own', () => {
    expect(combinationOf('nothing', {})).toBeUndefined();
  });

  it('says it in a sentence, with the title written and said', () => {
    const t = createTranslator('en');
    expect(
      saidCombination('liuren', { ...DEFAULT_LIUREN_OPTIONS, shehai: 'depth', shehaiFrom: 'seat' }, t),
    ).toBe('This combination of values is laid as one by 大六壬精解 dàliùrénjīngjiě (1995).');
  });

  it('closes the lines a drawing writes', () => {
    const t = createTranslator('en');
    const lines = divergenceLines('liuren', DEFAULT_LIUREN_OPTIONS, DEFAULT_OPTIONS, t);
    expect(lines.at(-1)).toBe(saidCombination('liuren', DEFAULT_LIUREN_OPTIONS, t));
  });

  it('joins a label to its value with the vernacular’s own mark', () => {
    // The em dash is English punctuation: an Italian label opens the sentence its value closes.
    const moved = { ...DEFAULT_OPTIONS, method: 'zhirun' } as const;
    const en = divergenceLines('qimen', moved, moved, createTranslator('en'));
    const it = divergenceLines('qimen', moved, moved, createTranslator('it'));
    expect(en.some((line) => line.includes(' — '))).toBe(true);
    expect(it.join('\n')).not.toMatch(/[—–]/);
    expect(it.some((line) => line.startsWith('Il ju si determina per blocchi interi'))).toBe(true);
  });
});
