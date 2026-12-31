/**
 * Раздача доп. характеристик по всем вещам сразу: поток наибольшей суммы при пределе GAME.SAME вещей на характеристику.
 * Польза строки берется линейной, поэтому ответ проверяется точной оценкой и раздача повторяется, пока он растет.
 */
import { slopesOf } from './slopes.js';
import { countOf, usefulIn } from './rules.js';
import { strongOf } from './choice.js';
import { GAME } from '../../data/game.js';
import { choicesFor } from '../props.js';

const ROUNDS = 6;

/* Насколько большой шаг берется для оценки пользы, в строках: маленький точнее, большой видит растущую отдачу */
const STEPS = [1, 5];

/* Какие характеристики поставить в каждый слот. slots: [{ n: мест, ids, w: польза каждой }];
   room - на сколько вещей еще можно поставить каждую. Ответ - отметки у ids каждого слота */
function maxFlow(slots, room) {
  const total = room.length,
    left = slots.map(s => s.n),
    used = new Int32Array(total),
    taken = slots.map(s => new Uint8Array(s.ids.length)),
    dist = new Float64Array(total),
    from = new Int32Array(total),
    edge = new Int32Array(total);
  for (;;) {
    dist.fill(-Infinity);
    /* первый шаг пути: свободное место слота */
    slots.forEach((s, k) => {
      if (left[k])
        s.ids.forEach((id, e) => {
          if (!taken[k][e] && s.w[e] > dist[id]) [dist[id], from[id], edge[id]] = [s.w[e], -1, k * 64 + e];
        });
    });
    /* дальше: слот отдает характеристику и берет другую */
    for (let again = true, turn = 0; again && turn < total; turn++) {
      again = false;
      for (let k = 0; k < slots.length; k++) {
        const { ids, w } = slots[k];
        for (let a = 0; a < ids.length; a++) {
          if (!taken[k][a] || dist[ids[a]] === -Infinity) continue;
          const d = dist[ids[a]] - w[a];
          for (let e = 0; e < ids.length; e++)
            if (!taken[k][e] && d + w[e] > dist[ids[e]] + 1e-13) {
              [dist[ids[e]], from[ids[e]], edge[ids[e]]] = [d + w[e], ids[a], k * 64 + e];
              again = true;
            }
        }
      }
    }
    let end = -1;
    for (let id = 0; id < total; id++) if (used[id] < room[id] && dist[id] > 1e-12 && (end < 0 || dist[id] > dist[end])) end = id;
    if (end < 0) return taken;
    used[end]++;
    for (let id = end; ; id = from[id]) {
      const k = edge[id] >> 6;
      taken[k][edge[id] & 63] = 1;
      if (from[id] < 0) {
        left[k]--;
        break;
      }
      taken[k][slots[k].ids.indexOf(from[id])] = 0;
    }
  }
}

/* Выбор x, в котором строки розданы заново по пользе slope */
export function assign(model, x, slope) {
  const all = [...model.live],
    slots = model.open.map(s => {
      const strong = strongOf(s, x),
        ids = usefulIn(model, s).filter(id => id !== strong);
      return { n: model.active(s, x).length, ids: ids.map(id => all.indexOf(id)), w: ids.map(id => slope[id] * model.value(s, id)) };
    }),
    shut = model.slots.filter(s => !model.open.includes(s)),
    room = all.map(id => GAME.SAME - shut.filter(s => x.p[s].includes(id)).length),
    taken = maxFlow(slots, room),
    want = model.open.map((_, k) => slots[k].ids.filter((_, e) => taken[k][e]).map(id => all[id])),
    y = { ...x, p: { ...x.p, ...Object.fromEntries(model.open.map((s, k) => [s, want[k]])) } };
  /* пустые и закрытые места: прежняя характеристика, а если она исчерпана - любая разрешенная */
  model.open.forEach((s, k) => {
    const old = x.p[s],
      { n } = slots[k],
      strong = strongOf(s, x),
      p = old.map((id, i) => (i < n && want[k].includes(id) ? id : null)),
      rest = want[k].filter(id => !p.includes(id));
    for (let i = 0; i < n && rest.length; i++) p[i] ??= rest.shift();
    y.p[s] = want[k];
    for (let i = 0; i < p.length; i++) {
      if (p[i]) continue;
      const fits = id => !p.includes(id) && !want[k].includes(id) && countOf(y, id) < GAME.SAME && (i >= n || id !== strong);
      p[i] = [...old, ...choicesFor(model.c, s)].find(fits) ?? old.find(id => !p.includes(id));
      y.p[s] = p.filter(Boolean);
    }
    y.p[s] = p;
  });
  return y;
}

/* Повторять раздачу, пока оценка растет */
export function* assignPass(model, x, now) {
  for (let round = 0; round < ROUNDS; round++) {
    const was = now;
    for (const step of STEPS) {
      const y = assign(model, x, slopesOf(model, x, step)),
        v = model.total(y);
      if (v > now + 1e-9) [x, now] = [y, v];
      yield;
    }
    if (now === was) break;
  }
  return [x, now];
}
