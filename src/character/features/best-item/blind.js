/**
 * Вещи, чью особенность оценка не считает: именное оружие и вещи с боссов. Прирост у них не показывается как ноль.
 */
import { BOSS_ITEMS } from '../../data/boss-items.js';
import { ENDGAME_QUALITY, MAX_LEVEL } from '../../data/game.js';
import { QUALITY } from '../../data/quality.js';
import { WEAPONS } from '../../data/weapons.js';
import { gainFrom, withKind } from '../../rules/best/single.js';

/* Чего не хватает вещи слота, чтобы надеть именную; пусто - можно */
export function lockOf({ build, q }, slot) {
  const need = [];
  if (build.lv < MAX_LEVEL) need.push(`${MAX_LEVEL} уровень`);
  if (q[slot] < ENDGAME_QUALITY) need.push(`качество ${QUALITY[ENDGAME_QUALITY][0]}`);
  return need.join(' и ');
}

/* Огненный посох и шлем мага считает power, см. isCounted в rules/best/effects.js */
const isBlind = (model, slot, i) =>
  model.c !== 'm' || (slot === 'weapon' ? i !== 2 : slot !== 'head' || ![2, -1].includes(model.start.wp));

/* [{ type, slot, to, name, text, lock, gain }]. gain - прирост только от чисел вещи, без особенности */
export function blindItems(model) {
  const { c, start } = model,
    list = [
      ...WEAPONS[c].map((x, i) => ({ type: 'wp', slot: 'weapon', to: i, name: x[0], text: x[3], worn: start.wp === i })),
      ...Object.entries(BOSS_ITEMS[c]).map(([slot, x]) => ({
        type: 'k',
        slot,
        to: 'b',
        name: x[0],
        text: x[2],
        worn: start.k[slot] === 'b',
      })),
    ];
  return list
    .map(x => ({ ...x, lock: lockOf(model, x.slot) }))
    .filter(x => (x.lock || !x.worn) && isBlind(model, x.slot, x.to))
    .map(x => {
      if (x.lock) return x;
      const choice = withKind(start, x.type, x.slot, x.to);
      return { ...x, choice, gain: gainFrom(model.before, model.power(model.sums(choice), choice)) };
    });
}
