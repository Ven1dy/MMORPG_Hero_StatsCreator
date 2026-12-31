/**
 * Всплывающие числа.
 */
import { arena, shownTime } from './arena-state.js';
import { pen } from './canvas.js';
import { findPlace, overlapOf } from './number-places.js';

/* Сколько секунд видно число и на какую долю роста героя оно поднимается */
const LIFE = 1.15,
  RISE = 0.24;

/* Ниже этой черты в пикселях стоят числа: выше полоски здоровья */
export const BELOW_HUD = 84;

const fontOf = px => `700 ${px}px "Alegreya Sans",sans-serif`;

/* Ширина надписи при шрифте в один пиксель */
function widthOf(s) {
  pen.font = fontOf(100);
  return pen.measureText(s).width / 100;
}

/* Где число n сейчас и какого размера: рамка для drawNumbers и findPlace */
function boxOf(n, { x, y, h }, now) {
  const k = (now - n.t) / LIFE,
    size = Math.max(13, h * 0.062 * n.z) * (k < 0.12 ? 1 + (0.12 - k) * 3 : 1);
  return { n, t: n.t, k, size, x: x + (n.x + n.dx) * h, y: y + (n.dy - k * RISE) * h, w: n.w * size + size * 0.2, h: size * 0.86 };
}

/* Поставить новые числа на свободные места. Уступившие место исчезают */
function placeNew(spots, now) {
  const leftOne = spots[0].x <= spots[1].x ? 0 : 1,
    area = i => ({ left: 4, right: arena.width - 4, top: Math.min(BELOW_HUD, spots[i].y - RISE * spots[i].h) + RISE * spots[i].h });
  for (const n of arena.numbers) {
    if (n.w) continue;
    Object.assign(n, { w: widthOf(n.s), dx: 0, dy: 0 });
    const boxes = arena.numbers.filter(o => o !== n && o.w && !o.gone).map(o => boxOf(o, spots[o.i], now)),
      { dx, dy, drop } = findPlace(boxOf(n, spots[n.i], now), boxes, area(n.i), spots[n.i].h, n.i === leftOne ? -1 : 1);
    Object.assign(n, { dx, dy });
    for (const o of drop) o.n.gone = true;
  }
  arena.numbers = arena.numbers.filter(n => !n.gone);
  return leftOne;
}

/* Развести числа сошедшихся бойцов в стороны, не дальше краев арены */
function partGroups(boxes, leftOne) {
  const left = boxes.filter(b => b.n.i === leftOne),
    right = boxes.filter(b => b.n.i !== leftOne),
    need = overlapOf(left, right);
  if (!need) return;
  const roomLeft = Math.max(0, Math.min(...left.map(b => b.x - b.w / 2)) - 4),
    roomRight = Math.max(0, arena.width - 4 - Math.max(...right.map(b => b.x + b.w / 2))),
    toRight = Math.min(roomRight, Math.max(need / 2, need - roomLeft));
  for (const b of left) b.x -= Math.min(roomLeft, need - toRight);
  for (const b of right) b.x += toRight;
}

/* Всплывающие числа и подписи над героями. at(i) - откуда всплывает число бойца i и рост героя: { x, y, h } */
export function drawNumbers(at) {
  const now = shownTime();
  arena.numbers = arena.numbers.filter(n => now - n.t < LIFE && now >= n.t);
  if (!arena.numbers.length) return;
  const spots = [at(0), at(1)],
    leftOne = placeNew(spots, now),
    boxes = arena.numbers.map(n => boxOf(n, spots[n.i], now));
  partGroups(boxes, leftOne);
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.strokeStyle = '#050708d9';
  pen.lineJoin = 'round';
  for (const { n, k, size, x, y } of boxes) {
    pen.globalAlpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    pen.font = fontOf(size);
    pen.lineWidth = Math.max(3, size * 0.2);
    pen.strokeText(n.s, x, y);
    pen.fillStyle = n.c;
    pen.fillText(n.s, x, y);
  }
  pen.globalAlpha = 1;
}
