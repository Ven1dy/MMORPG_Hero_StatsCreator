/**
 * Шаг и бег: ноги идут по пройденному пути, поэтому ступня не скользит. Корпус качается вместе с шагом.
 */
import { AT } from './pose.js';

const TAU = Math.PI * 2,
  /* Путь за полный цикл из двух шагов и доля, в которой ступня стоит на полу */
  CYCLE = 3.4,
  DUTY = 0.44,
  HALF = (CYCLE * DUTY) / 2,
  ease = t => t * t * (3 - 2 * t);

/* Ступня в фазе f: [вперед, вверх, носок вниз] */
function step(f, fast, out) {
  if (f < DUTY) {
    const s = f / DUTY,
      push = Math.max(0, s - 0.55) / 0.45;
    out[0] = HALF - CYCLE * f;
    out[1] = 0.2 + push * push * 0.13;
    out[2] = -0.25 * Math.max(0, 1 - s * 6) + push * push * 0.75;
  } else {
    const s = (f - DUTY) / (1 - DUTY),
      lift = Math.sin(Math.PI * Math.min(1, s * 1.08)) ** 1.3;
    out[0] = -HALF + 2 * HALF * ease(s) - 0.18 * Math.sin(TAU * s) * fast;
    out[1] = 0.2 + 0.13 * (1 - s) ** 3 + lift * (0.3 + 0.3 * fast);
    out[2] = 0.75 * (1 - s) ** 2 + lift * 0.45 - 0.3 * s * s;
  }
  return out;
}

const F = [0, 0, 0],
  wrap = x => x - Math.floor(x);

/* Наложить шаг на позу p. path - путь, fast от 0 до 1 - бег, back - отходит, w - сила, lift - высота шага: в мантии он ниже */
export function stride(p, path, fast, back, w, lift = 1) {
  const f = wrap(path / CYCLE),
    swing = Math.cos(TAU * (f - DUTY / 2 + 0.25)),
    lerp = (i, v, k = w) => (p[i] += (v - p[i]) * k),
    /* Самая низкая точка таза - посреди опоры */
    bob = -Math.cos(2 * TAU * (f - DUTY / 2));
  for (const [i, tilt, x, shift, yaw] of [
    [AT.footR, AT.tiltR, -0.2, 0, -0.12],
    [AT.footL, AT.tiltL, 0.2, 0.5, 0.12],
  ]) {
    step(wrap(f + shift), fast, F);
    lerp(i, x);
    lerp(i + 1, 0.2 + (F[1] - 0.2) * lift);
    lerp(i + 2, F[0] * (back ? 0.9 : 1));
    lerp(tilt, F[2] * (back ? 0.5 : 1));
    lerp(tilt + 1, yaw);
  }
  lerp(AT.hips, 0);
  lerp(AT.hips + 1, -0.1 + bob * 0.055 * (0.4 + fast * 0.6));
  lerp(AT.hips + 2, back ? -0.04 : 0.06 * fast);
  /* Таз поворачивается за выносимой ногой, плечи навстречу */
  p[AT.turn] += w * (back ? -0.04 : 0.08 * fast);
  p[AT.turn + 1] += w * swing * 0.16;
  p[AT.turn + 2] += w * swing * 0.03;
  p[AT.chest + 1] -= w * swing * 0.3;
  p[AT.head + 1] += w * swing * 0.14;
  p[AT.chest] += w * bob * 0.03;
  for (const [i, k] of [
    [AT.handR, 1],
    [AT.handL, -1],
  ]) {
    p[i + 2] -= w * swing * 0.16 * k;
    p[i + 1] += w * bob * 0.025;
  }
  p[AT.more + 2] = Math.max(p[AT.more + 2], w * (back ? 0.05 : 0.35 + 0.55 * fast + bob * 0.06));
}
