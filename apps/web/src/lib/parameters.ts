/**
 * The school divergences as an address writes them, redeclared for the client.
 *
 * The engine declares them once, in `packages/core/src/parameters.ts`, and
 * that declaration is a **value**: importing it here would drag the
 * ephemerides and a native module into the browser bundle to name the choices
 * in a form. So they are written out again, exactly as `vocabulary.ts`
 * writes out the gates and `@shipan/plate` writes out the shape of a chart,
 * and `test/parameters.test.ts` asserts that this and the engine's still
 * agree — values, defaults, and which of them are computed.
 *
 * What this adds, and the engine has no use for, is **the name each one
 * travels under**. A parameter is a field in a type, where its name is unique
 * because the type is one board's; in a query string it is one name among
 * everybody's, and `yearBoundary` is declared three times — by the pillars, by
 * 太乙 and by 紫微斗數 — with three sets of values and two different defaults.
 * See `docs/parameters.md` § "A board's parameters travel under the board's
 * name".
 */

import type { MessageKey } from '@shipan/i18n';

/** The layers that stand under or beside every board, whose names are bare. */
const LAYERS = ['pillars', 'almanac'];

export interface Divergence {
  /** The field, as the input type and the engine's declaration name it. */
  readonly id: string;
  /** `ParameterBoard`: a board, or a layer under or beside all of them. */
  readonly board: string;
  /** Every declared value, in the engine's order. */
  readonly values: readonly string[];
  /** Those the engine computes. The rest are refused by name. */
  readonly implemented: readonly string[];
  /** What the engine assumes when nobody says. */
  readonly fallback: string;
  /**
   * What the control is called, and what each value it offers is called.
   *
   * **Written out rather than built from the row**, which is the one thing
   * here that costs a line per school. A component composing
   * `` `form.${board}.${id}` `` would hide the whole `form.` family from
   * `catalog-keys.test.ts`, which finds a templated key live by the literal
   * prefix in front of the interpolation — the trap `notes.ts` names in as
   * many words. So the keys stand where they can be read, and a value with no
   * gloss does not compile.
   *
   * `says` carries the implemented values only: what a form offers is a
   * choice, and an option that can only come back a 501 is not one.
   */
  readonly label?: MessageKey;
  readonly says?: Readonly<Record<string, MessageKey>>;
  /**
   * A line under the control, per value, saying what standing there does.
   *
   * Keyed by value because that is how the engine declares it: the three
   * methods point at one caution between them, and most values need none.
   */
  readonly notes?: Readonly<Record<string, MessageKey>>;
  /**
   * A divergence *inside* another one, shown only where that one stands on a
   * value — the engine's `inside`, and doctrine rather than layout: `leap`
   * divides 置閏, so under 拆補 and under 茅山 there is no repeated block to
   * place, and a control that changed nothing would read as a choice where
   * none is left.
   */
  readonly inside?: { readonly id: string; readonly value: string | readonly string[] };
  /**
   * The family of 奇門 a divergence belongs to — the engine's `family`. A day
   * board has no plate to turn and the hour board no gates of a day, so each
   * is offered, and named under a board, with its own family alone. A list
   * where several families read it: the year and month boards are the hour's
   * procedure.
   */
  readonly family?: Family | readonly Family[];
  /**
   * Values a family reads the divergence without and the engine refuses there:
   * `centreLodging: bajie` and `siyu` lodge the centre by a term, and a board
   * of the year or of the month has none. The form leaves them out under that family, since an
   * option that can only come back a 501 is not a choice.
   */
  readonly refusedOn?: Partial<Record<Family, readonly string[]>>;
  /**
   * What choosing a value fills in elsewhere on the form, by the work that
   * holds the value: 飛盤 is 《奇門法竅》's, and every board that work prints
   * lodges the centre by `dunni`.
   *
   * A bundle at the surface, which `docs/parameters.md` § "A school is axes,
   * never a bundle" allows and `core` refuses: what leaves the form is still
   * the fields, each written into the address, and the reader can move any of
   * them afterwards. Filled once, when the value is chosen, and never undone
   * behind the reader's back when another is.
   */
  readonly fills?: Readonly<Record<string, Readonly<Record<string, string>>>>;
}

/**
 * The chosen values after a reader picks `option` for `row`, with what that
 * value `fills` written in beside it under the board's own names.
 */
export function choose(row: Divergence, option: string, chosen: Chosen): Chosen {
  const next: Record<string, string> = { ...chosen, [wire(row)]: option };
  for (const [id, value] of Object.entries(row.fills?.[option] ?? {})) {
    next[named(row.board, id)] = value;
  }
  return next;
}

/** The values a form offers for a divergence, given the family in force. */
export function offeredValues(row: Divergence, chosen: Chosen): [string, MessageKey][] {
  const family = (chosen[named(row.board, 'system')] ?? 'shijia') as Family;
  const refused = row.refusedOn?.[family] ?? [];
  return Object.entries(row.says ?? {}).filter(([value]) => !refused.includes(value));
}

/** The families of 奇門, as the engine's `Family`. */
export type Family = 'shijia' | 'rijia' | 'yuejia' | 'nianjia';

/** Which families a surface lays: all of them, the hour's alone, or a list. */
export type Families = boolean | readonly Family[];

/** The two a prompt and a scan are written for, which the two acts lay. */
export const CONSULTED: readonly Family[] = ['shijia', 'rijia'];

/** Whether a divergence is read on the board a `system` lays: the engine's `readsOn`. */
export function readsOn(row: Pick<Divergence, 'family'>, system: string): boolean {
  if (row.family === undefined) return true;
  return typeof row.family === 'string' ? row.family === system : row.family.includes(system as Family);
}

/**
 * Every divergence that travels as a named value.
 *
 * `trueSolarTime` is the one that does not and is absent: it is a boolean, it
 * is a checkbox rather than a list, and it is written `trueSolarTime=false`
 * when it is written at all. The test knows it is the exception. A board
 * stands on it all the same, so it is `SOLAR` below and `inForce` reads it.
 */
