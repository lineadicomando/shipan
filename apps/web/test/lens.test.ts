import { describe, expect, it } from 'vitest';
import { DEFAULT_OPTIONS, DEFAULT_TAIYI_OPTIONS, DEFAULT_ZIWEI_OPTIONS, qizhengBoard, DEFAULT_QIZHENG_OPTIONS, qizhengLens, computeZiwei, initEphemeris, resolveMoment, ziweiLens, taiyiBoard, taiyiLens, type Bazi, type Lens, type QimenChart, type QimenLens } from '@shipan/core';
import { createTranslator } from '@shipan/i18n';
import { WHOLE, activePhases, emptySeats, focusOn, offered, offeredToSeat, inPair, keyOf, oneAtATime, pairSeatOf, pairTable, pressedInPair, pressedOpen, wayOf, pressed, pressedSeat, readLens, boardOf, spotOfKey, towardOf, startsAt, viewOf, writeLens, type LensState, runs } from '../src/lib/lens';
import { baziWords, qimenWords, relationKey, sayRelation, qizhengWords, taiyiWords, ziweiWords } from '../src/lib/lens-words';

/**
 * A lens is the reader's: these hold that it does nothing until somebody
 * asks, keeps everything it was asked for alike, and puts what it was asked
 * into a fragment that no request carries. See `docs/refusals.md` § "Where
 * to look first".
 *
 * The lens below is written out by hand rather than cast, so that the page's
 * logic is tested apart from the engine's: two palaces, five things, and the
 * tables the engine would hand over for them.
 */
const LENS: QimenLens = {
  board: 'qimen',
  seats: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
  pairSeats: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
  layers: ['heaven', 'earth', 'palace', 'spirit', 'star', 'gate'],
  phased: ['heaven', 'earth', 'palace', 'star', 'gate'],
  crowded: [],
  seatbound: [],
  things: [
    { seat: '1', layer: 'heaven', id: 'bing', element: 'huo' },
    { seat: '1', layer: 'palace', id: 'kan', element: 'shui' },
    { seat: '1', layer: 'gate', id: 'kaimen', element: 'jin' },
    { seat: '9', layer: 'heaven', id: 'xin', element: 'jin' },
    { seat: '9', layer: 'palace', id: 'li', element: 'huo' },
  ],
  phases: {
    mu: { mu: 'bihe', huo: 'wosheng', tu: 'woke', jin: 'kewo', shui: 'shengwo' },
    huo: { mu: 'shengwo', huo: 'bihe', tu: 'wosheng', jin: 'woke', shui: 'kewo' },
    tu: { mu: 'kewo', huo: 'shengwo', tu: 'bihe', jin: 'wosheng', shui: 'woke' },
    jin: { mu: 'woke', huo: 'kewo', tu: 'shengwo', jin: 'bihe', shui: 'wosheng' },
    shui: { mu: 'wosheng', huo: 'woke', tu: 'kewo', jin: 'shengwo', shui: 'bihe' },
  },
  linkIds: ['duigong', 'wuhe'],
  directed: [],
  ofSchool: [],
  weighed: [],
  links: [
    ...(
      [
        ['1', '9'],
        ['2', '8'],
        ['3', '7'],
        ['4', '6'],
      ] as const
    ).map(([a, b]) => ({
      relation: 'duigong' as const,
      between: 'seats' as const,
      a: { seat: a, layer: 'palace' as const },
      b: { seat: b, layer: 'palace' as const },
    })),
    { relation: 'wuhe', between: 'things', a: { seat: '1', layer: 'heaven' }, b: { seat: '9', layer: 'heaven' } },
  ],
  names: { relations: {} as QimenLens['names']['relations'], elements: {} as QimenLens['names']['elements'] },
};

