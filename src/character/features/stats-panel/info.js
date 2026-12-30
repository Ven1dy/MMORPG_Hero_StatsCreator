/**
 * Пояснение к характеристике: что делает и откуда набралась.
 */
import { CLASSES } from '../../data/classes.js';
import { GAME } from '../../data/game.js';
import { SECONDARY, unitOf } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { formatFixed, formatNumber } from '../../../core/text.js';

export function statInfo(id) {
  const src = totals.src[id === 'ATK' ? 'atk' : id === 'PD' ? 'pd' : id === 'MD' ? 'md' : id] || [],
    X = CLASSES[hero.cls],
    m = STATS[X.main];
  if (STATS[id]) {
    const own = id in X.s;
    return [
      STATS[id].n,
      own
        ? `${STATS[id].d} Одно очко: ${STATS[id].one}.`
        : `Классу «${X.n}» не нужен: он не растет с уровнем и не бывает на его вещах.`,
      own
        ? [
            ['С уровня и расы', totals.lv[id]],
            ['Со шмота', totals.gear[id]],
          ]
        : [],
      '',
    ];
  }
  if (id === 'HP')
    return [
      'Здоровье',
      `${totals.t.vit} живучести по ${formatNumber(GAME.HPV)} здоровья${totals.sum('hpf') ? `, плюс ${formatFixed(totals.sum('hpf'))} прямо с вещей` : ''}.${totals.sum('hp') ? ` Сет добавляет ${totals.sum('hp')}%.` : ''}`,
      [],
      '',
    ];
  if (id === 'MP')
    return [
      'Мана',
      `${totals.t.spi} духа по ${formatNumber(GAME.MPS)} маны${totals.sum('mpf') ? `, плюс ${formatFixed(totals.sum('mpf'))} прямо с вещей` : ''}.${totals.sum('mp') ? ` Сет добавляет ${totals.sum('mp')}%.` : ''}`,
      [],
      '',
    ];
  if (id === 'ATK')
    return [
      X.atk,
      `Урон оружия плюс ${m.n.toLowerCase()}, по единице за очко.${totals.sum('dmg') ? ` Раса добавляет ${totals.sum('dmg')}%.` : ''}`,
      [
        ['Оружие', totals.sum('atk')],
        [m.n, totals.t[X.main]],
        ['Прибавки на вещах', totals.sum('dmf')],
      ].filter(x => x[1]),
      '',
    ];
  if (id === 'PD' || id === 'MD')
    return [
      id === 'PD' ? 'Физическая защита' : 'Магическая защита',
      `Снижает ${id === 'PD' ? 'физический' : 'магический'} урон на ${formatNumber(id === 'PD' ? totals.pdr : totals.mdr)}% от врага твоего уровня.`,
      src,
      '',
    ];
  const b = totals.v[id] - totals.sum(id);
  return [SECONDARY[id][0], SECONDARY[id][3] + (b ? ` База: ${formatNumber(b)}%.` : ''), src, unitOf(id)];
}
