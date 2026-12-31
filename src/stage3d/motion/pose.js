/**
 * Поза - массив чисел: таз, корпус, голова, кисти, щит, ступни. Здесь раскладка полей, запись позы словами и смешивание.
 */

/* Поле -> где лежит и сколько чисел. Повороты - радианы: [вперед, влево, на правый бок].
   Кисти и щит записаны относительно груди, поэтому едут вместе с корпусом */
const FIELDS = {
  hips: 3, // сдвиг таза
  turn: 3, // поворот таза
  chest: 3, // поворот корпуса относительно таза, поровну на поясницу и грудь
  head: 3, // поворот головы относительно груди
  handR: 3, // место рукояти
  dirR: 3, // куда смотрит верх оружия
  moreR: 2, // поворот оружия в кулаке, подъем локтя
  handL: 3,
  dirL: 3,
  moreL: 2,
  face: 3, // куда смотрит щит
  footR: 3, // щиколотка
  tiltR: 2, // носок вниз, поворот стопы влево
  footL: 3,
  tiltL: 2,
  more: 3, // натяжение тетивы, видна ли стрела, отлет плаща
};

export const AT = {};
export let SIZE = 0;
for (const k in FIELDS) {
  AT[k] = SIZE;
  SIZE += FIELDS[k];
}

/* Первое и последнее число нижней половины: ее можно оставить от бега */
const LEGS = [AT.footR, AT.more];

export const makePose = () => new Float64Array(SIZE);

/* Прибавить к позе b с долей w поверх a: out = a + (b - a) * w. legs - доля для ног и таза */
export function mix(out, a, b, w, legs = w) {
  for (let i = 0; i < SIZE; i++) {
    const k = i < 6 || (i >= LEGS[0] && i < LEGS[1]) ? legs : w;
    out[i] = a[i] + (b[i] - a[i]) * k;
  }
  return out;
}

/* Поворот вокруг осей: сначала вбок, потом вперед, потом по высоте. Меняет v */
export function rotate(v, [p, y, r]) {
  let [a, b, c] = v,
    s = Math.sin(r),
    k = Math.cos(r);
  [a, b] = [a * k - b * s, a * s + b * k];
  s = Math.sin(p);
  k = Math.cos(p);
  [b, c] = [b * k - c * s, b * s + c * k];
  s = Math.sin(y);
  k = Math.cos(y);
  return [a * k + c * s, b, c * k - a * s];
}

/* Обратный поворот */
function unrotate(v, [p, y, r]) {
  let [a, b, c] = v,
    s = Math.sin(-y),
    k = Math.cos(y);
  [a, c] = [a * k + c * s, c * k - a * s];
  s = Math.sin(-p);
  k = Math.cos(p);
  [b, c] = [b * k - c * s, b * s + c * k];
  s = Math.sin(-r);
  k = Math.cos(r);
  return [a * k - b * s, a * s + b * k, c];
}

const HIPS = [0, 1.9, 0],
  SPINE = [0, 0.16, 0],
  CHEST = [0, 0.32, 0];
const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);

/* Из осей героя в оси груди. point - это место, иначе направление */
function toChest(v, o, point) {
  const half = o.chest.map(x => x / 2),
    hip = plus(HIPS, o.hips),
    spine = plus(hip, rotate(SPINE, o.turn)),
    chest = plus(spine, rotate(rotate(CHEST, half), o.turn));
  const q = unrotate(unrotate(unrotate(point ? plus(v, chest, -1) : v, o.turn), half), half);
  return point ? plus(q, [0, 2.38, 0]) : q;
}

/* Записать позу словами. o - поля, которых нет, берутся из base (тоже словами). Кисти, направления и щит даются в осях героя:
   +x влево, +y вверх, +z вперед. Поле own: 1 - ноги этой позы важнее бега */
export function writePose(o, base = {}) {
  const full = { ...base, ...o },
    p = makePose();
  for (const k in FIELDS) {
    let v = full[k];
    if (k === 'handR' || k === 'handL') v = toChest(v, full, true);
    if (k === 'dirR' || k === 'dirL' || k === 'face') v = toChest(v, full, false);
    p.set(v, AT[k]);
  }
  return p;
}
