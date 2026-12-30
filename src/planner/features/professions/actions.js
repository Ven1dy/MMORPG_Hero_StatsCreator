/**
 * Кнопки раздела «Колесо профессий».
 */
import { PROFESSIONS } from '../../data/professions.js';
import { PRESET_BRANCHES, PRESET_LEVELS } from './presets.js';
import { craftXp, gainBranchXp } from '../../rules/branches.js';
import { openedQualities } from '../../rules/craft.js';
import { raiseCap } from '../../rules/professions.js';
import { answer, state } from '../../state.js';

export const professionActions = {
  /* ступень капа на колесе */ node(v) {
    const [i, l] = v.split('-').map(Number);
    state.ps = i;
    raiseCap(i, l);
  },
  prof(v) {
    state.ps = +v;
  },
  br(v) {
    state.bs[state.ps] = +v;
  },
  /* пять крафтов в ветку */ bu(v) {
    state.bs[state.ps] = +v;
    const k = state.ps,
      b = +v,
      l = state.prof[k].lv;
    for (let i = 0; i < 5; i++)
      gainBranchXp(k, b, craftXp(l, Math.min(6, openedQualities(l, state.br[k][b]).at(-1))));
  },
  pre(v) {
    const P = PRESET_LEVELS[v];
    state.prof = PROFESSIONS.map((_, i) => ({ lv: P[i] || (P.length ? 10 : 1), cap: P[i] || 10 }));
    state.br = structuredClone(PRESET_BRANCHES[v]);
    state.bx = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
    state.ps = 0;
  },
  up(v) {
    const s = state.prof[state.ps];
    s.lv = v === '1' ? Math.min(s.cap, s.lv + 1) : s.cap;
  },
  cap() {
    raiseCap(state.ps, state.prof[state.ps].cap + 10);
  },
  back() {
    const s = state.prof[state.ps];
    if (answer('resp') === 1) state.res.gold -= 500;
    s.cap = 10;
    s.lv = Math.min(10, s.lv);
  },
};
