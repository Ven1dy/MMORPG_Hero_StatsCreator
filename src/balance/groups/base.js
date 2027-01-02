/**
 * Мастерская, вкладка «Общие».
 */
import { FIELDS, addField } from '../fields.js';
import { CAPS } from '../../character/data/caps.js';
import { GAME } from '../../character/data/game.js';
import { BASE_STATS, SECONDARY } from '../../character/data/secondary.js';

/* Вкладка «Общие» */
export function addBaseFields() {
  addField('hpv', 'base', 'Здоровье и мана', 'Здоровья за 1 живучести', GAME, 'HPV', { mn: 1 });
  addField('mpv', 'base', 'Здоровье и мана', 'Маны за 1 духа', GAME, 'MPS', { mn: 1 });
  addField('full', 'base', 'Здоровье и мана', 'С нуля до полного', GAME, 'FULL', { u: 'мин', mn: 1 });
  addField('start', 'base', 'Рост', 'Очков на старте', GAME, 'START', { st: 5, mn: 3 });
  addField('perlv', 'base', 'Рост', 'Очков за уровень', GAME, 'PERLV');
  addField('rk', 'base', 'Рост', 'Прибавка за каждый ранг', GAME, 'RK', { u: '%' });
  addField('nl', 'base', 'Вещи', 'Доп. характеристик, не больше', GAME, 'NL', { mn: 0, mx: 4 });
  addField('same', 'base', 'Вещи', 'Повторов одной характеристики', GAME, 'SAME', { mn: 1, mx: 21 });
  FIELDS.at(-1).int = 1;
  addField('death', 'base', 'Вещи', 'Прочности за смерть', GAME, 'DEATH', { mn: 1 });
  addField('acc', 'base', 'База у всех', 'Меткость', BASE_STATS, 'acc', { u: '%' });
  addField('cr', 'base', 'База у всех', 'Шанс крита', BASE_STATS, 'cr', { u: '%' });
  addField('cd', 'base', 'База у всех', 'Сила крита', BASE_STATS, 'cd', { u: '%', st: 5 });
  addField('wd', 'base', 'Урон', 'Урон оружия', GAME, 'WD', { u: '%', st: 5 });
  addField('pvp', 'base', 'Урон', 'Урон по игрокам', GAME, 'PVP', { u: '%', st: 5, mn: 1 });
  addField('blk', 'base', 'Урон', 'Блок гасит урона', GAME, 'BLK', { u: '%', st: 5, mx: 100 });
  addField('run', 'base', 'Бой', 'Скорость бега', GAME, 'RUN', { u: 'м/с', st: 0.5, mn: 1 });
  addField('gap', 'base', 'Бой', 'Расстояние на старте', GAME, 'GAP', { u: 'м', mn: 2, mx: 24 });
  addField('kd', 'base', 'Бой', 'Защиты на половину урона', GAME, 'KD', {
    st: 20,
    mn: 20,
    note: 'на 50 уровне',
  });
  addField('vpd', 'base', 'Защита от характеристик', 'Физ. защиты за 1 живучести', GAME, 'VPD', { st: 0.1 });
  addField('smd', 'base', 'Защита от характеристик', 'Маг. защиты за 1 духа', GAME, 'SMD', { st: 0.1 });
  addCapFields();
}

/* Пределы: больше этого числа характеристика в бою не считается */
export function addCapFields() {
  for (const id in CAPS)
    addField('cap.' + id, 'base', 'Пределы в бою', SECONDARY[id][0], CAPS, id, {
      u: '%',
      st: 5,
      mx: 100,
      note: id === 'blp' ? 'сверх основы блока' : undefined,
    });
}
