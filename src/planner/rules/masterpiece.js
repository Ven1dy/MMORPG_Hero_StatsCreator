/**
 * Шедевр: одна вещь и очки за следующую ступень ремесла. Вещь остается на витрине.
 */
import { RANK_REQUIRED } from '../data/craft-costs.js';
import { ITEMS } from '../data/items.js';
import { MASTERPIECES } from '../data/masterpieces.js';
import { CAP_COST, CRAFTS, TOTAL_POINTS } from '../data/professions.js';
import { QUALITY } from '../data/quality.js';
import { addLog } from '../log.js';
import { state } from '../state.js';
import { branchBonus, branchOf, countItem } from './branches.js';
import { craftCost } from './craft.js';
import { pointsUsed, setCraftLevel, titleOf } from './professions.js';
import { missingResources } from './upgrade.js';

/* Следующий шедевр ремесла. На 50 уровне его нет */
export const nextMasterpiece = k => MASTERPIECES.find(m => m.from === state.prof[k].lv);

/* Очки за ступень. До 10 уровня бесплатно */
export const stepPoints = m => (m.to > 10 ? CAP_COST[m.to / 10 - 2] : 0);

/* Виды вещей ветки */
export const branchKinds = (k, i) =>
  ITEMS.map((_, t) => t).filter(t => ITEMS[t].k === k && (k === 1 || branchOf(ITEMS[t]) === i));

/* Вид шедевра: выбранный для крафта, если он из этой ветки, иначе первый */
export const masterpieceKind = (k, i) => {
  const kinds = branchKinds(k, i);
  return kinds.includes(state.ci) ? state.ci : kinds[0];
};

export const masterpieceCost = (k, i) => {
  const m = nextMasterpiece(k);
  return craftCost(k, m.l, m.q, branchBonus(k, i).res);
};

/* Шедевр этой ступени уже стоит на витрине: после возврата очков создавать его снова не нужно */
export const hasMasterpiece = (k, m) => !!state.show[k][m.to];

/* Что мешает поднять ступень. Пустой список - можно */
export const masterpieceBlocks = (k, i) => {
  const m = nextMasterpiece(k),
    left = TOTAL_POINTS - pointsUsed(),
    need = stepPoints(m),
    out = [];
  if (need > left) out.push(`очков нужно ${need}, свободно ${left}`);
  if (hasMasterpiece(k, m)) return out;
  if (state.br[k][i] < RANK_REQUIRED[m.q])
    out.push(`для ${QUALITY[m.q].n} нужен ранг ветки ${RANK_REQUIRED[m.q]}, сейчас ${state.br[k][i]}`);
  const cost = masterpieceCost(k, i);
  for (const [id, name] of missingResources(cost)) out.push(`${name.toLowerCase()}: не хватает ${cost[id] - state.res[id]}`);
  return out;
};

/* Создать шедевр в ветке i и подняться на ступень */
export function createMasterpiece(k, i) {
  const m = nextMasterpiece(k);
  if (!m || masterpieceBlocks(k, i).length) return false;
  const old = hasMasterpiece(k, m);
  if (!old) {
    const cost = masterpieceCost(k, i),
      it = { t: masterpieceKind(k, i), l: m.l, q: m.q, ...(k === 1 ? { w: i } : {}) };
    for (const id in cost) state.res[id] -= cost[id];
    state.show[k][m.to] = it;
    countItem(it);
  }
  setCraftLevel(k, m.to);
  addLog(`${CRAFTS[k].n}: ${old ? 'ступень возвращена' : 'шедевр принят'}, уровень ${m.to}, ${titleOf(m.to).n.toLowerCase()}`);
  return true;
}

/* Витрина для ступеней, взятых без шедевра: первый запуск, готовый набор, старое сохранение */
export const fillShowcase = () =>
  CRAFTS.forEach((_, k) => {
    const i = state.br[k].indexOf(Math.max(...state.br[k]));
    for (const m of MASTERPIECES)
      if (m.to <= state.prof[k].lv)
        state.show[k][m.to] ??= { t: branchKinds(k, i)[0], l: m.l, q: m.q, ...(k === 1 ? { w: i } : {}) };
  });
