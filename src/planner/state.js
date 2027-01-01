/**
 * Состояние планировщика и его сохранение в браузере.
 */
import { writeJson } from '../core/storage.js';
import { PROFESSIONS } from './data/professions.js';

/* Новая игра. q и kind - предмет первого экрана, src - источник, foe - номер мирового босса, lv - уровень героя, bag и worn - вещи, res - ресурсы,
   ci, cl, cq, cw - вид, уровень, редкость и вес для крафта, gs - выбранный пустой слот, sel - выбранная вещь,
   ft - качество, выбранное у мастера, prof - профессии, ps - выбранная, br, bx, bs - ранги, счет задания и выбор веток,
   pk - выбор на развилках веток, bk - книга мастера: какие вещи уже созданы,
   show - шедевры на витрине по уровням, trt - заточка и подкладка для крафта, gems - камни в запасе,
   stat - сколько чего выпало, g57 - примеры для новых слотов уже выданы */
export const freshState = () => ({
  q: 6,
  kind: 0,
  src: 'dun',
  foe: 0,
  lv: 28,
  bag: [],
  worn: {},
  res: { ore: 600, hide: 600, ess: 300, cry: 40, heart: 1, bossh: 0, gold: 1500 },
  log: ['В сумке уже семь находок. Выбери, где добывать дальше.'],
  ci: 0,
  cl: 28,
  cq: 6,
  gs: null,
  g57: 0,
  sel: null,
  ft: null,
  uid: 1,
  prof: PROFESSIONS.map((_, i) => ({
    lv: [40, 20, 10, 24, 6, 3, 8, 1][i],
    cap: [40, 20, 10, 30, 10, 10, 10, 10][i],
  })),
  ps: 0,
  br: [
    [4, 0, 1],
    [0, 0, 2],
    [0, 0, 0],
  ],
  bx: [
    [3, 0, 3],
    [0, 0, 0],
    [0, 0, 0],
  ],
  bs: [0, 2, 0],
  pk: { '0-0-1': 0, '0-0-3': 0, '0-2-1': 1, '1-2-1': 0 },
  bk: { '0--7': 1, '2--3': 1 },
  show: [{}, {}, {}],
  trt: [0, 5],
  gems: { 'amber-5': 1, 'jade-5': 1 },
  cw: 2,
  stat: {},
});

export let state = freshState();

/* Заменить состояние целиком: загрузка и «Начать заново» */
export const replaceState = s => {
  state = s;
};

export const STORAGE_KEY = 'mmo-gear-v1';

export const saveState = () => writeJson(STORAGE_KEY, state);
