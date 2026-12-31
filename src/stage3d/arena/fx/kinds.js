/**
 * Вид эффекта по записи журнала боя. Без экрана и без three.js.
 */

/* Название в журнале -> вид. Чего здесь нет, то удар клинком */
const BY_NAME = {
  'Выстрел': 'arrow',
  'Меткий выстрел': 'aim',
  'Огненный дракон': 'dragon',
  'Молния': 'bolt',
  'Ледяная стрела': 'ice',
  'Огненный шар': 'fire',
  'Стрела пустоты': 'void',
  'Луч света': 'beam',
  'Искра': 'spark',
  'Метеорит': 'meteor',
  'Ледяная волна': 'nova',
  'Отражение': 'thorns',
  'Ярость Гидры': 'hydra',
};

/* Записи, которые означают удар: урон, промах, парирование */
const STRIKES = { dmg: 1, miss: 1, parry: 1 };

/* Вид удара или null, если запись не удар. dot - яд и огонь раз в секунду, в журнале он бывает и видом записи, и пометкой */
export function kindOf(e) {
  if (e.k === 'dot') return 'dot';
  if (!STRIKES[e.k]) return null;
  if (e.x === 'dot') return 'dot';
  return BY_NAME[e.n] || 'blade';
}

/* На ком показать попадание: журнал хранит номер того, кто бил */
export const targetOf = e => 1 - e.i;

/* Усиленный удар: мощный удар воина, увеличенное заклинание мага */
export const isBig = e => e.x === 'heavy' || e.x === 'big';

/* Урон со временем: яд или огонь */
export const isPoison = e => e.n === 'Яд';

/* Который это удар среди одновременных: у трех стрел одного выстрела разные дорожки */
export function twinIndex(list, k) {
  const e = list[k];
  let n = 0;
  for (let j = k - 1; j >= 0 && list[j].t === e.t; j--) if (list[j].i === e.i && list[j].n === e.n && kindOf(list[j])) n++;
  return n;
}
