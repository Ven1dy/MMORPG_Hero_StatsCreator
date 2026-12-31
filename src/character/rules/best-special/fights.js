/**
 * Бои для сравнения особых свойств: герой в своих вещах против воина, лучника и мага в четырех наборах вещей.
 */
import { calcBuild } from '../compare.js';
import { SPECIAL_QUALITY } from '../../data/specials.js';
import { setKinds } from '../../state.js';
import { DEFAULT_COMPANIONS } from '../../../duel/data/companions.js';
import { fight } from '../../../duel/engine/fight.js';
import { makeFighter } from '../../../duel/engine/fighter.js';

/* Наборы вещей противника: [сет или b - вещи с боссов, оружие] */
const GEAR = [
  ['0', 0],
  ['1', 1],
  ['2', 2],
  ['b', 3],
];

export const FOES = ['w', 'a', 'm'];

/* Сборка без выбранных свойств: от нее считается прибавка */
export function bareBuild(build) {
  const b = structuredClone(build);
  delete b.by.sx;
  return b;
}

const fighterOf = build => makeFighter(calcBuild(build), build.by);

/* Участники боев: me - герой без свойств, foes - противники того же уровня. Их качество не ниже Mythic */
export function makeSides(build) {
  const { lv, q } = build,
    foe = cls =>
      GEAR.map(([kind, wp]) =>
        fighterOf({
          cls,
          race: 0,
          lv,
          q: Math.max(q, SPECIAL_QUALITY),
          qs: {},
          by: { k: setKinds({}, kind), wp, co: DEFAULT_COMPANIONS[cls] },
        }),
      );
  return { me: fighterOf(bareBuild(build)), foes: Object.fromEntries(FOES.map(c => [c, foe(c)])) };
}

/* n боев подряд с боя from. sx - свойства героя { id: число }, foe - класс противника,
   k - во сколько раз изменены его урон и здоровье. Возвращает число побед, ничья - половина */
export function playFights({ me, foes }, { sx, foe, k, from, n }) {
  const list = foes[foe],
    hero = { ...me, sx };
  let wins = 0;
  for (let i = from; i < from + n; i++) {
    const d = list[i % list.length],
      { win } = fight(hero, { ...d, hpM: d.hpM * k, atk: d.atk * k }, 1 + i * 7919);
    wins += win < 0 ? 0.5 : 1 - win;
  }
  return wins;
}