describe('a lens on a 奇門 board', () => {
  it('does nothing until the reader asks', () => {
    // The board opens whole and alike: no state the page opens in sets
    // anything apart.
    const view = viewOf(LENS, WHOLE);
    expect(view.active).toBe(false);
    expect(view.lit.size).toBe(0);
    expect(view.links).toEqual([]);
    expect(viewOf(LENS, readLens(''))).toEqual(view);
  });

  it('keeps a kind of thing whole, on every palace', () => {
    const view = viewOf(LENS, { ...WHOLE, layers: ['heaven'] });
    expect(view.active).toBe(true);
    expect([...view.lit].sort()).toEqual(
      Array.from({ length: 9 }, (_, index) => keyOf(String(index + 1), 'heaven')).sort(),
    );
  });

  it('keeps a phase by what has one, and a spirit never', () => {
    const view = viewOf(LENS, { ...WHOLE, phases: ['jin'] });
    expect([...view.lit].sort()).toEqual([keyOf('1', 'gate'), keyOf('9', 'heaven')].sort());
    const spirits = viewOf(LENS, { ...WHOLE, layers: ['spirit'], phases: ['jin'] });
    expect(spirits.lit.size).toBe(0);
  });

  it('relates a pressed name to every thing of the kinds asked, by lookup and with no order', () => {
    const state = pressed(WHOLE, { layer: 'heaven', id: 'bing' });
    // Its own kind first, and only that: the rest are the reader's to add.
    expect(state.toward).toEqual(['heaven']);
    const view = viewOf(LENS, { ...state, toward: ['heaven', 'palace', 'gate'] });
    expect(view.focus).toBe(keyOf('1', 'heaven'));
    expect(view.links).toEqual([
      { from: '1:heaven', to: '1:palace', relation: 'kewo' },
      { from: '1:heaven', to: '1:gate', relation: 'woke' },
      { from: '1:heaven', to: '9:heaven', relation: 'woke' },
      { from: '1:heaven', to: '9:palace', relation: 'bihe' },
    ]);
    expect(view.lit).toEqual(new Set(['1:heaven', '1:palace', '1:gate', '9:heaven', '9:palace']));
  });

  it('draws 對宮 to the facing palace and 五合 to the partner stem, and only when asked', () => {
    const state: LensState = { ...pressed(WHOLE, { layer: 'heaven', id: 'bing' }), shengke: false };
    expect(viewOf(LENS, state).links).toEqual([]);
    const view = viewOf(LENS, { ...state, links: ['duigong', 'wuhe'] });
    expect(view.links).toEqual([
      { from: '1:heaven', to: '9:palace', relation: 'duigong' },
      { from: '1:heaven', to: '9:heaven', relation: 'wuhe' },
    ]);
  });

  it('lets go of a name pressed twice, and of one that is not on the board', () => {
    const once = pressed(WHOLE, { layer: 'gate', id: 'kaimen' });
    expect(pressed(once, { layer: 'gate', id: 'kaimen' }).focus).toBeUndefined();
    expect(viewOf(LENS, { ...once, focus: { layer: 'gate', id: 'xiumen' } }).active).toBe(false);
  });

  it('writes the lens into a fragment and reads back only what it knows', () => {
    const state: LensState = {
      layers: [],
      phases: ['huo'],
      focus: { layer: 'heaven', id: 'bing' },
      toward: ['heaven', 'gate'],
      shengke: false,
      links: ['wuhe'],
      extended: true,
    };
    const fragment = writeLens(state);
    expect(fragment).toBe('extended=1&phases=huo&focus=heaven.bing&toward=heaven,gate&shengke=0&links=wuhe');
    expect(readLens(`#${fragment}`, LENS)).toEqual(state);
    expect(writeLens(WHOLE)).toBe('');
    // What is not a known value is dropped, never guessed at.
    expect(readLens('#layers=heaven,nonsense&focus=spirit.zhifu&links=chong', LENS)).toEqual({
      ...WHOLE,
      layers: ['heaven'],
    });
  });

  it('names the second board of a page in the fragment, and never the first', () => {
    const state: LensState = { ...WHOLE, focus: { layer: 'heaven', id: 'bing' }, toward: ['heaven'] };
    const fragment = writeLens(state, 'bazi');
    expect(fragment).toBe('board=bazi&focus=heaven.bing&toward=heaven');
    expect(boardOf(`#${fragment}`)).toBe('bazi');
    expect(readLens(fragment, LENS)).toEqual(state);
    expect(boardOf(writeLens(state))).toBeUndefined();
  });

  it('keeps a fragment whole when the board it arrived on has no lens to read it against', () => {
    // A link to an hour's lens opened on a day board: nothing on it is known,
    // and nothing is dropped, so the lens is still there a step later.
    const fragment = 'pair=3,6&chosen=3:heaven,6:gate&links=duigong';
    expect(writeLens(readLens(`#${fragment}`))).toBe(fragment);
    expect(readLens('#pair=3,6&chosen=3:Heaven;drop').chosen).toBeUndefined();
    // A role's identifier is camel case, and is read back whole.
    expect(readLens('#focus=general.hostGeneral&toward=general').focus).toEqual({ layer: 'general', id: 'hostGeneral' });
  });

  it("lays a pair by the ground of two palaces, and neither is the reader's", () => {
    const one = pressedSeat(WHOLE, '9');
    expect(viewOf(LENS, one).seats).toEqual(['9']);
    expect(viewOf(LENS, one).links).toEqual([]);

    // Pressed nine first and one second: held in Luoshu order all the same.
    // Nothing is compared until a name is pressed inside each palace.
    const both = pressedSeat(one, '1');
    expect(viewOf(LENS, both).seats).toEqual(['1', '9']);
    expect(viewOf(LENS, both).links).toEqual([]);
    expect(viewOf(LENS, both).lit.has('1:spirit')).toBe(true);
    expect(inPair(both, '9')).toBe(true);
    expect(inPair(both, '4')).toBe(false);

    // One name pressed in palace one: palace nine stays whole until a name
    // is pressed there too.
    const half = pressedInPair(LENS, both, '1', 'heaven');
    expect(viewOf(LENS, half).links).toEqual([]);
    expect(viewOf(LENS, half).lit.has('1:spirit')).toBe(false);
    expect(viewOf(LENS, half).lit.has('9:spirit')).toBe(true);

    // 丙 and 坎 in one, 辛 and 離 in nine: each pressed name against each.
    // Every relation is a flow, from what generates or controls to what is
    // generated or controlled — 辛 metal in nine feeds 坎 water in one.
    const view = viewOf(LENS, pressedInPair(LENS, pressedInPair(LENS, pressedInPair(LENS, half, '9', 'heaven'), '1', 'palace'), '9', 'palace'));
    expect(view.links).toEqual([
      { from: '1:heaven', to: '9:heaven', relation: 'woke' },
      { from: '1:heaven', to: '9:palace', relation: 'bihe' },
      { from: '9:heaven', to: '1:palace', relation: 'wosheng' },
      { from: '1:palace', to: '9:palace', relation: 'woke' },
    ]);
    // A spirit has no phase, and a press on one changes nothing.
    expect(pressedInPair(LENS, both, '1', 'spirit')).toEqual(both);
    // Pressed again, a name is taken out of the comparison.
    expect(pressedInPair(LENS, half, '1', 'heaven').chosen).toBeUndefined();
    // A palace let go of takes what was pressed in it with it.
    expect(pressedSeat(half, '1').chosen).toBeUndefined();
    expect(pressedSeat(both, '4').pair).toEqual(['4']);
  });

  it('turns the converse relations round in a pair rather than drawing them as a kind', () => {
    const chosen = ['1:heaven', '1:palace', '1:gate', '9:heaven', '9:palace'] as const;
    const view = viewOf(LENS, { ...WHOLE, pair: ['1', '9'], chosen: [...chosen], links: ['duigong', 'wuhe'] });
    expect(view.links.map((link) => link.relation)).not.toContain('shengwo');
    expect(view.links.map((link) => link.relation)).not.toContain('kewo');
    expect(view.links).toContainEqual({ from: '1:palace', to: '9:palace', relation: 'duigong' });
    expect(view.links).toContainEqual({ from: '1:heaven', to: '9:heaven', relation: 'wuhe' });
  });

  it('tabulates every name pressed in one palace against every one in the other, as a flow', () => {
    expect(pairTable(LENS, { ...WHOLE, pair: ['9', '1'] })).toEqual([]);
    const cells = pairTable(LENS, {
      ...WHOLE,
      pair: ['9', '1'],
      chosen: ['9:palace', '1:gate', '9:heaven', '1:heaven', '1:palace'],
    });
    // Rows are palace one's — heaven, palace, gate — and columns nine's.
    expect(cells).toHaveLength(6);
    expect(cells[0]).toEqual({ row: '1:heaven', column: '9:heaven', way: 'out', relation: 'woke' });
    expect(cells).toContainEqual({ row: '1:gate', column: '9:palace', way: 'in', relation: 'woke' });
    expect(cells).toContainEqual({ row: '1:gate', column: '9:heaven', way: 'none', relation: 'bihe' });
    // 辛 metal in nine generates 坎 water in one: the flow runs from the column.
    expect(cells).toContainEqual({ row: '1:palace', column: '9:heaven', way: 'in', relation: 'wosheng' });
  });

  it('lets a pressed name and a pair stand in for each other, never together', () => {
    const named = pressed(pressedSeat(WHOLE, '1'), { layer: 'gate', id: 'kaimen' });
    expect(named.pair).toBeUndefined();
    expect(pressedSeat(named, '1').focus).toBeUndefined();
    expect(readLens(`#${writeLens({ ...WHOLE, pair: ['9', '1'] })}`, LENS).pair).toEqual(['9', '1']);
    expect(readLens('#pair=0,12,3,3,4', LENS).pair).toEqual(['3', '4']);
    const pair: LensState = { ...WHOLE, pair: ['3', '6'], chosen: ['3:heaven', '6:gate'] };
    expect(writeLens(pair)).toBe('pair=3,6&chosen=3:heaven,6:gate');
    expect(readLens(`#${writeLens(pair)}`, LENS)).toEqual(pair);
    // A name outside the pair, or with no phase, is dropped on the way in.
    expect(readLens('#pair=3,6&chosen=3:heaven,4:gate,6:spirit', LENS).chosen).toEqual(['3:heaven']);
  });

  it('lays a lens one way at a time for a basic mode, and keeps nothing behind for either mode', () => {
    // The basic mode's is the mode a page opens in, and it writes nothing: a
    // reader who never switches leaves no trace in the address either.
    expect(WHOLE.extended).toBe(false);
    expect(writeLens(WHOLE)).toBe('');
    const many: LensState = {
      ...WHOLE,
      extended: true,
      layers: ['gate'],
      phases: ['mu', 'huo'],
      toward: ['heaven', 'gate'],
      shengke: false,
      links: ['duigong'],
    };
    expect(oneAtATime(many)).toEqual({
      ...WHOLE,
      phases: ['mu'],
      toward: ['heaven'],
    });
    expect(wayOf(WHOLE)).toBeUndefined();
    expect(wayOf({ ...WHOLE, pair: ['2'] })).toBe('pair');
    expect(wayOf({ ...WHOLE, focus: { layer: 'gate', id: 'kaimen' } })).toBe('focus');
    expect(wayOf({ ...WHOLE, phases: ['jin'] })).toBe('phase');
    expect(wayOf({ ...WHOLE, extended: true, layers: ['gate'] })).toBe('phase');
  });

  it('lights on the circle the phases of what the lens has in it, and nothing else', () => {
    expect(activePhases(LENS, WHOLE)).toEqual([]);
    expect(activePhases(LENS, { ...WHOLE, focus: { layer: 'gate', id: 'kaimen' } })).toEqual(['jin']);
    expect(activePhases(LENS, { ...WHOLE, pair: ['1', '9'], chosen: ['1:heaven', '9:palace', '9:heaven'] })).toEqual(['huo', 'jin']);
    expect(activePhases(LENS, { ...WHOLE, phases: ['shui'] })).toEqual(['shui']);
    expect(activePhases(undefined, { ...WHOLE, phases: ['shui'] })).toEqual([]);
  });
});

