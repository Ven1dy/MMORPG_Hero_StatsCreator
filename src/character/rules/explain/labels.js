/**
 * Имя, иконка и цвет каждой характеристики.
 */
import { REGEN_TICK } from '../../data/game.js';
import { SECONDARY } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';

const HEALTH = '#ff5f70';

const MANA = '#5fa8ff';

/* Итоги расчета: [имя, иконка, цвет] */
const TOTALS = {
  HP: ['Здоровье', '@heart-beats', HEALTH],
  MP: ['Мана', '@water-drop', MANA],
  ATKW: ['Урон ближнего боя', '@sword-clash', STATS.str.c],
  ATKA: ['Урон дальнего боя', '@pocket-bow', STATS.agi.c],
  ATKM: ['Урон магией', '@wizard-staff', STATS.int.c],
  WSP: ['Атак в секунду', '@whirlwind', null],
  PD: ['Физ. защита', '@checked-shield', null],
  MD: ['Маг. защита', '@magic-shield', null],
  HPR: [`Здоровье за ${REGEN_TICK} с`, '@heart-beats', HEALTH],
  MPR: [`Мана за ${REGEN_TICK} с`, '@meditation', MANA],
};

/* Пары «число и процент» подписаны одинаково: без уточнения они совпали бы друг с другом и с итогами */
const RENAMED = {
  dmf: 'Урон, число',
  dmg: 'Урон, %',
  cd: 'Сила крита, %',
  cdres: 'Защита от крита, %',
  cdrf: 'Защита от крита, число',
  hpf: 'Здоровье, число',
  hp: 'Здоровье, %',
  mpf: 'Мана, число',
  mpp: 'Мана, %',
  pdf: 'Физ. защита, число',
  pdp: 'Физ. защита, %',
  mdf: 'Маг. защита, число',
  mdp: 'Маг. защита, %',
  dmr: 'Снижение урона, %',
  all: 'Все основные, число',
  alp: 'Все основные, %',
  mpen: 'Маг. пробивание',
};

export function labelOf(id) {
  if (STATS[id]) return { name: STATS[id].n, icon: STATS[id].i, color: STATS[id].c };
  if (TOTALS[id]) return { name: TOTALS[id][0], icon: TOTALS[id][1], color: TOTALS[id][2] };
  return { name: RENAMED[id] || SECONDARY[id][0], icon: SECONDARY[id][2], color: null };
}
