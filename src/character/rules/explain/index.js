/**
 * explainStat(id): сколько у героя характеристики, что она дает, как растет, из чего сложилась и на каких вещах стоит.
 */
import { SECONDARY } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';
import { explainAttack, explainDps, explainRate } from './damage.js';
import { explainArmor, explainPower, explainToughness } from './defense.js';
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
  DPS: explainDps,
  PD: explainArmor,
  MD: explainArmor,
  EHP: explainToughness,
  POW: explainPower,
};

/**
 * gives - строки [что, сколько дает], steps - расчет по строкам, items - вещи с одинаковой прибавкой.
 * Шкала, пояснение и список мест считаются при чтении: они нужны только открытой подсказке.
 * ATK - урон героя без уточнения вида: показываем вид его класса.
 */
export function explainStat(code) {
  const id = code === 'ATK' ? code + hero.cls.toUpperCase() : code,
    r = (SECONDARY[id] ? explainSecondary : STATS[id] ? explainMain : TOTALS[id])(id),
    empty = !r.items.length && r.empty;
  return {
    id,
    ...labelOf(id),
    value: r.value,
    text: r.text,
    sub: r.sub || '',
    cap: r.cap ?? null,
    over: r.over || 0,
    what: WHAT[id] || SECONDARY[id][3],
    gives: r.gives,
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