/**
 * A board whose seats hold several names in one layer, as a 七政四餘 palace
 * holds several bodies: two with a phase and the Sun, which has none, in 子,
 * and one in 午.
 */
const CROWDED: Lens = {
  board: 'qizheng',
  seats: ['zi', 'wu'],
  pairSeats: ['zi', 'wu'],
  layers: ['palace', 'governor'],
  phased: ['governor'],
  crowded: ['governor'],
  seatbound: [],
  things: [
    { seat: 'zi', layer: 'governor', id: 'muxing', element: 'mu' },
    { seat: 'zi', layer: 'governor', id: 'jinxing', element: 'jin' },
    { seat: 'wu', layer: 'governor', id: 'tuxing', element: 'tu' },
  ],
  phases: LENS.phases,
  linkIds: [],
  directed: [],
  ofSchool: [],
  weighed: [],
  links: [],
  names: { relations: {} as Lens['names']['relations'], elements: {} as Lens['names']['elements'] },
};

describe('a lens on a board whose seats hold several names in one layer', () => {
  it('tells two names of one layer and one seat apart by what they are', () => {
    const view = viewOf(CROWDED, { ...pressed(WHOLE, { layer: 'governor', id: 'muxing' }), toward: ['governor'] });
    expect(view.focus).toBe('zi:governor:muxing');
    expect(view.links).toEqual([
      { from: 'zi:governor:muxing', to: 'zi:governor:jinxing', relation: 'kewo' },
      { from: 'zi:governor:muxing', to: 'wu:governor:tuxing', relation: 'woke' },
    ]);
  });

  it('keeps a phase by the names that have it, and a kind by the whole layer of every seat', () => {
    expect([...viewOf(CROWDED, { ...WHOLE, phases: ['jin'] }).lit]).toEqual(['zi:governor:jinxing']);
    expect([...viewOf(CROWDED, { ...WHOLE, layers: ['governor'] }).lit].sort()).toEqual(['wu:governor', 'zi:governor']);
  });

  it('compares in a pair the names pressed, each by itself, and nothing with no phase', () => {
    const both = pressedSeat(pressedSeat(WHOLE, 'wu'), 'zi');
    // The Sun is in 子 and has no phase: a press on it changes nothing.
    expect(pressedInPair(CROWDED, both, 'zi', 'governor', 'taiyang')).toEqual(both);
    // A crowded layer with no name said cannot be pressed into a comparison.
    expect(pressedInPair(CROWDED, both, 'zi', 'governor')).toEqual(both);
    const chosen = pressedInPair(CROWDED, pressedInPair(CROWDED, both, 'zi', 'governor', 'jinxing'), 'wu', 'governor', 'tuxing');
    expect(chosen.chosen).toEqual(['zi:governor:jinxing', 'wu:governor:tuxing']);
    expect(pairTable(CROWDED, chosen)).toEqual([
      { row: 'zi:governor:jinxing', column: 'wu:governor:tuxing', way: 'in', relation: 'wosheng' },
    ]);
    expect(readLens(`#${writeLens(chosen)}`, CROWDED)).toEqual(chosen);
  });
});

/**
 * A 奇門 palace that hosts the centre: 坤 holds its own 癸 on the earth plate
 * and the 乙 of the fifth palace beside it.
 */
