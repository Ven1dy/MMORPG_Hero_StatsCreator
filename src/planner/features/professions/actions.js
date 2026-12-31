/**
 * Кнопки раздела «Профессии».
 */
import { BRANCH_MAX_RANK } from '../../data/branches.js';
import { PRESETS } from './presets.js';
import { celebrateTitle, previewTitle } from './workshop.js';
import { titleStep } from './workshop-look.js';
import { pickFork, resetBranch } from '../../rules/branches.js';
import { createMasterpiece, fillShowcase } from '../../rules/masterpiece.js';
import { practiceItem, practiceRank } from '../../rules/practice.js';
import { setCraftLevel } from '../../rules/professions.js';
import { cutStone } from '../../rules/treatments.js';
import { answer, state } from '../../state.js';

export const professionActions = {
  /* узел дерева: ветка-ранг или ветка-ранг-вариант развилки */ node(v) {
    const [i, r, o] = v.split('-').map(Number);
    state.bs[state.ps] = i;
    state.nd = r;
    if (o !== undefined) pickFork(state.ps, i, r, o);
  },
  prof(v) {
    state.ps = +v;
  },
  /* посмотреть мастерскую на другом звании */ room(v) {
    previewTitle(+v);
  },
  br(v) {
    state.bs[state.ps] = +v;
  },
  /* засчитать ветке одну вещь или вещи до следующего ранга, без цены */ bu(v) {
    practiceItem(state.ps, +v);
    state.nd = Math.min(BRANCH_MAX_RANK, state.br[state.ps][+v] + 1);
  },
  brk(v) {
    practiceRank(state.ps, +v);
    state.nd = Math.max(1, state.br[state.ps][+v]);
  },
  /* сбросить ветку */ brz(v) {
    resetBranch(state.ps, +v);
  },
  pre(v) {
    const P = PRESETS[v];
    P.lv.forEach((lv, i) => setCraftLevel(i, lv));
    state.br = structuredClone(P.br);
    state.bx = P.br.map(() => [0, 0, 0]);
    state.pk = {};
    state.bk = {};
    state.show = P.br.map(() => ({}));
    fillShowcase();
    state.ps = 0;
  },
  /* создать шедевр в выбранной ветке */ mp(v) {
    const step = () => titleStep(state.prof[state.ps].lv),
      before = step();
    if (createMasterpiece(state.ps, +v) && step() > before) requestAnimationFrame(celebrateTitle);
  },
  /* заточка или подкладка для крафта: ремесло-свойство */ trt(v) {
    const [k, p] = v.split('-');
    state.trt[k] = p === '' ? null : +p;
  },
  /* огранить камень */ cut(v) {
    cutStone(v);
  },
  /* вернуть очки: шедевры остаются на витрине */ back() {
    if (answer('resp') === 1) state.res.gold -= 500;
    setCraftLevel(state.ps, 10);
  },
};
