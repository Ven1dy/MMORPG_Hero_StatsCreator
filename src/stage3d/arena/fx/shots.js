/**
 * Все, что летит: журнал снарядов, их вид и подготовка перед выстрелом.
 */
import { kindOf, twinIndex } from './kinds.js';
import { drawMeteor } from './meteor.js';
import { drawArrow, drawDragon } from './shot-arrows.js';
import { drawBeam, drawLightning } from './shot-rays.js';
import { drawFireBall, drawIceBolt, drawSpark, drawVoidBolt } from './shot-spells.js';
import { WINDOW, clamp01, firstSince, flightPhase } from './timing.js';

/* Летят по пути path.js */
const FLYING = {
  arrow: drawArrow,
  aim: drawArrow,
  dragon: drawDragon,
  ice: drawIceBolt,
  fire: drawFireBall,
  void: drawVoidBolt,
  spark: drawSpark,
};

/* Стоят между посохом и целью */
const RAYS = { bolt: drawLightning, beam: drawBeam };

/* За сколько секунд до выстрела начинается подготовка. Обычный выстрел лука короткий */
const LEAD = { arrow: 0.18, dragon: 0.18 };

/* Снаряды окна. Время до ближайшего выстрела бойца становится готовностью его оружия */
export function drawShots(w, shots) {
  const end = w.time + WINDOW.ahead + 0.6;
  for (let k = firstSince(shots, w.time - WINDOW.past); k < shots.length && shots[k].t <= end; k++) {
    const s = shots[k],
      kind = kindOf(s);
    if (kind === 'meteor') drawMeteor(w, s, k);
    else if (RAYS[kind]) RAYS[kind](w, s, 0, k);
    else if (FLYING[kind]) {
      const u = flightPhase(s, w.time);
      if (u >= 0) FLYING[kind](w, w.paths.slot(w, s), s, kind, twinIndex(shots, k), u, s.x === 'big' ? 1.45 : 1);
    }
    const { found } = w.act[s.i],
      wait = s.from - w.time,
      ready = clamp01(1 - wait / (LEAD[kind] || 0.7));
    /* Пока снаряд летит и сразу после попадания новая подготовка не видна */
    if (wait < 0 && w.time < s.t + 0.25) found.busy = 1;
    if (wait >= 0 && ready > found.charge) {
      found.charge = ready;
      found.kind = kind;
    }
  }
}