describe('a palace that holds the stem of the centre beside its own', () => {
  const HOSTING: Lens = {
    ...LENS,
    crowded: ['earth'],
    things: [
      { seat: '2', layer: 'heaven', id: 'geng', element: 'jin' },
      { seat: '2', layer: 'earth', id: 'gui', element: 'shui' },
      { seat: '2', layer: 'earth', id: 'yi', element: 'mu', lodged: true },
      { seat: '5', layer: 'earth', id: 'yi', element: 'mu' },
      { seat: '8', layer: 'earth', id: 'geng', element: 'jin' },
    ],
    links: [
      { relation: 'wuhe', between: 'things', a: { seat: '2', layer: 'earth', id: 'yi' }, b: { seat: '8', layer: 'earth', id: 'geng' } },
      { relation: 'wuhe', between: 'things', a: { seat: '5', layer: 'earth', id: 'yi' }, b: { seat: '8', layer: 'earth', id: 'geng' } },
    ],
  };

  it('is started from where it was pressed, and from its own palace where no seat was said', () => {
    expect(focusOn(HOSTING, '2', 'earth', 'yi')).toEqual({ layer: 'earth', id: 'yi', seat: '2' });
    const at = (focus: string) => viewOf(HOSTING, readLens(`#focus=${focus}&links=wuhe`, HOSTING));
    expect(at('earth.yi.2').focus).toBe('2:earth:yi');
    expect(at('earth.yi.2').links).toEqual([{ from: '2:earth:yi', to: '8:earth:geng', relation: 'wuhe' }]);
    expect(at('earth.yi').focus).toBe('5:earth:yi');
  });

  it('is related to every other name, and not to itself in the other palace', () => {
    const view = viewOf(HOSTING, readLens('#focus=earth.yi.2&toward=earth', HOSTING));
    expect(view.links.map((link) => link.to)).toEqual(['2:earth:gui', '8:earth:geng']);
    const both = readLens('#pair=2,5&chosen=2:earth:yi,2:earth:gui,5:earth:yi', HOSTING);
    expect(pairTable(HOSTING, both).map((cell) => [cell.row, cell.column])).toEqual([['2:earth:gui', '5:earth:yi']]);
  });

  it("reads a key that names no stem, or one that has moved on, as the palace's own", () => {
    // An address written before the plate was told apart, and one kept over a
    // step of the hour.
    for (const key of ['2:earth', '2:earth:wu', '2:earth:gui']) {
      const state = readLens(`#pair=2,8&chosen=${key},8:earth`, HOSTING);
      expect(pairTable(HOSTING, state).map((cell) => cell.row)).toEqual(['2:earth:gui']);
      // Pressed again, it is let go of and not added beside itself.
      expect(pressedInPair(HOSTING, state, '2', 'earth', 'gui').chosen).toEqual(['8:earth:geng']);
    }
    // And a key that says a stem reads on a plate that holds one to a palace.
    const plain = readLens('#pair=2,8&chosen=2:heaven:geng,8:earth:geng', HOSTING);
    expect(pairTable(HOSTING, plain).map((cell) => cell.row)).toEqual(['2:heaven']);
  });

  it('is said by its own name, with why it stands there', () => {
    const stem = (id: string, hanzi: string, pinyin: string) => ({ id, hanzi, pinyin });
    const chart = {
      options: { system: 'shijia' },
      palaces: [{ palace: { number: 2 }, earth: stem('gui', '癸', 'guǐ'), lodged: stem('yi', '乙', 'yǐ') }],
    } as unknown as QimenChart;
    const words = qimenWords(chart, createTranslator('en'));
    expect(words.hanziAt('2', 'earth', 'gui')).toBe('癸');
    expect(words.hanziAt('2', 'earth', 'yi')).toBe('乙');
    expect(words.nameAt('2', 'earth', 'yi')).toContain('乙 yǐ');
    expect(words.lodgedAt?.('2', 'earth', 'yi')).toContain('乙 yǐ');
    expect(words.lodgedAt?.('2', 'earth', 'gui')).toBeUndefined();
  });
});

/**
 * A layer that says one name twice: on a 戊午 day of 六壬, 戊 stands under the
 * first lesson and 午 under the third, and both are `wu`.
 */
describe('a name the board says twice', () => {
  const TWICE = {
    ...LENS,
    board: 'liuren',
    seats: ['1', '3', 'zi'],
    pairSeats: ['zi'],
    layers: ['earth', 'lower'],
    phased: ['earth', 'lower'],
    things: [
      { seat: '1', layer: 'lower', id: 'wu', element: 'tu' },
      { seat: '3', layer: 'lower', id: 'wu', element: 'huo' },
      { seat: 'zi', layer: 'earth', id: 'zi', element: 'shui' },
    ],
    linkIds: ['zhichong'],
    links: [{ relation: 'zhichong', between: 'things', a: { seat: '3', layer: 'lower' }, b: { seat: 'zi', layer: 'earth' } }],
  } as unknown as Lens;

  it('starts from the one pressed, and says the seat only there', () => {
    expect(focusOn(TWICE, 'zi', 'earth', 'zi')).toEqual({ layer: 'earth', id: 'zi' });
    expect(focusOn(TWICE, '3', 'lower', 'nothing')).toBeUndefined();
    const third = focusOn(TWICE, '3', 'lower', 'wu');
    expect(third).toEqual({ layer: 'lower', id: 'wu', seat: '3' });
    const state = { ...pressed(WHOLE, third!), toward: ['earth'], links: ['zhichong'], extended: true };
    const view = viewOf(TWICE, state);
    expect(view.focus).toBe('3:lower');
    expect(view.links).toEqual([
      { from: '3:lower', to: 'zi:earth', relation: 'kewo' },
      { from: '3:lower', to: 'zi:earth', relation: 'zhichong' },
    ]);
    expect(activePhases(TWICE, state)).toEqual(['huo']);
    expect(readLens(writeLens(state), TWICE)).toEqual(state);
  });

  it('takes a press on the other one as another start, and falls back when the seat is empty', () => {
    const first = pressed(WHOLE, focusOn(TWICE, '1', 'lower', 'wu')!);
    expect(pressed(first, focusOn(TWICE, '3', 'lower', 'wu')!).focus?.seat).toBe('3');
    expect(pressed(first, focusOn(TWICE, '1', 'lower', 'wu')!).focus).toBeUndefined();
    expect(viewOf(TWICE, { ...first, focus: { layer: 'lower', id: 'wu', seat: 'zi' } }).focus).toBe('1:lower');
  });
});

