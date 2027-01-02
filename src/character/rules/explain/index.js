/**
 * explainStat(id): сколько у героя характеристики, что она дает, как растет, из чего сложилась и на каких вещах стоит.
 */
import { SECONDARY } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';
import { explainAttack, explainRate } from './damage.js';
import { explainArmor } from './defense.js';
import { explainForeignStat } from './foreign.js';
import { KINDS, isKindStat } from './groups.js';
import { labelOf } from './labels.js';
import { explainMain } from './main.js';
import { explainPool, explainRegen } from './pools.js';
import { explainSecondary } from './secondary.js';
import { WHAT } from './what.js';
import { hero } from '../../state.js';

export { MAIN_STATS, POOL_STATS, STAT_GROUPS } from './groups.js';

const TOTALS = {
  HP: explainPool,
  MP: explainPool,
  HPR: explainRegen,
  MPR: explainRegen,
  ATKW: explainAttack,
  ATKA: explainAttack,
  ATKM: explainAttack,
  WSP: explainRate,
  PD: explainArmor,
  MD: explainArmor,
};

/**
 * gives - строки [что, сколько дает], steps - расчет по строкам, items - вещи с одинаковой прибавкой.
 * Строки gives, шкала и список мест считаются при чтении: они нужны только открытой подсказке.
 * Код с хвостом, например cr@a, - характеристика вида атаки. Без хвоста берется вид класса героя.
 * ATK - урон: ATK@a и ATKA одно и то же. kind - имя вида, если характеристика у каждого вида своя.
 */
export function explainStat(code) {
  const [stat, cls = hero.cls] = code.split('@'),
    attack = stat === 'ATK',
    id = attack ? stat + cls.toUpperCase() : stat,
    foreign = cls !== hero.cls,
    r =
      foreign && !attack
        ? explainForeignStat(id, cls)
        : (SECONDARY[id] ? explainSecondary : STATS[id] ? explainMain : TOTALS[id])(id),
    empty = !r.items.length && r.empty;
  return {
    id: code.includes('@') ? code : id,
    ...labelOf(id),
    kind: isKindStat(id) ? KINDS[cls] : '',
    foreign,
    value: r.value,
    text: r.text,
    sub: r.sub || '',
    cap: r.cap ?? null,
    over: r.over || 0,
    what: WHAT[id] || SECONDARY[id][3],
    get gives() {
      return r.gives;
    },
    get scale() {
      return r.makeScale ? r.makeScale() : null;
    },
    steps: r.steps,
    notes: r.notes,
    items: r.items,
    get where() {
      return typeof empty === 'function' ? empty() : empty || '';
    },
  };
}