export const DIVERGENCES: readonly Divergence[] = [
  {
    id: 'method',
    board: 'qimen',
    family: 'shijia',
    values: ['chaibu', 'zhirun', 'maoshan'],
    implemented: ['chaibu', 'zhirun', 'maoshan'],
    fallback: 'chaibu',
    label: 'form.qimen.method',
    says: {
      chaibu: 'form.qimen.method.chaibu',
      zhirun: 'form.qimen.method.zhirun',
      maoshan: 'form.qimen.method.maoshan',
    },
    notes: { chaibu: 'cli.note.method', zhirun: 'cli.note.method', maoshan: 'cli.note.method' },
  },
  {
    id: 'plate',
    board: 'qimen',
    family: 'shijia',
    values: ['zhuan', 'fei', 'xingfei'],
    implemented: ['zhuan', 'fei', 'xingfei'],
    fallback: 'zhuan',
    label: 'form.qimen.plate',
    says: {
      zhuan: 'form.qimen.plate.zhuan',
      fei: 'form.qimen.plate.fei',
      xingfei: 'form.qimen.plate.xingfei',
    },
    notes: {
      zhuan: 'form.qimen.plate.note',
      fei: 'form.qimen.plate.note',
      xingfei: 'form.qimen.plate.note',
    },
    fills: { fei: { centreLodging: 'dunni' } },
  },
  {
    id: 'gateSeats',
    board: 'qimen',
    family: 'shijia',
    values: ['eight', 'nine'],
    implemented: ['eight', 'nine'],
    fallback: 'eight',
    label: 'form.qimen.gateSeats',
    inside: { id: 'plate', value: 'fei' },
    says: { eight: 'form.qimen.gateSeats.eight', nine: 'form.qimen.gateSeats.nine' },
    notes: { eight: 'form.qimen.gateSeats.note', nine: 'form.qimen.gateSeats.note' },
  },
  {
    id: 'spiritRing',
    board: 'qimen',
    family: 'shijia',
    values: ['eight', 'nine'],
    implemented: ['eight', 'nine'],
    fallback: 'eight',
    label: 'form.qimen.spiritRing',
    inside: { id: 'plate', value: 'fei' },
    says: { eight: 'form.qimen.spiritRing.eight', nine: 'form.qimen.spiritRing.nine' },
  },
  {
    id: 'centreLodging',
    board: 'qimen',
    family: ['shijia', 'yuejia', 'nianjia'],
    refusedOn: { yuejia: ['bajie', 'siyu'], nianjia: ['bajie', 'siyu'] },
    values: ['kun', 'dun', 'dunni', 'bajie', 'siyu'],
    implemented: ['kun', 'dun', 'dunni', 'bajie', 'siyu'],
    fallback: 'kun',
    label: 'form.qimen.centreLodging',
    says: {
      kun: 'form.qimen.centreLodging.kun',
      dun: 'form.qimen.centreLodging.dun',
      dunni: 'form.qimen.centreLodging.dunni',
      bajie: 'form.qimen.centreLodging.bajie',
      siyu: 'form.qimen.centreLodging.siyu',
    },
    notes: {
      kun: 'form.qimen.centreLodging.note',
      dun: 'form.qimen.centreLodging.note',
      dunni: 'form.qimen.centreLodging.note',
      bajie: 'form.qimen.centreLodging.note',
      siyu: 'form.qimen.centreLodging.note',
    },
  },
  {
    id: 'earthPlate',
    board: 'qimen',
    family: 'shijia',
    values: ['yuan', 'xun'],
    implemented: ['yuan', 'xun'],
    fallback: 'yuan',
    label: 'form.qimen.earthPlate',
    says: {
      yuan: 'form.qimen.earthPlate.yuan',
      xun: 'form.qimen.earthPlate.xun',
    },
    notes: { yuan: 'form.qimen.earthPlate.note', xun: 'form.qimen.earthPlate.note' },
  },
  {
    id: 'system',
    board: 'qimen',
    values: ['shijia', 'rijia', 'yuejia', 'nianjia'],
    implemented: ['shijia', 'rijia', 'yuejia', 'nianjia'],
    fallback: 'shijia',
    label: 'form.qimen.system',
    says: {
      shijia: 'form.qimen.system.shijia',
      rijia: 'form.qimen.system.rijia',
      yuejia: 'form.qimen.system.yuejia',
      nianjia: 'form.qimen.system.nianjia',
    },
    notes: {
      shijia: 'form.qimen.system.note',
      rijia: 'form.qimen.system.note',
      yuejia: 'form.qimen.system.note',
      nianjia: 'form.qimen.system.note',
    },
  },
  {
    id: 'dayGates',
    board: 'qimen',
    family: 'rijia',
    values: ['fei', 'zhuan', 'shun'],
    implemented: ['fei', 'zhuan', 'shun'],
    fallback: 'fei',
    label: 'form.qimen.dayGates',
    says: {
      fei: 'form.qimen.dayGates.fei',
      zhuan: 'form.qimen.dayGates.zhuan',
      shun: 'form.qimen.dayGates.shun',
    },
    notes: {
      fei: 'form.qimen.dayGates.note',
      zhuan: 'form.qimen.dayGates.note',
      shun: 'form.qimen.dayGates.note',
    },
  },
  {
    id: 'dayDun',
    board: 'qimen',
    family: 'rijia',
    values: ['solstice', 'yang'],
    implemented: ['solstice', 'yang'],
    fallback: 'solstice',
    label: 'form.qimen.dayDun',
    says: { solstice: 'form.qimen.dayDun.solstice', yang: 'form.qimen.dayDun.yang' },
    notes: { solstice: 'form.qimen.dayDun.note', yang: 'form.qimen.dayDun.note' },
  },
  {
    id: 'dayRest',
    board: 'qimen',
    family: 'rijia',
    values: ['kan', 'siqi'],
    implemented: ['kan', 'siqi'],
    fallback: 'kan',
    label: 'form.qimen.dayRest',
    says: { kan: 'form.qimen.dayRest.kan', siqi: 'form.qimen.dayRest.siqi' },
    notes: { kan: 'form.qimen.dayRest.note', siqi: 'form.qimen.dayRest.note' },
  },
  {
    id: 'xishenHour',
    board: 'qimen',
    family: 'rijia',
    values: ['wuhu', 'wushu'],
    implemented: ['wuhu', 'wushu'],
    fallback: 'wuhu',
    label: 'form.qimen.xishenHour',
    says: { wuhu: 'form.qimen.xishenHour.wuhu', wushu: 'form.qimen.xishenHour.wushu' },
    notes: { wuhu: 'form.qimen.xishenHour.note', wushu: 'form.qimen.xishenHour.note' },
  },
  {
    id: 'yearYuan',
    board: 'qimen',
    family: 'nianjia',
    values: ['yisiqi', 'yiqisi'],
    implemented: ['yisiqi', 'yiqisi'],
    fallback: 'yisiqi',
    label: 'form.qimen.yearYuan',
    says: { yisiqi: 'form.qimen.yearYuan.yisiqi', yiqisi: 'form.qimen.yearYuan.yiqisi' },
    notes: { yisiqi: 'form.qimen.yearYuan.note', yiqisi: 'form.qimen.yearYuan.note' },
  },
  {
    id: 'monthYuan',
    board: 'qimen',
    family: 'yuejia',
    values: ['ziwu', 'yinshen', 'yiqisi', 'yuejian'],
    implemented: ['ziwu', 'yinshen', 'yiqisi'],
    fallback: 'ziwu',
    label: 'form.qimen.monthYuan',
    says: {
      ziwu: 'form.qimen.monthYuan.ziwu',
      yinshen: 'form.qimen.monthYuan.yinshen',
      yiqisi: 'form.qimen.monthYuan.yiqisi',
    },
    notes: {
      ziwu: 'form.qimen.monthYuan.note',
      yinshen: 'form.qimen.monthYuan.note',
      yiqisi: 'form.qimen.monthYuan.note',
    },
  },
  {
    id: 'monthTurn',
    board: 'qimen',
    family: 'yuejia',
    values: ['nianzhu', 'jiazi'],
    implemented: ['nianzhu', 'jiazi'],
    fallback: 'nianzhu',
    label: 'form.qimen.monthTurn',
    says: { nianzhu: 'form.qimen.monthTurn.nianzhu', jiazi: 'form.qimen.monthTurn.jiazi' },
    notes: { nianzhu: 'form.qimen.monthTurn.note', jiazi: 'form.qimen.monthTurn.note' },
  },
  {
    id: 'yearBoundary',
    board: 'pillars',
    values: ['lichun', 'chunjie', 'dongzhi'],
    implemented: ['lichun', 'chunjie', 'dongzhi'],
    fallback: 'lichun',
    label: 'form.pillars.yearBoundary',
    says: {
      lichun: 'form.pillars.yearBoundary.lichun',
      chunjie: 'form.pillars.yearBoundary.chunjie',
      dongzhi: 'form.pillars.yearBoundary.dongzhi',
    },
  },
  {
    id: 'dayBoundary',
    board: 'pillars',
    values: ['zishi', 'midnight'],
    implemented: ['zishi', 'midnight'],
    fallback: 'zishi',
    label: 'form.pillars.dayBoundary',
    says: {
      zishi: 'form.pillars.dayBoundary.zishi',
      midnight: 'form.pillars.dayBoundary.midnight',
    },
  },
  {
    id: 'spirits',
    board: 'qimen',
    family: ['shijia', 'yuejia', 'nianjia'],
    values: ['dun', 'fixed', 'baihu', 'huwu'],
    implemented: ['dun', 'fixed', 'baihu', 'huwu'],
    fallback: 'dun',
    label: 'form.qimen.spirits',
    says: {
      dun: 'form.qimen.spirits.dun',
      fixed: 'form.qimen.spirits.fixed',
      baihu: 'form.qimen.spirits.baihu',
      huwu: 'form.qimen.spirits.huwu',
    },
  },
  {
    id: 'spiritSeat',
    board: 'qimen',
    family: 'shijia',
    values: ['tianpan', 'yinshi'],
    implemented: ['tianpan', 'yinshi'],
    fallback: 'tianpan',
    label: 'form.qimen.spiritSeat',
    says: { tianpan: 'form.qimen.spiritSeat.tianpan', yinshi: 'form.qimen.spiritSeat.yinshi' },
    notes: { tianpan: 'form.qimen.spiritSeat.note', yinshi: 'form.qimen.spiritSeat.note' },
  },
  {
    id: 'spiritPhase',
    board: 'qimen',
    family: ['shijia', 'yuejia', 'nianjia'],
    values: ['none', 'branch', 'huaqi', 'taiyinshui'],
    implemented: ['none', 'branch', 'huaqi', 'taiyinshui'],
    fallback: 'branch',
    label: 'form.qimen.spiritPhase',
    says: {
      none: 'form.qimen.spiritPhase.none',
      branch: 'form.qimen.spiritPhase.branch',
      huaqi: 'form.qimen.spiritPhase.huaqi',
      taiyinshui: 'form.qimen.spiritPhase.taiyinshui',
    },
    notes: {
      none: 'form.qimen.spiritPhase.note',
      branch: 'form.qimen.spiritPhase.note',
      huaqi: 'form.qimen.spiritPhase.note',
      taiyinshui: 'form.qimen.spiritPhase.note',
    },
  },
  {
    id: 'leap',
    board: 'qimen',
    family: 'shijia',
    values: ['solstice', 'runyue'],
    implemented: ['solstice', 'runyue'],
    fallback: 'solstice',
    inside: { id: 'method', value: 'zhirun' },
    label: 'form.qimen.leap',
    says: { solstice: 'form.qimen.leap.solstice', runyue: 'form.qimen.leap.runyue' },
    notes: { solstice: 'form.qimen.leap.note', runyue: 'form.qimen.leap.note' },
  },
  {
    id: 'strengths',
    board: 'qimen',
    family: 'shijia',
    values: ['season', 'star'],
    implemented: ['season'],
    fallback: 'season',
  },
  {
    id: 'earth',
    board: 'qimen',
    family: 'shijia',
    values: ['quarters', 'eighteen'],
    implemented: ['quarters', 'eighteen'],
    fallback: 'quarters',
    label: 'form.qimen.earth',
    says: { quarters: 'form.qimen.earth.quarters', eighteen: 'form.qimen.earth.eighteen' },
    notes: { quarters: 'form.qimen.earth.note', eighteen: 'form.qimen.earth.note' },
  },
  {
    id: 'centreTravel',
    board: 'qimen',
    family: ['shijia', 'yuejia', 'nianjia'],
    values: ['stay', 'travel'],
    implemented: ['stay', 'travel'],
    fallback: 'stay',
    label: 'form.qimen.centreTravel',
    inside: { id: 'plate', value: ['zhuan', 'xingfei'] },
    says: {
      stay: 'form.qimen.centreTravel.stay',
      travel: 'form.qimen.centreTravel.travel',
    },
  },
  {
    id: 'centreStem',
    board: 'qimen',
    family: ['shijia', 'yuejia', 'nianjia'],
    values: ['centre', 'host'],
    implemented: ['centre', 'host'],
    fallback: 'centre',
    inside: { id: 'plate', value: 'zhuan' },
    label: 'form.qimen.centreStem',
    says: { centre: 'form.qimen.centreStem.centre', host: 'form.qimen.centreStem.host' },
    notes: { centre: 'form.qimen.centreStem.note', host: 'form.qimen.centreStem.note' },
  },
  {
    id: 'dingTomb',
    board: 'qimen',
    family: 'shijia',
    values: ['gen', 'qian'],
    implemented: ['gen', 'qian'],
    fallback: 'gen',
    label: 'form.qimen.dingTomb',
    says: { gen: 'form.qimen.dingTomb.gen', qian: 'form.qimen.dingTomb.qian' },
    notes: { gen: 'form.qimen.dingTomb.note', qian: 'form.qimen.dingTomb.note' },
  },
  {
    id: 'yiTomb',
    board: 'qimen',
    family: 'shijia',
    values: ['kun', 'qian'],
    implemented: ['kun', 'qian'],
    fallback: 'kun',
    label: 'form.qimen.yiTomb',
    says: { kun: 'form.qimen.yiTomb.kun', qian: 'form.qimen.yiTomb.qian' },
    notes: { kun: 'form.qimen.yiTomb.note', qian: 'form.qimen.yiTomb.note' },
  },
  {
    id: 'menpo',
    board: 'qimen',
    family: 'shijia',
    values: ['menzhigong', 'gongzhimen'],
    implemented: ['menzhigong', 'gongzhimen'],
    fallback: 'menzhigong',
    label: 'form.qimen.menpo',
    says: { menzhigong: 'form.qimen.menpo.menzhigong', gongzhimen: 'form.qimen.menpo.gongzhimen' },
    notes: { menzhigong: 'form.qimen.menpo.note', gongzhimen: 'form.qimen.menpo.note' },
  },
  {
    id: 'deshi',
    board: 'qimen',
    family: 'shijia',
    values: ['liuyi', 'zhishi'],
    implemented: ['liuyi', 'zhishi'],
    fallback: 'liuyi',
    label: 'form.qimen.deshi',
    says: { liuyi: 'form.qimen.deshi.liuyi', zhishi: 'form.qimen.deshi.zhishi' },
    notes: { liuyi: 'form.qimen.deshi.note', zhishi: 'form.qimen.deshi.note' },
  },
  {
    id: 'stemPairs',
    board: 'qimen',
    family: 'shijia',
    values: ['shared', 'jinhan', 'xianji'],
    implemented: ['shared', 'jinhan', 'xianji'],
    fallback: 'shared',
    label: 'form.qimen.stemPairs',
    says: {
      shared: 'form.qimen.stemPairs.shared',
      jinhan: 'form.qimen.stemPairs.jinhan',
      xianji: 'form.qimen.stemPairs.xianji',
    },
    notes: {
      shared: 'form.qimen.stemPairs.note',
      jinhan: 'form.qimen.stemPairs.note',
      xianji: 'form.qimen.stemPairs.note',
    },
  },
  {
    id: 'shensha',
    board: 'almanac',
    values: ['xieji'],
    implemented: ['xieji'],
    fallback: 'xieji',
  },
  {
    id: 'yuejiang',
    board: 'liuren',
    values: ['zhongqi', 'jieqi', 'true'],
    implemented: ['zhongqi', 'true'],
    fallback: 'zhongqi',
    label: 'form.liuren.yuejiang',
    says: { zhongqi: 'form.liuren.yuejiang.zhongqi', true: 'form.liuren.yuejiang.true' },
    notes: { zhongqi: 'form.liuren.yuejiang.note', true: 'form.liuren.yuejiang.note' },
  },
  {
    id: 'guiren',
    board: 'liuren',
    values: ['chou', 'wei'],
    implemented: ['chou', 'wei'],
    fallback: 'chou',
    label: 'form.liuren.guiren',
    says: { chou: 'form.liuren.guiren.chou', wei: 'form.liuren.guiren.wei' },
    notes: { chou: 'form.liuren.guiren.note', wei: 'form.liuren.guiren.note' },
  },
  {
    id: 'zhouye',
    board: 'liuren',
    values: ['branch', 'solar'],
    implemented: ['branch'],
    fallback: 'branch',
  },
  {
    id: 'shehai',
    board: 'liuren',
    values: ['palace', 'depth', 'depthDay'],
    implemented: ['palace', 'depth', 'depthDay'],
    fallback: 'palace',
    label: 'form.liuren.shehai',
    says: {
      palace: 'form.liuren.shehai.palace',
      depth: 'form.liuren.shehai.depth',
      depthDay: 'form.liuren.shehai.depthDay',
    },
    notes: {
      palace: 'form.liuren.shehai.note',
      depth: 'form.liuren.shehai.note',
      depthDay: 'form.liuren.shehai.note',
    },
  },
  {
    id: 'shehaiFrom',
    board: 'liuren',
    values: ['next', 'seat'],
    implemented: ['next', 'seat'],
    fallback: 'next',
    inside: { id: 'shehai', value: ['depth', 'depthDay'] },
    label: 'form.liuren.shehaiFrom',
    says: { next: 'form.liuren.shehaiFrom.next', seat: 'form.liuren.shehaiFrom.seat' },
  },
  {
    id: 'fanyin',
    board: 'liuren',
    values: ['shang', 'xing'],
    implemented: ['shang', 'xing'],
    fallback: 'shang',
    label: 'form.liuren.fanyin',
    says: { shang: 'form.liuren.fanyin.shang', xing: 'form.liuren.fanyin.xing' },
    notes: { shang: 'form.liuren.fanyin.note', xing: 'form.liuren.fanyin.note' },
  },
  {
    id: 'fuyin',
    board: 'liuren',
    values: ['zhi', 'chong'],
    implemented: ['zhi', 'chong'],
    fallback: 'zhi',
    label: 'form.liuren.fuyin',
    says: { zhi: 'form.liuren.fuyin.zhi', chong: 'form.liuren.fuyin.chong' },
    notes: { zhi: 'form.liuren.fuyin.note', chong: 'form.liuren.fuyin.note' },
  },
  {
    id: 'xiudu',
    board: 'qizheng',
    values: ['juxing', 'shoushi', 'datong', 'shixian'],
    implemented: ['juxing', 'shoushi', 'datong', 'shixian'],
    fallback: 'juxing',
    label: 'form.qizheng.xiudu',
    says: {
      juxing: 'form.qizheng.xiudu.juxing',
      shoushi: 'form.qizheng.xiudu.shoushi',
      datong: 'form.qizheng.xiudu.datong',
      shixian: 'form.qizheng.xiudu.shixian',
    },
    notes: {
      juxing: 'form.qizheng.xiudu.note',
      shoushi: 'form.qizheng.xiudu.note',
      datong: 'form.qizheng.xiudu.note',
      shixian: 'form.qizheng.xiudu.note',
    },
  },
  {
    id: 'ziqi',
    board: 'qizheng',
    values: ['off', 'yinianyisu', 'datong'],
    implemented: ['off', 'yinianyisu', 'datong'],
    fallback: 'yinianyisu',
    label: 'form.qizheng.ziqi',
    says: {
      off: 'form.qizheng.ziqi.off',
      yinianyisu: 'form.qizheng.ziqi.yinianyisu',
      datong: 'form.qizheng.ziqi.datong',
    },
    notes: { yinianyisu: 'form.qizheng.ziqi.note', datong: 'form.qizheng.ziqi.note' },
  },
  {
    id: 'luohou',
    board: 'qizheng',
    values: ['descending', 'ascending'],
    implemented: ['descending', 'ascending'],
    fallback: 'descending',
    label: 'form.qizheng.luohou',
    says: {
      descending: 'form.qizheng.luohou.descending',
      ascending: 'form.qizheng.luohou.ascending',
    },
    notes: {
      descending: 'form.qizheng.luohou.note',
      ascending: 'form.qizheng.luohou.note',
    },
  },
  {
    id: 'minggong',
    board: 'qizheng',
    values: ['yuejiang', 'ascendant'],
    implemented: ['yuejiang'],
    fallback: 'yuejiang',
  },
  {
    id: 'gong',
    board: 'qizheng',
    values: ['zhongqi', 'ci'],
    implemented: ['zhongqi', 'ci'],
    fallback: 'zhongqi',
    label: 'form.qizheng.gong',
    says: { zhongqi: 'form.qizheng.gong.zhongqi', ci: 'form.qizheng.gong.ci' },
    notes: { zhongqi: 'form.qizheng.gong.note', ci: 'form.qizheng.gong.note' },
  },
  {
    id: 'qixian',
    board: 'qizheng',
    values: ['du', 'ri', 'ming'],
    implemented: ['du', 'ri', 'ming'],
    fallback: 'du',
    label: 'form.qizheng.qixian',
    says: {
      du: 'form.qizheng.qixian.du',
      ri: 'form.qizheng.qixian.ri',
      ming: 'form.qizheng.qixian.ming',
    },
    notes: {
      du: 'form.qizheng.qixian.note',
      ri: 'form.qizheng.qixian.note',
      ming: 'form.qizheng.qixian.note',
    },
  },
  {
    id: 'geHost',
    board: 'taiyi',
    values: ['ke', 'zhuke'],
    implemented: ['ke', 'zhuke'],
    fallback: 'ke',
    label: 'form.taiyi.geHost',
    says: { ke: 'form.taiyi.geHost.ke', zhuke: 'form.taiyi.geHost.zhuke' },
    notes: { ke: 'form.taiyi.geHost.note', zhuke: 'form.taiyi.geHost.note' },
  },
  {
    id: 'geChong',
    board: 'taiyi',
    values: ['gong', 'chong'],
    implemented: ['gong'],
    fallback: 'gong',
  },
  {
    id: 'wenchangTaiyi',
    board: 'taiyi',
    values: ['qiu', 'guan', 'yan'],
    implemented: ['qiu', 'guan', 'yan'],
    fallback: 'qiu',
    label: 'form.taiyi.wenchangTaiyi',
    says: {
      qiu: 'form.taiyi.wenchangTaiyi.qiu',
      guan: 'form.taiyi.wenchangTaiyi.guan',
      yan: 'form.taiyi.wenchangTaiyi.yan',
    },
    notes: {
      qiu: 'form.taiyi.wenchangTaiyi.note',
      guan: 'form.taiyi.wenchangTaiyi.note',
      yan: 'form.taiyi.wenchangTaiyi.note',
    },
  },
  {
    id: 'dayouEye',
    board: 'taiyi',
    inside: { id: 'ji', value: 'nianji' },
    values: ['jinjing', 'tongzong'],
    implemented: ['jinjing', 'tongzong'],
    fallback: 'jinjing',
    label: 'form.taiyi.dayouEye',
    says: {
      jinjing: 'form.taiyi.dayouEye.jinjing',
      tongzong: 'form.taiyi.dayouEye.tongzong',
    },
    notes: {
      jinjing: 'form.taiyi.dayouEye.note',
      tongzong: 'form.taiyi.dayouEye.note',
    },
  },
  {
    id: 'epoch',
    board: 'taiyi',
    values: ['jinjing'],
    implemented: ['jinjing'],
    fallback: 'jinjing',
  },
  {
    id: 'ji',
    board: 'taiyi',
    values: ['nianji', 'yueji', 'riji', 'shiji'],
    implemented: ['nianji', 'riji', 'shiji'],
    fallback: 'nianji',
    label: 'form.taiyi.ji',
    says: { nianji: 'form.taiyi.ji.nianji', riji: 'form.taiyi.ji.riji', shiji: 'form.taiyi.ji.shiji' },
    notes: { nianji: 'form.taiyi.ji.note', riji: 'form.taiyi.ji.note', shiji: 'form.taiyi.ji.note' },
  },
  {
    id: 'dayTable',
    board: 'taiyi',
    inside: { id: 'ji', value: 'riji' },
    values: ['solstice', 'yang'],
    implemented: ['solstice', 'yang'],
    fallback: 'solstice',
    label: 'form.taiyi.dayTable',
    says: { solstice: 'form.taiyi.dayTable.solstice', yang: 'form.taiyi.dayTable.yang' },
    notes: { solstice: 'form.taiyi.dayTable.note', yang: 'form.taiyi.dayTable.note' },
  },
  {
    id: 'yearBoundary',
    board: 'taiyi',
    inside: { id: 'ji', value: 'nianji' },
    values: ['lichun', 'dongzhi', 'chunjie'],
    implemented: ['lichun', 'dongzhi'],
    fallback: 'lichun',
    label: 'form.taiyi.yearBoundary',
    says: {
      lichun: 'form.taiyi.yearBoundary.lichun',
      dongzhi: 'form.taiyi.yearBoundary.dongzhi',
    },
    notes: {
      lichun: 'form.taiyi.yearBoundary.note',
      dongzhi: 'form.taiyi.yearBoundary.note',
    },
  },
  {
    id: 'leapMonth',
    board: 'ziwei',
    values: ['following', 'current', 'split'],
    implemented: ['following'],
    fallback: 'following',
  },
  {
    id: 'sihua',
    board: 'ziwei',
    values: ['quanshu', 'zuofu', 'tianxiang'],
    implemented: ['quanshu', 'zuofu', 'tianxiang'],
    fallback: 'quanshu',
    label: 'form.ziwei.sihua',
    says: {
      quanshu: 'form.ziwei.sihua.quanshu',
      zuofu: 'form.ziwei.sihua.zuofu',
      tianxiang: 'form.ziwei.sihua.tianxiang',
    },
    notes: { zuofu: 'form.ziwei.sihua.note', tianxiang: 'form.ziwei.sihua.note' },
  },
  {
    id: 'huoling',
    board: 'ziwei',
    values: ['fixed', 'hour'],
    implemented: ['fixed', 'hour'],
    fallback: 'fixed',
    label: 'form.ziwei.huoling',
    says: {
      fixed: 'form.ziwei.huoling.fixed',
      hour: 'form.ziwei.huoling.hour',
    },
    notes: { fixed: 'form.ziwei.huoling.note', hour: 'form.ziwei.huoling.note' },
  },
  {
    id: 'daxian',
    board: 'ziwei',
    values: ['adjacent', 'ming'],
    implemented: ['adjacent', 'ming'],
    fallback: 'adjacent',
    label: 'form.ziwei.daxian',
    says: {
      adjacent: 'form.ziwei.daxian.adjacent',
      ming: 'form.ziwei.daxian.ming',
    },
    notes: { adjacent: 'form.ziwei.daxian.note', ming: 'form.ziwei.daxian.note' },
  },
  {
    id: 'changsheng',
    board: 'ziwei',
    values: ['gender', 'polarity'],
    implemented: ['gender', 'polarity'],
    fallback: 'gender',
    label: 'form.ziwei.changsheng',
    says: {
      gender: 'form.ziwei.changsheng.gender',
      polarity: 'form.ziwei.changsheng.polarity',
    },
    notes: { gender: 'form.ziwei.changsheng.note', polarity: 'form.ziwei.changsheng.note' },
  },
  {
    id: 'palacePhase',
    board: 'ziwei',
    values: ['branch', 'jielan'],
    implemented: ['branch', 'jielan'],
    fallback: 'branch',
    label: 'form.ziwei.palacePhase',
    says: {
      branch: 'form.ziwei.palacePhase.branch',
      jielan: 'form.ziwei.palacePhase.jielan',
    },
    notes: { branch: 'form.ziwei.palacePhase.note', jielan: 'form.ziwei.palacePhase.note' },
  },
  /**
   * The second `yearBoundary`, and the reason this file has a naming rule.
   *
   * 紫微斗數 counts its month and its day on the lunar calendar, so the year
   * that opened at 正月初一 is the reckoning coherent with the rest of it,
   * where the pillars are cut at 立春 because that is what an almanac printing
   * four pillars does. Two questions, two answers, two defaults — and one
   * word. Written bare in an address, `ziwei.yearBoundary=lichun` and the
   * pillars' would be the same parameter.
   */
  {
    id: 'yearBoundary',
    board: 'ziwei',
    values: ['lichun', 'chunjie'],
    implemented: ['lichun', 'chunjie'],
    fallback: 'chunjie',
    label: 'form.ziwei.yearBoundary',
    says: {
      lichun: 'form.ziwei.yearBoundary.lichun',
      chunjie: 'form.ziwei.yearBoundary.chunjie',
    },
    notes: {
      lichun: 'form.ziwei.yearBoundary.note',
      chunjie: 'form.ziwei.yearBoundary.note',
    },
  },
  {
    id: 'luckGranularity',
    board: 'bazi',
    values: ['shichen', 'minute'],
    implemented: ['shichen', 'minute'],
    fallback: 'shichen',
    label: 'form.bazi.luckGranularity',
    says: {
      shichen: 'form.bazi.luckGranularity.shichen',
      minute: 'form.bazi.luckGranularity.minute',
    },
    notes: { minute: 'form.bazi.luckGranularity.note' },
  },
  {
    id: 'yinStages',
    board: 'bazi',
    values: ['yinni', 'tongsheng'],
    implemented: ['yinni', 'tongsheng'],
    fallback: 'yinni',
    label: 'form.bazi.yinStages',
    says: {
      yinni: 'form.bazi.yinStages.yinni',
      tongsheng: 'form.bazi.yinStages.tongsheng',
    },
    notes: {
      yinni: 'form.bazi.yinStages.note',
      tongsheng: 'form.bazi.yinStages.note',
    },
  },
  {
    id: 'siling',
    board: 'bazi',
    values: ['yuanhai', 'sanming'],
    implemented: ['yuanhai', 'sanming'],
    fallback: 'yuanhai',
    label: 'form.bazi.siling',
    says: {
      yuanhai: 'form.bazi.siling.yuanhai',
      sanming: 'form.bazi.siling.sanming',
    },
    notes: {
      yuanhai: 'form.bazi.siling.note',
      sanming: 'form.bazi.siling.note',
    },
  },
  {
    id: 'count',
    board: 'nianming',
    values: ['sui', 'turns'],
    implemented: ['sui', 'turns'],
    fallback: 'sui',
  },
];

