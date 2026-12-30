/**
 * Объяснение урона: три вида урона, атак в секунду, урон в секунду.
 */
import { CLASSES } from '../../data/classes.js';
import { STATS } from '../../data/stats.js';
import { RANGE_FACTOR } from '../calc.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonus, decimal, formatFixed, ledger, percentText } from './format.js';
import { explainForeignAttack } from './foreign.js';
import { playerShare } from './limits.js';
import { knobAdd, levelNote } from './main.js';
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
        { label: 'Урон оружия', note: '', add: totals.sum('atk') },
        { label: 'Урон прямо на вещах', note: placesOf('dmf'), add: fromItems('dmf') },
        ...extrasOf('dmf'),
        ...percentAdds('dmg', base),
        knobAdd('dmg', base * bonus(totals.sum('dmg'))),
      ],
      v,
    ),
    notes: brokenNote([stat, 'atk', 'dmf']),
    items: groupItems([[stat, 1, name.toLowerCase()], ['atk', 1, 'урон оружия'], ['dmf', 1, 'прямой урон']]),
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

/* Та же грубая оценка, что dps в calc.js: каждый множитель показан прибавкой к накопленному урону */
export function explainDps() {
  const v = totals.v,
    cr = Math.min(100, v.cr),
    crit = 1 + (cr / 100) * (v.cd / 100 - 1) * bonus(v.exe),
    adds = [{ label: 'Урон героя', note: '1 атака в секунду', add: totals.atk }],
    sum = () => adds.reduce((a, x) => a + x.add, 0),
    times = (label, note, k) => adds.push({ label, note, add: sum() * (k - 1) });
  times('Урон стихиями', `+${percentText(v.el)}`, bonus(v.el));
  adds.push({ label: 'Глобальный урон', note: '', add: totals.sum('gd') });
  adds.push(speedAdd(sum()));
  times('Криты', `шанс ${percentText(cr)}, сила ${percentText(v.cd)}`, crit);
  times('Двойной удар', `+${percentText(v.dbl)}`, bonus(v.dbl));
  times('Поправка на дистанцию', `× ${decimal(RANGE_FACTOR[hero.cls][0])}`, RANGE_FACTOR[hero.cls][0]);
  return {
    value: totals.dps,
    text: formatFixed(totals.dps),
    gives: [['За минуту', `${formatFixed(totals.dps * 60)} урона`], ...byPlayer(totals.dps)],
    makeScale: () => levelScale(R => R.dps, totals.dps, [['Урон в с', R => formatFixed(R.dps)]]),
    steps: ledger(adds, totals.dps),
    notes: ['Частота оружия не учтена: чем чаще оно бьет, тем меньше урон одного удара.'],
    items: [],
  };
}
