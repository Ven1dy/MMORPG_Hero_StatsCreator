/**
 * Бой целиком и тысячи боев подряд. Здесь нет экрана, только расчет.
 */
import { newFighter } from './fighter.js';
import { seededRandom } from './random.js';
import { snapshot, tick } from './step.js';

/* Предел длины боя, секунд: дольше считается ничьей */
export const FIGHT_LIMIT = 180;

/* Один бой. o.log - записать журнал и кадры для показа */
export function fight(P, O, seed = 1, o = {}) {
  const random = seededRandom(seed),
    fr = o.log ? [] : null,
    battle = {
      time: 0,
      random,
      log: o.log ? [] : null,
      fighters: [P, O].map((d, i) => newFighter(d, i, random)),
    };
  const F0 = battle.fighters;
  while (battle.time < FIGHT_LIMIT && F0[0].hp > 0 && F0[1].hp > 0) {
    tick(battle);
    if (fr) fr.push(snapshot(battle));
  }
  const a = F0[0].hp > 0,
    b = F0[1].hp > 0,
    win = a && !b ? 0 : b && !a ? 1 : -1;
  return {
    win,
    t: battle.time,
    hp: F0.map(f => Math.max(0, f.hp) / f.d.hpM),
    mp: F0.map(f => f.mp / f.d.mpM),
    st: F0.map(f => f.st),
    log: battle.log,
    fr,
  };
}

/* Много боев подряд: доля побед, средняя длина, остаток здоровья. Генератор: остановка после каждых STEP боев,
   чтобы страница могла сделать паузу. На итог остановки не влияют */
const STEP = 5;

export function* fightSteps(P, O, n, o = {}, s0 = 1) {
  let w = [0, 0, 0],
    t = 0,
    hp = 0,
    k = 0;
  const d = [0, 0],
    rg = [0, 0];
  for (let i = 0; i < n; i++) {
    if (i && i % STEP === 0) yield;
    const r = fight(P, O, s0 + i * 7919, o);
    w[r.win < 0 ? 2 : r.win]++;
    t += r.t;
    if (r.win >= 0) {
      hp += r.hp[r.win];
      k++;
    }
    for (const j of [0, 1]) {
      d[j] += Object.values(r.st[j].dmg).reduce((a, b) => a + b, 0);
      rg[j] += r.st[j].reg;
    }
  }
  return {
    n,
    w,
    p: (w[0] + w[2] / 2) / n,
    t: t / n,
    hp: k ? hp / k : 0,
    dps: d.map(x => x / t),
    reg: rg.map(x => x / n),
  };
}

/* То же без остановок */
export function fightMany(...args) {
  const steps = fightSteps(...args);
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}
