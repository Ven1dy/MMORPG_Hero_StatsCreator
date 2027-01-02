/**
 * Общие числа игры и числа внутри эффектов.
 * Их можно менять в мастерской на вкладке «Арена», список полей лежит в src/balance.
 */

export const GAME = {
  HPV: 10,
  MPS: 10,
  VPD: 0.5,
  SMD: 0.5,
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

export const BASE_EVASION = { w: 3, a: 14, m: 6, par: 3 };

/* числа внутри эффектов: в текстах стоят метки вида {w0v} */
export const EFFECTS = {
  w0e: 20,
  w0v: 4,
  w1v: 15,
  w3t: 30,
  w3v: 25,
  w4s: 10,
  w4n: 8,
  w4t: 0.8,
  a0v: 25,
  a0t: 6,
  a1v: 10,
  a4v: 3,
  a4m: 15,
  m2v: 55,
  m4v: 20,
  s1v: 8,
  s1t: 5,
  s1n: 5,
  s2v: 50,
  ta0e: 10,
  ta0t: 1,
  ta1v: 1.5,
  ta2n: 10,
  ta2m: 2,
  ta2k: 30,
  ta0p: 5,
  a3c: 7,
  s2d: 100,
  tm0v: 25,
  tm1v: 20,
  tm1c: 1.3,
  tm2v: 11,
  bwch: 2,
  bwbr: 30,
  bwha: 5,
  bwle: 1,
  bwfe: 10,
  bach: 1.3,
  babr: 45,
  baha: 20,
  bale: 1.5,
  bmhe: 35,
  bmsh: 20,
  bmsi: 15,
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