/**
 * The name a divergence travels under, in a query string and in every address
 * built from one.
 *
 * Bare for the layers, because they stand under or beside every board and
 * their names collide with nothing: the pillars say how an instant is read
 * into the four, and the almanac is a page a chart is read against. Prefixed
 * for everything else, because a board's name is what parts two parameters
 * spelt the same.
 */
export function wire(divergence: Divergence): string {
  return LAYERS.includes(divergence.board)
    ? divergence.id
    : `${divergence.board}.${divergence.id}`;
}

/**
 * Whether a divergence belongs to a layer rather than to one board.
 *
 * The same line `wire` draws, asked as a question: a layer's parameter says
 * how an instant is read and is asked wherever there is an instant, a board's
 * says how that board is laid and is asked in its section alone. The form
 * reads it to put the two in separate groups, so that a reader opening the
 * options of one art is not handed four things in a row without being told
 * which of them are that art's.
 */
export function ofLayer(divergence: Divergence): boolean {
  return LAYERS.includes(divergence.board);
}

/** The wire name of one board's parameter, without looking the row up. */
export function named(board: string, id: string): string {
  return LAYERS.includes(board) ? id : `${board}.${id}`;
}

/**
 * Whether a parameter written in an address is one the section reading it
 * answers to.
 *
 * The rule the prefix buys, and the reason `carriedSearch` and `pageAddress`
 * no longer keep a list: a bare name belongs to every board, a prefixed one to
 * exactly the board it names. `nianming.count` therefore belongs to no section
 * at all, which is right — it is half of a birth put inside somebody else's
 * board, and it leaves a shareable address with the rest of that birth.
 */