/** A relation that runs one way, as 支刑 does: 丑 punishes 戌, and 子 and 卯 punish each other. */
describe('a relation of the board that runs one way', () => {
  const at = (seat: string) => ({ seat, layer: 'earth' });
  const runsTo = (a: string, b: string) => ({ relation: 'zhixing', between: 'things', a: at(a), b: at(b) });
  const RUNNING = {
    ...LENS,
    board: 'liuren',
    seats: ['zi', 'chou', 'mao', 'xu'],
    pairSeats: ['zi', 'chou', 'mao', 'xu'],
    layers: ['earth'],
    phased: ['earth'],
    things: [
      { ...at('zi'), id: 'zi', element: 'shui' },
      { ...at('chou'), id: 'chou', element: 'tu' },
      { ...at('mao'), id: 'mao', element: 'mu' },
      { ...at('xu'), id: 'xu', element: 'tu' },
    ],
    linkIds: ['zhixing'],
    directed: ['zhixing'],
    ofSchool: [],
    weighed: [],
    links: [runsTo('chou', 'xu'), runsTo('zi', 'mao'), runsTo('mao', 'zi')],
  } as unknown as Lens;
  const asked = { ...WHOLE, links: ['zhixing'], shengke: false, extended: true };
  const from = (id: string) => viewOf(RUNNING, { ...asked, focus: { layer: 'earth', id } }).links;

  it('says from the name pressed which way it runs', () => {
    expect(from('chou')).toEqual([{ from: 'chou:earth', to: 'xu:earth', relation: 'zhixing', way: 'out' }]);
    expect(from('xu')).toEqual([{ from: 'xu:earth', to: 'chou:earth', relation: 'zhixing', way: 'in' }]);
    expect(from('zi').map((link) => link.way)).toEqual(['out', 'in']);
    expect(from('chou').map(runs)).toEqual(['out']);
    expect(relationKey(from('xu')[0]!)).toBe('lens.relation.zhixing.in');
  });

  it('draws a pair from the one that acts, whichever stands first', () => {
    const pair = (a: string, b: string) =>
      viewOf(RUNNING, { ...asked, pair: [a, b], chosen: [`${a}:earth`, `${b}:earth`] }).links;
    const drawn = [{ from: 'chou:earth', to: 'xu:earth', relation: 'zhixing', way: 'out' }];
    expect(pair('chou', 'xu')).toEqual(drawn);
    expect(pair('xu', 'chou')).toEqual(drawn);
    expect(pair('zi', 'mao')).toHaveLength(2);
  });
});

/**
 * A board whose ground is read only against what stands on it, as a 紫微斗數
 * palace is: a star apiece in 寅 and 午, and the ground of each.
 */
const GROUNDED: Lens = {
  ...CROWDED,
  board: 'ziwei',
  seats: ['yin', 'wu'],
  pairSeats: ['yin', 'wu'],
  layers: ['star', 'ground'],
  phased: ['star', 'ground'],
  crowded: ['star'],
  seatbound: ['ground'],
  things: [
    { seat: 'yin', layer: 'star', id: 'lianzhen', element: 'huo' },
    { seat: 'yin', layer: 'ground', id: 'yin', element: 'mu' },
    { seat: 'wu', layer: 'star', id: 'wuqu', element: 'jin' },
    { seat: 'wu', layer: 'ground', id: 'wu', element: 'huo' },
  ],
};

describe('a lens on a board whose ground is read against what stands on it', () => {
  it('relates a star to the ground of its own palace and to no other', () => {
    const view = viewOf(GROUNDED, { ...pressed(WHOLE, { layer: 'star', id: 'lianzhen' }, GROUNDED), toward: ['ground'] });
    expect(view.links).toEqual([{ from: 'yin:star:lianzhen', to: 'yin:ground', relation: 'shengwo' }]);
  });

  it('starts from a ground toward the stars on it, and offers no ground to it', () => {
    const start = pressed(WHOLE, { layer: 'ground', id: 'wu' }, GROUNDED);
    expect(start.toward).toEqual([]);
    expect(towardOf(GROUNDED, start.focus)).toEqual(['star']);
    expect(towardOf(GROUNDED, { layer: 'star', id: 'wuqu' })).toEqual(['star', 'ground']);
    expect(viewOf(GROUNDED, { ...start, toward: ['star', 'ground'] }).links).toEqual([
      { from: 'wu:ground', to: 'wu:star:wuqu', relation: 'woke' },
    ]);
  });

  it('compares no ground in a pair, pressed or written in a fragment', () => {
    const both = pressedSeat(pressedSeat(WHOLE, 'yin'), 'wu');
    expect(pressedInPair(GROUNDED, both, 'yin', 'ground', 'yin')).toEqual(both);
    expect(readLens('#pair=yin,wu&chosen=yin:ground,wu:star:wuqu', GROUNDED).chosen).toEqual(['wu:star:wuqu']);
  });
});

/** A relation held through something else, as 六壬's day stem holds its own by the branch it lodges in. */
describe('a relation that holds through a branch neither end shows', () => {
  const LODGED = {
    ...LENS,
    board: 'liuren',
    seats: ['shen', '1'],
    pairSeats: ['shen'],
    layers: ['earth', 'lower'],
    phased: ['earth', 'lower'],
    things: [
      { seat: 'shen', layer: 'earth', id: 'shen', element: 'jin' },
      { seat: '1', layer: 'lower', id: 'wu', element: 'tu' },
    ],
    linkIds: ['zhihe'],
    directed: [],
    ofSchool: [],
    weighed: [],
    links: [
      {
        relation: 'zhihe',
        between: 'things',
        a: { seat: '1', layer: 'lower' },
        b: { seat: 'shen', layer: 'earth' },
        through: { kind: 'branch', id: 'si', hanzi: '巳', pinyin: 'sì' },
      },
    ],
  } as unknown as Lens;
  const from = (layer: string, id: string) =>
    viewOf(LODGED, { ...WHOLE, links: ['zhihe'], shengke: false, extended: true, focus: { layer, id } }).links;
  const nameAt = (seat: string) => (seat === '1' ? 'STEM' : 'BRANCH');
  const words = { nameAt, seatPlace: (seat: string) => seat };

  it('says the same sentence from either end, the stem named as the one that lodges', () => {
    const [outward] = from('lower', 'wu');
    const [inward] = from('earth', 'shen');
    expect(outward?.through?.end).toBe('from');
    expect(inward?.through?.end).toBe('to');
    const t = createTranslator('en');
    const said = sayRelation(t, outward!, 'STEM', words);
    expect(said).toMatch(/^STEM lodges in .*巳 sì, which combines with BRANCH$/);
    expect(sayRelation(t, inward!, 'BRANCH', words)).toBe(said);
  });
});

