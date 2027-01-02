/**
 * Виды вещей. Новые добавляются только в конец: сохранения помнят номер вида.
 */
import { MOUNT, PET, SPIRIT } from './hero-models.js';

/* Виды вещей. k - семейство (0 оружие, 1 броня, 2 украшения, 3 особые), s - слот, g - род имени,
   i - иконка rpg-awesome, p - рисунок слота, v - свой рисунок, art - имя рисунка в img/gear/icon */
export const ITEMS = [
  { k: 0, s: 'weapon', n: 'меч', g: 0, i: 'broadsword', d: 'sword' },
  { k: 0, s: 'weapon', n: 'топор', g: 0, i: 'battered-axe', d: 'axe' },
  { k: 0, s: 'weapon', n: 'посох', g: 0, i: 'crystal-wand', d: 'staff', h2: 1, m: 1.5 },
  { k: 0, s: 'weapon', n: 'кинжал', g: 0, i: 'bowie-knife', d: 'sword' },
  { k: 0, s: 'weapon', n: 'арбалет', g: 0, i: 'crossbow', d: 'bow', h2: 1, m: 1.5 },
  { k: 1, s: 'head', n: 'шлем', g: 0, i: 'knight-helmet', p: 'helmet' },
  { k: 1, s: 'chest', n: 'кираса', g: 1, i: 'vest', p: 'body' },
  { k: 1, s: 'off', n: 'щит', g: 0, i: 'heavy-shield', p: 'shield' },
  {
    k: 1,
    s: 'hands',
    n: 'перчатки',
    g: 3,
    p: 'gloves',
    v: '<path d="M20 60V42L10 32q-4-5 1-8 4-2 8 3l5 5V12q0-5 4-5t4 5v14h1V8q0-5 4.500-5T42 8v18h1V12q0-4 4-4t4 4v28q0 8-7 14v6zM22 48h22v4H22z" fill-rule="evenodd"/>',
  },
  {
    k: 1,
    s: 'feet',
    n: 'сапоги',
    g: 3,
    p: 'boots',
    v: '<path d="M18 4h22v8H18zM19 15h20v19q2 7 12 10 9 3 9 12H19zM19 58h41v4H19z"/>',
  },
  {
    k: 2,
    s: 'ring',
    n: 'кольцо',
    g: 2,
    p: 'ring',
    v: '<path d="M32 22a20 20 0 1 0 .1 0zM32 29a13 13 0 1 1-.1 0z" fill-rule="evenodd"/><path d="M22 3h20l7 9-17 15L15 12z"/>',
  },
  { k: 2, s: 'neck', n: 'амулет', g: 0, i: 'gem-pendant', p: 'necklace' },
  {
    k: 0,
    s: 'weapon',
    n: 'лук',
    g: 0,
    d: 'bow',
    h2: 1,
    m: 1.5,
    v: '<path d="M14 4q40 6 46 46l-6 2Q48 16 12 10z"/><path d="M13 6l43 45-2 2L11 8z"/><path d="M6 58l28-28 4 4-28 28zM40 14l12-3-3 12z"/><path d="M4 50l10 10-9 2z"/>',
  },
  { k: 0, s: 'weapon', n: 'жезл', g: 0, i: 'fairy-wand', d: 'mace' },
  {
    k: 2,
    s: 'ear',
    n: 'серьга',
    g: 1,
    p: 'earring',
    v: '<path d="M17 4a9 9 0 1 1-.1 0zM17 9a4 4 0 1 0 .1 0zM47 4a9 9 0 1 1-.1 0zM47 9a4 4 0 1 0 .1 0z" fill-rule="evenodd"/><path d="M17 25l10 16-10 19L7 41zM47 25l10 16-10 19-10-19z"/>',
  },
];

/* виды вещей из Classic Idle. b - ветка оружейника, h2 - двуручное, d - чем рисуется в руке, p - рисунок слота, m - вес в силе.
   Новые виды только в конец: сохранения помнят номер вида */
