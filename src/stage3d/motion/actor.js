/**
 * Состояние бойца -> поза: стойка, бег, защита, удар, отдача, оглушение, лед, победа и падение смешиваются по порядку.
 */
import { ACTIONS } from './actions.js';
import { stride } from './gait.js';
import { AT, makePose, mix, writePose } from './pose.js';
import { makeTrack, playTrack } from './track.js';
import * as archer from './poses-archer.js';
import * as mage from './poses-mage.js';
import * as warrior from './poses-warrior.js';

const BOOKS = { w: warrior, a: archer, m: mage },
  clamp = x => Math.min(1, Math.max(0, x || 0)),
  smooth = x => ((x = clamp(x)), x * x * (3 - 2 * x)),
  ready = {};

/* Числа поз класса готовятся один раз */
function book(cls) {
  if (ready[cls]) return ready[cls];
  const x = BOOKS[cls],
    pose = o => writePose(o, x.STANCE);
  return (ready[cls] = {
    stance: pose({}),
    guard: pose(x.GUARD),
    win: pose(x.WIN),
    run: pose(x.RUN),
    cast: pose(x.CAST || x.GUARD),
    acts: Object.fromEntries(Object.entries(x.ACTS).map(([k, keys]) => [k, makeTrack(keys, x.STANCE)])),
    fall: makeTrack(x.FALL, x.STANCE),
    own: new Set(x.OWN_LEGS),
  });
}

/* Чужое для класса имя движения заменяется похожим */
const LIKE = { w: 'slash', a: 'shot', m: 'bolt' };

/* Покой: дыхание, вес с ноги на ногу, кисти чуть плывут */
function idle(p, t, k) {
  const a = Math.sin(t * 1.7),
    b = Math.sin(t * 0.83 + 1),
    c = Math.sin(t * 1.7 - 0.7);
  p[AT.hips] += k * b * 0.022;
  p[AT.hips + 1] += k * (a * 0.012 - 0.008);
  p[AT.turn + 2] += k * b * 0.012;
  p[AT.chest] -= k * a * 0.022;
  p[AT.chest + 1] += k * b * 0.03;
  p[AT.head + 1] -= k * b * 0.02;
  p[AT.head] += k * c * 0.02;
  for (const h of [AT.handR, AT.handL]) {
    p[h + 1] += k * c * 0.02;
    p[h] += k * b * 0.008;
  }
  p[AT.more + 2] = Math.max(p[AT.more + 2], 0.05 * k * (1 + b));
}

/* Отдача: корпус назад и вбок, голова мотнулась */
function recoil(p, h) {
  p[AT.hips + 2] -= h * 0.13;
  p[AT.hips + 1] -= h * 0.06;
  p[AT.turn] -= h * 0.1;
  p[AT.chest] -= h * 0.3;
  p[AT.chest + 1] -= h * 0.28;
  p[AT.chest + 2] += h * 0.08;
  p[AT.head] -= h * 0.22;
  p[AT.head + 1] += h * 0.2;
  p[AT.handR + 1] += h * 0.1;
  p[AT.handL + 1] += h * 0.12;
  p[AT.handL] += h * 0.08;
}

/* Оглушен: голова опущена, тело ходит по кругу, руки повисли */
function daze(p, t, k) {
  const a = Math.sin(t * 2.6),
    b = Math.cos(t * 2.6);
  p[AT.hips] += k * a * 0.09;
  p[AT.hips + 1] -= k * 0.13;
  p[AT.hips + 2] += k * b * 0.06;
  p[AT.turn + 2] -= k * a * 0.07;
  p[AT.chest] += k * (0.32 + b * 0.09);
  p[AT.chest + 2] -= k * a * 0.13;
  p[AT.head] += k * (0.42 + b * 0.12);
  p[AT.head + 2] -= k * a * 0.25;
  for (const h of [AT.handR, AT.handL]) p[h + 1] -= k * 0.22;
}

/* Лед: плечи сжаты, голова втянута, дрожь только в начале */
function freeze(p, t, k) {
  const shake = Math.sin(t * 60) * 0.006 * Math.sin(Math.PI * k);
  p[AT.hips + 1] -= k * 0.06;
  p[AT.chest] += k * 0.16;
  p[AT.chest + 1] += shake;
  p[AT.head] += k * 0.12;
  p[AT.handR] += k * 0.08;
  p[AT.handL] -= k * 0.08;
}

/* Возвращает f(s) -> поза. f.breath - вдох для груди */
export function makeActor(cls) {
  const x = book(cls),
    base = makePose(),
    act = makePose(),
    down = makePose();

  function pose(s) {
    const t = s.t || 0,
      speed = Math.abs(s.speed || 0),
      ice = smooth(s.ice),
      live = 1 - ice,
      fall = clamp(s.fall),
      run = smooth(speed / 1.4) * (1 - smooth(fall * 4)) * live,
      fast = smooth((speed - 1.5) / 3.5),
      back = s.dir < 0;
    mix(base, x.stance, x.run, run * (back ? 0.45 : 1), run);
    mix(base, base, x.cast, smooth(s.cast));
    mix(base, base, x.guard, smooth(s.guard), smooth(s.guard) * (1 - run));
    mix(base, base, x.win, smooth(s.win));
    idle(base, t, live * (1 - run));
    pose.breath = Math.sin(t * (1.7 + run * 3)) * live;

    let p = base,
      legs = run;
    if (s.action) {
      const name = x.acts[s.action.name] ? s.action.name : LIKE[cls],
        own = x.own.has(name);
      playTrack(x.acts[name], clamp(s.action.k), base, act);
      p = act;
      if (own) legs *= 1 - smooth(Math.min(clamp(s.action.k), 1 - clamp(s.action.k)) * 8);
    }
    if (legs > 0.001) stride(p, s.path ?? t * (s.speed || 0) * (back ? -1 : 1), fast, back, legs, cls === 'm' ? 0.62 : 1);
    if (s.stun) daze(p, t, smooth(s.stun) * live);
    if (s.ice) freeze(p, t, ice);
    if (s.hit) recoil(p, smooth(s.hit) * live);
    if (fall) p = playTrack(x.fall, fall, p, down, false);
    return p;
  }
  pose.breath = 0;
  return pose;
}

/* Имена движений, которые есть у класса, нужны проверкам */
export const actionsOf = cls => Object.keys(ACTIONS).filter(n => BOOKS[cls].ACTS[n]);