/** 六壬's 五合: the day stem and the branch over it, by the stem that covers the branch. */
describe('a relation that holds through a stem the drawing does not show', () => {
  it('is offered from a name pressed and not in a pair, which is laid on the ring', () => {
    const link = (relation: string, a: string, b: string) => ({ relation, between: 'things', a: { seat: a, layer: 'upper' }, b: { seat: b, layer: 'lower' } });
    const lens = { linkIds: ['wuhe', 'zhihe'], pairSeats: ['zi', 'chou'], seatbound: [], links: [link('wuhe', '1', '1'), link('zhihe', 'zi', 'chou')] } as unknown as Lens;
    expect(offered(lens, false)).toEqual(['wuhe', 'zhihe']);
    expect(offered(lens, true)).toEqual(['zhihe']);
    // Nor on the boards where it does not hold at all.
    expect(offered({ ...lens, links: lens.links.slice(1) }, true)).toEqual(['zhihe']);
  });

  it('leaves out of a pair what holds inside one seat, as 內戰 does between a general and its branch', () => {
    const link = (relation: string, a: [string, string], b: [string, string]) => ({ relation, between: 'things', a: { seat: a[0], layer: a[1] }, b: { seat: b[0], layer: b[1] } });
    const battled = {
      linkIds: ['zhihe', 'neizhan'],
      pairSeats: ['zi', 'chou'],
      seatbound: [],
      links: [link('zhihe', ['zi', 'heaven'], ['chou', 'heaven']), link('neizhan', ['zi', 'heaven'], ['zi', 'general'])],
    } as unknown as Lens;
    expect(offered(battled, false)).toContain('neizhan');
    expect(offered(battled, true)).toEqual(['zhihe']);
  });

  it('says the same sentence from either end, the branch named as the one covered', () => {
    const through = { kind: 'stem' as const, id: 'gui', hanzi: '癸', pinyin: 'guǐ' };
    const words = { nameAt: (_seat: string, layer: string) => (layer === 'lower' ? 'STEM' : 'BRANCH'), seatPlace: (seat: string) => seat };
    const t = createTranslator('en');
    const said = sayRelation(t, { from: '1:upper', to: '1:lower', relation: 'wuhe', through: { ...through, end: 'from' } }, 'BRANCH', words);
    expect(said).toMatch(/^BRANCH is covered by .*癸 guǐ, which combines with STEM$/);
    expect(sayRelation(t, { from: '1:lower', to: '1:upper', relation: 'wuhe', through: { ...through, end: 'to' } }, 'STEM', words)).toBe(said);
  });
});

/** The 四化 a palace of 紫微斗數 sends out: from its ground, by its stem, to a star. */
describe('a transformation a palace sends to a star', () => {
  const flight = (seat: string, id: string) => ({
    relation: 'huaji',
    between: 'things',
    a: { seat: 'zi', layer: 'ground', id: 'zi' },
    b: { seat, layer: 'star', id },
    through: { kind: 'stem', id: 'jia', hanzi: '甲', pinyin: 'jiǎ' },
  });
  const FLOWN = {
    ...LENS,
    board: 'ziwei',
    seats: ['zi', 'chen'],
    pairSeats: ['zi', 'chen'],
    layers: ['star', 'ground'],
    phased: ['star', 'ground'],
    crowded: ['star'],
    seatbound: ['ground'],
    things: [
      { seat: 'zi', layer: 'ground', id: 'zi', element: 'shui' },
      { seat: 'chen', layer: 'star', id: 'taiyang', element: 'huo' },
      { seat: 'zi', layer: 'star', id: 'jumen', element: 'shui' },
    ],
    linkIds: ['duigong', 'huaji'],
    directed: ['huaji'],
    ofSchool: ['huaji'],
    weighed: [],
    links: [
      { relation: 'duigong', between: 'seats', a: { seat: 'zi', layer: 'house' }, b: { seat: 'chen', layer: 'house' } },
      flight('chen', 'taiyang'),
      flight('zi', 'jumen'),
    ],
  } as unknown as Lens;
  const asked = { ...WHOLE, links: ['huaji'], shengke: false, extended: true };
  const from = (layer: string, id: string) => viewOf(FLOWN, { ...asked, focus: { layer, id } }).links;
  const words = { nameAt: (_seat: string, _layer: string, id?: string) => id, seatPlace: (seat: string) => `palace ${seat}` };
  const t = createTranslator('en');

  it('leaves from the ground of the palace and arrives at the star, said alike from either', () => {
    expect(from('ground', 'zi').map((link) => [link.to, link.way])).toEqual([
      ['chen:star:taiyang', 'out'],
      ['zi:star:jumen', 'out'],
    ]);
    const [arrived] = from('star', 'taiyang');
    expect(arrived).toMatchObject({ to: 'zi:ground', way: 'in' });
    const said = sayRelation(t, arrived!, 'taiyang', words);
    expect(said).toMatch(/甲 jiǎ, the stem of palace zi, turns taiyang to obstruction$/);
    expect(sayRelation(t, from('ground', 'zi')[0]!, 'zi', words)).toBe(said);
  });

  it('says 自化 of the one that lands in the palace it left, and of no other', () => {
    const [away, home] = from('ground', 'zi').map((link) => sayRelation(t, link, 'zi', words));
    expect(home).toContain('自化');
    expect(away).not.toContain('自化');
  });

  it('is not offered in a pair, which compares no ground', () => {
    expect(offered(FLOWN, false)).toEqual(['duigong', 'huaji']);
    expect(offered(FLOWN, true)).toEqual(['duigong']);
  });
});

describe('the four pillars, said by a lens', () => {
  // 戊 and 午 are both `wu`: the layer says which, and the pillar where.
  const stem = (id: string, hanzi: string, pinyin: string) => ({ id, hanzi, pinyin });
  const words = baziWords(
    {
      pillars: [
        {
          position: 'year',
          ganzhi: { stem: stem('wu', '戊', 'wù'), branch: stem('wu', '午', 'wǔ') },
          hidden: [{ stem: { stem: stem('ding', '丁', 'dīng') } }, { stem: { stem: stem('ji', '己', 'jǐ') } }],
        },
      ],
    } as unknown as Pick<Bazi, 'pillars'>,
    createTranslator('en'),
  );

  it('tells the stem from the branch, and a concealed stem by its own identifier', () => {
    expect(words.nameAt('year', 'stem')).toContain('戊 wù');
    expect(words.nameAt('year', 'branch')).toContain('午 wǔ');
    expect(words.nameAt('year', 'hidden', 'ji')).toContain('己 jǐ');
    expect(words.nameAt('year', 'hidden', 'gui')).toBeUndefined();
    expect(words.nameAt('hour', 'stem')).toBeUndefined();
    expect(words.seatPlace('year')).toBe('year pillar');
  });
});

