/**
 * Места всплывающих чисел: новое встает на свободное место рядом с головой бойца, готовые не перекрываются.
 * Рамка числа: { x, y, w, h }, x и y - середина.
 */

/* Просвет между соседними числами, пикселей */
const GAP = 3;

export const touch = (a, b) =>
  Math.abs(a.x - b.x) * 2 < a.w + b.w + GAP * 2 && Math.abs(a.y - b.y) * 2 < a.h + b.h + GAP * 2;

/* Сдвиги от обычного места в долях роста: сначала ближние. Вниз хуже, чем вверх: там лицо героя */
const SHIFTS = [];
for (let row = -5; row <= 6; row++)
  for (let col = -6; col <= 6; col++)
    SHIFTS.push({ dx: col * 0.09, dy: row * 0.045, far: Math.hypot(col * 0.09, row * (row > 0 ? 0.1 : 0.06)), col });

/* Порядок проб: side - сторона, где соперника нет, -1 слева, 1 справа. К сопернику числа сдвигаются в последнюю очередь */
const order = side => {
  const cost = s => s.far * (s.col * side < 0 ? 1.6 : 1);
  return [...SHIFTS].sort((a, b) => cost(a) - cost(b));
};
const ORDER = { [-1]: order(-1), 1: order(1) };

/* Место для рамки box. unit - рост героя в пикселях, taken - занятые рамки с полем t,
   area - { left, right, top }: за эти края число не выходит.
   Возвращает { dx, dy, drop }: сдвиг в долях роста и числа, которые уступают место, если свободного нет: самые давние */
export function findPlace(box, taken, area, unit, side) {
  let best = null;
  for (const { dx, dy } of ORDER[side]) {
    const at = { ...box, x: box.x + dx * unit, y: box.y + dy * unit };
    if (at.x - at.w / 2 < area.left || at.x + at.w / 2 > area.right || at.y - at.h / 2 < area.top) continue;
    const drop = taken.filter(o => touch(at, o));
    if (!drop.length) return { dx, dy, drop };
    const latest = Math.max(...drop.map(o => o.t));
    if (!best || latest < best.latest) best = { dx, dy, drop, latest };
  }
  return best ?? { dx: 0, dy: 0, drop: taken.filter(o => touch(box, o)) };
}

/* Бойцы сошлись, и числа левого наехали на числа правого: на сколько пикселей развести две группы */
export function overlapOf(left, right) {
  let need = 0;
  for (const a of left)
    for (const b of right) if (touch(a, b)) need = Math.max(need, (a.w + b.w) / 2 + GAP - (b.x - a.x));
  return need;
}
