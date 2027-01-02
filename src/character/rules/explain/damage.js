/**
 * Объяснение урона: три вида урона, атак в секунду.
 */
import { CLASSES } from '../../data/classes.js';
import { STATS } from '../../data/stats.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonus, decimal, formatFixed, ledger, percentText } from './format.js';
import { explainForeignAttack } from './foreign.js';
import { playerShare } from './limits.js';
import { knobAdd, levelNote, sharedAdd, sharedPart } from './main.js';
import { levelScale } from './scale.js';
import { brokenNote, extrasOf, fromItems, groupItems, itemIn, itemsWith, percentAdds, placesOf } from './sources.js';

/* Вид урона -> основная характеристика */
const KINDS = { ATKW: 'str', ATKA: 'agi', ATKM: 'int' };

const byPlayer = v =>
  playerShare() === 100
    ? []
    : [['По игроку', `${formatFixed((v * playerShare()) / 100)} до его защиты, проходит ${percentText(playerShare())}`]];

export function explainAttack(id) {
  const stat = KINDS[id],
    X = CLASSES[hero.cls];
  if (X.main !== stat) return explainForeignAttack(stat);
  const v = totals.atk,
    name = STATS[stat].n,
    base = totals.t[stat] + totals.sum('atk') + totals.sum('dmf');
  return {
    value: v,
    text: formatFixed(v),
    gives: [[`1 очко ${STATS[stat].g}`, `+${decimal(bonus(totals.sum('dmg')) * (X.k.dmg / 100), 2)} урона`], ...byPlayer(v)],
    makeScale: () => levelScale(R => R.atk, v, [['Урон', R => formatFixed(R.atk)]]),
    steps: ledger(
      [
        { label: `${name} с уровня и расы`, note: levelNote(stat), add: totals.lv[stat] },
        { label: `${name} с вещей`, note: itemsWith(stat), add: totals.gear[stat] },
        sharedAdd(stat),
        { label: 'Урон оружия', note: '', add: totals.sum('atk') },
        { label: 'Урон прямо на вещах', note: placesOf('dmf'), add: fromItems('dmf') },
        ...extrasOf('dmf'),
        ...percentAdds('dmg', base),
        knobAdd('dmg', base * bonus(totals.sum('dmg'))),
      ],
      v,
    ),
    notes: brokenNote([stat, 'atk', 'dmf', 'all', 'alp']),
    items: groupItems([[stat, 1, name.toLowerCase()], ...sharedPart(), ['atk', 1, 'урон оружия'], ['dmf', 1, 'прямой урон']]),
  };
}

/* Какая скорость действует у класса героя */
const speedOf = () => (hero.cls === 'm' ? ['cs', 'Скорость заклинаний'] : ['as', 'Скорость атаки']);

const speedAdd = base => {
  const [id, label] = speedOf(),
    more = totals.v[id] - 100;
  return { label, note: `${more < 0 ? '' : '+'}${percentText(more)}`, add: (base * more) / 100 };
};

/* Частота атак. Без оружия расчет боя считает один удар в секунду */
export function explainRate() {
  const src = totals.src.wsp?.[0],
    base = src ? src[1] : 1,
    v = (base * totals.v[speedOf()[0]]) / 100;
  return {
    value: v,
    text: decimal(v, 2),
    gives: [['Одна атака', `каждые ${decimal(1 / v, 2)} с`]],
    steps: ledger(
      [{ label: src ? 'Частота оружия' : 'Без оружия', note: src ? itemIn(src[2]).n : 'оружие сломано', add: base }, speedAdd(base)],
      v,
      { digits: 2 },
    ),
    notes: brokenNote(['wsp']),
    items: [],
  };
}
