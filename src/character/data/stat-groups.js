/**
 * Группы и подгруппы всех характеристик: одно дерево для панели героя, выбора на вещи, таблиц, сравнения бойцов и мастерской.
 * Сначала виды атаки: у воина, лучника и мага свои урон, крит, скорость и пробивание, подгруппы у них одинаковые. За ними лечение и общее.
 * Строка подгруппы: [имя, коды через пробел]. Коды заглавными буквами - итоги расчета (ATK, PD, HPR), на вещах их нет.
 * Код с хвостом, например cr@a, - шанс крита вида «лучник». Пара «число и процент» стоит рядом: hpf hp, pdf pdp.
 * Урона в секунду, запаса прочности и силы предметов здесь нет: это оценки сборки, а не характеристики персонажа.
 */
import { CLASSES, CLASS_IDS } from './classes.js';
import { CLASS_ONLY } from './slot-choices.js';

/* Вид атаки каждого класса */
export const KINDS = { w: 'ближний бой', a: 'дальний бой', m: 'магия' };

/* Подгруппы вида атаки. Что классу не нужно по CLASS_ONLY, в его вид не попадает */
const KIND_PARTS = [
  ['Урон', 'ATK dmf dmg skd ssk back el dot'],
  ['Крит', 'cr cd cdf exe'],
  ['Скорость', 'WSP as cs cst dbl'],
  ['Точность и пробивание', 'acc pen mpen rng'],
];

const COMMON = [
  [
    'Хиллер: лечение',
    [
      ['Лечение', 'hpo hout hsk pvh'],
      ['Крит', 'hcr hcd'],
      ['Скорость', 'hcs'],
    ],
    'h',
  ],
  [
    'Атака: общее для всех',
    [
      ['Дополнительный урон', 'gd wdx'],
      ['Урон по целям', 'pvp pve boss aoe rad'],
      ['Перезарядка', 'cdr gcd ign'],
      ['Сквозь щит и уклонение', 'foc sbc sbp'],
    ],
  ],
  [
    'Защита',
    [
      ['Физическая защита', 'PD pdf pdp'],
      ['Магическая защита', 'MD mdf mdp'],
      ['От воина: удары вблизи', 'fme rme par pfm'],
      ['От лучника: выстрелы', 'fra rra rpa pfr'],
      ['От мага: заклинания', 'fma rma pfs'],
      ['От стихий', 'rfi ric rli rna rlt rdk'],
      ['От крита', 'res cdres cdrf'],
      ['От любого урона', 'dmr dmrf tgh pvd wdr sie'],
      ['Уклонение, блок и щиты', 'eva blk blp shp thr'],
      ['Угроза', 'thrt thd'],
    ],
  ],
  [
    'Здоровье и мана',
    [
      ['Здоровье', 'hpf hp heal'],
      ['Восстановление здоровья', 'HPR rgn hrg hrc'],
      ['Мана', 'mpf mpp cost'],
      ['Восстановление маны', 'MPR mpr mrg mrc mpc'],
      ['За удар и убийство', 'ls hph hpk mst mpk'],
    ],
  ],
  [
    'Контроль и общее',
    [
      ['Стойкость к контролю', 'stn cfe csl ctr csn cim cip'],
      ['Длительность', 'ctd bfd dbf'],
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

const codes = text => text.split(' ');

const KIND_IDS = new Set(KIND_PARTS.flatMap(x => codes(x[1])));

/* Своя ли характеристика у каждого вида атаки */
export const isKindStat = id => KIND_IDS.has(id);

const isTotal = code => /^[A-Z]+(@|$)/.test(code);

const fits = (c, id) => !(id in CLASS_ONLY) || CLASS_ONLY[id].includes(c);

/* Группа в удобном виде: { name, kind, parts: [{ name, ids }], ids }, ids - все подгруппы подряд. kind: w, a, m, h (лечение) или пусто */
const groupOf = ([name, list, kind = '']) => {
  const parts = list.map(([n, ids]) => ({ name: n, ids: codes(ids) }));
  return { name, kind, parts, ids: parts.flatMap(x => x.ids) };
};

/* Оставить только нужные коды. Пустые группы и подгруппы пропадают */
export const keepCodes = (groups, keep) =>
  groups
    .map(g => {
      const parts = g.parts.map(x => ({ ...x, ids: x.ids.filter(keep) })).filter(x => x.ids.length);
      return { ...g, parts, ids: parts.flatMap(x => x.ids) };
    })
    .filter(g => g.ids.length);

const COMMON_GROUPS = COMMON.map(groupOf);

const capital = s => s[0].toUpperCase() + s.slice(1);

/* Дерево для классов list, каждый код в нем один раз: их виды атаки собраны в одну группу */
export function groupsFor(list, keep = () => true) {
  const one = list.length === 1,
    own = groupOf([
      one ? `${CLASSES[list[0]].n}: ${KINDS[list[0]]}` : capital(list.map(c => KINDS[c]).join(', ')),
      KIND_PARTS,
      one ? list[0] : '',
    ]),
    mine = id => !isKindStat(id) || list.some(c => fits(c, id));
  return keepCodes([own, ...COMMON_GROUPS], id => mine(id) && keep(id));
}

/* Вид атаки отдельной группой, коды с хвостом: cr@w */
const kindGroup = c => {
  const g = groupsFor([c])[0],
    parts = g.parts.map(x => ({ ...x, ids: x.ids.map(id => `${id}@${c}`) }));
  return { ...g, parts, ids: parts.flatMap(x => x.ids) };
};

/* Все строки панели: три вида атаки рядом, лечение и общее */
export const STAT_GROUPS = [...CLASS_IDS.map(kindGroup), ...COMMON_GROUPS];

/* То же, но только то, что бывает на вещах */
export const SPLIT_GROUPS = keepCodes(STAT_GROUPS, id => !isTotal(id));

/* Каждая характеристика вещей ровно один раз */
export const SECONDARY_GROUPS = groupsFor(CLASS_IDS, id => !isTotal(id));

/* То, что бывает на вещах класса c */
export const classGroups = c => groupsFor([c], id => !isTotal(id));
