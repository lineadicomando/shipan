import {
  CHART_PARAMETERS,
  DAY_STARS,
  ALL_GATES,
  PALACES as ENGINE_PALACES,
  ALMANAC_BAR_IDS,
  almanacBarsOf,
  PATTERN_IDS,
  PURPOSES as ENGINE_PURPOSES,
  SPIRITS_YANG,
  SPIRITS_YIN,
  SPIRIT_IDS as ENGINE_SPIRIT_IDS,
  STARS,
  implementedValues,
  stemPairIds,
  strengthOf,
} from '@shipan/core';
import { STRENGTH_MARKS } from '@shipan/plate';
import { describe, expect, it } from 'vitest';
import type { ChartOptions } from '@shipan/core';
import {
  DAY_STAR_IDS,
  DIRECTIONS,
  GATE_IDS,
  layableUnder,
  PALACES,
  PALACE_OF,
  ALMANAC_BAR_IDS as FORM_BAR_IDS,
  almanacBarsOf as formBarsOf,
  PATTERN_IDS as FORM_PATTERN_IDS,
  PURPOSES,
  SPIRIT_IDS,
  STAR_IDS,
  STEM_PAIR_TABLES,
  STRENGTHS,
  STRENGTH_KEY,
  TRIGRAMS,
} from '../src/lib/vocabulary';

/**
 * `$lib/vocabulary` redeclares what the engine already knows, because the
 * client imports only types from `core` and these are values. This is the
 * test that keeps the copy honest — the same bargain `@shipan/plate`
 * makes with its own redeclared types.
 *
 * A form offering a gate the engine has never heard of comes back with an
 * error; a form missing one makes it silently unaskable, which is worse.
 */
