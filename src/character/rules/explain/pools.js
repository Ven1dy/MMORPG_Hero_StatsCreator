/**
 * Объяснение здоровья, маны и их восстановления раз в несколько секунд.
 */
import { GAME, REGEN_TICK } from '../../data/game.js';
import { STATS } from '../../data/stats.js';
import { totals } from '../../totals.js';
import { bonus, decimal, formatFixed, formatNumber, ledger, percentText, short } from './format.js';
import { GIVES, knobAdd, pointsGive, sharedAdd, sharedPart } from './main.js';
import { levelScale } from './scale.js';
import { brokenNote, extrasOf, fromItems, groupItems, percentAdds, placesOf } from './sources.js';

/* [итог, восстановление, имя, основная характеристика, ее «чего», прибавка, прибавка в процентах, ручка баланса] */
const POOLS = {
  HP: ['hp', 'hpr', 'Здоровье', 'vit', 'живучести', 'hpf', 'hp', 'hp'],
  MP: ['mp', 'mpr', 'Мана', 'spi', 'духа', 'mpf', 'mpp', null],
};

const fullTime = rate => `${formatNumber((REGEN_TICK * 100) / rate / 60)} мин`;

/* Здоровье и мана */
export function explainPool(id) {
  const [key, rate, name, stat, word, flat, up, k] = POOLS[id],
    v = totals[key],
    per = GIVES[stat][1](),
    back = R => (R[key] * R[rate]) / 100,
    base = totals.t[stat] * per + totals.sum(flat),
    lasts = p => formatFixed(v / (1 - p / 100)),
    points = (label, n) => ({ label, note: `${formatFixed(n)} × ${formatNumber(per)}`, add: n * per });
  return {
    value: v,
    text: formatFixed(v),
    sub: v ? `+${short(back(totals))} каждые ${REGEN_TICK} с` : '',
    gives: [
      [`1 очко ${word}`, pointsGive(stat, 1)],
      ...(v && id === 'HP' ? [['Выдержит', `${lasts(totals.pdr)} физического урона или ${lasts(totals.mdr)} магического`]] : []),
      ...(v ? [['Полный запас', `восстановится с нуля за ${fullTime(totals[rate])}`]] : []),
    ],
    makeScale: () => levelScale(R => R[key], v, [[name, R => formatFixed(R[key])], [`За ${REGEN_TICK} с`, R => short(back(R))]]),
    steps: ledger(
      [
        points(`${STATS[stat].n} с уровня и расы`, totals.lv[stat] || 0),
        points(`${STATS[stat].n} с вещей`, totals.gear[stat]),
        sharedAdd(stat, per),
        { label: `${name} прямо на вещах`, note: placesOf(flat), add: fromItems(flat) },
        ...extrasOf(flat),
        ...percentAdds(up, base),
        knobAdd(k, base * bonus(totals.sum(up))),
      ],
      v,
    ),
    notes: brokenNote([stat, flat, 'all', 'alp']),
    items: groupItems([[stat, per, STATS[stat].n.toLowerCase()], ...sharedPart(per), [flat, 1, name.toLowerCase()]]),
  };
}

/* Сколько здоровья или маны возвращается за одно восстановление */
export function explainRegen(id) {
  const [key, rate, name] = POOLS[id === 'HPR' ? 'HP' : 'MP'],
    pool = totals[key],
    v = (pool * totals[rate]) / 100,
    ticks = (GAME.FULL * 60) / REGEN_TICK,
    heal = (id === 'HPR' && totals.v.heal) || 0;
  return {
    value: v,
    text: short(v),
    sub: v ? `${percentText((v / pool) * 100)} запаса` : '',
    gives: v
      ? [
          ['Полный запас', `восстановится с нуля за ${fullTime(totals[rate])}`],
          ...(heal ? [['В бою', `${short(v * bonus(heal))}: сила лечения +${percentText(heal)}`]] : []),
        ]
      : [],
    steps: ledger(
      [
        { label: 'Базовая порция', note: `${name.toLowerCase()} ${formatFixed(pool)} / ${decimal(ticks)}`, add: pool / ticks },
        ...(id === 'HPR' ? ['rgn'] : ['rgn', 'mpr']).flatMap(x => percentAdds(x, pool / ticks)),
      ],
      v,
      { digits: v < 1 ? 2 : 1 },
    ),
    notes: [
      `Без прибавок весь запас возвращается за ${decimal(GAME.FULL)} мин, это ${decimal(ticks)} порций по ${REGEN_TICK} с. Время одно у всех классов: чем больше запас, тем больше порция.`,
      'Ускорить восстановление может только бижутерия.',
      ...(id === 'HPR' ? ['В бою это почти ничего не дает: там лечат вампиризм, умения и зелья.'] : []),
      ...brokenNote(id === 'HPR' ? ['rgn'] : ['rgn', 'mpr']),
    ],
    items: [],
  };
}
