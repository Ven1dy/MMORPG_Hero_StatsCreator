/**
 * Объяснение характеристик чужого вида атаки: силы, ловкости, интеллекта, урона, крита, скорости.
 * У героя там 0 или база, а пример показан на герое того класса, чья это характеристика.
 */
import { CLASSES, CLASS_IDS } from '../../data/classes.js';
import { isPlanned } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';
import { secondaryBase } from '../calc.js';
import { hero, slotQuality } from '../../state.js';
import { KINDS } from './groups.js';
import { amount, bonus, decimal, formatFixed } from './format.js';
import { heroAt, levelScale } from './scale.js';
import { OF_CLASS, whereOfClass } from './where.js';

const lower = s => s.toLowerCase();

/* Герой другого класса: тот же уровень и то же качество вещей */
function ownerOf(stat) {
  const cls = CLASS_IDS.find(c => CLASSES[c].main === stat);
  return { cls, X: CLASSES[cls], who: OF_CLASS[cls], R: heroAt(hero.lv, slotQuality, cls) };
}

const perPoint = ({ X, R }) => decimal(bonus(R.sum('dmg')) * (X.k.dmg / 100), 2);

/* Честная пометка: число на вещи есть, а бой его еще не читает */
export const PLANNED_NOTE = 'Пока только число: бой и оценка силы его не считают.';

const zero = { value: 0, text: '0', steps: [], items: [] };

/* Вид урона чужого класса. stat - характеристика, от которой он растет */
export function explainForeignAttack(stat) {
  const own = ownerOf(stat),
    { cls, X, who, R } = own,
    mine = CLASSES[hero.cls],
    weapon = lower(X.names.weapon[0]),
    more = R.sum('dmf'),
    percent = R.sum('dmg');
  return {
    ...zero,
    gives: [
      [`1 очко ${STATS[stat].g}`, `+${perPoint(own)} урона у ${who}`],
      [`У ${who}`, `${formatFixed(R.atk)} урона на ${hero.lv} уровне с вещами того же качества`],
    ],
    makeScale: () => levelScale(H => H.atk, R.atk, [['Урон', H => formatFixed(H.atk)]], cls),
    notes: [
      `Расчет: ${lower(STATS[stat].n)} ${formatFixed(R.t[stat])} + ${weapon} ${formatFixed(R.sum('atk'))}${more ? ` + прибавка к урону ${formatFixed(more)}` : ''}${
        percent ? `, затем +${decimal(percent)}%` : ''
      }${X.k.dmg === 100 ? '' : `, баланс класса × ${decimal(X.k.dmg / 100)}`}. Потом урон уменьшает защита врага.`,
      `${mine.n} бьет иначе, поэтому здесь 0. Его урон: "${mine.atk}".`,
    ],
    empty: `Только у ${who}: ${weapon}, ${lower(STATS[stat].n)} с уровня и вещей, прибавка к урону на вещах.`,
  };
}

/* Основная характеристика чужого класса */
export function explainForeignMain(stat) {
  const own = ownerOf(stat),
    { cls, X, who, R } = own,
    mine = CLASSES[hero.cls];
  return {
    ...zero,
    gives: [
      ['1 очко', `+${perPoint(own)} к характеристике "${X.atk}" у ${who}`],
      [`У ${who}`, `${formatFixed(R.t[stat])} на ${hero.lv} уровне с вещами того же качества`],
    ],
    makeScale: () =>
      levelScale(H => H.t[stat], R.t[stat], [[STATS[stat].n, H => formatFixed(H.t[stat])], ['Урон', H => formatFixed(H.atk)]], cls),
    notes: [`${mine.n} эту характеристику не получает, поэтому здесь 0. Его урон растет от ${STATS[mine.main].g}.`],
    empty: `Только у ${who}: растет с уровнем и бывает на вещах.`,
  };
}

/* Атак в секунду у героя R */
const rateOf = R => ((R.src.wsp?.[0]?.[1] || 1) * R.v[R.c === 'm' ? 'cs' : 'as']) / 100;

/* Крит, скорость и остальное у чужого вида атаки: вещи героя его не растят, остается база. Пример считается при чтении */
export function explainForeignStat(id, cls) {
  const who = OF_CLASS[cls],
    rate = id === 'WSP',
    v = rate ? 0 : secondaryBase(cls, id),
    say = x => (rate ? decimal(x, 2) : amount(id, x));
  return {
    ...zero,
    value: v,
    text: say(v),
    get gives() {
      const R = heroAt(hero.lv, slotQuality, cls);
      return [[`У ${who}`, `${say(rate ? rateOf(R) : R.v[id])} на ${hero.lv} уровне с вещами того же качества`]];
    },
    notes: [
      ...(isPlanned(id) ? [PLANNED_NOTE] : []),
      `Вид атаки ${OF_CLASS[hero.cls]} - ${KINDS[hero.cls]}, его вещи усиливают только свой вид.${v ? ` Здесь база ${who}.` : ''}`,
    ],
    empty: () => (rate ? '' : whereOfClass(id, cls)),
  };
}