export function belongsTo(name: string, section: string): boolean {
  const dot = name.indexOf('.');
  return dot < 0 || name.slice(0, dot) === section;
}

/**
 * The divergences a section offers, and the reason a form has no markup of its
 * own for any of them.
 *
 * Two conditions. It has to be **the reader's board's, or a layer's** — the
 * pillars stand under every board and their two are asked wherever an instant
 * is; a board's own belong to its section and to the consultation while that
 * instrument is chosen. And it has to have **more than one implemented value**,
 * because everything else is a divergence the engine declares and refuses, and
 * a control offering one option is a control that decides nothing.
 *
 * `docs/parameters.md` § "A declared default is not a hidden school" is what
 * this list is for: an axis with a real choice on it is one the reader has to
 * be able to see and to move.
 */
export function offered(board?: string, families: Families = false): readonly Divergence[] {
  return DIVERGENCES.filter(
    (row) =>
      row.implemented.length > 1 &&
      (LAYERS.includes(row.board) || row.board === board) &&
      (families === true || offeredTo(row, families || ['shijia'])),
  );
}

/**
 * Whether a surface laying these families asks a divergence among the options.
 *
 * A family is a board of its own, and one section lays all of them: 奇門's. The
 * consultation and the scan lay two of them, the hour's and the day's, and ask
 * which in a control of their own: the choice of the family is never in this
 * list, and the divergences of both are.
 *
 * 太乙's `ji` is the same case: the boards of a day and of an hour stand on
 * their own section, and what the consultation hands over is the board of a year.
 */
