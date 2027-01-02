/**
 * Положение героини на карте: пробежка до метки и назад, расстояние и направление до метки. Единицы - пиксели карты 750x480.
 */
export const HOME = { x: 334, y: 239 };
const SPEED = 190;
const STAY = 500;
/* Метров в одном пикселе карты */
const METERS = 0.5;

/* Путь от a до b: метры и поворот стрелки в градусах, 0 - вверх по карте */
export const wayTo = (a, b) => ({ far: Math.round(Math.hypot(b.x - a.x, b.y - a.y) * METERS), turn: Math.round((Math.atan2(b.x - a.x, a.y - b.y) * 180) / Math.PI) });

/* Ближайшая к a метка из списка, пустой список - undefined */
export const nearest = (a, marks) => marks.reduce((best, m) => (best && Math.hypot(best.x - a.x, best.y - a.y) <= Math.hypot(m.x - a.x, m.y - a.y) ? best : m), undefined);

export function createTravel(arrive) {
  const me = { ...HOME, turn: 0, goal: null, moving: false };
  let wait = 0;

  /* mark: { key, x, y }. Без метки - возвращение на место */
  function go(mark) {
    me.goal = mark ?? { ...HOME, key: null };
    wait = 0;
  }

  function tick(ms) {
    me.moving = false;
    if (wait > 0) {
      wait -= ms;
      if (wait <= 0) go(null);
      return;
    }
    if (!me.goal) return;
    const dx = me.goal.x - me.x;
    const dy = me.goal.y - me.y;
    const far = Math.hypot(dx, dy);
    const step = (SPEED * ms) / 1000;
    if (far > 1) me.turn = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (far > step) {
      me.x += (dx / far) * step;
      me.y += (dy / far) * step;
      me.moving = true;
      return;
    }
    const { key } = me.goal;
    Object.assign(me, { x: me.goal.x, y: me.goal.y, goal: null });
    if (key === null) me.turn = 0;
    else {
      wait = STAY;
      arrive(key);
    }
  }
  return { me, go, tick };
}
