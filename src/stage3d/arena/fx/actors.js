/**
 * Бойцы для эффектов: точки тела на этот кадр, прошлые места и плавные силы состояний.
 */
import { makeHistory } from './history.js';
import { tone } from './palette.js';
import { T } from '../../kit/three.js';
import { approach } from './timing.js';

/* Номера полей кадра боя, как в snapshot из src/duel/engine/step.js */
const F = { hp: 1, shield: 3, control: 4, guard: 6, cast: 7, hidden: 8 };

/* Щит меньше этой величины не показывается */
const MIN_SHIELD = 1;

/* За сколько секунд сила состояния проходит от 0 до 1 */
const FADE = { shield: 0.25, guard: 0.18, immune: 0.18, ice: 0.18, stun: 0.12, cast: 0.12, hidden: 0.2, poison: 0.3, burn: 0.25, roots: 0.2 };

export function makeActor(i) {
  const v = () => new T.Vector3();
  return {
    i,
    cls: 'w',
    dir: i ? -1 : 1,
    x: 0,
    y: 0,
    chest: v(),
    head: v(),
    feet: v(),
    tip: v(),
    grip: v(),
    handL: v(),
    weapon: tone('#ffffff'),
    hero: tone('#ffffff'),
    history: makeHistory(),
    /* силы состояний сейчас и куда они идут */
    level: Object.fromEntries(Object.keys(FADE).map(k => [k, 0])),
    want: Object.fromEntries(Object.keys(FADE).map(k => [k, 0])),
    /* что нашел проход по журналу */
    found: { immune: 0, poison: 0, burn: 0, ground: 0, roots: 0, trail: 0, charge: 0, busy: 0, kind: null, since: 9 },
  };
}

/* Точки тела и цвета из записи fight-scene */
export function readActor(a, s, time) {
  const { rig, root } = s;
  a.cls = s.cls;
  a.weapon = tone(s.weaponColor);
  a.hero = tone(s.color);
  rig.point('chest', a.chest);
  rig.point('head', a.head);
  rig.point('weapon', a.tip);
  rig.point('grip', a.grip);
  rig.point('handL', a.handL);
  a.x = root.position.x;
  a.y = root.position.y;
  a.feet.set(a.x, a.y, root.position.z);
  if (time >= 0) a.history.add(time, a.tip, a.grip, a.feet);
}

/* Силы состояний идут к цели за время боя dt. snap - сразу, после перемотки */
export function settleActor(a, frame, dt, snap) {
  /* У павшего бойца состояний нет */
  const state = frame && frame[F.hp] > 0 ? frame : null,
    { want, level, found } = a,
    ctl = state ? state[F.control] : 0;
  want.shield = state && state[F.shield] > MIN_SHIELD ? 1 : 0;
  want.guard = state && state[F.guard] ? 1 : 0;
  want.ice = ctl === 2 ? 1 : 0;
  want.stun = ctl === 1 ? 1 : 0;
  want.cast = state && state[F.cast] ? 1 : 0;
  want.hidden = state && state[F.hidden] ? 1 : 0;
  want.immune = found.immune;
  want.poison = found.poison;
  want.burn = found.burn;
  want.roots = found.roots;
  for (const k in level) level[k] = snap ? want[k] : approach(level[k], want[k], dt, FADE[k]);
}
