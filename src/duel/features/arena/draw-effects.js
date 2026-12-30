/**
 * Вспышки: попадание, ледяная волна, рывок.
 */
import { arena } from './arena-state.js';
import { floorY, pen, toScreenX } from './canvas.js';
import { drawGlow } from './draw-status.js';

export function drawHit(e, x, dir, k, h, y0) {
  drawGlow(x + dir * h * 0.05, y0, h * (e.big ? 0.34 : 0.16) * (0.5 + k), e.c);
  pen.fillStyle = e.c;
  for (let j = 0; j < (e.big ? 16 : 8); j++) {
    const a = j * 2.4 + e.t * 9,
      r = h * (e.big ? 0.42 : 0.24) * k * (0.5 + (j % 4) / 4);
    pen.beginPath();
    pen.arc(x + Math.cos(a) * r, y0 + Math.sin(a) * r + k * k * h * 0.1, h * 0.007 * (1 - k) + 0.6, 0, 7);
    pen.fill();
  }
}

/* Волна по полу */
export function drawRing(e, x, k, h) {
  pen.strokeStyle = e.c;
  pen.lineWidth = h * 0.03 * (1 - k);
  pen.beginPath();
  pen.ellipse(x, floorY(), h * k * 1.1, h * k * 0.24, 0, 0, 7);
  pen.stroke();
  pen.beginPath();
  pen.ellipse(x, floorY(), h * k * 0.8, h * k * 0.17, 0, 0, 7);
  pen.stroke();
}

/* Полосы за рывком */
export function drawDash(e, x, dir, k, h, y0) {
  for (let j = 0; j < 6; j++) {
    pen.fillStyle = e.c + '44';
    pen.fillRect(
      x - dir * h * (0.1 + k * 0.6) * (j % 2 ? 1 : 0.6),
      y0 - h * 0.3 + j * h * 0.11,
      -dir * h * 0.5 * (1 - k),
      h * 0.012,
    );
  }
}

export function drawEffects(s, h, y0) {
  arena.effects = arena.effects.filter(e => arena.time - e.t < 0.6 && arena.time >= e.t);
  for (const e of arena.effects) {
    const k = (arena.time - e.t) / 0.6,
      x = toScreenX(s[e.i][0]),
      dir = e.i ? -1 : 1;
    pen.globalAlpha = (1 - k) ** 1.5;
    if (e.k === 'hit') drawHit(e, x, dir, k, h, y0);
    else if (e.k === 'ring') drawRing(e, x, k, h);
    else if (e.k === 'dash') drawDash(e, x, dir, k, h, y0);
    pen.globalAlpha = 1;
  }
}
