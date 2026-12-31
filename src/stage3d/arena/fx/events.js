/**
 * Проход по окну журнала: каждая запись рисует свой эффект и отмечает состояния бойцов.
 */
import { drawBuff, drawHeal } from './guard.js';
import { HIT_AFTER, drawHit, drawMiss, drawParry } from './impact.js';
import { hitBolt, hitFire, hitIce, hitLight, hitVoid } from './impact-spells.js';
import { isPoison, kindOf, targetOf } from './kinds.js';
import { drawMove } from './moves.js';
import { drawNova } from './nova.js';
import { WINDOW, firstSince, phase } from './timing.js';

/* Попадание по виду. Чего здесь нет, то общая вспышка с искрами */
const HITS = { ice: hitIce, fire: hitFire, dragon: hitFire, void: hitVoid, bolt: hitBolt, beam: hitLight, hydra: hitVoid };

/* Сколько секунд держится неуязвимость после записи: EFFECTS.bwch */
const IMMUNE = 2;

/* Все записи окна вокруг w.time */
export function drawEvents(w, log) {
  const end = w.time + WINDOW.ahead;
  let nova = null;
  for (let k = firstSince(log, w.time - WINDOW.past); k < log.length && log[k].t <= end; k++) {
    const e = log[k],
      age = w.time - e.t,
      kind = kindOf(e);
    if (kind === 'nova') {
      /* Вторая волна в ту же секунду ничего не меняет */
      if (!nova || nova.t !== e.t || nova.i !== e.i) drawNova(w, e.i, e.t, k);
      nova = e;
    }
    if (kind) drawStrike(w, e, kind, age, k);
    else drawOther(w, e, age, k);
  }
}

/* Удар: след клинка до и после попадания, потом само попадание */
function drawStrike(w, e, kind, age, seed) {
  const { found } = w.act[e.i],
    v = w.act[targetOf(e)].found;
  if (kind === 'dot') {
    if (age > -1.05 && age < 0.25) {
      if (isPoison(e)) v.poison = 1;
      else v.burn = 1;
      if (e.n === 'Горящая земля') v.ground = 1;
    }
    return;
  }
  if (kind === 'blade') found.trail = Math.max(found.trail, phase(age, -0.2, -0.1) * (1 - phase(age, 0.12, 0.26)) * (e.x ? 1.3 : 1));
  if (age < 0) return;
  if (e.k === 'dmg' && age < v.since) v.since = age;
  if (age > HIT_AFTER || kind === 'thorns') return;
  const blade = kind === 'blade';
  if (e.k === 'miss') drawMiss(w, e, age, seed, blade);
  else if (e.k === 'parry') drawParry(w, e, age, seed);
  else if (kind === 'meteor') return;
  else if (kind === 'nova') hitIce(w, e, age, seed, 0.8);
  else {
    HITS[kind]?.(w, e, age, seed, e.x === 'big' ? 1.4 : 1);
    if (!HITS[kind] || e.cr || e.bl) drawHit(w, e, age, seed, blade);
  }
}

/* Лечение, усиления, перемещения, корни */
function drawOther(w, e, age, seed) {
  const f = w.act[e.i];
  if (e.k === 'dash' || e.k === 'jump') drawMove(w, e, age, seed);
  if (age < 0) return;
  if (e.k === 'heal' && age < 1.1) drawHeal(w, f, age, seed);
  else if (e.k === 'buff') {
    if (age < 0.8) drawBuff(w, f, e, age);
    if (e.n === 'Неуязвимость' && age < IMMUNE) f.found.immune = 1;
  } else if (e.k === 'ctl' && e.n === 'Живая чаща' && age < e.v) w.act[targetOf(e)].found.roots = 1;
}