function offeredTo(row: Divergence, families: readonly Family[]): boolean {
  if (choosesFamily(row)) return false;
  return families.some((family) => readsOn(row, family));
}

/** Whether a divergence is the choice of a board and not of a school of one. */
function choosesFamily(row: Divergence): boolean {
  return (
    (row.board === 'qimen' && row.id === 'system') || (row.board === 'taiyi' && row.id === 'ji')
  );
}

/** What a reader has chosen, keyed by the name each one travels under. */
export type Chosen = Readonly<Record<string, string>>;

/**
 * The divergences an address states, with the engine's own answer for the rest.
 *
 * **Carried verbatim**, misspellings included: the server refuses a value it
 * does not know, where a silent fallback would cast a chaibu chart under
 * whatever name the address had misspelt.
 */
export function readChosen(
  params: URLSearchParams,
  board?: string,
  families: Families = false,
): Chosen {
  const chosen: Record<string, string> = {};
  for (const row of offered(board, families)) {
    chosen[wire(row)] = params.get(wire(row)) ?? row.fallback;
  }
  // Asked by a control of the surface's own and not among the options, so it is
  // read here. A family this surface does not lay opens it on the hour's, as
  // one an address carried to the scan does.
  if (board === 'qimen' && typeof families !== 'boolean') {
    const system = params.get('qimen.system') as Family | null;
    chosen['qimen.system'] = system && families.includes(system) ? system : 'shijia';
  }
  // The register is the bar's to choose, and the options shown under it are read
  // off it. The consultation lays the year's alone and its address names none.
  const register = params.get('taiyi.ji');
  if (board === 'taiyi' && register) chosen['taiyi.ji'] = register;
  return chosen;
}

