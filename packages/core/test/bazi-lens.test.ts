import { describe, expect, it } from 'vitest';
import { computeBazi } from '../src/bazi/index.js';
import { hiddenStems } from '../src/bazi/hidden-stems.js';
import { BAZI_LAYERS, baziLens, type BaziLinkId } from '../src/bazi/lens.js';
import type { BaziPillar, PillarPosition } from '../src/bazi/index.js';
import { initEphemeris } from '../src/ephemeris.js';
import { BRANCHES, STEMS } from '../src/ganzhi.js';
import { resolveMoment } from '../src/pillars.js';
import { DEFAULT_OPTIONS } from '../src/types.js';

const SEATS: readonly PillarPosition[] = ['year', 'month', 'day', 'hour'];

/** Four pillars as a book prints them, year first: «庚午 乙酉 甲子 乙亥». */
const laid = (printed: string) =>
  baziLens({
    pillars: printed.split(' ').map((pair, at) => {
      const stem = STEMS.find((one) => one.hanzi === pair[0])!;
      const branch = BRANCHES.find((one) => one.hanzi === pair[1])!;
      return {
        position: SEATS[at],
        ganzhi: { stem, branch },
        hidden: hiddenStems(branch).map((concealed) => ({ stem: concealed })),
      } as unknown as BaziPillar;
    }),
  });

/** The pairs of one relation, as «year-month». */
const held = (printed: string, relation: BaziLinkId): string[] =>
  laid(printed)
    .links.filter((link) => link.relation === relation)
    .map((link) => `${link.a.seat}-${link.b.seat}`);

/** The pairs of branches a relation holds, over all 144 meetings of two. */
const table = (relation: BaziLinkId): string[] =>
  BRANCHES.flatMap((one) =>
    BRANCHES.filter((other) => {
      const lens = laid(`甲${one.hanzi} 甲${other.hanzi}`);
      return lens.links.some((link) => link.relation === relation && link.a.seat === 'year');
    }).map((other) => `${one.hanzi}${other.hanzi}`),
  );

describe('the relations a lens may show on the four pillars', () => {
  const context = initEphemeris();
  const bazi = computeBazi(
    resolveMoment(
      { date: '1968-03-12', time: '14:30', timezone: 'Europe/Rome' },
      { latitude: 41.89, longitude: 12.48, timezone: 'Europe/Rome' },
      DEFAULT_OPTIONS,
      context,
    ),
    {},
    context,
  );

  it('describes the board as the page marks it, every name with a phase', () => {
    const lens = baziLens(bazi);
    expect(lens.board).toBe('bazi');
    expect(lens.seats).toEqual(SEATS);
    expect(lens.pairSeats).toEqual([]);
    expect(lens.phased).toEqual(BAZI_LAYERS);
    expect(lens.crowded).toEqual(['hidden']);
    expect(lens.directed).toEqual(['sanxing']);
    // None of the pairs is counted before it is weighed, and the page says so.
    expect(lens.weighed).toEqual(lens.linkIds);
    expect(lens.things).toHaveLength(8 + bazi.pillars.flatMap((pillar) => pillar.hidden).length);
  });

  it('stands under every god the board prints: the five relations from the day master', () => {
    const under: Record<string, string> = {
      bijian: 'bihe', jiecai: 'bihe',
      shishen: 'wosheng', shangguan: 'wosheng',
      piancai: 'woke', zhengcai: 'woke',
      qisha: 'kewo', zhengguan: 'kewo',
      pianyin: 'shengwo', zhengyin: 'shengwo',
    };
    const { phases } = baziLens(bazi);
    for (const pillar of bazi.pillars) {
      const gods = [
        ...(pillar.stemGod ? [{ god: pillar.stemGod, stem: pillar.ganzhi.stem }] : []),
        ...pillar.hidden.map(({ stem, god }) => ({ god, stem: stem.stem })),
      ];
      for (const { god, stem } of gods) expect(phases[bazi.dayMaster.element][stem.element]).toBe(under[god.id]);
    }
  });

  it('holds the tables of 《三命通會》卷二 and no other pair', () => {
    const both = (pairs: string) => pairs.split(' ').flatMap((pair) => [pair, `${pair[1]}${pair[0]}`]).sort();
    expect(table('liuhe').sort()).toEqual(both('子丑 寅亥 卯戌 辰酉 巳申 午未'));
    expect(table('liuchong').sort()).toEqual(both('子午 丑未 寅申 卯酉 辰戌 巳亥'));
    // 論六害, clause by clause.
    expect(table('liuhai').sort()).toEqual(both('子未 丑午 寅巳 卯辰 申亥 酉戌'));
    // 論三刑: 「申刑寅，子刑卯，辰見辰自刑…寅刑巳，午見午自刑，戌刑未…」, in its order.
    expect(table('sanxing').sort()).toEqual('申寅 子卯 寅巳 戌未 巳申 丑戌 卯子 未丑'.split(' ').sort());
    expect(table('zixing').sort()).toEqual('辰辰 午午 酉酉 亥亥'.split(' ').sort());
    // Two of a triad are no 三合.
    expect(table('sanhe')).toEqual([]);
    const stems = STEMS.flatMap((one) =>
      STEMS.filter((other) => held(`${one.hanzi}子 ${other.hanzi}子`, 'wuhe').length > 0).map((other) => one.hanzi + other.hanzi),
    );
    expect(stems.sort()).toEqual(both('甲己 乙庚 丙辛 丁壬 戊癸'));
  });

  it('finds the two 乙 joined to 庚 where 《子平真詮》 reads them, the day stem between or not', () => {
    // 「如庚午 乙酉 甲子 乙亥，兩乙合庚，甲日隔之」, on the page of the print of 1923.
    expect(held('庚午 乙酉 甲子 乙亥', 'wuhe')).toEqual(['year-month', 'year-hour']);
  });

  it('finds the pairs 徐樂吾 names on the boards he prints, those he says are undone with them', () => {
    // 「因申子辰之會，而解子午之沖也」
    expect(held('壬午 壬子 庚辰 甲申', 'sanhe')).toEqual(['month-day', 'month-hour', 'day-hour']);
    expect(held('壬午 壬子 庚辰 甲申', 'liuchong')).toEqual(['year-month']);
    // 「因卯戌之合，而解卯酉之沖也」
    expect(held('戊午 辛酉 乙卯 丙戌', 'liuhe')).toEqual(['day-hour']);
    expect(held('戊午 辛酉 乙卯 丙戌', 'liuchong')).toEqual(['month-day']);
    // 「因辰戌之沖，復引起戌未之刑」: 戌 punishes 未, from the month and from the day.
    expect(held('癸未 壬戌 庚戌 庚辰', 'liuchong')).toEqual(['month-hour', 'day-hour']);
    expect(held('癸未 壬戌 庚戌 庚辰', 'sanxing')).toEqual(['month-year', 'day-year']);
    // 「因卯戌之合，而解子卯之刑也」, which runs both ways.
    expect(held('甲戌 丙子 癸卯 壬戌', 'sanxing')).toEqual(['month-day', 'day-month']);
    expect(held('甲戌 丙子 癸卯 壬戌', 'liuhe')).toEqual(['year-day', 'day-hour']);
    // 「因寅申之沖，而解子申之會也」: his half union, which 《三命通會》 refuses and no link draws.
    expect(held('甲子 丙子 丙寅 丙申', 'sanhe')).toEqual([]);
    expect(held('甲子 丙子 丙寅 丙申', 'liuchong')).toEqual(['day-hour']);
  });
});