describe('a pair on the palaces of 太乙', () => {
  // 1984: 太乙 and the four generals stand where the board says, and the
  // rest of the nine palaces hold nobody.
  const board = taiyiBoard({ year: 1984 }, DEFAULT_TAIYI_OPTIONS);
  const lens = taiyiLens(board) as unknown as Lens;
  const home = board.taiyi.palace.id;
  const general = [board.host.general.id, board.guest.general.id].find((id) => id !== home) as string;
  const role = board.host.general.id === general ? 'hostGeneral' : 'guestGeneral';
  const held = new Set(
    lens.things.filter((thing) => thing.layer !== 'god').map((thing) => thing.seat),
  );
  const empty = lens.pairSeats.filter((seat) => !held.has(seat));

  it('is laid on a palace, and not on the corner of the rim that shares its name', () => {
    expect(pairSeatOf(lens, { unit: 'palace', seat: 'qian' })).toBe('qian');
    expect(pairSeatOf(lens, { unit: 'rim', seat: 'qian' })).toBeUndefined();
    expect(pairSeatOf(lens, { unit: 'rim', seat: 'zi' })).toBeUndefined();
    // A board whose seats are all of one kind of name is not asked the kind.
    expect(pairSeatOf(LENS, { unit: 'palace', seat: '1' })).toBe('1');
  });

  it('holds two palaces in the numbering of the board, whichever was pressed first', () => {
    // 巽 is nine here and stands before 乾, one, on the rim.
    const state = pressedSeat(pressedSeat(WHOLE, 'xun'), 'qian');
    expect(viewOf(lens, state).seats).toEqual(['qian', 'xun']);
    expect(viewOf(lens, state).unit).toBe('palace');
  });

  it('leaves the gods of the corners out of the light, the comparison and the address', () => {
    const state: LensState = { ...WHOLE, pair: ['qian', 'xun'] };
    const { lit } = viewOf(lens, state);
    expect(lit.has(keyOf('qian', 'general'))).toBe(true);
    expect(lit.has(keyOf('qian', 'god'))).toBe(false);
    expect(pressedInPair(lens, state, 'qian', 'god', 'yinde')).toBe(state);
    expect(readLens('pair=qian,xun&chosen=qian:god', lens).chosen).toBeUndefined();
  });

  it('compares the roles pressed in each, once from the one that acts', () => {
    let state = pressedSeat(pressedSeat(WHOLE, home), general);
    state = pressedInPair(lens, state, home, 'taiyi', 'taiyi');
    state = pressedInPair(lens, state, general, 'general', role);
    expect(pairTable(lens, state)).toHaveLength(1);
    expect(viewOf(lens, state).links).toHaveLength(1);
    expect(readLens(writeLens(state), lens)).toEqual(state);
  });

  it('says which of the two holds nobody, and names every palace with its reading', () => {
    expect(empty.length).toBeGreaterThan(0);
    const vacant = empty[0] as string;
    expect(emptySeats(lens, { ...WHOLE, pair: [vacant] })).toEqual([]);
    expect(emptySeats(lens, { ...WHOLE, pair: [vacant, home] })).toEqual([vacant]);
    const words = taiyiWords(board, createTranslator('en'));
    expect(words.seatName('li')).toBe('south ☲ 離 lí');
    expect(words.seatName('zhong')).toBe('centre 中 zhōng');
    expect(words.seatName('qian')).toBe('northwest ☰ 乾 qián');
    expect(words.seatPlace('li', 'general')).toBe('palace south ☲ 離 lí');
  });

  it('says over every name its reading, which the drawing leaves out', () => {
    const words = taiyiWords(board, createTranslator('en'));
    for (const thing of lens.things) {
      const tip = words.tipAt?.(thing.seat, thing.layer, thing.id);
      const name = words.nameAt(thing.seat, thing.layer, thing.id);
      if (thing.layer === 'taiyi') expect(tip).toBe(name);
      else expect(tip).toContain(`${name} · `);
      expect(tip).not.toContain('label.');
    }
    expect(words.tipAt?.('li', 'number', 'li')).toBeUndefined();
  });
});

describe('a seat read beside the board', () => {
  it('is framed, and nothing on the board recedes for it', () => {
    const state = pressedOpen(WHOLE, '9');
    const view = viewOf(LENS, state);
    expect(wayOf(state)).toBe('seat');
    expect(view.seats).toEqual(['9']);
    expect(view.active).toBe(false);
    expect(view.lit.size).toBe(0);
  });

  it('gives way to another, closes when pressed again, and replaces whatever was laid', () => {
    const first = pressedOpen({ ...WHOLE, phases: ['jin'] }, '9');
    expect(first.phases).toEqual([]);
    expect(pressedOpen(first, '1').open).toBe('1');
    expect(pressedOpen(first, '9').open).toBeUndefined();
    expect(pressedOpen({ ...WHOLE, pair: ['1', '9'] }, '1')).toMatchObject({ open: '1', pair: undefined });
  });

  it('stays under a name started from it, and comes back when the name is let go or the seat pressed', () => {
    const gate = { layer: 'gate', id: 'kaimen' };
    const started = pressed(pressedOpen(WHOLE, '1'), gate, LENS);
    expect(wayOf(started)).toBe('focus');
    expect(wayOf(pressed(started, gate, LENS))).toBe('seat');
    expect(wayOf(pressedOpen(started, '1'))).toBe('seat');
  });

  it('is joined to other seats by what holds between seats, asked for, with nothing receding', () => {
    expect(offeredToSeat(LENS)).toEqual(['duigong']);
    const open = pressedOpen({ ...WHOLE, extended: true, links: ['duigong', 'wuhe'] }, '9');
    const view = viewOf(LENS, open);
    expect(view.links).toEqual([{ from: '9:palace', to: '1:palace', relation: 'duigong' }]);
    expect(view.active).toBe(false);
    expect(viewOf(LENS, oneAtATime(open)).links).toEqual([]);
    expect(readLens(writeLens(open), LENS)).toEqual({ ...open, focus: undefined, pair: undefined, chosen: undefined });
  });

  it('becomes the first of a pair and is no longer read', () => {
    expect(pressedSeat(pressedOpen(WHOLE, '9'), '9')).toMatchObject({ pair: ['9'], open: undefined });
  });

  it('travels in the fragment, and only as a seat of the board', () => {
    const state = pressedOpen(WHOLE, '9');
    expect(writeLens(state)).toBe('open=9');
    expect(readLens('open=9', LENS).open).toBe('9');
    expect(readLens('open=12', LENS).open).toBeUndefined();
    expect(readLens('open=1&pair=1,9', LENS).open).toBeUndefined();
  });
});