/**
 * The chosen values as address fields, defaults left out.
 *
 * The rule every other field here keeps: what the engine would have done
 * anyway is not written into an address, so the plainest question keeps the
 * plainest address. What the reader is told is a separate question and a
 * separate surface — a board says which school laid it whether or not the
 * address had to say so.
 */
export function chosenFields(chosen: Chosen): Record<string, string | undefined> {
  const fields: Record<string, string | undefined> = {};
  for (const row of DIVERGENCES) {
    // A value the form hides is one the board laid does not read, and the
    // server refuses a 奇門 option of the other family by name.
    if (!shown(row, chosen)) continue;
    const value = chosen[wire(row)];
    // A value the family in force refuses is one the form no longer offers.
    const family = (chosen[named(row.board, 'system')] ?? 'shijia') as Family;
    if (value && row.refusedOn?.[family]?.includes(value)) continue;
    if (value && value !== row.fallback) fields[wire(row)] = value;
  }
  return fields;
}

/** Whether a divergence is shown at all, given what else is set. */
export function shown(row: Divergence, chosen: Chosen): boolean {
  if (!readsOn(row, chosen[named(row.board, 'system')] ?? 'shijia')) return false;
  if (!row.inside) return true;
  return insideHolds(row, chosen[named(row.board, row.inside.id)]);
}

