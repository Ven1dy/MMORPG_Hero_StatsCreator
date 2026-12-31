/**
 * Мастерская, вкладка «Особые свойства»: числа на Mythic и Celestial и постоянные числа из текста.
 */
import { FIELDS, addField } from '../fields.js';
import { QUALITY } from '../../character/data/quality.js';
import { SLOT_BY_ID } from '../../character/data/slots.js';
import { SPECIALS, SPECIAL_QUALITY } from '../../character/data/specials.js';

/* Прибавка к урону, снижение (все 100% убрать нельзя), доля здоровья, скорость, порог здоровья */
const BONUS = { u: '%', mx: 300 };
const CUT = { u: '%', mx: 95 };
const PART = { u: '%', mx: 100 };
const LIMIT = { u: '%', mn: 1, mx: 100 };
const PAUSE = { u: 'с', mn: 1, mx: 300 };
const TIME = { u: 'с', mn: 1, mx: 60 };
const COUNT = { mn: 1, mx: 100 };

const COOLDOWN = ['Срабатывает раз в', PAUSE];
const LOW_HEALTH = ['Если здоровья меньше', LIMIT];

/* id свойства -> [подпись числа, пределы, { ключ из x: [подпись, пределы] }] */
export const SPECIAL_FIELDS = {
  riposte: ['Удар после блока сильнее на', BONUS],
  blockHeal: ['Здоровья за блок', { u: '%', mx: 20 }, { t: ['Не чаще раза в', { u: 'с', st: 0.1, mn: 0.1, mx: 60 }] }],
  lastStand: ['Щит от здоровья', PART, { hp: LOW_HEALTH, cd: COOLDOWN }],
  flask: ['Возвращает здоровья', PART, { hp: LOW_HEALTH, t: ['Лечит в течение', TIME], cd: COOLDOWN }],
  opening: ['Урон по тебе ниже на', CUT, { t: ['Действует с начала боя', TIME] }],
  followUp: ['Удар после умения сильнее на', BONUS],
  mist: ['Удар врага слабее на', CUT, { cd: COOLDOWN }],
  freeStep: ['Защита от контроля раз в', PAUSE],
  veil: ['Урон по тебе ниже на', CUT, { m: ['Если враг дальше', { u: 'м', mn: 1, mx: 24 }] }],
  startShield: ['Щит от здоровья', PART],
  manaFlask: ['Возвращает маны', PART, { mp: ['Если маны меньше', LIMIT], cd: COOLDOWN }],
  camp: ['Восстановление быстрее на', { u: '%', mx: 1000 }],
  doubleLoot: ['Шанс двойной добычи', PART],
  coldMath: ['Удары сильнее на', BONUS],
  rot: ['Лечение врага ниже на', PART, { t: ['Действует после попадания', TIME] }],
  resonance: ['Умение сильнее на', BONUS, { n: ['Каждое какое умение', COUNT] }],
  echo: ['Удар врага слабее на', CUT],
  keenEar: ['Атака быстрее на', PART, { t: ['Действует после промаха', TIME] }],
  critShield: ['Щит от здоровья', PART, { t: ['Не чаще раза в', TIME] }],
  whisper: ['Здоровья за умение', { u: '%', mx: 20 }],
  firstBlood: ['Удары сильнее на', BONUS, { hp: ['Если у врага здоровья больше', PART] }],
  fury: ['Удары сильнее на', { u: '%', mx: 50 }, { t: ['Растет каждые', TIME], n: ['Складывается раз', COUNT] }],
  sureHit: ['Попаданий без крита', COUNT],
  brink: ['Атака быстрее на', PART, { hp: LOW_HEALTH }],
};

const TOP = QUALITY.length - 1;

/* Шаг 1 - число целое */
function add(id, card, name, o, key, x) {
  addField(`sx.${id}`, 'sx', card, name, o, key, x);
  if (FIELDS.at(-1).st === 1) FIELDS.at(-1).int = 1;
}

/* Вкладка «Особые свойства»: одна карточка на свойство */
export function addSpecialFields() {
  for (const family in SPECIALS)
    for (const sp of SPECIALS[family]) {
      const [name, range, rest = {}] = SPECIAL_FIELDS[sp.id],
        card = `${(SLOT_BY_ID[family] ?? SLOT_BY_ID[family + '1'])[1]}: ${sp.n}`,
        x = { ...range, st: sp.st, note: sp.off ? 'в бою один на один не действует' : undefined };
      add(`${sp.id}.m`, card, `${name}, ${QUALITY[SPECIAL_QUALITY][0]}`, sp.v, 0, x);
      add(`${sp.id}.c`, card, `${name}, ${QUALITY[TOP][0]}`, sp.v, 1, x);
      for (const key in sp.x) add(`${sp.id}.x.${key}`, card, rest[key][0], sp.x, key, rest[key][1]);
    }
}