describe('what a 紫微斗數 palace holds, said beside the board', () => {
  const board = computeZiwei(
    resolveMoment(
      { date: '1978-05-11', time: '19:30', timezone: 'Europe/Rome' },
      { latitude: 41.89, longitude: 12.48, timezone: 'Europe/Rome' },
      DEFAULT_OPTIONS,
      initEphemeris(),
    ),
    DEFAULT_ZIWEI_OPTIONS,
  );
  const words = ziweiWords(board, createTranslator('it'));

  it('says every star of every palace, under the marks the drawing gives it', () => {
    const things = new Set(ziweiLens(board).things.map((one) => `${one.seat}:${one.layer}:${one.id}`));
    for (const palace of board.palaces) {
      const contents = words.contents?.(palace.branch.id);
      expect(contents?.names.map((one) => one.id)).toEqual(palace.stars.map(({ star }) => star.id));
      // A star with one phase can be started from, so its layer has to be the lens's.
      palace.stars.forEach(({ star }, at) => {
        const said = contents?.names[at];
        expect(things.has(`${palace.branch.id}:${said?.layer}:${said?.id}`)).toBe(star.elements.length === 1);
      });
    }
  });

  it('says the grade and the transformation with the star, in the column and over its name', () => {
    const palace = board.palaces.find((one) => one.stars.some((seat) => seat.brightness && seat.transform));
    const at = palace?.stars.findIndex((seat) => seat.brightness && seat.transform) ?? -1;
    const seat = palace?.stars[at];
    const said = words.contents?.(palace?.branch.id ?? '')?.names[at];
    expect(said?.notes.map((note) => note.glyph)).toEqual([seat?.brightness?.hanzi, seat?.transform?.hanzi]);
    const tip = words.tipAt?.(palace?.branch.id ?? '', said?.layer ?? '', said?.id);
    for (const part of [seat?.star.hanzi, seat?.star.pinyin, seat?.brightness?.hanzi, seat?.transform?.hanzi]) {
      expect(tip).toContain(part);
    }
  });

  it('is joined to its triad and the palace facing it, whatever stands in it', () => {
    const lens = ziweiLens(board);
    for (const { branch } of board.palaces) {
      const { links } = viewOf(lens, { ...pressedOpen(WHOLE, branch.id), links: ['sanfang', 'duigong'], extended: true });
      expect(links.map((link) => link.relation)).toEqual(['sanfang', 'sanfang', 'duigong']);
      expect(new Set(links.map((link) => link.to)).size).toBe(3);
      expect(links.every((link) => link.from === `${branch.id}:house`)).toBe(true);
    }
  });

  it('is offered by no board that does not say what a seat holds', () => {
    expect(qimenWords(undefined, createTranslator('it')).contents).toBeUndefined();
  });
});

describe('a press on a name of a palace that can be read', () => {
  const board = computeZiwei(
    resolveMoment(
      { date: '1978-06-02', time: '14:30', timezone: 'Europe/Rome' },
      { latitude: 41.89, longitude: 12.48, timezone: 'Europe/Rome' },
      DEFAULT_OPTIONS,
      initEphemeris(),
    ),
    DEFAULT_ZIWEI_OPTIONS,
  );
  const lens = ziweiLens(board);

  it('starts the lens from every star with one phase, and from no other name', () => {
    for (const { branch, house, stars } of board.palaces) {
      for (const { star } of stars) {
        const layer = star.starClass === 'main' ? 'star' : 'minor';
        expect(startsAt(lens, branch.id, layer, star.id, false), star.id).toBe(star.elements.length === 1);
      }
      expect(startsAt(lens, branch.id, 'house', house.id, true)).toBe(false);
    }
  });

  it('starts from the ground only among names', () => {
    expect(startsAt(lens, 'zi', 'ground', 'zi', false)).toBe(false);
    expect(startsAt(lens, 'zi', 'ground', 'zi', true)).toBe(true);
  });
});

describe('what a 七政四餘 palace holds, said beside the board', () => {
  const ephemeris = initEphemeris();
  const moment = resolveMoment(
    { date: '1962-02-05', time: '03:30', timezone: 'Europe/Rome' },
    { latitude: 41.89, longitude: 12.48, timezone: 'Europe/Rome' },
    DEFAULT_OPTIONS,
    ephemeris,
  );
  const board = qizhengBoard({ julianDay: moment.julianDayUT, hour: moment.hourBranch }, DEFAULT_QIZHENG_OPTIONS, ephemeris);
  const words = qizhengWords(board, createTranslator('it'));
  const placed = [...board.governors, ...board.remainders];
  const read = board.houses.map(({ palace }) => words.contents?.(palace.id));

  it('says each of the bodies once, in the palace it stands in', () => {
    board.houses.forEach(({ palace }, at) => {
      expect(read[at]?.names.map((one) => one.id)).toEqual(placed.filter((one) => one.palace.id === palace.id).map((one) => one.body.id));
    });
    expect(read.flatMap((one) => one?.names ?? [])).toHaveLength(placed.length);
  });

  it('gives the lens every body it can start from, and leaves the Sun as text', () => {
    const lens = qizhengLens(board);
    for (const one of read.flatMap((seat) => seat?.names ?? [])) {
      expect(focusOn(lens, undefined, one.layer, one.id) !== undefined).toBe(one.id !== 'taiyang');
    }
  });

  it('says the degrees of 紫氣 as it says the others', () => {
    for (const one of read.flatMap((seat) => seat?.names ?? [])) {
      expect(one.notes).toHaveLength(3);
      expect(/\d\.\d\d°/.test(JSON.stringify(one.notes)), one.id).toBe(true);
    }
  });

  it('says over a row the lodge the drawing writes without its word', () => {
    for (const one of placed) {
      const tip = words.tipAt?.(one.body.id, 'lodge', one.lodge.id);
      expect(tip).toContain(`${one.lodge.hanzi} ${one.lodge.pinyin}`);
      expect(tip).not.toContain('label.lodge');
    }
  });

  it('reads no row as a palace, and joins a palace to the governor at home in it, the Sun included', () => {
    for (const { body } of placed) expect(words.contents?.(body.id)).toBeUndefined();
    const lens = qizhengLens(board);
    expect(offeredToSeat(lens)).toEqual(['guiyuan']);
    for (const { palace } of board.houses) {
      const { links } = viewOf(lens, { ...pressedOpen(WHOLE, palace.id), links: ['guiyuan'], extended: true });
      expect(links).toHaveLength(1);
      expect(links[0]?.from).toBe(`${palace.id}:palace`);
      expect(words.nameAt(...(Object.values(spotOfKey(links[0]!.to)) as [string, string, string]))).toBeDefined();
      if (palace.id === 'wu') expect(links[0]?.to).toMatch(/:governor:taiyang$/);
    }
  });
});
