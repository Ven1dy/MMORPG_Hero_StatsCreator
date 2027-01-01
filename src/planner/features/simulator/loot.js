/**
 * Добыча: что дает каждый источник и серия попыток.
 */
import { randomInt } from '../../../core/math.js';
import { plural } from '../../../core/text.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { RESOURCES } from '../../data/resources.js';
import { QUEST_LEVELS } from '../../data/sources.js';
import { addLog } from '../../log.js';
import { BRANCH_MAX_RANK } from '../../data/branches.js';
import { branchBonus, branchOf, countItem } from '../../rules/branches.js';
import { craftCost, pickQuality } from '../../rules/craft.js';
import { MOB_CHANCE, dropOdds, dungeonResources, rollIndex } from '../../rules/drop.js';
import { rollBossItem } from '../../rules/boss-drop.js';
import { chosenBoss } from '../../rules/bosses.js';
import { makeItem } from '../../rules/make-item.js';
import { craftLimit } from '../../rules/professions.js';
import { craftedProps } from '../../rules/props.js';
import { chosenTreatment } from '../../rules/treatments.js';
import { state } from '../../state.js';

/* Только что полученные вещи: в сумке они вспыхивают */
export const newItems = new Set();

/* Что дает одна попытка из каждого источника: вещь, null или {stop: причина} */
export const LOOT = {
  quest() {
    const L = state.lv,
      l = [...QUEST_LEVELS].reverse().find(x => x <= L);
    if (l >= 40) for (const k of ['ore', 'hide', 'ess']) state.res[k] += 15;
    return makeItem('quest', l, 0);
  },
  mob() {
    const L = state.lv;
    if (Math.random() < 0.3) state.res[['ore', 'hide', 'ess'][randomInt(0, 2)]] += randomInt(1, 2);
    return Math.random() * 100 < MOB_CHANCE
      ? makeItem('mob', randomInt(Math.max(1, L - 3), L), rollIndex(dropOdds('mob')))
      : null;
  },
  dun() {
    const L = state.lv,
      it = makeItem('dun', randomInt(Math.max(1, L - 2), L), rollIndex(dropOdds('dun', L)));
    state.res.cry += randomInt(1, 2);
    const got = dungeonResources(L);
    for (const k in got) state.res[k] += got[k];
    return it;
  },
  craft() {
    const T = ITEMS[state.ci],
      p = state.prof[T.k],
      l = Math.min(state.cl, craftLimit(p)),
      b = branchOf(T, state.cw),
      bonus = branchBonus(T.k, b),
      q = pickQuality(p.lv, state.br[T.k][b]),
      c = craftCost(T.k, l, q, bonus.res),
      no = RESOURCES.filter(([k]) => c[k] > state.res[k]);
    if (no.length)
      return {
        stop: 'Не хватает: ' + no.map(([k, n]) => `${n.toLowerCase()} ${c[k] - state.res[k]}`).join(', '),
      };
    for (const k in c) state.res[k] -= c[k];
    const it = makeItem('craft', l, q, state.ci, state.cw);
    it.r = randomInt(...bonus.spread) / 100;
    const tr = chosenTreatment(T.k, b);
    if (tr !== undefined) it.tr = tr;
    if (state.br[T.k][b] >= BRANCH_MAX_RANK) it.tc = 1;
    it.p = craftedProps(it);
    countItem(it);
    return it;
  },
  hard() {
    state.res.heart++;
    state.res.cry += 8;
    return makeItem('hard', 50, rollIndex(dropOdds('hard')));
  },
  boss() {
    state.res.bossh++;
    state.res.cry += 12;
    return rollBossItem(chosenBoss().n);
  },
};

/* Итог серии одной строкой */
export function reportLoot(done, got) {
  if (got.length) {
    const b = got.reduce((a, x) => (x.q > a.q ? x : a));
    state.sel = b.id;
    addLog(
      state.src === 'mob'
        ? `${done} ${plural(done, 'моб', 'моба', 'мобов')}: ${got.length} ${plural(got.length, 'вещь', 'вещи', 'вещей')}, лучшая ${QUALITY[b.q].n}`
        : got.length > 1
          ? `${got.length} ${plural(got.length, 'вещь', 'вещи', 'вещей')}, лучшая: ${b.n}, ${QUALITY[b.q].n}`
          : `${b.n}, ${QUALITY[b.q].n}, ${b.l} ур.`,
    );
    const named = got.filter(x => x.u);
    if (named.length && got.length > 1) addLog(`Именные: ${named.map(x => x.n).join(', ')}`);
  } else if (done) addLog(`${done} ${plural(done, 'моб', 'моба', 'мобов')}: ничего не упало`);
}

/* n попыток подряд, пока хватает места и ресурсов */
export function runLoot(n) {
  newItems.clear();
  const got = [];
  let done = 0,
    stop = '';
  for (let i = 0; i < n; i++) {
    if (state.bag.length >= 30) {
      stop = 'Сумка полная: разбери или продай лишнее.';
      break;
    }
    const it = LOOT[state.src]();
    if (it?.stop) {
      stop = it.stop;
      break;
    }
    done++;
    if (it) {
      state.bag.push(it);
      got.push(it);
      newItems.add(it.id);
      const st = (state.stat[state.src] ??= Array(11).fill(0));
      st[it.q]++;
    }
  }
  reportLoot(done, got);
  if (stop) addLog(stop);
}
