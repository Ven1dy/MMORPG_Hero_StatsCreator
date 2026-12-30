/**
 * Дуга меча и все, что летит.
 */
import { lerp } from '../../../core/math.js';
import { STAFF_SPELLS } from '../../engine/skills.js';
import { arena } from './arena-state.js';
import { pen, toScreenX } from './canvas.js';
import { drawGlow } from './draw-status.js';
import { duel } from '../../state.js';
import { weaponColor } from '../../ui/look.js';

/* Что летит через арену, а не бьет вплотную */
export const PROJECTILES = new Set([
  ...STAFF_SPELLS,
  'Выстрел',
  'Меткий выстрел',
  'Метеорит',
  'Искра',
  'Огненный дракон',
]);

/* Дуга меча */
export function drawSlashes(s, o, h, y0) {
  for (const i of [0, 1])
    if (o[i].slash) {
      const d = i ? -1 : 1,
        x = toScreenX(s[i][0]) + d * h * 0.3,
        a = o[i].slash;
      pen.save();
      pen.translate(x, y0);
      pen.scale(d, 1);
      pen.strokeStyle = weaponColor(duel.f[i]);
      pen.globalAlpha = a;
      for (const [r, w] of [
        [0.34, 0.05],
        [0.3, 0.02],
      ]) {
        pen.lineWidth = h * w * a;
        pen.beginPath();
        pen.arc(-h * 0.12, 0, h * r, -1.1 + (1 - a) * 0.9, 0.9 + (1 - a) * 0.5);
        pen.stroke();
      }
      pen.restore();
    }
}

/* Стрелы, шары, метеорит и дракон в полете */
export function drawShot(e, s, h, y0) {
  const L = 0.3,
    d = e.t - arena.time;
  if (arena.over || d > L || d <= 0) return;
  const k = 1 - d / L,
    f = duel.f[e.i],
    dir = e.i ? -1 : 1,
    x0 = toScreenX(s[e.i][0]) + dir * h * 0.2,
    x1 = toScreenX(s[1 - e.i][0]) - dir * h * 0.05,
    c = e.n === 'Огненный дракон' ? '#ff7a33' : weaponColor(f);
  let x = lerp(x0, x1, k),
    y = y0 - Math.sin(k * 3.14) * h * 0.05;
  const big = e.x === 'big' || e.n === 'Метеорит';
  if (e.n === 'Метеорит') {
    x = lerp(x1 - dir * h * 0.5, x1, k);
    y = lerp(-h * 0.2, y0, k);
  }
  if (f.c === 'm' || e.n === 'Огненный дракон') {
    for (let j = 0; j < 8; j++)
      drawGlow(
        x - (x - (e.n === 'Метеорит' ? x1 - dir * h * 0.5 : x0)) * j * 0.035,
        e.n === 'Метеорит' ? y - j * h * 0.05 : y,
        h * (big ? 0.13 : 0.07) * (1 - j * 0.1),
        c,
        j ? '33' : 'ff',
      );
  } else {
    pen.strokeStyle = c;
    pen.lineWidth = h * (big || e.x === 'aim' ? 0.014 : 0.007);
    const q = h * (e.x === 'aim' ? 0.4 : 0.22);
    const gr = pen.createLinearGradient(x - dir * q, y, x, y);
    gr.addColorStop(0, c + '00');
    gr.addColorStop(1, '#fff');
    pen.strokeStyle = gr;
    pen.beginPath();
    pen.moveTo(x - dir * q, y);
    pen.lineTo(x, y);
    pen.stroke();
    drawGlow(x, y, h * (e.x === 'aim' ? 0.05 : 0.025), c);
  }
}

export function drawShots(s, h, y0) {
  for (const e of arena.fight.shots) drawShot(e, s, h, y0);
}
