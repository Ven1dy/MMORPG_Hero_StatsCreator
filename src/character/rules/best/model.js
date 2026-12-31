/**
 * Быстрая оценка сборки для подбора: суммы собираются из готовых частей, вещи не строятся заново.
 * Формулы те же: fillMain из calc.js и power из worth.js, поэтому ответ совпадает с calcBuild.
 */
import { choiceOf, strongOf } from './choice.js';
import { RACES } from '../../data/races.js';
import { SECONDARY } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';
import { fillMain, secondaryBase, setBonuses } from '../calc.js';
import { BOSS_ITEMS } from '../../data/boss-items.js';
import { SET_SLOTS } from '../../data/slots.js';
import { calcBuild } from '../compare.js';
import { buildItem } from '../item.js';
import { levelStats } from '../points.js';
import { isEndgame, secondaryCount, secondaryValue } from '../quality.js';
import { foeFor } from '../worth-fight.js';
import { power } from '../worth.js';
import { slotsFor } from '../../state.js';

/* При равном уроне берется то, что лучше защищает, и наоборот: вторая половина весит в сто раз меньше */
const SIDE = 0.01;
export const GOALS = {
  dps: { n: 'Урон', score: p => Math.log(p.dps) + SIDE * Math.log(p.ehp) },
  ehp: { n: 'Выживание', score: p => Math.log(p.ehp) + SIDE * Math.log(p.dps) },
  all: { n: 'Вместе', score: p => (Math.log(p.dps) + Math.log(p.ehp)) / 2 },
};

const NAMES = [...Object.keys(STATS), ...Object.keys(SECONDARY), 'atk', 'pd', 'md', 'dmg', 'mp', 'wsp'];
const PLACE = Object.fromEntries(NAMES.map((id, i) => [id, i]));
/* доп. характеристики стоят в суммах подряд, сразу после основных */
const FIRST = Object.keys(STATS).length;
const place = id => PLACE[id] ?? (PLACE[id] = NAMES.push(id) - 1);

/* ref - сборка, по которой берется противник: после «Надеть» он остается прежним, иначе ответ менялся бы сам от себя.
   open - слоты, которые подбору можно менять; пусто - все */
export function makeModel(build, target, goal, { ref = build, open } = {}) {
  const { cls: c, lv: l, race } = build,
    R0 = calcBuild(build),
    foe = foeFor(calcBuild(ref), target),
    slots = slotsFor(c),
    q = Object.fromEntries(slots.map(s => [s, build.qs[s] ?? build.q])),
    start = new Float64Array(NAMES.length + 16),
    parts = Object.fromEntries(slots.map(s => [s, {}])),
    lines = new WeakMap(),
    values = new Map(),
    ids = Object.keys(SECONDARY),
    base = ids.map(id => secondaryBase(c, id)),
    v = {},
    t = {},
    score = GOALS[goal].score;
  const put = (S, stats) => {
    for (const id in stats) S[place(id)] += stats[id];
  };
  put(start, levelStats(c, race, l));
  put(start, RACES[race][2][c][1]);

  /* Вещь без доп. характеристик: { item, list: [место в суммах, число, ...], strong } */
  function part(s, x) {
    const key = s === 'weapon' ? x.wp : s === 'head' ? x.k.head + x.ar.head : (x.ar[s] ?? x.co[s] ?? '');
    if (parts[s][key]) return parts[s][key];
    const item = buildItem(c, s, l, q[s], { wp: x.wp, k: x.k, co: x.co, ar: x.ar }),
      top = item.sec.find(y => y[2]),
      pairs = [...Object.entries(item.a), ...item.base.map(y => [y[0], y[2]]), ...(top ? [top] : [])];
    return (parts[s][key] = { item, list: pairs.flatMap(([id, v]) => [place(id), v]) });
  }

  /* Работающие строки слота: { co, on: места, list: [место в суммах, число, ...] }. Число строк дает качество,
     повтор усиленной строки спутника не считается */
  function linesOf(s, x) {
    const p = x.p[s],
      old = lines.get(p);
    if (old && old.co === x.co[s]) return old;
    const strong = strongOf(s, x),
      n = strong ? Math.max(1, secondaryCount(q[s])) - 1 : secondaryCount(q[s]),
      on = p.map((_, i) => i).filter(i => p[i] !== strong).slice(0, n),
      made = { co: x.co[s], on, list: on.flatMap(i => [place(p[i]), model.value(s, p[i])]) };
    lines.set(p, made);
    return made;
  }

  const addList = (S, list) => {
    for (let i = 0; i < list.length; i += 2) S[list[i]] += list[i + 1];
  };

  const model = {
    build,
    c,
    slots,
    open: open ?? slots,
    q,
    foe,
    target,
    goal,
    start: choiceOf(build),
    before: power(R0, target, foe),
    at: place,
    /* слоты, где работают сеты и вещи с боссов, и работает ли именное оружие */
    setSlots: SET_SLOTS.filter(s => isEndgame(l, q[s])),
    uniqueWeapon: isEndgame(l, q.weapon),
    value(s, id) {
      const key = q[s] + id;
      let v = values.get(key);
      if (v === undefined) values.set(key, (v = secondaryValue(id, l, q[s])));
      return v;
    },
    /* Места, характеристики которых сейчас работают */
    active: (s, x) => linesOf(s, x).on,
    /* Прибавить к суммам вещь слота */
    addSlot(S, s, x) {
      addList(S, part(s, x).list);
      addList(S, linesOf(s, x).list);
      return S;
    },
    addSets(S, k) {
      const cnt = {};
      let tr = 0;
      for (const s of model.setSlots)
        if (k[s] === 'b') tr += BOSS_ITEMS[c][s][3] ? 1 : 0;
        else if (k[s] !== 'n') cnt[k[s]] = (cnt[k[s]] || 0) + 1;
      for (const b of setBonuses(c, cnt, tr)) put(S, b[3]);
      return S;
    },
    /* Суммы всей сборки, кроме слота skip */
    sums(x, skip) {
      const S = model.addSets(start.slice(), x.k);
      for (const s of slots) if (s !== skip) model.addSlot(S, s, x);
      return S;
    },
    /* Урон и выживание по суммам */
    power(S, x) {
      const R = { c, l, t, v, src: { wsp: [[0, S[PLACE.wsp]]] }, items: [part('weapon', x).item, part('head', x).item] };
      for (let i = 0; i < ids.length; i++) v[ids[i]] = base[i] + S[FIRST + i];
      for (const id in STATS) t[id] = S[PLACE[id]];
      fillMain(R, id => S[place(id)]);
      return power(R, target, foe);
    },
    score: (S, x) => score(model.power(S, x)),
    total: x => model.score(model.sums(x), x),
  };
  model.live = liveIds(model, start);
  return model;
}

/* Характеристики, которые меняют оценку. Проба ставится поверх героя, у которого понемногу есть всего */
function liveIds(model, start) {
  const S = start.slice(),
    x = model.start;
  for (const s of ['weapon', 'chest']) model.addSlot(S, s, x);
  for (const id in SECONDARY) S[place(id)] += 5;
  const was = model.score(S, x),
    live = new Set(['dmg']);
  for (const id in SECONDARY) {
    const T = S.slice();
    T[place(id)] += 5;
    if (Math.abs(model.score(T, x) - was) > 1e-9) live.add(id);
  }
  return live;
}
