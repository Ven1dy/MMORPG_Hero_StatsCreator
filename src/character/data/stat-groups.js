/**
 * Группы и подгруппы всех характеристик: одно дерево для панели героя, выбора на вещи, таблиц, сравнения бойцов и мастерской.
 * Строка подгруппы: [имя, коды через пробел]. Каждая доп. характеристика стоит в дереве ровно один раз, это проверяет тест.
 * Коды заглавными буквами - итоги расчета (ATKW, PD, HPR), на вещах их нет. Пара «число и процент» стоит рядом: hpf hp, pdf pdp.
 * Урона в секунду, запаса прочности и силы предметов здесь нет: это оценки сборки, а не характеристики персонажа.
 */

export const STAT_TREE = [
  [
    'Атака',
    [
      ['Урон', 'ATKW ATKA ATKM dmf dmg gd wdx'],
      ['Критический урон', 'cr cd cdf exe dbl'],
      ['Урон по целям', 'pvp pve boss back aoe'],
      ['Умения и стихии', 'skd ssk el dot'],
      ['Скорость и перезарядка', 'WSP as cs cdr gcd ign'],
      ['Точность и пробивание', 'acc foc pen mpen sbc sbp rng'],
    ],
  ],
  [
    'Защита',
    [
      ['Физическая защита', 'PD pdf pdp'],
      ['Магическая защита', 'MD mdf mdp'],
      ['Защита от критического урона', 'res cdres cdrf'],
      ['Снижение урона', 'dmr dmrf tgh pvd rme rra rma sie'],
      ['Поглощение по видам удара', 'fme fra fma pfm pfr pfs wdr'],
      ['Уклонение, блок и щиты', 'eva par rpa blk blp shp thr'],
      ['Сопротивления стихиям', 'rfi ric rli rna rlt rdk'],
      ['Угроза', 'thrt thd'],
    ],
  ],
  [
    'Здоровье и мана',
    [
      ['Запас здоровья', 'hpf hp'],
      ['Запас маны', 'mpf mpp cost'],
      ['Восстановление', 'HPR MPR rgn mpr hrg hrc mrg mrc mpc'],
      ['За удар и убийство', 'ls hph hpk mst mpk'],
      ['Лечение', 'heal hout hpo hsk hcr hcd pvh'],
    ],
  ],
  [
    'Контроль и общее',
    [
      ['Стойкость к контролю', 'stn cfe csl ctr csn cim cip'],
      ['Длительность и радиус', 'ctd bfd dbf rad cst'],
      ['Герой целиком', 'all alp'],
    ],
  ],
  [
    'Мир и ремесло',
    [
      ['Передвижение', 'ms mnt swm uws gls lad'],
      ['Выживание и разведка', 'brt fal det agr dur'],
      ['Добыча и опыт', 'luck gol xp xpl'],
      ['Ремесло и честь', 'cra crs voc hon hlo'],
    ],
  ],
];

const isTotal = id => id === id.toUpperCase();

/* Дерево в удобном виде: [{ name, ids, parts: [{ name, ids }] }], ids группы - все ее подгруппы подряд. keep(код) - оставить ли его */
export const groupsWith = keep =>
  STAT_TREE.map(([name, list]) => {
    const parts = list.map(([n, ids]) => ({ name: n, ids: ids.split(' ').filter(keep) })).filter(x => x.ids.length);
    return { name, parts, ids: parts.flatMap(x => x.ids) };
  }).filter(g => g.ids.length);

/* Все строки панели: итоги и доп. характеристики */
export const STAT_GROUPS = groupsWith(() => true);

/* Только то, что бывает на вещах */
export const SECONDARY_GROUPS = groupsWith(id => !isTotal(id));
