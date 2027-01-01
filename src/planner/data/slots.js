/**
 * Слоты героя: порядок, имена, рисунки пустых мест.
 */
import { MOUNT, PET, SPIRIT } from './hero-models.js';

/* 26 боевых слотов; цифра в конце - номер места в семействе. Особых предметов по одному каждого вида */
export const SPECIAL_FAMILIES = ['tal', 'art', 'rel', 'eye', 'charm'];

export const SLOTS = [
  'weapon',
  'off',
  'head',
  'chest',
  'shoulders',
  'bracers',
  'hands',
  'belt',
  'legs',
  'feet',
  'cloak',
  'back',
  'wings',
  'neck',
  'ear1',
  'ear2',
  'ring1',
  'ring2',
  'spirit',
  'pet',
  'mount',
  ...SPECIAL_FAMILIES,
];

/* Семейство слота: ring2 -> ring */
export const slotFamily = k => k.replace(/\d$/, '');

export const SLOT_NAMES = {
  weapon: 'Оружие',
  off: 'Щит',
  head: 'Шлем',
  chest: 'Нагрудник',
  shoulders: 'Плечи',
  bracers: 'Наручи',
  hands: 'Перчатки',
  belt: 'Пояс',
  legs: 'Ноги',
  feet: 'Сапоги',
  cloak: 'Плащ',
  back: 'Рюкзак',
  wings: 'Крылья',
  neck: 'Амулет',
  ear: 'Серьга',
  ring: 'Кольцо',
  spirit: 'Дух',
  pet: 'Питомец',
  mount: 'Скакун',
  tal: 'Талисман',
  art: 'Артефакт',
  rel: 'Реликвия',
  eye: 'Глаз',
  charm: 'Оберег',
};

export const slotName = k => SLOT_NAMES[slotFamily(k)] + (/\d$/.test(k) ? ' ' + k.slice(-1) : '');

/* рисунок пустого слота */
export const GHOST_ICONS = {
  weapon: 'sword',
  off: 'shield',
  head: 'helmet',
  chest: 'body',
  hands: 'gloves',
  feet: 'boots',
  back: 'backpack',
  pet: PET,
  mount: MOUNT,
  spirit: 'spirit-' + SPIRIT,
  neck: 'necklace',
  ear: 'earring',
  tal: 'talisman',
  art: 'artifact',
  rel: 'relic-chalice',
  charm: 'charm-clover',
};

export const ghostIcon = k => GHOST_ICONS[slotFamily(k)] ?? slotFamily(k);
