/**
 * Всплывающие числа.
 */
import { arena } from './arena-state.js';
import { floorY, pen, toScreenX } from './canvas.js';

/* Всплывающие числа и подписи над героями */
export function drawNumbers(s, h) {
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  arena.numbers = arena.numbers.filter(n => arena.time - n.t < 1.15 && arena.time >= n.t);
  for (const n of arena.numbers) {
    const k = (arena.time - n.t) / 1.15,
      z = h * 0.062 * n.z * (k < 0.12 ? 1 + (0.12 - k) * 5 : 1);
    pen.globalAlpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    pen.font = `700 ${Math.max(13, z)}px "Alegreya Sans",sans-serif`;
    const x = toScreenX(s[n.i][0]) + n.x,
      y = floorY() - h * (0.72 + k * 0.24);
    pen.lineWidth = Math.max(3, z * 0.2);
    pen.strokeStyle = '#050708d9';
    pen.lineJoin = 'round';
    pen.strokeText(n.s, x, y);
    pen.fillStyle = n.c;
    pen.fillText(n.s, x, y);
  }
  pen.globalAlpha = 1;
}
