/**
 * Журнал боя -> числа и вспышки на экране.
 */
import { reducedMotion } from '../../../core/motion.js';
import { formatFixed } from '../../../core/text.js';
import { arena } from './arena-state.js';
import { duel } from '../../state.js';
import { fighterColor, weaponColor } from '../../ui/look.js';

/* Новые записи журнала превращаются в числа и вспышки. s - места бойцов */
export function playEvents(s) {
  while (arena.shownEvents < arena.fight.log.length && arena.fight.log[arena.shownEvents].t <= arena.time)
    showEvent(arena.fight.log[arena.shownEvents++], s);
}

/* Надписи одного бойца, появившиеся почти вместе, встают строками друг над другом, не больше трех */
function addNumber(i, s, c, z, x) {
  const t = arena.time,
    row = arena.numbers.filter(o => o.i === i && t - o.t < 0.35).length % 3;
  arena.numbers.push({ t, i, s, c, z, x, row });
}

export function showEvent(e, s) {
  const v = 1 - e.i,
    on = e.k === 'heal' || e.k === 'buff' || e.k === 'jump' || e.k === 'dash' ? e.i : v,
    n = (t, c, z = 1) => addNumber(on, t, c, z, (Math.random() - 0.5) * 0.24);
  if (e.k === 'dmg' || e.k === 'dot') showDamage(e, on, n);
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
export function showDamage(e, on, n) {
  if (e.k === 'dot' || e.x === 'dot' || e.n === 'Отражение')
    n(formatFixed(Math.round(e.v)), e.n === 'Яд' ? '#8fe86a' : '#ff9a4d', 0.75);
  else {
    n(formatFixed(Math.round(e.v)) + (e.cr ? '!' : ''), e.cr ? '#ffd75a' : '#fff', e.cr ? 1.5 : 1);
    if (e.bl) addNumber(on, 'Блок', '#a9c4d6', 0.7, 0.1);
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
