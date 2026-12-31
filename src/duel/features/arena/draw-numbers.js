/**
 * Всплывающие числа.
 */
import { arena, shownTime } from './arena-state.js';
import { pen } from './canvas.js';

/* Всплывающие числа и подписи над героями. at(i) - откуда всплывает число бойца i и рост героя: { x, y, h } */
export function drawNumbers(at) {
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  const now = shownTime();
  arena.numbers = arena.numbers.filter(n => now - n.t < 1.15 && now >= n.t);
  for (const n of arena.numbers) {
    const { x: middle, y: head, h } = at(n.i),
      k = (now - n.t) / 1.15,
      z = h * 0.062 * n.z * (k < 0.12 ? 1 + (0.12 - k) * 5 : 1);
    pen.globalAlpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    pen.font = `700 ${Math.max(13, z)}px "Alegreya Sans",sans-serif`;
    const x = middle + n.x * h,
      y = head - (k * 0.24 + n.row * 0.085) * h;
    pen.lineWidth = Math.max(3, z * 0.2);
    pen.strokeStyle = '#050708d9';
    pen.lineJoin = 'round';
    pen.strokeText(n.s, x, y);
    pen.fillStyle = n.c;
    pen.fillText(n.s, x, y);
  }
  pen.globalAlpha = 1;
}
