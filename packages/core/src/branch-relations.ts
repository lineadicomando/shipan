/**
 * How one branch stands to another: the tables more than one art reads.
 *
 * 《六壬大全》卷一 and 《三命通會》卷二 give the same pairs for 合, 沖, 害 and 刑,
 * each under its own names, so each lens names them as its art does and both
 * look them up here (`docs/sources.md` § "What a lens relates"). By index
 * from 子.
 */

/**
 * The 三刑 — which branch punishes which.
 *
 * 寅刑巳, 巳刑申, 申刑寅; 丑刑戌, 戌刑未, 未刑丑; 子刑卯 and 卯刑子; and 辰午酉亥,
 * which punish themselves.
 *
 * The table 支刑 of 《六壬大全》卷一, which draws the 伏吟 board and `liurenLens`.
 * The article 刑 of the same 卷一 refuses 未刑丑 and 申刑寅; 《三命通會》's 論三刑
 * states both.
 */
export const PUNISHES: readonly number[] = [3, 10, 5, 0, 4, 8, 6, 1, 2, 9, 7, 11];

/** 合: the two sum to 子 and 丑. */
export const joins = (a: number, b: number): boolean => (a + b) % 12 === 1;

/** 沖: six apart. */
export const faces = (a: number, b: number): boolean => (a + 6) % 12 === b;

/** 害: the two sum to 子 and 未. */
export const harms = (a: number, b: number): boolean => (a + b) % 12 === 7;

/** 刑, from the one that punishes to another. */
export const punishes = (a: number, b: number): boolean => a !== b && PUNISHES[a] === b;

/** 自刑: the branch that punishes itself, met by its like. */
export const punishesItself = (a: number, b: number): boolean => a === b && PUNISHES[a] === a;