describe('the identifiers a form offers', () => {
  const ids = (entries: readonly { id: string }[]): string[] => entries.map((entry) => entry.id);

  it('are the gates the engine knows, in its order', () => {
    expect([...GATE_IDS]).toEqual(ids(ALL_GATES));
  });

  it('are the stars the engine knows', () => {
    expect([...STAR_IDS]).toEqual(ids(STARS));
    expect([...DAY_STAR_IDS]).toEqual(ids(DAY_STARS));
  });

  it('are every spirit the engine can show, which is eleven and not eight', () => {
    expect([...SPIRIT_IDS]).toEqual([...ENGINE_SPIRIT_IDS]);

    // Because a chart shows eight of them and which eight depends on the dun.
    // Offering one plate's worth would make baihu unaskable for half the year.
    expect(SPIRIT_IDS).toHaveLength(11);
    for (const spirit of [...SPIRITS_YANG, ...SPIRITS_YIN]) {
      expect(SPIRIT_IDS).toContain(spirit.id);
    }
  });

  it('are what the almanac can be asked to leave out, on each board', () => {
    expect([...FORM_BAR_IDS]).toEqual([...ALMANAC_BAR_IDS]);
    for (const system of ['shijia', 'rijia'] as const) {
      expect(formBarsOf(system)).toEqual(almanacBarsOf(system));
    }
  });

  it('are the configurations the engine can report', () => {
    expect([...FORM_PATTERN_IDS]).toEqual([...PATTERN_IDS]);
  });

  it('offer each table of 十干克應 the names that table lays', () => {
    // A name offered under a table that never lays it is a scan that finds
    // nothing and does not say why.
    for (const table of ['shared', 'jinhan', 'xianji'] as const) {
      expect([...STEM_PAIR_TABLES[table]].sort(), table).toEqual([...stemPairIds(table)].sort());
    }
  });

  it('offer a name only one school lays under that school alone', () => {
    expect(layableUnder('gongpo', {})).toBe(false);
    expect(layableUnder('gongpo', { 'qimen.menpo': 'gongzhimen' })).toBe(true);
    for (const [id, parameter] of [['zhong', 'qimen.gateSeats'], ['taichang', 'qimen.spiritRing']] as const) {
      expect(layableUnder(id, {}), id).toBe(false);
      expect(layableUnder(id, { [parameter]: 'nine' }), id).toBe(false);
      expect(layableUnder(id, { 'qimen.plate': 'fei', [parameter]: 'nine' }), id).toBe(true);
    }
    expect(layableUnder('kaimen', {})).toBe(true);
    expect(layableUnder('dage', { 'qimen.stemPairs': 'xianji' })).toBe(STEM_PAIR_TABLES.xianji.has('dage'));
  });

  it('pair each purpose with the gate the engine gives it', () => {
    // The form fills the gate field from the purpose, so it needs the pair
    // and not just the name. A pair that drifted would quietly scan for the
    // wrong gate — an answer, and the wrong one.
    expect(PURPOSES.map((purpose) => ({ ...purpose }))).toEqual(
      ENGINE_PURPOSES.map((purpose) => ({ ...purpose })),
    );
  });

  it('leave the centre out, which faces nowhere and can never answer', () => {
    expect(DIRECTIONS).toHaveLength(8);
    expect(DIRECTIONS).not.toContain('centre');
  });

  it('are the palaces the engine knows, number, name and glyph alike', () => {
    // The glyph is here because an hour set aside carries its palace in the
    // address and is named from this list alone, with no answer to read it
    // out of. A 巽 drifting onto the wrong number would be a direction
    // quietly renamed under somebody's shortlist.
    expect(
      PALACES.map(({ number, id, hanzi, pinyin, direction }) => ({
        number,
        id,
        hanzi,
        pinyin,
        direction,
      })),
    ).toEqual(
      ENGINE_PALACES.map(({ number, id, hanzi, pinyin, direction }) => ({
        number,
        id,
        hanzi,
        pinyin,
        direction,
      })),
    );
  });

  it('draw each palace with the engine’s trigram', () => {
    expect(TRIGRAMS).toEqual(
      Object.fromEntries(ENGINE_PALACES.flatMap(({ id, symbol }) => (symbol ? [[id, symbol]] : []))),
    );
  });

  it('name the palace each direction faces', () => {
    expect(Object.keys(PALACE_OF).sort()).toEqual([...DIRECTIONS].sort());
    expect(PALACE_OF.se).toBe('xun');
    // The centre is a palace and not a direction: it can be kept, never faced.
    expect(Object.values(PALACE_OF)).not.toContain('zhong');
  });

  it('key the five states as the engine names them and the drawing marks them', () => {
    // The five come out of one season: what rules it prospers, what it
    // generates is supported, what generates it rests, what controls it is
    // imprisoned, and what it controls dies. Wood as the season gives all
    // five in one line each, which is a shorter way to get them than a table
    // this test would then be asserting against itself.
    const engine = {
      wang: strengthOf('mu', 'mu'),
      xiang: strengthOf('huo', 'mu'),
      xiu: strengthOf('shui', 'mu'),
      qiu: strengthOf('jin', 'mu'),
      si: strengthOf('tu', 'mu'),
    };

    // The ramp's order, 旺相休囚死, which is what the marks are read for.
    expect(STRENGTH_KEY.map((state) => state.id)).toEqual([...STRENGTHS]);

    for (const state of STRENGTH_KEY) {
      const named = engine[state.id];
      expect(named.id, state.id).toBe(state.id);
      // The name and its reading: a legend that printed 相 as xiāng would be
      // saying "each other" where the engine says "supported".
      expect({ hanzi: named.hanzi, pinyin: named.pinyin }, state.id).toEqual({
        hanzi: state.hanzi,
        pinyin: state.pinyin,
      });
      // And the shape the board actually draws for it. A ramp changed in the
      // drawing and not here would leave a legend explaining marks that are
      // no longer on the picture above it.
      expect(STRENGTH_MARKS[state.id], state.id).toBe(state.mark);
    }
  });

});
