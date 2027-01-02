/**
 * Все характеристики героя по группам: порядок строк на экране.
 * Доп. характеристика, которой нет в раскладке, сама попадает в группу по SECONDARY_GROUPS.
 */
import { SECONDARY, SECONDARY_GROUPS } from '../../data/secondary.js';

export const MAIN_STATS = ['str', 'agi', 'int', 'vit', 'spi'];

export const POOL_STATS = ['HP', 'MP'];

/* Итоги расчета пишутся заглавными буквами, остальное ключи SECONDARY: HP это здоровье, hp - процент к нему */
const LAYOUT = [
  ['Урон', 'ATKW ATKA ATKM WSP DPS dmf gd el pvp pve boss back aoe dot skd ssk wdx'],
  ['Скорость и точность', 'as cs acc rng cdr ign cost foc gcd cst'],
  ['Криты и пробивание', 'cr cd exe dbl pen mpen sbc sbp'],
  ['Защита', 'PD MD EHP eva par blk blp res cdres tgh thr shp stn thrt thd rpa pdp mdp dmr pvd rme rra rma sie'],
  ['Поглощение урона', 'fme fra fma pfm pfr pfs wdr'],
  ['Здоровье и мана', 'HPR MPR hpf mpf hp rgn mpr heal hout ls mst hph hpk mpk mpp hrg hrc mrg mrc mpc'],
  ['Лечение', 'hpo hsk hcr hcd pvh'],
  ['Сопротивления', 'rfi ric rli rna rlt rdk'],
  ['Стойкость к видам контроля', 'cfe csl ctr csn cim cip'],
  ['Полезные', 'POW ms mnt luck xp ctd bfd dbf rad all alp'],
  ['Путешествия', 'swm uws brt gls lad fal det agr'],
  ['Ремесло и добыча', 'gol xpl cra crs voc hon hlo dur'],
];

const SPARE_GROUP = 'Полезные';

/* группа в данных -> группа на экране; одинаковые имена писать не нужно */
const GROUP_FOR = { Атака: 'Урон' };

const isTotal = id => id === id.toUpperCase();

function buildGroups() {
  const groups = LAYOUT.map(([name, ids]) => ({
      name,
      ids: ids.split(' ').filter(id => isTotal(id) || SECONDARY[id]),
    })),
    placed = new Set(groups.flatMap(g => g.ids)),
    find = name => groups.find(g => g.name === name);
  for (const id in SECONDARY) {
    if (placed.has(id)) continue;
    const from = SECONDARY_GROUPS.find(g => g[1].split(' ').includes(id))?.[0];
    (find(GROUP_FOR[from] || from) || find(SPARE_GROUP)).ids.push(id);
  }
  return groups;
}

export const STAT_GROUPS = buildGroups();
