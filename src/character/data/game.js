/**
 * Общие числа игры и числа внутри эффектов.
 * Их можно менять в мастерской на вкладке «Арена», список полей лежит в src/balance.
 */

export const GAME = {
  HPV: 10,
  MPS: 10,
  FULL: 15,
  START: 50,
  PERLV: 5,
  RK: 20,
  NL: 4,
  KD: 1140,
  WD: 100,
  DEATH: 10,
  PVP: 50,
  RUN: 6,
  GAP: 20,
  BLK: 50,
  SAME: 6,
};

export const BASE_EVASION = { w: 3, a: 6, m: 3, par: 3 };

/* числа внутри эффектов: в текстах стоят метки вида {w0v} */
export const EFFECTS = {
  w0e: 20,
  w0v: 5,
  w1v: 3,
  w3t: 30,
  w3v: 25,
  w4s: 10,
  w4n: 5,
  w4t: 1,
  a0v: 30,
  a0t: 6,
  a1v: 30,
  a4v: 3,
  a4m: 15,
  m2v: 65,
  m4v: 20,
  s1v: 4,
  s1t: 5,
  s1n: 5,
  s2v: 50,
  ta0e: 12,
  ta0t: 2,
  ta1v: 2,
  ta2n: 5,
  ta2m: 3,
  tm1v: 20,
  tm1c: 1.5,
  tm2v: 12,
  bwch: 2,
  bwbr: 30,
  bwha: 5,
  bwle: 1,
  bwfe: 10,
  bach: 1.5,
  babr: 45,
  baha: 20,
  bale: 1.5,
  bmsh: 50,
  bmsi: 25,
  bmbr: 5,
  bmle: 30,
  tw: 12,
  tan: 7,
  tav: 220,
  tmn: 3,
  tmv: 2,
};

export const ENDGAME_QUALITY = 6;

export const MAX_LEVEL = 50;

/* секунд между восстановлениями */
export const REGEN_TICK = 10;
