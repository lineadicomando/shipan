import { describe, expect, it } from 'vitest';
import { BRANCHES, ganzhiOf, type Stem } from '../src/ganzhi.js';
import { DEFAULT_LIUREN_OPTIONS, liurenBoard, lodgingOf, type LiurenBoard } from '../src/liuren.js';
import { GENERAL_PHASES, LIUREN_LAYERS, LIUREN_LENS_LAYERS, liurenLens } from '../src/liuren-lens.js';
import { SOLAR_TERMS } from '../src/solar-terms.js';

/** Every board of a term's sixty days and twelve hours. */
function* boards(): Generator<LiurenBoard> {
  const term = SOLAR_TERMS.find((one) => one.id === 'chunfen');
  if (!term) throw new Error('no 春分');
  for (let day = 0; day < 60; day += 1) {
    for (const hour of BRANCHES) yield liurenBoard({ term, day: ganzhiOf(day), hour }, DEFAULT_LIUREN_OPTIONS);
  }
}

describe('the relations a lens may show on a 六壬 board', () => {
  it('describes the board as the drawing marks it, and lays a pair on the ring alone', () => {
    const lens = liurenLens(boards().next().value as LiurenBoard);
    expect(lens.board).toBe('liuren');
    expect(lens.layers).toEqual(LIUREN_LAYERS);
    expect(lens.phased).toEqual(LIUREN_LENS_LAYERS);
    expect(lens.pairSeats).toEqual(BRANCHES.map((branch) => branch.id));
    expect(lens.seats).toEqual([...lens.pairSeats, '1', '2', '3', '4', 'chu', 'zhong', 'mo']);
    expect(lens.linkIds).toEqual(['wuhe', 'zhihe', 'zhichong', 'zhixing', 'zhihai', 'zhipo', 'neizhan', 'waizhan']);
    expect(lens.directed).toEqual(['zhixing', 'neizhan', 'waizhan']);
    expect(lens.names.relations.zhihe.hanzi).toBe('支合');
    expect(lens.names.relations.zhichong.hanzi).toBe('支沖');
  });

  it('lists every name with a phase as the board places it, and no general', () => {
    for (const board of boards()) {
      const { things } = liurenLens(board);
      expect(things.some((thing) => (thing.layer as string) === 'general')).toBe(false);
      const at = (seat: string, layer: string) => things.find((thing) => thing.seat === seat && thing.layer === layer);
      BRANCHES.forEach((ground, index) => {
        expect(at(ground.id, 'earth')).toMatchObject({ id: ground.id, element: ground.element });
        expect(at(ground.id, 'heaven')).toMatchObject({ id: board.heaven[index]?.id, element: board.heaven[index]?.element });
      });
      for (const course of board.courses) {
        expect(at(String(course.number), 'upper')).toMatchObject({ id: course.upper.id, element: course.upper.element });
        expect(at(String(course.number), 'lower')).toMatchObject({ id: course.lower.id, element: course.lower.element });
      }
      for (const transmission of board.transmissions) {
        expect(at(transmission.position, 'branch')?.id).toBe(transmission.branch.id);
        // An empty branch has no stem covering it, and nothing is invented.
        expect(at(transmission.position, 'stem')?.id).toBe(transmission.hiddenStem?.id);
      }
    }
  });

  it('reads between a lesson and its ground the control the board was drawn by', () => {
    // Under 賊剋 the first transmission is the branch over a lesson whose two
    // halves stand in control: the lens names that relation on the same pair.
    let checked = 0;
    for (const board of boards()) {
      if (board.rule !== 'zeike') continue;
      const lens = liurenLens(board);
      const first = board.transmissions[0].branch.id;
      const controlled = board.courses.some((course) => {
        if (course.upper.id !== first) return false;
        const relation = lens.phases[course.upper.element][course.lower.element];
        return relation === 'woke' || relation === 'kewo';
      });
      expect(controlled).toBe(true);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(100);
  });

  /** 卷一, 「子與丑合，寅與亥合，卯與戌合，辰與酉合，巳與申合，午與未合」. */
  const HE = ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'];
  /** 冲破課 names the six one by one: 子午, 卯酉, 寅申, 巳亥, 丑未, 辰戌. */
  const CHONG = ['子午', '卯酉', '寅申', '巳亥', '丑未', '辰戌'];
  /** 卷一's row 支害 under 子 to 亥, 「未子巳辰卯寅丑子亥戌酉申」, six pairs. */
  const HAI = ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'];
  /** Its row 支破, 「酉辰亥午丑申卯戌巳子未寅」, six pairs. */
  const PO = ['子酉', '丑辰', '寅亥', '卯午', '巳申', '未戌'];
  /** Its row 支刑, 「卯戌巳子辰申午丑寅酉未亥」, each to what it punishes, bar the four that punish themselves. */
  const XING = ['子卯', '丑戌', '寅巳', '卯子', '巳申', '未丑', '申寅', '戌未'];
  const together = (pairs: string[], a: string, b: string) => pairs.includes(a + b) || pairs.includes(b + a);

  /** The branch standing where a link ends, or nothing where a stem does. */
  function branchAt(board: LiurenBoard, spot: { seat: string; layer: string }): string | undefined {
    const ring = BRANCHES.findIndex((branch) => branch.id === spot.seat);
    if (spot.layer === 'heaven') return board.heaven[ring]?.hanzi;
    if (spot.layer === 'earth') return BRANCHES[ring]?.hanzi;
    if (spot.layer === 'branch') return board.transmissions.find((one) => one.position === spot.seat)?.branch.hanzi;
    const course = board.courses.find((one) => String(one.number) === spot.seat);
    if (spot.layer === 'upper') return course?.upper.hanzi;
    return course?.lowerIsStem ? undefined : course?.lower.hanzi;
  }

  it('joins every two branches on the board that the text joins, and nothing else', () => {
    let wuDays = 0;
    for (const board of boards()) {
      const whole = liurenLens(board);
      // The day stem's links hold by its lodging, and are asserted apart.
      const lens = { ...whole, links: whole.links.filter((link) => !link.through) };
      // Every place a branch stands, the day stem and the covering stems left out.
      const spots = lens.things.filter((thing) => thing.layer !== 'stem' && branchAt(board, thing) !== undefined);
      const each = spots.map((spot) => branchAt(board, spot) as string);
      if (board.courses[0].lower.hanzi === '戊') wuDays += 1;
      expect(spots.some((spot) => spot.seat === '1' && spot.layer === 'lower')).toBe(false);
      for (const [relation, pairs] of [['zhihe', HE], ['zhichong', CHONG], ['zhihai', HAI], ['zhipo', PO]] as const) {
        const drawn = lens.links.filter((link) => link.relation === relation);
        // Asserted once a board and not once a link: there are some hundred thousand.
        const strays = drawn.filter((link) => !together(pairs, branchAt(board, link.a) ?? '', branchAt(board, link.b) ?? ''));
        expect(strays).toEqual([]);
        let expected = 0;
        each.forEach((one, at) => {
          for (const other of each.slice(at + 1)) if (together(pairs, one, other)) expected += 1;
        });
        expect(drawn).toHaveLength(expected);
      }
      // 刑 runs from the branch that punishes, so it is held in its order.
      const punished = lens.links.filter((link) => link.relation === 'zhixing');
      expect(punished.filter((link) => !XING.includes(`${branchAt(board, link.a)}${branchAt(board, link.b)}`))).toEqual([]);
      expect(punished).toHaveLength(each.flatMap((a) => each.filter((b) => XING.includes(a + b))).length);
    }
    // 戊 is `wu` as 午 is, and stands under the first lesson of its days.
    expect(wuDays).toBe(72);
  });

  it("finds the 合 and the 沖 of 卷一's own examples", () => {
    const find = (day: string, overDay: string): LiurenBoard => {
      for (const board of boards()) {
        const [first, , third] = board.courses;
        if (first.lower.hanzi + third.lower.hanzi === day && first.upper.hanzi === overDay) return board;
      }
      throw new Error(`no board of ${day} with ${overDay} over the day`);
    };
    const joined = (board: LiurenBoard, relation: string, a: [string, string], b: [string, string]) => {
      const is = (spot: { seat: string; layer: string }, [seat, layer]: [string, string]) => spot.seat === seat && spot.layer === layer;
      return liurenLens(board).links.some(
        (link) => link.relation === relation && ((is(link.a, a) && is(link.b, b)) || (is(link.a, b) && is(link.b, a))),
      );
    };
    // 「如乙酉、丙申、戊申、辛卯、壬寅五日返吟…上神亦相合」, and 「乙亥日卯加干，上神自相合」.
    for (const [day, over] of [['乙酉', '戌'], ['丙申', '亥'], ['戊申', '亥'], ['辛卯', '辰'], ['壬寅', '巳'], ['乙亥', '卯']] as const) {
      expect(joined(find(day, over), 'zhihe', ['1', 'upper'], ['3', 'upper'])).toBe(true);
    }
    // 交車: what stands over the day is joined to the day's branch.
    for (const [day, over] of [['甲申', '巳'], ['辛丑', '子'], ['戊辰', '酉'], ['辛亥', '寅'], ['癸卯', '戌'], ['庚子', '丑'], ['乙丑', '子']] as const) {
      expect(joined(find(day, over), 'zhihe', ['1', 'upper'], ['3', 'lower'])).toBe(true);
    }
    // 沖合, 「如甲申日干上巳…支上亥…巳亥、寅申又相冲之例」.
    expect(joined(find('甲申', '巳'), 'zhichong', ['1', 'upper'], ['3', 'upper'])).toBe(true);
  });

  const between = (board: LiurenBoard, a: [string, string], b: [string, string]): string[] => {
    const is = (spot: { seat: string; layer: string }, [seat, layer]: [string, string]) => spot.seat === seat && spot.layer === layer;
    return liurenLens(board)
      .links.filter((link) => (is(link.a, a) && is(link.b, b)) || (is(link.a, b) && is(link.b, a)))
      .map((link) => link.relation);
  };
  const dayOf = (board: LiurenBoard): string => board.courses[0].lower.hanzi + board.courses[2].lower.hanzi;

  it("finds the days 卷一 names by 合, 破, 刑 and 害 together, and no others", () => {
    const broken: string[] = [];
    const whole: string[] = [];
    for (const board of boards()) {
      const [first, , third] = board.courses;
      // 「干支相害」: the stem by the branch it lodges in, against the day's branch.
      const lodged = lodgingOf(first.lower as Stem);
      if (!together(HAI, lodged.hanzi, third.lower.hanzi)) continue;
      const over = between(board, ['1', 'upper'], ['3', 'upper']);
      if (!over.includes('zhihe')) continue;
      if (over.includes('zhipo')) broken.push(dayOf(board));
      else if (!over.includes('zhixing')) whole.push(dayOf(board));
    }
    // 「支干上神相合又相破，而支干自相害者…惟壬申、戊寅、丙寅日六課」.
    expect(broken.sort()).toEqual(['丙寅', '丙寅', '壬申', '壬申', '戊寅', '戊寅'].sort());
    // 「干支相害，上神相合，無刑破者…乙卯、辛酉二日四課」.
    expect(whole.sort()).toEqual(['乙卯', '乙卯', '辛酉', '辛酉'].sort());
  });

  const STEM: [string, string] = ['1', 'lower'];

  it('joins the day stem by the branch it lodges in, in three relations, and says which branch', () => {
    for (const board of boards()) {
      const lens = liurenLens(board);
      const lodged = lodgingOf(board.courses[0].lower as Stem);
      const spots = lens.things.filter((thing) => thing.layer !== 'stem' && branchAt(board, thing) !== undefined);
      const held = lens.links.filter((link) => link.a.seat === '1' && link.a.layer === 'lower');
      expect(held).toEqual(lens.links.filter((link) => link.through?.kind === 'branch'));
      expect(held.every((link) => link.through?.id === lodged.id)).toBe(true);
      for (const [relation, pairs] of [['zhihe', HE], ['zhichong', CHONG], ['zhihai', HAI]] as const) {
        const drawn = held.filter((link) => link.relation === relation).map((link) => branchAt(board, link.b) as string);
        expect(drawn.filter((branch) => !together(pairs, lodged.hanzi, branch))).toEqual([]);
        expect(drawn).toHaveLength(spots.filter((spot) => together(pairs, lodged.hanzi, branchAt(board, spot) as string)).length);
      }
      // 刑 and 破 are not the stem's here.
      expect(held.filter((link) => link.relation === 'zhixing' || link.relation === 'zhipo')).toEqual([]);
    }
  });

  it('finds the 交車格 of 卷一, one course to a day, and the days whose stem and branch meet', () => {
    const jiaoche = new Map<string, string[]>();
    const met = new Set<string>();
    for (const board of boards()) {
      const day = dayOf(board);
      const [first, , third] = board.courses;
      if (between(board, STEM, ['3', 'lower']).includes('zhihe')) met.add(day);
      // 「凡日干與支上神相合，支辰與干上神相合，名交車格」.
      if (!between(board, STEM, ['3', 'upper']).includes('zhihe')) continue;
      if (!between(board, ['1', 'upper'], ['3', 'lower']).includes('zhihe')) continue;
      jiaoche.set(day, [...(jiaoche.get(day) ?? []), first.upper.hanzi + third.upper.hanzi]);
    }
    // 「除甲寅、庚申、丁未、己未、癸丑五日，支干同處，交車不合，餘則一日一課」: on the
    // five the two lessons are one lesson, and what is left is one to a day.
    const APART = ['甲寅', '庚申', '丁未', '己未', '癸丑'];
    const together5 = [...jiaoche].filter(([, over]) => over.some((pair) => pair[0] === pair[1])).map(([day]) => day);
    expect(together5.sort()).toEqual([...APART].sort());
    const rest = [...jiaoche].filter(([day]) => !APART.includes(day));
    expect(rest).toHaveLength(55);
    expect(rest.every(([, over]) => over.length === 1)).toBe(true);
    // The worked days, each with what stands over the stem and over the branch.
    // 丁丑 is printed 「干上午…支上午」: 午 is not joined to 丑, and 子, which is, harms 未.
    for (const [day, over] of [['甲申', '巳亥'], ['辛丑', '子卯'], ['戊辰', '酉申'], ['丁丑', '子午'], ['辛亥', '寅卯'], ['癸卯', '戌子'], ['庚子', '丑巳'], ['乙丑', '子酉']] as const) {
      expect(jiaoche.get(day)).toEqual([over]);
    }
    // 「如乙酉、丙申、戊申、辛卯、壬寅五日返吟，干支相合」, and no sixth day.
    expect([...met].sort()).toEqual(['乙酉', '丙申', '戊申', '辛卯', '壬寅'].sort());
  });

  it('finds the 害 and the 沖 卷一 reads from the stem', () => {
    const over = (day: string, upper: string): LiurenBoard => {
      for (const board of boards()) if (dayOf(board) === day && board.courses[0].upper.hanzi === upper) return board;
      throw new Error(`no board of ${day} with ${upper} over the day`);
    };
    // 害合, a 丁丑 day: what stands over the stem harms it.
    expect(between(over('丁丑', '子'), STEM, ['1', 'upper'])).toEqual(['zhihai']);
    // 沖合, a 甲申 day: 「寅申又相沖」, the stem's lodging and the day's branch.
    expect(between(over('甲申', '巳'), STEM, ['3', 'lower'])).toEqual(['zhichong']);
  });

  it('joins the day stem to the branch over it by the stem hidden there, on one board of each day', () => {
    // 卷一's verse, 「合歡日上遁干合」, with the ten pairs written out.
    const PAIRS = ['甲己', '乙庚', '丙辛', '丁壬', '戊癸'];
    const days: string[] = [];
    for (const board of boards()) {
      const drawn = liurenLens(board).links.filter((link) => link.relation === 'wuhe');
      const { day } = board;
      const [first] = board.courses;
      // The pair of the day's decade that ends in the branch over the stem, if one does.
      const start = day.index - (day.index % 10);
      const hidden = Array.from({ length: 10 }, (_, step) => ganzhiOf(start + step)).find((one) => one.branch.id === first.upper.id)?.stem;
      const holds = hidden !== undefined && together(PAIRS, hidden.hanzi, first.lower.hanzi);
      expect(drawn).toHaveLength(holds ? 1 : 0);
      if (!holds) continue;
      days.push(dayOf(board));
      expect(drawn[0]).toMatchObject({ a: { seat: '1', layer: 'upper' }, b: { seat: '1', layer: 'lower' }, through: { kind: 'stem', id: hidden.id } });
    }
    expect(days).toHaveLength(60);
    expect(new Set(days).size).toBe(60);
  });

  it("finds the 五合 of the 合歡課's worked board", () => {
    // 「如戊申日子時申將，子與干上丑作六合，加辰發用。戊日天干上丑遁得癸作合，支辰與三傳合作三合」.
    const board = [...boards()].find((one) => dayOf(one) === '戊申' && one.courses[0].upper.hanzi === '丑') as LiurenBoard;
    expect(board.transmissions.map((one) => one.branch.hanzi)).toEqual(['子', '申', '辰']);
    const link = liurenLens(board).links.find((one) => one.relation === 'wuhe');
    expect(link?.through?.hanzi).toBe('癸');
  });

  describe('內戰 and 外戰, between a general and the branch it rides', () => {
    /** The board of a day and a half with this branch standing on that one. */
    const laid = (day: string, half: 'day' | 'night', upper: string, ground: string): LiurenBoard => {
      const index = Array.from({ length: 60 }, (_, at) => at).find((at) => ganzhiOf(at).stem.hanzi + ganzhiOf(at).branch.hanzi === day) as number;
      // Any term will do whose general, on an hour of that half, brings the one over the other.
      for (const term of SOLAR_TERMS) {
        for (const hour of BRANCHES) {
          const board = liurenBoard({ term, day: ganzhiOf(index), hour }, DEFAULT_LIUREN_OPTIONS);
          if (board.half === half && board.heaven[BRANCHES.findIndex((one) => one.hanzi === ground)]?.hanzi === upper) return board;
        }
      }
      throw new Error(`no ${half} board of ${day} with ${upper} on ${ground}`);
    };
    const at = (board: LiurenBoard, seat: string) =>
      liurenLens(board).links.filter((link) => link.relation.endsWith('zhan') && link.a.seat === seat);
    const daysOf = (stem: string): string[] =>
      Array.from({ length: 60 }, (_, index) => ganzhiOf(index)).filter((one) => one.stem.hanzi === stem).map((one) => one.stem.hanzi + one.branch.hanzi);

    it('finds every 內戰 the 畢法賦 works under its rule 86', () => {
      // 「六合內戰…癸巳日晝占，六合加申，申金加巳火之上」, and one 格 to each general but 玄武.
      const CASES: [string, 'day' | 'night', string, string, string][] = [
        ['癸巳', 'day', '申', '巳', 'liuhe'],
        ['丁卯', 'day', '戌', '卯', 'tianhou'],
        ...daysOf('癸').map((day): [string, 'night', string, string, string] => [day, 'night', '卯', '申', 'guiren']),
        ['丙辰', 'day', '子', '辰', 'tengshe'],
        ['丁丑', 'night', '亥', '丑', 'zhuque'],
        ['丁丑', 'day', '卯', '申', 'gouchen'],
        ['壬寅', 'night', '申', '巳', 'qinglong'],
        ['丁亥', 'day', '午', '亥', 'baihu'],
        ['丁酉', 'day', '卯', '酉', 'taichang'],
        ['丁丑', 'night', '卯', '申', 'tiankong'],
        ['壬辰', 'night', '巳', '亥', 'taiyin'],
        ['壬戌', 'night', '巳', '亥', 'taiyin'],
      ];
      expect(CASES).toHaveLength(17);
      for (const [day, half, upper, ground, general] of CASES) {
        const board = laid(day, half, upper, ground);
        const [first] = board.transmissions;
        expect([day, first.branch.hanzi, first.general.id]).toEqual([day, upper, general]);
        expect(at(board, 'chu')).toEqual([
          { relation: 'neizhan', between: 'things', a: { seat: 'chu', layer: 'branch' }, b: { seat: 'chu', layer: 'general' } },
        ]);
      }
    });

    it('finds the general controlling the branch in every 夾克 of its rule 85', () => {
      const HALVES = ['day', 'night'] as const;
      const CASES = [
        // 「六甲日戌加寅…晝夜天將皆乘六合」, 「六壬日午加亥…元武水神及天后水神」.
        ...daysOf('甲').map((day) => [day, '戌', '寅', ['liuhe']] as const),
        ...daysOf('壬').map((day) => [day, '午', '亥', ['xuanwu', 'tianhou']] as const),
        ['甲辰', '辰', '卯', ['liuhe']] as const,
        ['甲申', '戌', '卯', ['liuhe']] as const,
      ];
      for (const [day, upper, ground, generals] of CASES) {
        for (const half of HALVES) {
          const board = laid(day, half, upper, ground);
          expect(board.transmissions[0].branch.hanzi).toBe(upper);
          expect(generals).toContain(board.transmissions[0].general.id);
          expect(at(board, 'chu')).toEqual([
            { relation: 'waizhan', between: 'things', a: { seat: 'chu', layer: 'general' }, b: { seat: 'chu', layer: 'branch' } },
          ]);
        }
      }
    });

    it('draws one wherever a general and its branch stand in control, on the ring and the transmissions alone', () => {
      const KE = { mu: 'tu', tu: 'shui', shui: 'huo', huo: 'jin', jin: 'mu' } as const;
      for (const board of boards()) {
        const drawn = liurenLens(board).links.filter((link) => link.relation.endsWith('zhan'));
        const ridden = [
          ...board.heaven.map((branch, index) => [branch, board.generals[index]!] as const),
          ...board.transmissions.map((one) => [one.branch, one.general] as const),
        ].map(([branch, general]) => [branch.element, GENERAL_PHASES[general.id]] as const);
        expect(drawn.filter((link) => link.relation === 'neizhan')).toHaveLength(ridden.filter(([under, over]) => KE[under] === over).length);
        expect(drawn.filter((link) => link.relation === 'waizhan')).toHaveLength(ridden.filter(([under, over]) => KE[over] === under).length);
        expect(drawn.every((link) => link.a.seat === link.b.seat && !['1', '2', '3', '4'].includes(link.a.seat))).toBe(true);
      }
    });
  });

  it("finds the 刑, the 害 and the 破 of the worked boards", () => {
    const find = (day: string, overDay: string): LiurenBoard => {
      for (const board of boards()) if (dayOf(board) === day && board.courses[0].upper.hanzi === overDay) return board;
      throw new Error(`no board of ${day} with ${overDay} over the day`);
    };
    // 卷一, 刑合: 「癸卯日…支上子刑支」, from 子 to 卯 and back.
    const punished = find('癸卯', '戌');
    expect(between(punished, ['3', 'upper'], ['3', 'lower'])).toEqual(['zhixing', 'zhixing']);
    // 侵害課: a 丙子 day with 未 on 子.
    expect(between(find('丙子', '子'), ['3', 'upper'], ['3', 'lower'])).toEqual(['zhihai']);
    // 冲破課: a 庚子 day with 午 on 卯, 「卯為午破」.
    expect(between(find('庚子', '亥'), ['4', 'upper'], ['4', 'lower'])).toEqual(['zhipo']);
  });
});
