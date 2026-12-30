/**
 * Поверхности, на которые ложатся пластины: торс, рука или нога, арка, голова.
 * Поверхность - функция (s, t) -> точка: s от -1 до 1 поперек, t от 0 до 1 сверху вниз.
 */
import { clamp, lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { GIRTH } from '../rig.js';

export const RAD = Math.PI / 180;

/* Плавное чтение таблицы [ключ, a, b, ...] по ключу */
export function table(rows) {
  const n = rows.length - 1;
  return k => {
    let i = 0;
    while (i < n - 1 && k > rows[i + 1][0]) i++;
    const f = clamp((k - rows[i][0]) / (rows[i + 1][0] - rows[i][0]), 0, 1),
      p = [rows[Math.max(0, i - 1)], rows[i], rows[i + 1], rows[Math.min(n, i + 2)]];
    return rows[0].slice(1).map((_, j) => {
      const [a, b, c, d] = p.map(r => r[j + 1]);
      return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3);
    });
  };
}

/* Нормаль поверхности. На остриях берется соседняя точка внутри */
export function normalAt(at, s, t) {
  const e = 0.012,
    a = clamp(s, -0.97, 0.97),
    b = clamp(t, 0.03, 0.97),
    ds = at(a + e, b).sub(at(a - e, b)),
    dt = at(a, b + e).sub(at(a, b - e));
  return dt.cross(ds).normalize().multiplyScalar(at.sign || 1);
}

/* Назначить поверхности наружную сторону: inside - точка внутри тела */
export function surface(at, inside) {
  at.sign = 1;
  const p = at(0.02, 0.5).sub(vec3(...inside));
  if (normalAt(at, 0.02, 0.5).dot(p) < 0) at.sign = -1;
  return at;
}

export const girth = table(GIRTH);

/* Точка торса: угол от груди в градусах, высота, отступ */
export function torsoPoint(deg, y, off) {
  const [a, b] = girth(y),
    q = deg * RAD;
  return vec3(Math.sin(q) * (a + off), y, Math.cos(q) * (b + off));
}

/* Пластина на торсе: углы от и до, верхний и нижний край top(s), low(s), отступ off(s, t) */
export const torso = (from, to, top, low, off) =>
  surface(
    (s, t) => torsoPoint(lerp(from, to, (s + 1) / 2), lerp(top(s), low(s), t), off(s, t)),
    [0, (top(0) + low(0)) / 2, 0],
  );

/* Оси конечности от a до b: вдоль, вбок (+x), вперед */
export function limbFrame(a, b) {
  const A = vec3(...a),
    d = vec3(...b).sub(A),
    long = d.clone().normalize(),
    side = vec3(1, 0).addScaledVector(long, -long.x).normalize(),
    front = side.clone().cross(long).negate();
  return { A, d, long, side, front, len: d.length() };
}

/* Пластина вокруг конечности. mid - угол середины от переда к +x, half(t) - полуугол,
   range(s) -> [от, до] вдоль, rad(k, deg) - радиус */
export function limb(a, b, o) {
  const f = limbFrame(a, b),
    half = typeof o.half === 'function' ? o.half : () => o.half;
  const at = (s, t) => {
    const [k0, k1] = o.range(s),
      k = lerp(k0, k1, t),
      deg = s * half(t),
      q = (deg + (o.mid || 0)) * RAD,
      r = o.rad(k, deg, s, t);
    return f.A.clone()
      .addScaledVector(f.d, k)
      .addScaledVector(f.side, Math.sin(q) * r)
      .addScaledVector(f.front, Math.cos(q) * r);
  };
  const m = lerp(...o.range(0), 0.5);
  return surface(at, f.A.clone().addScaledVector(f.d, m).toArray());
}

/* Арка: гребень по точкам spine, поперек изгибается вниз. half(t) - полуширина, sag(t) - провис краев,
   down - общее направление провиса для крутых гребней (колено, локоть), иначе по нормали;
   side - ось поперек, turn - охват в градусах, box - квадратность дуги */
export function arch(spine, o) {
  const c = new T.CatmullRomCurve3(spine.map(p => vec3(...p)), false, 'centripetal'),
    side = vec3(...(o.side || [0, 0, 1])).normalize(),
    turn = (o.turn || 90) * RAD,
    pow = o.box || 1,
    soft = v => Math.sign(v) * Math.abs(v) ** pow;
  const at = (s, t) => {
    const k = clamp(t, 0, 1),
      p = c.getPoint(k),
      n = c.getTangent(clamp(k, 0.001, 0.999)).cross(side).normalize(),
      e = s * turn,
      up = o.flip ? -1 : 1;
    p.addScaledVector(side, (soft(Math.sin(e)) / soft(Math.sin(turn))) * o.half(k, s));
    return p.addScaledVector(o.down || n.multiplyScalar(up), (1 - soft(Math.cos(e))) * o.sag(k, s));
  };
  const p = c.getPoint(0.5),
    n = c.getTangent(0.5).cross(side).normalize();
  return surface(at, p.addScaledVector(n, (o.flip ? -1 : 1) * 0.3).toArray());
}

/* Часть поверхности со своим отступом: S и V - пределы по s и t (числа или функции другой оси), off(s, t) - подъем */
export function part(at, S, V, off = () => 0) {
  const f = v => (typeof v === 'function' ? v : () => v),
    [s0, s1] = S.map(f),
    [t0, t1] = V.map(f);
  const r = (s, t) => {
    const a = lerp(s0(t), s1(t), (s + 1) / 2),
      b = lerp(t0(a), t1(a), t);
    return at(a, b).addScaledVector(normalAt(at, a, b), off(s, t));
  };
  r.sign = at.sign;
  return r;
}