ITEMS.push(
  ...[
    ['сабля', 1, 'croc-sword', 0, 0, 'sword'],
    ['рапира', 1, 'sword', 0, 0, 'sword'],
    ['молот', 0, 'flat-hammer', 0, 0, 'mace'],
    ['булава', 1, 'spiked-mace', 0, 0, 'mace'],
    ['коса', 1, 'scythe', 0, 1, 'axe'],
    ['копье', 2, 'spear-head', 0, 1, 'staff'],
    ['секира', 1, 'axe', 0, 1, 'axe'],
    ['глефа', 1, 'halberd', 0, 1, 'staff'],
    ['щит-отражатель', 0, 'zebra-shield', 0, 1, ''],
    ['метательное копье', 2, 'harpoon-trident', 1, 0, ''],
    ['праща', 1, 'vine-whip', 1, 0, ''],
    ['метательные диски', 3, 'shuriken', 1, 0, ''],
    ['пистолет', 0, 'revolver', 1, 0, ''],
    ['мушкет', 0, 'musket', 1, 1, ''],
    ['бомбомет', 0, 'bombs', 1, 1, ''],
  ].map(([n, g, i, b, h2, d]) => ({ k: 0, s: 'weapon', n, g, i, b, d, ...(h2 ? { h2, m: 1.5 } : {}) })),
  ...[
    ['off', 'баклер', 0, 0, 'round-shield'],
    ['off', 'башенный щит', 0, 0, 'heavy-shield'],
    ['off', 'магический щит', 0, 0, 'bolt-shield'],
    ['shoulders', 'наплечники', 3, 'shoulders'],
    ['bracers', 'наручи', 3, 'bracers'],
    ['legs', 'поножи', 3, 'legs'],
    ['belt', 'пояс', 0, 'belt'],
    ['cloak', 'плащ', 0, 'cloak'],
    ['back', 'рюкзак', 0, 'backpack'],
  ].map(([s, n, g, p, i]) => ({ k: 1, s, n, g, ...(p ? { p } : { i }) })),
  ...[
    ['wings', 'крылья', 3, 'wings'],
    ['pet', 'питомец', 0, PET],
    ['mount', 'скакун', 0, MOUNT],
    ['spirit', 'дух', 0, 'spirit-' + SPIRIT],
    ['tal', 'талисман', 0, 'talisman'],
    ['art', 'артефакт', 0, 'artifact'],
    ['rel', 'реликвия', 1, 'relic-chalice'],
    ['eye', 'глаз', 0, 'eye'],
    ['charm', 'оберег', 0, 'charm-clover'],
  ].map(([s, n, g, p]) => ({ k: 3, s, n, g, p })),
);

/* Рисунок вещи: img/gear/icon/{art}-{качество}.webp. У вида без поля p имя берется отсюда по номеру вида */
const ART = {
  0: 'sword',
  1: 'axe',
  2: 'staff',
  3: 'dagger',
  4: 'crossbow',
  12: 'bow',
  13: 'wand',
  15: 'saber',
  16: 'rapier',
  17: 'hammer',
  18: 'mace',
  19: 'scythe',
  20: 'spear',
  21: 'greataxe',
  22: 'glaive',
  23: 'reflector',
  24: 'javelin',
  25: 'sling',
  26: 'discs',
  27: 'pistol',
  28: 'musket',
  29: 'bombard',
  30: 'buckler',
  31: 'tower',
  32: 'ward',
};
ITEMS.forEach((it, i) => (it.art = ART[i] ?? it.p));

/* Рюкзака, крыльев, питомца, скакуна и духа среди вещей больше нет. Строки остались: сохранения помнят номера видов */
const GONE = ['back', 'wings', 'pet', 'mount', 'spirit'];
export const isGoneKind = t => GONE.includes(ITEMS[t].s);

/* Номера видов, которые есть в игре: только из них собираются списки, крафт и добыча */
export const KINDS = ITEMS.map((_, i) => i).filter(i => !isGoneKind(i));