/** Whether the value a divergence's outer one stands on is one it lives inside. */
function insideHolds(row: Divergence, chosen: unknown): boolean {
  if (!row.inside) return true;
  const { id, value } = row.inside;
  // One nobody stated stands on its default, as the engine has it: `ji` is no
  // field of the consultation, and the year's divergences are.
  chosen ??= DIVERGENCES.find((one) => one.board === row.board && one.id === id)?.fallback;
  return typeof value === 'string' ? chosen === value : value.includes(chosen as string);
}

/**
 * What a set of chosen values carries into another section.
 *
 * The same rule `carriedSearch` applies to an address, applied to the record
 * before there is an address: the layers' divergences cross — both sections
 * reckon the same day from the same boundary — and a board's own stay behind,
 * since a link that took `qimen.method` to the pillars would put a setting in
 * an address that never reads it.
 */
export function carried(chosen: Chosen, board?: string): Chosen {
  const kept: Record<string, string> = {};
  for (const [name, value] of Object.entries(chosen)) {
    if (belongsTo(name, board ?? '')) kept[name] = value;
  }
  return kept;
}

/** The one divergence no list offers, as a laid board says it. */
export const SOLAR: Divergence = {
  id: 'trueSolarTime',
  board: 'pillars',
  values: ['true', 'false'],
  implemented: ['true', 'false'],
  fallback: 'true',
  label: 'form.pillars.trueSolarTime',
  says: {
    true: 'form.pillars.trueSolarTime.true',
    false: 'form.pillars.trueSolarTime.false',
  },
};

