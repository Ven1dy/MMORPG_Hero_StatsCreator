/**
 * Журнал боя -> числа и вспышки на экране.
 */
import { reducedMotion } from '../../../core/motion.js';
import { formatFixed } from '../../../core/text.js';
import { arena } from './arena-state.js';
import { duel } from '../../state.js';
import { fighterColor, weaponColor } from '../../ui/look.js';

/* Новые записи журнала превращаются в числа и вспышки. s - места бойцов, h - рост героя */
export function playEvents(s, h) {
  while (arena.shownEvents < arena.fight.log.length && arena.fight.log[arena.shownEvents].t <= arena.time)
    showEvent(arena.fight.log[arena.shownEvents++], s, h);
}

export function showEvent(e, s, h) {
  const v = 1 - e.i,
    on = e.k === 'heal' || e.k === 'buff' || e.k === 'jump' || e.k === 'dash' ? e.i : v,
    n = (t, c, z = 1) =>
      arena.numbers.push({ t: arena.time, i: on, s: t, c, z, x: (Math.random() - 0.5) * h * 0.24 });
  if (e.k === 'dmg') showDamage(e, on, h, n);
  else if (e.k === 'miss') n('Мимо', '#b9c7cf', 0.85);
  else if (e.k === 'parry') n('Парировал', '#b9c7cf', 0.85);
  else if (e.k === 'heal') {
    if (e.v > arena.fighters[e.i].hpM * 0.004) n('+' + formatFixed(Math.round(e.v)), '#7dff9a', 0.8);
  } else if (e.k === 'buff') n(e.n, '#ffe3a6', 0.85);
  else if (e.k === 'ctl') n(e.n, '#9fe6ff', 0.95);
  else if (e.k === 'dash' || e.k === 'jump') {
    n(e.n, '#ffe3a6', 0.95);
    arena.effects.push({ k: 'dash', t: arena.time, i: e.i, c: fighterColor(duel.f[e.i]), to: s[e.i][0] });
  }
  if (e.n === 'Ледяная волна' && e.k !== 'ctl')
    arena.effects.push({ k: 'ring', t: arena.time, i: e.i, c: '#9fe6ff' });
}

/* Число урона, вспышка попадания и тряска камеры */
export function showDamage(e, on, h, n) {
  if (e.x === 'dot' || e.n === 'Отражение')
    n(formatFixed(Math.round(e.v)), e.n === 'Яд' ? '#8fe86a' : '#ff9a4d', 0.75);
  else {
    n(formatFixed(Math.round(e.v)) + (e.cr ? '!' : ''), e.cr ? '#ffd75a' : '#fff', e.cr ? 1.5 : 1);
    if (e.bl) arena.numbers.push({ t: arena.time, i: on, s: 'Блок', c: '#a9c4d6', z: 0.7, x: h * 0.16 });
    arena.effects.push({
      k: 'hit',
      t: arena.time,
      i: on,
      c: e.cr ? '#ffd75a' : weaponColor(duel.f[e.i]),
      big: e.cr || e.x === 'big',
    });
    if (!reducedMotion && (e.cr || e.x === 'big'))
      arena.shake = Math.max(arena.shake, e.x === 'big' ? 1 : 0.6);
  }
}
