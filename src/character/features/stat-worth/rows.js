/**
 * Строки вкладки «Что выгоднее усилить»: какие характеристики считать и что оценка не видит.
 */
import { CLASSES } from '../../data/classes.js';
import { SECONDARY, isFlat, isPlanned, unitOf } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';
import { choicesFor } from '../../rules/props.js';
import { secondaryValue } from '../../rules/quality.js';
import { atLimit, gainOf } from '../../rules/worth.js';
import { hero, slotsFor } from '../../state.js';
import { totals } from '../../totals.js';

/* Чего оценка не знает: в ней нет бега, маны, толпы, контроля и добычи */
const NOT_COUNTED = 'mpf mpp mpr mst cost mpk hpk ms mnt luck xp rng back aoe dot stn ctd bfd shp thrt'.split(' ');

/* Что не работает против этой цели */
const NOT_FOR = { player: ['pve', 'boss', 'pfm', 'pfr', 'pfs'], mob: ['pvp', 'boss', 'tgh', 'sbc'], boss: ['pvp', 'tgh', 'sbc'] };

/* Основные характеристики сравниваются по столько очков */
export const MAIN_POINTS = 10;

/* Строка доп. характеристики появляется на вещи с Uncommon */
export const lineQuality = () => Math.max(2, hero.q);

/* Прибавка для столбца «за очко»: 1% или 10 единиц */
export const pointSize = id => (isFlat(id) ? 10 : 1);

const available = c => {
  const own = new Set(slotsFor(c).flatMap(s => choicesFor(c, s)));
  return Object.keys(SECONDARY).filter(id => own.has(id) && !isPlanned(id));
};

/* Обход щита виден только у воина: цель оценки - такой же герой, а щит есть лишь у него */
const noShield = id => id === 'sbc' && hero.cls !== 'w';

const isCounted = (id, target) => !noShield(id) && !NOT_COUNTED.includes(id) && !NOT_FOR[target].includes(id);

export function worthRows(target, by) {
  const c = hero.cls;
  return available(c)
    .filter(id => isCounted(id, target))
    .map(id => {
      const size = secondaryValue(id, hero.lv, lineQuality());
      return {
        id,
        name: SECONDARY[id][0],
        icon: SECONDARY[id][2],
        size,
        unit: unitOf(id),
        line: gainOf(totals, id, size, target),
        point: gainOf(totals, id, pointSize(id), target),
        limit: atLimit(totals, id, target),
      };
    })
    .sort((a, b) => b.line[by] - a.line[by] || b.line.all - a.line.all);
}

/* Пять основных: чужие классу остаются без числа */
export const mainRows = target =>
  Object.keys(STATS).map(id => {
    const s = STATS[id],
      own = id in CLASSES[hero.cls].s;
    return {
      id,
      name: s.n,
      icon: s.i,
      color: s.c,
      gain: own ? gainOf(totals, id, MAIN_POINTS, target) : null,
      note: own ? '' : 'Этому классу не нужна',
    };
  });

export const leftOut = target =>
  available(hero.cls)
    .filter(id => !isCounted(id, target))
    .map(id => [id, SECONDARY[id][0]]);
