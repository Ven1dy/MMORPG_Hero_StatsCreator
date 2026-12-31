/**
 * Бойцы и бой для тестов: настоящие с арены и "чистые" с круглыми числами, на которых формула видна без округлений.
 */
import '../helpers/browser.js';
import { SECONDARY } from '../../src/character/data/secondary.js';
import { makeFighter, newFighter } from '../../src/duel/engine/fighter.js';
import { seededRandom } from '../../src/duel/engine/random.js';
import { stepFighter, tick } from '../../src/duel/engine/step.js';
import { buildFighter } from '../../src/duel/rules/fighter.js';

export const CLASS_LIST = ['w', 'a', 'm'];

/* Боец с арены: 50 уровень, Mythic. kd: '0', '1', '2' сеты, 'b' вещи с боссов, 'n' обычные */
export const arenaFighter = (c, kd = '0', wp = 0, l = 50, q = 7) => buildFighter({ c, race: 0, kd, wp }, l, q);

/* Чистый боец: урон 1000, запас 100 000, защиты и доп. характеристик нет.
   v - доп. характеристики, sets - { номер сета: вещей }, boss - слоты вещей с боссов, trio - вещей из тройки, wp - оружие */
export function plainFighter(c, { v = {}, sets = {}, boss = [], trio = 0, wp = -1, ...numbers } = {}) {
  const zero = Object.fromEntries(Object.keys(SECONDARY).map(id => [id, 0]));
  const R = {
    c,
    l: 50,
    v: { ...zero, acc: 100, cd: 200, as: 100, cs: 100, ms: 100, ...v },
    src: { wsp: [['Оружие', 1]] },
    items: [{ s: 'weapon', q: 7, imm: wp < 0 ? undefined : [] }, ...boss.map(s => ({ s, kind: 'Босс: тест' }))],
    cnt: sets,
    tr: trio,
    hp: 100000,
    mp: 100000,
    atk: 1000,
    pd: 0,
    md: 0,
    hpr: 0,
    mpr: 0,
    ...numbers,
  };
  return makeFighter(R, { wp });
}

/* Бой с журналом. random - зерно, а дробь от 0 до 1 - постоянный бросок: при 0.5 разброс урона равен нулю */
export function startBattle(a, b, random = 0.5) {
  const roll = Number.isInteger(random) ? seededRandom(random) : () => random;
  return { time: 0, random: roll, log: [], fighters: [a, b].map((d, i) => newFighter(d, i, roll)) };
}

/* Поставить бойцов на расстоянии meters друг от друга */
export function placeAt(battle, meters) {
  battle.fighters[0].x = 10;
  battle.fighters[1].x = 10 + meters;
  return battle;
}

/* Ходит только первый боец, второй стоит. each вызывается после каждого шага, true останавливает */
export function actAlone(battle, seconds, each = () => false) {
  const end = battle.time + seconds;
  while (battle.time < end - 1e-9) {
    battle.time += 0.05;
    stepFighter(battle, battle.fighters[0]);
    if (each(battle)) return;
  }
}

/* Обычный ход боя до конца или до предела времени */
export function playOut(battle, seconds = 180, each = () => false) {
  while (battle.time < seconds && battle.fighters.every(f => f.hp > 0)) {
    tick(battle);
    if (each(battle)) return;
  }
}

/* Записи журнала: вид и, если нужно, имя */
export const records = (battle, k, n) => battle.log.filter(e => e.k === k && (n === undefined || e.n === n));

/* Приблизительное равенство для дробей */
export const isNear = (a, b, gap = 1e-6) => Math.abs(a - b) <= gap * Math.max(1, Math.abs(a), Math.abs(b));