/** Every divergence a board can stand on, in the engine's order: the hour opens the pillars'. */
const STANDING: readonly Divergence[] = DIVERGENCES.flatMap((row) =>
  row.board === 'pillars' && row.id === 'yearBoundary' ? [SOLAR, row] : [row],
);

/**
 * The divergences a laid board stands on, for the page that shows it.
 *
 * The engine's `divergencesInForce` said in the browser, and it is here for
 * the reason the rows are: the client imports only types from `core`, so a
 * value it needs it redeclares, and `test/parameters.test.ts` holds the two
 * together over every board and every value.
 *
 * **Two bags and never one.** A board carries its own options and stands on
 * the pillars', and 紫微斗數 has a `yearBoundary` of its own — merged, the
 * board's would answer for the layer's, which is the collision the names on
 * the wire exist to part.
 *
 * **No layers at all is a board that stands on no instant**, which is 太乙 and
 * nothing else here: its subject is a year, no hour is read into pillars for
 * it, and a block telling its reader where the day begins would be answering
 * about a calendar this board never opened.
 */
export function inForce(
  board: string,
  options: object,
  layers?: object,
): readonly { row: Divergence; value: string }[] {
  // Two casts, here, for the reason the engine's has one: an options type is
  // keyed to its own board so that a declaration cannot drift, and reading it
  // back by the parameter's name is the one place that precision cannot be
  // carried through.
  const own = options as Record<string, unknown>;
  const under = layers as Record<string, unknown> | undefined;

  const standing: { row: Divergence; value: string }[] = [];
  for (const row of STANDING) {
    if (row.label === undefined) continue;
    if (row.board !== board && !LAYERS.includes(row.board)) continue;
    if (LAYERS.includes(row.board) && under === undefined) continue;
    if (row.implemented.length < 2) continue;
    const bag = row.board === 'pillars' ? (under ?? {}) : own;
    if (row.inside && !insideHolds(row, bag[row.inside.id])) continue;
    if (!readsOn(row, String(bag.system ?? 'shijia'))) continue;

    const from = LAYERS.includes(row.board) ? (under ?? {}) : own;
    const value = String(from[row.id] ?? row.fallback);
    if (row.says?.[value]) standing.push({ row, value });
  }
  return standing;
}
